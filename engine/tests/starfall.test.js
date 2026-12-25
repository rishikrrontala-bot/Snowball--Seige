import test from 'node:test'
import assert from 'node:assert/strict'
import { trails, newRun, advance, retry, updateRecord, readRecords } from '../src/express.js'
import { starRoutes, startEncounter, splitDuet, starClock, upcoming } from '../src/starfall.js'
import { driver } from './star-pilot.js'

function simulate(run, control = driver, until = () => false) {
  for (let i = 0; i < 12000 && run.phase === 'riding' && !until(run); i++)
    advance(run, ...control(run))
  return run
}

for (const route of starRoutes) {
  test(
    route.title + ' supports all gifts, enemies, both checkpoints and a persistent perfect run',
    () => {
      const regular = newRun(route)
      const r = readRecords(null)
      const check = (s) => {
        simulate(s)
        assert.equal(s.phase, 'delivered')
        assert.equal(s.fight.hp, 3)
        assert.equal(s.gifts.length, 3)
        assert.equal(s.fight.defeated, route.targets)
        assert.equal(s.fight.best, route.marks.length)
        if (route.boss) assert.equal(s.fight.boss.hp, 0)
      }
      check(regular)
      updateRecord(r, regular)
      assert.deepEqual(readRecords(JSON.stringify(r))[trails.indexOf(route)], {
        gifts: 3,
        finished: true,
        distance: 100,
        defeated: route.targets,
      })
      const training = newRun(route, true)
      const flags = []
      simulate(training, (s) => {
        if (s.saved && !flags.some((f) => f.saved === s.saved)) flags.push(retry(s))
        return driver(s)
      })
      assert.equal(flags.length, 2)
      for (const save of flags) check(save)
      const practice = readRecords(null)
      updateRecord(practice, training)
      assert.deepEqual(practice, readRecords(null))
    },
  )

  test(route.title + ' cannot be cleared by holding X or doing nothing', () => {
    const idle = simulate(newRun(route), () => [false, false, true])
    assert.equal(idle.phase, 'crashed')
    assert.equal(idle.fight.hp, 0)
    assert.equal(retry(idle).fight.hp, 3)
  })

  if (route.boss)
    test(
      route.boss.name + ' repeats missed attacks, then accepts a recovery and a full clear',
      () => {
        const r = newRun(route, true)
        simulate(r, driver, (s) => Boolean(s.fight.boss))
        const snap = retry(r)
        assert.equal(snap.fight.boss.hp, route.boss.hp)
        const missed = simulate(
          r,
          () => [false, false],
          (s) => Boolean(s.fight.counter),
        )
        assert.equal(missed.fight.hp, 2)
        const block = missed.x,
          life = missed.fight.boss.hp
        for (let i = 0; i < 28; i++) advance(missed)
        assert.equal(missed.x, block)
        assert.equal(missed.fight.boss.hp, life)
        assert.ok(starClock(missed) > block)
        simulate(missed)
        assert.equal(missed.phase, 'delivered')
        assert.equal(missed.fight.hp, 2)
        assert.equal(missed.fight.boss.hp, 0)
        assert.equal(snap.fight.hp, 3)
        assert.equal(snap.fight.boss.hp, route.boss.hp)
        const practice = startEncounter(newRun(route, true), () => {})
        assert.equal(practice.encounterOnly, true)
        assert.equal(practice.fight.boss.hp, route.boss.hp)
        simulate(practice)
        assert.equal(practice.phase, 'delivered')
        assert.deepEqual(practice.gifts, [])
      },
    )
}

test('a twelve-route profile keeps previous medals and enemy counts', () => {
  const old = trails.slice(0, 12).map((r) => ({
    ...(r.battle ? { defeated: r.targets } : {}),
    gifts: 3,
    finished: true,
    distance: 100,
  }))
  const restored = readRecords(JSON.stringify(old))
  assert.deepEqual(restored.slice(0, 12), old)
  assert.ok(restored.slice(12).every((r) => r.distance === 0 && !r.finished && !r.defeated))
})

test('a hold changes the ray altitude while the rocket needs a new tap', () => {
  const ray = newRun(starRoutes[1]),
    rocket = newRun(starRoutes[4])
  for (let i = 0; i < 100; i++) {
    advance(ray, i === 0, true)
    advance(rocket, i === 0, true)
  }
  assert.ok(ray.y < 150)
  assert.ok(rocket.y > 300)
  advance(rocket, true, true)
  assert.ok(rocket.vy < 0)
})

test('chime input respects the timing window, gaps and gift count', () => {
  const s = newRun(starRoutes[2])
  simulate(
    s,
    () => [false, false],
    () => upcoming(s)[0].t - s.x < 0.27,
  )
  advance(s, true, true)
  assert.equal(s.fight.hp, 2)
  simulate(s)
  assert.equal(s.phase, 'delivered')
  assert.equal(s.fight.defeated, s.route.targets - 1)
  assert.equal(s.gifts.length, 3)
})

test('the duet changes tracks and the summit visits every mode with four distinct boss phases', () => {
  const seen = new Set(),
    bossModes = []
  const s = newRun(starRoutes[5])
  let split = false
  simulate(s, (run) => {
    seen.add(run.mode)
    if (splitDuet(run)) split = true
    if (run.fight.boss) bossModes[run.fight.boss.act] = run.mode
    return driver(run)
  })
  assert.ok(split)
  assert.equal(seen.size, 5)
  assert.deepEqual(bossModes, ['sled', 'duet', 'dive', 'chime'])
})
