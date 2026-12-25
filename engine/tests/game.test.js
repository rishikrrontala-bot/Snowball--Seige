import test from 'node:test'
import assert from 'node:assert/strict'
import {
  newGame,
  wavePlan,
  step,
  choose,
  endless,
  togglePause,
  UPGRADES,
  RULES,
  blocked,
  multiplier,
  dashCooldown,
} from '../src/game.js'

function seed(n) {
  return () => (n = (n * 16807) % 2147483647) / 2147483647
}
function frames(s, n, controls) {
  for (let i = 0; i < n; i++) step(s, controls)
}
function playing(n = 14) {
  const s = newGame(seed(n))
  frames(s, 180)
  return s
}
function enemy(s, props) {
  return { ...s.enemies[0], kind: 'snowman', x: 350, y: 340, hp: 1, speed: 0, ...props }
}
function focus(s) {
  s.queue = []
  s.enemies = [enemy(s, { x: 116, y: 110 })]
  return s
}

test('ten waves follow the three chapters and the endless spawn rate is bounded', () => {
  const actual = Array.from({ length: 10 }, (_, i) => {
    const w = wavePlan(i + 1)
    return [w.snowmen, w.penguins, w.bossHP]
  })
  assert.deepEqual(actual, [
    [8, 0, 0],
    [11, 0, 0],
    [6, 1, 12],
    [14, 3, 0],
    [14, 6, 0],
    [7, 4, 26],
    [16, 10, 0],
    [17, 12, 0],
    [19, 13, 0],
    [10, 7, 50],
  ])
  assert.equal(wavePlan(100).gap, 0.35)
  assert.equal(wavePlan(13).bossHP, 18)
})

test('the countdown and playing phases freeze exactly on pause', () => {
  const s = newGame()
  for (const phase of ['countdown', 'playing']) {
    assert.equal(s.phase, phase)
    togglePause(s)
    const snapshot = JSON.stringify(s)
    frames(s, 300, { x: 1, fire: true })
    assert.equal(snapshot, JSON.stringify(s))
    togglePause(s)
    frames(s, 180)
  }
})

test('diagonals have equal speed, dash and movement stay inside the arena', () => {
  const s = focus(playing())
  const p = s.player
  frames(s, 15, { x: 1, y: 1 })
  assert.ok(Math.abs(Math.hypot(p.x - 480, p.y - 378) - 55) < 1e-6)
  frames(s, 90, { x: 1, dash: true })
  assert.ok(p.x < 928 && p.recharge > 0)
  assert.equal(s.events.filter((e) => e.type === 'dash').length, 1)
})

test('tree stops movement and a shot, but snowmen can get around it', () => {
  const s = playing(),
    p = s.player
  s.queue = []
  s.enemies = [enemy(s, { x: 480, y: 145, speed: 65 })]
  assert.equal(blocked(p, s.enemies[0]), true)
  frames(s, 32, { y: -1, fire: true, target: { x: 480, y: 145 } })
  assert.ok(p.y >= RULES.tree.y + RULES.tree.r + p.r)
  assert.equal(s.score, 0)
  frames(s, 480)
  assert.ok(p.hp < 3)
})

test('penguin commits to its slide and repaths around the tree', () => {
  const s = playing()
  s.queue = []
  s.enemies = [enemy(s, { kind: 'penguin', x: 480, y: 140, speed: 135, r: 13 })]
  frames(s, 39)
  const locked = s.enemies[0].heading
  frames(s, 20, { x: 1 })
  assert.equal(s.enemies[0].heading, locked)
  frames(s, 500)
  assert.ok(s.player.hp < 3)
})

test('simultaneous hits cost one heart and another only after safety expires', () => {
  const s = playing()
  const e = enemy(s, { x: s.player.x, y: s.player.y, speed: 65 })
  s.enemies = [e, { ...e }]
  frames(s, 55)
  assert.equal(s.player.hp, 2)
  frames(s, 10)
  assert.equal(s.player.hp, 1)
  frames(s, 70)
  assert.equal(s.phase, 'lost')
  assert.equal(s.player.hp, 0)
  assert.equal(newGame().player.hp, 3)
})

