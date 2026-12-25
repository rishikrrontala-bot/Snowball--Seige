// A course is made of ordered star centers. Wall-clock time is never used here.
export const courses = [
  {
    id: 'lantern',
    name: 'Lantern Loop',
    chapter: 0,
    limit: 24,
    gold: 11,
    route: [
      [310, 400],
      [120, 275],
      [235, 105],
      [520, 105],
      [815, 170],
      [835, 390],
      [580, 425],
    ],
    pads: [
      [155, 170],
      [640, 120],
    ],
    hazards(t) {
      return [
        [310, 260 + 126 * Math.sin(2 * t), 17],
        [690, 268 + 130 * Math.cos(2 * t), 17],
      ]
    },
  },
  {
    id: 'mirror',
    name: 'Mirror Pass',
    chapter: 1,
    limit: 27,
    gold: 13,
    route: [
      [280, 400],
      [160, 210],
      [753, 128],
      [810, 340],
      [290, 146],
      [142, 366],
      [510, 420],
    ],
    portals: [
      [
        [170, 105],
        [757, 222],
      ],
      [
        [773, 417],
        [337, 232],
      ],
    ],
    hazards(t) {
      return [
        [261 + 141 * Math.cos(t * 2), 270, 19],
        [699 + 141 * Math.sin(t * 2), 270, 19],
      ]
    },
  },
  {
    id: 'express',
    name: 'Box Express',
    chapter: 2,
    limit: 30,
    gold: 14,
    route: [
      [191, 388],
      [120, 156],
      [409, 145],
      [795, 143],
      [838, 380],
      [616, 387],
      [285, 242],
      [685, 249],
    ],
    portals: [
      [
        [168, 260],
        [848, 263],
      ],
    ],
    pads: [
      [284, 152],
      [725, 388],
    ],
    hazards(t) {
      return Array.from({ length: 5 }, (_, i) => [154 + 160 * i, 267 + 145 * Math.sin(t * 2.3 + i * 1.6), 15])
    },
  },
]
function point(p) {
  return (
    Array.isArray(p) &&
    p.length >= 2 &&
    p.slice(0, 2).every(Number.isFinite) &&
    p[0] >= 46 &&
    p[0] <= 914 &&
    p[1] >= 57 &&
    p[1] <= 487 &&
    Math.hypot(p[0] - 480, p[1] - 270) > 58
  )
}
export function validCourse(c) {
  return (
    !!c &&
    typeof c.id === 'string' &&
    /^[a-z][a-z0-9-]{0,23}$/.test(c.id) &&
    typeof c.name === 'string' &&
    /^[a-zA-Z0-9 '!-]{1,24}$/.test(c.name) &&
    [0, 1, 2].includes(c.chapter) &&
    Number.isFinite(c.limit) &&
    Number.isFinite(c.gold) &&
    c.gold > 0 &&
    c.limit >= c.gold &&
    Array.isArray(c.route) &&
    c.route.length >= 2 &&
    c.route.every(point) &&
    Array.isArray(c.pads ?? []) &&
    (c.pads ?? []).every(point) &&
    Array.isArray(c.portals ?? []) &&
    (c.portals ?? []).every((pair) => Array.isArray(pair) && pair.length === 2 && pair.every(point)) &&
    (!c.hazards || typeof c.hazards === 'function')
  )
}
export function setCourse(s, course) {
  s.course = course
  s.queue = []
  s.total = course.route.length
  s.penalty = 0
  s.boost = 0
  s.portalLock = false
  s.padLock = false
  s.hazards = []
  s.levels.boots = 0
  s.levels.dash = 1
  s.rank = 0
}
export const elapsedTime = (s) => s.time + (s.penalty || 0)
export function medal(c, seconds) {
  return seconds <= c.gold ? 'Gold' : seconds <= (c.gold + c.limit) / 2 ? 'Silver' : 'Bronze'
}
export function runCourse(s, dt) {
  const c = s.course,
    p = s.player
  const close = ([x, y], r) => Math.hypot(x - p.x, y - p.y) <= r
  const cue = (type) => s.events.push({ type, x: p.x, y: p.y })
  s.boost = Math.max(0, s.boost - dt)
  const pad = c.pads?.some((q) => close(q, 23))
  if (pad && !s.padLock) {
    s.boost = 0.85
    p.recharge = 0
    cue('dash')
  }
  s.padLock = pad
  const pair = c.portals?.find((pair) => pair.some((q) => close(q, 22)))
  if (pair && !s.portalLock) {
    cue('puff')
    const exit = close(pair[0], 22) ? pair[1] : pair[0]
    p.x = exit[0]
    p.y = exit[1]
    p.vx = p.vy = p.dash = 0
    cue('power')
  }
  s.portalLock = !!pair
  const hazards = c.hazards?.(s.time, s.cleared)
  s.hazards = Array.isArray(hazards)
    ? hazards.filter(
        (q) => Array.isArray(q) && q.length === 3 && q.every(Number.isFinite) && q[2] > 0 && q[2] < 200,
      )
    : []
  if (!p.safe && s.hazards.some((q) => close(q, p.r + q[2]))) {
    s.penalty += 2
    p.safe = 1
    p.hurt = 0.24
    cue('hurt')
  }
  if (elapsedTime(s) > c.limit) {
    s.phase = 'lost'
    s.lastHit = 'clock'
  } else if (close(c.route[s.cleared], 26)) {
    s.cleared++
    cue('star')
    if (s.cleared === s.total) {
      s.phase = 'victory'
      cue('midnight')
    }
  }
}
