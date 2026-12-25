import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, step, togglePause, choose, endless } from '../src/game.js'
import { readProfile, chapterFor, award, improve } from '../src/campaign.js'
import { courses, validCourse, medal } from '../src/rush.js'

function run(opts = {}, mode = 'classic') {
  const s = newGame(() => 0.16, mode, opts)
  s.count = 0
  step(s)
  return s
}
function frames(s, n, keys = {}) {
  for (let i = 0; i < n; i++) step(s, keys)
}
function powerProfile(selected) {
  return { ...readProfile(null), selected, ranks: [1, 1, 1] }
}
test('route repeats with one boss every third endless wave', () => {
  assert.deepEqual(
    [1, 3, 4, 6, 7, 10, 11, 14, 17, 20].map((n) => chapterFor(n).id),
    ['square', 'square', 'lake', 'lake', 'works', 'works', 'square', 'lake', 'works', 'square'],
  )
})
test('ice carries velocity after release, with instant braking on dry snow', () => {
  const s = run({ chapter: 1 })
  Object.assign(s.player, { x: 240, y: 220 })
  frames(s, 15, { x: 1 })
  const x = s.player.x
  frames(s, 5)
  assert.ok(s.player.x > x + 5)
  s.player.x = 450
  frames(s, 4)
  assert.equal(s.player.x, 450)
})
test('conveyors carry a stationary player in opposite directions', () => {
  const s = run({ chapter: 2 })
  Object.assign(s.player, { x: 200, y: 151 })
  frames(s, 20)
  assert.ok(Math.abs(s.player.x - 228) < 0.01)
  s.player.y = 389
  frames(s, 20)
  assert.ok(Math.abs(s.player.x - 200) < 0.01)
})
test('King Flipper locks, freezes, ricochets and cannot fire a snow burst', () => {
  const s = run({ chapter: 1, practice: true }),
    e = s.enemies[0]
  e.pulse = 1
  Object.assign(e, { x: 830, y: 180 })
  Object.assign(s.player, { x: 885, y: 180 })
  step(s)
  assert.equal(e.lock.x, 885)
  const heading = e.heading
  s.freeze = 0.5
  const timer = e.pulse
  frames(s, 20, { y: 1 })
  assert.equal(e.pulse, timer)
  assert.equal(e.heading, heading)
  frames(s, 73, { y: 1 })
  assert.ok(e.charge > 0)
  frames(s, 10)
  assert.ok(Math.cos(e.heading) < 0)
  assert.equal(s.shards.length, 0)
})
test('Clockwork alternates lane directions and locks both axes when enraged', () => {
  const s = run({ chapter: 2, practice: true }),
    e = s.enemies[0]
  s.player.y = 280
  e.pulse = 1.1
  step(s)
  assert.ok(s.presses.length && s.presses.every((z) => z.column))
  const x = s.presses.map((z) => z.pos)
  frames(s, 20, { x: 1 })
  assert.deepEqual(
    s.presses.map((z) => z.pos),
    x,
  )
  frames(s, 70)
  assert.equal(s.player.hp, s.player.hearts)
  e.pulse = 1.1
  step(s)
  assert.ok(s.presses.length && s.presses.every((z) => !z.column))
  frames(s, 85)
  assert.equal(s.player.hp, s.player.hearts - 1)
  e.enraged = true
  e.pulse = 1.1
  step(s)
  assert.ok(s.presses.some((z) => z.column) && s.presses.some((z) => !z.column))
})
test('boss clears pay once, unlock a power and carry gear into the new chapter', () => {
  const s = run(),
    profile = readProfile(null)
  s.wave = 3
  s.plan.bossHP = 12
  s.queue = []
  s.enemies = []
  step(s)
  award(profile, s)
  award(profile, s)
  assert.equal(profile.bells, 5)
  assert.equal(profile.ranks[0], 1)
  assert.equal(profile.classic, 3)
  assert.equal(profile.blizzard, 0)
  assert.equal(s.power, 0)
  const pick = s.options[0]
  choose(s, 0)
  assert.equal(s.map.id, 'lake')
  assert.equal(s.levels[pick], 1)
  assert.equal(s.player.hp, s.player.hearts)
})
test('invalid saves have safe defaults, purchases charge the correct rank exactly once', () => {
  const p = readProfile('not JSON')
  assert.equal(p.selected, -1)
  assert.equal(improve(p, 0), false)
  const q = readProfile('{"ranks":[1,-1,90],"selected":1,"bells":24,"classic":12}')
  assert.deepEqual(q.ranks, [1, 0, 3])
  assert.equal(q.selected, 0)
  assert.equal(q.classic, 10)
  assert.ok(improve(q, 0))
  assert.equal(q.bells, 16)
  assert.ok(improve(q, 0))
  assert.equal(q.bells, 0)
  assert.equal(improve(q, 0), false)
  assert.deepEqual(readProfile(JSON.stringify(q)), q)
})
test('snowburst clears shots and nearby enemies, then respects cooldown', () => {
  const s = run({ profile: powerProfile(0) })
  Object.assign(s.enemies[0], { x: 570, y: 378 })
  s.shards = [{ x: 320, y: 290 }]
  step(s, { power: true })
  assert.equal(s.kills, 1)
  assert.equal(s.shards.length, 0)
  assert.equal(s.recharge, 16)
  frames(s, 10, { power: true })
  assert.ok(s.recharge < 16)
})
test('flurry doubles throw rate and guard prevents damage until expiry', () => {
  const s = run({ profile: powerProfile(1) })
  step(s, { power: true, fire: true })
  assert.equal(s.player.cooldown, 0.175)
  const g = run({ profile: powerProfile(2) })
  Object.assign(g.enemies[0], { x: g.player.x, y: g.player.y })
  step(g, { power: true })
  assert.equal(g.player.hp, 3)
  frames(g, 182)
  assert.equal(g.player.hp, 2)
})
test('practice, boss rush and timed courses leave campaign progress unchanged', () => {
  for (const options of [{ practice: true }, { gauntlet: true }, { course: courses[0] }]) {
    const s = run(options),
      p = readProfile(null)
    s.phase = 'victory'
    award(p, s)
    endless(s)
    assert.deepEqual(p, readProfile(null))
    assert.equal(s.phase, 'victory')
  }
})
test('Boss Rush spans three encounters, keeping lost health and the clock', () => {
  const s = run({ gauntlet: true })
  s.player.hp = 2
  for (const wave of [3, 6, 10]) {
    assert.equal(s.wave, wave)
    assert.equal(s.player.hp, 2)
    assert.equal(s.enemies[0].kind, 'boss')
    s.enemies = []
    s.queue = []
    step(s)
    if (wave !== 10) {
      assert.equal(s.phase, 'countdown')
      s.count = 0
      step(s)
    }
  }
  assert.equal(s.phase, 'victory')
  assert.ok(s.time > 0.08)
})
test('each course has reachable targets, a valid timer and distinct medal ranges', () => {
  for (const c of courses) {
    assert.ok(validCourse(c))
    assert.equal(medal(c, c.gold), 'Gold')
    assert.equal(medal(c, c.gold + 0.1), 'Silver')
    assert.equal(medal(c, c.limit), 'Bronze')
    const s = run({ course: c })
    assert.equal(s.enemies.length, 0)
    for (const [x, y] of c.route) {
      Object.assign(s.player, { x, y, vx: 0, vy: 0 })
      step(s)
    }
    assert.equal(s.phase, 'victory')
  }
  assert.equal(
    validCourse({
      ...courses[0],
      route: [
        [480, 270],
        [120, 240],
      ],
    }),
    false,
  )
})
test('pad grants a burst, portal waits for exit, hazards cost time and dash gives immunity', () => {
  const c = {
    ...courses[0],
    portals: [
      [
        [600, 320],
        [825, 320],
      ],
    ],
    pads: [[650, 320]],
    hazards: () => [[850, 320, 15]],
  }
  const s = run({ course: c })
  Object.assign(s.player, { x: 650, y: 320, recharge: 1 })
  step(s)
  assert.equal(s.player.recharge, 0)
  assert.ok(s.boost)
  s.player.x = 600
  step(s)
  assert.equal(s.player.x, 825)
  assert.equal(s.penalty, 2)
  frames(s, 4)
  assert.equal(s.player.x, 825)
  assert.equal(s.penalty, 2)
  s.player.safe = 0
  step(s, { x: 1, dash: true })
  assert.equal(s.penalty, 2)
  togglePause(s)
  const t = s.time
  frames(s, 30)
  assert.equal(s.time, t)
  togglePause(s)
  s.time = c.limit
  step(s)
  assert.equal(s.phase, 'lost')
})