test('one snowball produces a single kill, a wave bonus and distinct eligible choices', () => {
  const s = playing()
  s.queue = []
  s.enemies = [enemy(s, { x: 560, y: 378 })]
  s.levels.triple = 1
  frames(s, 60, { fire: true, target: s.enemies[0] })
  assert.equal(s.score, 10 + RULES.points.wave + RULES.points.flawless)
  assert.equal(s.flawless, 1)
  assert.equal(s.phase, 'upgrade')
  assert.equal(s.options.length, 3)
  assert.equal(new Set(s.options).size, 3)
  assert.ok(!s.options.includes('triple') && !s.options.includes('cocoa'))
  const key = s.options[0]
  choose(s, 0)
  choose(s, 0)
  assert.equal(s.levels[key], 1)
  assert.equal(s.wave, 2)
  assert.equal(s.phase, 'countdown')
})

test('triple throw, packing and quick hands stack while the cooldown gates fire', () => {
  const s = focus(playing())
  Object.assign(s.levels, { triple: 1, packed: 2, quick: 3 })
  frames(s, 2, { fire: true })
  assert.equal(s.balls.length, 3)
  assert.equal(s.balls[0].damage, 3)
  assert.ok(s.balls[0].r > RULES.throw.radius)
  assert.ok(s.balls[0].heading < 0 && s.balls[2].heading > 0)
  frames(s, 11, { fire: true })
  assert.equal(s.balls.length, 6)
})

test('boss at half health shields, fires, then splits before the wave can end', () => {
  const s = playing()
  s.plan = wavePlan(3)
  s.queue = []
  const b = enemy(s, { kind: 'boss', x: 648, y: 378, r: 32, hp: 7 })
  s.enemies = [b]
  frames(s, 32, { auto: true })
  assert.equal(b.hp, 6)
  assert.ok(b.shield > 0)
  frames(s, 62, { auto: true })
  assert.ok(s.events.some((e) => e.type === 'pulse'))
  s.levels.packed = 2
  for (let i = 0; i < 100 && !s.kills; i++) step(s, { auto: true })
  assert.equal(s.score, 200)
  assert.equal(s.enemies.length, 3)
  assert.equal(s.phase, 'playing')
})

test('collecting a third star cancels hostile projectiles and freezes a wave', () => {
  const s = playing(),
    e = s.enemies[0],
    pos = [e.x, e.y]
  s.stars = 2
  s.items = [{ x: s.player.x, y: s.player.y, life: 2 }]
  s.shards = [{ x: s.player.x, y: s.player.y, r: 5 }]
  frames(s, 90)
  assert.deepEqual([e.x, e.y], pos)
  assert.equal(s.stars, 0)
  assert.equal(s.shards.length, 0)
  assert.equal(s.player.hp, 3)
  assert.ok(s.freeze > 0)
})

test('blizzard locks the old position and allows a dodge', () => {
  for (const moving of [false, true]) {
    const s = focus(playing())
    s.wave = 3
    s.nextStorm = 0
    step(s)
    assert.equal(s.snowfall[0].x, s.player.x)
    frames(s, 100, { x: moving ? 1 : 0 })
    assert.equal(s.player.hp, moving ? 3 : 2)
  }
})

test('no empty upgrade deadlock in endless mode and cocoa stays conditional', () => {
  const s = playing()
  for (const [k, u] of Object.entries(UPGRADES)) if (k !== 'cocoa') s.levels[k] = u.max
  s.queue = []
  s.enemies = []
  step(s)
  assert.deepEqual(s.options, [])
  choose(s, 0)
  assert.equal(s.wave, 2)
  s.player.hp--
  s.queue = []
  s.enemies = []
  frames(s, 180)
  assert.deepEqual(s.options, ['cocoa'])
  choose(s, 0)
  assert.equal(s.player.hp, s.player.hearts)
})

test('a moving keyboard player can survive all ten waves and continue at eleven', () => {
  const s = newGame(seed(13))
  let dir = -1
  for (let frame = 0; frame < 18000 && s.phase !== 'victory'; frame++) {
    if (s.phase === 'upgrade') {
      const order = ['triple', 'quick', 'packed', 'warm', 'boots', 'cocoa', 'dash', 'magnet']
      if (s.player.hp < 3) order.unshift('warm', 'cocoa')
      choose(s, s.options.indexOf(order.find((key) => s.options.includes(key))))
    }
    if (s.player.x < 240) dir = 1
    if (s.player.x > 720) dir = -1
    step(s, { auto: true, x: dir, y: s.player.y < 380 ? 1 : s.player.y > 390 ? -1 : 0 })
    s.events = []
  }
  assert.equal(s.phase, 'victory')
  assert.equal(s.kills, 184)
  assert.equal(s.score - s.bonus, 3190)
  assert.ok(s.bonus > 0)
  assert.ok(s.bestChain >= 3)
  endless(s)
  choose(s, 0)
  assert.equal(s.wave, 11)
  assert.equal(s.endless, true)
})

