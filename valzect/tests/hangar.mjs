import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({
  headless: true,
  channel: 'chromium',
  args: ['--mute-audio', '--enable-gpu', '--use-angle=metal'],
})
await mkdir('.artifacts', { recursive: true })
const path = process.env.FINAL ? '../making/rebirth/hangar-check' : '.artifacts'
await mkdir(path, { recursive: true })
const err = []
const shots = [
  ['01-rave-front34', 'rave', 'scylla', 0, -24, 7, 22.3, 4.72],
  ['02-rave-rear', 'rave', 'scylla', 0, 169, 9, 22.32, 4.73],
  ['03-morph-rave-to-scylla', 'rave', 'scylla', 0.45, -58, 11, 24.7, 6.235],
  ['04-scylla-front34', 'scylla', 'rave', 0, -36, 33, 20.35, 3.01],
  ['05-scylla-rear34', 'scylla', 'rave', 0, 146, 28, 21.55, 3.04],
  ['06-astraea-front34', 'astraea', 'rave', 0, -17, 6, 26, 5.73],
  ['07-astraea-rear', 'astraea', 'rave', 0, 174, 8, 26, 5.73],
  ['08-three-machines', 'split', 'rave', 0, -16, 29, 26.5, 3.54],
]
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  page.setDefaultTimeout(6000)
  page.on('pageerror', (e) => {
    console.log(e)
    err.push(e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      console.log(m.text())
      err.push(m.text())
    }
  })
  const url = server.resolvedUrls.local[0]
  await page.goto(url + '?mode=hangar&capture')
  await page.waitForFunction(() => window.hangar?.state.frames > 5, null, { timeout: 18000 })
  const gpu = await page.evaluate(() => hangar.gpu)
  console.log(gpu)
  const results = []
  if (process.env.EXTRA && !process.env.FINAL)
    for (const t of [0.15, 0.28, 0.37, 0.45, 0.5, 0.58, 0.68, 0.76, 0.85]) {
      shots.push(['test-' + t, 'rave', 'scylla', t, 90, 9, 29, 5.614])
      shots.push(['v-' + t, 'rave', 'scylla', t, -32, 21, 29, 5.614])
    }
  if (process.env.EXTRA && !process.env.FINAL)
    for (const m of ['rave', 'scylla', 'astraea', 'split', 'morph'])
      for (const az of [0, 90, 180, -90, 25, -25])
        shots.push([
          m + az,
          m === 'morph' ? 'rave' : m,
          'scylla',
          m === 'morph' ? 0.5 : 0,
          az,
          az === 25 ? 73 : az === -25 ? -28 : 4,
          30,
          m === 'scylla' ? 3.3 : 5,
        ])
  for (const [name, ...args] of shots) {
    const result = await page.evaluate(
      async ({ args, count }) => {
        hangar.shot(...args)
        const wait = () => new Promise((resolve) => requestAnimationFrame(resolve))
        await wait()
        await wait()
        await wait()
        const start = performance.now(),
          f = hangar.state.frames
        for (let i = 0; i < count; i++) await wait()
        const { calls, triangles, frames } = hangar.state
        return {
          calls,
          triangles,
          fps: Math.round((10000 * (frames - f)) / (performance.now() - start)) / 10,
        }
      },
      { args, count: process.env.FINAL ? 60 : 2 },
    )
    await page.screenshot({ path: path + '/' + name + '.jpg', quality: 96 })
    results.push({ name, ...result })
    console.log(name, result)
  }
  await writeFile('.artifacts/results.json', JSON.stringify({ gpu, results }, null, 2))
  await page.goto(url + '?mode=hangar')
  await page.waitForFunction(() => window.hangar?.state.frames > 2)
  await page.screenshot({ path: '.artifacts/ui.jpg' })
  if (!process.env.EXTRA) {
    const playback = []
    if (process.env.FINAL) assert.match(gpu, /Metal/)

    for (const target of ['scylla', 'astraea', 'scylla', 'rave', 'astraea', 'rave', 'split', 'rave']) {
      await page.getByText(target.toUpperCase(), { exact: true }).click()
      const sample = await page.evaluate(async () => {
        const wait = () => new Promise((r) => requestAnimationFrame(r))
        const first = await wait(),
          f = hangar.state.frames
        let now = first
        while (hangar.state.phase !== 1 && now - first < 3500) now = await wait()
        return {
          from: hangar.state.from,
          to: hangar.state.to,
          ms: Math.round(now - first),
          fps: Math.round(((hangar.state.frames - f) * 10000) / (now - first)) / 10,
          calls: hangar.state.calls,
          triangles: hangar.state.triangles,
        }
      })
      assert(sample.ms > 1600 && sample.ms < 2800)
      console.log(sample)
      playback.push(sample)
      await page.waitForFunction((m) => hangar.state.phase === 1 && hangar.state.to === m, target, {
        timeout: 9000,
      })
    }
    await writeFile('.artifacts/playback.json', JSON.stringify(playback, null, 2))
    await page.locator('#forms button').nth(1).click()
    await page.locator('#time').fill('450')
    await page.screenshot({ path: '.artifacts/ui-morph.jpg' })
    assert.equal(await page.evaluate(() => hangar.state.phase), 0.45)
    await page.locator('#time').fill('0')
    for (const [i, light] of (await page.locator('#lights button').all()).entries()) {
      await light.click()
      await page.screenshot({ path: '.artifacts/light' + i + '.jpg' })
    }
    await page.locator('#spin').click()
    await page.locator('#reset').click()
    await page.locator('#hide').click()
    await page.locator('#show').click()
    await page.setViewportSize({ width: 390, height: 844 })
    await page.screenshot({ path: '.artifacts/mobile.jpg' })
    await page.locator('#time').fill('1000')
    await page.screenshot({ path: '.artifacts/mobile-air.jpg' })
  }
  assert.deepEqual(err, [])
} finally {
  await browser.close()
  await server.close()
}
