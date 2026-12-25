// SNOWBALL SIEGE — CUSTOM LEVELS
// One file. No imports.
// Coordinates start at the top-left of a 960 x 540 arena.

// PART 1 — MOVEMENT AND OBSTACLE PATTERNS

const TAU = Math.PI * 2

function swing(low, high, seconds, time, offset = 0) {
  const phase = time / seconds + offset
  const amount = (1 - Math.cos(phase * TAU)) / 2
  return low + (high - low) * amount
}

function patrol(start, end, seconds, time, offset = 0) {
  const progress = swing(0, 1, seconds, time, offset)
  const x = start[0] + (end[0] - start[0]) * progress
  const y = start[1] + (end[1] - start[1]) * progress
  return [x, y, 16]
}

function wheel(x, y, distance, count, seconds, time) {
  const orbs = []
  for (let i = 0; i < count; i++) {
    const angle = (time / seconds + i / count) * TAU
    const orbX = x + Math.cos(angle) * distance
    const orbY = y + Math.sin(angle) * distance
    orbs.push([orbX, orbY, 14])
  }
  return orbs
}

function movingGate(x, time, offset = 0) {
  const opening = swing(145, 395, 5, time, offset)
  const orbs = []
  for (let y = 75; y <= 465; y += 36) {
    const distance = Math.abs(y - opening)
    if (distance < 73) continue
    orbs.push([x, y, 15])
  }
  return orbs
}

function snake(y, direction, time) {
  const orbs = []
  for (let i = 0; i < 6; i++) {
    const age = time - i * 0.17
    const progress = (((age / 5) % 1) + 1) % 1
    let x
    if (direction > 0) {
      x = 65 + progress * 830
    } else {
      x = 895 - progress * 830
    }
    const wave = Math.sin(age * 4) * 27
    const radius = 15 - i
    orbs.push([x, y + wave, radius])
  }
  return orbs
}

// PART 2 — THREE PLAYABLE LEVELS
// Each star is [x, y].
// Each portal is a pair of [x, y] positions.
// Each moving obstacle is [x, y, radius].

export const myCourse = {
  id: 'polar-circuit',
  name: 'Polar Circuit',
  chapter: 1,
  limit: 32,
  gold: 16,
  route: [
    [320, 410],
    [135, 310],
    [190, 115],
    [410, 100],
    [760, 115],
    [830, 285],
    [680, 425],
    [480, 410],
  ],
  pads: [
    [260, 380],
    [600, 105],
  ],
  portals: [
    [
      [115, 205],
      [350, 120],
    ],
    [
      [820, 195],
      [740, 370],
    ],
  ],
  hazards(time, collected) {
    const orbs = []
    orbs.push(patrol([235, 175], [235, 410], 3.6, time))
    orbs.push(patrol([610, 175], [815, 175], 3, time))
    if (collected >= 3) {
      orbs.push(...wheel(480, 270, 135, 2, 5, time))
    }
    if (collected >= 6) {
      orbs.push(patrol([560, 340], [780, 420], 2.8, time))
      orbs.push(patrol([560, 420], [780, 340], 2.8, time, 0.5))
    }
    return orbs
  },
}

const clocktower = {
  id: 'clocktower',
  name: 'Clocktower Crossing',
  chapter: 2,
  limit: 40,
  gold: 19,
  route: [
    [390, 410],
    [140, 390],
    [125, 115],
    [380, 110],
    [590, 115],
    [825, 115],
    [840, 410],
    [580, 430],
    [480, 360],
  ],
  pads: [
    [345, 390],
    [625, 150],
    [795, 380],
  ],
  portals: [
    [
      [105, 250],
      [375, 175],
    ],
  ],
  hazards(time, collected) {
    const leftGate = movingGate(265, time)
    const rightGate = movingGate(710, time, 0.5)
    const orbs = [...leftGate, ...rightGate]

    if (collected >= 3) {
      orbs.push(...wheel(480, 270, 112, 3, 7, time))
    }

    if (collected >= 6) {
      orbs.push(...wheel(480, 270, 175, 4, -9, time))
    }
    return orbs
  },
}

const serpent = {
  id: 'serpent',
  name: 'Serpent Sprint',
  chapter: 0,
  limit: 42,
  gold: 21,
  route: [
    [645, 415],
    [845, 340],
    [785, 105],
    [530, 120],
    [265, 100],
    [110, 260],
    [210, 425],
    [400, 350],
    [640, 265],
    [855, 425],
  ],
  pads: [
    [750, 395],
    [405, 115],
    [155, 355],
  ],
  portals: [
    [
      [355, 300],
      [600, 200],
    ],
    [
      [810, 185],
      [180, 180],
    ],
  ],
  hazards(time, collected) {
    const orbs = [...snake(165, 1, time), ...snake(380, -1, time + 1.25)]
    if (collected >= 2) {
      const y = swing(95, 445, 4.5, time)
      orbs.push([345, y, 17])
      orbs.push([615, 540 - y, 17])
    }
    if (collected >= 5) {
      orbs.push(...wheel(480, 270, 145, 3, 6, time))
    }
    if (collected >= 8) {
      const x = swing(680, 850, 2.5, time)
      orbs.push([x, 320, 19])
    }
    return orbs
  },
}

export const extraCourses = [clocktower, serpent]

// PART 3 — CHECK YOUR LEVELS BEFORE PLAYING
function checkPoint(point, label) {
  if (!Array.isArray(point) || point.length !== 2) {
    throw new Error(label + ' needs two coordinates')
  }
  const [x, y] = point
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    throw new Error(label + ' has an invalid number')
  }
  if (x < 46 || x > 914 || y < 57 || y > 487) {
    throw new Error(label + ' is outside the arena')
  }
  const distance = Math.hypot(x - 480, y - 270)
  if (distance <= 58) {
    throw new Error(label + ' is inside the center obstacle')
  }
}
function checkCourse(course) {
  console.log('Checking', course.name)
  if (course.route.length < 2) {
    throw new Error('Add at least two stars')
  }
  if (course.gold <= 0 || course.gold > course.limit) {
    throw new Error('Fix the gold medal time')
  }
  if (![0, 1, 2].includes(course.chapter)) {
    throw new Error('Choose chapter 0, 1 or 2')
  }
  course.route.forEach((point, index) => {
    checkPoint(point, 'Star ' + (index + 1))
  })
  for (const pad of course.pads) {
    checkPoint(pad, 'Boost pad')
  }
  for (const pair of course.portals) {
    if (pair.length !== 2) {
      throw new Error('Each portal needs two ends')
    }
    checkPoint(pair[0], 'Portal entrance')
    checkPoint(pair[1], 'Portal exit')
  }
  let peak = 0
  for (let stars = 0; stars < course.route.length; stars++) {
    for (let frame = 0; frame < course.limit * 60; frame += 6) {
      const time = frame / 60
      const orbs = course.hazards(time, stars)
      if (!Array.isArray(orbs)) {
        throw new Error('Your hazards function must return an array')
      }
      peak = Math.max(peak, orbs.length)
      for (const orb of orbs) {
        if (orb.length !== 3 || !orb.every(Number.isFinite)) {
          throw new Error('Broken orb at ' + time + ' seconds')
        }
        if (orb[2] <= 0 || orb[2] >= 200) {
          throw new Error('Invalid orb radius')
        }
      }
    }
  }
  console.log('Passed. Maximum orbs on screen', peak)
}
// This runs when you type node game.js in the terminal.
if (typeof window === 'undefined') {
  const ids = new Set()
  for (const course of [myCourse, ...extraCourses]) {
    if (ids.has(course.id)) {
      throw new Error('Duplicate level ID ' + course.id)
    }
    ids.add(course.id)
    checkCourse(course)
  }
  console.log('All three levels passed.')
}

// PART 4 — NORTHERN EXPRESS
// A side-scrolling delivery run. Distances are in pixels and time is in seconds.
// Each row of the route is built from small pieces, like a train timetable.

const STEP = 1 / 120
const FLOOR = 430
const ROOF = 110
const SIZE = 15
const RUNNER_X = 178
const START_Y = FLOOR - SIZE
const clamp = (n, low, high) => Math.max(low, Math.min(high, n))

const controls = {
  run: 'Tap to jump',
  glide: 'Hold to climb, release to dive',
  flip: 'Tap to switch gravity',
}

const colors = {
  run: '#ffd65a',
  glide: '#62ffe0',
  flip: '#ff9cd7',
}

const scenery = {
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

// PART 5 — SIX DELIVERY ROUTES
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
    region: 'foundry',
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
    region: 'summit',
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
]

// PART 6 — FIXED-STEP PHYSICS
// The simulation takes plain inputs, so Node can test it without a screen.

function newRun(route, practice = false) {
  return {
    route,
    practice,
    time: 0,
    x: 0,
    y: START_Y,
    vy: 0,
    speed: route.speed,
    mode: 'run',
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
  }
  toast(run, 'Checkpoint saved')
}

