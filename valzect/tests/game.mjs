import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'

const check = process.env.CHECK
const folder = process.env.CAPTURE ? '../making/rebirth/playtest' : '.artifacts'
await mkdir(folder, { recursive: true })
const server = await preview({
  build: { outDir: '../docs/valzect' },
  preview: { host: '127.0.0.1', port: 0 },
})
const browser = await chromium.launch({
  channel: 'chromium',
  headless: true,
  args: ['--mute-audio', '--enable-gpu', '--use-angle=metal'],
})
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
const errors = [],
  results = []
function watch(p) {
  p.setDefaultTimeout(20000)
  const error = (t) => {
    if (errors.length < 3) console.log(t.slice(0, 1500))
    errors.push(t)
  }
  p.on('console', (m) => {
    if (m.type() === 'error') error(m.text())
  })
  p.on('pageerror', (e) => error(String(e.stack)))
  p.on('response', (r) => {
    if (r.status() >= 400) error(r.url())
  })
}
watch(page)
// Observe successful Web Audio starts without replacing the actual buffers or output graph.
await page.addInitScript(() => {
  window.audioStarts = []
  const start = AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start = function (...args) {
    start.apply(this, args)
    const channels = this.buffer.numberOfChannels
    const track = channels === 2 ? window.__VALZECT_DEBUG__?.audio().track : null
    window.audioStarts.push({ channels, loop: this.loop, track })
  }
})
const audioResponses = []
page.on('response', (response) => {
  const path = new URL(response.url()).pathname
  if (path.endsWith('.mp3')) audioResponses.push({ path, status: response.status() })
})
const url = server.resolvedUrls.local[0]
const boot = async (p = page, query = '') => {
  await p.goto(url + query)
  await p.waitForFunction(() => window.__VALZECT_DEBUG__)
  await p.evaluate(() => document.fonts.ready)
}
const act = (key, ...args) =>
  page.evaluate(([key, args]) => window.__VALZECT_DEBUG__[key](...args), [key, args])
const state = () => act('state')
async function checkTrack(key) {
  const audio = await act('audio')
  assert.equal(audio.track, key)
  assert.equal(audio.contextState, 'running')
  assert.deepEqual(audio.errors, [])
  const music = await page.evaluate(() => window.audioStarts.findLast((s) => s.channels === 2))
  assert.equal(music?.track, key, key + ' playback')
  assert.equal(music.loop, key !== 'ending', key + ' loop')
}
const shot = async (n, p = page) => {
  await p.screenshot({ path: folder + '/' + n + '.jpg', quality: 94 })
}
const wait = (fn) => page.waitForFunction(fn)
const frame = (count = 3, p = page) =>
  p.evaluate(async (count) => {
    for (let i = 0; i < count; i++) await new Promise(requestAnimationFrame)
  }, count)
