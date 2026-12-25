// Production renderer and route selector. The user's game.js, when present,
// registers its own title button first and keeps control of its own courses.
import { play } from '../../../Cybersecurity and AI /The Twelve Seconds of Christmas/snowball-siege/src/audio.js'
import {
  starRoutes,
  instructions,
  freshStars,
  advanceStars,
  starSample,
  startEncounter,
} from '../../../Cybersecurity and AI /The Twelve Seconds of Christmas/snowball-siege/src/starfall.js'
import { makeStarPainter } from '../../../Cybersecurity and AI /The Twelve Seconds of Christmas/snowball-siege/src/starfall-art.js'
import { createBattleArt } from '../../../Cybersecurity and AI /The Twelve Seconds of Christmas/snowball-siege/src/express-art.js'
import { battleRoutes, battleStep, freshBattle, battleColors, absorb } from '../../../Cybersecurity and AI /The Twelve Seconds of Christmas/snowball-siege/src/express-battles.js'
const TAU = Math.PI * 2
const STEP = 1 / 120
const FLOOR = 430
const ROOF = 110
const SIZE = 15
const RUNNER_X = 178
const START_Y = FLOOR - SIZE
const clamp = (n, low, high) => Math.max(low, Math.min(high, n))

const controls = {
  ...instructions,
  run: 'Tap to jump',
  glide: 'Hold to climb, release to dive',
  flip: 'Tap to switch gravity',
  boots: 'Tap twice to double jump',
}

const colors = {
  run: '#ffd65a',
  glide: '#62ffe0',
  flip: '#ff9cd7',
  boots: '#a5f875',
}

const scenery = {
  ...battleColors,
  midnight: ['#080f39', '#2a327b', '#ff968e', '#342e78', '#201f56'],
  mill: ['#31204a', '#c86148', '#ffdd83', '#953953', '#642846'],
  village: ['#11235b', '#477ec2', '#ffd294', '#264580', '#15325d'],
  fjord: ['#081342', '#135696', '#5fe7cf', '#185781', '#163357'],
  foundry: ['#32184f', '#8d4779', '#ff9471', '#773a65', '#361d46'],
  summit: ['#151648', '#404997', '#f498cc', '#423e82', '#171f46'],
}

// Every obstacle has a world position. The camera moves separately.
function ice(x, ceiling = false) {
  return { kind: 'ice', x, ceiling, width: 34, height: 42 }
}

function block(x, ceiling = false) {
  return { kind: 'crate', x, ceiling, width: 48, height: 54 }
}

function spring(x) {
  return { kind: 'spring', x }
}

function gap(x, width) {
  return { kind: 'gap', x, width }
}

function gate(x, mode, speed) {
  return { kind: 'gate', x, mode, speed }
}

function checkpoint(x) {
  return { kind: 'flag', x }
}

function parcel(x, y) {
  return { kind: 'gift', x, y }
}

// The three creatures have different paths and silhouettes.
function fox(x, phase = 0) {
  return { kind: 'fox', x, phase, radius: 18 }
}

function owl(x, y, travel, phase = 0) {
  return { kind: 'owl', x, y, travel, phase, radius: 19 }
}

function hopper(x, phase = 0) {
  return { kind: 'hare', x, phase, radius: 17 }
}

function creaturePosition(obj, time) {
  const angle = time * 3 + obj.phase
  switch (obj.kind) {
    case 'fox':
      return [obj.x + Math.sin(angle) * 32, FLOOR - 17]
    case 'owl':
      return [obj.x, obj.y + Math.sin(angle * 0.8) * obj.travel]
    case 'hare':
      return [obj.x, FLOOR - 17 - Math.max(0, Math.sin(angle)) * 54]
    default:
      return null
  }
}

// A ribbon of hanging icicles with a safe opening for gliding.
function pass(x, center, opening = 156) {
  const top = center - opening / 2
  const bottom = center + opening / 2
  return [
    { kind: 'spire', x, ceiling: true, width: 42, height: top - ROOF },
    { kind: 'spire', x, ceiling: false, width: 42, height: FLOOR - bottom },
  ]
}

// The first six delivery routes keep their original save slots.
// Three optional gifts per route. A gold stamp means a clean three-gift finish.

const trails = [
  {
    title: 'First Snow',
    region: 'village',
    tip: 'Jump just before each ice tooth. The green spring launches you.',
    speed: 225,
    length: 4850,
    objects: [
      ice(530),
      parcel(530, 298),
      ice(910),
      block(1280),
      fox(1680),
      checkpoint(1950),
      spring(2200),
      gap(2240, 155),
      parcel(2310, 228),
      ice(2670),
      ice(3040),
      ice(3080),
      checkpoint(3340),
      fox(3640, 1),
      block(4010),
      parcel(4010, 300),
      ice(4420),
    ],
  },
  {
    title: 'Rabbit Dispatch',
    region: 'foundry',
    tip: 'Hares hop. Jump early enough to clear their ears.',
    speed: 245,
    length: 5600,
    objects: [
      fox(480),
      hopper(900),
      block(1280),
      parcel(1280, 294),
      gap(1640, 92),
      checkpoint(1940),
      hopper(2260, 1),
      spring(2610),
      gap(2660, 160),
      parcel(2740, 226),
      owl(3060, 225, 48),
      fox(3340, 2),
      checkpoint(3660),
      gate(3830, 'run', 275),
      block(4220),
      hopper(4650, 3),
      parcel(4650, 296),
      ice(5120),
      ice(5160),
    ],
  },
  {
    title: 'Lantern Flight',
    region: 'fjord',
    tip: 'At the mint gate, hold to rise and release to descend.',
    speed: 230,
    length: 6050,
    objects: [
      ice(460),
      gate(800, 'glide', 218),
      ...pass(1200, 285, 190),
      parcel(1200, 285),
      ...pass(1580, 248, 184),
      ...pass(1940, 283, 184),
      checkpoint(2190),
      owl(2470, 160, 23),
      ...pass(2770, 306, 174),
      parcel(2770, 305),
      owl(3080, 375, 22),
      ...pass(3430, 240, 164),
      checkpoint(3740),
      ...pass(4050, 275, 162),
      owl(4380, 166, 32),
      ...pass(4720, 312, 164),
      parcel(4720, 312),
      gate(5050, 'run', 240),
      fox(5510),
    ],
  },
  {
    title: 'Upside Down Town',
    region: 'summit',
    tip: 'Pink gates let you swap floor and ceiling with a tap.',
    speed: 242,
    length: 5900,
    objects: [
      block(475),
      gate(760, 'flip', 230),
      ice(1130),
      parcel(1200, 143),
      ice(1510, true),
      ice(1910),
      checkpoint(2190),
      block(2490, true),
      block(2840),
      owl(3070, 265, 30),
      parcel(3160, 140),
      ice(3410, true),
      checkpoint(3680),
      gate(3910, 'flip', 275),
      ice(4280),
      ice(4620, true),
      parcel(4710, 405),
      ice(4990),
      gate(5260, 'run', 245),
      gap(5570, 85),
    ],
  },
  {
    title: 'Sugar Mill Shift',
    region: 'mill',
    tip: 'Watch the gate signs. The factory switches every few seconds.',
    speed: 265,
    length: 7100,
    objects: [
      hopper(520),
      fox(950),
      spring(1320),
      gap(1360, 190),
      parcel(1450, 223),
      gate(1760, 'glide', 248),
      ...pass(2160, 297, 172),
      owl(2430, 375, 20),
      ...pass(2730, 234, 164),
      checkpoint(2990),
      ...pass(3270, 302, 154),
      parcel(3270, 302),
      gate(3570, 'flip', 252),
      block(3960),
      block(4300, true),
      block(4640),
      checkpoint(4900),
      gate(5160, 'run', 287),
      ice(5500),
      ice(5540),
      hopper(5910, 2),
      gap(6260, 110),
      parcel(6320, 298),
      fox(6750, 4),
    ],
  },
  {
    title: 'Midnight Mail',
    region: 'midnight',
    tip: 'Deliver the last three parcels before dawn. Expect every trick.',
    speed: 280,
    length: 8350,
    objects: [
      fox(525),
      ice(890),
      ice(936),
      gap(1290, 124),
      parcel(1340, 286),
      hopper(1760),
      gate(2060, 'flip', 270),
      ice(2420),
      ice(2760, true),
      block(3100),
      checkpoint(3390),
      gate(3590, 'glide', 260),
      ...pass(3970, 310, 158),
      ...pass(4290, 240, 156),
      parcel(4290, 240),
      owl(4560, 385, 22),
      ...pass(4850, 272, 148),
      ...pass(5170, 320, 144),
      checkpoint(5420),
      gate(5670, 'run', 302),
      block(6070),
      spring(6390),
      gap(6450, 218),
      parcel(6535, 228),
      fox(7010),
      gate(7300, 'flip', 280),
      ice(7620),
      block(7960, true),
    ],
  },
  ...battleRoutes({ ice, block, gap, gate, checkpoint, parcel, pass, spring }),
  ...starRoutes,
]

