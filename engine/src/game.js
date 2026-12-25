import { runCourse, setCourse } from './rush.js'
import { CHAPTERS, chapterFor, beltSpeed, onIce, cooldown } from './campaign.js'
// The simulation is independent of KAPLAY and the DOM. All distances are in arena pixels.
export const RULES = {
  width: 960,
  height: 540,
  step: 1 / 60,
  tree: { x: 480, y: 270, r: 45 },
  player: { x: 480, y: 378, r: 13, speed: 220, hearts: 3, safety: 1 },
  throw: { speed: 520, interval: 0.35, radius: 7 },
  dash: { time: 0.16, cooldown: 2.2, speed: 690 },
  waves: { finish: 10, countdown: 3, speed: 60, increase: 5, gap: 1.2, minGap: 0.35, cap: 75 },
  boss: { speed: 40, interval: 4.8, warning: 1.1, shards: 10 },
  points: { snowman: 10, penguin: 15, boss: 200, wave: 50, flawless: 50, perfect: 25 },
  combo: { window: 2, threshold: 3, max: 4 },
  hard: { speed: 1.24, gap: 0.8, health: 1.5, armorEvery: 3, forecast: 1.5 },
  blizzard: { starts: 3, radius: 49, delay: 1.45, interval: 5.8, minInterval: 2.8 },
  stars: { every: 3, needed: 3, duration: 3, lifetime: 13, magnet: 65 },
}

export const UPGRADES = {
  quick: { name: 'Quick Hands', description: 'Throw again 20% sooner.', max: 3, icon: 'bolt' },
  packed: { name: 'Packed Snow', description: '40% bigger snowballs. +1 damage.', max: 2, icon: 'ball' },
  triple: {
    name: 'Triple Throw',
    description: 'Toss three snowballs in a wide fan.',
    max: 1,
    icon: 'triple',
  },
  warm: { name: 'Warm Socks', description: 'Add a heart and restore all health.', max: 2, icon: 'heart' },
  boots: { name: 'Sled Boots', description: 'Move 15% faster across the snow.', max: 3, icon: 'boot' },
  dash: { name: 'Quick Step', description: 'Recharge your dash 25% sooner.', max: 2, icon: 'dash' },
  magnet: { name: 'Star Magnet', description: 'Pull in stars from twice as far.', max: 1, icon: 'star' },
  cocoa: { name: 'Hot Cocoa', description: 'Recover one lost heart.', max: Infinity, icon: 'mug' },
}

const { tree, waves, boss, stars } = RULES
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x)
const polar = (a, length) => ({ x: Math.cos(a) * length, y: Math.sin(a) * length })

export function wavePlan(n, mode = 'classic') {
  const hard = mode === 'blizzard'
  const map = chapterFor(n)
  const hasBoss = n <= 10 ? n === map.last : (n - 10) % 3 === 0
  const base = Math.min(waves.cap, 5 + 3 * n)
  const count = hasBoss ? Math.floor(base / 2) : base
  const penguins = Math.round(count * clamp((n - 2) / 10, 0, 0.4))
  return {
    snowmen: count - penguins,
    penguins,
    bossHP: hasBoss
      ? (map.hp + (n > 10 ? Math.min(100, Math.floor((n - 10) / 3) * 6) : 0)) * (hard ? RULES.hard.health : 1)
      : 0,
    speed: Math.min(195, (waves.speed + waves.increase * n) * (hard ? RULES.hard.speed : 1)),
    gap: Math.max(waves.minGap, (waves.gap - n * 0.08) * (hard ? RULES.hard.gap : 1)),
  }
}

export function newGame(
  random = Math.random,
  mode = 'classic',
  { chapter = 0, practice = false, profile, course = null, gauntlet = false } = {},
) {
  if (course) chapter = course.chapter
  const map = CHAPTERS[chapter]
  const power = profile?.selected ?? -1
  const s = {
    random,
    mode,
    player: {
      ...RULES.player,
      hp: RULES.player.hearts,
      direction: 0,
      cooldown: 0,
      safe: 0,
      dash: 0,
      recharge: 0,
      walking: false,
      aim: 0,
      stride: 0,
      cast: 0,
      hurt: 0,
    },
    time: 0,
    wave: (practice || gauntlet ? map.last : map.first) - 1,
    chapter,
    gauntlet,
    practice,
    power,
    rank: profile?.ranks[power] || 0,
    recharge: 0,
    active: 0,
    score: 0,
    kills: 0,
    bestChain: 0,
    flawless: 0,
    perfects: 0,
    bonus: 0,
    lastHit: '',
    stars: 0,
    freeze: 0,
    events: [],
    levels: Object.fromEntries(Object.keys(UPGRADES).map((k) => [k, 0])),
    items: [],
    options: [],
    endless: false,
    id: 0,
  }
  Object.assign(s.levels, map.kit)
  if (gauntlet) {
    Object.assign(s.levels, { quick: 2, packed: 1, triple: 1, warm: 1 })
  }
  if (practice) {
    s.levels.quick = Math.min(3, s.levels.quick + 1)
    s.levels.packed = Math.min(2, s.levels.packed + 1)
  }
  s.player.hp = s.player.hearts += s.levels.warm
  beginWave(s)
  if (course) setCourse(s, course)
  return s
}

