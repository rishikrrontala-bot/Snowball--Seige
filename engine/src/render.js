import { createCast } from './cast.js'
import { createPlaces } from './places.js'
import { belts } from './campaign.js'
import { RULES } from './game.js'

const { tree } = RULES
const tau = 2 * Math.PI
export function createRenderer(k) {
  k.loadSprite('actors', './actors.png', { sliceX: 2, sliceY: 2 })
  k.loadSprite('square', './arena.png')
  const art = { ...createPlaces(k), ...createCast(k) }
  const v = k.vec2,
    colors = new Map()
  function color(code) {
    if (!colors.has(code)) colors.set(code, k.Color.fromHex(code))
    return colors.get(code)
  }
  function dot(x, y, radius, fill, opacity = 1) {
    k.drawCircle({ pos: v(x, y), radius, color: color(fill), opacity })
  }
  function ring(x, y, radius, stroke, width = 2, opacity = 1) {
    k.drawCircle({ pos: v(x, y), radius, fill: false, outline: { width, color: color(stroke) }, opacity })
  }
  function line(x, y, dx, dy, width, fill, opacity = 1) {
    k.drawLine({ p1: v(x, y), p2: v(x + dx, y + dy), width, color: color(fill), opacity })
  }
  function sprite(frame, x, y, size, opts = {}) {
    k.drawSprite({
      sprite: 'actors',
      frame,
      pos: v(Math.round(x), Math.round(y)),
      width: size,
      anchor: 'center',
      ...opts,
    })
  }
  function glint(x, y, size, fill) {
    line(x - size, y, size * 2, 0, size * 0.43, fill)
    line(x, y - size, 0, size * 2, size * 0.43, fill)
  }
  function star(x, y) {
    dot(x, y, 14, '#ffff9c', 0.35)
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5,
        r = i % 2 ? 5.4 : 11
      return v(x + r * Math.sin(a), y - r * Math.cos(a))
    })
    k.drawPolygon({ pts, color: color('#ffde28'), outline: { width: 2, color: color('#a6540d') } })
    glint(x - 2, y - 2, 3, '#fffeda')
  }
  function shadow(x, y, r) {
    k.drawEllipse({ pos: v(x, y), radiusX: r, radiusY: r * 0.34, color: color('#223984'), opacity: 0.33 })
  }
  function lantern(x, y) {
    dot(x, y, 29, '#ffdf87', 0.09)
    dot(x, y, 16, '#ffd273', 0.18)
    shadow(x, y + 12, 10)
    line(x, y - 2, 0, 14, 5, '#252951')
    line(x - 6, y + 12, 12, 0, 4, '#233269')
    line(x - 2, y + 2, 0, 9, 1, '#9574a0')
    line(x - 5, y - 5, 10, 0, 14, '#1c254b')
    line(x - 4, y - 5, 8, 0, 9, '#ff9e29')
    line(x - 2, y - 5, 4, 0, 7, '#fff9b3')
    line(x - 8, y - 12, 16, 0, 3, '#2a2151')
    line(x - 6, y - 15, 12, 0, 3, '#e4eeff')
    line(x - 3, y - 17, 6, 0, 3, '#f6f9ff')
  }
  let particles = [],
    prints = []
  function painted(name, frame, x, y, width, extra = {}) {
    k.drawSprite({
      sprite: name,
      frame,
      pos: v(Math.round(x), Math.round(y)),
      width,
      anchor: 'center',
      ...extra,
    })
  }
  function floor(s) {
    const id = s.map.id,
      t = s.time
    k.drawSprite({ sprite: id, width: 960, height: 540 })
    if (id === 'square') for (const x of [75, 885]) for (const y of [100, 445]) lantern(x, y)
    if (id === 'works')
      for (const b of belts) {
        for (let i = 0; i < 13; i++) {
          const x = b.x + 35 + ((i * 56 + ((t * 84 * b.dir) % 728) + 728) % 728)
          for (const sign of [-1, 1]) {
            line(x - 7 * b.dir, b.y + sign * 10, 12 * b.dir, -sign * 10, 4, '#f6bf6a', 0.8)
          }
        }
      }
    if (id === 'lake')
      for (let i = 0; i < 18; i++) {
        const r = 3 * Math.sin(t * 2.5 + i * 4)
        if (r > 0) glint(142 + ((i * 99) % 670), 96 + ((i * 57) % 360), r, '#dcffff')
      }
    for (const f of prints) {
      const c = id === 'works' ? '#643637' : '#295f9d'
      line(
        f.x,
        f.y + 16,
        Math.cos(f.angle) * (f.ice ? 21 : 6),
        Math.sin(f.angle) * (f.ice ? 21 : 6),
        f.ice ? 1.6 : 4,
        f.ice ? '#ffffff' : c,
        f.life * 0.28,
      )
    }
    for (const z of s.presses) {
      const x = z.column ? z.pos : 32,
        y = z.column ? 44 : z.pos
      const dx = z.column ? 0 : 895,
        dy = z.column ? 456 : 0
      line(x, y, dx, dy, 56, z.fired ? '#ffed8c' : '#c00b35', z.fired ? 0.82 : 0.36)
      const offset = Math.max(0, z.left / RULES.boss.warning) * 28
      for (const d of [-1, 1]) {
        line(x + (z.column ? d * 28 : 0), y + (!z.column ? d * 28 : 0), dx, dy, 3, '#980936')
        line(x + (z.column ? d * offset : 0), y + (!z.column ? d * offset : 0), dx, dy, 2, '#fff3c8')
      }
      for (let n = 9; n < dx + dy; n += 24) {
        line(x + (z.column ? -6 : n), y + (z.column ? n : -6), 12, 12, 3, '#ffb347', 0.95)
      }
    }
  }
  function chargePath(e) {
    const dx = Math.cos(e.heading),
      dy = Math.sin(e.heading)
    for (let n = 30; n <= (e.enraged ? 760 : 525); n += 19) {
      const x = e.x + n * dx,
        y = e.y + n * dy
      if (x < 34 || x > 926 || y < 44 || y > 497 || Math.hypot(x - 480, y - 270) < 76) break
      line(x, y, dx * 19, dy * 19, 65, '#d21959', 0.26)
      for (const w of [-31, 31]) {
        line(x + w * dy, y - w * dx, dx * 12, dy * 12, 3, '#9c1848')
      }
      line(x, y, dx * 11, dy * 11, 3, '#fff1c8')
    }
  }

  function effect(e) {
    if (e.type === 'step') {
      const side = e.side ? 5 : -5
      prints.push({ ...e, x: e.x + side * Math.sin(e.angle), y: e.y - side * Math.cos(e.angle), life: 1.1 })
      return
    }
    const count = {
      power: 38,
      bossDown: 55,
      bounce: 14,
      slam: 20,
      rage: 26,
      impact: 26,
      defeat: e.big ? 32 : 14,
      dash: 10,
      perfect: 20,
      hurt: 16,
      puff: 5,
      star: 10,
      freeze: 42,
      midnight: 90,
    }[e.type]
    for (let i = 0; i < count; i++) {
      const a = Math.random() * tau,
        speed = 30 + Math.random() * (count > 30 ? 350 : 95)
      const tint = ['star', 'midnight', 'perfect', 'bossDown', 'power'].includes(e.type)
        ? '#ffdb53'
        : e.type === 'hurt'
          ? '#f93256'
          : '#ffffff'
      particles.push({
        x: e.x,
        y: e.y,
        dx: Math.cos(a) * speed,
        dy: Math.sin(a) * speed,
        life: 0.25 + Math.random() * 0.28,
        tint,
        size: 1.8 + Math.random() * 2.5,
      })
    }
    if (e.points) {
      const perfect = e.type === 'perfect'
      particles.push({
        x: perfect ? Math.max(110, Math.min(850, e.x)) : e.x,
        y: e.y < 110 ? e.y + 32 : e.y - 18,
        dx: 0,
        dy: e.y < 110 ? 22 : -36,
        label: (perfect ? 'PERFECT! +' : '+') + e.points,
        perfect,
        life: perfect ? 0.9 : 0.65,
      })
    }
  }
  function update(dt) {
    prints = prints.filter((f) => (f.life -= dt) > 0)
    for (const f of particles) {
      f.life -= dt
      f.x += f.dx * dt
      f.y += f.dy * dt
      if (!f.label) f.dy += 130 * dt
    }
    particles = particles.filter((f) => f.life > 0)
  }

  function race(s) {
    const c = s.course,
      t = s.time
    for (const [x, y] of c.pads ?? []) {
      dot(x, y, 22, '#052954', 0.86)
      ring(x, y, 21, '#56ffcb', 3)
      for (let i = -1; i <= 1; i++) {
        const px = x + i * 9
        line(px - 3, y + 7, 6, -7, 3, '#7effd7')
        line(px - 3, y - 7, 6, 7, 3, '#7effd7')
      }
    }
    for (const [i, pair] of (c.portals ?? []).entries())
      for (const [x, y] of pair) {
        const col = i % 2 ? '#7af5ff' : '#ec96ff'
        dot(x, y, 24, '#241657', 0.9)
        ring(x, y, 22, col, 3)
        for (let j = 0; j < 5; j++) {
          const a = t * 3 + (j * tau) / 5
          glint(x + Math.cos(a) * 16, y + Math.sin(a) * 16, 3, col)
        }
        ring(x, y, 6 + Math.sin(t * 4) * 3, col, 2)
      }
    const current = c.route[s.cleared]
    if (current) {
      const [x, y] = current
      const [nx, ny] = c.route[s.cleared + 1] ?? current
      const d = Math.hypot(nx - x, ny - y)
      for (let n = 25; n < d - 20; n += 18)
        dot(x + ((nx - x) * n) / d, y + ((ny - y) * n) / d, 2.5, '#ffffff', 0.74)
      if (d > 0) {
        ring(nx, ny, 13, '#153365', 4, 0.88)
        ring(nx, ny, 13, '#ffffff', 2)
      }
      ring(x, y, 20 + Math.cos(t * 6) * 3, '#744415', 4)
      ring(x, y, 20 + Math.cos(t * 6) * 3, '#ffef89', 2.5)
      star(x, y)
    }
    for (const [x, y, r] of s.hazards) {
      dot(x, y, r + 2, '#761339')
      dot(x, y, r, '#e52c55')
      dot(x, y, r * 0.67, '#a50d42')
      for (const d of [-1, 1]) line(x - 5, y + 5 * d, 10, -10 * d, 3, '#fff5cb')
    }
  }
  function draw(s, target) {
    floor(s)
    const p = s.player,
      t = s.time

    shadow(tree.x, tree.y + 31, 61)
    for (const item of s.items) {
      if (item.life > 2 || Math.sin(t * 14) > 0) star(item.x, item.y + Math.sin(t * 4 + item.x) * 3)
    }
    for (const z of s.snowfall) {
      const r = RULES.blizzard.radius,
        portion = Math.max(0, 1 - z.timer / RULES.blizzard.delay)
      dot(z.x, z.y, r, '#ee1348', 0.18 + portion * 0.12)
      ring(z.x, z.y, r, '#a91650', 2.5)
      ring(z.x, z.y, r * (1 - portion), '#fffada', 2.2)
      for (let i = 0; i < 8; i++) {
        const a = (i * tau) / 8
        dot(z.x + Math.cos(a) * r, z.y + Math.sin(a) * r, 2.8, '#fff5cf')
      }
      if (z.timer > 0.42) {
        line(z.x, z.y - 43, 0, 10, 6, '#9e1643')
        dot(z.x, z.y - 27, 3, '#9e1643')
      }
    }
    for (const e of s.enemies) {
      shadow(e.x, e.y + e.r * 0.77, e.r * 1.09)
      if (e.kind === 'penguin' && e.windup > 0) {
        for (let d = 19; d < Math.min(320, e.speed * 1.55); d += 14) {
          const dx = Math.cos(e.heading),
            dy = Math.sin(e.heading)
          const x = e.x + d * dx,
            y = e.y + d * dy
          if (Math.hypot(x - tree.x, y - tree.y) < tree.r) break
          line(x, y, dx * 7, dy * 7, 2.5, '#773687', 0.7)
        }
      }
      if (e.shield > 0) {
        dot(e.x, e.y, 51, '#e3ffff', 0.32)
        ring(e.x, e.y, 51, '#12c6ec', 3)
        ring(e.x, e.y, 47, '#e3ffff', 2)
      }
      if (e.kind === 'snowman' && e.hp > 1) {
        dot(e.x, e.y - 5, 25, '#60d9fe', 0.38)
        ring(e.x, e.y - 5, 25, '#097bbe', 2)
        ring(e.x, e.y - 5, 23, '#cefbff', 2)
      }
      if (e.kind === 'boss' && e.lock) {
        if (s.map.id === 'lake') chargePath(e)
        ring(e.x, e.y, 44 + e.pulse * 15, '#e72e61', 3)
        glint(e.x, e.y - 51, 7, '#ff3042')
      }
    }
    if (s.active) {
      if (s.power === 0) ring(p.x, p.y, 180 * (1 - s.active / 0.38) + 1, '#eaffff', 7)
      if (s.power === 1)
        for (let i = 0; i < 6; i++)
          glint(p.x + Math.sin(t * 9 + i * 1.047) * 25, p.y + Math.cos(t * 9 + i * 1.047) * 24, 4, '#ffdb2e')
      if (s.power === 2) {
        dot(p.x, p.y, 32, '#fff154', 0.28)
        ring(p.x, p.y, 32, '#fff7ac', 3)
        ring(p.x, p.y, 35, '#e19a27', 2)
      }
    }
    shadow(p.x, p.y + 19, 18)
    if (p.dash)
      for (let i = 1; i <= 5; i++) {
        dot(
          p.x - i * 11 * Math.cos(p.dashAngle),
          p.y - i * 11 * Math.sin(p.dashAngle),
          16 - i,
          '#c9fffa',
          0.58 - i * 0.08,
        )
      }
    if (p.safe > 0) ring(p.x, p.y, 27, '#f4ffff', 2, 0.85)
    const obstructed = [p, ...s.enemies].some(
      (e) => e.y < tree.y && e.y > tree.y - 98 && Math.abs(e.x - tree.x) < 62,
    )
    const win = s.phase === 'victory'
    if (win) for (let i = 0; i < 6; i++) dot(tree.x, tree.y - 21, 100 - i * 12, '#fff5a5', 0.11)
    if (s.map.id !== 'square') {
      painted(s.map.id + 'Center', 0, 480, 247, 160, { opacity: obstructed ? 0.6 : 1 })
      glint(
        s.map.id === 'lake' ? 484 : 453,
        s.map.id === 'lake' ? 176 : 199,
        4 + Math.sin(t * 5) * 2,
        '#fffdd9',
      )
    } else {
      sprite(3, tree.x, tree.y - 22, 140, { opacity: obstructed ? 0.59 : 1 })
      const size = 5 + Math.sin(t * 5) * 1.8
      glint(tree.x + 1, tree.y - 71, size, '#fffbd1')
      for (let i = 0; i < 6; i++) {
        const a = t * 2 + i * 2.8
        const x = tree.x + [-17, 13, -33, 27, 1, 8][i],
          y = tree.y + [-31, -33, 10, 18, 3, -8][i]
        if (win || Math.sin(a) > 0.45) glint(x, y, win ? 7 : 2.7, '#fffcca')
      }
    }
    if (s.course) race(s)
    for (const e of s.enemies) {
      const penguin = e.kind === 'penguin',
        big = e.kind === 'boss'
      const facing = penguin || e.charge || e.lock ? Math.cos(e.heading) : p.x - e.x
      const pose = big
        ? e.charge > 0
          ? 2
          : e.lock
            ? 1
            : 0
        : penguin
          ? e.slide > 0
            ? 2
            : e.windup < 0.33
              ? 1
              : 0
          : 0
      const frame = Math.floor(e.age * (e.charge ? 22 : penguin ? 12 : big ? 8 : 10)) % 8
      const title = big ? s.map.id + 'Boss' : e.kind
      const bob = !e.slide && !e.charge ? Math.abs(Math.sin(e.age * 7)) * 2 : 0
      if (e.charge || e.slide)
        for (const sign of [-1, 1]) {
          const x = e.x + Math.sin(e.heading) * sign * e.r * 0.6,
            y = e.y - Math.cos(e.heading) * sign * e.r * 0.6
          line(x, y, -Math.cos(e.heading) * e.r * 2, -Math.sin(e.heading) * e.r * 2, 3, '#fffdf0', 0.84)
        }
      painted(title, pose * 8 + frame, e.x, e.y - bob - (big ? 12 : 6), big ? 100 : penguin ? 44 : 49, {
        flipX: facing < 0,
        opacity: e.hit ? 0.68 : 1,
        color: color(s.freeze ? '#77eaff' : e.hit ? '#ffbcbe' : '#ffffff'),
      })
      if (e.stun > 0)
        for (let j = 0; j < 3; j++)
          glint(
            e.x + Math.cos(t * 7 + (j * tau) / 3) * 21,
            e.y - 48 + Math.sin(t * 7 + (j * tau) / 3) * 6,
            4,
            '#fff14d',
          )
      if (s.freeze) glint(e.x + 8, e.y - e.r, 5, '#ecfeff')
      if (e.kind === 'snowman' && e.hp > 1) glint(e.x + 14, e.y - 23, 5, '#ffffff')
      if (e.age < 0.28) ring(e.x, e.y, 15 + e.age * 52, '#fcffff', 1.5, 1 - e.age / 0.28)
    }
    const pose = p.hurt ? 5 : p.dash ? 4 : (p.walking ? 1 : 0) + (p.cast > 0.1 ? 2 : 0)
    const frame = Math.floor(p.walking ? p.stride : t * 3.6) % 8
    const face = Math.cos(p.dash ? p.dashAngle : p.aim) < 0
    painted('hero', pose * 8 + frame, p.x, p.y - 5, 59, {
      flipX: face,
      opacity: p.safe && Math.cos(t * 32) > 0 ? 0.6 : 1,
      color: color(p.hurt ? '#ffadbb' : '#ffffff'),
    })
    if (s.phase === 'playing' && !s.course) {
      const ax = Math.cos(p.aim),
        ay = Math.sin(p.aim)
      line(p.x + ax * 28, p.y + ay * 28, ax * 8, ay * 8, 4, '#123071')
      dot(p.x + ax * 33, p.y + ay * 33, 2, '#fff6cb')
    }
    for (const z of s.snowfall) {
      if (z.timer > 0.42) continue
      const y = z.y - 290 * (z.timer / 0.42) ** 2
      dot(z.x, y, 21, '#86204b')
      dot(z.x, y, 18, '#faa2bc')
      dot(z.x - 2, y - 3, 14, '#fff5f6')
    }
    for (const b of s.balls) {
      line(b.x, b.y, -Math.cos(b.heading) * 24, -Math.sin(b.heading) * 24, b.r * 1.21, '#97fff5', 0.76)
      dot(b.x, b.y, b.r + 1, '#297dbf')
      dot(b.x, b.y, b.r, '#b8eeff')
      dot(b.x - 1, b.y - 2, b.r * 0.78, '#ffffff')
    }
    for (const b of s.shards) {
      dot(b.x, b.y, 9, '#7e124d')
      dot(b.x, b.y, 7, '#ff3063')
      glint(b.x, b.y, 4, '#fff3e8')
    }
    for (const f of particles) {
      if (f.label) {
        if (f.perfect)
          k.drawRect({
            pos: v(f.x, f.y),
            width: 134,
            height: 23,
            anchor: 'center',
            color: color('#152c60'),
            opacity: Math.min(0.92, f.life * 4),
          })
        k.drawText({
          text: f.label,
          font: 'monospace',
          size: 15,
          pos: v(f.x, f.y),
          anchor: 'center',
          color: color(f.perfect ? '#ffe77b' : '#132e6a'),
          opacity: Math.min(1, f.life * 4),
        })
      } else {
        k.drawRect({
          pos: v(f.x, f.y),
          width: f.size,
          height: f.size,
          color: color(f.tint),
          opacity: Math.min(1, f.life * 4),
        })
      }
    }
    if (s.freeze)
      ring(tree.x, tree.y, Math.max(1, (RULES.stars.duration - s.freeze) * 630), '#bfffff', 5, 0.64)
    if (target && s.phase === 'playing' && !s.course) {
      ring(target.x, target.y, 9, '#112458', 2)
      ring(target.x, target.y, 7, '#ffffff', 1)
      dot(target.x, target.y, 2, '#152456')
    }
  }
  return {
    art,
    update,
    effect,
    draw,
    clear() {
      particles = []
      prints = []
    },
  }
}

export function snowfall(canvas, home) {
  const ctx = canvas.getContext('2d')
  const flakes = Array.from({ length: 115 }, () => [Math.random(), Math.random(), 0.4 + Math.random()])
  const reduced = matchMedia('(prefers-reduced-motion:reduce)')
  let last = 0
  function snow(t) {
    requestAnimationFrame(snow)
    if (reduced.matches || t - last < 33) return
    last = t
    if (canvas.width !== innerWidth || canvas.height !== innerHeight) {
      canvas.width = innerWidth
      canvas.height = innerHeight
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#fff'
    const max = home.hidden ? 45 : flakes.length
    for (let i = 0; i < max; i++) {
      const [x, y, r] = flakes[i],
        size = Math.ceil(r * 2.7)
      ctx.globalAlpha = 0.5 * r
      ctx.fillRect(
        Math.floor(x * innerWidth + 13 * Math.sin(t * 0.0007 + i)),
        Math.floor(((y + t * r * 0.000052) % 1) * innerHeight),
        size,
        size,
      )
    }
  }
  requestAnimationFrame(snow)
}