// Fixed-step physics
// The simulation takes plain inputs, so Node can test it without a screen.

function newRun(route, practice = false) {
  return {
    route,
    practice,
    fight: route.starfall
      ? freshStars()
      : route.battle
        ? (route.pack?.freshBattle ?? freshBattle)(route)
        : null,
    time: 0,
    x: 0,
    y: route.starfall ? 270 : START_Y,
    vy: 0,
    speed: route.speed,
    mode: route.starfall ? route.segments[0].mode : 'run',
    gravity: 1,
    phase: 'riding',
    grounded: true,
    grace: 0.08,
    buffer: 0,
    next: 0,
    gifts: [],
    saved: null,
    notice: '',
    noticeTime: 0,
    particles: [],
    lastStep: 0,
  }
}

function toast(run, text) {
  run.notice = text
  run.noticeTime = 1.15
}

function spark(run, x, y, color, amount = 12) {
  for (let i = 0; i < amount; i++) {
    const angle = (TAU * i) / amount
    const speed = 60 + (i % 4) * 25
    run.particles.push({
      x,
      y,
      color,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 30,
      life: 0.38,
    })
  }
}

function moveSparks(run) {
  for (const p of run.particles) {
    p.life -= STEP
    p.x += p.vx * STEP
    p.y += p.vy * STEP
    p.vy += 410 * STEP
  }
  run.particles = run.particles.filter((p) => p.life > 0)
}

// Save only the physics state. Restoring the clock restores enemy timing.
function remember(run) {
  const { x, y, vy, speed, time, mode, gravity, grounded, grace, next } = run
  run.saved = {
    x,
    y,
    vy,
    speed,
    time,
    mode,
    gravity,
    grounded,
    grace,
    next,
    gifts: run.gifts.slice(),
    fight: structuredClone(run.fight),
  }
  toast(run, 'Checkpoint saved')
}

function retry(run) {
  const fresh = newRun(run.route, run.practice)
  if (run.practice && run.saved) {
    Object.assign(fresh, run.saved)
    fresh.gifts = run.saved.gifts.slice()
    fresh.fight = structuredClone(run.saved.fight)
    if (run.encounterOnly) fresh.encounterOnly = true
    fresh.saved = run.saved
  }
  return fresh
}

function enterGate(run, gate) {
  run.mode = gate.mode
  if (run.fight) run.fight.airJump = true
  run.speed = gate.speed
  run.gravity = 1
  run.vy = 0
  run.buffer = 0
  run.grace = 0
  if (run.mode === 'glide') {
    run.vy = -225
    run.grounded = false
  }
  toast(run, controls[run.mode])
  spark(run, run.x, run.y, colors[run.mode])
}

function crossed(run) {
  const objects = run.route.objects
  while (run.next < objects.length && objects[run.next].x <= run.x) {
    const obj = objects[run.next++]
    if (obj.kind === 'gate') enterGate(run, obj)
    if (obj.kind === 'draft' && run.mode === 'glide') {
      run.vy = -310
      spark(run, run.x, run.y, colors.glide)
    }
    if (obj.kind === 'flag' && run.practice) remember(run)
    if (obj.kind === 'spring' && run.y > FLOOR - 38 && run.vy >= 0) {
      run.vy = -810
      run.grounded = false
      run.buffer = 0
      run.grace = 0
      spark(run, run.x, FLOOR, '#70ffd9')
    }
  }
}

function jumping(run, pressed) {
  if (pressed) run.buffer = 0.11
  if (run.grounded) run.grace = 0.08
  if (run.grace > 0 && run.buffer > 0) {
    run.vy = -655
    run.buffer = 0
    run.grace = 0
    run.grounded = false
    spark(run, run.x, run.y + SIZE, '#edfaff', 6)
  }
  run.grace = Math.max(0, run.grace - STEP)
  run.buffer = Math.max(0, run.buffer - STEP)
  run.vy += 1660 * STEP
}

function gliding(run, held) {
  const thrust = held ? -1080 : 970
  run.vy = clamp(run.vy + thrust * STEP, -310, 310)
}

function flipping(run, pressed) {
  if (pressed) {
    run.gravity *= -1
    run.vy = 230 * run.gravity
    spark(run, run.x, run.y, colors.flip, 8)
  }
  run.vy += run.gravity * 2100 * STEP
}

function overGap(run) {
  return run.route.objects.some(
    (obj) => obj.kind === 'gap' && run.x > obj.x && run.x < obj.x + obj.width,
  )
}

function moveRunner(run, pressed, held) {
  if (run.mode === 'boots') {
    if (run.grounded) run.fight.airJump = true
    if (pressed && !run.grounded && run.grace <= 0 && run.fight.airJump) {
      run.fight.airJump = false
      run.vy = -615
      run.buffer = 0
      spark(run, run.x, run.y + SIZE, colors.boots)
      pressed = false
    }
    jumping(run, pressed)
  }
  if (run.mode === 'run') jumping(run, pressed)
  if (run.mode === 'glide') gliding(run, held)
  if (run.mode === 'flip') flipping(run, pressed)
  run.y += run.vy * STEP
  run.grounded = false
  if (run.y < ROOF + SIZE) {
    run.y = ROOF + SIZE
    run.vy = 0
  }
  if (run.y >= START_Y && !overGap(run)) {
    if (run.y > FLOOR + 4) return 'Missed the landing'
    if (run.vy > 350) spark(run, run.x, FLOOR, '#f7ffff', 5)
    run.y = START_Y
    run.grounded = true
    run.vy = 0
  }
  if (run.y > FLOOR + 48) return 'Fell into the snow'
  return ''
}

function collision(run, obj) {
  const dx = Math.abs(run.x - obj.x)
  if (dx > 95) return ''
  if (obj.kind === 'gift') {
    if (!run.gifts.includes(obj.x) && Math.hypot(dx, run.y - obj.y) < 37) {
      run.gifts.push(obj.x)
      spark(run, obj.x, obj.y, '#ffe974')
    }
    return ''
  }
  const moving = creaturePosition(obj, run.time)
  if (moving) {
    const [x, y] = moving
    if (Math.hypot(run.x - x, run.y - y) < obj.radius + SIZE - 4) {
      return {
        fox: 'A fox crossed your path',
        owl: 'Too close to an owl',
        hare: 'The hare caught you',
      }[obj.kind]
    }
    return ''
  }
  if (!obj.height || dx >= obj.width / 2 + SIZE - 4) return ''
  const clearance = obj.ceiling ? run.y - ROOF : FLOOR - run.y
  const slope = obj.kind === 'ice' ? Math.max(0, dx - SIZE + 3) * 2 : 0
  if (clearance < obj.height + SIZE - 4 - slope) {
    const reason = obj.kind === 'crate' ? 'Clipped a crate' : 'Caught the ice'
    return run.fight ? (run.route.pack?.absorb ?? absorb)(run, reason, spark, toast) : reason
  }
  return ''
}

function advance(run, pressed = false, held = false, throwing = false) {
  if (run.phase !== 'riding') return
  if (run.route.starfall) return advanceStars(run, STEP, pressed, held, remember)
  run.time += STEP
  run.x += run.speed * STEP
  run.noticeTime = Math.max(0, run.noticeTime - STEP)
  crossed(run)
  let reason = moveRunner(run, pressed, held)
  if (run.fight && !reason)
    reason = (run.route.pack?.battleStep ?? battleStep)(run, STEP, throwing, spark, toast)
  for (const obj of run.route.objects) {
    if (reason) break
    reason = collision(run, obj)
  }
  moveSparks(run)
  if (reason) {
    run.phase = 'crashed'
    run.reason = reason
    spark(run, run.x, run.y, '#ff7564', 24)
  } else if (run.x >= run.route.length) {
    run.phase = 'delivered'
    run.x = run.route.length
    spark(run, run.x, run.y, '#ffdc58', 32)
  }
}

// Pixel scenery
// All the art is drawn locally. Route colors come from the region palette.

