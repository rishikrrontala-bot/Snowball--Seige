// Northern Express, routes 7–12. Course objects never carry per-attempt state.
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
