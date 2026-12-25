// Paint static scenery once at half resolution. Every pixel is two arena units.
import { ice, belts } from './campaign.js'
export function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
export function enlarge(c, scale = 2) {
  const out = canvas(c.width * scale, c.height * scale),
    g = out.getContext('2d')
  g.imageSmoothingEnabled = false
  g.drawImage(c, 0, 0, out.width, out.height)
  return out
}
export function brush(c) {
  const g = c.getContext('2d')
  function box(x, y, w, h, color) {
    g.fillStyle = color
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  function oval(x, y, w, h, color) {
    for (let i = -h; i <= h; i++) {
      const span = Math.round(w * Math.sqrt(1 - (i * i) / (h * h)))
      box(x - span, y + i, span * 2 + 1, 1, color)
    }
  }
  function path(x, y, u, v, color, n = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x - u), Math.abs(y - v))))
    for (let i = 0; i <= steps; i++) box(x + ((u - x) * i) / steps, y + ((v - y) * i) / steps, n, n, color)
  }
  function poly(pts, col) {
    const ys = pts.map((p) => p[1])
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
      const edge = []
      for (let i = 0; i < pts.length; i++) {
        const [x1, y1] = pts[i],
          [x2, y2] = pts[(i + 1) % pts.length]
        if (y1 > y !== y2 > y) edge.push(x1 + ((x2 - x1) * (y - y1)) / (y2 - y1))
      }
      edge.sort((a, b) => a - b)
      for (let j = 0; j + 1 < edge.length; j += 2) box(edge[j], y, edge[j + 1] - edge[j] + 1, 1, col)
    }
  }
  function shine(x, y, r, col = '#fffec3') {
    box(x - r, y, 2 * r + 1, 1, col)
    box(x, y - r, 1, 2 * r + 1, col)
    if (r > 2) box(x - 1, y - 1, 3, 3, col)
  }
  function glow(x, y, r, col) {
    const grad = g.createRadialGradient(x, y, 1, x, y, r)
    grad.addColorStop(0, col)
    grad.addColorStop(1, col.slice(0, 7) + '00')
    box(x - r, y - r, r * 2, r * 2, grad)
  }
  function wash(y, h, ...cols) {
    const grad = g.createLinearGradient(0, y, 0, y + h)
    cols.forEach((col, i) => grad.addColorStop(i / (cols.length - 1), col))
    box(0, y, c.width, h, grad)
  }
  return { g, box, oval, path, poly, shine, glow, wash }
}
const ink = '#141740',
  gold = '#ffb52b',
  light = '#fff6be'