function createPainter(canvas, outfit) {
  const g = canvas.getContext('2d')
  g.imageSmoothingEnabled = false
  const ink = '#0b183c'
  const snow = '#f6ffff'
  const blue = '#8ad5f8'
  const gold = '#ffcf4f'
  const red = '#ee4058'

  function box(x, y, w, h, color) {
    g.fillStyle = color
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }

  function circle(x, y, r, color) {
    g.beginPath()
    g.arc(x, y, r, 0, TAU)
    g.fillStyle = color
    g.fill()
  }

  function polygon(points, color) {
    g.beginPath()
    for (const [x, y] of points) g.lineTo(x, y)
    g.closePath()
    g.fillStyle = color
    g.fill()
  }

  function text(value, x, y, size, color = snow, align = 'center') {
    g.font = size + 'px "Jersey 10", monospace'
    g.textAlign = align
    g.textBaseline = 'middle'
    g.fillStyle = ink
    g.fillText(value, x, y + 2)
    g.fillStyle = color
    g.fillText(value, x, y)
  }

  function shine(x, y, n, color) {
    box(x - n, y - 1, n * 2, 2, color)
    box(x - 1, y - n, 2, n * 2, color)
  }

  function pine(x, y, height, shadow) {
    box(x - 4, y - 13, 8, 14, ink)
    for (let i = 0; i < 3; i++) {
      const base = y - 9 - i * height * 0.21
      const w = height * (0.31 - i * 0.055)
      const top = base - height * 0.48
      polygon(
        [
          [x - w, base],
          [x, top],
          [x + w, base],
        ],
        shadow,
      )
      polygon(
        [
          [x - w * 0.66, base - 0.17 * height],
          [x, top],
          [x + w * 0.66, base - 0.17 * height],
          [x, base - height * 0.21],
        ],
        blue,
      )
    }
  }

  function house(x, y, lit) {
    box(x - 29, y - 46, 58, 46, ink)
    box(x - 26, y - 44, 52, 44, '#824750')
    box(x + 12, y - 70, 9, 25, ink)
    box(x + 10, y - 73, 13, 5, snow)
    polygon(
      [
        [x - 36, y - 42],
        [x, y - 79],
        [x + 36, y - 42],
      ],
      ink,
    )
    polygon(
      [
        [x - 34, y - 46],
        [x, y - 81],
        [x + 34, y - 46],
        [x, y - 69],
      ],
      snow,
    )
    box(x - 6, y - 27, 13, 27, ink)
    for (const dx of [-19, 12]) {
      box(x + dx - 2, y - 34, 13, 18, ink)
      box(x + dx, y - 32, 9, 13, lit ? gold : blue)
      box(x + dx + 4, y - 32, 2, 13, ink)
      box(x + dx, y - 26, 9, 2, ink)
    }
  }

  function mountains(distance, y, width, height, col) {
    const start = Math.floor(distance / width)
    for (let i = start - 1; i < start + 9; i++) {
      const x = i * width - distance
      const h = height * (0.76 + Math.sin(i * 11) * 0.21)
      polygon(
        [
          [x - width, y],
          [x, y - h],
          [x + width, y],
        ],
        col,
      )
      polygon(
        [
          [x - width * 0.26, y - h * 0.74],
          [x, y - h],
          [x + width * 0.26, y - h * 0.74],
          [x + 11, y - h * 0.81],
          [x - 9, y - h * 0.76],
          [x - 17, y - h * 0.83],
        ],
        '#bcdffc',
      )
    }
  }

  // Three parallax speeds separate the skyline, scenery and near snowbanks.
  function festoon(x, y, width, time) {
    for (let j = 0; j < width; j += 3) {
      const drop = 12 * Math.sin((j / width) * Math.PI)
      box(x + j, y + drop, 4, 3, '#184452')
      if (j % 15 === 0) {
        const color = ['#ff757c', '#ffed80', '#62efdb', '#fff4d6'][(j / 15) % 4]
        const pulse = 3 + Math.cos(j * 2 + time * 3)
        circle(x + j, y + drop + 4, pulse + 4, color + '30')
        circle(x + j, y + drop + 4, pulse, color)
      }
    }
  }

  function candy(x, y, h) {
    box(x - 6, y - h, 12, h, '#862346')
    for (let i = 0; i < h; i += 16) {
      polygon(
        [
          [x - 6, y - i],
          [x - 6, y - i - 8],
          [x + 6, y - i - 14],
          [x + 6, y - i - 6],
        ],
        '#ffe1cd',
      )
    }
    for (let k = 0; k < 12; k++) {
      const angle = (k / 11) * Math.PI
      circle(
        x + 14 - 14 * Math.cos(angle),
        y - h - 14 * Math.sin(angle),
        6,
        k % 4 < 2 ? '#ffecde' : '#c9415b',
      )
    }
  }

  function chimney(x, y, h, time) {
    box(x - 14, y - h, 28, h, '#563253')
    for (let i = 0; i < h; i += 19) box(x - 14, y - h + i, 28, 8, '#bf7969')
    box(x - 17, y - h, 34, 8, '#ffe4c9')
    for (let i = 0; i < 6; i++) {
      const u = (time * 0.33 + i / 6) % 1
      circle(x + u * 42, y - h - 12 - u * 85, 6 + u * 15, '#ffe6d335')
    }
  }

  function windmill(x, y, time) {
    polygon(
      [
        [x - 32, y],
        [x - 12, y - 100],
        [x + 12, y - 100],
        [x + 32, y],
      ],
      '#743b4f',
    )
    box(x - 8, y - 52, 16, 22, '#ffc56e')
    box(x - 2, y - 52, 4, 22, '#743b4f')
    g.save()
    g.translate(x, y - 100)
    g.rotate(time * 0.56)
    for (let k = 0; k < 4; k++) {
      g.rotate(Math.PI / 2)
      box(-2, 0, 5, 74, '#472945')
      box(2, 22, 15, 48, '#ffe4aa')
      for (let i = 0; i < 4; i++) box(2, 24 + i * 12, 15, 5, '#e66a55')
    }
    circle(0, 0, 11, '#472945')
    circle(0, 0, 6, gold)
    g.restore()
  }

  function tower(x, y, h, time) {
    box(x - 31, y - h, 62, h, '#23235b')
    box(x - 25, y - h, 50, h, '#4f4489')
    for (let i = 0; i < 3; i++) {
      box(x - 36, y - h + 48 + i * 30, 72, 5, '#9486bf')
      for (let j = -1; j <= 1; j++) box(x - 17 + j * 13 + 14, y - h + 57 + i * 30, 6, 13, '#fcd479')
    }
    polygon(
      [
        [x - 40, y - h],
        [x, y - h - 64],
        [x + 40, y - h],
      ],
      '#242456',
    )
    polygon(
      [
        [x - 40, y - h],
        [x, y - h - 64],
        [x - 14, y - h],
      ],
      '#afc2f6',
    )
    shine(x, y - h - 64, 7, gold)
    circle(x, y - h + 23, 23, '#241942')
    circle(x, y - h + 23, 19, '#ffdb8e')
    g.save()
    g.translate(x, y - h + 23)
    for (let n = 0; n < 12; n++) {
      g.rotate(TAU / 12)
      box(-1, 14, 2, 3, ink)
    }
    g.rotate(-0.55 + time * 0.04)
    box(-1, -10, 3, 12, ink)
    g.rotate(0.25 + time * 0.16)
    box(-1, -15, 2, 15, ink)
    circle(0, 0, 2, ink)
    g.restore()
  }

  function polarSky(run) {
    for (let i = 0; i < 960; i += 4) {
      const x = i + run.x * 0.08
      const y = 185 + 32 * Math.sin(x * 0.012 + run.time * 0.5) + 13 * Math.cos(x * 0.02)
      const h = 40 + 24 * Math.sin(x * 0.039)
      box(i, y - h, 4, h, '#75ffd820')
      box(i, y - 10, 4, 8, '#85ffd937')
      box(i, y - 2, 4, 3, '#acfff14d')
    }
  }

  function floatingLight(x, y) {
    const grad = g.createRadialGradient(x, y, 1, x, y, 26)
    grad.addColorStop(0, '#ffd45a90')
    grad.addColorStop(1, '#ffd45a00')
    box(x - 26, y - 26, 52, 52, grad)
    box(x - 6, y - 8, 12, 16, '#db6936')
    box(x - 4, y - 6, 8, 12, '#ffdf76')
    box(x - 3, y + 8, 6, 3, '#662b40')
  }

  const tools = {
    g,
    box,
    circle,
    polygon,
    shine,
    festoon,
    mountains,
    pine,
    baseText: text,
  }
  const art = createBattleArt(tools)
  const playerArt = new WeakMap()
  function artFor(route) {
    const pack = route.pack
    if (!pack) return art
    if (!playerArt.has(pack)) playerArt.set(pack, pack.createBattleArt(tools))
    return playerArt.get(pack)
  }
  function landscape(run, palette) {
    if (run.fight) return artFor(run.route).backdrop(run, palette)
    const drift = run.x * 0.36
    const region = run.route.region
    const time = run.time
    const far = run.x * 0.17
    if (region === 'fjord') polarSky(run)
    mountains(run.x * 0.09, 407, 215, region === 'fjord' ? 245 : 190, palette[3])
    if (region === 'village' || region === 'fjord') {
      mountains(far, 450, 168, 150, palette[4])
    }
    if (region === 'fjord') {
      box(0, 350, 960, 80, '#347fa0')
      for (let i = 0; i < 94; i++) {
        const x = (i * 181 + 960 - (far % 960)) % 960
        box(x, 354 + ((i * 19) % 77), 8 + (i % 23), 2, i % 2 ? '#86cdd9' : '#68a2be')
      }
      for (let i = 0; i < 10; i++) {
        const x = ((128 * i + 1152 - (far % 1152)) % 1152) - 40
        floatingLight(x, 212 + 54 * Math.sin(i * 7.75 + time * 0.44))
      }
    }
    if (region === 'midnight') {
      for (let i = 0; i < 6; i++) {
        const age = (time * 0.4 + i * 0.17) % 1
        const x = ((i * 275 + 1250 - (far % 1250)) % 1250) - 60
        const y = 192 + (i % 3) * 30
        const col = ['#ffc36d', '#93edff', '#ff87bc'][i % 3]
        g.save()
        g.globalAlpha = 1 - age
        for (let j = 0; j < 16; j++) {
          const a = (j * TAU) / 16
          const radius = age * 75
          shine(x + Math.cos(a) * radius, y + Math.sin(a) * radius + age * age * 32, 3, col)
        }
        g.restore()
      }
    }
    const start = Math.floor(far / 212)
    for (let i = start - 1; i < start + 7; i++) {
      const x = i * 212 - far + 125
      if (region === 'midnight' && i % 2 === 0) tower(x, FLOOR, 146 + 32 * Math.sin(i), time)
      if (region === 'mill') {
        chimney(x - 65, 395, 98 + 18 * Math.sin(i), time)
        windmill(x + 30, 413, time + i)
      }
      if (region === 'foundry') {
        for (let d = 0; d < 3; d++) candy(x + d * 55 - 70, 420, 121 + Math.sin(d + i) * 51)
        circle(x + 33, 338, 34, '#814364')
        for (let n = 0; n < 8; n++) {
          const a = (n * TAU) / 8 + time * 0.4
          circle(
            x + 33 + 17 * Math.cos(a),
            338 + 17 * Math.sin(a),
            11,
            n % 2 ? '#ffb1bb' : '#ffebbd',
          )
        }
      }
      if (region === 'summit') {
        g.save()
        g.translate(x, 110)
        g.scale(1.12, -1.12)
        house(0, 0, true)
        pine(58, 0, 84, palette[4])
        g.restore()
      }
    }
    const spacing = region === 'fjord' ? 185 : 89
    const first = Math.floor(drift / spacing)
    for (let i = first - 1; i < first + 14; i++) {
      const x = i * spacing - drift
      if (region === 'mill') {
        box(x, 380, spacing + 1, 50, '#623154')
        polygon(
          [
            [x, 380],
            [x + spacing, 380],
            [x + spacing, 345],
          ],
          '#512947',
        )
        for (let j = 0; j < 4; j++) box(x + 9 + j * 19, 386, 11, 18, '#ffbf7e')
        festoon(x, 370, spacing, time)
      } else if (region === 'village' && i % 4 === 0) {
        pine(x, FLOOR, 142, palette[4])
        const peak = FLOOR - 132
        shine(x, peak, 8, gold)
        for (let j = 0; j < 14; j++) {
          const dx = Math.cos(j * 2.6) * j * 2.4
          circle(x + dx, peak + 22 + j * 7, 3, [gold, '#ef485c', '#95ffcb'][j % 3])
        }
      } else if (region !== 'fjord' && i % 3 !== 1) {
        house(x, FLOOR, i % 4 !== 1)
        festoon(x - 31, FLOOR - 43, 62, time)
      } else {
        pine(x, FLOOR, 68 + Math.sin(i * 17) * 24, palette[4])
      }
    }
    // Keep small bits of background detail behind the playable layer.
    box(0, ROOF, 960, FLOOR - ROOF, '#09154324')
    if (region !== 'summit') {
      const offset = (run.x * 0.42) % 150
      for (let i = -1; i < 8; i++) festoon(i * 150 - offset, ROOF + 1, 150, time)
    }
  }

  function sky(run) {
    const palette = (run.route.pack?.colors ?? scenery)[run.route.region]
    const gradient = g.createLinearGradient(0, 0, 0, 430)
    gradient.addColorStop(0, palette[0])
    gradient.addColorStop(0.68, palette[1])
    gradient.addColorStop(1, palette[2])
    box(0, 0, 960, 540, gradient)
    circle(764, 180, 58, '#fffad423')
    circle(764, 180, 42, '#ffffc9')
    for (let i = 0; i < 55; i++) {
      const x = (i * 137 + 960 - ((run.x * 0.02) % 960)) % 960
      const y = (i * 79) % 260
      if (i % 6 === 0) shine(x, y, 3, snow)
      else box(x, y, 2, 2, '#fcfcffbb')
    }
    landscape(run, palette)
    for (let i = 0; i < 70; i++) {
      const x = (i * 137 + 960 - ((run.x * 0.53) % 960)) % 960
      const y = (i * 47 + run.time * (14 + (i % 11))) % 540
      box(x, y, 1 + (i % 3), 1 + (i % 3), '#efffff99')
    }
  }

  function platform(x, end, top) {
    if (end <= x) return
    const y = top ? ROOF : FLOOR
    const depth = top ? -1 : 1
    box(x, y, end - x, 110 * depth, ink)
    box(x, y, end - x, 24 * depth, '#214579')
    box(x, y, end - x, 14 * depth, blue)
    box(x, y, end - x, 7 * depth, snow)
    for (let i = x + 9; i < end - 15; i += 29) {
      const h = 25 + Math.round(Math.sin(i * 4) * 6)
      box(i, y + 10 * depth, 7, h * depth, '#3972a6')
      box(i, y + 8 * depth, 3, (h - 3) * depth, blue)
    }
  }

  function ground(run, scroll) {
    let edge = 0
    for (const obj of run.route.objects) {
      if (obj.kind !== 'gap') continue
      const x = obj.x - scroll
      if (x + obj.width <= 0) continue
      if (x >= 960) break
      platform(edge, x, false)
      edge = x + obj.width
    }
    platform(edge, 960, false)
    platform(0, 960, true)
  }

  function present(x, y, time) {
    const lift = Math.sin(time * 4) * 3
    g.save()
    g.translate(x, y + lift)
    circle(0, 0, 22, '#fadc5344')
    box(-14, -10, 28, 25, ink)
    box(-12, -8, 24, 20, red)
    box(-15, -11, 30, 7, ink)
    box(-13, -10, 26, 4, '#ff725a')
    box(-3, -10, 6, 22, gold)
    for (const d of [-1, 1]) {
      circle(5 * d, -14, 5, gold)
      circle(5 * d, -14, 2, ink)
    }
    shine(16, -14, 4, snow)
    g.restore()
  }

  function barrier(obj, x) {
    const h = obj.height
    const w = obj.width / 2
    g.save()
    g.translate(x, obj.ceiling ? ROOF : FLOOR)
    if (obj.ceiling) g.scale(1, -1)
    if (obj.kind === 'crate') {
      box(-w, -h, w * 2, h, ink)
      box(3 - w, 3 - h, w * 2 - 6, h - 6, '#a74144')
      for (let i = 4; i < h - 7; i += 5) {
        const dx = ((i - 4) / (h - 11)) * (w * 2 - 14)
        box(dx - w + 4, -i - 5, 6, 6, '#ffbc69')
        box(w - 10 - dx, -i - 5, 6, 6, '#ffbc69')
      }
      box(-w, -h, w * 2, 6, snow)
    } else {
      const shoulder = obj.kind === 'spire' ? Math.max(0, h - 22) : 0
      polygon(
        [
          [-w, 0],
          [-w, -shoulder],
          [0, -h],
          [w, -shoulder],
          [w, 0],
        ],
        ink,
      )
      polygon(
        [
          [4 - w, 0],
          [4 - w, -shoulder],
          [0, 6 - h],
          [w - 4, -shoulder],
          [w - 4, 0],
        ],
        '#f44e76',
      )
      polygon(
        [
          [4 - w, 0],
          [4 - w, -shoulder],
          [0, 6 - h],
          [2, 0],
        ],
        '#ffa5b1',
      )
      box(-3, 8 - h, 6, 5, snow)
    }
    g.restore()
  }

  function animal(obj, scroll, time) {
    const [cx, y] = creaturePosition(obj, time)
    const x = cx - scroll
    g.save()
    g.translate(x, y)
    if (obj.kind === 'owl') {
      const wing = Math.sin(time * 11) * 11
      for (const side of [-1, 1]) {
        polygon(
          [
            [side * 10, -9],
            [side * 33, wing - 5],
            [side * 20, 13],
          ],
          ink,
        )
        polygon(
          [
            [side * 10, -4],
            [side * 28, wing],
            [side * 17, 9],
          ],
          '#a895ff',
        )
        polygon(
          [
            [side * 17, -22],
            [side * 16, -4],
            [side * 5, -12],
          ],
          ink,
        )
      }
      circle(0, 0, 20, ink)
      circle(0, 0, 17, '#614d91')
      for (const d of [-1, 1]) {
        circle(8 * d, -3, 7, '#fff4a6')
        circle(8 * d, -3, 3, ink)
      }
      polygon(
        [
          [-5, 4],
          [5, 4],
          [0, 11],
        ],
        gold,
      )
    } else {
      const hare = obj.kind === 'hare'
      const fur = hare ? '#d1e6ff' : '#f17d34'
      if (!hare) {
        polygon(
          [
            [9, 0],
            [35, -13],
            [28, 9],
            [10, 13],
          ],
          ink,
        )
        polygon(
          [
            [12, 3],
            [31, -9],
            [24, 6],
            [12, 10],
          ],
          snow,
        )
      }
      for (const d of [-1, 1]) {
        const h = hare ? 32 : 22
        box(d * 9 - 5, -h, 10, h - 4, ink)
        box(d * 9 - 2, 3 - h, 4, h - 7, hare ? '#ff92af' : fur)
        box(d * 9 - 5, 10, 10, 7, ink)
      }
      circle(0, -1, 18, ink)
      circle(0, -1, 15, fur)
      box(-17, 1, 23, 9, snow)
      box(-19, 0, 6, 5, ink)
      box(-10, -7, 5, 6, ink)
      box(2, -7, 5, 6, ink)
      box(-12, -11, 6, 3, ink)
      box(-11, 10, 24, 4, hare ? '#8548ba' : red)
    }
    g.restore()
  }

  function drawGate(obj, x) {
    const col = colors[obj.mode]
    box(x - 14, ROOF, 28, FLOOR - ROOF, col + '44')
    box(x - 14, ROOF, 3, FLOOR - ROOF, col)
    box(x + 11, ROOF, 3, FLOOR - ROOF, col)
    for (let y = 155; y < 420; y += 42) shine(x, y, 5, col)
    box(x - 39, ROOF + 10, 78, 29, ink)
    text(obj.mode.toUpperCase(), x, ROOF + 25, 23, col)
  }

  function objects(run, scroll) {
    for (const obj of run.route.objects) {
      const x = obj.x - scroll
      if (x < -80 || x > 1040) continue
      if (obj.kind === 'gate') drawGate(obj, x)
      if (obj.kind === 'gift' && !run.gifts.includes(obj.x)) present(x, obj.y, run.time)
      if (obj.height) barrier(obj, x)
      if (obj.radius) animal(obj, scroll, run.time)
      if (obj.kind === 'flag' && run.practice) {
        box(x - 2, FLOOR - 84, 4, 84, ink)
        const color = run.x >= obj.x ? '#63ffd1' : gold
        polygon(
          [
            [x, FLOOR - 84],
            [x + 37, FLOOR - 69],
            [x, FLOOR - 55],
          ],
          color,
        )
      }
      if (obj.kind === 'spring') {
        box(x - 24, FLOOR - 10, 48, 10, ink)
        box(x - 21, FLOOR - 9, 42, 6, '#53ffd5')
        for (let k = 0; k < 2; k++) {
          const y = FLOOR - 18 - k * 10
          polygon(
            [
              [x - 12, y],
              [x, y - 7],
              [x + 12, y],
              [x + 7, y + 2],
              [x, y - 2],
              [x - 7, y + 2],
            ],
            '#78ffdd',
          )
        }
      }
    }
    const final = run.route.length - scroll
    if (final < 1000 && (!run.route.boss || run.fight.boss?.hp === 0)) {
      box(final - 3, ROOF, 6, FLOOR - ROOF, gold)
      for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 2; j++)
          box(final + 3 + j * 14, ROOF + i * 14, 14, 14, (i + j) % 2 ? ink : snow)
      }
      text('POST', final, ROOF + 139, 27, gold)
    }
  }

  function player(run) {
    g.save()
    g.translate(RUNNER_X, run.y)
    if (run.gravity < 0) g.scale(1, -1)
    const beat = Math.sin(run.time * 22)
    const lean = clamp(run.vy / 1400, -0.38, 0.38)
    if (!run.grounded) g.rotate(lean)
    if (run.mode === 'glide') {
      polygon(
        [
          [-36, -17],
          [24, -31],
          [32, -9],
          [-10, 4],
        ],
        ink,
      )
      polygon(
        [
          [-30, -16],
          [22, -27],
          [26, -12],
          [-10, 1],
        ],
        colors.glide,
      )
      polygon(
        [
          [-30, -16],
          [21, -21],
          [-4, -7],
        ],
        '#188bb1',
      )
    }
    for (const d of [-1, 1]) {
      const x = d * (6 + (run.grounded ? beat * 5 : 3))
      const y = run.grounded ? Math.min(0, d * beat * 4) : -2
      box(x - 4, y + 3, 9, 11, ink)
      box(x - 4, y + 10, 12, 6, ink)
      box(x - 2, y + 11, 8, 2, '#ce8149')
    }
    box(-12, -9, 24, 17, ink)
    box(-9, -7, 18, 13, '#2371e5')
    box(3, -7, 3, 11, '#97f5ff')
    const throwing = run.fight?.cooldown > 0.11
    const hand = throwing ? 18 : 10
    if (throwing) box(8, -5, 12, 6, ink)
    box(hand, -6, 9, 9, ink)
    box(hand + 2, -4, 5, 5, red)
    if (run.mode === 'boots') {
      box(-13, 12, 10, 3, colors.boots)
      box(6, 12, 10, 3, colors.boots)
      if (run.fight.airJump) shine(-17, 7, 4, colors.boots)
    }
    for (let i = 0; i < 8; i++) {
      const y = Math.sin(run.time * 12 - i * 0.7) * 3 - 9
      box(-11 - i * 4, y, 5, 7, ink)
      box(-11 - i * 4, y + 1, 5, 4, red)
    }
    circle(1, -15, 15, ink)
    circle(3, -14, 11, '#ffc68d')
    box(5, -15, 4, 6, ink)
    box(10, -10, 4, 2, red)
    const hat = outfit()
    if (hat === 'classic') {
      box(-14, -25, 29, 9, ink)
      box(-12, -29, 23, 11, ink)
      box(-10, -27, 19, 9, red)
      box(-12, -22, 25, 4, snow)
      circle(-9, -30, 5, snow)
    } else artFor(run.route).headwear(hat, run.time)
    box(-12, -7, 24, 5, red)
    if (run.mode === 'flip') shine(-16, -18, 6, colors.flip)
    g.restore()
  }

  function status(run) {
    const ratio = clamp(run.x / run.route.length, 0, 1)
    const col = colors[run.mode]
    box(0, 0, 960, 81, ink)
    text(run.route.title, 24, 28, 29, snow, 'left')
    const fight = run.fight
    const boss = fight?.boss
    text(
      run.practice ? 'PRACTICE' : fight ? 'SNOWBALL BATTLES' : 'EXPRESS',
      24,
      57,
      21,
      gold,
      'left',
    )
    box(291, 29, 334, 14, '#324e80')
    if (boss?.hp) {
      box(291, 29, (334 * boss.hp) / boss.hpMax, 14, boss.shielded ? '#7cf6ff' : '#ff5571')
      text(
        boss.name + '  /  ' + (boss.shielded ? 'Shield up' : boss.hp + ' HP'),
        458,
        60,
        22,
        boss.shielded ? '#7cf6ff' : snow,
      )
    } else {
      box(291, 29, 334 * ratio, 14, col)
      text(Math.floor(ratio * 100) + '%', 458, 60, 21)
    }
    text(run.gifts.length + ' / 3 gifts', 753, fight ? 25 : 38, 28, gold)
    if (fight)
      text(
        fight.defeated + ' / ' + run.route.targets + ' defeated',
        753,
        55,
        22,
        fight.burst > 0 ? gold : snow,
      )
    box(0, 470, 960, 70, ink)
    text(run.mode.toUpperCase(), 24, 503, 30, col, 'left')
    text(controls[run.mode], fight ? 348 : 480, 503, 28)
    if (fight) {
      const info = fight.shield
        ? 'SHIELD ON'
        : fight.safe > 0
          ? 'SAFE'
          : run.mode === 'boots'
            ? fight.airJump
              ? '+1 JUMP'
              : 'USED JUMP'
            : 'R. Retry'
      text(info, 652, 503, 23, fight.shield ? '#82ffed' : blue)
    } else text('R. Retry', 934, 503, 23, blue, 'right')
    if (run.noticeTime > 0 && !boss?.shielded) text(run.notice, 480, 166, 29, col)
  }

  const paintStars = makeStarPainter({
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
    headwear: art.headwear,
    outfit,
  })
  return function paint(run) {
    if (run.route.starfall) return paintStars(run)
    const scroll = run.x - RUNNER_X
    sky(run)
    ground(run, scroll)
    objects(run, scroll)
    if (run.fight) artFor(run.route).field(run, scroll)
    for (const p of run.particles) box(p.x - scroll, p.y, 5, 5, p.color)
    player(run)
    status(run)
  }
}

