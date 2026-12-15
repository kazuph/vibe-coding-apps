import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export default {
  base: './',
  build: { chunkSizeWarningLimit: 850 },
  plugins: [{
    // public/ HTML bypasses Vite's asset pipeline. Share the hangar's hashed font.
    name: 'dossier-font',
    async writeBundle({ dir }, bundle) {
      const font = Object.keys(bundle).find(name => /barlow-condensed-latin-700-normal-.*\.woff2$/.test(name))
      if (!font) this.error('Missing Barlow Condensed 700 for dossier')
      const path = join(dir, 'dossier.html')
      const html = await readFile(path, 'utf8')
      await writeFile(path, html.replace('node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2', font))
    },
  }],
}