function pine(b, x, y, n) {
  const { box, path, poly } = b
  box(x - 1, y - n, 4, n, ink)
  for (let i = 0; i < 3; i++) {
    const w = Math.round(n * (0.35 - 0.055 * i)),
      h = Math.round(n * 0.49),
      base = y - Math.round(n * (0.12 + i * 0.22))
    for (const [j, col] of ['#0e1b45', '#144773', '#116682', '#6abde1', '#eafaff'].entries()) {
      const r = w - (j > 2 ? j - 1 : 0),
        bot = base - j * 2
      poly(
        [
          [x, base - h - 1],
          [x + r, bot - 2],
          [x + r - 3, bot - 2],
          [x + 1, bot + 2],
          [x - r, bot],
        ],
        col,
      )
    }
    path(x, base - h + 2, x + w - 1, base - 4, '#82c4fb')
    box(x - 1, base - 7, 3, 3, '#cdf3ff')
  }
}
function crystal(b, x, y, w, h, tilt = 0) {
  const { poly, path, shine } = b
  const a = [x + tilt, y - h],
    l = [x - w + tilt, y - h + 10],
    r = [x + w + tilt, y - h + 10],
    base = [x, y],
    m = [x + tilt - 1, y - h + 13]
  poly([a, l, [x - w, y - 5], base, [x + w, y - 5], r], ink)
  poly([a, [l[0] + 1, l[1]], m, r], '#cefffd')
  poly([[l[0] + 1, l[1]], m, [x - 2, y - 3], [x - w + 1, y - 6]], '#2bcede')
  poly([m, [r[0] - 1, r[1]], [x + w - 1, y - 6], [x - 2, y - 3]], '#3274ed')
  poly([m, [x - 2, y - 3], [x + w - 1, y - 6]], '#744ada')
  poly([[l[0] + 1, l[1]], m, [x - w + 2, y - 7]], '#81fefa')
  path(...a, ...l, '#ffffff')
  path(...m, x - 2, y - 3, '#9febff')
  shine(...a, 2, '#ffffff')
}
function gift(b, x, y, w, color) {
  const { box, path } = b
  box(x, y, w, w, ink)
  box(x + 1, y + 1, w - 2, w - 3, color)
  box(x + 1, y + w - 3, w - 2, 2, '#561e5866')
  box(x + 1, y + 1, w - 2, 1, '#fff6a7')
  box(x, y + 3, w, 1, ink)
  const m = x + Math.floor(w / 2)
  box(m - 1, y, 2, w - 1, gold)
  for (const s of [-1, 1]) {
    path(m, y, m + s * 3, y - 3, gold)
    path(m + s * 3, y - 3, m + s * 4, y - 1, light)
    path(m + s * 4, y - 1, m, y, gold)
  }
}
function lake() {
  const c = canvas(480, 270),
    b = brush(c),
    { g, box, oval, path, poly, shine, glow, wash } = b
  let seed = 243,
    rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  wash(0, 270, '#305998', '#8eb9e6', '#ade1f7', '#8cccee', '#5383c7')
  for (let i = 0; i < 5600; i++) {
    const x = rand() * 480,
      y = rand() * 270,
      w = 1 + rand() * 4
    box(x, y, w, 1, rand() < 0.4 ? '#bcefff57' : '#377ab41d')
  }
  for (const zone of ice) {
    const x = zone.x / 2,
      y = zone.y / 2,
      w = Math.round(zone.rx / 2),
      h = zone.ry / 2
    oval(x, y + 2, w + 2, h + 2, '#def8ff')
    oval(x, y - 1, w + 2, h + 1, '#5688c6')
    oval(x, y, w, h, '#82edff')
    g.save()
    g.beginPath()
    g.ellipse(x, y, w - 1, h - 1, 0, 0, Math.PI * 2)
    g.clip()
    wash(y - h, 2 * h, '#366fb8', '#43bdde', '#58dee0', '#469dda', '#346bc5')
    for (let j = 0; j < 16; j++) {
      let a = x - w + rand() * 250
      const width = 1 + rand() ** 3 * 17
      poly(
        [
          [a, y - h],
          [a + width, y - h],
          [a + width - 125, y + h],
          [a - 125, y + h],
        ],
        '#d2ffff2b',
      )
    }
    for (let j = 0; j < 230; j++)
      box(x - w + rand() * w * 2, y - h + rand() * h * 2, 1 + rand() * 11, 1, '#bffaff47')
    for (let j = 0; j < 12; j++) {
      const a = rand() * 6.28,
        dx = Math.cos(a),
        dy = Math.sin(a)
      let X = x + w * dx,
        Y = y + h * dy
      for (let n = 0; n < 3; n++) {
        const u = X - dx * 11 + rand() * 12 - 6,
          v = Y - dy * 11 + rand() * 12 - 6
        path(X, Y, u, v, '#2873ad9e')
        path(X, Y - 1, u, v - 1, '#cffaffad')
        X = u
        Y = v
      }
    }
    g.restore()
    for (let i = 0; i < 6; i++) shine(x - w / 2 + rand() * w, y - h / 1.4 + rand() * h * 1.4, 2, '#d6ffff')
  }
  wash(0, 25, '#0c1446', '#18629d')
  for (let i = 0; i < 480; i++) {
    const y = Math.sin(i / 29) * 5 + 8
    box(i, y - 9, 1, 11 + rand() * 3, '#33e9d048')
    box(i, y, 1, 3, '#65ffcd95')
    if (i % 6 === 0) box(i, rand() * 19, 1, 1, 'white')
  }
  for (let i = -20; i < 500; i += 16) {
    const y = 8 + Math.floor(rand() * 13)
    poly(
      [
        [i - 27, 25],
        [i, y],
        [i + 26, 25],
      ],
      '#112e65',
    )
    poly(
      [
        [i - 12, Math.round((25 + y) / 2)],
        [i, y],
        [i + 10, y + 7],
        [i + 3, y + 5],
        [i, y + 6],
      ],
      '#7dc1ef',
    )
  }
  for (const top of [true, false]) {
    const y = top ? 21 : 258
    if (!top) wash(252, 18, '#305395', '#102053')
    for (let x = 0; x <= 490; x += 9) {
      oval(x, y + 3, 12, 4, '#5577bc')
      oval(x, y, 12, 5, '#b6defa')
      oval(x, y - 2, 12, 3, '#e9fbff')
    }
    for (let x = 2; x < 498; x += 10 + rand() * 13)
      pine(b, x, y + 5 + Math.floor(rand() * 6), Math.floor(14 + rand() * 24))
  }
  for (const x of [0, 479]) {
    for (let y = 26; y < 265; y += 13) {
      oval(x, y + 2, 15, 13, '#5b88c2')
      oval(x, y, 14, 12, '#def9ff')
      pine(b, x + Math.round((x ? -1 : 1) * rand() * 9), y, Math.floor(25 + rand() * 25))
    }
  }
  for (const x of [24, 448])
    for (const y of [56, 240]) {
      glow(x, y - 11, 25, '#21ffffb0')
      crystal(b, x, y, 6, 36, x < 30 ? 7 : -7)
      crystal(b, x + 9, y + 1, 4, 21, 3)
    }
  return enlarge(c)
}
function factory() {
  const c = canvas(480, 270),
    b = brush(c),
    { box, path, oval, glow, wash } = b
  let seed = 319,
    rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  wash(0, 270, '#5b344d', '#d07b59', '#e2a466', '#d07c55', '#5a304a')
  for (let j = 0; j < 24; j++) {
    const y = j * 12
    for (let x = -Math.floor(rand() * 70); x < 480; x += 76) {
      box(x, y, 75, 11, ['#ffdc9452', '#fcd39340', '#da895650', '#eab57845'][Math.floor(rand() * 4)])
      box(x, y, 75, 1, '#ffce865e')
      box(x, y + 11, 76, 1, '#6a30404d')
      box(x + 75, y, 1, 12, '#64354766')
      for (let i = 0; i < 9; i++)
        box(x + rand() * 58, y + rand() * 9 + 1, rand() * 16, 1, i % 2 ? '#ffd18840' : '#74384922')
      for (const dx of [2, 72]) box(x + dx, y + 5, 1, 1, '#6235429c')
    }
  }
  // Brass floor medallion surrounding the station clock.
  for (const [r, col] of [
    [59, '#904353'],
    [57, '#f7c578'],
    [55, '#82394a'],
    [53, '#a54445'],
    [48, '#eeb46c'],
    [46, '#993f44'],
  ])
    oval(240, 135, r, Math.round(r * 0.78), col)
  for (let j = 0; j < 24; j++) {
    const a = (j * Math.PI) / 12
    oval(240 + Math.cos(a) * 51, 135 + Math.sin(a) * 40, 1, 1, '#ffce82')
  }
  for (const belt of belts) {
    const x = Math.round(belt.x / 2),
      y = Math.round(belt.y / 2),
      w = belt.w / 2
    box(x - 4, y - 17, w + 8, 36, '#65333d')
    box(x - 4, y - 17, w + 8, 33, ink)
    box(x, y - 13, w, 27, '#42374f')
    for (let n = x; n < x + w; n += 9) {
      box(n, y - 13, 8, 26, '#57495d')
      box(n, y - 12, 1, 24, '#725763')
      box(n, y - 11, 8, 22, '#59475d')
    }
    for (const d of [-16, 13]) {
      box(x - 2, y + d, w + 4, 2, '#ed8d36')
      for (let n = x; n < x + w; n += 10) {
        box(n, y + d, 6, 2, '#ffdf76')
        box(n + 7, y + d, 3, 2, '#68313a')
      }
    }
    for (const n of [x - 4, x + w - 3]) {
      box(n, y - 15, 8, 30, ink)
      box(n + 1, y - 14, 6, 28, '#6b4e6d')
      for (let j = -12; j <= 12; j += 6) box(n + 3, y + j, 2, 2, '#e3b998')
    }
  }
  for (const x of [0, 464]) {
    box(x, 0, 16, 270, '#3b2239')
    box(x + 2, 0, 11, 270, '#864439')
    box(x + 4, 0, 2, 270, '#e59751')
    for (let y = 16; y < 269; y += 30) {
      box(x, y, 16, 7, ink)
      box(x, y + 1, 16, 4, '#bb7034')
      box(x + 6, y + 1, 4, 3, light)
      if (y % 60 === 16) gift(b, x + 2, y - 14, 12, '#ce2446')
    }
  }
  for (const y of [0, 249]) {
    box(0, y, 480, 21, '#311c31')
    for (let x = 0; x < 480; x += 36) {
      box(x, y + 1, 34, 16, '#733e37')
      for (let j = 0; j < 4; j++) {
        box(x + 3 + j * 7, y + 2, 6, 12, '#ee8438')
        box(x + 4 + j * 7, y + 3, 4, 8, '#ffe883')
      }
      box(x, y + 7, 34, 1, '#914339')
      box(x, y + 16, 34, 3, '#b96339')
      glow(x + 15, y + 7, 25, '#ffad3955')
    }
    for (let x = 0; x < 485; x += 3) {
      const n = y + 6 + Math.round(8 * Math.abs(Math.sin(x / 29)))
      oval(x, n, 4, 3, '#112e35')
      oval(x, n - 1, 3, 2, '#106149')
      box(x, n - 2, 2, 1, '#44b476')
      if (x % 9 === 0) {
        const col = ['#ff4f46', '#ffe164', '#43ffff'][(x / 9) % 3]
        oval(x, n + 2, 1, 2, col)
        glow(x, n + 2, 7, col + '95')
        box(x, n + 1, 1, 1, light)
      }
    }
  }
  for (const x of [15, 458, 97, 376]) {
    for (let i = 0; i < 3; i++)
      gift(b, x + i * 10 - 10, 261 - Math.floor(rand() * 9), 11, ['#e93843', '#299780', '#7d5fd9'][i])
  }
  for (const x of [22, 456])
    for (const y of [35, 247]) {
      pine(b, x, y, 35)
      for (const u of [-6, 2, 7]) gift(b, x + u - 3, y - 5 + rand() * 4, 8, u > 0 ? '#fd413d' : '#138a78')
    }
  return enlarge(c)
}
function landmark(id) {
  const c = canvas(80, 80),
    b = brush(c),
    { box, oval, path, shine, glow } = b
  if (id === 'lake') {
    glow(40, 35, 34, '#39ffffbc')
    for (const [y, col] of [
      [54, ink],
      [52, '#3575b5'],
      [49, '#d7feff'],
      [48, '#74dff9'],
      [46, '#234586'],
    ])
      oval(40, y, 24, 10, col)
    for (let j = -2; j <= 2; j++) shine(40 + j * 9, 58 - Math.abs(j) * 2, 2, '#e5fcff')
    crystal(b, 39, 49, 10, 45, 2)
    crystal(b, 29, 51, 7, 30, -8)
    crystal(b, 51, 51, 7, 32, 7)
    crystal(b, 40, 55, 6, 24, 0)
    glow(39, 27, 22, '#b0ffff70')
  } else {
    for (let i = -1; i <= 1; i++) {
      const x = 40 + i * 13
      box(x - 7, 22, 14, 38, ink)
      box(x - 5, 24, 10, 34, '#a12939')
      box(x - 5, 25, 2, 32, '#f9763c')
      box(x - 5, 44, 10, 3, gold)
    }
    box(17, 55, 47, 8, ink)
    box(19, 56, 43, 4, '#ce6233')
    box(19, 56, 43, 1, light)
    for (const [r, col] of [
      [22, ink],
      [20, '#a04321'],
      [19, gold],
      [17, light],
      [16, ink],
      [14, '#ffeaac'],
    ])
      oval(40, 29, r, r, col)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      box(39 + Math.cos(a) * 12, 28 + Math.sin(a) * 12, 2, 2, '#753039')
    }
    path(40, 29, 35, 24, ink, 2)
    path(40, 29, 43, 19, ink, 2)
    oval(40, 29, 2, 2, '#d44430')
    for (const [x, y, col] of [
      [15, 51, '#dc2848'],
      [27, 55, '#147e72'],
      [54, 51, '#4a83f4'],
    ])
      gift(b, x, y, 12, col)
    shine(26, 14, 3)
  }
  return enlarge(c)
}
export function createPlaces(k) {
  const previews = {}
  for (const id of ['lake', 'works']) {
    const ground = id === 'lake' ? lake() : factory(),
      center = landmark(id)
    k.loadSprite(id, ground)
    k.loadSprite(id + 'Center', center)
    const card = canvas(360, 175),
      g = card.getContext('2d')
    g.drawImage(ground, 0, 0, 360, 175)
    g.drawImage(center, 134, 34, 92, 92)
    previews[id] = card.toDataURL()
  }
  return previews
}