test('standing still with auto-aim cannot bypass the blizzards', () => {
  const s = newGame(seed(5))
  for (let i = 0; i < 18000 && s.phase !== 'lost'; i++) {
    if (s.phase === 'upgrade') choose(s, 0)
    step(s, { auto: true })
    s.events = []
  }
  assert.equal(s.phase, 'lost')
  assert.ok(s.wave >= RULES.blizzard.starts && s.wave < 10)
})

function closeTarget(s) {
  const e = enemy(s, { x: s.player.x + 35, y: s.player.y })
  s.enemies.push(e)
  s.player.cooldown = 0
  step(s, { fire: true, target: e })
  step(s)
}

test('chain multiplier rises every three defeats, caps at four and times out', () => {
  const s = focus(playing())
  for (let i = 1; i <= 11; i++) {
    closeTarget(s)
    assert.equal(s.chain, i)
    assert.equal(multiplier(s), Math.min(4, 1 + Math.floor(i / 3)))
  }
  assert.equal(s.score, 20 + 60 + 90 + 120)
  assert.equal(s.bonus, s.score - 110)
  togglePause(s)
  frames(s, 180)
  assert.equal(s.chain, 11)
  togglePause(s)
  frames(s, 120)
  assert.equal(s.chain, 0)
  assert.equal(s.bestChain, 11)
  assert.equal(multiplier(s), 1)
})

test('getting hit breaks the combo and removes the flawless award, even after healing', () => {
  const s = focus(playing())
  closeTarget(s)
  closeTarget(s)
  s.enemies.push(enemy(s, { x: s.player.x, y: s.player.y }))
  step(s)
  assert.equal(s.chain, 0)
  assert.equal(s.waveHits, 1)
  assert.equal(s.lastHit, 'snowman')
  s.player.hp = s.player.hearts
  s.enemies = []
  step(s)
  assert.equal(s.flawless, 0)
  assert.equal(s.score, 70)
})

test('a dash through multiple enemies earns one bonus and a miss earns none', () => {
  const s = focus(playing())
  s.enemies.push(...[30, 50, 65].map((x) => enemy(s, { x: s.player.x + x, y: s.player.y })))
  frames(s, 15, { x: 1, dash: true })
  assert.equal(s.player.hp, 3)
  assert.equal(s.perfects, 1)
  assert.equal(s.score, RULES.points.perfect)
  assert.equal(s.events.filter((e) => e.type === 'perfect').length, 1)
  frames(s, 140)
  step(s, { dash: true, x: 1 })
  assert.equal(s.perfects, 1)
})

test('Quick Step and Star Magnet change cooldown and collection range', () => {
  const s = focus(playing())
  s.items = [{ x: s.player.x + 102, y: s.player.y, life: 12 }]
  frames(s, 15)
  assert.equal(s.stars, 0)
  s.levels.magnet = 1
  frames(s, 20)
  assert.equal(s.stars, 1)
  s.levels.dash = 2
  step(s, { dash: true, target: { x: s.player.x - 30, y: s.player.y } })
  assert.equal(s.player.recharge, dashCooldown(s))
  assert.ok(s.player.x < 480)
  assert.equal(dashCooldown(s), RULES.dash.cooldown * 0.75 ** 2)
})

test('Blizzard introduces armored snowmen, paired storms, and more dangerous bosses', () => {
  const s = newGame(seed(7), 'blizzard')
  assert.equal(s.mode, 'blizzard')
  assert.ok(s.plan.speed > wavePlan(1).speed)
  assert.ok(wavePlan(3, 'blizzard').bossHP > wavePlan(3).bossHP)
  frames(s, 180)
  frames(s, 105)
  frames(s, 8, { x: 1 })
  assert.ok(s.enemies.some((e) => e.kind === 'snowman' && e.hp === 2))
  assert.equal(s.snowfall.length, 2)
  const [a, b] = s.snowfall
  assert.ok(b.x > a.x && b.timer > a.timer)
  const locked = b.x
  frames(s, 15, { x: -1 })
  assert.equal(b.x, locked)
})

test('assisted aim ignores a shielded boss and picks a clear alternative', () => {
  const s = focus(playing())
  const p = s.player
  s.enemies = [
    enemy(s, { x: p.x + 65, y: p.y, kind: 'boss', shield: 0.8, hp: 6 }),
    enemy(s, { x: p.x - 110, y: p.y }),
  ]
  step(s, { auto: true })
  assert.ok(s.balls[0].x < p.x)
})
