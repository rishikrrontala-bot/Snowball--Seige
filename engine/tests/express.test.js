import test from 'node:test'
import assert from 'node:assert/strict'
import { newRun, advance, trails, retry, readRecords, updateRecord } from '../src/express.js'

// The test driver can only press or hold the action button. All movement,
// collisions, rewards and respawns are handled by the normal simulation.
function pilot(s) {
  const near = s.route.objects.filter((o) => o.x > s.x - 1)
  let press = false,
    held = false
  const boss = s.fight?.boss
  if (boss?.hp) {
    const wave = s.fight.dangers.find((o) => o.x >= s.x && o.x - s.x < -o.vx * 0.3)
    if (wave) {
      if (s.mode === 'flip') press = wave.y > 270 ? s.gravity > 0 : s.gravity < 0
      else press = wave.y > 350 && s.grounded
    }
  } else if (s.mode === 'run' || s.mode === 'boots') {
    const danger = near.find((o) =>
      ['gate', 'spring', 'mint', 'ice', 'crate', 'hare', 'fox', 'gap'].includes(o.kind),
    )
    if (danger && !['gate', 'spring'].includes(danger.kind)) {
      const x = danger.x + (danger.kind === 'gap' ? Math.min(56, danger.width / 2) : 0)
      press = s.grounded && x - s.x < s.speed * 0.39
      if (s.mode === 'boots' && danger.kind === 'gap') press = s.grounded && danger.x - s.x < 24
    }
    if (
      s.mode === 'boots' &&
      !s.grounded &&
      s.fight.airJump &&
      s.vy > 140 &&
      s.route.objects.some((o) => o.kind === 'gap' && s.x > o.x && s.x < o.x + o.width)
    )
      press = true
  } else if (s.mode === 'flip') {
    const danger = near.find((o) => ['gate', 'ice', 'crate', 'mint'].includes(o.kind))
    if (danger && danger.kind !== 'gate' && danger.x - s.x < s.speed * 0.68)
      press = danger.ceiling || danger.y < 270 ? s.gravity < 0 : s.gravity > 0
  } else {
    const spire = near.find((o) => ['spire', 'gate'].includes(o.kind))
    let target = 270
    if (spire?.kind === 'spire') {
      const other = near.find((o) => o.kind === 'spire' && o.x === spire.x && !o.ceiling)
      target = (540 + spire.height - other.height) / 2
    }
    held = s.y + s.vy * 0.17 > target
  }
  return [press, held, Boolean(s.fight)]
}

function finish(s) {
  for (let i = 0; i < 10000 && s.phase === 'riding'; i++) advance(s, ...pilot(s))
  const detail = s.route.title + ' at ' + Math.round(s.x) + ' ' + (s.reason || s.gifts)
  assert.equal(s.phase, 'delivered', detail)
  assert.equal(s.gifts.length, 3, detail)
  if (s.fight) assert.equal(s.fight.defeated, s.route.targets, detail)
}
for (const route of trails.filter((r) => !r.starfall)) {
  test(route.title + ' supports all gifts, both checkpoints and a normal-mode record', () => {
    const s = newRun(route, true)
    const flags = []
    for (let n = 0; n < 10000 && s.phase === 'riding'; n++) {
      advance(s, ...pilot(s))
      if (s.saved && !flags.some((c) => c.saved === s.saved)) flags.push(retry(s))
    }
    assert.equal(flags.length, 2, s.route.title + ' at ' + s.x + ' ' + s.reason)
    assert.equal(s.phase, 'delivered', s.route.title + ' at ' + s.x + ' ' + s.reason)
    for (const c of flags) finish(c)
    const r = readRecords(null)
    updateRecord(r, s)
    assert.ok(r.every((e) => e.distance === 0))
    const normal = newRun(route)
    finish(normal)
    assert.equal(normal.saved, null)
    updateRecord(r, normal)
    const saved = readRecords(JSON.stringify(r))
    assert.deepEqual(saved[trails.indexOf(route)], {
      finished: true,
      gifts: 3,
      distance: 100,
      ...(route.battle ? { defeated: route.targets } : {}),
    })
  })
}
test('missing a jump causes a crash and retry resets the attempt', () => {
  const s = newRun(trails[0])
  for (let i = 0; i < 500; i++) advance(s)
  assert.equal(s.phase, 'crashed')
  assert.equal(s.reason, 'Caught the ice')
  assert.deepEqual(retry(s), newRun(trails[0]))
})
test('all eighteen regions are unique and invalid local records are bounded', () => {
  assert.equal(new Set(trails.map((t) => t.region)).size, 18)
  assert.equal(readRecords('bad json').length, 18)
  assert.deepEqual(readRecords('[{"gifts":19,"distance":-3}]')[0], {
    finished: false,
    gifts: 3,
    distance: 0,
  })
})

