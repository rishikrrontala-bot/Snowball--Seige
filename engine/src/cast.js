// Sprite poses use a 48 by 48 grid. Feet, hands, face and cloth have separate
// tracks, so throwing while running keeps the stride and the aim independent.
import { canvas, brush, enlarge } from './places.js'
const ink = '#120f30',
  snow = '#fffcfa',
  blue = '#9bcbfa',
  shade = '#5c81ce',
  fire = '#ec273a',
  red = '#9f1538',
  warm = '#ffab18',
  cream = '#ffed86'
function hero(b, i, pose) {
  const { box, oval, path, poly } = b
  const stride = [0, 2, 4, 3, 0, -2, -4, -3][i],
    flutter = [1, 0, -1, -2, -1, 0, 1, 2][i]
  const run = pose === 1 || pose === 3,
    cast = pose === 2 || pose === 3,
    dash = pose === 4,
    hurt = pose === 5
  const step = run ? stride : dash ? 5 : 0
  const cy = 27 + (dash ? 3 : hurt ? -1 : run ? -Math.floor(Math.abs(step) / 2) : i < 4 ? 0 : 1)
  function boot(side) {
    const x = 24 + side * (3 + step),
      y = 37 - (run && step * side < 0 ? 3 : 0) - (dash && side < 0 ? 3 : 0)
    path(22 + side * 2, cy + 3, x - 2, y - 1, ink, 5)
    path(23 + side * 2, cy + 4, x - 1, y, '#2251ac', 3)
    box(x - 3, y - 1, 7, 5, ink)
    box(x + 3, y + 1, 3, 3, ink)
    box(x - 2, y, 5, 3, '#7f3935')
    box(x - 2, y, 5, 1, '#ffbd72')
    box(x + 2, y + 2, 3, 1, '#d97a36')
    if (dash) box(x - 4, y + 4, 11, 1, '#bbe7ff')
  }
  boot(1)
  boot(-1)
  for (let n = 0; n < 15; n++) {
    const y = cy - 2 + Math.round(Math.sin(0.38 * n + i * 0.8) * 1.7 + n * (run || dash ? -0.19 : 0.24))
    box(19 - n, y - 1, 2, 6, ink)
    box(19 - n, y, 2, 4, red)
    box(19 - n, y, 2, 2, n === 12 ? cream : fire)
  }
  const lean = dash ? 4 : hurt ? -3 : cast ? 2 : 0,
    x = 24 + lean
  function glove(side, reach, lift) {
    const u = 24 + side * reach,
      v = cy + lift
    path(x + side * 4 - 2, cy - 1, u - 2, v - 2, ink, 6)
    path(x + side * 4 - 1, cy, u - 1, v - 1, '#1262cf', 4)
    oval(u, v, 4, 4, ink)
    oval(u, v, 3, 3, red)
    oval(u, v - 1, 3, 2, fire)
    box(u - 1, v - 2, 2, 1, '#ffb093')
    box(u - side * 3 - 1, v - 1, 2, 4, snow)
  }
  glove(1, cast ? 15 : dash ? 12 : 9 - step * 0.6, cast ? -4 : dash ? 0 : 1)
  oval(24, cy + 2, 8, 8, ink)
  oval(24, cy + 1, 7, 7, '#123e9e')
  oval(26, cy + 1, 5, 6, '#1c77ef')
  box(22, cy - 1, 3, 5, '#69cbff')
  box(27, cy, 1, 7, blue)
  box(20, cy + 6, 10, 1, '#8bcffe')
  const y = cy - 11
  oval(x, y, 10, 10, ink)
  oval(x + 1, y, 9, 9, '#a34636')
  oval(x + 2, y + 1, 8, 7, '#ffa362')
  oval(x + 3, y + 1, 7, 6, '#ffdb9a')
  box(x - 8, y - 5, 5, 9, '#50212a')
  box(x - 6, y - 4, 3, 5, '#7c3625')
  for (const dx of [-4, 0, 5])
    poly(
      [
        [x + dx - 2, y - 6],
        [x + dx + 2, y - 6],
        [x + dx, y],
      ],
      '#512127',
    )
  for (const dx of [2, 8]) {
    box(x + dx, y + 1, 2, hurt || (!run && i === 7) ? 1 : 4, ink)
    if (!hurt) box(x + dx, y + 1, 1, 1, snow)
  }
  box(x - 1, y + 4, 3, 1, '#ff785a')
  box(x + 5, y + 5, 2, 1, '#94312f')
  const pom = x - 6 + Math.floor(flutter / 2)
  oval(pom, y - 11, 5, 4, ink)
  oval(pom, y - 11, 4, 3, blue)
  oval(pom, y - 12, 3, 2, snow)
  oval(x - 1, y - 6, 10, 7, ink)
  oval(x - 1, y - 6, 9, 6, red)
  oval(x, y - 7, 8, 5, fire)
  box(x - 4, y - 11, 6, 1, '#ff7561')
  box(x - 7, y - 9, 14, 2, snow)
  box(x - 11, y - 7, 22, 5, ink)
  box(x - 10, y - 6, 20, 3, fire)
  box(x - 8, y - 6, 16, 1, '#ff8560')
  for (let k = -8; k < 10; k += 4) box(x + k, y - 5, 1, 2, red)
  oval(x - 1, cy - 3, 10, 4, ink)
  oval(x - 1, cy - 3, 9, 3, red)
  box(x - 7, cy - 5, 14, 2, fire)
  box(x + 4, cy - 5, 3, 1, '#ff9c61')
  glove(-1, cast ? 9 : dash ? 11 : 8 + step * 0.65, cast ? 3 : dash ? -1 : 1)
  if (!cast && !dash && !hurt) {
    oval(34 - step * 0.65, cy - 2, 4, 4, ink)
    oval(34 - step * 0.65, cy - 2, 3, 3, blue)
    oval(35 - step * 0.65, cy - 3, 2, 2, snow)
  }
}
function snowman(b, i, pose, big) {
  const { box, path, oval, poly, shine } = b
  const swing = Math.round(Math.sin((i * Math.PI) / 4) * 3)
  const x = 24 + Math.round(swing / 2),
    y = pose === 1 ? 20 : 17 - Math.round(Math.abs(swing) * 0.5)
  for (const d of [-1, 1]) {
    const end = pose === 1 ? 15 : 25 + d * swing
    path(22 + d * 7, 28, 22 + d * 18, end, ink, 3)
    path(23 + d * 7, 29, 23 + d * 18, end + 1, '#bd612a')
    path(23 + d * 15, end + 1, 22 + d * 16, end - 5, ink, 2)
    if (big) {
      oval(24 + d * 18, end, 4, 4, '#00c2e6')
      shine(24 + d * 18, end, 3)
    }
  }
  function snowball(u, v, r) {
    oval(u, v, r, r - 1, ink)
    oval(u, v, r - 1, r - 2, shade)
    oval(u + 1, v - 1, r - 2, r - 3, blue)
    oval(u + 2, v - 2, r - 3, r - 4, snow)
  }
  snowball(24, 33, 12)
  for (const v of [31, 36]) oval(x + 4, v, 1, 2, ink)
  snowball(x, y, 11)
  box(x - 9, y - 15, 17, 10, ink)
  box(x - 7, y - 14, 3, 8, '#464271')
  box(x - 8, y - 10, 16, 3, big ? warm : fire)
  box(x - 12, y - 7, 24, 3, ink)
  box(x - 10, y - 7, 20, 1, '#554b76')
  for (const u of [2, 8]) {
    oval(x + u, y, 1, 2, ink)
    path(x + u - 2, y - (u === 2 ? 4 : 2), x + u + 1, y - (u === 2 ? 2 : 4), ink, 2)
  }
  poly(
    [
      [x + 5, y + 1],
      [x + 16, y + 2],
      [x + 5, y + 5],
    ],
    '#be4318',
  )
  box(x + 5, y + 1, 7, 2, warm)
  oval(x - 1, y + 9, 11, 4, ink)
  oval(x - 1, y + 9, 10, 3, red)
  box(x - 8, y + 7, 16, 2, fire)
  path(x - 7, y + 8, x - 15, y + 12 + swing, red, 4)
  path(x - 7, y + 8, x - 15, y + 12 + swing, fire, 2)
  if (big) shine(x - 2, y - 10, 2)
}
function penguin(b, i, pose, big) {
  const { box, path, oval, poly, shine } = b
  const swing = Math.round(Math.sin((i * Math.PI) / 4) * 3)
  const slide = pose === 2,
    charge = pose === 1
  const x = slide ? 29 : 24 + Math.round(swing * 0.5),
    y = slide ? 26 : charge ? 23 : 19
  for (const d of [-1, 1]) {
    const u = slide ? 10 : 23 + d * 7,
      v = slide ? 35 + d * 3 : 40 + d * Math.floor(swing / 2)
    oval(u, v, 6, 3, ink)
    oval(u, v, 5, 2, warm)
  }
  oval(23, 31, slide ? 17 : 13, slide ? 10 : 12, ink)
  oval(24, 31, slide ? 15 : 11, slide ? 8 : 10, '#273765')
  oval(26, 33, 10, 8, blue)
  oval(28, 32, 8, 7, snow)
  const end = slide ? 28 : charge ? 21 : 31 + swing
  path(14, 26, 5, end, ink, 6)
  path(14, 27, 5, end + 1, '#354574', 4)
  oval(x, y, 12, 12, ink)
  oval(x, y, 10, 11, '#28315b')
  for (const dx of [0, 6]) {
    oval(x + dx, y + 2, 5, 7, snow)
    oval(x + dx + 1, y + 1, 1, 2, ink)
    path(x + dx - 2, y - 3 + (dx ? 2 : 0), x + dx + 2, y - 1 - (dx ? 2 : 0), ink, 2)
  }
  poly(
    [
      [x + 4, y + 3],
      [x + 14, y + 4],
      [x + 5, y + 8],
    ],
    '#d75f1a',
  )
  box(x + 4, y + 3, 7, 2, warm)
  if (!slide) {
    oval(x, y + 9, 11, 3, big ? red : '#bf501a')
    box(x - 8, y + 7, 17, 2, big ? fire : cream)
  }
  if (big) {
    const v = y - 9
    box(x - 9, v - 4, 18, 6, ink)
    box(x - 8, v - 4, 16, 5, warm)
    for (const dx of [-7, 0, 7]) {
      poly(
        [
          [x + dx - 3, v - 2],
          [x + dx, v - 9],
          [x + dx + 3, v - 2],
        ],
        warm,
      )
      shine(x + dx, v - 7, 1, cream)
    }
    box(x - 8, v - 2, 16, 1, cream)
    box(x - 1, v - 4, 3, 3, fire)
  } else {
    box(x - 10, y - 10, 19, 3, '#32afaf')
    box(x - 10, y - 10, 19, 1, '#8dfdef')
  }
}
function captain(b, i, pose) {
  const { box, oval, path } = b
  const swing = Math.round(Math.sin((i * Math.PI) / 4) * 3)
  const n = pose === 1 ? -2 : 0
  for (const d of [-1, 1]) {
    const x = 24 + d * 6,
      y = 39 + Math.round(swing * d * 0.65)
    box(x - 4, 32, 8, y - 28, ink)
    box(x - 3, 34, 6, y - 34, '#313669')
    box(x - 4, y, 10, 5, ink)
    box(x - 3, y, 7, 1, warm)
    const u = 24 + d * 15,
      v = pose === 1 ? 16 : 30 - d * swing
    path(21 + d * 9, 24, u - 3, v, ink, 7)
    path(22 + d * 9, 25, u - 2, v, fire, 5)
    oval(u, v + 2, 5, 5, ink)
    oval(u, v + 2, 4, 4, '#ad5730')
    oval(u, v + 1, 3, 3, warm)
    box(u - 2, v, 4, 1, cream)
    box(20 + d * 11, 22, 9, 4, warm)
    box(20 + d * 11, 22, 9, 1, cream)
  }
  box(14, 22, 20, 15, ink)
  box(16, 23, 16, 12, red)
  box(19, 23, 10, 11, fire)
  for (let j = 0; j < 2; j++) {
    box(18, 27 + j * 4, 12, 1, warm)
    for (const u of [18, 28]) box(u, 26 + j * 4, 2, 3, cream)
  }
  box(14, 34, 20, 3, ink)
  box(21, 33, 6, 4, warm)
  box(23, 34, 2, 2, ink)
  box(12, 8 + n, 24, 16, ink)
  box(14, 10 + n, 20, 12, '#df7d3a')
  box(16, 11 + n, 16, 10, '#ffc381')
  for (const d of [-1, 1]) {
    const x = 24 + d * 5
    box(x - 2, 14 + n, 4, 4, ink)
    box(x - 1, 15 + n, 2, 2, pose === 1 ? fire : snow)
    path(x + d * 3 - 1, 12 + n, x - d * 2 - 1, 14 + n, ink, 2)
    path(23, 18 + n, 22 + d * 8, 20 + n, ink, 3)
    box(22 + d * 10, 15 + n, 3, 6, snow)
  }
  box(22, 16 + n, 4, 4, '#ee5d26')
  box(20, 21 + n, 8, 4, ink)
  for (let i = 0; i < 3; i++) box(21 + i * 2, 21 + n, 1, 3, snow)
  box(13, 3 + n, 22, 10, ink)
  box(15, 4 + n, 18, 6, fire)
  box(16, 4 + n, 3, 6, '#ff7750')
  box(11, 10 + n, 26, 2, ink)
  box(13, 9 + n, 22, 2, warm)
  oval(24, 7 + n, 4, 4, ink)
  oval(24, 7 + n, 3, 3, warm)
  box(23, 6 + n, 3, 3, cream)
}
export function createCast(k) {
  const portraits = {}
  for (const [name, rows, fn] of [
    ['hero', 6, hero],
    ['snowman', 1, snowman],
    ['penguin', 3, penguin],
    ['squareBoss', 2, snowman],
    ['lakeBoss', 3, penguin],
    ['worksBoss', 2, captain],
  ]) {
    const c = canvas(48 * 8, 48 * rows),
      b = brush(c)
    for (let pose = 0; pose < rows; pose++)
      for (let i = 0; i < 8; i++) {
        b.g.save()
        b.g.translate(i * 48, pose * 48)
        b.g.beginPath()
        b.g.rect(0, 0, 48, 48)
        b.g.clip()
        fn(b, i, pose, name.endsWith('Boss'))
        b.g.restore()
      }
    if (name.endsWith('Boss')) {
      const icon = canvas(48, 48)
      icon.getContext('2d').drawImage(c, 0, 0)
      portraits[name] = icon.toDataURL()
    }
    k.loadSprite(name, enlarge(c), { sliceX: 8, sliceY: rows })
  }
  return portraits
}