// Personal records
// Practice can resume at a flag. Only full routes earn delivery stamps.

const saveKey = 'siege.northern-express.studio.v1'

function readRecords(raw, routes = trails) {
  let data
  try {
    data = JSON.parse(raw)
  } catch {
    data = []
  }
  return routes.map((route, i) => {
    const row = data?.[i]
    return {
      ...(route.battle
        ? { defeated: Number.isInteger(row?.defeated) ? clamp(row.defeated, 0, route.targets) : 0 }
        : {}),
      finished: row?.finished === true,
      gifts: Number.isInteger(row?.gifts) ? clamp(row.gifts, 0, 3) : 0,
      distance: Number.isInteger(row?.distance) ? clamp(row.distance, 0, 100) : 0,
    }
  })
}

function updateRecord(records, run, routes = trails) {
  if (run.practice) return
  const record = records[routes.indexOf(run.route)]
  const percent = Math.floor((100 * run.x) / run.route.length)
  record.distance = Math.max(record.distance, percent)
  if (run.phase === 'delivered') {
    record.finished = true
    if (run.fight) record.defeated = Math.max(record.defeated, run.fight.defeated)
    record.gifts = Math.max(record.gifts, run.gifts.length)
  }
}

function loadRecords(key = saveKey, routes = trails) {
  try {
    return readRecords(localStorage.getItem(key), routes)
  } catch {
    return readRecords(null, routes)
  }
}

