// Pixel scenery and actors exclusive to the second Northern Express timetable.
import { foePoint, mintY } from './express-battles.js'

export function createBattleArt({
  g,
  box,
  circle,
  polygon,
  shine,
  festoon,
  mountains,
  pine,
  baseText,
}) {
  const night = '#091632',
    snow = '#f6ffff',
    gold = '#ffcf4f',
    red = '#fb4b67',
    mint = '#75ffe6'
  const tau = Math.PI * 2
  const at = (x, y, fn) => {
    g.save()
    g.translate(Math.round(x), Math.round(y))
    fn()
    g.restore()
  }
  function line(x, y, u, v, width, c) {
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(u, v)
    g.lineWidth = width
    g.strokeStyle = c
    g.stroke()
  }
  function star(x, y, r, c) {
    const points = []
    for (let k = 0; k < 10; k++) {
      const a = (k * tau) / 10 - Math.PI / 2,
        l = k % 2 ? r * 0.47 : r
      points.push([x + Math.cos(a) * l, y + Math.sin(a) * l])
    }
    polygon(points, c)
  }
  function train(x, y, t, engine) {
    box(x - 63, y - 8, 126, 6, '#202044')
    for (let i = -1; i <= 1; i++)
      at(x + 36 * i, y - 9, () => {
        circle(0, 0, 12, night)
        circle(0, 0, 8, '#b86045')
        g.rotate(-t * 4)
        box(-7, -1, 14, 3, gold)
        box(-1, -7, 3, 14, gold)
      })
    box(x - 57, y - 29, 114, 13, night)
    if (engine) {
      box(x - 54, y - 77, 44, 57, '#a03648')
      box(x - 58, y - 82, 54, 7, snow)
      box(x - 46, y - 69, 27, 22, '#ffbd66')
      box(x - 34, y - 69, 4, 22, '#762541')
      box(x + 22, y - 86, 14, 38, night)
      box(x + 16, y - 86, 26, 10, '#b33e49')
      box(x - 10, y - 59, 65, 33, '#19655b')
      for (let i = 0; i < 3; i++) box(x - 3 + i * 22, y - 59, 5, 33, '#dd984c')
      circle(x + 56, y - 44, 8, '#ffd982')
      for (let i = 0; i < 8; i++) {
        const p = (i / 8 + t * 0.38) % 1
        circle(x + 27 - 113 * p, y - 90 - 63 * p, 6 + 16 * p, '#ffebdf42')
      }
    } else {
      box(x - 56, y - 70, 112, 48, '#89354a')
      box(x - 59, y - 75, 118, 8, '#dfedff')
      for (let i = 0; i < 5; i++) {
        box(x - 49 + i * 20, y - 60, 14, 20, '#402444')
        box(x - 47 + i * 20, y - 58, 10, 15, i === 3 ? '#7a6893' : '#ffc66d')
      }
      festoon(x - 54, y - 41, 106, t)
    }
  }
  function crystal(x, y, h, w, reverse) {
    at(x, y, () => {
      if (reverse) g.scale(1, -1)
      polygon(
        [
          [-w, 0],
          [-w * 0.62, -h * 0.84],
          [0, -h],
          [w * 0.7, -h * 0.74],
          [w, 0],
        ],
        '#783455',
      )
      polygon(
        [
          [-w, 0],
          [-w * 0.62, -h * 0.84],
          [0, -h],
          [-w * 0.23, -h * 0.5],
        ],
        '#ffb570',
      )
      polygon(
        [
          [0, -h],
          [w * 0.7, -h * 0.74],
          [w, 0],
          [-w * 0.23, -h * 0.5],
        ],
        '#bd5262',
      )
      line(0, -h, w * 0.7, -h * 0.74, 3, '#ffe5bc')
    })
  }
  function gondola(x, y, t) {
    at(x, y, () => {
      circle(0, 0, 6, night)
      g.rotate(0.08 * Math.sin(t * 2 + x * 0.01))
      box(-2, 0, 4, 28, night)
      box(-25, 22, 50, 35, '#532649')
      box(-29, 18, 58, 7, snow)
      box(-25, 43, 50, 13, '#eb5264')
      for (const i of [-1, 0, 1]) box(i * 15 - 5, 27, 11, 14, '#ffdd79')
      box(-19, 56, 38, 4, night)
      star(0, 49, 6, gold)
    })
  }
  function bell(x, y, motion, scale = 1) {
    at(x, y, () => {
      g.scale(scale, scale)
      g.rotate(0.29 * Math.sin(motion))
      circle(0, 6, 13, '#802e2f')
      circle(0, 6, 8, '#ffbb42')
      circle(0, 73, 13, '#ffb252')
      polygon(
        [
          [-45, 73],
          [-31, 55],
          [-27, 26],
          [-15, 12],
          [15, 12],
          [27, 26],
          [31, 55],
          [45, 73],
        ],
        '#9c4734',
      )
      polygon(
        [
          [-45, 73],
          [-31, 55],
          [-27, 26],
          [-15, 12],
          [7, 12],
          [-6, 48],
          [-2, 73],
        ],
        '#f59336',
      )
      polygon(
        [
          [-32, 58],
          [-26, 28],
          [-15, 15],
          [-7, 15],
          [-18, 58],
        ],
        '#ffe093',
      )
      box(-44, 64, 88, 7, '#ffd873')
      box(-40, 71, 80, 5, '#682738')
      star(8, 41, 11, gold)
    })
  }
  function turret(x, y, h, w, c) {
    box(x - w, y - h, w * 2, h, c)
    box(x - w, y - h, 7, h, '#88bbec')
    box(x + w - 7, y - h, 7, h, '#313c92')
    for (let u = y - h + 16; u < y - 12; u += 33) {
      box(x - 5, u, 10, 17, '#201c62')
      box(x - 3, u + 3, 6, 12, '#fed796')
    }
    polygon(
      [
        [x - w - 7, y - h],
        [x, y - h - 78],
        [x + w + 7, y - h],
      ],
      '#78b4ed',
    )
    polygon(
      [
        [x, y - h - 78],
        [x + w + 7, y - h],
        [x - 3, y - h],
      ],
      '#405ec5',
    )
    box(x - w - 6, y - h, 2 * w + 12, 6, '#b2eeff')
    star(x, y - h - 77, 8, gold)
  }
  function backdrop(run, colors) {
    const { x, time: t } = run
    const r = run.route.region
    const far = x * 0.16,
      near = x * 0.38
    mountains(x * 0.075, 419, 198, 196, colors[3])
    const row = (spacing, drift, paint) => {
      const start = Math.floor(drift / spacing)
      for (let i = start - 1; i <= start + Math.ceil(960 / spacing) + 1; i++)
        paint(i * spacing - drift, i)
    }
    if (r === 'depot') {
      row(92, far, (u, i) => pine(u, 393, 120 + Math.sin(i) * 47, '#113948'))
      row(115, near, (u) => {
        box(u, 337, 112, 109, '#222747')
        circle(u + 56, 398, 46, '#34576b')
        box(u + 10, 398, 92, 32, '#34576b')
        box(u, 338, 115, 10, '#8b5971')
        box(u, 334, 115, 5, '#fdf5ff')
      })
      row(124, near - t * 58, (u, i) => train(u, 330, t, i % 5 === 0))
      row(211, near, (u) => {
        box(u, 194, 7, 242, night)
        box(u - 3, 198, 38, 6, night)
        box(u + 23, 204, 4, 17, night)
        circle(u + 25, 224, 17, '#ffb43f3b')
        box(u + 18, 215, 14, 18, '#ffca7b')
        festoon(u, 198, 211, t)
      })
    } else if (r === 'cocoa') {
      row(170, far, (u, i) => {
        circle(u, 168, 91, '#602344')
        circle(u, 151, 84, '#371832')
        crystal(u + 40, 187, 80 + 36 * Math.sin(i), 26, true)
        crystal(u + 94, 120, 118, 32, true)
        circle(u, 226, 16, '#ffb56429')
        shine(u, 229, 5, '#ffcf7c')
      })
      box(0, 376, 960, 55, '#662440')
      row(116, near, (u, i) => {
        circle(u, 413, 61, '#53203e')
        crystal(u, 419, 116 + 48 * Math.sin(i * 7), 31, false)
        crystal(u + 33, 431, 79, 24, false)
        for (let j = 0; j < 5; j++) {
          const sec = (j / 5 + t * 0.18) % 1
          circle(u + 12 + j * 17, 437 - 188 * sec, 1 + 3 * sec, '#ffc7808f')
        }
      })
    } else if (r === 'bay') {
      box(0, 314, 960, 126, '#17547c')
      for (let i = 0; i < 133; i++) {
        const u = (i * 139 + 960 - (far % 960)) % 960
        box(u, 322 + ((i * 41) % 104), 10 + (i % 26), 2, i % 2 ? '#379abc' : '#68bcbc')
      }
      row(345, far, (u) => {
        polygon(
          [
            [u - 22, 327],
            [u - 9, 210],
            [u + 9, 210],
            [u + 22, 327],
          ],
          '#f5cfa6',
        )
        for (let j = 0; j < 3; j++) box(u - 12 - j * 2, 227 + j * 37, 24 + j * 4, 17, '#d8435f')
        box(u - 16, 196, 32, 19, gold)
        polygon(
          [
            [u - 24, 196],
            [u, 176],
            [u + 24, 196],
          ],
          night,
        )
        polygon(
          [
            [u, 207],
            [u + 145, 170],
            [u + 145, 230],
          ],
          '#ffe89030',
        )
      })
      row(196, near + t * 23, (u) => {
        const y = 191 + u * 0.085
        line(u, y, u + 196, y + 16.66, 3, night)
        gondola(u, y, t)
      })
    } else if (r === 'circuit') {
      for (let k = 0; k < 2; k++)
        row(90, k ? near : far, (u, i) => {
          const h = (k ? 82 : 168) + Math.sin(i * 15) * 59
          const c = k ? '#201748' : '#3e2a72'
          box(u, 430 - h, 82, h, c)
          box(u, 430 - h, 82, 4, i % 2 ? '#ff75d8' : '#5eede2')
          for (let dx = 8; dx < 77; dx += 15)
            for (let dy = 15; dy < h - 5; dy += 19) {
              if (Math.sin(dx + dy + i) > -0.12)
                box(u + dx, 430 - h + dy, 6, 10, i % 3 ? '#d490dc' : '#ffbd5b')
            }
          if (i % 3 === 0) {
            box(u + 40, 430 - h - 37, 4, 38, c)
            star(u + 42, 430 - h - 39, 16, '#ffdd81')
          }
        })
      for (let k = 0; k < 3; k++)
        row(390, far + 70 * k, (u) => {
          line(u, 142 + k * 15, u + 95, 180 + k * 15, 2, '#ff77d798')
          line(u + 95, 180 + k * 15, u + 390, 142 + k * 15, 2, '#ff77d798')
          circle(u + 95, 180 + k * 15, 5, '#ffe675')
        })
    } else if (r === 'bells') {
      row(192, far, (u) => {
        box(u - 16, 110, 32, 320, '#572140')
        box(u + 13, 110, 5, 320, '#de754b')
        box(u, 165, 192, 9, '#61203a')
        box(u + 92, 170, 7, 48, night)
        bell(u + 95, 217, t * 2 + u * 0.005, 1.26)
        festoon(u, 174, 192, t)
      })
      row(86, near, (u, i) => {
        const height = 56 + 13 * Math.sin(i)
        box(u, 430 - height, 86, height, '#56243c')
        circle(u + 41, 423, 30, '#a8362e')
        circle(u + 41, 425, 22, '#ff9739')
        for (let j = 0; j < 6; j++) {
          const part = (t * 0.47 + j * 0.17 + i * 2) % 1
          box(u + 18 + j * 9 + Math.sin(12 * part) * 11, 424 - 103 * part, 3, 5, '#ffdf71')
        }
      })
    } else if (r === 'palace') {
      for (let i = 0; i < 50; i++) {
        const a = 120 + ((i * 127) % 815)
        const h = 55 + 44 * Math.sin(t + i * 0.42)
        box(a, 110, 9, h, '#b6fff631')
      }
      row(379, far, (u) => {
        box(u - 124, 320, 249, 115, '#314293')
        turret(u, 411, 204, 35, '#584dba')
        for (const side of [-1, 1]) {
          turret(u + side * 85, 414, 145, 26, '#455fb8')
          turret(u + side * 143, 420, 96, 19, '#274478')
        }
        festoon(u - 140, 312, 280, t)
      })
      row(116, near, (u, i) => pine(u, 432, 74 + 28 * Math.sin(i), colors[4]))
    }
    box(0, 110, 960, 320, '#080c2f42')
    row(160, near, (u) => festoon(u, 112, 160, t))
  }

  function cookie(r, angle) {
    g.rotate(angle)
    circle(0, 0, r + 3, night)
    circle(0, 0, r, '#b0502f')
    circle(-1, -2, r - 3, '#f79b46')
    for (let j = 0; j < 8; j++) {
      g.rotate(tau / 8)
      circle(0, r * 0.64, r * 0.115, j % 2 ? snow : '#722a35')
    }
  }
  function wheel(angle) {
    g.rotate(angle)
    circle(0, 0, 28, night)
    circle(0, 0, 25, snow)
    for (let k = 0; k < 8; k++) {
      g.rotate(tau / 8)
      polygon(
        [
          [0, 0],
          [7, -13],
          [1, -25],
          [10, -23],
          [14, -12],
        ],
        '#e22e58',
      )
    }
    circle(0, 0, 7, night)
    circle(0, 0, 4, gold)
  }

  function smallFoe(o, run, x, y) {
    at(x, y, () => {
      const beat = Math.sin(run.time * 8)
      if (o.kind === 'imp') {
        const lift = 410 - y
        if (lift < 5) g.scale(1.1, 0.91)
        for (const d of [-1, 1]) {
          box(d * 14 - 7, 9, 14, 9, night)
          circle(d * 19, 3 + beat * d * 4, 7, night)
          circle(d * 19, 3 + beat * d * 4, 4, '#e33a63')
        }
        circle(0, 0, 21, night)
        circle(0, 0, 18, '#9fc9ff')
        circle(-2, -3, 15, snow)
        polygon(
          [
            [-16, -12],
            [0, -36],
            [12, -13],
          ],
          night,
        )
        polygon(
          [
            [-12, -13],
            [0, -31],
            [9, -13],
          ],
          '#e83b64',
        )
        circle(0, -33, 5, gold)
        box(-17, -16, 33, 5, '#b03557')
        box(-12, -5, 5, 6, night)
        box(3, -5, 5, 6, night)
        line(-15, -10, -6, -6, 3, night)
        line(3, -6, 10, -10, 3, night)
        polygon(
          [
            [-5, 1],
            [-22, 6],
            [-4, 8],
          ],
          '#f77424',
        )
        box(-13, 10, 23, 4, '#e63160')
      } else if (o.kind === 'guard') {
        if (o.ceiling) g.scale(1, -1)
        for (const d of [-1, 1]) {
          box(d * 8 - 6, 10, 12, 16 + d * beat * 2, night)
          box(d * 8 - 6, 17, 11, 3, gold)
          box(d * 18 - 5, beat * d * 3 - 3, 10, 18, night)
          box(d * 18 - 3, beat * d * 3, 6, 9, red)
        }
        box(-16, -5, 32, 22, night)
        box(-13, -4, 26, 17, '#de1c4f')
        box(-10, 1, 20, 3, gold)
        box(-10, 7, 20, 3, gold)
        box(-18, -29, 36, 27, night)
        box(-14, -23, 28, 17, '#ffba6d')
        box(-17, -47, 34, 24, night)
        box(-13, -43, 26, 14, '#3d4677')
        box(-20, -31, 40, 5, gold)
        star(0, -38, 7, gold)
        for (const d of [-1, 1]) {
          box(d * 7 - 3, -21, 6, 6, night)
          line(d * 2, -11, d * 13, -14, 5, night)
        }
      } else {
        for (const d of [-1, 1])
          at(d * 13, -3, () => {
            g.scale(d, 1)
            g.rotate(0.5 * beat)
            polygon(
              [
                [0, 0],
                [12, -17],
                [30, -24],
                [23, -3],
                [29, 6],
                [10, 4],
                [0, 12],
              ],
              night,
            )
            polygon(
              [
                [3, 0],
                [16, -14],
                [25, -18],
                [17, -4],
                [21, 1],
                [10, 0],
                [2, 7],
              ],
              '#c187ff',
            )
          })
        circle(0, -21, 7, night)
        circle(0, -21, 4, gold)
        circle(0, 0, 21, night)
        circle(0, 0, 18, '#bf2d67')
        circle(-5, -6, 11, '#ef4372')
        box(-11, -20, 22, 6, gold)
        box(-15, -7, 30, 12, night)
        for (const d of [-1, 1]) box(d * 7 - 3, -5, 6, 7, gold)
        polygon(
          [
            [-6, 8],
            [0, 14],
            [6, 8],
          ],
          snow,
        )
        if (!o.fired && o.x - run.x < 430 && o.x > run.x) baseText('!', 0, -42, 27, gold)
      }
      if (o.flash > 0) circle(0, 0, o.size + 3, '#ffffff9e')
      if (o.hits > 1) {
        const bar = o.ceiling ? 54 : o.kind === 'guard' ? -58 : -32
        box(-13, bar, 26, 7, night)
        box(-11, bar + 2, (22 * o.hp) / o.hits, 3, '#ff7d91')
      }
    })
  }

  function crown(color) {
    polygon(
      [
        [-38, -35],
        [-45, -72],
        [-18, -58],
        [0, -86],
        [20, -58],
        [44, -72],
        [36, -35],
      ],
      night,
    )
    polygon(
      [
        [-34, -39],
        [-39, -64],
        [-15, -51],
        [0, -79],
        [16, -51],
        [38, -64],
        [32, -39],
      ],
      color,
    )
    box(-36, -46, 72, 7, '#fff2a8')
    polygon(
      [
        [0, -64],
        [9, -52],
        [0, -41],
        [-9, -52],
      ],
      '#df285d',
    )
  }
  function bossArt(b, t, x) {
    at(x, b.y, () => {
      if (b.shielded) {
        circle(0, 0, 92, '#80fcff32')
        g.beginPath()
        g.arc(0, 0, 92, 0, tau)
        g.lineWidth = 4
        g.strokeStyle = '#94fbff'
        g.stroke()
        for (let i = 0; i < 10; i++) {
          const a = t * 2 + (i * tau) / 10
          shine(93 * Math.cos(a), 93 * Math.sin(a), 6, mint)
        }
      }
      const wobble = Math.sin(t * 5)
      if (b.kind === 'biscuit') {
        g.rotate(wobble * 0.09)
        for (const d of [-1, 1]) {
          at(d * 57, 26 + d * wobble * 10, () => cookie(19, d * t))
          circle(d * 23, 51, 19, night)
          circle(d * 23, 51, 15, '#f29342')
        }
        cookie(53, 0)
        box(-39, -51, 78, 12, night)
        box(-26, -84, 52, 40, night)
        box(-26, -67, 52, 12, red)
        box(-6, -67, 14, 12, gold)
        circle(21, -58, 6, red)
        polygon(
          [
            [21, -59],
            [39, -72],
            [36, -57],
          ],
          mint,
        )
        for (const d of [-1, 1]) {
          circle(d * 18, -11, 7, night)
          line(d * 8, -15, d * 24, -22, 4, night)
          circle(d * 15, 12, 13, snow)
          circle(d * 26, 8, 7, snow)
        }
        circle(0, 3, 9, '#f83652')
        box(-9, 27, 18, 6, night)
      } else if (b.kind === 'volt') {
        for (const d of [-1, 1]) {
          for (let j = 0; j < 6; j++) {
            const a = j * 0.8 + t * 4
            circle(d * (32 + Math.sin(a) * 9), 32 + j * 9, 9, night)
            circle(d * (32 + Math.sin(a) * 9), 32 + j * 9, 6, j % 2 ? mint : '#ee64cb')
          }
          at(d * 70, wobble * d * 20, () => {
            circle(0, 0, 16, night)
            circle(0, 0, 12, mint)
            star(0, 0, 10, '#783fbd')
          })
        }
        circle(0, 0, 58, night)
        circle(0, 0, 52, '#823eda')
        circle(0, 0, 44, '#db6aed')
        box(-46, -15, 92, 30, night)
        for (const d of [-1, 1]) line(d * 10, 4, d * 30, -6, 8, mint)
        star(0, 30, 12, gold)
        crown(gold)
      } else {
        for (const d of [-1, 1])
          at(42 * d, -18, () => {
            g.scale(d, 1)
            polygon(
              [
                [0, -9],
                [30, -22],
                [48, -64],
                [47, -33],
                [66, -45],
                [49, -14],
                [16, 14],
              ],
              night,
            )
            polygon(
              [
                [7, -6],
                [34, -18],
                [44, -41],
                [41, -24],
                [54, -31],
                [45, -18],
                [15, 7],
              ],
              '#b9ebff',
            )
          })
        polygon(
          [
            [-63, -18],
            [-43, -56],
            [39, -56],
            [62, -9],
            [57, 35],
            [25, 58],
            [0, 79],
            [-53, 45],
          ],
          night,
        )
        polygon(
          [
            [-55, -14],
            [-39, -47],
            [35, -48],
            [56, -7],
            [51, 33],
            [0, 67],
            [-47, 40],
          ],
          '#3462cf',
        )
        polygon(
          [
            [-48, 2],
            [-28, 18],
            [-18, 12],
            [0, 20],
            [29, 9],
            [50, 0],
            [44, 34],
            [29, 28],
            [25, 57],
            [9, 45],
            [0, 73],
            [-21, 43],
            [-33, 54],
          ],
          '#ccf8ff',
        )
        box(-40, -25, 80, 33, night)
        for (const d of [-1, 1]) {
          line(d * 9, -5, d * 32, -15, 7, '#50fcfa')
          circle(d * 67, 36 + d * wobble * 13, 18, night)
          circle(d * 67, 36 + d * wobble * 13, 14, '#74caff')
          shine(d * 67, 36 + d * wobble * 13, 9, snow)
        }
        polygon(
          [
            [-16, 27],
            [0, 21],
            [19, 27],
            [3, 45],
          ],
          night,
        )
        crown(gold)
      }
      if (b.flash > 0) circle(0, 0, 60, '#ffffff78')
    })
  }
  function hazard(d, x, t) {
    at(x, d.y, () => {
      if (d.kind === 'cookie') cookie(d.r, -t * 7)
      if (d.kind === 'ring') {
        g.rotate(-t * 5)
        circle(0, 0, 24, night)
        circle(0, 0, 20, '#ff4582')
        for (let k = 0; k < 8; k++) {
          g.rotate(tau / 8)
          polygon(
            [
              [-5, -18],
              [0, -30],
              [5, -18],
            ],
            '#ffe8fb',
          )
        }
        circle(0, 0, 12, snow)
        circle(0, 0, 9, '#c83982')
      }
      if (d.kind === 'bolt') {
        circle(0, 0, 45, '#fe4c853a')
        for (let j = -2; j <= 2; j++) {
          const offset = Math.sin(t * 32 + j) * 6
          line(0, j * 16, offset, j * 16 + 12, 11, red)
          line(offset, j * 16 + 12, 0, j * 16 + 16, 9, snow)
        }
        star(0, 0, 19, gold)
      }
      if (d.kind === 'berry') {
        circle(0, 0, 14, night)
        circle(0, 0, 11, red)
        circle(-3, -4, 4, snow)
        polygon(
          [
            [0, -10],
            [4, -20],
            [15, -18],
          ],
          mint,
        )
      }
    })
  }
  function field(run, scroll) {
    const f = run.fight,
      t = run.time,
      b = f.boss
    for (const o of run.route.objects) {
      const x = o.x - scroll
      if (x < -70 || x > 1030) continue
      if (o.kind === 'mint') at(x, mintY(o, t), () => wheel(-t * 3))
      if (o.kind === 'globe' && !f.pickup.includes(o.x)) {
        const y = o.y + 3 * Math.sin(t * 4)
        circle(x, y, 24, '#67faff54')
        circle(x, y, 20, snow)
        circle(x, y, 17, '#2278da')
        star(x, y, 14, mint)
        shine(x + 12, y - 13, 6, snow)
      }
      if (o.kind === 'draft') {
        box(x - 28, 110, 56, 320, '#64ffe338')
        for (let j = 0; j < 6; j++) {
          const y = 415 - ((t * 98 + j * 48) % 280)
          polygon(
            [
              [x - 18, y],
              [x, y - 11],
              [x + 18, y],
              [x + 18, y + 6],
              [x, y - 5],
              [x - 18, y + 6],
            ],
            mint,
          )
        }
      }
    }
    if (b?.hp) {
      if (b.shielded) {
        const y = b.kind === 'volt' ? (b.lane ? 125 : 415) : b.lane ? 303 : 404
        box(0, y - 13, 694, 26, '#ff2f6377')
        for (let x = 18; x < 682; x += 30) box(x, y - 1, 15, 3, '#ff939c')
        const tip =
          b.kind === 'volt' ? (b.lane ? 'Go low' : 'Go high') : b.lane ? 'Stay low' : 'Low attack'
        baseText(tip, 423, y > 320 ? y - 39 : y + 40, 26, '#ffded5')
      }
      const approaching = f.dangers.find((d) => d.x > run.x && d.x - run.x < -d.vx * 0.46)
      if (approaching && b.kind !== 'volt') {
        const cue = approaching.y > 350
        if (!cue || run.grounded) {
          box(305, 157, 160, 36, night)
          baseText(cue ? 'JUMP!' : 'STAY LOW', 385, 174, 29, cue ? gold : mint)
        }
      }
      bossArt(b, t, b.x - scroll)
    }
    for (const o of f.foes) {
      if (!o.hp || o.x - scroll < -75 || o.x - scroll > 1035) continue
      const [x, y] = foePoint(o, t)
      smallFoe(o, run, x - scroll, y)
    }
    for (const d of f.dangers) hazard(d, d.x - scroll, t)
    for (const ball of f.balls) {
      const x = ball.x - scroll
      box(x - 24, ball.y - 3, 21, 6, '#9cfbffc9')
      circle(x, ball.y, 10, night)
      circle(x, ball.y, 8, '#83ecff')
      circle(x + 1, ball.y - 2, 6, snow)
    }
    if (f.shield || f.safe > 0) {
      const y = run.y - run.gravity * 6
      circle(178, y, 37, f.shield ? '#52eeff39' : '#ffce803d')
      g.beginPath()
      g.arc(178, y, 36, 0, tau)
      g.strokeStyle = f.shield ? mint : gold
      g.lineWidth = 3
      g.stroke()
    }
  }
  function headwear(style, t) {
    if (style === 'ink') {
      polygon(
        [
          [-18, -19],
          [-22, -34],
          [-8, -30],
          [0, -44],
          [9, -30],
          [22, -34],
          [18, -19],
        ],
        night,
      )
      polygon(
        [
          [-15, -23],
          [-18, -30],
          [-8, -26],
          [0, -40],
          [7, -26],
          [18, -30],
          [12, -23],
        ],
        '#dc67dc',
      )
      box(-14, -24, 28, 4, gold)
      star(0, -29, 6, mint)
    }
    if (style === 'twins') {
      for (const d of [-1, 1]) {
        circle(d * 13, -22, 10, night)
        circle(d * 13, -22, 7, d === 1 ? mint : red)
        box(d * 13 - 2, -24, 5, 5, gold)
      }
      box(-9, -29, 18, 6, '#e5b6ff')
    }
    if (style === 'stag') {
      for (const d of [-1, 1]) {
        line(d * 7, -21, d * 17, -39, 5, mint)
        line(d * 11, -29, d * 22, -30, 4, gold)
        line(d * 11, -29, d * 7, -36, 4, mint)
        star(d * 17, -40, 5, gold)
      }
      box(-14, -25, 28, 5, '#8e62fe')
    }
    if (style === 'biscuit') {
      box(-17, -26, 34, 5, night)
      box(-12, -40, 24, 16, night)
      box(-11, -37, 20, 4, '#584368')
      box(-11, -31, 22, 5, red)
      at(9, -29, () => cookie(5, 0))
    }
    if (style === 'volt') {
      line(-12, -15, -13, -28, 5, night)
      line(-13, -28, 1, -35, 5, night)
      line(1, -35, 13, -30, 5, night)
      line(13, -30, 15, -12, 5, night)
      for (const d of [-1, 1]) {
        circle(d * 13, -15, 7, night)
        circle(d * 13, -15, 5, '#ce46ee')
        circle(d * 13, -15, 3, mint)
      }
      shine(-7, -30, 4 + Math.sin(t * 5), mint)
    }
    if (style === 'rime')
      at(0, -8, () => {
        g.scale(0.38, 0.38)
        crown(gold)
        shine(0, -85, 7 + 3 * Math.cos(t * 5), snow)
      })
  }
  return { backdrop, field, headwear }
}