const fps = async (name) => {
  const values = await page.evaluate(
    async (count) => {
      const first = await new Promise(requestAnimationFrame)
      const before = window.__VALZECT_DEBUG__.state().renderedFrames
      let now = first
      for (let i = 0; i < count; i++) now = await new Promise(requestAnimationFrame)
      const { drawCalls, triangles, renderedFrames } = window.__VALZECT_DEBUG__.state()
      return {
        fps: Math.round(((renderedFrames - before) * 10000) / (now - first)) / 10,
        drawCalls,
        triangles,
      }
    },
    check ? 20 : 90,
  )
  assert(values.fps > 0 && values.drawCalls > 0 && values.triangles > 0)
  console.log(name, values)
  results.push({ name, ...values })
}
try {
  await boot()
  await shot('01-title')
  if (check) {
    for (const i of [1, 2, 3]) {
      await act('stage', i)
      await act('invincible')
      await wait(() => window.__VALZECT_DEBUG__.state().clock > 1.1)
      await shot('s' + i)
      await fps('stage' + i)
      await act('boss', i)
      await frame(9)
      await shot('b' + i)
      await fps('boss' + i)
    }
  } else {
    const gpu = await page.evaluate(() => {
      const gl = document.querySelector('#world').getContext('webgl2')
      return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
    })
    console.log(gpu)
    if (process.platform === 'darwin') assert.match(gpu, /Metal/)
    // Open a non-navigating control first so the cold title load can finish.
    await page.click('#controls')
    const loaded = await page.evaluate(() => window.__VALZECT_DEBUG__.preloadAudio())
    assert.deepEqual(loaded.errors, [])
    assert.equal(loaded.loadedSfx, 15)
    assert.equal(loaded.loadedBgm, 5)
    const expected = [
      ...'gun hit bang detonate punch missile beam lock dodge shift seat echo special wind dawn'
        .split(' ')
        .map((key) => '/audio/sfx/' + key + '.mp3'),
      ...'title stage1 stage2 stage3 ending'.split(' ').map((key) => '/audio/bgm/' + key + '.mp3'),
    ]
    assert.deepEqual(audioResponses.map((r) => r.path).sort(), expected.sort())
    for (const { path, status } of audioResponses) assert.equal(status, 200, path)
    await checkTrack('title')
    console.log('Audio HTTP 200', audioResponses.length, loaded)
    await page.click('#close')
    await page.click('#hangar')
    await wait(() => window.hangar?.state.frames > 10)
    await shot('02-hangar')
    // The last background fetch follows the SFX decodes. Wait before exercising the latch.
    await Promise.all([
      page.waitForResponse((r) => r.url().endsWith('/audio/bgm/ending.mp3') && r.status() === 200),
      page.click('#reset'),
    ])
    await page.locator('#forms button').nth(1).click()
    await wait(() => window.hangar.state.to === 'scylla' && window.hangar.state.phase === 1)
    const hangarStarts = await page.evaluate(() => window.audioStarts)
    assert(hangarStarts.some((s) => s.channels === 2 && s.loop))
    assert.equal(hangarStarts.filter((s) => s.channels === 1).length, 2, 'hangar shift and seat')
    await page.click('#back')
    await wait(() => window.__VALZECT_DEBUG__)
    await page.click('#art')
    await act('preloadAudio')
    await checkTrack('title')
    assert.equal(await page.locator('.thumb').count(), 6)
    await page.evaluate(() =>
      Promise.all([...document.querySelectorAll('.thumb img')].map((o) => o.decode())),
    )
    await shot('03-gallery')
    await page.locator('.thumb').last().click()
    await page.click('#next')
    assert.match(await page.locator('#contents h2').innerText(), /垂直/)
    await page.click('#close')
    await page.click('#controls')
    await page.click('#close')
    await page.click('#config')
    await page.check('#reduce')
    await page.check('#quiet')
    await page.locator('#volume').fill('0.2')
    assert.equal((await state()).reduced, true)
    assert.equal((await state()).audio.mute, true)
    await page.uncheck('#reduce')
    await page.uncheck('#quiet')
    await page.click('#close')
    for (const [i, key] of [
      [2, 'Space'],
      [3, 'Enter'],
    ]) {
      await page.click('#select')
      if (i === 2) await shot('04-select')
      await page
        .locator('.card')
        .nth(i - 1)
        .click()
      await page.keyboard.press(key)
      await frame()
      assert.equal(await page.locator('dialog').evaluate((o) => o.open), false)
      assert.equal((await state()).mode, 'play')
      assert.equal((await state()).stage, i)
      await act('home')
    }
    await page.click('#launch')
    await wait(() => window.__VALZECT_DEBUG__.state().mode === 'launch')
    await frame(14)
    await shot('05-launch')
    await page.keyboard.press('Space')
    await frame()
    assert.equal((await state()).mode, 'play')
    await page.keyboard.down('d')
    await frame(12)
    await page.keyboard.up('d')
    assert((await state()).position[0] > 0)
    const beforeShot = (await act('audio')).sfxCount
    await page.mouse.move(614, 330)
    await page.mouse.down()
    await page.mouse.down({ button: 'right' })
    await frame(6)
    const chord = await state()
    assert(chord.charging && chord.bolts > 0)
    assert(chord.audio.sfxCount > beforeShot && chord.audio.sfxCount > 0)
    await page.mouse.up({ button: 'right' })
    await page.mouse.up()
    await page.keyboard.press('Escape')
    assert.equal((await state()).mode, 'pause')
    await page.click('#continue')
    await wait(() => window.__VALZECT_DEBUG__.state().mode === 'play')
    await act('invincible')
    for (const [i, n] of [
      [1, '06-viaduct'],
      [2, '10-clouds'],
      [3, '14-orbit'],
    ]) {
      await act('stage', i)
      await wait(() => window.__VALZECT_DEBUG__.state().enemies > 0)
      assert((await state()).types.includes('interceptor'))
      await checkTrack('stage' + i)
      await fps('stage' + i)
      await shot(n)
      if (i === 1) {
        await page.keyboard.down('k')
        await frame(24)
        await page.keyboard.up('k')
        await frame(6)
        await shot('07-ripper')
        await page.keyboard.press('2')
        await wait(() => window.__VALZECT_DEBUG__.state().echo === '01')
        await shot('08-relay')
      }
      if (i === 2) {
        await page.keyboard.down('k')
        await wait(() => window.__VALZECT_DEBUG__.state().locks === 12)
        assert.equal((await state()).distinctLocks, 12)
        await shot('11-lock12')
        await page.keyboard.up('k')
        assert.equal((await state()).missiles, 12)
        await frame(24)
        await shot('12-swarm')
        await fps('swarm')
        assert((await state()).stats.peak >= 6)
      }
      if (i === 3) {
        await page.keyboard.down('k')
        await frame(31)
        assert.equal((await state()).prisms, 6)
        await page.keyboard.up('k')
        assert.equal((await state()).rays, 6)
        await frame(9)
        await shot('15-hexaray')
      }
    }
    // Sample both counters in one turn so another hit cannot land between reads.
    const { combatAudio, starts } = await page.evaluate(() => ({
      combatAudio: window.__VALZECT_DEBUG__.audio(),
      starts: window.audioStarts.filter((s) => s.channels === 1).length,
    }))
    assert(combatAudio.sfxCount > 0)
    assert.equal(combatAudio.sfxCount, starts)
    console.log('Combat audio', combatAudio)
    // Simulated standard pad. Capture the requested haptic envelope with no physical vibration.
    await page.evaluate(() => {
      window.pad = {
        axes: [0.8, 0, 0, 0],
        buttons: Array.from({ length: 10 }, () => ({ pressed: false })),
        vibrationActuator: {
          playEffect: async (type, options) => {
            window.rumble = { type, ...options }
          },
        },
      }
      Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [window.pad] })
    })
    await act('stage', 1)
    await act('spawn', 'shield')
    await page.evaluate(() => {
      window.__VALZECT_DEBUG__.fill()
      window.pad.buttons[5].pressed = true
      window.pad.buttons[6].pressed = true
    })
    await frame(16)
    assert((await state()).position[0] > 0 && (await state()).charging)
    await page.evaluate(() => {
      window.pad.buttons[6].pressed = false
    })
    await frame()
    assert(!(await state()).types.includes('shield'))
    assert.equal(await page.evaluate(() => window.rumble?.type), 'dual-rumble')
    await page.evaluate(() => {
      window.pad.buttons[1].pressed = true
      window.pad.buttons[7].pressed = true
    })
    await frame(4)
    assert.equal((await state()).form, 2)
    assert((await state()).bolts > 0)
    await page.evaluate(() => {
      delete navigator.getGamepads
    })
    await frame(3)
    await act('stage', 3)
    await act('spawn', 'shield')
    await page.keyboard.down('k')
    await frame(12)
    await page.keyboard.up('k')
    await frame()
    assert(!(await state()).types.includes('shield'))
    assert.equal((await state()).rays, 6)
    await act('stage', 1)
    await act('spawn', 'shield', -2)
    await act('spawn', 'laser', 8, 8, -36)
    assert.deepEqual((await state()).types, ['shield', 'laser'])
    await page.keyboard.down('j')
    await wait(() => window.__VALZECT_DEBUG__.state().blocks > 0)
    await page.keyboard.up('j')
    await wait(() => window.__VALZECT_DEBUG__.state().warnings.includes('laser'))
    await frame(31)
    await shot('16-shield-laser')
    await page.keyboard.down('a')
    await frame(17)
    await page.keyboard.up('a')
    await wait(() => !window.__VALZECT_DEBUG__.state().warnings.includes('laser'))
    await frame(3)
    await shot('17-laser')
    await act('dodgeTest')
    assert((await state()).slow > 0)
    await act('spawn', 'interceptor', 0, 2, 1)
    assert((await state()).hostileShots > 0)
    await page.keyboard.press('q')
    assert.equal((await state()).bombs, 1)
    assert.equal((await state()).enemies, 0)
    assert.equal((await state()).hostileShots, 0)
    for (const [a, b] of [
      [0, 1],
      [0, 2],
      [1, 0],
      [1, 2],
      [2, 0],
      [2, 1],
    ]) {
      await act('stage', 1)
      await act('echo', a, b)
      await wait(() => !!window.__VALZECT_DEBUG__.state().echo)
      const s = await state()
      assert.equal(s.echo, String(a) + b)
      assert.equal(s.stats.echoes, 1)
    }
    for (let i = 1; i <= 3; i++) {
      await boot(page, '?stage=' + i + '&boss=1')
      await page.click('#config')
      await act('preloadAudio')
      await page.click('#continue')
      await wait(() => window.__VALZECT_DEBUG__.state().mode === 'play')
      await checkTrack('stage' + i)
      await act('invincible')
      const boss = (await state()).boss
      assert.equal(boss.parts.length, i === 1 ? 3 : 4)
      assert(boss.parts.at(-1).shield)
      await act('breakPart', boss.parts.length - 1)
      assert.equal((await state()).boss.parts.at(-1).hp, boss.parts.at(-1).max)
      await fps('boss' + i)
      await shot(['09-bastion', '13-levia', '18-crown'][i - 1])
      for (let j = 0; j < boss.parts.length - 1; j++) {
        await act('breakPart', j)
        assert.equal((await state()).boss.parts[j].hp, 0)
        await frame(7)
      }
      assert(!(await state()).boss.parts.at(-1).shield)
      if (i === 3) {
        await page.keyboard.press('e')
        assert((await state()).overdrive > 0)
        for (const f of [2, 0, 1]) {
          if ((await state()).form !== f) {
            await page.keyboard.press('' + (f + 1))
            await wait(() => window.__VALZECT_DEBUG__.state().transition === 0)
          }
          await page.keyboard.down('k')
          await frame(f === 1 ? 5 : 3)
          await page.keyboard.up('k')
        }
        await wait(() => window.__VALZECT_DEBUG__.state().played.length === 3)
        await page.keyboard.press('e')
        assert((await state()).special > 0)
        await shot('19-overdrive')
        await wait(() => window.__VALZECT_DEBUG__.state().mode === 'ending')
        await wait(() => window.__VALZECT_DEBUG__.state().timer > 1.23)
        await checkTrack('ending')
        assert(!(await state()).battleVisible)
        assert.equal((await state()).combatFx, 0)
        await shot('20-inversion')
        await wait(() => window.__VALZECT_DEBUG__.state().timer > 3.3)
        await shot('21-rain')
        await wait(() => window.__VALZECT_DEBUG__.state().mode === 'clear')
        const s = await state()
        assert.equal(s.audio.track, 'ending')
        assert.equal(s.finaleFx + s.combatFx, 0)
        assert(s.best >= s.score && s.score > 0)
        assert.match(await page.locator('#rank').innerText(), /^[SAB]$/)
        const offsets = await page.locator('#scene .panel').evaluate((panel) => {
          const center = ({ left, width }) => left + width / 2
          const axis = center(panel.getBoundingClientRect())
          return ['#again', '#tohome'].map((id) => {
            const button = panel.querySelector(id)
            const label = document.createRange()
            label.selectNodeContents(button)
            return {
              id,
              button: center(button.getBoundingClientRect()) - axis,
              label: center(label.getBoundingClientRect()) - axis,
            }
          })
        })
        for (const { id, button, label } of offsets) {
          assert(Math.abs(button) < 1 && Math.abs(label) < 1, id + ' off center ' + JSON.stringify(offsets))
        }
        console.log('Result centers (px from panel axis)', offsets)
        await shot('22-result')
        await boot()
        assert.equal((await state()).best, s.best)
      } else {
        await act('breakPart', boss.parts.length - 1)
        await wait(() => window.__VALZECT_DEBUG__.state().mode === 'upgrade')
        assert.equal(await page.locator('.upgrade').count(), 2)
        assert.equal(await page.locator('#scene #tohome').isVisible(), true)
        if (i === 1) await shot('23-upgrade')
        await page
          .locator('.upgrade')
          .nth(i - 1)
          .click()
        await wait(() => window.__VALZECT_DEBUG__.state().mode === 'intro')
        await page.keyboard.press('Enter')
        const next = await state()
        assert.equal(next.stage, i + 1)
        assert.equal(next.upgrades.length, 1)
      }
    }
    // Verify title-return button in gameplay and 3-way choice on sortie failed (dead)
    await act('stage', 2)
    await wait(() => window.__VALZECT_DEBUG__.state().mode === 'play')
    assert.equal(await page.locator('#navHome').isVisible(), true)
    await page.click('#navHome')
    assert.equal((await state()).mode, 'home')
    await act('stage', 2)
    await act('fail')
    await wait(() => window.__VALZECT_DEBUG__.state().mode === 'dead')
    const deadOffsets = await page.locator('#scene .panel').evaluate((panel) => {
      const center = ({ left, width }) => left + width / 2
      const axis = center(panel.getBoundingClientRect())
      return ['#again', '#restart', '#tohome'].map((id) => {
        const button = panel.querySelector(id)
        const label = document.createRange()
        label.selectNodeContents(button)
        return {
          id,
          button: center(button.getBoundingClientRect()) - axis,
          label: center(label.getBoundingClientRect()) - axis,
        }
      })
    })
    for (const { id, button, label } of deadOffsets) {
      assert(Math.abs(button) < 1 && Math.abs(label) < 1, id + ' off center ' + JSON.stringify(deadOffsets))
    }
    await page.click('#again')
    await wait(() => window.__VALZECT_DEBUG__.state().mode === 'intro')
    assert.equal((await state()).stage, 2)
    await act('fail')
    await wait(() => window.__VALZECT_DEBUG__.state().mode === 'dead')
    await page.click('#restart')
    await wait(() => window.__VALZECT_DEBUG__.state().mode === 'intro')
    assert.equal((await state()).stage, 1)
    await act('fail')
    await wait(() => window.__VALZECT_DEBUG__.state().mode === 'dead')
    await page.click('#tohome')
    assert.equal((await state()).mode, 'home')
    for (const [width, height, stage, name] of [
      [390, 844, 1, '24-portrait'],
      [844, 390, 2, '25-landscape'],
    ]) {
      const phone = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true })
      watch(phone)
      await boot(phone)
      await shot(name + '-title', phone)
      await phone.tap('#select')
      await phone
        .locator('.card')
        .nth(stage - 1)
        .tap()
      await phone.tap('#scene')
      await phone.waitForFunction(() => window.__VALZECT_DEBUG__.state().clock > 1.4)
      await phone.tap('[data-key=KeyK]')
      await phone.tap('[data-key=Digit3]')
      await phone.waitForFunction(() => window.__VALZECT_DEBUG__.state().form === 2)
      await frame(28, phone)
      await shot(name + '-play', phone)
      await phone.close()
    }
    await writeFile(
      '.artifacts/game-results.json',
      JSON.stringify({ gpu, results, combatAudio, errors }, null, 2),
    )
  }
  assert.deepEqual(errors, [])
  console.log('VALZECT gameplay PASS')
} finally {
  await browser.close()
  await server.close()
}
