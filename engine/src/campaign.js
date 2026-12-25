// The campaign route doubles as the order of the endless rotation.
export const CHAPTERS = [
  {
    id: 'square',
    name: 'Holly Square',
    first: 1,
    last: 3,
    boss: 'Frostbite',
    hp: 12,
    tactic: 'Hide behind the tree when the red ring closes.',
    terrain: 'Use the tree for cover.',
    skill: 'Snowburst',
    icon: 'ball',
    description: 'Blast nearby enemies and clear red shots.',
    kit: {},
  },
  {
    id: 'lake',
    name: 'Aurora Lake',
    first: 4,
    last: 6,
    boss: 'King Flipper',
    hp: 26,
    tactic: 'Sidestep the striped lane. Watch the rebound!',
    terrain: 'Ice carries you forward. Snow stops the slide.',
    skill: 'Flurry',
    icon: 'bolt',
    description: 'Throw twice as fast for 4 seconds.',
    kit: { packed: 1, quick: 1, boots: 1 },
  },
  {
    id: 'works',
    name: 'Toy Works',
    first: 7,
    last: 10,
    boss: 'Captain Clockwork',
    hp: 50,
    tactic: 'Leave the red tracks before the presses slam.',
    terrain: 'Ride the two moving belts in opposite directions.',
    skill: 'Tin Guard',
    icon: 'heart',
    description: 'Block all damage for 3 seconds.',
    kit: { packed: 1, quick: 2, triple: 1, warm: 1, boots: 1 },
  },
]
export function chapterFor(wave) {
  return CHAPTERS[(wave <= 10 ? CHAPTERS.findIndex((c) => wave <= c.last) : Math.floor((wave - 11) / 3)) % 3]
}
export const ice = [
  { x: 255, y: 265, rx: 147, ry: 180 },
  { x: 705, y: 275, rx: 147, ry: 180 },
]
export const belts = [
  { x: 85, y: 151, w: 790, h: 54, dir: 1 },
  { x: 85, y: 389, w: 790, h: 54, dir: -1 },
]
export const onIce = (p) => ice.some((z) => ((p.x - z.x) / z.rx) ** 2 + ((p.y - z.y) / z.ry) ** 2 < 1)
export const beltSpeed = (p) =>
  84 * (belts.find((b) => Math.abs(p.y - b.y) < b.h / 2 && p.x >= b.x && p.x <= b.x + b.w)?.dir || 0)

const limit = (n, max) => (Number.isSafeInteger(n) ? Math.min(max, Math.max(0, n)) : 0)
export function readProfile(raw) {
  let p
  try {
    p = JSON.parse(raw)
  } catch {}
  const ranks = CHAPTERS.map((_, i) => limit(p?.ranks?.[i], 3))
  const selected = limit(p?.selected, 2)
  return {
    bells: limit(p?.bells, 999999),
    ranks,
    selected: ranks[selected] ? selected : ranks.findIndex(Boolean),
    classic: limit(p?.classic, 10),
    blizzard: limit(p?.blizzard, 10),
    perfect: limit(p?.perfect, 1023),
    wins: limit(p?.wins, 999999),
  }
}
export const price = (rank) => (rank === 1 ? 8 : rank === 2 ? 16 : 0)
export const cooldown = (rank) => [0, 16, 12, 9][rank]
export function improve(profile, i) {
  const cost = price(profile.ranks[i])
  if (!cost || profile.bells < cost) return false
  profile.bells -= cost
  profile.ranks[i]++
  profile.selected = i
  return true
}
export function award(profile, s) {
  if (s.practice || s.gauntlet || s.course || s.reward || !['upgrade', 'victory'].includes(s.phase)) return
  const boss = !!s.plan.bossHP
  const bells = 1 + (boss ? 3 : 0) + (s.waveHits ? 0 : 1) + (s.mode === 'blizzard' ? 1 : 0)
  const i = CHAPTERS.indexOf(s.map)
  const unlock = boss && !profile.ranks[i]
  profile.bells = Math.min(999999, profile.bells + bells)
  if (unlock) {
    profile.ranks[i] = 1
    profile.selected = i
    s.power = i
    s.rank = 1
  }
  if (s.wave === 10) profile.wins++
  profile[s.mode] = Math.min(10, Math.max(profile[s.mode], s.wave))
  if (!s.waveHits && s.wave <= 10) profile.perfect |= 1 << (s.wave - 1)
  s.reward = { bells, unlock }
}
