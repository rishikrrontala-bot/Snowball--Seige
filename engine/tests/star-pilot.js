// A binary button driver. It has the same two inputs as a touchscreen.
import { upcoming, starClock } from '../src/starfall.js'
export function driver(s) {
  const f = s.fight
  const mark = upcoming(s)[0]
  const ahead = mark ? mark.t - starClock(s) : Infinity
  if (s.mode === 'chime') return [ahead < 0.018, false]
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