function storeRecords(records, key = saveKey) {
  try {
    localStorage.setItem(key, JSON.stringify(records))
    return true
  } catch {
    return false
  }
}

function labelFor(record) {
  if (record.gifts === 3 && record.finished) return 'Gold stamp'
  if (record.finished) return 'Delivered · ' + record.gifts + '/3'
  if (record.distance) return 'Best · ' + record.distance + '%'
  return 'New route'
}

// Menus, input and clock
// The level file adds its own menu to the existing Snowball Siege title.

// The optional typed pack runs inside the regular controller. Keep its
// drawings, handlers and record slots independent of the built-in campaign.
export function mountExpress(player = {}) {
  const { myBattles: pack } = player
  const personalRoutes =
    pack?.routes?.length === 6 ? pack.routes.map((route) => ({ ...route, pack })) : []
  const personalKey = saveKey + '.my-battles'
  const officialRecords = loadRecords()
  const myRecords = loadRecords(personalKey, personalRoutes)
  let roster = trails
  let records = officialRecords
  function chooseRoster(custom) {
    roster = custom ? personalRoutes : trails
    records = custom ? myRecords : officialRecords
    current = custom ? 0 : 6
    book = custom ? 0 : 1
    select()
  }

  const home = document.getElementById('home')
  if (!home || document.getElementById('express-gallery')) return
  // A completed single-file project registers before this module. Preserve its
  // input handlers and private state so both editions remain playable.
  const personal = document.getElementById('express-open')
  if (personal) {
    personal.id = 'express-personal'
    personal.hidden = true
  }

  const open = document.createElement('button')
  open.id = 'express-open'
  open.className = 'badge'
  open.textContent = 'Northern Express'
  home.append(open)

  const panel = document.createElement('section')
  panel.id = 'express-gallery'
  panel.setAttribute('aria-label', 'Northern Express')
  panel.hidden = true
  panel.innerHTML = [
    '<div class="express-stage">',
    '<canvas width="960" height="540" aria-label="Snowy delivery route"></canvas>',
    '<button class="express-throw" aria-label="Hold to throw snowballs" hidden>Hold X · Throw</button>',
    '<button class="express-pause" aria-label="Pause">II</button>',
    '</div>',
    '<div class="express-shade">',
    '<div class="express-menu"></div>',
    '</div>',
  ].join('')
  document.body.append(panel)

  const style = document.createElement('style')
  style.textContent = `
    #express-open {
      position:absolute;
      right:2.9cqh;
      left:auto;
      top:12cqh;
      font-size:clamp(16px,3.2cqh,36px);
      text-transform:uppercase;
      padding:.36em .6em .44em;
      background:linear-gradient(#be3657 48%,#962743 49%);
      --hi:#ff9693;
    }
    #express-gallery {
      position:fixed;
      inset:0;
      z-index:25;
      background:#061330;
      display:grid;
      place-items:center;
      color:#fff;
      touch-action:none;
    }
    .express-stage {
      position:relative;
      width:min(100vw,177.77778dvh);
      aspect-ratio:16/9;
    }
    #express-gallery canvas {
      display:block;
      width:100%;
      height:100%;
      touch-action:none;
    }
    .express-pause {
      position:absolute;
      top:2%;
      right:2%;
      width:6%;
      height:9%;
      background:#254984;
      border:2px solid #6bacea;
      border-radius:7px;
      font-size:clamp(14px,4vmin,35px);
    }
    .express-shade {
      position:absolute;
      inset:0;
      background:#051235ad;
      display:grid;
      place-items:center;
      padding:3vmin;
      overflow:auto;
      touch-action:pan-y;
    }
    .express-menu {
      width:min(94vw,95vmin,795px);
      display:grid;
      gap:1.55vmin;
      background:#102855;
      border:3px solid #071333;
      box-shadow:inset 0 0 0 3px #4f79bf;
      border-radius:16px;
      text-align:center;
      padding:3.8vmin;
      font-size:clamp(18px,3.5vmin,32px);
    }
    .express-menu h2 {
      color:#ffdb6b;
      font-size:1.9em;
      margin:0;
      text-transform:uppercase;
      line-height:.97;
      text-shadow:0 3px #a14837;
    }
    .express-menu p {
      color:#c5e4ff;
      margin:0;
      font-size:.91em;
    }
    .express-menu button {
      color:#fff;
      background:#2454a4;
      padding:.37em .62em;
      box-shadow:inset 0 2px #75baff,inset 0 -4px #112c69;
      border:2px solid #051331;
      border-radius:8px;
      line-height:1;
    }
    .express-menu button:hover {
      filter:brightness(1.2);
    }
    .express-menu .express-primary {
      background:#d5384f;
      box-shadow:inset 0 2px #ff9a89,inset 0 -4px #821435;
    }
    .express-menu .express-row {
      display:flex;
      align-items:center;
      justify-content:space-between;
      text-align:left;
    }
    .express-row small {
      color:#ffde78;
      text-align:right;
    }
    @media (max-aspect-ratio:1/1) {
      #express-open {
        top:calc(3vmin + 101px);
        right:3vmin;
        font-size:clamp(16px,4.7vmin,28px);
      }
    }
    @media (max-height:510px) and (orientation:landscape) {
      #express-open { top:calc(3vmin + 50px) }
      .express-menu {
        width:min(88vw,148vmin);
        font-size:4.2vmin;
        padding:2.8vmin;
        gap:1.3vmin;
      }
    }
  `
  style.textContent += `
    .express-menu:has(.express-grid){width:min(94vw,120vmin,1010px);padding:3vmin}
    .express-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.8vmin}
    .express-grid .express-row{display:grid;position:relative;gap:.15em;padding:.25em .25em .42em;justify-content:stretch;overflow:hidden;background:#1a407f}
    .express-row img{width:100%;border-radius:4px;border:2px solid #0b1339}
    .express-row b{position:absolute;top:.57em;left:.57em;background:#071f4bcc;color:#ffdc6d;padding:.05em .28em .14em;border-radius:3px;font-weight:400;font-size:.78em}
    .express-row span,.express-row small{text-align:left;padding-left:.25em;font-size:1.04em;line-height:.97}
    .express-row small{font-size:.78em}
    .express-menu>img{width:min(100%,60vmin);margin:auto;border:2px solid #061939;border-radius:6px}
    .express-menu button:focus-visible{outline-offset:2px}
    .express-menu:has(.express-grid)>button{justify-self:center;font-size:.81em;background:transparent;box-shadow:none;border:none;text-decoration:underline;text-underline-offset:.12em}
    @media(max-aspect-ratio:1/1){
      .express-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
      .express-menu:has(.express-grid){font-size:min(4.8vw,27px)}
      .express-menu>img{width:100%}
    }
    @media(max-height:510px) and (orientation:landscape){
      .express-menu:has(.express-grid){width:160vmin}
      .express-row img{height:14vmin;object-fit:cover}
      .express-menu>img{height:19vmin;object-fit:cover}
    }
  `
  style.textContent += `
    #express-gallery .express-throw{
      position:absolute;bottom:1.8%;right:2%;height:9.7%;width:19%;
      background:#176697;color:white;box-shadow:inset 0 3px #66efff, inset 0 -4px #10376e;
      border:2px solid #050c2e;border-radius:8px;font:inherit;font-size:clamp(12px,min(2.7vw,4.8dvh),44px);
      line-height:1;padding:0;touch-action:none;white-space:nowrap
    }
    #express-gallery .express-throw.active{background:#41e2ce;color:#0e2852;box-shadow:inset 0 -3px #108d97}
    #express-gallery .express-menu:has(.express-grid){gap:1.25vmin;padding:2.4vmin 3vmin}
    #express-gallery .express-menu:has(.express-grid) h2{font-size:1.72em}
    .express-books{display:flex;gap:.4em;justify-content:stretch;margin:.16em 0}
    .express-books button{flex:1;font-size:.94em}
    .express-books button[aria-pressed="true"]{background:#b72c49;box-shadow:inset 0 2px #ff95a2,inset 0 -4px #770f32;color:#fff4b3}
    #express-gallery .express-menu .express-row:hover{box-shadow:inset 0 0 0 2px #ffe387}
    #express-gallery .express-menu .express-row:focus-visible{outline:3px solid #ffe87c}
    #express-gallery .express-menu .express-row small{font-size:.74em;min-height:1em}
    .express-row em{position:absolute;top:.55em;right:.55em;font-size:.76em;background:#aa223f;color:white;font-style:normal;padding:.08em .28em .14em;border-radius:3px}
    #express-gallery .express-menu .express-links{display:flex;flex-wrap:wrap;justify-content:center;gap:.15em .55em}
    #express-gallery .express-links button{font-size:.85em;background:transparent;box-shadow:none;border:none;text-decoration:underline;text-underline-offset:.13em}
    #express-gallery .express-menu p.express-keys{color:#ffda78}
    #express-gallery .express-menu{max-width:94vw}
    #express-gallery .express-shade{align-items:safe center}
    @media(max-height:510px) and (orientation:landscape) {
      #express-gallery .express-menu:has(.express-grid){gap:1vmin;font-size:4vmin;padding:1.8vmin}
      #express-gallery .express-row img{height:12vmin}
      #express-gallery .express-menu>img{height:18vmin}
      #express-gallery .express-grid{gap:1.25vmin}
    }
    @media(max-aspect-ratio:1/1) {
      #express-gallery .express-books button{font-size:.9em;padding:.55em .12em}
      #express-gallery .express-row span{font-size:.94em}
      #express-gallery .express-menu:has(.express-grid){padding:3vmin}
      #express-gallery .express-throw{height:18%;bottom:-3%;width:23%;right:1%;font-size:3.5vw}
    }
  `
  style.textContent += `
    #express-gallery .express-books button{font-size:.88em;padding:.47em .15em;min-width:0}
    #express-gallery .express-menu:has(.express-grid) .express-row small{line-height:1.04}
    @media(max-aspect-ratio:1/1) {
      #express-gallery .express-books button{font-size:.82em;text-wrap:balance;white-space:normal}
      #express-gallery .express-menu .express-row small{font-size:.72em}
    }
    @media(max-height:510px) and (orientation:landscape) {
      #express-gallery .express-menu:has(.express-keys){gap:1.1vmin;padding:2vmin}
      #express-gallery .express-menu:has(.express-keys)>img{height:15vmin}
    }
  `
  document.head.append(style)

  const canvas = panel.querySelector('canvas')
  const menu = panel.querySelector('.express-menu')
  const shade = panel.querySelector('.express-shade')
  const pause = panel.querySelector('.express-pause')
  const snow = panel.querySelector('.express-throw')
  const base = document.getElementById('game')
  const hats = {
    classic: 'Red cap',
    biscuit: 'Cookie hat',
    volt: 'Neon earmuffs',
    rime: 'Frost crown',
    ...Object.fromEntries(
      starRoutes.filter((r) => r.leader).map((r) => [r.leader.kind, r.leader.reward]),
    ),
  }
  function unlocked() {
    return [
      'classic',
      ...trails.flatMap((route, i) =>
        route.boss && officialRecords[i].finished ? [route.boss.kind] : [],
      ),
    ]
  }
  let outfit = 'classic'
  try {
    const preferred = localStorage.getItem(saveKey + '.hat')
    if (unlocked().includes(preferred)) outfit = preferred
  } catch {}
  function equip(hat) {
    outfit = hat
    previewCache.clear()
    try {
      localStorage.setItem(saveKey + '.hat', hat)
    } catch {}
  }
  const paint = createPainter(canvas, () => outfit)

  let run = null
  let current = 12
  let book = 2
  let throwKey = false,
    throwTouch = false
  let scene = 'closed'
  let actionPointer = null,
    throwPointer = null
  let held = false
  let pressed = false
  let last = 0
  let debt = 0
  let frame = 0
  let stored = true

  function throwInput() {
    snow.classList.toggle('active', throwKey || throwTouch)
  }
  function clearInput() {
    actionPointer = throwPointer = null
    throwKey = false
    throwTouch = false
    throwInput()
    held = false
    pressed = false
    last = 0
    debt = 0
  }

  function stopClock() {
    cancelAnimationFrame(frame)
    frame = 0
    clearInput()
  }

  function choices(title, subtitle) {
    stopClock()
    pause.hidden = true
    snow.hidden = true
    menu.replaceChildren()
    const heading = document.createElement('h2')
    heading.textContent = title
    const message = document.createElement('p')
    message.textContent = subtitle
    menu.append(heading, message)
    shade.hidden = false
    shade.scrollTop = 0
  }

  function button(label, action, kind = '') {
    const el = document.createElement('button')
    el.textContent = label
    el.className = kind
    el.addEventListener('click', action)
    menu.append(el)
    if (menu.querySelector('button') === el) el.focus({ preventScroll: true })
    return el
  }

  function close() {
    stopClock()
    panel.hidden = true
    base.inert = false
    scene = 'closed'
    open.focus({ preventScroll: true })
  }

  const previewCache = new Map()
  const themes = [
    'Snow village',
    'Candy forest',
    'Aurora fjord',
    'Inverted rooftops',
    'Peppermint mill',
    'Clock towers',
  ]
  function preview(route, i) {
    if (!previewCache.has(route)) {
      const sample = newRun(route)
      sample.x = route.sample ?? [145, 215, 710, 740, 1740, 2250][i]
      if (route.starfall) starSample(sample)
      else if (route.boss) {
        sample.x = route.boss.start
        sample.fight.boss = {
          ...route.boss,
          hpMax: route.boss.hp,
          x: sample.x + 480,
          y: 256,
          shielded: false,
          flash: 0,
        }
        sample.fight.dangers = [
          {
            kind:
              route.boss.kind === 'rime' ? 'ring' : route.boss.kind === 'volt' ? 'bolt' : 'cookie',
            x: sample.x + 260,
            y: 399,
            r: 25,
          },
        ]
      }
      sample.time = 1.65
      paint(sample)
      const thumb = document.createElement('canvas')
      thumb.width = 416
      thumb.height = 148
      thumb.getContext('2d').drawImage(canvas, 0, 103, 920, 332, 0, 0, 416, 148)
      previewCache.set(route, thumb.toDataURL())
    }
    const image = document.createElement('img')
    image.src = previewCache.get(route)
    image.alt = route.theme || themes[i]
    return image
  }
  function select() {
    scene = 'select'
    const delivered = records.filter((r) => r.finished).length
    const collected = records.reduce((sum, r) => sum + r.gifts, 0)
    const custom = roster === personalRoutes
    const total = roster.length
    const subtitle =
      delivered + ' / ' + total + ' routes · ' + collected + ' / ' + total * 3 + ' gifts'
    choices(custom ? 'My battles' : 'Northern Express', subtitle)
    const books = document.createElement('div')
    books.className = 'express-books'
    menu.append(books)
    const tabs = custom ? [] : ['01–06. Deliveries', '07–12. Snowball Battles', '13–18. Starfall']
    if (custom) books.hidden = true
    for (const [page, label] of tabs.entries()) {
      const tab = button(label, () => {
        book = page
        current = page * 6
        select()
        menu.querySelectorAll('.express-books button')[page].focus({ preventScroll: true })
      })
      tab.setAttribute('aria-pressed', String(book === page))
      books.append(tab)
    }
    const grid = document.createElement('div')
    grid.className = 'express-grid'
    menu.append(grid)
    for (const [i, route] of roster.entries()) {
      if (Math.floor(i / 6) !== book) continue
      const row = button('', () => brief(i), 'express-row')
      grid.append(row)
      const heading = document.createElement('span')
      heading.textContent = route.title
      const number = document.createElement('b')
      number.textContent = String(i + (custom ? 7 : 1)).padStart(2, '0')
      row.append(preview(route, i), number, heading)
      const medal = document.createElement('small')
      const record = records[i]
      medal.textContent = labelFor(record)
      if (route.battle && record.finished)
        medal.textContent += ' · ' + record.defeated + '/' + route.targets + ' KOs'
      else if (route.battle && !record.distance)
        medal.textContent = route.starfall
          ? route.label + (route.boss ? ' · ' + route.boss.name : '')
          : route.boss?.name || route.targets + ' enemies'
      row.append(medal)
      if (route.boss) {
        const tag = document.createElement('em')
        tag.textContent = 'BOSS'
        row.append(tag)
      }
    }
    const links = document.createElement('div')
    links.className = 'express-links'
    menu.append(links)
    if (personalRoutes.length) {
      links.append(button(custom ? 'All routes' : 'My battles', () => chooseRoster(!custom)))
    }
    const options = unlocked()
    if (options.length > 1) {
      const change = button(
        'Hat · ' + hats[outfit],
        () => {
          equip(options[(options.indexOf(outfit) + 1) % options.length])
          select()
          menu.querySelector('.hat-choice').focus({ preventScroll: true })
        },
        'hat-choice',
      )
      change.title = 'Switch your unlocked outfit'
      links.append(change)
    }
    if (personal) {
      links.append(
        button('Play my game.js', () => {
          close()
          personal.click()
        }),
      )
    }
    links.append(button('Back to Snowball Siege', close))
    grid.querySelectorAll('button')[current % 6].focus({ preventScroll: true })
    paint(newRun(roster[current]))
  }

  function brief(i) {
    current = i
    book = Math.floor(i / 6)
    scene = 'brief'
    const route = roster[i]
    choices(route.title, route.tip)
    paint(newRun(route))
    const line = document.createElement('p')
    line.className = 'express-keys'
    line.textContent = route.starfall
      ? 'Space or tap · ' + instructions[route.segments[0].mode]
      : route.battle
        ? 'Space or tap to jump · Hold X or Throw for snowballs'
        : 'Space or tap · P pauses · R retries'
    menu.querySelector('h2').after(preview(route, i))
    menu.append(line)
    button('Start delivery', () => start(newRun(route)), 'express-primary')
    button('Practice with checkpoints', () => start(newRun(route, true)))
    if (route.starfall && route.boss)
      button('Practice boss', () => start(startEncounter(newRun(route, true), remember)))
    button('Route list', select)
  }

  function start(next) {
    stopClock()
    run = next
    scene = 'playing'
    shade.hidden = true
    pause.hidden = false
    snow.hidden = !run.fight || run.route.starfall
    document.activeElement?.blur()
    paint(run)
    frame = requestAnimationFrame(tick)
  }

  function restartButton() {
    button(run.encounterOnly ? 'Restart boss' : 'Restart route', () => {
      const fresh = newRun(run.route, run.practice)
      start(run.encounterOnly ? startEncounter(fresh, remember) : fresh)
    })
  }

  function pauseRun() {
    if (scene !== 'playing') return
    scene = 'paused'
    choices(
      'Paused',
      run.route.title +
        ' · ' +
        controls[run.mode] +
        (run.fight && !run.route.starfall ? ' · Hold X to throw' : ''),
    )
    button('Resume', () => start(run), 'express-primary')
    restartButton()
    button('Route list', select)
  }

  function finish() {
    scene = 'result'
    const unlock =
      !run.route.pack &&
      !run.practice &&
      run.phase === 'delivered' &&
      run.route.boss &&
      !records[current].finished
    updateRecord(records, run, roster)
    if (unlock) equip(run.route.boss.kind)
    if (!run.practice) stored = storeRecords(records, run.route.pack ? personalKey : saveKey)
    const won = run.phase === 'delivered'
    play(won ? 'clear' : 'hurt')
    const percent = Math.floor((100 * run.x) / run.route.length)
    const prefix = run.practice ? 'Practice · ' : ''
    let message = prefix + percent + '% · ' + run.gifts.length + ' / 3 gifts'
    if (run.fight && !run.encounterOnly)
      message += ' · ' + run.fight.defeated + '/' + run.route.targets + ' enemies defeated'
    if (run.encounterOnly)
      message =
        'Boss practice · ' +
        (run.route.boss.hp - run.fight.boss.hp) +
        ' / ' +
        run.route.boss.hp +
        ' counters'
    if (run.route.starfall) message += ' · Best streak ' + run.fight.best
    if (won && run.route.boss && !run.route.starfall) message += ' · ' + run.route.boss.name
    if (!stored && !run.practice) message += ' · Record kept for this session'
    choices(won ? (run.route.boss ? 'Boss defeated!' : 'Mail delivered!') : run.reason, message)
    if (unlock) {
      const reward = document.createElement('p')
      reward.className = 'express-keys'
      reward.textContent = hats[outfit] + ' unlocked and equipped! Change it on the route list.'
      menu.append(reward)
    }
    const startSlot = Math.floor(current / 6) * 6
    const pageRecords = records.slice(startSlot, startSlot + 6)
    if (won && run.route.battle && !run.practice && pageRecords.every((r) => r.finished)) {
      const award = document.createElement('p')
      award.className = 'express-keys'
      award.textContent = pageRecords.every(
        (r, i) => r.gifts === 3 && r.defeated === roster[startSlot + i].targets,
      )
        ? (run.route.starfall ? 'Starfall master' : 'North Pole champion') +
          ' · All gifts and enemies cleared'
        : (run.route.starfall ? 'Starfall champion' : 'Battle champion') +
          ' · All six routes cleared'
      menu.append(award)
    }
    if (won && !run.encounterOnly && current < roster.length - 1) {
      button('Next route', () => brief(current + 1), 'express-primary')
    }
    if (!won && run.saved && !run.encounterOnly) {
      button('Retry from checkpoint', () => start(retry(run)), 'express-primary')
    }
    restartButton()
    button('Route list', select)
  }

  function tick(now) {
    if (scene !== 'playing') return
    if (last) debt += Math.min(0.1, (now - last) / 1000)
    last = now
    while (debt >= STEP && run.phase === 'riding') {
      const previousGifts = run.gifts.length
      const previousMode = run.mode
      const kills = run.fight?.defeated,
        hits = run.fight?.hits,
        shield = run.fight?.shield
      const hearts = run.fight?.hp
      const beat = run.fight?.nextBeat
      const note = run.fight?.noteIndex
      advance(run, pressed, held, throwKey || throwTouch)
      if (run.route.starfall) {
        if (hearts !== run.fight.hp) play('hurt')
        if (beat !== run.fight.nextBeat) play('metronome')
        if (note !== run.fight.noteIndex) play('carol' + run.fight.melody)
        else if (hits !== run.fight.hits) play(run.fight.boss?.hp === 0 ? 'bossDown' : 'pick')
      } else if (kills !== run.fight?.defeated)
        play(run.fight.boss?.hp === 0 ? 'bossDown' : 'defeat')
      else if (hits !== run.fight?.hits) play('puff')
      if (shield !== run.fight?.shield) play(run.fight.shield ? 'power' : 'hurt')
      if (run.gifts.length !== previousGifts) play('star')
      if (run.mode !== previousMode) play('power')
      pressed = false
      debt -= STEP
    }
    paint(run)
    if (run.phase !== 'riding') finish()
    else frame = requestAnimationFrame(tick)
  }

  function down() {
    if (scene !== 'playing') return
    if (!held) pressed = true
    held = true
  }

  function up() {
    held = false
  }

  open.addEventListener('click', (event) => {
    event.stopPropagation()
    base.inert = true
    panel.hidden = false
    select()
  })

  panel.addEventListener('click', (event) => event.stopPropagation())
  pause.addEventListener('click', pauseRun)
  snow.addEventListener('pointerdown', (event) => {
    if (scene !== 'playing' || !run.fight || event.button !== 0 || throwPointer !== null) return
    throwPointer = event.pointerId
    event.preventDefault()
    snow.setPointerCapture(event.pointerId)
    throwTouch = true
    throwInput()
  })
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    snow.addEventListener(type, (event) => {
      if (throwPointer !== event.pointerId) return
      throwPointer = null
      throwTouch = false
      throwInput()
    })
  }
  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || actionPointer !== null) return
    actionPointer = event.pointerId
    canvas.setPointerCapture(event.pointerId)
    down()
  })
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, (event) => {
      if (actionPointer !== event.pointerId) return
      actionPointer = null
      up()
    })
  }
  window.addEventListener('blur', pauseRun)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseRun()
  })

  const actionKeys = ['Space', 'ArrowUp', 'KeyW']
  window.addEventListener(
    'keydown',
    (event) => {
      if (scene === 'closed' || event.metaKey || event.altKey || event.ctrlKey) return
      event.stopPropagation()
      if (event.code === 'KeyM' && !event.repeat) {
        document.querySelector('[data-act="audio"]')?.click()
      }
      if (event.code === 'Escape') {
        event.preventDefault()
        if (event.repeat) return
        if (scene === 'playing') pauseRun()
        else if (scene === 'paused') start(run)
        else if (scene === 'select') close()
        else select()
        return
      }
      if (event.code === 'KeyP' && !event.repeat) {
        if (scene === 'playing') pauseRun()
        else if (scene === 'paused') start(run)
      }
      if (
        event.code === 'KeyR' &&
        !event.repeat &&
        ['playing', 'result', 'paused'].includes(scene)
      ) {
        start(
          run.phase === 'delivered' && !run.encounterOnly
            ? newRun(run.route, run.practice)
            : retry(run),
        )
      }
      if (scene === 'playing' && run.fight && !run.route.starfall && event.code === 'KeyX') {
        event.preventDefault()
        throwKey = true
        throwInput()
      }
      if (scene === 'playing' && actionKeys.includes(event.code)) {
        event.preventDefault()
        if (!event.repeat) down()
      }
    },
    true,
  )

  window.addEventListener(
    'keyup',
    (event) => {
      if (scene === 'closed') return
      event.stopPropagation()
      if (event.code === 'KeyX') {
        throwKey = false
        throwInput()
      }
      if (actionKeys.includes(event.code)) up()
    },
    true,
  )
}

export { trails, newRun, advance, retry, readRecords, updateRecord }
