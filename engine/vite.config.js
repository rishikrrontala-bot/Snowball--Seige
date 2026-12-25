import { defineConfig } from 'vite'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// Player sources are optional and read-only. Output stays in the engine folder.
export function playerModules(
  directory = new URL('../', import.meta.url),
) {
  const empty = fileURLToPath(new URL('./src/my-course.js', import.meta.url))
  const path = fileURLToPath(new URL('game.js', directory))
  const battles = fileURLToPath(new URL('part-2.js', directory))
  const course = existsSync(path) ? path : empty
  return {
    'player-course': course,
    'player-battles': existsSync(battles) ? battles : course,
  }
}
export default defineConfig({
  base: './',
  resolve: { alias: playerModules() },
  build: { assetsInlineLimit: 180000, modulePreload: false },
})