test('a six-route save survives the new timetable, including previous gold stamps', () => {
  const old = Array.from({ length: 6 }, (_, i) => ({
    finished: i < 2,
    gifts: i < 2 ? 3 : 0,
    distance: i < 2 ? 100 : 37,
  }))
  const imported = readRecords(JSON.stringify(old))
  assert.deepEqual(imported.slice(0, 6), old)
  assert.ok(imported.slice(6).every((row) => row.defeated === 0 && !row.finished))
  assert.equal(
    readRecords(JSON.stringify([...old, { defeated: 10000 }]))[6].defeated,
    trails[6].targets,
  )
})

test('idle deliveries collide with a toy, holding X defeats it without editing the route', () => {
  const course = trails[6]
  const passive = newRun(course)
  const active = newRun(course)
  for (let i = 0; i < 321; i++) {
    advance(passive)
    advance(active, false, false, true)
  }
  assert.equal(passive.phase, 'crashed')
  assert.equal(active.phase, 'riding')
  assert.equal(active.fight.defeated, 2)
  assert.equal(newRun(course).fight.foes[0].hp, 1)
})

test('a single globe blocks one collision and breaks, then the next hit counts', () => {
  const s = newRun({
    ...trails[6],
    objects: [
      { kind: 'globe', x: 100, y: 395 },
      { kind: 'mint', x: 300, y: 406, travel: 0 },
      { kind: 'mint', x: 700, y: 406, travel: 0 },
    ],
  })
  while (s.x < 130) advance(s)
  assert.ok(s.fight.shield)
  while (s.x < 330 && s.phase === 'riding') advance(s)
  assert.equal(s.phase, 'riding')
  assert.equal(s.fight.shield, false)
  for (let i = 0; i < 280; i++) advance(s)
  assert.equal(s.reason, 'Clipped a peppermint wheel')
})

test('one jump cannot cross the long cookie pit and boots grant exactly one extra jump', () => {
  const s = newRun(trails[7])
  for (let i = 0; i < 1000 && s.phase === 'riding'; i++) {
    const [press, hold, throwing] = pilot(s)
    advance(s, press && s.grounded, hold, throwing)
  }
  assert.equal(s.phase, 'crashed')
  assert.equal(s.reason, 'Fell into the snow')
  const normal = newRun(trails[7])
  for (let n = 0; n < 700 && normal.fight.airJump; n++) advance(normal, ...pilot(normal))
  const v = normal.vy
  assert.ok(v < 0)
  advance(normal, true, false, true)
  assert.ok(normal.vy > v)
})

test('checkpoint state restores enemy health, shield, snowballs and pickups independently', () => {
  const s = newRun(trails[6], true)
  for (let i = 0; i < 2000 && !s.saved; i++) advance(s, ...pilot(s))
  const snapshot = retry(s)
  assert.ok(snapshot.fight.shield)
  const again = retry(s)
  for (let i = 0; i < 600; i++) advance(again, ...pilot(again))
  assert.notDeepEqual(again.fight, snapshot.fight)
  assert.deepEqual(retry(again).fight, snapshot.fight)
  assert.notEqual(again.fight.foes, snapshot.fight.foes)
})

test('a hovering bauble telegraphs and releases one berry if it survives', () => {
  const bat = trails[6].objects.find((o) => o.kind === 'bat')
  const s = newRun({ ...trails[6], objects: [{ ...bat, x: 400 }] })
  for (let i = 0; i < 80; i++) advance(s)
  assert.equal(s.fight.dangers.length, 1)
  assert.equal(s.fight.dangers[0].kind, 'berry')
  assert.equal(s.fight.foes[0].fired, true)
  for (let i = 0; i < 160; i++) advance(s)
  assert.equal(s.reason, 'Hit by a holly berry')
})

for (const route of trails.filter((r) => r.boss && !r.starfall)) {
  test(route.boss.name + ' stops scrolling and can defeat a player who ignores the warning', () => {
    const s = newRun(route)
    for (let n = 0; n < 6000 && !s.fight.boss && s.phase === 'riding'; n++) {
      const [jump, glide] = pilot(s)
      advance(s, jump, glide, s.x < route.boss.start - 80)
    }
    assert.equal(s.speed, 0)
    const x = s.x
    let warned = false
    for (let n = 0; n < 1300 && s.phase === 'riding'; n++) {
      advance(s)
      if (s.fight.boss.shielded) warned = true
    }
    assert.ok(warned)
    assert.equal(s.x, x)
    assert.equal(s.phase, 'crashed')
    assert.ok(s.reason.includes(route.boss.name))
    assert.equal(s.fight.boss.hp, route.boss.hp)
  })
}
