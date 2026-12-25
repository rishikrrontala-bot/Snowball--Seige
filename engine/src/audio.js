// Small original chimes. Never initialize the synth until the player opts in.
const notes = {
  metronome: [195],
  carol0: [523.25],
  carol1: [587.33],
  carol2: [659.26],
  carol3: [698.46],
  carol4: [783.99],
  carol5: [880],
  power: [659, 988, 1319, 1976],
  bossDown: [523, 784, 988, 1319],
  bounce: [247, 494],
  slam: [185, 123, 82],
  rage: [220, 255, 290],
  warning: [380, 330],
  impact: [160, 105],
  throw: [610, 430],
  puff: [275],
  defeat: [540, 790],
  hurt: [200, 140, 90],
  dash: [460, 750, 990],
  perfect: [784, 1175, 1568],
  star: [880, 1320],
  clear: [523, 659, 784, 1047],
  pulse: [155, 117, 155],
  freeze: [988, 1175, 1480, 1976],
  pick: [660, 880],
  midnight: [523, 659, 784, 1047, 1318, 1568, 2093],
}
let context, master
export function soundEnabled(on) {
  if (on && !context) {
    context = new AudioContext()
    master = context.createGain()
    master.connect(context.destination)
  }
  if (!context) return
  master.gain.value = on ? 0.19 : 0
  if (on) context.resume()
}
export function play(name) {
  if (!master?.gain.value || !notes[name]) return
  const short = ['metronome', 'throw', 'puff', 'dash', 'defeat'].includes(name)
  notes[name].forEach((f, i) => {
    const tone = context.createOscillator(),
      env = context.createGain()
    const t = context.currentTime + i * (short ? 0.028 : 0.087)
    tone.type = name === 'hurt' || name === 'pulse' ? 'triangle' : 'sine'
    tone.frequency.value = f
    env.gain.setValueAtTime(0.00001, t)
    env.gain.exponentialRampToValueAtTime(short ? 0.21 : 0.48, t + 0.008)
    env.gain.exponentialRampToValueAtTime(0.00001, t + (short ? 0.085 : 0.52))
    tone.connect(env).connect(master)
    tone.start(t)
    tone.stop(t + 0.55)
  })
}