function shuffle(list, random) {
  for (let i = list.length - 1; i > 0; --i) {
    const j = Math.floor(random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

function beginWave(s) {
  const plan = wavePlan(++s.wave, s.mode)
  const next = chapterFor(s.wave)
  if (s.map !== next) {
    Object.assign(s.player, { x: RULES.player.x, y: RULES.player.y, hp: s.player.hearts })
    s.items = []
  }
  s.map = next
  s.reward = null
  s.presses = []
  s.active = s.recharge = 0
  s.queue = shuffle(
    [...Array(plan.snowmen).fill('snowman'), ...Array(plan.penguins).fill('penguin')],
    s.random,
  )
  if (plan.bossHP) s.queue.unshift('boss')
  if (s.practice || s.gauntlet) s.queue = ['boss']
  s.total = s.queue.length + (plan.bossHP && s.map.id === 'square' ? 3 : 0)
  s.plan = plan
  s.cleared = 0
  s.chain = 0
  s.chainTime = 0
  s.waveHits = 0
  s.waveStart = s.score
  s.snowmen = 0
  s.nextSpawn = 0
  s.snowfall = []
  s.nextStorm = s.mode === 'blizzard' ? 1.8 : 2.8
  s.enemies = []
  s.balls = []
  s.shards = []
  s.options = []
  s.phase = 'countdown'
  s.count = waves.countdown
  s.freeze = 0
  Object.assign(s.player, {
    recharge: 0,
    dash: 0,
    cooldown: 0,
    safe: 0,
    walking: false,
    vx: 0,
    vy: 0,
    cast: 0,
    hurt: 0,
  })
}

export function multiplier(s) {
  return Math.min(RULES.combo.max, 1 + Math.floor(s.chain / RULES.combo.threshold))
}

export function dashCooldown(s) {
  return RULES.dash.cooldown * 0.75 ** s.levels.dash
}

export function choose(s, idx) {
  if (s.phase !== 'upgrade') return
  const key = s.options[idx]
  if (!key && (idx !== 0 || s.options.length)) return
  if (key) s.levels[key]++
  if (key === 'warm') s.player.hp = ++s.player.hearts
  if (key === 'cocoa') s.player.hp++
  beginWave(s)
}

function offer(s) {
  s.phase = 'upgrade'
  const pool = Object.keys(UPGRADES).filter(
    (k) => s.levels[k] < UPGRADES[k].max && (k !== 'cocoa' || s.player.hp < s.player.hearts),
  )
  s.options = shuffle(pool, s.random).slice(0, 3)
}

export function endless(s) {
  if (s.phase !== 'victory' || s.practice || s.gauntlet || s.course) return
  s.endless = true
  offer(s)
}

export function togglePause(s) {
  if (s.phase === 'paused') s.phase = s.previous
  else if (['countdown', 'playing'].includes(s.phase)) {
    s.previous = s.phase
    s.phase = 'paused'
  }
}

function event(s, type, at, extra = {}) {
  s.events.push({ type, x: at.x, y: at.y, ...extra })
}

function spawn(s, kind, position) {
  const r = kind === 'boss' ? 32 : kind === 'penguin' ? 13 : 16
  const armor =
    !position && kind === 'snowman' && s.mode === 'blizzard' && ++s.snowmen % RULES.hard.armorEvery === 0
  if (!position) {
    // Stay away from the player even if the random source always returns one value.
    const side = Math.floor(s.random() * 4)
    const t = s.random() * 0.84 + 0.08
    const edges = [
      { x: t * 960, y: 44 },
      { x: 925, y: t * 540 },
      { x: t * 960, y: 496 },
      { x: 35, y: t * 540 },
    ]
    position = edges[side]
    if (dist(position, s.player) < 205) position = edges[(side + 2) % 4]
  }
  const e = {
    ...position,
    kind,
    r,
    id: ++s.id,
    hp: kind === 'boss' ? s.plan.bossHP : armor ? 2 : 1,
    speed: kind === 'boss' ? boss.speed : s.plan.speed * (kind === 'penguin' ? 1.8 : 1),
    age: 0,
    hit: 0,
    pulse: s.mode === 'blizzard' ? 1.85 : 2.8,
    shield: 0,
    charge: 0,
    lock: null,
    cycles: 0,
    stun: 0,
    enraged: false,
    heading: angle(position, s.player),
    windup: s.mode === 'blizzard' ? 0.46 : 0.6,
    slide: 0,
  }
  // Normal movement brings incoming enemies inside the rim on their first tick.
  keepOutsideTree(e)
  s.enemies.push(e)
  event(s, 'spawn', e)
}

function keepOutsideTree(o) {
  const d = dist(o, tree)
  const radius = tree.r + o.r
  if (d >= radius) return false
  const offset = polar(angle(tree, o), radius + 0.01)
  o.x = tree.x + offset.x
  o.y = tree.y + offset.y
  return true
}

function clampToSquare(o) {
  o.x = clamp(o.x, 33 + o.r, 927 - o.r)
  o.y = clamp(o.y, 44 + o.r, 500 - o.r)
  keepOutsideTree(o)
}

function move(o, dir, step) {
  o.x += Math.cos(dir) * step
  o.y += Math.sin(dir) * step
}

// Follow the tangent when the tree blocks a direct route. Keep the chosen side
// until the line is clear, avoiding oscillation on opposite sides of the trunk.
export function blocked(a, b, radius = tree.r) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  const t = clamp(((tree.x - a.x) * dx + (tree.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1)
  return Math.hypot(a.x + t * dx - tree.x, a.y + t * dy - tree.y) < radius
}

function chase(e, target, dt) {
  let direction = angle(e, target)
  if (blocked(e, target, tree.r + e.r - 0.1)) {
    const toTree = angle(e, tree)
    if (!e.side) e.side = Math.sin(direction - toTree) < 0 ? -1 : 1
    direction = toTree + Math.asin(Math.min(1, (tree.r + e.r + 2) / dist(e, tree))) * e.side
  } else e.side = 0
  move(e, direction, e.speed * dt)
}

function projectile(source, heading, speed, r, damage) {
  return { x: source.x, y: source.y, heading, speed, r, damage }
}

function control(s, input, dt) {
  const p = s.player,
    l = s.levels
  const dx = input.x || 0,
    dy = input.y || 0
  p.walking = !!(dx || dy)
  if (p.walking) p.direction = Math.atan2(dy, dx)
  const speed = p.walking ? p.speed * (s.boost > 0 ? 1.5 : 1) * (1 + 0.15 * l.boots) : 0
  const sliding = s.map.id === 'lake' && onIce(p)
  const traction = sliding ? 1 - Math.exp(-dt * 5.3) : 1
  p.vx += (Math.cos(p.direction) * speed - p.vx) * traction
  p.vy += (Math.sin(p.direction) * speed - p.vy) * traction
  p.skating = sliding && Math.hypot(p.vx, p.vy) > 22
  if (p.walking) p.stride += dt * (sliding ? 5 : 10) * (1 + 0.15 * l.boots)
  if (p.walking && Math.floor(p.stride) !== p.foot) {
    p.foot = Math.floor(p.stride)
    event(s, 'step', p, { angle: p.direction, side: p.foot % 2, ice: sliding })
  }
  for (const key of ['cooldown', 'recharge', 'safe', 'dash', 'cast', 'hurt'])
    p[key] = Math.max(0, p[key] - dt)
  if (input.dash && !p.recharge) {
    p.dash = RULES.dash.time
    p.dashAngle = p.walking ? p.direction : input.target ? angle(p, input.target) : p.aim
    p.rewarded = false
    p.safe = Math.max(p.safe, 0.29)
    p.recharge = dashCooldown(s)
    event(s, 'dash', p)
  }
  if (p.dash) move(p, p.dashAngle, RULES.dash.speed * dt)
  else {
    p.x += (p.vx + (s.map.id === 'works' ? beltSpeed(p) : 0)) * dt
    p.y += p.vy * dt
  }
  clampToSquare(p)
  if (s.course) {
    p.aim = p.direction
    return
  }
  let target = input.target
  const radius = RULES.throw.radius * (1 + 0.4 * l.packed)
  if (input.auto) {
    // Don't waste throws on an invulnerable boss when a penguin is closing in.
    target = null
    let nearest = Infinity
    for (const e of s.enemies) {
      const distance = dist(p, e)
      if (e.shield > 0 || distance >= nearest || blocked(p, e, tree.r + radius)) continue
      target = e
      nearest = distance
    }
  }
  if (target) p.aim = angle(p, target)
  else if (p.walking) p.aim = p.direction
  if ((input.fire || (input.auto && target)) && !p.cooldown) {
    const spec = RULES.throw
    p.cast = 0.22
    p.cooldown = spec.interval * 0.8 ** l.quick * (s.power === 1 && s.active ? 0.5 : 1)
    for (const deg of l.triple ? [-10, 0, 10] : [0]) {
      s.balls.push(projectile(p, p.aim + (deg * Math.PI) / 180, spec.speed, radius, 1 + l.packed))
    }
    event(s, 'throw', p)
  }
}

function hitPlayer(s, obj, cause = obj.kind) {
  const p = s.player
  if (p.dash > 0 && !p.rewarded && p.hp > 0) {
    p.rewarded = true
    s.perfects++
    s.score += RULES.points.perfect
    s.bonus += RULES.points.perfect
    event(s, 'perfect', p, { points: RULES.points.perfect })
    return
  }
  if (p.safe || p.hp <= 0 || (s.power === 2 && s.active)) return
  p.hurt = 0.24
  p.hp--
  s.lastHit = cause
  s.waveHits++
  s.chain = 0
  s.chainTime = 0
  p.safe = p.safety
  if (obj !== p) move(p, angle(obj, p), 19)
  clampToSquare(p)
  event(s, 'hurt', p)
  if (!p.hp) s.phase = 'lost'
}

function bossTurn(s, e, dt) {
  e.shield = Math.max(0, e.shield - dt)
  if (e.stun > 0) {
    e.stun -= dt
    return
  }
  const lake = s.map.id === 'lake'
  const works = s.map.id === 'works'
  if (lake && e.charge > 0) {
    move(e, e.heading, dt * (e.enraged ? 525 : 435))
    e.charge -= dt
    const wallX = e.x < 33 + e.r || e.x > 927 - e.r,
      wallY = e.y < 44 + e.r || e.y > 500 - e.r
    if (keepOutsideTree(e)) e.charge = 0
    else if (wallX || wallY) {
      if (e.bounces > 0) {
        if (wallX) e.heading = Math.PI - e.heading
        if (wallY) e.heading = -e.heading
        e.bounces--
        event(s, 'bounce', e)
      } else e.charge = 0
    }
    if (e.charge <= 0) {
      e.stun = e.enraged ? 0.45 : 0.75
      e.pulse = e.enraged ? 1.65 : 2.3
      event(s, 'impact', e)
    }
    return
  }
  if (!e.lock) chase(e, s.player, dt)
  e.pulse -= dt
  if (e.pulse <= boss.warning && !e.lock) {
    e.lock = { x: s.player.x, y: s.player.y }
    e.heading = angle(e, e.lock)
    event(s, 'warning', e)
    if (works) {
      const vertical = e.cycles % 2 === 0
      for (const column of e.enraged ? [vertical, !vertical] : [vertical]) {
        const pos = column ? e.lock.x : e.lock.y
        const limit = column ? 930 : 503
        for (const off of column ? [-210, 0, 210] : [-156, 0, 156]) {
          if (pos + off > 30 && pos + off < limit)
            s.presses.push({ column, pos: pos + off, left: boss.warning })
        }
      }
    }
  }
  if (e.pulse > 0) return
  e.lock = null
  e.cycles++
  if (lake) {
    e.charge = e.enraged ? 1.45 : 1.2
    e.bounces = e.enraged ? 2 : 1
    event(s, 'bounce', e)
    return
  }
  if (!works) {
    const shards = boss.shards + (s.wave >= 10 ? 4 : 0) + (s.mode === 'blizzard' ? 4 : 0)
    for (let i = 0; i < shards; i++) {
      s.shards.push(projectile(e, e.heading + (i * 2 * Math.PI) / shards, e.enraged ? 192 : 153, 7, 1))
    }
    event(s, 'pulse', e)
  } else event(s, 'slam', e)
  e.pulse = e.enraged ? boss.interval * 0.6 : boss.interval
}

function updatePresses(s, dt) {
  if (s.freeze > 0) return
  s.presses = s.presses.filter((z) => {
    z.left -= dt
    if (z.left <= 0 && !z.fired) {
      z.fired = true
      if (Math.abs((z.column ? s.player.x : s.player.y) - z.pos) < 33) hitPlayer(s, s.player, 'press')
    }
    return z.left > -0.22
  })
}

function updateEnemy(s, e, dt) {
  e.hit = Math.max(0, e.hit - dt)
  if (s.freeze > 0) return
  e.age += dt
  if (e.kind === 'penguin') {
    if (e.windup > 0) {
      if (e.windup > 0.32) {
        e.heading = angle(e, s.player)
        if (blocked(e, s.player, tree.r + e.r)) {
          // Skate past the trunk before locking onto the next path.
          const mid = angle(e, tree)
          const side = Math.sin(e.heading - mid) < 0 ? -1 : 1
          e.heading = mid + side * Math.asin(Math.min(1, (tree.r + e.r + 5) / dist(e, tree)))
        }
      }
      e.windup -= dt
      if (e.windup <= 0) e.slide = 1.55
    } else {
      move(e, e.heading, e.speed * dt)
      e.slide -= dt
      if (keepOutsideTree(e) || e.slide <= 0 || e.x < 40 || e.x > 920 || e.y < 47 || e.y > 493) {
        e.windup = 0.65
        e.slide = 0
      }
    }
  } else if (e.kind === 'boss') bossTurn(s, e, dt)
  else chase(e, s.player, dt)
  if (s.map.id === 'works' && e.kind !== 'boss') e.x += beltSpeed(e) * dt
  clampToSquare(e)
  if (dist(e, s.player) < s.player.r + e.r) hitPlayer(s, e)
}

function defeat(s, e) {
  s.chain++
  s.chainTime = RULES.combo.window
  s.bestChain = Math.max(s.bestChain, s.chain)
  const points = RULES.points[e.kind] * multiplier(s)
  s.bonus += points - RULES.points[e.kind]
  s.score += points
  s.cleared++
  s.kills++
  event(s, 'defeat', e, { points, big: e.kind === 'boss' })
  if (s.kills % stars.every === 0) s.items.push({ x: e.x, y: e.y, life: stars.lifetime })
  if (e.kind === 'boss') {
    s.presses = []
    s.shards = []
    event(s, 'bossDown', e)
    if (s.map.id !== 'square') return
    for (let i = 0; i < 3; i++) {
      const child = { x: e.x, y: e.y }
      move(child, (i * Math.PI * 2) / 3, 28)
      child.r = 16
      clampToSquare(child)
      spawn(s, 'snowman', child)
    }
  }
}

function travel(b, dt) {
  move(b, b.heading, b.speed * dt)
  return b.x >= 0 && b.x <= 960 && b.y >= 0 && b.y <= 540 && dist(b, tree) > b.r + tree.r
}

function damage(s, e, amount) {
  if (e.shield > 0 || e.hp <= 0) return
  e.hp -= amount
  if (e.kind === 'boss' && !e.enraged && e.hp <= s.plan.bossHP / 2) {
    e.enraged = true
    e.shield = 1.35
    e.speed *= 1.65
    if (!e.charge && !e.lock) e.pulse = boss.warning
    event(s, 'rage', e)
  }
  e.hit = 0.1
  if (e.hp <= 0) defeat(s, e)
  else event(s, 'puff', e)
}

function updatePower(s, input, dt) {
  s.active = Math.max(0, s.active - dt)
  s.recharge = Math.max(0, s.recharge - dt)
  if (!input.power || s.recharge || !s.rank) return
  s.recharge = cooldown(s.rank)
  s.active = [0.38, 4, 3][s.power]
  event(s, 'power', s.player, { power: s.power })
  if (s.power !== 0) return
  s.shards = []
  for (const e of [...s.enemies]) {
    if (dist(e, s.player) < 180 + e.r) damage(s, e, 3)
  }
  s.enemies = s.enemies.filter((e) => e.hp > 0)
}

function updateShots(s, dt) {
  s.balls = s.balls.filter((b) => {
    if (!travel(b, dt)) {
      event(s, 'puff', b)
      return false
    }
    const e = s.enemies.find((e) => e.hp > 0 && dist(e, b) < e.r + b.r)
    if (!e) return true
    if (e.shield > 0) {
      event(s, 'puff', b)
      return false
    }
    damage(s, e, b.damage)
    return false
  })
  s.enemies = s.enemies.filter((e) => e.hp > 0)
  s.shards = s.shards.filter((b) => {
    if (!travel(b, dt)) return false
    if (dist(b, s.player) >= s.player.r + b.r) return true
    hitPlayer(s, b, 'burst')
    return false
  })
}

function updateStars(s, dt) {
  s.items = s.items.filter((item) => {
    item.life -= dt
    if (dist(item, s.player) < stars.magnet * (1 + s.levels.magnet))
      move(item, angle(item, s.player), dt * 360)
    if (dist(item, s.player) > 21) return item.life > 0
    s.stars++
    event(s, 'star', item)
    if (s.stars === stars.needed) {
      s.stars = 0
      s.freeze = stars.duration
      s.shards = []
      s.snowfall = []
      event(s, 'freeze', tree)
    }
    return false
  })
}

function blizzard(s, dt) {
  const storm = RULES.blizzard
  const hard = s.mode === 'blizzard'
  if (s.practice || s.gauntlet || (!hard && s.wave < storm.starts) || s.freeze > 0) return
  s.nextStorm -= dt
  if (s.nextStorm <= 0) {
    s.nextStorm = Math.max(storm.minInterval, storm.interval - (s.wave - storm.starts) * 0.43)
    // Mark the last position once. The danger zone never follows a dodging player.
    s.snowfall.push({ x: s.player.x, y: s.player.y, timer: storm.delay })
    if (hard) {
      // In Blizzard, a second impact lands ahead of the player. Both circles
      // lock immediately so the player can turn back or cut across them.
      const ahead = {
        x: clamp(s.player.x + s.player.vx * RULES.hard.forecast, 45, 915),
        y: clamp(s.player.y + s.player.vy * RULES.hard.forecast, 55, 485),
        timer: storm.delay + 0.16,
      }
      if (dist(ahead, s.player) > storm.radius) s.snowfall.push(ahead)
      s.nextStorm *= 0.75
    }
    event(s, 'warning', s.player)
  }
  s.snowfall = s.snowfall.filter((zone) => {
    zone.timer -= dt
    if (zone.timer > 0) return true
    event(s, 'impact', zone)
    if (dist(s.player, zone) < storm.radius + s.player.r * 0.45) hitPlayer(s, s.player, 'storm')
    return false
  })
}

function nextPack(s) {
  // Later waves arrive in clusters. Keep the table's average interval between spawns.
  const count = Math.min(s.queue.length, s.wave < 3 ? 1 : s.wave < 6 ? 2 : 3)
  for (let i = 0; i < count; i++) spawn(s, s.queue.shift())
  s.nextSpawn += s.plan.gap * count
}

export function step(s, input = {}, dt = RULES.step) {
  if (s.phase === 'countdown') {
    s.count = Math.max(0, s.count - dt)
    if (s.count > 1e-8) return
    s.phase = 'playing'
  }
  if (s.phase !== 'playing') return
  s.time += dt
  if (s.course) {
    control(s, input, dt)
    runCourse(s, dt)
    return
  }
  s.chainTime = Math.max(0, s.chainTime - dt)
  if (s.chainTime < 1e-8) s.chain = 0
  s.freeze = Math.max(0, s.freeze - dt)
  s.nextSpawn -= dt
  if (s.nextSpawn <= 0 && s.queue.length) nextPack(s)
  updatePower(s, input, dt)
  control(s, input, dt)
  updatePresses(s, dt)
  updateStars(s, dt)
  blizzard(s, dt)
  if (s.phase === 'lost') return
  updateShots(s, dt)
  if (s.phase === 'lost') return
  for (const e of s.enemies) {
    updateEnemy(s, e, dt)
    if (s.phase === 'lost') return
  }
  if (!s.queue.length && !s.enemies.length) {
    s.score += RULES.points.wave
    if (!s.waveHits) {
      s.flawless++
      s.score += RULES.points.flawless
      s.bonus += RULES.points.flawless
    }
    s.shards = []
    s.snowfall = []
    s.balls = []
    if (s.gauntlet && s.wave < waves.finish) {
      const hp = s.player.hp
      s.chapter++
      s.wave = CHAPTERS[s.chapter].last - 1
      beginWave(s)
      s.player.hp = hp
      event(s, 'clear', tree)
      return
    }
    if (s.wave === waves.finish || s.practice) s.phase = 'victory'
    else offer(s)
    event(s, s.phase === 'victory' ? 'midnight' : 'clear', tree)
  }
}
