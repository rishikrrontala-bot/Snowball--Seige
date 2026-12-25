import {
  instructions,
  modeNames,
  accents,
  upcoming,
  starClock,
  splitDuet,
  swimmerHeight,
} from './starfall.js'

// Every route is drawn in the same 960 × 540 game coordinates as the courier.
// The lit cross-section is the precise location where a cue is judged.
export function makeStarPainter({
  g,
  box,
  circle,
  polygon,
  text,
  shine,
  festoon,
  pine,
  mountains,
  present,
  headwear,
  outfit,
}) {
  const ink = '#071631',
    snow = '#f9ffff',
    gold = '#ffdd68',
    red = '#ff5473',
    mint = '#6effcb'
  const TAU = Math.PI * 2
  const axis = 176
  const palettes = {
    spruce: ['#182555', '#448bbb', '#a1e4d5'],
    reef: ['#116098', '#163570', '#090d36'],
    choir: ['#370e32', '#843448', '#df7048'],
    ballroom: ['#181144', '#5f50a3', '#ea9ccf'],
    orchard: ['#611e55', '#d34b57', '#ffbc49'],
    eclipse: ['#090821', '#203063', '#836abb'],
  }
  function at(x, y, draw, scale = 1) {
    g.save()
    g.translate(Math.round(x), Math.round(y))
    g.scale(scale, scale)
    draw()
    g.restore()
  }
  function line(x, y, u, v, w, c) {
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(u, v)
    g.strokeStyle = c
    g.lineWidth = w
    g.stroke()
  }
  function ring(x, y, r, w, c) {
    g.beginPath()
    g.arc(x, y, r, 0, TAU)
    g.strokeStyle = c
    g.lineWidth = w
    g.stroke()
  }
  function star(x, y, r, color) {
    const points = []
    for (let k = 0; k < 10; k++) {
      const a = (k * TAU) / 10 - 1.571
      const length = k % 2 ? 0.46 * r : r
      points.push([x + Math.cos(a) * length, y + Math.sin(a) * length])
    }
    polygon(points, color)
  }
  function gem(x, y, r, c) {
    polygon(
      [
        [x - r, y],
        [x, y - r * 1.4],
        [x + r, y],
        [x, y + r * 1.4],
      ],
      ink,
    )
    polygon(
      [
        [x - r + 3, y],
        [x, y - r * 1.4 + 4],
        [x + r - 3, y],
        [x, y + r * 1.4 - 4],
      ],
      c,
    )
    line(x - r * 0.55, y, x, y - r * 0.91, 2, snow)
  }
  function flare(x, y, r, c) {
    circle(x, y, r, c + '14')
    circle(x, y, r * 0.65, c + '26')
    circle(x, y, r * 0.32, c + '32')
  }
  function field(width, drift, draw) {
    const index = Math.floor(drift / width)
    for (let i = index - 1; i <= index + Math.ceil(960 / width) + 1; i++) draw(i * width - drift, i)
  }
  function eyes(x, y, d, c = gold) {
    for (const sign of [-1, 1]) {
      line(x + sign * (d + 4), y - 3, x + sign * (d - 4), y + 2, 7, ink)
      line(x + sign * (d + 4), y - 3, x + sign * (d - 4), y + 2, 4, c)
    }
  }
  function hero(t, coat = '#2384eb', back = false) {
    for (let j = 0; j < 8; j++) {
      const wave = Math.sin(t * 12 - 0.65 * j) * 3
      box(-10 - 4 * j, wave - 8, 6, 8, ink)
      box(-10 - 4 * j, wave - 7, 5, 5, red)
    }
    box(-13, -9, 26, 24, ink)
    box(-10, -5, 20, 16, coat)
    box(-11, 0, 22, 3, '#a8fdff')
    for (const d of [-1, 1]) {
      box(d * 15 - 5, -6, 10, 12, ink)
      box(d * 15 - 3, -4, 6, 7, red)
      box(d * 7 - 5, 11, 11, 8, ink)
    }
    circle(0, -16, 15, ink)
    circle(1, -15, 12, back ? '#71373a' : '#ffbe86')
    if (!back) {
      box(5, -17, 4, 6, ink)
      box(10, -11, 4, 2, red)
    }
    box(-14, -8, 28, 6, '#e72450')
    const hat = outfit()
    if (hat === 'classic') {
      box(-15, -26, 30, 7, ink)
      box(-12, -32, 23, 10, ink)
      box(-10, -30, 19, 9, red)
      circle(-10, -31, 5, snow)
      box(-13, -24, 26, 4, snow)
    } else headwear(hat, t)
  }
  function stars(s) {
    for (let i = 0; i < 64; i++) {
      const u = (i * 193 + 960 - ((s.time * 8) % 960)) % 960
      const y = 86 + ((i * 71) % 295)
      if (i % 8 === 0) shine(u, y, 3 + Math.sin(s.time * 2 + i), snow)
      else box(u, y, 2, 2, '#ffffff95')
    }
  }
  function aurora(t) {
    for (let i = 0; i < 960; i += 5) {
      const u = i + t * 41
      const y = 178 + Math.sin(u * 0.011) * 34 + Math.sin(u * 0.021) * 14
      const h = 64 + Math.cos(u * 0.081) * 23
      box(i, y - h, 5, h, '#3effdf20')
      box(i, y - 14, 5, 12, '#60ffc62b')
      box(i, y - 3, 5, 4, '#abffe54f')
    }
  }
  function base(s) {
    const t = s.time,
      r = s.route.region
    const palette = palettes[r]
    const sky = g.createLinearGradient(0, 80, 0, 470)
    palette.forEach((c, i) => sky.addColorStop(i / 2, c))
    box(0, 0, 960, 540, sky)
    if (r !== 'reef') stars(s)
    if (r === 'eclipse') {
      aurora(t)
      flare(465, 223, 164, '#fe96cf')
      circle(465, 221, 77, '#ffd89c')
      circle(457, 216, 74, '#141739')
      for (let n = 0; n < 18; n++) {
        const a = t * 0.08 + (n * TAU) / 18
        shine(465 + Math.sin(a) * 101, 221 + Math.cos(a) * 101, 3, gold)
      }
      mountains(t * 19, 444, 165, 162, '#2d2760')
      field(88, t * 45, (x, i) => pine(x, 478, 108 + 34 * Math.sin(i * 7), '#151946'))
    }
    if (r === 'spruce') {
      aurora(t)
      circle(680, 151, 32, '#fff7d1')
      mountains(Math.sin(t * 0.3) * 40, 298, 156, 180, '#2a5184')
    }
    if (r === 'reef') {
      for (let j = 0; j < 9; j++) {
        const x = j * 132 + Math.sin(t * 0.56 + j) * 33
        polygon(
          [
            [x, 80],
            [x + 25, 80],
            [x - 80, 402],
            [x - 213, 402],
          ],
          '#30edef10',
        )
      }
      field(157, t * 25, (x, i) => {
        const h = 114 + 50 * Math.sin(i * 4)
        for (const side of [-1, 1]) {
          const u = x + side * 18
          line(x, 468, u, 468 - h, 15, '#732c69')
          for (let j = 1; j <= 3; j++) {
            const y = 452 - (h * j) / 4
            const x1 = u + side * (15 + j * 7)
            line(x, y, x1, y - 23, 10, '#ae427f')
            line(x1, y - 23, x1, y - 48, 10, '#ae427f')
            circle(x1, y - 48, 6, '#ff889c')
          }
          circle(u, 468 - h, 8, '#ff8499')
        }
        for (let j = 0; j < 6; j++) {
          const y = 463 - ((t * 40 + j * 93 + i * i * 31) % 365)
          ring(x + 64 + Math.sin(j + t) * 21, y, 3 + j, 1.5, '#b6fbff66')
        }
      })
      field(212, t * 48, (x) => festoon(x, 97, 212, t))
      for (let i = 0; i < 13; i++) {
        const u = 1030 - ((i * 157 + t * 34) % 1110),
          y = 160 + ((i * 21) % 102) + Math.sin(t + i) * 11
        polygon(
          [
            [u, y],
            [u + 12, y - 5],
            [u + 24, y + 5],
            [u + 24, y - 5],
            [u + 12, y + 5],
          ],
          '#58d7fa68',
        )
      }
    }
    if (r === 'choir') {
      for (let j = 0; j < 31; j++) {
        const x = j * 32 - 10
        const h = 129 + 64 * Math.cos(j * 0.42) + 16 * Math.sin(t * 2 + j)
        box(x, 365 - h, 28, h, '#4c1b39')
        box(x + 4, 369 - h, 20, h - 4, '#ab5e3c')
        box(x + 7, 369 - h, 5, h - 4, '#ffb45b')
        box(x, 361 - h, 28, 8, '#ffbd62')
        box(x + 6, 385 - h, 16, 11, '#431435')
      }
      for (let j = 0; j < 7; j++) {
        circle(j * 160, 65, 104, '#611331')
        circle(j * 160, 52, 106, '#9c2043')
        festoon(j * 160, 139, 160, t)
      }
      box(0, 357, 960, 114, '#44152d')
      box(0, 353, 960, 7, '#f5a255')
      const beat =
        (s.x - s.route.marks[s.route.segments[s.fight.modeIndex].first].t) /
        s.route.segments[s.fight.modeIndex].spacing
      for (let j = 0; j < 24; j++) {
        const active = (Math.floor(beat) + 96) % 24 === j
        box(j * 40 + 2, 375, 36, active ? 70 : 83, active ? gold : '#edd9ae')
        box(j * 40 + 2, active ? 445 : 458, 36, 6, '#ac6257')
        if (![2, 6].includes(j % 7)) box(j * 40 + 30, 375, 19, 51, ink)
      }
    }
    if (r === 'ballroom') {
      field(167, t * 28, (x, i) => {
        box(x, 96, 33, 377, '#2d225c')
        box(x + 6, 98, 6, 370, '#9660a1')
        for (const z of [115, 409]) box(x - 8, z, 49, 14, '#c987ad')
        ring(x + 100, 228, 84, 7, '#a5769e')
        line(x + 100, 84, x + 100, 145, 3, '#e9a77d')
        at(x + 100, 145, () => {
          g.rotate(Math.sin(t + i) * 0.17)
          for (let j = -2; j <= 2; j++) {
            const h = 13 - Math.abs(j) * 6
            line(0, 0, j * 17, h, 3, '#f7cb7d')
            circle(j * 17, h - 5, 4, '#fff3b7')
            flare(j * 17, h - 5, 16, '#ffeeac')
            gem(j * 17, h + 13, 6, '#95e3ff')
          }
        })
      })
      box(0, 271, 960, 201, '#ab66c749')
      for (let i = 0; i < 90; i++)
        box(
          (i * 187 + 960 - ((t * 41) % 960)) % 960,
          275 + ((i * 53) % 189),
          12 + (i % 29),
          2,
          '#ffa9f154',
        )
    }
    if (r === 'orchard') {
      circle(596, 260, 106, '#ffce6d')
      mountains(t * 19, 440, 181, 147, '#a0394f')
      field(196, t * 42, (x, i) => {
        const h = 140 + Math.sin(i * 18) * 55
        pine(x, 471, h, '#5b2549')
        for (let j = 0; j < 10; j++)
          circle(
            x + Math.cos(j * 2.7) * j * 3,
            470 - h * 0.85 + h * j * 0.066,
            5,
            [gold, red, '#83ffd8'][j % 3],
          )
        const y = 150 + 40 * Math.sin(i * 13 + t * 0.56)
        line(x + 78, 82, x + 78, y, 3, '#722347')
        circle(x + 78, y + 22, 24, '#982643')
        circle(x + 78, y + 22, 20, '#e15740')
        star(x + 78, y + 22, 12, '#ffa638')
        festoon(x, 105, 196, t)
      })
      for (let i = 0; i < 50; i++)
        circle((i * 173) % 960, 470 - ((i * 145 + t * 53) % 374), 1 + (i % 3), '#ffdf814c')
    }
    box(0, 80, 960, 392, '#060c3333')
  }

  function tinWolf(t) {
    for (const d of [-1, 1]) {
      polygon(
        [
          [d * 27, -4],
          [d * 30, -35],
          [d * 7, -19],
        ],
        ink,
      )
      polygon(
        [
          [d * 22, -10],
          [d * 26, -27],
          [d * 12, -15],
        ],
        red,
      )
      box(d * 22 - 8, 10 + Math.sin(t * 12) * d * 3, 15, 12, ink)
    }
    polygon(
      [
        [-32, -10],
        [-20, -24],
        [20, -24],
        [32, -10],
        [30, 8],
        [0, 26],
        [-30, 8],
      ],
      ink,
    )
    polygon(
      [
        [-28, -9],
        [-18, -19],
        [18, -19],
        [28, -9],
        [25, 6],
        [0, 20],
        [-25, 6],
      ],
      '#7183b5',
    )
    box(-25, -10, 50, 13, ink)
    eyes(0, -4, 13, red)
    polygon(
      [
        [-14, 7],
        [0, 1],
        [14, 7],
        [0, 17],
      ],
      snow,
    )
    circle(0, 7, 5, ink)
    box(-18, 17, 36, 5, red)
  }

  function sled(s, marks) {
    const t = s.time,
      f = s.fight,
      now = starClock(s)
    const cx = 480 + Math.sin(t * 0.64) * 75
    box(0, 184, 960, 289, '#b0e8f9')
    function lane(i, u) {
      return cx + (480 - cx) * u + (i - 1) * (40 + 190 * u)
    }
    polygon(
      [
        [lane(-0.54, 0), 184],
        [lane(2.54, 0), 184],
        [lane(2.54, 1.2), 470],
        [lane(-0.54, 1.2), 470],
      ],
      '#365d92',
    )
    for (let j = 0; j < 3; j++) {
      polygon(
        [
          [lane(j - 0.48, 0), 184],
          [lane(j + 0.48, 0), 184],
          [lane(j + 0.48, 1.2), 470],
          [lane(j - 0.48, 1.2), 470],
        ],
        j === f.lane ? '#419eab' : '#618ac2',
      )
    }
    for (let j = 0; j < 14; j++) {
      const u = ((j / 14 + t * 0.44) % 1) ** 2 * 1.22,
        y = 184 + u * 238
      for (const d of [-0.5, 0.5, 1.5, 2.5]) box(lane(d, u) - 3, y, 3 + 5 * u, 1 + u * 11, snow)
    }
    for (let j = 0; j < 16; j++) {
      const u = ((j / 16 + t * 0.3) % 1) ** 2 * 1.22
      for (const d of [-1, 1]) {
        const x = lane(1 + d * (1.94 + (j % 3) * 0.56), u)
        pine(x, 190 + u * 237, 25 + u * 169, j % 2 ? '#12465e' : '#143562')
        if (j % 3 === 0) star(x, 166 + u * 85, 3 + u * 10, gold)
      }
    }
    for (let j = 0; j < 3; j++) {
      const x = lane(j, 1)
      box(x - 81, 419, 162, 4, j === f.lane ? mint : snow)
      text(String(j + 1), x, 449, 24, j === f.lane ? gold : snow)
    }
    for (const mark of marks.slice().reverse()) {
      const left = mark.t - now
      if (left > 2.28) continue
      const u = Math.max(0.01, 1 - left / 2.3) ** 1.7,
        y = 184 + u * 238
      for (let i = 0; i < 3; i++) {
        const x = lane(i, u)
        at(
          x,
          y,
          () => {
            if (i === mark.value) {
              for (const d of [-1, 1]) {
                box(d * 51 - 3, -65, 6, 65, ink)
                box(d * 51 - 2, -65, 4, 64, mint)
                circle(d * 51, -65, 6, snow)
              }
              line(-51, -63, 51, -63, 5, mint)
              if (mark.gift) present(0, -34, t)
              else {
                star(0, -34, 22, ink)
                star(0, -34, 17, mint)
              }
            } else {
              at(0, -25, () => tinWolf(t), 1.26)
            }
          },
          0.29 + u * 1.1,
        )
      }
    }
    const x = lane(f.laneDraw, 1)
    at(x, 405, () => {
      for (const d of [-1, 1]) {
        box(d * 25 - 4, -2, 8, 26, ink)
        box(d * 25 - 2, 0, 4, 23, '#f4ac6d')
      }
      box(-36, -10, 72, 24, ink)
      box(-32, -7, 64, 17, '#ea3050')
      box(-29, 0, 58, 4, gold)
      at(0, -25, () => hero(t, '#1d5be3', true), 1.38)
    })
  }

  function puffer(t) {
    at(0, 0, () => {
      g.rotate(Math.sin(t * 3) * 0.19)
      for (let j = 0; j < 10; j++) {
        g.rotate(TAU / 10)
        polygon(
          [
            [-7, -14],
            [0, -31],
            [8, -14],
          ],
          ink,
        )
        polygon(
          [
            [-4, -15],
            [0, -25],
            [4, -14],
          ],
          '#fe9471',
        )
      }
    })
    circle(0, 0, 22, ink)
    circle(0, 0, 18, '#e63f75')
    circle(0, 5, 12, '#ff895c')
    eyes(0, -4, 9)
    box(-5, 7, 10, 4, ink)
  }
  function moth(t) {
    for (const d of [-1, 1])
      at(0, 0, () => {
        g.scale(d, 1)
        g.rotate(Math.cos(t * 12) * 0.32)
        polygon(
          [
            [3, -9],
            [21, -25],
            [40, -22],
            [33, 2],
            [25, 18],
            [0, 9],
          ],
          ink,
        )
        polygon(
          [
            [7, -7],
            [20, -19],
            [34, -19],
            [26, 1],
            [12, 10],
          ],
          '#bc2149',
        )
        star(22, -7, 8, '#fbbb48')
      })
    circle(0, 0, 17, ink)
    eyes(0, -2, 7, '#ff9682')
    for (let i = 0; i < 3; i++) circle(-7 + 6 * i, 12 - 4 * (i % 2), 4, red)
  }
  function ray(t) {
    const flap = Math.sin(t * 9) * 11
    polygon(
      [
        [-46, -3],
        [-23, -14],
        [-30, -40 + flap],
        [10, -15],
        [33, -3],
        [14, 10],
        [-30, 32 - flap],
        [-22, 8],
      ],
      ink,
    )
    polygon(
      [
        [-32, -3],
        [-17, -11],
        [-25, -31 + flap],
        [7, -11],
        [27, -3],
        [8, 7],
        [-23, 23 - flap],
        [-17, 5],
      ],
      '#2b91cd',
    )
    polygon(
      [
        [-28, -2],
        [3, -7],
        [27, -3],
        [5, 4],
      ],
      mint,
    )
    circle(12, -4, 4, ink)
    at(-5, -4, () => hero(t), 0.71)
  }
  function flight(s, marks) {
    const t = s.time,
      f = s.fight,
      dive = s.mode === 'dive',
      c = accents[s.mode]
    const now = starClock(s)
    const speed = f.boss?.hp ? 352 : 337
    const top = 119,
      bottom = 422
    for (const y of [top, bottom]) box(0, y, 960, 2, c + '75')
    line(axis, top, axis, bottom, 2, '#ffffff66')
    for (const mark of marks) {
      const x = axis + (mark.t - now) * speed
      if (x > 1018) continue
      const y = dive ? swimmerHeight(mark, mark.t - now) : mark.value,
        w = mark.tolerance
      if (dive && mark.stage > 0) {
        const trail = Math.max(0, Math.min(1, mark.t - now))
        for (let j = 1; j < 7; j++) {
          const xx = x - j * 9
          const yy = swimmerHeight(mark, Math.max(0, mark.t - now - j * 0.055))
          circle(xx, yy, 2.5, '#80ffcbad')
        }
        if (trail > 0.3) shine(x - 64, mark.value, 6, gold)
      }
      if (dive) {
        const end = y - w,
          start = y + w
        for (const [a, b] of [
          [83, end],
          [start, 470],
        ]) {
          box(x - 12, a, 24, b - a, '#ed255637')
          box(x - 2, a, 4, b - a, '#ff81b1')
          for (let v = a; v < b; v += 17) box(x - 7, v, 14, 3, '#ff5992')
        }
        for (const d of [-1, 1]) {
          at(x, y + d * (w + 26), () => puffer(t), 0.85)
        }
      } else {
        g.beginPath()
        g.ellipse(x, y, 18, w, 0, 0, TAU)
        g.lineWidth = 8
        g.strokeStyle = ink
        g.stroke()
        g.lineWidth = 4
        g.strokeStyle = gold
        g.stroke()
        for (const d of [-1, 1]) at(x, y + d * (w + 18), () => moth(t), 0.76)
      }
      for (const d of [-1, 1]) {
        box(x - 27, y + d * w - 3, 54, 6, ink)
        box(x - 25, y + d * w - 2, 50, 4, mint)
      }
      if (mark.gift) present(x, y, t)
      else {
        circle(x, y, 13, '#91ffff37')
        star(x, y, 9, mint)
      }
    }
    for (let i = 1; i < f.trail.length; i++) {
      const x = axis - (f.trail.length - i) * 2.2
      line(x - 2.2, f.trail[i - 1], x, f.trail[i], i * 0.15, c + 'ac')
      if (i % 7 === 0) shine(x, f.trail[i], 3, snow)
    }
    at(axis, s.y, () => {
      g.rotate(Math.max(-0.48, Math.min(0.48, s.vy / 800)))
      if (dive) ray(t)
      else {
        for (const d of [-1, 1]) {
          const x = d * 10
          const length = 23 + 6 * Math.sin(t * 31) - s.vy * 0.036
          polygon(
            [
              [x - 7, 10],
              [x, 10 + length],
              [x + 7, 10],
            ],
            '#ff6537',
          )
          polygon(
            [
              [x - 4, 13],
              [x, 13 + length * 0.62],
              [x + 4, 13],
            ],
            gold,
          )
        }
        hero(t, '#f09028')
        box(-13, 12, 26, 6, '#ffe796')
      }
    })
  }
  function clapper(t, color) {
    const d = Math.sin(t * 5) * 4
    circle(0, -17, 7, ink)
    circle(0, -17, 4, color)
    circle(d, 15, 8, ink)
    circle(d, 15, 5, gold)
    polygon(
      [
        [-25, 14],
        [-18, 1],
        [-15, -13],
        [0, -19],
        [15, -13],
        [18, 1],
        [25, 14],
      ],
      ink,
    )
    polygon(
      [
        [-19, 10],
        [-14, -1],
        [-12, -10],
        [0, -15],
        [12, -10],
        [14, -1],
        [19, 10],
      ],
      color,
    )
    box(-20, 6, 40, 5, '#ffeb98')
    eyes(0, -4, 8, ink)
  }
  function concert(s, marks) {
    const t = s.time,
      f = s.fight,
      now = starClock(s),
      y = 299
    const section = s.route.segments[f.modeIndex]
    const beat = section.spacing
    const dt = now - s.route.marks[section.first].t
    const pulse = (((dt / beat) % 1) + 1) % 1
    box(0, y - 53, 960, 106, '#100d35df')
    for (let j = -2; j <= 2; j++) box(0, y + j * 22, 960, 2, '#c373816b')
    const speed = 262
    for (let j = 0; j < 11; j++) {
      const x = axis + (j - pulse) * beat * speed
      box(x - 1, y - 51, 2, 102, '#ffe6d237')
    }
    at(75, y + 19, () => hero(t, '#d62846'), 1.72)
    ring(axis, y, 42 + 8 * (1 - pulse), 3, '#fddb6566')
    circle(axis, y, 39, ink)
    ring(axis, y, 39, 5, f.burst > 0 ? mint : gold)
    for (const d of [-1, 1]) {
      polygon(
        [
          [axis - 10, y + 58 * d],
          [axis, y + 45 * d],
          [axis + 10, y + 58 * d],
        ],
        gold,
      )
    }
    for (const mark of marks) {
      const x = axis + (mark.t - now) * speed
      if (x > 1010) continue
      if (Math.abs(x - axis) <= mark.window * speed) {
        flare(axis, y, 62, gold)
        text('TAP', axis, y - 83, 26, gold)
      }
      at(
        x,
        y,
        () => {
          g.rotate(Math.sin(t * 6 + mark.index) * 0.15)
          clapper(t, mark.gift ? '#ff5870' : gold)
        },
        1.16,
      )
      if (mark.gift) present(x, y - 68, t)
    }
    if (!s.preview && !f.boss && s.x < 2.05) {
      text('Wait for the ring', 475, 192, 29, gold)
    }
  }
  function skate(s, marks) {
    const t = s.time,
      f = s.fight,
      now = starClock(s)
    const center = 274
    const spread = (v) => 46 + 88 * v
    const split = splitDuet(s)
    const track = (v, d) => (d < 0 && split ? 1 - v : v)
    line(0, center, 960, center, 4, '#cbe6ff9e')
    for (const d of [-1, 1]) {
      for (const v of [0, 1]) {
        const y = center + d * spread(v)
        box(0, y - 28, 960, 56, '#0b133e55')
        box(0, y + 25, 960, 3, v ? '#ffb4f6' : '#9dfbea')
        for (let i = 0; i < 36; i++) {
          const x = 960 - ((i * 53 + t * 213) % 980)
          box(x, y + 19, 12, 2, '#ffffff70')
        }
      }
      for (const m of marks) {
        if (m.side && m.side !== d) continue
        const x = axis + (m.t - now) * 373
        if (x > 1020) continue
        const good = center + d * spread(track(m.value, d))
        const bad = center + d * spread(track(1 - m.value, d))
        at(
          x,
          bad,
          () => {
            for (const side of [-1, 1]) {
              const offset = 10 * Math.sin(t * 10)
              polygon(
                [
                  [side * 10, -8],
                  [side * 43, -20 + offset],
                  [side * 32, 8 + offset],
                  [side * 9, 18],
                ],
                ink,
              )
              polygon(
                [
                  [side * 12, -4],
                  [side * 36, -14 + offset],
                  [side * 26, 6 + offset],
                  [side * 9, 12],
                ],
                '#a79be7',
              )
            }
            clapper(t, red)
          },
          1.09,
        )
        ring(x, good, 22, 3, mint)
        if (m.gift && d > 0) present(x, good, t)
        else star(x, good, 12, mint)
      }
      const y = center + d * spread(track(f.spread, d))
      for (let j = 0; j < 12; j++)
        box(
          axis - 30 - j * 10,
          y + 14 + Math.sin(j + 0.3 * t) * 3,
          9,
          3,
          d === 1 ? '#bdfdf6' : '#ffd1fc',
        )
      at(axis, y, () => {
        g.rotate(Math.sin(t * 7) * 0.12)
        hero(t, d > 0 ? '#1eb99c' : '#d93886')
        box(-19, 18, 38, 4, ink)
        box(-18, 19, 37, 2, snow)
      })
    }
    if (split) {
      line(
        axis,
        center - spread(1 - f.spread) + 28,
        axis,
        center + spread(f.spread) - 30,
        2,
        '#feccff62',
      )
      text('SPLIT', 87, center, 23, gold)
    } else text(f.pair ? 'OUT' : 'IN', 87, center, 23, gold)
  }
  function admiral(t, phase) {
    for (let i = 0; i < 7; i++) {
      const dx = (i - 3) * 16
      for (let j = 0; j < 8; j++) {
        const u = dx + Math.sin(t * 5 - j * 0.85 + i) * j * 2
        const v = 26 + j * 10 - Math.abs(i - 3) * j * 1.85
        circle(u, v, 15 - j, ink)
        circle(u, v, 12 - j, '#be49b5')
        circle(u - 3, v + 2, 4 - j * 0.3, '#ff9ece')
      }
    }
    circle(0, 0, 68, ink)
    circle(0, 0, 62, phase ? '#ec447a' : '#9141c5')
    circle(-15, -22, 29, '#f289cf')
    box(-58, -13, 116, 33, ink)
    eyes(0, 3, 24, gold)
    circle(0, 28, 13, ink)
    ring(0, 28, 9, 5, '#ff8bb7')
    polygon(
      [
        [-54, -37],
        [-72, -87],
        [-33, -68],
        [0, -101],
        [32, -68],
        [72, -87],
        [52, -37],
      ],
      ink,
    )
    polygon(
      [
        [-49, -42],
        [-58, -75],
        [-28, -58],
        [0, -91],
        [28, -58],
        [58, -75],
        [49, -42],
      ],
      '#27567b',
    )
    box(-53, -49, 106, 9, gold)
    star(0, -67, 16, gold)
  }
  function twins(t, act) {
    for (const d of [-1, 1])
      at(Math.cos(t * 2) * 26 * d, d * (67 + 9 * Math.sin(t * 4)), () => {
        g.rotate(d * 0.14 * Math.sin(t * 5))
        const c = d < 0 ? '#ff6e9f' : '#6af7ff'
        for (let j = 0; j < 8; j++) {
          circle(d * (21 + 9 * j), Math.sin(j + t * 3) * 16, 14 - j, ink)
          circle(d * (21 + 9 * j), Math.sin(j + t * 3) * 16, 11 - j, c)
        }
        at(0, 0, () => clapper(t, c), 2.24)
        box(-41, -35, 82, 9, ink)
        box(-40, -32, 80, 4, gold)
        star(0, -43, act ? 18 : 13, gold)
      })
  }
  function stag(t, act) {
    const c = [mint, '#ff8ddb', '#7bc5ff', gold][act]
    for (const d of [-1, 1])
      at(d * 14, -24, () => {
        g.scale(d, 1)
        // Forked glass antlers, with a light for each change of form.
        for (const [w, col] of [
          [16, ink],
          [9, c],
        ]) {
          line(9, 9, 53, -18, w, col)
          line(53, -18, 76, -63, w, col)
          line(53, -18, 48, -52, w, col)
          line(67, -44, 96, -63, w, col)
          line(30, -2, 19, -55, w, col)
        }
        for (let k = 0; k <= act; k++) star([77, 48, 96, 19][k], [-66, -56, -65, -57][k], 10, gold)
        polygon(
          [
            [12, 10],
            [73, 0],
            [54, 32],
            [12, 37],
          ],
          ink,
        )
        polygon(
          [
            [19, 14],
            [59, 7],
            [46, 25],
            [18, 30],
          ],
          '#a86ac4',
        )
      })
    polygon(
      [
        [-58, -20],
        [-37, -53],
        [37, -53],
        [58, -20],
        [41, 28],
        [21, 72],
        [-21, 72],
        [-41, 28],
      ],
      ink,
    )
    polygon(
      [
        [-50, -20],
        [-34, -46],
        [34, -46],
        [50, -20],
        [36, 25],
        [12, 61],
        [-16, 61],
        [-35, 25],
      ],
      '#453782',
    )
    for (const d of [-1, 1]) {
      polygon(
        [
          [0, -37],
          [d * 42, -26],
          [d * 31, 22],
          [0, 59],
        ],
        d < 0 ? '#795abb' : '#5538a1',
      )
      line(d * 12, 10, d * 38, -4, 12, ink)
      line(d * 13, 8, d * 35, -4, 6, c)
      box(d * 26 - 4, 17, 8, 6, snow)
    }
    gem(0, -25, 14, c)
    circle(0, 45, 24, ink)
    circle(0, 42, 15, red)
    circle(-4, 38, 5, snow)
    shine(-9, 34, 6 + Math.sin(t * 5) * 2, gold)
  }
  function monster(s) {
    const b = s.fight.boss
    if (!b?.hp) return
    const t = s.time
    const x = (s.preview ? 699 : 795) + Math.sin(t * 2.3) * 25
    const y = (s.mode === 'chime' ? 187 : s.mode === 'duet' ? 273 : 232) + 14 * Math.sin(t * 3.25)
    at(
      x,
      y,
      () => {
        flare(0, 0, 132, '#fa89ee')
        for (let j = 0; j < 8; j++) {
          const a = t * 0.97 + (j * TAU) / 8
          shine(Math.cos(a) * 112, Math.sin(a) * 103, 5, gold)
        }
        if (b.kind === 'ink') admiral(t, b.act)
        else if (b.kind === 'twins') twins(t, b.act)
        else stag(t, b.act)
        if (b.flash > 0) circle(0, 0, 77, '#ffffff58')
      },
      s.mode === 'chime' ? 0.79 : 1,
    )
  }
  function heart(x, y, active) {
    const c = active ? red : '#485778'
    at(x, y, () => {
      polygon(
        [
          [-12, -6],
          [-7, -11],
          [-2, -11],
          [0, -7],
          [4, -11],
          [9, -11],
          [13, -6],
          [13, 0],
          [0, 13],
          [-12, 0],
        ],
        c,
      )
      if (active) box(-8, -7, 5, 4, snow)
    })
  }
  function status(s) {
    const f = s.fight,
      b = f.boss,
      color = accents[s.mode]
    const tip = splitDuet(s)
      ? 'Split pair · Tap to swap tracks'
      : s.mode === 'dive' && b?.act > 0
        ? 'Follow the drifting stars'
        : instructions[s.mode]
    box(0, 0, 960, 82, ink)
    box(0, 78, 960, 4, color)
    text(s.route.title, 21, 27, 30, snow, 'left')
    text(
      s.practice ? 'STARFALL  /  PRACTICE' : 'NORTHERN EXPRESS  /  STARFALL',
      22,
      56,
      19,
      color,
      'left',
    )
    const fill = b ? b.hp / b.hpMax : s.x / s.route.length
    box(296, 23, 327, 14, '#2f4671')
    box(296, 23, 327 * fill, 14, b ? red : color)
    if (!b)
      for (const flag of s.route.flags) box(296 + (327 * flag) / s.route.length, 20, 3, 20, gold)
    text(
      b
        ? b.name + '  ·  ' + b.hp + ' left  ·  ' + (b.act + 1) + '/' + b.phases
        : Math.floor(fill * 100) + '%   ·   ' + f.defeated + '/' + s.route.targets + ' defeated',
      460,
      55,
      22,
      snow,
    )
    for (let i = 0; i < 3; i++) heart(677 + 34 * i, 39, i < f.hp)
    present(804, 40, 0)
    text(s.gifts.length + '/3', 847, 41, 26, gold)
    box(0, 467, 960, 73, ink)
    box(0, 467, 960, 4, color)
    text(modeNames[s.mode].toUpperCase(), 22, 505, 28, color, 'left')
    text(tip, 499, 505, 25, snow)
    text('× ' + f.chain + ' streak', 935, 505, 24, gold, 'right')
    if (f.sting > 0) {
      box(0, 82, 960, 385, '#fb335323')
      box(0, 82, 8, 385, red)
      box(952, 82, 8, 385, red)
    }
    if (f.resultTime > 0) {
      const label = f.result
      const w = Math.max(108, label.length * 12)
      box(480 - w / 2, 91, w, 30, '#09193de8')
      text(label, 480, 105, 24, f.sting > 0 ? red : gold)
    }
    if (s.noticeTime > 0) {
      const title =
        (b?.hp ? b.name + '   ' + (b.act + 1) + ' / ' + b.phases + '   ·   ' : '') +
        modeNames[s.mode]
      const w = Math.max(368, title.length * 13)
      box(480 - w / 2, 147, w, 73, '#061330ee')
      box(480 - w / 2, 147, w, 3, color)
      text(title, 480, 168, 27, color)
      text(tip, 480, 199, 22, snow)
    }
  }
  return function draw(s) {
    const f = s.fight,
      marks = upcoming(s)
    g.save()
    g.beginPath()
    g.rect(0, 80, 960, 390)
    g.clip()
    base(s)
    if (s.mode !== 'sled') monster(s)
    if (s.mode === 'sled') {
      sled(s, marks)
      monster(s)
    } else if (s.mode === 'dive' || s.mode === 'rocket') flight(s, marks)
    else if (s.mode === 'chime') concert(s, marks)
    else skate(s, marks)
    for (const p of f.returns) {
      const v = p.age / 0.44
      const from = p.mode === 'sled' ? 480 + (p.lane - 1) * 230 : axis
      const y0 = p.mode === 'sled' ? 395 : p.mode === 'chime' ? 299 : p.y
      const x = from + v * ((f.boss ? 790 : from + 204) - from)
      const y = y0 * (1 - v) + (f.boss ? 218 : y0 - 87) * v - 44 * Math.sin(v * Math.PI)
      flare(x, y, 22, gold)
      star(x, y, 13 * (1 - v) + 4, snow)
      for (let j = 0; j < 8; j++) {
        const a = (j * TAU) / 8
        shine(from + Math.cos(a) * v * 76, y0 + Math.sin(a) * v * 76, 4 * (1 - v), gold)
      }
    }
    g.restore()
    status(s)
  }
}
