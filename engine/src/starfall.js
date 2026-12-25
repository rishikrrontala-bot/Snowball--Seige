// Starfall uses musical time. One unit of route distance is one second.
// The game clock, rather than a sound device or a timer, drives every cue.
export const instructions = {
  sled: 'Tap to cycle lanes  1 → 2 → 3 → 1',
  dive: 'Hold to rise · Release to dive',
  chime: 'Tap when the bell reaches the ring',
  duet: 'Tap to swap both skaters in or out',
  rocket: 'Tap for a burst · Coast to fall',
}
export const modeNames = {
  sled: 'Slalom',
  dive: 'Stingray',
  chime: 'Carol clash',
  duet: 'Mirror pair',
  rocket: 'Rocket boots',
}
export const accents = {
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

export const starRoutes = chapters.map(compile)

export function freshStars() {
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

export function starSample(s, which) {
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
export function startEncounter(s, remember) {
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

export function upcoming(s) {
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
export function splitDuet(s) {
  return s.mode === 'duet' && s.fight.boss?.act >= 1
}
export function swimmerHeight(mark, secondsLeft) {
  if (mark.stage < 1) return mark.value
  const drift = Math.min(1, Math.max(0, secondsLeft) * 1.35)
  return mark.value + drift * Math.sin(mark.index * 3 + secondsLeft * 3.5) * 39
}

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
export function starClock(s) {
  return s.fight.counter ? s.x + s.fight.recoveryTime : s.x
}

export function advanceStars(s, dt, pressed, held, remember) {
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
