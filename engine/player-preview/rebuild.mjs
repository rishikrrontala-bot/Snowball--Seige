// Build an offline copy of the VS Code player's levels without modifying its sources.
import { build } from 'vite'
import { createHash } from 'node:crypto'
import { readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Script } from 'node:vm'

const folder = fileURLToPath(new URL('./', import.meta.url))
const root = fileURLToPath(new URL('../', import.meta.url))
const editor = join(root, '..')
const source = join(editor, 'game.js')
const express = join(editor, 'express.js')
const snapshot = await readFile(source)
const expressSnapshot = await readFile(express)
const digest = createHash('sha256').update(snapshot).digest('hex')
const expressDigest = createHash('sha256').update(expressSnapshot).digest('hex')
const result = await build({
  root,
  configFile: false,
  logLevel: 'error',
  base: './',
  resolve: {
    alias: [
      { find: 'player-course', replacement: source },
      { find: 'player-battles', replacement: source },
      { find: /^\.\/express\.js$/, replacement: express },
    ],
  },
  build: {
    write: false,
    copyPublicDir: false,
    modulePreload: false,
    assetsInlineLimit: 180000,
    rollupOptions: { output: { format: 'iife', inlineDynamicImports: true } },
  },
})
const chunks = result.output.filter((item) => item.type === 'chunk')
if (chunks.length !== 1 || ![source, express].every(path => Object.hasOwn(chunks[0].modules, path))) {
  throw new Error('The player needs both game.js and express.js from the VS Code project.')
}
let output = chunks[0].code
for (const name of ['actors', 'arena', 'title']) {
  const image = await readFile(join(root, 'public', name + '.png'))
  output = output.replaceAll('./' + name + '.png', 'data:image/png;base64,' + image.toString('base64'))
}
const notice = await readFile(join(root, 'public/licenses/KAPLAY.md'), 'utf8')
new Script(output)
if (!(await readFile(source)).equals(snapshot) || !(await readFile(express)).equals(expressSnapshot)) {
  throw new Error('The source changed. Run the build again.')
}
const tmp = join(folder, 'siege-player.js.pending')
const provenance = '// Local game.js SHA-256 ' + digest + '\n// Local express.js SHA-256 ' + expressDigest
await writeFile(tmp, provenance + '\n/*\n' + notice + '\n*/\n' + output)
await rename(tmp, join(folder, 'siege-player.js'))
console.log('Built local preview from game.js and express.js', digest, expressDigest)