function retry(run) {
  const fresh = newRun(run.route, run.practice)
  if (run.practice && run.saved) {
    Object.assign(fresh, run.saved)
    fresh.gifts = run.saved.gifts.slice()
    fresh.saved = run.saved
  }
  return fresh
}

function enterGate(run, gate) {
  run.mode = gate.mode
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
    return obj.kind === 'crate' ? 'Clipped a crate' : 'Caught the ice'
  }
  return ''
}

function advance(run, pressed = false, held = false) {
  if (run.phase !== 'riding') return
  run.time += STEP
  run.x += run.speed * STEP
  run.noticeTime = Math.max(0, run.noticeTime - STEP)
  crossed(run)
  let reason = moveRunner(run, pressed, held)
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

// PART 7 — PIXEL SCENERY
// All the art is drawn locally. Route colors come from the region palette.

function createPainter(canvas) {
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

  function sky(run) {
    const palette = scenery[run.route.region]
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
    mountains(run.x * 0.09, 410, 224, 215, palette[3])
    mountains(run.x * 0.18, 451, 158, 155, palette[4])
    const drift = run.x * 0.36
    const first = Math.floor(drift / 83)
    for (let i = first - 1; i < first + 14; i++) {
      const x = i * 83 - drift
      if (i % 4 === 0) house(x, FLOOR, i % 8 === 0)
      else pine(x, FLOOR, 72 + Math.sin(i * 17) * 23, palette[4])
    }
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
      const shoulder = obj.kind === 'spire' ? h - 22 : 0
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
    if (final < 1000) {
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
    box(10, -6, 9, 9, ink)
    box(12, -4, 5, 5, red)
    for (let i = 0; i < 8; i++) {
      const y = Math.sin(run.time * 12 - i * 0.7) * 3 - 9
      box(-11 - i * 4, y, 5, 7, ink)
      box(-11 - i * 4, y + 1, 5, 4, red)
    }
    circle(1, -15, 15, ink)
    circle(3, -14, 11, '#ffc68d')
    box(5, -15, 4, 6, ink)
    box(10, -10, 4, 2, red)
    box(-14, -25, 29, 9, ink)
    box(-12, -29, 23, 11, ink)
    box(-10, -27, 19, 9, red)
    box(-12, -22, 25, 4, snow)
    circle(-9, -30, 5, snow)
    box(-12, -7, 24, 5, red)
    if (run.mode === 'flip') shine(-16, -18, 6, colors.flip)
    g.restore()
  }

  function status(run) {
    const ratio = clamp(run.x / run.route.length, 0, 1)
    const col = colors[run.mode]
    box(0, 0, 960, 81, ink)
    text(run.route.title, 24, 28, 29, snow, 'left')
    text(run.practice ? 'PRACTICE' : 'EXPRESS', 24, 57, 21, gold, 'left')
    box(291, 29, 334, 14, '#324e80')
    box(291, 29, 334 * ratio, 14, col)
    text(Math.floor(ratio * 100) + '%', 458, 60, 21)
    text(run.gifts.length + ' / 3 gifts', 753, 38, 28, gold)
    box(0, 470, 960, 70, ink)
    text(run.mode.toUpperCase(), 24, 503, 30, col, 'left')
    text(controls[run.mode], 480, 503, 28)
    text('R. Retry', 934, 503, 23, blue, 'right')
    if (run.noticeTime > 0) text(run.notice, 480, 166, 29, col)
  }

  return function paint(run) {
    const scroll = run.x - RUNNER_X
    sky(run)
    ground(run, scroll)
    objects(run, scroll)
    for (const p of run.particles) box(p.x - scroll, p.y, 5, 5, p.color)
    player(run)
    status(run)
  }
}

// PART 8 — PERSONAL RECORDS
// Practice can resume at a flag. Only full routes earn delivery stamps.

const saveKey = 'siege.northern-express.v1'

function readRecords(raw) {
  let data
  try {
    data = JSON.parse(raw)
  } catch {
    data = []
  }
  return trails.map((route, i) => {
    const row = data?.[i]
    return {
      finished: row?.finished === true,
      gifts: Number.isInteger(row?.gifts) ? clamp(row.gifts, 0, 3) : 0,
      distance: Number.isInteger(row?.distance) ? clamp(row.distance, 0, 100) : 0,
    }
  })
}

function updateRecord(records, run) {
  if (run.practice) return
  const record = records[trails.indexOf(run.route)]
  const percent = Math.floor((100 * run.x) / run.route.length)
  record.distance = Math.max(record.distance, percent)
  if (run.phase === 'delivered') {
    record.finished = true
    record.gifts = Math.max(record.gifts, run.gifts.length)
  }
}

function loadRecords() {
  try {
    return readRecords(localStorage.getItem(saveKey))
  } catch {
    return readRecords(null)
  }
}

function storeRecords(records) {
  try {
    localStorage.setItem(saveKey, JSON.stringify(records))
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

// PART 9 — MENUS, INPUT AND CLOCK
// The level file adds its own menu to the existing Snowball Siege title.

function mountExpress() {
  const home = document.getElementById('home')
  if (!home || document.getElementById('express-open')) return

  const open = document.createElement('button')
  open.id = 'express-open'
  open.className = 'badge'
  open.textContent = 'Northern Express'
  home.append(open)

  const panel = document.createElement('section')
  panel.id = 'express'
  panel.setAttribute('aria-label', 'Northern Express')
  panel.hidden = true
  panel.innerHTML = [
    '<div class="express-stage">',
    '<canvas width="960" height="540" aria-label="Snowy delivery route"></canvas>',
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
    #express {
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
    #express canvas {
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
  document.head.append(style)

  const canvas = panel.querySelector('canvas')
  const menu = panel.querySelector('.express-menu')
  const shade = panel.querySelector('.express-shade')
  const pause = panel.querySelector('.express-pause')
  const base = document.getElementById('game')
  const paint = createPainter(canvas)
  const records = loadRecords()

  let run = null
  let current = 0
  let scene = 'closed'
  let held = false
  let pressed = false
  let last = 0
  let debt = 0
  let frame = 0
  let stored = true

  function clearInput() {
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

  function select() {
    scene = 'select'
    const delivered = records.filter((r) => r.finished).length
    const collected = records.reduce((sum, r) => sum + r.gifts, 0)
    const total = trails.length
    const subtitle =
      delivered + ' / ' + total + ' routes · ' + collected + ' / ' + total * 3 + ' gifts'
    choices('Northern Express', subtitle)
    for (const [i, route] of trails.entries()) {
      const name = '0' + (i + 1) + '  ' + route.title
      const row = button(name, () => brief(i), 'express-row')
      const medal = document.createElement('small')
      medal.textContent = labelFor(records[i])
      row.append(medal)
    }
    button('Back to Snowball Siege', close)
    paint(newRun(trails[current]))
  }

  function brief(i) {
    current = i
    scene = 'brief'
    const route = trails[i]
    choices(route.title, route.tip)
    paint(newRun(route))
    const line = document.createElement('p')
    line.textContent = 'Space or tap · P pauses · R retries'
    menu.append(line)
    button('Start delivery', () => start(newRun(route)), 'express-primary')
    button('Practice with checkpoints', () => start(newRun(route, true)))
    button('Route list', select)
  }

  function start(next) {
    stopClock()
    run = next
    scene = 'playing'
    shade.hidden = true
    pause.hidden = false
    document.activeElement?.blur()
    paint(run)
    frame = requestAnimationFrame(tick)
  }

  function pauseRun() {
    if (scene !== 'playing') return
    scene = 'paused'
    choices('Paused', run.route.title + ' · ' + controls[run.mode])
    button('Resume', () => start(run), 'express-primary')
    button('Restart route', () => start(newRun(run.route, run.practice)))
    button('Route list', select)
  }

  function finish() {
    scene = 'result'
    updateRecord(records, run)
    if (!run.practice) stored = storeRecords(records)
    const won = run.phase === 'delivered'
    const percent = Math.floor((100 * run.x) / run.route.length)
    const prefix = run.practice ? 'Practice · ' : ''
    let message = prefix + percent + '% · ' + run.gifts.length + ' / 3 gifts'
    if (!stored) message += ' · Record kept for this session'
    choices(won ? 'Mail delivered!' : run.reason, message)
    if (won && current < trails.length - 1) {
      button('Next route', () => brief(current + 1), 'express-primary')
    }
    if (!won && run.saved) {
      button('Retry from checkpoint', () => start(retry(run)), 'express-primary')
    }
    button('Restart route', () => start(newRun(run.route, run.practice)))
    button('Route list', select)
  }

  function tick(now) {
    if (scene !== 'playing') return
    if (last) debt += Math.min(0.1, (now - last) / 1000)
    last = now
    while (debt >= STEP && run.phase === 'riding') {
      advance(run, pressed, held)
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
  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !event.isPrimary) return
    canvas.setPointerCapture(event.pointerId)
    down()
  })
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)
  canvas.addEventListener('lostpointercapture', up)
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
        start(run.phase === 'delivered' ? newRun(run.route, run.practice) : retry(run))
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
      if (actionKeys.includes(event.code)) up()
    },
    true,
  )
}

// PART 10 — ROUTE CHECKS
// Run these locally with node game.js. No browser or imports are required.

function verifyRoute(route) {
  function requireRule(condition, detail) {
    if (!condition) throw new Error(route.title + ' — ' + detail)
  }

  requireRule(Object.hasOwn(scenery, route.region), 'unknown region')
  requireRule(route.speed > 0 && route.speed < 500, 'invalid starting speed')
  requireRule(route.length > 500, 'route is too short')
  const gifts = route.objects.filter((obj) => obj.kind === 'gift')
  requireRule(gifts.length === 3, 'expected three parcels')
  requireRule(new Set(gifts.map((obj) => obj.x)).size === 3, 'duplicate parcel')

  let lastX = 0
  let flags = 0
  const kinds = [
    'ice',
    'crate',
    'gap',
    'gate',
    'spring',
    'fox',
    'owl',
    'hare',
    'gift',
    'flag',
    'spire',
  ]
  for (const obj of route.objects) {
    requireRule(kinds.includes(obj.kind), 'unknown object ' + obj.kind)
    requireRule(Number.isFinite(obj.x) && obj.x >= lastX, 'out of order at ' + obj.x)
    requireRule(obj.x < route.length, 'object past the finish')
    if (obj.kind === 'gate') {
      requireRule(Object.hasOwn(controls, obj.mode), 'invalid control mode')
      requireRule(obj.speed > 0 && obj.speed < 500, 'invalid gate speed')
    }
    if (obj.kind === 'gift') {
      requireRule(obj.y >= ROOF && obj.y <= FLOOR, 'unreachable gift height')
    }
    if (obj.kind === 'gap') {
      requireRule(obj.width > 0 && obj.x + obj.width < route.length, 'invalid ravine')
    }
    if (obj.kind === 'spire') {
      requireRule(obj.height >= 0 && obj.height < FLOOR - ROOF, 'invalid spire')
    }
    if (obj.kind === 'flag') flags++
    lastX = obj.x
  }
  requireRule(flags === 2, 'expected two practice flags')
}

if (typeof window === 'undefined') {
  for (const trail of trails) verifyRoute(trail)
  console.log('Six Northern Express routes passed the layout checks.')
} else {
  mountExpress()
}
// PART 11 — SNOWBALL BATTLES
// Add this section after Part 10 in game.js. It also runs on its own with Node.
// All distances are in pixels. All timers are measured in seconds.
// Route definitions stay unchanged when a player starts a new attempt.
const imp = (x, phase = 0) => ({ kind: 'imp', x, phase, hits: 1, size: 19 })
const guard = (x, ceiling = false) => ({ kind: 'guard', x, ceiling, hits: 2, size: 24 })
const bat = (x, y, phase = 0) => ({ kind: 'bat', x, y, phase, hits: 2, size: 18 })
const globe = (x, y = 395) => ({ kind: 'globe', x, y })
const mint = (x, y = 400, travel = 0) => ({ kind: 'mint', x, y, travel })
const draft = (x) => ({ kind: 'draft', x })

export const battleColors = {
  depot: ['#172342', '#245983', '#ffd78b', '#284a6a', '#153651'],
  cocoa: ['#1d1038', '#99415a', '#ffad60', '#6b294f', '#431c40'],
  bay: ['#061942', '#277f95', '#98fce8', '#266486', '#154164'],
  circuit: ['#140e38', '#574599', '#ff93d2', '#49386e', '#281942'],
  bells: ['#341532', '#b44235', '#ffc848', '#8f393b', '#56243c'],
  palace: ['#0c1246', '#2a4e9f', '#d6acff', '#303e82', '#1a215e'],
}

// PART 12 — SIX COMBAT ROUTES
// Place objects in increasing x order, including gifts and checkpoints.
export function battleRoutes({ ice, block, gap, gate, checkpoint, parcel, pass, spring }) {
  return [
    {
      title: 'Tinsel Depot',
      region: 'depot',
      theme: 'Toy train yard',
      sample: 120,
      tip: 'Hold X to throw snowballs at the toys. Jump the wheels. Blue globes block one hit, but pits still count.',
      speed: 222,
      length: 5750,
      objects: [
        imp(520),
        guard(815),
        mint(1180),
        parcel(1180, 298),
        globe(1430),
        imp(1660, 2),
        checkpoint(1810),
        block(2100),
        bat(2360, 235),
        imp(2550),
        gap(2780, 95),
        parcel(2830, 298),
        guard(3100),
        guard(3290),
        checkpoint(3510),
        mint(3780, 384, 12),
        imp(4050, 1),
        spring(4290),
        gap(4320, 164),
        parcel(4400, 225),
        bat(4620, 259),
        mint(4900),
        guard(5140),
        imp(5370, 3),
      ],
    },
    {
      title: 'Cookie Caverns',
      region: 'cocoa',
      theme: 'Gingerbread grotto',
      sample: 560,
      tip: 'Jump at each pit’s edge, then tap again near the top. Jump over the Baron’s rolling cookies.',
      speed: 236,
      length: 6490,
      boss: { kind: 'biscuit', name: 'Baron Biscuit', start: 5970, hp: 14, period: 2.48 },
      objects: [
        imp(450),
        gate(715, 'boots', 242),
        gap(1090, 246),
        parcel(1220, 210),
        bat(1505, 264),
        guard(1720),
        checkpoint(1940),
        globe(2090),
        mint(2370),
        imp(2600, 4),
        gap(2900, 268),
        parcel(3035, 192),
        guard(3380),
        bat(3650, 200, 1),
        mint(3940, 384, 16),
        imp(4230),
        gap(4500, 260),
        parcel(4620, 198),
        guard(4990),
        gate(5220, 'run', 235),
        globe(5390),
        checkpoint(5570),
      ],
    },
    {
      title: 'Bauble Bay',
      region: 'bay',
      theme: 'Harbor gondolas',
      sample: 1060,
      tip: 'Ride the mint updrafts. Hold to climb and release to dive past the baubles. Keep throwing at the bats.',
      speed: 245,
      length: 7250,
      objects: [
        guard(415),
        gate(710, 'glide', 232),
        bat(1030, 285),
        ...pass(1290, 300, 195),
        draft(1480),
        ...pass(1770, 209, 176),
        parcel(1770, 210),
        mint(2050, 385, 20),
        checkpoint(2270),
        globe(2470, 270),
        bat(2650, 201, 1),
        ...pass(2870, 312, 170),
        bat(3080, 342),
        draft(3210),
        ...pass(3500, 208, 165),
        parcel(3500, 210),
        mint(3800, 151, 10),
        ...pass(4100, 304, 156),
        bat(4350, 220),
        checkpoint(4560),
        gate(4760, 'glide', 266),
        ...pass(5080, 287, 155),
        draft(5340),
        ...pass(5660, 215, 160),
        parcel(5660, 210),
        bat(5930, 210, 5),
        ...pass(6180, 304, 164),
        gate(6460, 'run', 244),
        imp(6670),
        mint(6900),
      ],
    },
    {
      title: 'Neon Noel',
      region: 'circuit',
      theme: 'Electric rooftops',
      sample: 745,
      tip: 'Flip to the opposite rail from each wheel. When Queen Volt lights a rail pink, switch away from it.',
      speed: 250,
      length: 7320,
      boss: { kind: 'volt', name: 'Queen Volt', start: 6790, hp: 17, period: 2.32 },
      objects: [
        imp(415),
        gate(725, 'flip', 254),
        mint(1130),
        parcel(1220, 141),
        guard(1410, true),
        block(1750, true),
        guard(1940),
        checkpoint(2180),
        mint(2440, 403, 8),
        globe(2660, 136),
        guard(2820, true),
        mint(3110, 140),
        parcel(3270, 400),
        bat(3510, 265),
        block(3820),
        mint(4210, 138),
        guard(4450),
        mint(4760),
        parcel(4880, 139),
        mint(5210, 140, 8),
        guard(5450),
        bat(5700, 314),
        globe(5900),
        checkpoint(6110),
        gate(6330, 'flip', 244),
      ],
    },
    {
      title: 'Belfry Blaze',
      region: 'bells',
      theme: 'Bell casting furnace',
      sample: 420,
      tip: 'Switch between double jumps and gliding. The spinning mints rise and fall. Save a shield for the last sprint.',
      speed: 269,
      length: 8150,
      objects: [
        guard(435),
        gate(695, 'boots', 266),
        imp(881),
        gap(1150, 294),
        parcel(1300, 194),
        mint(1810, 376, 22),
        bat(2070, 236),
        checkpoint(2240),
        globe(2350),
        gate(2580, 'glide', 260),
        mint(2810, 149, 12),
        ...pass(3100, 299, 158),
        bat(3300, 280),
        draft(3510),
        ...pass(3790, 210, 156),
        parcel(3790, 210),
        mint(4030, 376, 15),
        ...pass(4340, 290, 150),
        bat(4580, 210),
        gate(4810, 'boots', 281),
        guard(5030),
        checkpoint(5260),
        gap(5590, 310),
        parcel(5740, 194),
        imp(6130),
        globe(6280),
        gate(6500, 'run', 304),
        mint(6820, 380, 16),
        guard(7010),
        ice(7290),
        ice(7330),
        bat(7510, 286),
        mint(7740),
      ],
    },
    {
      title: 'Crown of Frost',
      region: 'palace',
      theme: 'The crystal keep',
      sample: 7430,
      tip: 'Break through the palace and defeat King Rime. Jump his low ice rings and stay down for high ones. His shield drops after each volley.',
      speed: 269,
      length: 8460,
      boss: { kind: 'rime', name: 'King Rime', start: 7810, hp: 22, period: 2.36 },
      objects: [
        guard(500),
        imp(690),
        mint(950),
        parcel(950, 295),
        gate(1310, 'boots', 276),
        gap(1650, 294),
        bat(2110, 237),
        globe(2260),
        checkpoint(2450),
        gate(2660, 'flip', 271),
        mint(3020),
        guard(3270, true),
        block(3550, true),
        parcel(3660, 408),
        guard(3850),
        ice(4100),
        mint(4510, 145, 10),
        gate(4790, 'glide', 253),
        ...pass(5120, 282, 166),
        bat(5390, 225),
        draft(5550),
        ...pass(5860, 212, 158),
        parcel(5860, 210),
        ...pass(6180, 317, 148),
        gate(6440, 'run', 264),
        guard(6620),
        mint(6940),
        globe(7220),
        checkpoint(7380),
      ],
    },
  ].map((route) => ({
    ...route,
    battle: true,
    targets: route.objects.filter((o) => o.hits).length + (route.boss ? 1 : 0),
  }))
}

// PART 13 — COMBAT STATE AND MOVEMENT
// Copy the enemies so their health resets with each attempt.
export function freshBattle(route) {
  return {
    foes: route.objects
      .filter((o) => o.hits)
      .map((o) => ({ ...o, hp: o.hits, flash: 0, fired: false })),
    defeated: 0,
    cooldown: 0,
    shield: false,
    safe: 0,
    airJump: true,
    balls: [],
    dangers: [],
    pickup: [],
    boss: null,
    burst: 0,
    hits: 0,
  }
}

export function foePoint(foe, t) {
  if (foe.kind === 'guard') return [foe.x + Math.sin(t * 3) * 19, foe.ceiling ? 137 : 403]
  if (foe.kind === 'imp') return [foe.x, 410 - 65 * Math.max(0, Math.sin(t * 4 + foe.phase))]
  if (foe.kind === 'bat') return [foe.x, foe.y + Math.sin(t * 3 + foe.phase) * 48]
  return [foe.x, foe.y]
}

export function mintY(obj, t) {
  return obj.y + obj.travel * Math.sin(t * 3.6 + obj.x)
}

// PART 14 — BOSS PHASES AND ATTACKS
// The courier stops scrolling until the boss has been defeated.
function enterBoss(run) {
  const b = run.route.boss
  run.fight.boss = {
    ...b,
    hpMax: b.hp,
    x: run.x + 516,
    y: 263,
    size: 54,
    elapsed: 0,
    index: 0,
    countdown: 1.55,
    shielded: true,
    flash: 0,
    lane: 0,
  }
  run.fight.dangers = []
  run.fight.balls = []
  run.speed = 0
}

function bossStep(run, dt) {
  const f = run.fight
  const b = f.boss
  if (!b || !b.hp) return
  b.elapsed += dt
  b.flash = Math.max(0, b.flash - dt)
  b.x = run.x + 520 + Math.sin(b.elapsed * 2.6) * 24
  b.y = 244 + Math.sin(b.elapsed * 2.3) * 42
  b.countdown -= dt
  b.shielded = b.countdown < 0.84
  if (b.countdown > 0) return
  const low = b.lane === 0
  const fast = b.hp <= b.hpMax / 2
  const speed = fast ? 462 : 402
  const x = run.x + 486
  const add = (kind, x, y, r) => f.dangers.push({ kind, x, y, vx: -speed, vy: 0, r })
  if (b.kind === 'volt') {
    add('bolt', x, low ? 382 : 158, 42)
    if (fast) add('bolt', x + 95, low ? 382 : 158, 42)
  } else if (b.kind === 'biscuit') {
    add('cookie', x, 404, 26)
    if (fast) add('cookie', x + 94, 404, 26)
  } else {
    add('ring', x, low ? 403 : 303, 25)
    if (fast) add('ring', x + 86, low ? 403 : 303, 25)
  }
  b.index++
  b.lane = b.kind === 'volt' ? b.index % 2 : b.kind === 'rime' ? [0, 1, 0, 0, 1][b.index % 5] : 0
  b.countdown = b.period - (fast ? 0.24 : 0)
  b.shielded = false
}

function incoming(run, foe, dt) {
  const f = run.fight
  foe.flash = Math.max(0, foe.flash - dt)
  if (foe.kind !== 'bat' || foe.fired || !foe.hp) return
  const [x, y] = foePoint(foe, run.time)
  if (x - run.x > 285 || x < run.x) return
  foe.fired = true
  const duration = (x - run.x) / (run.speed + 125)
  f.dangers.push({ kind: 'berry', x, y, vx: -125, vy: (run.y - y) / duration, r: 11 })
}

// PART 15 — THROWING, SHIELDS AND DAMAGE
// Snowballs track a single toy. Retargeting happens only between throws.
function throwSnow(run, dt, throwing) {
  const f = run.fight
  f.cooldown = Math.max(0, f.cooldown - dt)
  const boss = f.boss
  if (throwing && !f.cooldown) {
    const target = f.foes.find((o) => o.hp && o.x >= run.x - 12 && o.x <= run.x + 515)
    const id = target ? f.foes.indexOf(target) : boss?.hp ? -1 : null
    if (id !== null) {
      f.balls.push({ x: run.x + 20, y: run.y - 6, id })
      f.cooldown = 0.237
    }
  }
  f.balls = f.balls.filter((ball) => {
    const enemy = ball.id < 0 ? boss : f.foes[ball.id]
    if (!enemy?.hp) return false
    const [x, y] = foePoint(enemy, run.time)
    const dist = Math.hypot(x - ball.x, y - ball.y)
    const travel = (run.speed + 800) * dt
    if (dist > travel + enemy.size) {
      ball.x += ((x - ball.x) * travel) / dist
      ball.y += ((y - ball.y) * travel) / dist
      return true
    }
    if (enemy.shielded) return false
    enemy.hp--
    f.hits++
    enemy.flash = 0.12
    if (!enemy.hp) {
      f.defeated++
      f.burst = 0.28
      if (enemy === boss) {
        run.speed = run.route.speed
        f.dangers = []
      }
    }
    return false
  })
}

export function absorb(run, why, spark, toast) {
  const f = run.fight
  if (f.safe > 0) return ''
  if (!f.shield) return why
  f.shield = false
  f.safe = 1.15
  spark(run, run.x, run.y, '#70faff', 20)
  toast(run, 'Shield broken')
  return ''
}

export function battleStep(run, dt, throwing, spark, toast) {
  const f = run.fight
  f.safe = Math.max(0, f.safe - dt)
  f.burst = Math.max(0, f.burst - dt)
  const spec = run.route.boss
  if (spec && !f.boss && run.x >= spec.start) {
    enterBoss(run)
    toast(run, spec.name)
  }
  bossStep(run, dt)
  for (const o of f.foes) incoming(run, o, dt)
  const previous = f.defeated
  throwSnow(run, dt, throwing)
  if (previous !== f.defeated) {
    const dead = f.foes.filter((o) => !o.hp && !o.scored)
    for (const o of dead) {
      o.scored = true
      spark(run, ...foePoint(o, run.time), '#ffe774', 16)
    }
    if (f.boss?.hp === 0) {
      spark(run, f.boss.x, f.boss.y, '#ffdc67', 52)
      toast(run, spec.name + ' defeated!')
    }
  }
  for (const obj of run.route.objects) {
    if (Math.abs(run.x - obj.x) > 60) continue
    if (
      obj.kind === 'globe' &&
      !f.pickup.includes(obj.x) &&
      Math.hypot(run.x - obj.x, run.y - obj.y) < 44
    ) {
      f.pickup.push(obj.x)
      f.shield = true
      spark(run, obj.x, obj.y, '#72ffff')
      toast(run, 'Snow globe shield')
    }
    if (obj.kind === 'mint' && Math.hypot(run.x - obj.x, run.y - mintY(obj, run.time)) < 35) {
      const why = absorb(run, 'Clipped a peppermint wheel', spark, toast)
      if (why) return why
    }
  }
  for (const o of f.foes) {
    if (!o.hp || Math.abs(run.x - o.x) > 70) continue
    const [x, y] = foePoint(o, run.time)
    if (Math.hypot(run.x - x, run.y - y) < o.size + 11) {
      const why = absorb(
        run,
        { guard: 'Stopped by a toy guard', imp: 'Snow imp ambush', bat: 'Caught by a bauble bat' }[
        o.kind
        ],
        spark,
        toast,
      )
      if (why) return why
    }
  }
  for (const d of f.dangers) {
    d.x += d.vx * dt
    d.y += d.vy * dt
    if (Math.hypot(d.x - run.x, d.y - run.y) < d.r + 11) {
      d.spent = true
      const why = absorb(
        run,
        d.kind === 'berry' ? 'Hit by a holly berry' : spec.name + ' stopped the delivery',
        spark,
        toast,
      )
      if (why) return why
    }
  }
  f.dangers = f.dangers.filter((d) => !d.spent && d.x > run.x - 220 && d.y > 50 && d.y < 490)
  return ''
}

// PART 16 — PIXEL ART AND SCENERY
// The host provides a canvas and a handful of drawing helpers.
// Save and restore the transform around every translated sprite.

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

  // PART 17 — TOYS AND CREATURES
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
  // PART 18 — THE THREE BOSS SPRITES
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
  // PART 19 — THE PLAYFIELD AND UNLOCKABLE HATS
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
      polygon([[-18, -19], [-22, -34], [-8, -30], [0, -44], [9, -30], [22, -34], [18, -19]], night)
      polygon([[-15, -23], [-18, -30], [-8, -26], [0, -40], [7, -26], [18, -30], [12, -23]], '#dc67dc')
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

// PART 20 — BUILD THE PACK AND CHECK IT BEFORE PLAYING
// These constructors also let this section run as an independent Node file.
const battleKit = {
  ice(x, ceiling = false) {
    return { kind: 'ice', x, ceiling, width: 34, height: 42 }
  },
  block(x, ceiling = false) {
    return { kind: 'crate', x, ceiling, width: 48, height: 54 }
  },
  gap(x, width) {
    return { kind: 'gap', x, width }
  },
  gate(x, mode, speed) {
    return { kind: 'gate', x, mode, speed }
  },
  checkpoint(x) {
    return { kind: 'flag', x }
  },
  parcel(x, y) {
    return { kind: 'gift', x, y }
  },
  spring(x) {
    return { kind: 'spring', x }
  },
  pass(x, center, opening = 156) {
    const upperEdge = center - opening / 2
    const lowerEdge = center + opening / 2
    return [
      {
        kind: 'spire',
        x,
        ceiling: true,
        width: 42,
        height: upperEdge - 110,
      },
      {
        kind: 'spire',
        x,
        ceiling: false,
        width: 42,
        height: 430 - lowerEdge,
      },
    ]
  },
}

export const myBattles = {
  routes: battleRoutes(battleKit),
  colors: battleColors,
  freshBattle,
  battleStep,
  absorb,
  createBattleArt,
}

function checkBattleRoute(route) {
  function requireValue(ok, message) {
    if (!ok) throw new Error(route.title + ' — ' + message)
  }

  const palette = battleColors[route.region]
  requireValue(Array.isArray(palette), 'Missing region colors')
  requireValue(palette.length === 5, 'Each region needs five colors')
  for (const color of palette) {
    requireValue(/^#[0-9a-f]{6}$/i.test(color), 'Invalid color ' + color)
  }
  requireValue(Number.isFinite(route.speed) && route.speed > 0, 'Invalid speed')
  requireValue(Number.isFinite(route.length) && route.length > 0, 'Invalid length')

  const gifts = new Set()
  const flags = new Set()
  const modes = new Set(['run', 'boots', 'glide', 'flip'])
  const kinds = new Set([
    'ice',
    'crate',
    'gap',
    'gate',
    'flag',
    'gift',
    'spring',
    'spire',
    'globe',
    'mint',
    'draft',
    'guard',
    'imp',
    'bat',
  ])
  let last = 0
  let enemies = 0
  let speed = route.speed
  let seconds = 0

  for (const obj of route.objects) {
    const label = obj.kind + ' at ' + obj.x
    requireValue(kinds.has(obj.kind), 'Unknown object ' + label)
    requireValue(Number.isFinite(obj.x), 'Invalid position for ' + label)
    requireValue(obj.x >= last, 'Move ' + label + ' earlier in the list')
    requireValue(obj.x < route.length, label + ' is beyond the finish')

    seconds += (obj.x - last) / speed
    last = obj.x

    if (obj.kind === 'gate') {
      requireValue(modes.has(obj.mode), 'Unknown movement mode at ' + label)
      requireValue(obj.speed > 0 && obj.speed < 500, 'Bad speed at ' + label)
      speed = obj.speed
    }

    if (obj.kind === 'gift' || obj.kind === 'globe') {
      requireValue(obj.y >= 110 && obj.y <= 430, 'Check the height of ' + label)
    }

    if (obj.kind === 'gift') {
      requireValue(!gifts.has(obj.x), 'Two presents share ' + obj.x)
      gifts.add(obj.x)
    }

    if (obj.kind === 'flag') {
      requireValue(!flags.has(obj.x), 'Two flags share ' + obj.x)
      flags.add(obj.x)
    }

    if (obj.kind === 'gap') {
      requireValue(obj.width > 0, 'Invalid width for ' + label)
      requireValue(obj.x + obj.width < route.length, 'Gap covers finish line')
    }

    if (obj.kind === 'spire') {
      requireValue(obj.height >= 0 && obj.height < 320, 'Bad height for ' + label)
    }

    if (obj.kind === 'mint') {
      const top = obj.y - Math.abs(obj.travel)
      const bottom = obj.y + Math.abs(obj.travel)
      requireValue(top >= 110 && bottom <= 430, 'Wheel leaves the arena')
    }

    if (['guard', 'bat', 'imp'].includes(obj.kind)) {
      requireValue(Number.isInteger(obj.hits) && obj.hits > 0, 'Invalid health for ' + label)
      requireValue(obj.size > 0, 'Missing collision size for ' + label)
      for (let frame = 0; frame < 180; frame++) {
        const [x, y] = foePoint(obj, frame / 60)
        requireValue(Number.isFinite(x) && Number.isFinite(y), 'Bad movement for ' + label)
        requireValue(y >= 110 && y <= 430, 'Enemy leaves the arena at ' + label)
      }
      enemies++
    }
  }

  requireValue(gifts.size === 3, 'Add exactly three presents')
  requireValue(flags.size === 2, 'Add exactly two practice flags')
  if (route.boss) {
    const boss = route.boss
    requireValue(boss.start > last, 'Boss appears before the last object')
    requireValue(boss.start < route.length, 'Boss appears after the finish')
    requireValue(Number.isInteger(boss.hp) && boss.hp > 0, 'Invalid boss health')
    requireValue(boss.period > 0.84, 'Leave time between boss warnings')
    requireValue(['biscuit', 'volt', 'rime'].includes(boss.kind), 'Unknown boss')
    seconds += (boss.start - last) / speed
    last = boss.start
    speed = route.speed
  }
  seconds += (route.length - last) / speed
  const targets = enemies + Number(Boolean(route.boss))
  requireValue(route.targets === targets, 'Enemy count does not match the route')
  const first = freshBattle(route)
  const second = freshBattle(route)
  requireValue(first.foes.length === enemies, 'An enemy failed to spawn')
  for (let i = 0; i < first.foes.length; i++) {
    const enemy = first.foes[i]
    enemy.hp = 0
    requireValue(second.foes[i].hp > 0, 'Enemy health leaked between runs')
  }
  return {
    level: route.title,
    enemies,
    boss: route.boss?.name ?? 'None',
    secondsWithoutBossFight: Number(seconds.toFixed(1)),
  }
}

if (typeof window === 'undefined') {
  const summary = myBattles.routes.map(checkBattleRoute)
  const regions = new Set(myBattles.routes.map((route) => route.region))
  if (summary.length !== 6 || regions.size !== 6) {
    throw new Error('Expected six different battle regions')
  }
  console.table(summary)
  console.log('All six Snowball Battles layouts passed.')
}
// PART 21 — STARFALL, LEVELS 13–18
export const myStarfall = (() => {
  // Starfall uses musical time. One unit of route distance is one second.
  // The game clock, rather than a sound device or a timer, drives every cue.
  const instructions = {
    sled: 'Tap to cycle lanes  1 → 2 → 3 → 1',
    dive: 'Hold to rise · Release to dive',
    chime: 'Tap when the bell reaches the ring',
    duet: 'Tap to swap both skaters in or out',
    rocket: 'Tap for a burst · Coast to fall',
  }
  const modeNames = {
    sled: 'Slalom',
    dive: 'Stingray',
    chime: 'Carol clash',
    duet: 'Mirror pair',
    rocket: 'Rocket boots',
  }
  const accents = {
    sled: '#80f5c9',
    dive: '#72eafa',
    chime: '#ffe371',
    duet: '#ffacec',
    rocket: '#ffb759',
  }
  const clamp = (n, a, b) => Math.max(a, Math.min(n, b))

  // A phrase describes the time between marks and the lane or safe height.
  // Bell phrases use beat numbers. A rest must stay silent, so mashing fails.
  function phrase(mode, spacing, values, gift = -1) {
    return { mode, spacing, values, gift }
  }
  const race = (spacing, pattern, gift) =>
    phrase(
      'sled',
      spacing,
      [...pattern].map((s) => Number(s) - 1),
      gift,
    )
  const swim = (spacing, heights, gift) => phrase('dive', spacing, heights, gift)
  const bells = (beat, offsets, gift) => phrase('chime', beat, offsets, gift)
  const pairs = (spacing, pattern, gift) =>
    phrase(
      'duet',
      spacing,
      [...pattern].map((s) => (s === 'O' ? 1 : 0)),
      gift,
    )
  const thrust = (spacing, heights, gift) => phrase('rocket', spacing, heights, gift)

  // PART 22 — SIX ROUTES FROM SWITCHBACK PASS TO STARFALL SUMMIT
  const chapters = [
    {
      title: 'Switchback Pass',
      region: 'spruce',
      theme: 'Downhill through the spruce forest',
      tip: 'Race downhill. Tap to move right. Lane 3 wraps back to 1. Ski through the mint stars to knock out tin wolves.',
      phrases: [race(1.42, '321231', 3), race(1.2, '2133231', 4), race(1.02, '31213123', 6)],
    },
    {
      title: 'Tideglass Trench',
      region: 'reef',
      theme: 'The underwater Christmas reef',
      tip: 'Steer your ray through the gaps between puffers. Admiral Ink closes each gap a little more in his second phase.',
      phrases: [
        swim(1.45, [188, 322, 208, 300, 374], 2),
        swim(1.24, [245, 166, 331, 235, 360, 200], 3),
        swim(1.13, [340, 198, 295, 178, 347], 2),
      ],
      leader: {
        name: 'Admiral Ink',
        kind: 'ink',
        reward: 'Reef fin',
        rounds: [swim(1.15, [182, 345, 255, 370, 208]), swim(0.94, [332, 174, 326, 213, 364, 223])],
      },
    },
    {
      title: 'Carol Clash',
      region: 'choir',
      theme: 'Christmas concert on a pipe organ',
      tip: 'Ring the bells on the gold circle. Leave the gaps silent. Tapping too early or missing the bell costs a heart. You can play by sight.',
      phrases: [
        bells(0.6, [0, 2, 4, 5, 6, 8, 10, 12, 13, 14], 5),
        bells(0.54, [0, 1, 3, 4, 6, 7, 8, 10, 11, 13, 14], 7),
        bells(0.48, [0, 1, 2, 4, 5, 6.5, 8, 9, 10, 12, 13, 14, 15], 8),
      ],
    },
    {
      title: 'Mirror Waltz',
      region: 'ballroom',
      theme: 'A frozen ballroom reflected in a lake',
      tip: 'Tap to swap both skaters. Match the stars. The Bell Twins take turns, then split the pair so one skater goes in as the other goes out.',
      phrases: [pairs(1.32, 'OIOOII', 3), pairs(1.13, 'IOIIOIO', 4), pairs(0.98, 'OOIOIIO', 5)],
      leader: {
        name: 'The Bell Twins',
        kind: 'twins',
        reward: 'Twin ribbons',
        rounds: [pairs(1.03, 'OIOOII'), pairs(0.8, 'IOIOOIO')],
      },
    },
    {
      title: 'Ember Orchard',
      region: 'orchard',
      theme: 'Golden fruit and floating Christmas trees',
      tip: 'Tap to fire your rocket boots. Gravity pulls you back down. Fly through the glowing rings to shatter the holly moths.',
      phrases: [
        thrust(1.42, [217, 330, 192, 279, 362], 2),
        thrust(1.25, [302, 186, 284, 371, 210, 318], 4),
        thrust(1.04, [179, 257, 358, 228, 174, 306, 215, 354], 5),
      ],
    },
    {
      title: 'Starfall Summit',
      region: 'eclipse',
      theme: 'The last aurora above the summit',
      tip: 'Watch the mode banners. The Eclipse Stag tests every skill and changes form three times. Each successful counter breaks one star of armor.',
      phrases: [
        race(1.02, '312131', 3),
        swim(1.02, [186, 341, 247, 373, 213], 3),
        bells(0.47, [0, 1, 2, 4, 5, 7, 8, 9]),
        pairs(0.89, 'OIOOII'),
        thrust(1.08, [312, 197, 278, 358, 209], 2),
      ],
      leader: {
        name: 'Eclipse Stag',
        kind: 'stag',
        reward: 'Aurora antlers',
        rounds: [
          race(0.91, '31213'),
          pairs(0.78, 'OIOOI'),
          swim(0.88, [182, 357, 210, 328, 173]),
          bells(0.43, [0, 1, 2, 3, 5, 6, 7, 8]),
        ],
      },
    },
  ]

  // PART 23 — TURN EACH PHRASE INTO TIMED TARGETS AND CHECKPOINTS
  function compile(chapter) {
    const segments = []
    const marks = []
    let time = 0
    const phases = chapter.leader?.rounds || []
    const parts = [...chapter.phrases, ...phases]
    const count = chapter.phrases.length
    for (const [i, part] of parts.entries()) {
      const { mode, values, spacing, gift } = part
      const stage = i - count
      const changed = i === 0 || parts[i - 1].mode !== mode || stage >= 0
      const segment = { mode, start: time, stage, first: marks.length, spacing }
      segments.push(segment)
      const before = changed ? 2.0 : 1.0
      for (const [j, value] of values.entries()) {
        const t = time + before + (mode === 'chime' ? value : j) * spacing
        const hard = stage > 0 || chapter.region === 'eclipse'
        const tolerance = mode === 'rocket' ? (hard ? 46 : 57) : hard ? 42 : stage === 0 ? 51 : 59
        marks.push({
          mode,
          t,
          value,
          gift: gift === j,
          stage,
          index: marks.length,
          segment: i,
          tolerance,
          window: hard ? 0.14 : 0.18,
          // The two halves alternate solo entrances in Act I of the duet.
          side: stage === 0 && mode === 'duet' ? (j % 2 ? 1 : -1) : 0,
        })
      }
      time = marks.at(-1).t + 0.6
      segment.end = time
      segment.last = marks.length - 1
    }
    const boss = chapter.leader
      ? {
        name: chapter.leader.name,
        kind: chapter.leader.kind,
        start: segments[count].start,
        hp: marks.length - segments[count].first,
        phases: phases.length,
      }
      : null
    // Last flag is just before a boss, or before the last ordinary phrase.
    const flags = [
      segments[chapter.region === 'eclipse' ? 2 : 1].start,
      segments[boss ? count : count - 1].start,
    ]
    return {
      ...chapter,
      boss,
      marks,
      flags,
      segments,
      starfall: true,
      battle: true,
      speed: 1,
      length: time + 1,
      objects: [],
      targets: marks.filter((o) => o.stage < 0).length + Number(Boolean(boss)),
      label: chapter.region === 'eclipse' ? 'Five modes' : modeNames[segments[0].mode],
    }
  }

  const starRoutes = chapters.map(compile)

  // PART 24 — HEARTS, STREAKS AND BOSS PHASES
  function freshStars() {
    return {
      hp: 3,
      modeIndex: 0,
      mark: 0,
      flag: 0,
      lane: 1,
      laneDraw: 1,
      spread: 0,
      pair: 0,
      nextBeat: 0,
      beat: -1,
      melody: 0,
      noteIndex: 0,
      hits: 0,
      defeated: 0,
      chain: 0,
      best: 0,
      burst: 0,
      sting: 0,
      trail: [],
      returns: [],
      result: '',
      resultTime: 0,
      boss: null,
      // A missed counter earns another attack in the same phase.
      recoveryTime: 0,
      counter: null,
    }
  }

  function resetVehicle(s) {
    const f = s.fight
    s.y = 270
    s.vy = 0
    f.trail = []
    f.lane = f.laneDraw = 1
    f.spread = f.pair = 0
    f.beat = -1
  }

  function begin(s, id) {
    const f = s.fight
    const section = s.route.segments[id]
    const change = s.mode !== section.mode
    f.modeIndex = id
    s.mode = section.mode
    if (change || section.stage >= 0) resetVehicle(s)
    if (section.stage >= 0 && !f.boss) {
      const boss = s.route.boss
      f.boss = { ...boss, hpMax: boss.hp, flash: 0, act: 0 }
    }
    if (section.stage >= 0) f.boss.act = section.stage
    if (change || section.stage >= 0) {
      s.notice =
        section.stage >= 0
          ? f.boss.name + '   ' + (section.stage + 1) + ' / ' + f.boss.phases
          : modeNames[s.mode]
      s.noticeTime = 1.35
    }
  }

  function starSample(s, which) {
    const { route, fight: f } = s
    const i =
      which ??
      (route.region === 'eclipse'
        ? route.segments.length - 1
        : route.boss
          ? route.segments.findIndex((p) => p.stage === 0)
          : 0)
    begin(s, i)
    const section = route.segments[i]
    f.mark = section.first
    if (section.stage > 0) f.boss.hp = route.marks.length - f.mark
    s.x = s.time = route.marks[f.mark].t - 0.65
    s.noticeTime = 0
    s.preview = true
    return s
  }

  // Practice can go directly to an encounter. It uses the same checkpoint logic
  // and never passes through the record or reward path.
  function startEncounter(s, remember) {
    const f = s.fight,
      r = s.route
    const i = r.segments.findIndex((p) => p.stage === 0)
    s.x = s.time = r.boss.start
    s.encounterOnly = true
    f.flag = 2
    f.mark = r.segments[i].first
    begin(s, i)
    remember(s)
    return s
  }

  function upcoming(s) {
    const f = s.fight
    if (f.counter) return [f.counter]
    const marks = s.route.marks
    const next = []
    for (let j = f.mark; j < marks.length && j < f.mark + 8; j++) {
      if (marks[j].segment !== f.modeIndex) break
      next.push(marks[j])
    }
    return next
  }

  // The second duet phase crosses one track. The upper skater now mirrors
  // the lower skater's choice, so one passes outside while the other is inside.
  function splitDuet(s) {
    return s.mode === 'duet' && s.fight.boss?.act >= 1
  }
  function swimmerHeight(mark, secondsLeft) {
    if (mark.stage < 1) return mark.value
    const drift = Math.min(1, Math.max(0, secondsLeft) * 1.35)
    return mark.value + drift * Math.sin(mark.index * 3 + secondsLeft * 3.5) * 39
  }

  // PART 25 — STEER, HIT TARGETS AND COUNTERATTACK
  function move(s, dt, pressed, held) {
    const f = s.fight
    switch (s.mode) {
      case 'sled':
        if (pressed) f.lane = (f.lane + 1) % 3
        f.laneDraw += (f.lane - f.laneDraw) * Math.min(1, dt * 26)
        break
      case 'dive':
        s.vy = held ? -295 : 295
        s.y = clamp(s.y + s.vy * dt, 132, 408)
        break
      case 'duet':
        if (pressed) f.pair = 1 - f.pair
        f.spread += (f.pair - f.spread) * Math.min(1, dt * 24)
        break
      case 'rocket':
        if (pressed) s.vy = -340
        s.vy += dt * 1030
        s.y += s.vy * dt
        if (s.y < 130 || s.y > 410) {
          s.y = clamp(s.y, 130, 410)
          s.vy = 0
        }
        break
      case 'chime': {
        const section = s.route.segments[f.modeIndex]
        const onset = s.route.marks[section.first].t
        const step = Math.floor((starClock(s) - onset + 0.00001) / section.spacing)
        if (step !== f.beat) {
          f.beat = step
          if (step >= -3) f.nextBeat++
        }
        break
      }
    }
    if (s.mode === 'rocket' || s.mode === 'dive') {
      f.trail.push(s.y)
      if (f.trail.length > 76) f.trail.shift()
    }
  }

  function resolve(s, ok, mark) {
    const f = s.fight,
      boss = f.boss
    if (ok) {
      f.chain++
      f.best = Math.max(f.chain, f.best)
      f.hits++
      f.burst = 0.29
      f.result = mark.gift
        ? 'Gift!'
        : s.mode === 'chime'
          ? 'On beat!'
          : boss?.hp
            ? 'Counter!'
            : 'Clear!'
      f.resultTime = 0.37
      if (mark.gift) s.gifts.push(mark.index)
      f.returns.push({ age: 0, y: s.y, mode: s.mode, lane: f.lane })
      if (s.mode === 'chime') {
        f.melody = [0, 2, 4, 5, 4, 2, 0, 1, 2, 3, 4, 2][mark.index % 12]
        f.noteIndex++
      }
      if (mark.stage >= 0) {
        boss.hp--
        boss.flash = 0.18
        if (!boss.hp) {
          f.defeated++
          f.result = boss.name + ' defeated!'
          f.resultTime = 1.26
        }
      } else f.defeated++
    } else {
      f.chain = 0
      f.sting = 0.44
      f.hp--
      f.result = 'Miss'
      f.resultTime = 0.44
      if (f.hp <= 0) {
        s.phase = 'crashed'
        s.reason =
          mark.stage >= 0
            ? boss.name + ' stopped you'
            : s.mode === 'chime'
              ? 'Lost the beat'
              : 'Out of hearts'
        return
      }
    }
    if (mark.stage >= 0 && !ok) {
      // Append time by freezing route progress, without skipping the next attack.
      f.counter = { ...mark, t: s.x + 1.35 }
    } else {
      f.counter = null
      f.mark++
    }
  }

  // Mark time advances separately during an extra boss counter. The underlying
  // section clock resumes at the same beat after a successful recovery.
  function starClock(s) {
    return s.fight.counter ? s.x + s.fight.recoveryTime : s.x
  }

  function advanceStars(s, dt, pressed, held, remember) {
    const f = s.fight,
      route = s.route
    s.time += dt
    if (f.counter) f.recoveryTime += dt
    else s.x += dt
    s.noticeTime = Math.max(0, s.noticeTime - dt)
    f.sting = Math.max(0, f.sting - dt)
    f.burst = Math.max(0, f.burst - dt)
    f.resultTime = Math.max(0, f.resultTime - dt)
    if (f.boss) f.boss.flash = Math.max(0, f.boss.flash - dt)
    for (const p of f.returns) p.age += dt
    f.returns = f.returns.filter((p) => p.age < 0.44)
    const next = route.segments[f.modeIndex + 1]
    if (next && s.x >= next.start) begin(s, f.modeIndex + 1)
    if (f.flag < route.flags.length && s.x >= route.flags[f.flag]) {
      f.flag++
      if (s.practice) {
        remember(s)
        s.saved.fight.hp = 3
      }
    }
    move(s, dt, pressed, held)
    const mark = f.counter || route.marks[f.mark]
    if (mark && mark.segment === f.modeIndex) {
      const delta = starClock(s) - mark.t
      if (s.mode === 'chime') {
        if (pressed && Math.abs(delta) <= mark.window) {
          resolve(s, true, mark)
          f.recoveryTime = 0
        } else if (delta > mark.window || (pressed && delta < -mark.window && delta > -0.38)) {
          resolve(s, false, mark)
          f.recoveryTime = 0
        }
      } else if (delta >= -1e-7) {
        const passed =
          s.mode === 'sled'
            ? f.lane === mark.value
            : s.mode === 'duet'
              ? f.pair === mark.value
              : Math.abs(s.y - mark.value) <= mark.tolerance
        resolve(s, passed, mark)
        f.recoveryTime = 0
      }
    }
    if (s.x >= route.length && s.phase === 'riding') {
      s.phase = 'delivered'
      s.x = route.length
    }
  }

  // PART 26 — THE COURIER AND THE SIX CHRISTMAS BACKGROUNDS
  // Every route is drawn in the same 960 × 540 game coordinates as the courier.
  // The lit cross-section is the precise location where a cue is judged.
  function makeStarPainter({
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
      polygon([[x - r, y], [x, y - r * 1.4], [x + r, y], [x, y + r * 1.4]], ink)
      polygon([[x - r + 3, y], [x, y - r * 1.4 + 4], [x + r - 3, y], [x, y + r * 1.4 - 4]], c)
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
          polygon([[x, 80], [x + 25, 80], [x - 80, 402], [x - 213, 402]], '#30edef10')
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
          polygon([[u, y], [u + 12, y - 5], [u + 24, y + 5], [u + 24, y - 5], [u + 12, y + 5]], '#58d7fa68')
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


    // PART 27 — TIN WOLVES, PUFFERS AND HOLLY MOTHS
    function tinWolf(t) {
      for (const d of [-1, 1]) {
        polygon([[d * 27, -4], [d * 30, -35], [d * 7, -19]], ink)
        polygon([[d * 22, -10], [d * 26, -27], [d * 12, -15]], red)
        box(d * 22 - 8, 10 + Math.sin(t * 12) * d * 3, 15, 12, ink)
      }
      polygon([[-32, -10], [-20, -24], [20, -24], [32, -10], [30, 8], [0, 26], [-30, 8]], ink)
      polygon([[-28, -9], [-18, -19], [18, -19], [28, -9], [25, 6], [0, 20], [-25, 6]], '#7183b5')
      box(-25, -10, 50, 13, ink)
      eyes(0, -4, 13, red)
      polygon([[-14, 7], [0, 1], [14, 7], [0, 17]], snow)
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
          polygon([[-7, -14], [0, -31], [8, -14]], ink)
          polygon([[-4, -15], [0, -25], [4, -14]], '#fe9471')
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
          polygon([[3, -9], [21, -25], [40, -22], [33, 2], [25, 18], [0, 9]], ink)
          polygon([[7, -7], [20, -19], [34, -19], [26, 1], [12, 10]], '#bc2149')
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
      polygon([[-28, -2], [3, -7], [27, -3], [5, 4]], mint)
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
            polygon([[x - 7, 10], [x, 10 + length], [x + 7, 10]], '#ff6537')
            polygon([[x - 4, 13], [x, 13 + length * 0.62], [x + 4, 13]], gold)
          }
          hero(t, '#f09028')
          box(-13, 12, 26, 6, '#ffe796')
        }
      })
    }

    // PART 28 — THE BELL CONCERT AND MIRROR SKATERS
    function clapper(t, color) {
      const d = Math.sin(t * 5) * 4
      circle(0, -17, 7, ink)
      circle(0, -17, 4, color)
      circle(d, 15, 8, ink)
      circle(d, 15, 5, gold)
      polygon([[-25, 14], [-18, 1], [-15, -13], [0, -19], [15, -13], [18, 1], [25, 14]], ink)
      polygon([[-19, 10], [-14, -1], [-12, -10], [0, -15], [12, -10], [14, -1], [19, 10]], color)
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
        polygon([[axis - 10, y + 58 * d], [axis, y + 45 * d], [axis + 10, y + 58 * d]], gold)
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

    // PART 29 — ADMIRAL INK, THE BELL TWINS AND THE ECLIPSE STAG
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
      polygon([[-54, -37], [-72, -87], [-33, -68], [0, -101], [32, -68], [72, -87], [52, -37]], ink)
      polygon([[-49, -42], [-58, -75], [-28, -58], [0, -91], [28, -58], [58, -75], [49, -42]], '#27567b')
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
          polygon([[12, 10], [73, 0], [54, 32], [12, 37]], ink)
          polygon([[19, 14], [59, 7], [46, 25], [18, 30]], '#a86ac4')
        })
      polygon([[-58, -20], [-37, -53], [37, -53], [58, -20], [41, 28], [21, 72], [-21, 72], [-41, 28]], ink)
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
        polygon([[0, -37], [d * 42, -26], [d * 31, 22], [0, 59]], d < 0 ? '#795abb' : '#5538a1')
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
      const b = s.fight.boss; if (!b?.hp) return; const t = s.time; const x = (s.preview ? 699 : 795) + Math.sin(t * 2.3) * 25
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
      const fill = b ? b.hp / b.hpMax : s.x / s.route.length; box(296, 23, 327, 14, '#2f4671')
      box(296, 23, 327 * fill, 14, b ? red : color)
      if (!b)
        for (const flag of s.route.flags) box(296 + (327 * flag) / s.route.length, 20, 3, 20, gold)
      text(
        b ? b.name + '  ·  ' + b.hp + ' left  ·  ' + (b.act + 1) + '/' + b.phases : Math.floor(fill * 100) + '%   ·   ' + f.defeated + '/' + s.route.targets + ' defeated',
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
        const label = f.result; const w = Math.max(108, label.length * 12)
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
        const from = p.mode === 'sled' ? 480 + (p.lane - 1) * 230 : axis; const y0 = p.mode === 'sled' ? 395 : p.mode === 'chime' ? 299 : p.y; const x = from + v * ((f.boss ? 790 : from + 204) - from)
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

  // PART 30 — START A RUN AND RESTORE PRACTICE CHECKPOINTS
  function start(level, practice = false) {
    const route = starRoutes[level - 13]
    if (!Number.isInteger(level) || !route) throw new RangeError('Choose a level from 13 to 18')
    return {
      level,
      route,
      practice,
      phase: 'riding',
      mode: route.segments[0].mode,
      fight: freshStars(),
      time: 0,
      x: 0,
      y: 270,
      vy: 0,
      gifts: [],
      saved: null,
      notice: '',
      noticeTime: 0,
    }
  }

  function checkpoint(s) {
    const { time, x, y, vy, mode, gifts, fight } = s; s.saved = structuredClone({ time, x, y, vy, mode, gifts, fight })
  }

  function retry(s) {
    const run = start(s.level, s.practice)
    if (s.practice && s.saved) {
      Object.assign(run, structuredClone(s.saved))
      run.saved = s.saved; run.encounterOnly = Boolean(s.encounterOnly)
    }
    return run }

  function practiceBoss(level) {
    const run = start(level, true)
    if (!run.route.boss) throw new RangeError('Choose a boss on level 14, 16 or 18')
    return startEncounter(run, checkpoint)
  }

  // Use one tick per 1/120 second. A tap lasts one tick. A hold can last many.
  function step(run, pressed = false, held = false) {
    if (run.phase === 'riding') advanceStars(run, 1 / 120, pressed, held, checkpoint)
    return run }

  return {
    routes: starRoutes,
    instructions,
    modeNames,
    accents,
    start,
    step,
    retry,
    practiceBoss,
    starSample,
    upcoming,
    starClock,
    makeStarPainter,
  }
})()

// PART 31 — PLAY THROUGH ALL SIX ROUTES IN NODE
// Test input stays inside this block. Browser play always uses the player's controls.
if (typeof window === 'undefined') {
  const { start, step, retry, upcoming, starClock, practiceBoss } = myStarfall; function testInput(s) {
    const f = s.fight; const mark = upcoming(s)[0]
    const ahead = mark ? mark.t - starClock(s) : Infinity; if (s.mode === 'chime') return [ahead < 0.018, false]
    if (s.mode === 'sled')
      return [ahead < 0.54 && f.lane !== mark.value && Math.abs(f.laneDraw - f.lane) < 0.03, false]
    if (s.mode === 'duet') return [ahead < 0.46 && f.pair !== mark.value, false]
    const goal = mark?.value ?? 270
    if (s.mode === 'dive') {
      // A sawtooth inside the safe opening, without frame-perfect tapping.
      const bias = s.vy < 0 ? -21 : 21
      return [false, s.y > goal + bias]
    }
    // The boot thrust traces an arc with a rise of 55 pixels. Plan the
    // start of its next arc by the height of the next fuel ring.
    const threshold = goal + 27
    return [s.vy >= 0 && (s.y >= threshold || (s.y > goal + 5 && ahead < 0.13)), false]
  }

  function finish(run, expectedGifts) {
    for (let i = 0; i < 12000 && run.phase === 'riding'; i++) {
      step(run, ...testInput(run))
    }
    const title = run.route.title; if (run.phase !== 'delivered') throw new Error(title + ' did not finish')
    if (run.fight.hp !== 3) throw new Error(title + ' lost a heart')
    if (run.gifts.length !== expectedGifts) throw new Error(title + ' has a missing gift')
    if (run.route.boss && run.fight.boss?.hp !== 0) throw new Error(title + ' has a surviving boss')
    return run }

  const results = []
  for (let level = 13; level <= 18; level++) {
    const run = finish(start(level), 3)
    const { route, fight } = run; if (fight.defeated !== route.targets) throw new Error(route.title + ' has a target count error')
    if (fight.best !== route.marks.length) throw new Error(route.title + ' broke the streak')
    const idle = start(level)
    for (let i = 0; i < 12000 && idle.phase === 'riding'; i++) step(idle)
    if (idle.phase !== 'crashed' || idle.fight.hp !== 0) {
      throw new Error(route.title + ' lets an idle player survive')
    }
    const restarted = retry(idle)
    if (restarted.x !== 0 || restarted.fight.hp !== 3) throw new Error('Retry failed on ' + route.title)

    const practice = finish(start(level, true), 3)
    if (!practice.saved || practice.fight.flag !== 2) throw new Error(route.title + ' lost a checkpoint')
    finish(retry(practice), 3)
    if (route.boss) finish(practiceBoss(level), 0)
    results.push({
      level,
      route: route.title,
      mode: route.label,
      gifts: run.gifts.length,
      targets: fight.defeated,
      boss: route.boss?.name ?? 'None',
    })
  }
  console.table(results)
  console.log('Starfall levels 13–18 passed.')
}
