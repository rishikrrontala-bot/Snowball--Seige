import { courses, validCourse, elapsedTime, medal } from './rush.js'
import * as playerLevels from 'player-course'
import * as playerBattles from 'player-battles'
import { mountExpress } from './express.js'
import { CHAPTERS, readProfile, award, improve } from './campaign.js'
import { journal } from './journey.js'
import kaplay from 'kaplay'
import './style.css'
import {
  RULES,
  UPGRADES,
  choose,
  endless,
  newGame,
  step,
  togglePause,
  multiplier,
  dashCooldown,
} from './game.js'
import { icon } from './icons.js'
import { createRenderer, snowfall } from './render.js'
import { play, soundEnabled } from './audio.js'

mountExpress(playerBattles)

const $ = (s) => document.querySelector(s)
const arena = $('#arena'),
  home = $('#home'),
  dialog = $('#dialog'),
  field = $('#field')
const hud = $('#hud'),
  mobile = $('#mobile'),
  stick = $('#stick')
const touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 1
const forcedMute = new URLSearchParams(location.search).get('mute') === '1'
const storage = {
  get(key) {
    try {
      return localStorage.getItem('siege.' + key)
    } catch {
      return null
    }
  },
  set(key, value) {
    try {
      localStorage.setItem('siege.' + key, value)
    } catch {
      /* Private browsing. */
    }
  },
}
const profile = readProfile(storage.get('journey.v1'))
const saveProfile = () => storage.set('journey.v1', JSON.stringify(profile))
let tab = '',
  power = false,
  pendingStart = null
const modes = { classic: 'Classic', blizzard: 'Blizzard' }
const tracks = [...courses]
const {myCourse,extraCourses=[]}=playerLevels
for (const course of [myCourse, ...extraCourses]) {
  if (course == null) continue
  if (validCourse(course) && !tracks.some((c) => c.id === course.id)) tracks.push(course)
  else console.warn('Invalid or duplicate course. Check docs/my-course.md.')
}
function clockKey(course) {
  return 'clock.' + (course ? 'star.' + course.id : 'gauntlet.' + mode)
}
function recordTime(course) {
  const t = Number(storage.get(clockKey(course)))
  return t > 0 && Number.isFinite(t) ? t : Infinity
}
function clockResult(s) {
  const elapsed = elapsedTime(s)
  const best = recordTime(s.course)
  const won = s.phase === 'victory'
  const heading = s.course
    ? won
      ? medal(s.course, elapsed) + ' medal'
      : 'Time up!'
    : won
      ? 'Boss Rush clear!'
      : 'Snowed in!'
  const sub = s.course
    ? s.course.name + ' · ' + s.cleared + ' / ' + s.total + ' stars'
    : modes[mode] + ' · ' + s.map.boss
  return title(
    heading,
    '<p>' +
      sub +
      '</p><p class="reward">' +
      elapsed.toFixed(2) +
      's' +
      (s.record ? ' · New best!' : best < Infinity ? ' · Best ' + best.toFixed(2) + 's' : '') +
      '</p>' +
      (s.course ? '<p class="sub">' + s.penalty + 's penalty · Gold in ' + s.course.gold + 's</p>' : '') +
      button('retry', 'Retry', 'big primary') +
      button('arcade', 'Arcade') +
      menuButton(),
  )
}
function arcade() {
  const cards = tracks
    .map((c, i) => {
      const best = recordTime(c)
      return button(
        'race' + i,
        '<img data-place="' +
          CHAPTERS[c.chapter].id +
          '" alt=""><span><b>' +
          c.name +
          '</b><small>' +
          c.route.length +
          ' stars · ' +
          c.limit +
          's</small></span><strong>' +
          (best < Infinity ? medal(c, best) + ' · ' + best.toFixed(2) + 's' : 'Gold · ' + c.gold + 's') +
          '</strong>',
        'track',
      )
    })
    .join('')
  const best = recordTime(null)
  return title(
    'Arcade',
    '<h3>' +
      icon('star') +
      ' Star Rush</h3><p class="sub">Follow the gold stars. Dash through red orbs to avoid a 2s penalty.</p><div class="tracks">' +
      cards +
      '</div>' +
      '<h3>' +
      icon('trophy') +
      ' Boss Rush</h3><p class="sub">Three bosses, four hearts. Beat the clock on ' +
      modes[mode] +
      '.</p>' +
      button(
        'gauntlet',
        best < Infinity ? 'Beat ' + best.toFixed(2) + 's' : 'Fight all three',
        'big primary',
      ) +
      button('home', 'Back to title', 'link'),
    'arcade',
  )
}
let mode = storage.get('mode') === 'blizzard' ? 'blizzard' : 'classic'
const bestKey = () => (mode === 'blizzard' ? 'best.blizzard' : 'best')
const readBest = () => Math.max(0, Number(storage.get(bestKey())) || 0)
let best = readBest()
let startingBest = best
let audio = !forcedMute && storage.get('audio') === 'on'
let state,
  renderer,
  how = false,
  ready = false,
  waiting = false,
  elapsed = 0,
  phase = 'home'
let target = null,
  firing = false,
  dash = false,
  press = false,
  drag = null,
  joystick = { x: 0, y: 0 }
const keys = new Set()
const button = (act, label, cls = 'big') =>
  '<button class="' + cls + '" data-act="' + act + '">' + label + '</button>'
const number = (n) => n.toLocaleString('en-US')
const title = (heading, body, cls = '') =>
  '<div class="panel ' + cls + '"><h2 id="heading">' + heading + '</h2>' + body + '</div>'
const advice = {
  snowman: 'A snowman caught you. Dash through the crowd with a direction held.',
  penguin: 'A penguin slid into you. Step across its dotted line once it locks.',
  press: 'Step out of the striped tracks before they close.',
  burst: 'Frostbite hit you. Put the tree between you and the red snowballs.',
  storm: 'The storm caught you. Leave the red circle before the ring closes.',
}
function statLine() {
  const s = state
  if (s.course)
    return (
      '<p>' +
      s.course.name +
      ' · ' +
      s.cleared +
      ' / ' +
      s.total +
      ' stars</p><p class="sub">Gold in ' +
      s.course.gold +
      's · ' +
      s.penalty +
      's penalty</p>'
    )
  if (s.gauntlet) return '<p>Boss Rush · ' + s.map.boss + ' · ' + s.time.toFixed(2) + 's</p>'
  if (s.practice) return '<p>Boss practice · ' + s.map.boss + '</p><p class="sub">' + s.map.tactic + '</p>'
  return `<p>${modes[mode]} · Wave ${s.wave} · ${number(s.score)} points</p>
    <div class="results">
      <div>${s.kills}<small>Defeated</small></div>
      <div>${s.bestChain}<small>Best combo</small></div>
      <div>${s.flawless}<small>Perfect waves</small></div>
      <div>${s.perfects}<small>Perfect dashes</small></div>
    </div>
    <p class="sub">${s.score > startingBest ? 'New best!' : 'Best score'} ${number(best)} · ${number(s.bonus)} bonus points</p><p class="reward">${profile.bells} bells · ${s.rank ? CHAPTERS[s.power].skill + ' rank ' + s.rank : 'No power equipped'}</p>`
}
function loadout() {
  const list = Object.entries(state.levels).filter(([key, n]) => n && key !== 'cocoa')
  if (!list.length) return ''
  return (
    '<div class="loadout" aria-label="Current upgrades">' +
    list
      .map(
        ([key, n]) =>
          `<span title="${UPGRADES[key].name} · Level ${n}" aria-label="${UPGRADES[key].name} level ${n}">${icon(UPGRADES[key].icon)}${n}</span>`,
      )
      .join('') +
    '</div>'
  )
}
const menuButton = () => button('home', 'Main menu', 'link')
function iconButton(act, art, label) {
  const el = $('[data-act="' + act + '"]')
  el.innerHTML = icon(art)
  if (label) {
    el.setAttribute('aria-label', label)
    el.title = label
  }
}
function utilities() {
  iconButton('audio', audio ? 'audio' : 'mute', audio ? 'Mute sound (M)' : 'Enable sound (M)')
  const full = !!document.fullscreenElement
  iconButton('fullscreen', full ? 'exit' : 'fullscreen', full ? 'Exit fullscreen' : 'Fullscreen')
  $('[data-act="fullscreen"]').hidden = !document.fullscreenEnabled
}
function resetInput(keepKeyboard = false) {
  if (!keepKeyboard) keys.clear()
  target = drag = null
  $('#stick i').style.translate = ''
  power = firing = dash = press = false
  joystick = { x: 0, y: 0 }
  stick.hidden = true
}
function updateRecord() {
  $('#record').innerHTML = icon('trophy') + '<span>BEST</span><b>' + number(best) + '</b>'
  $('#arcadeButton').innerHTML = icon('star') + 'Arcade'
  $('#mapsButton').innerHTML =
    icon('map') + 'Map &amp; powers' + icon('bell') + '<b>' + profile.bells + '</b>'
  $('#record').title = modes[mode] + ' high score'
  for (const el of document.querySelectorAll('.modeSwitch button'))
    el.setAttribute('aria-pressed', String(el.dataset.act === mode))
  $('#game').classList.toggle('blizzard', mode === 'blizzard')
}
function audioToggle() {
  audio = !audio
  storage.set('audio', audio ? 'on' : 'off')
  soundEnabled(audio)
  if (audio) play('pick')
  utilities()
}
function display(html) {
  dialog.classList.toggle('victory', phase === 'victory')
  dialog.innerHTML = html
  dialog.hidden = !html
  home.inert = !!html
  field.inert = !!html
  if (html) dialog.querySelector('button:not(:disabled)')?.focus({ preventScroll: true, focusVisible: false })
  else document.activeElement?.blur()
}
function helpPanel() {
  const rows = touch
    ? [
        ['Drag', 'Move around the square'],
        ['Auto throw', 'Targets the nearest clear enemy'],
        ['Dash', 'Slip past a crowd'],
        ['Power', 'Tap the equipped power'],
      ]
    : [
        ['WASD / Arrows', 'Move'],
        ['Mouse + hold click', 'Aim and throw'],
        ['Hold F', 'Auto-aim and throw'],
        ['Space', 'Dash through a crowd'],
        ['E', 'Use your boss power'],
        ['1 / 2 / 3', 'Choose an upgrade'],
        ['P / Esc  ·  M', 'Pause  ·  Sound'],
      ]
  return title(
    'How to play',
    '<p class="sub">Survive 10 waves across 3 maps. Collect 3 stars to freeze enemies. Beat bosses to earn powers.</p>' +
      '<table><tbody>' +
      rows.map(([a, b]) => '<tr><td>' + a + '</td><td>' + b + '</td></tr>').join('') +
      '</tbody></table>' +
      '<p class="sub">Chain defeats within 2 seconds for up to 4× points. Use bells in Map &amp; powers to upgrade.</p>' +
      (mode === 'blizzard'
        ? '<p class="sub cold">Blizzard adds faster enemies, ice armor and a second strike ahead of you.</p>'
        : '') +
      button('back', 'Got it', 'big primary') +
      '<small>Rishik Rontala’s game concept · AI prototype<br>Code by Codex · Art by Codex and OpenAI ImageGen</small>',
    'how',
  )
}
function rewards() {
  if (!state.reward) return ''
  const r = state.reward
  const next = CHAPTERS.find((c) => c.first === state.wave + 1)
  return (
    '<div class="reward">' +
    icon('bell') +
    '+' +
    r.bells +
    ' bells' +
    (r.unlock ? ' · ' + state.map.skill + ' equipped' + (touch ? '' : ' (E)') : '') +
    (next ? ' · ' + next.name + ' open' : '') +
    '</div>'
  )
}
function upgradesPanel() {
  const cards = state.options
    .map((key, i) => {
      const u = UPGRADES[key]
      const badge = u.max === Infinity ? 'Instant' : 'Level ' + (state.levels[key] + 1) + ' / ' + u.max
      return button(
        'pick' + i,
        '<kbd>' +
          (i + 1) +
          '</kbd>' +
          icon(u.icon) +
          '<strong>' +
          u.name +
          '</strong><em>' +
          u.description +
          '</em><small>' +
          badge +
          '</small>',
        'card',
      )
    })
    .join('')
  return title(
    (state.plan.bossHP ? state.map.name : 'Wave ' + state.wave) + ' clear!',
    rewards() +
      `<p class="waveResult">+${number(state.score - state.waveStart)} points${state.waveHits === 0 ? ' · Includes +50 for a perfect wave' : ''}</p>` +
      '<p class="sub">' +
      (cards ? 'Choose an upgrade' : 'All upgrades maxed out') +
      ' · ' +
      state.player.hp +
      ' / ' +
      state.player.hearts +
      ' hearts</p>' +
      (cards ? '<div class="cards">' + cards + '</div>' : button('pick0', 'Next wave', 'big primary')) +
      loadout(),
    'upgradePanel',
  )
}
function showPhase() {
  // Keep already-held gameplay keys between waves. New arrow presses in the
  // picker navigate cards only. Blur, pause, restart and menu always clear input.
  const betweenWaves =
    (phase === 'playing' && state?.phase === 'upgrade') ||
    (phase === 'upgrade' && state?.phase === 'countdown')
  resetInput(betweenWaves)
  elapsed = 0
  phase = state?.phase || 'home'
  const active = phase === 'playing' || phase === 'countdown'
  home.hidden = !!state
  field.style.visibility = state ? 'visible' : 'hidden'
  $('#utilities').hidden = active || phase === 'upgrade' || !!tab
  mobile.hidden = !active || !touch
  hud.hidden = !state
  $('#count').hidden = phase !== 'countdown'
  arena.style.cursor = phase === 'playing' ? 'none' : 'default'
  $('#announce').textContent = phase === 'playing' ? 'Wave ' + state.wave : phase
  if (phase === 'home') {
    updateRecord()
    $('[data-act="start"]').innerHTML = icon('play') + 'Play'
  }
  if (state) hudUpdate()
  if (tab) {
    display(tab === 'arcade' ? arcade() : journal(tab, profile, mode, renderer.art, button))
    for (const img of dialog.querySelectorAll('[data-place]'))
      img.src = img.dataset.place === 'square' ? './arena.png' : renderer.art[img.dataset.place]
    dialog.scrollTop = 0
  } else if (how) display(helpPanel())
  else if ((state?.course || state?.gauntlet) && ['victory', 'lost'].includes(phase))
    display(clockResult(state))
  else if (state?.practice && ['victory', 'lost'].includes(phase)) {
    display(
      title(
        phase === 'victory' ? 'Boss defeated!' : 'Try again!',
        statLine() + button('retry', 'Rematch', 'big primary') + button('maps', 'World map') + menuButton(),
      ),
    )
  } else if (phase === 'paused')
    display(
      title(
        'Paused',
        statLine() +
          loadout() +
          button('resume', icon('play') + ' Resume', 'big primary') +
          button('how', 'How to play') +
          menuButton(),
      ),
    )
  else if (phase === 'upgrade') display(upgradesPanel())
  else if (phase === 'lost')
    display(
      title(
        'Snowed in!',
        statLine() +
          '<p class="sub">' +
          (advice[state.lastHit] || state.map.tactic) +
          '</p>' +
          button('retry', 'Try again', 'big primary') +
          button('maps', 'Map &amp; powers') +
          menuButton(),
      ),
    )
  else if (phase === 'victory')
    display(
      title(
        'Midnight!',
        '<p>The workshop is safe. Merry Christmas!</p>' +
          rewards() +
          statLine() +
          button('endless', 'Go endless', 'big primary') +
          button('powers', 'Powers') +
          menuButton(),
      ),
    )
  else display('')
}
function start(chapter = 0, practice = false, course = null, gauntlet = false) {
  if (!practice && profile[mode] < CHAPTERS[chapter].first - 1) return
  if (!ready) {
    pendingStart = [chapter, practice, course, gauntlet]
    waiting = true
    $('[data-act="start"]').textContent = 'Loading…'
    return
  }
  if (audio) {
    soundEnabled(true)
    play('pick')
  }
  renderer.clear()
  startingBest = best
  tab = ''
  state = newGame(Math.random, mode, { chapter, practice, profile, course, gauntlet })
  how = false
  waiting = false
  lastHud = ''
  showPhase()
}
function pause() {
  if (!state || how) return
  togglePause(state)
  if (state.phase !== phase) showPhase()
}
function action(act) {
  if (Object.hasOwn(modes, act) && phase === 'home' && !how) {
    mode = act
    storage.set('mode', mode)
    best = readBest()
    updateRecord()
    play('pick')
    return
  }
  if (act === 'audio') return audioToggle()
  if (act === 'fullscreen') {
    const op = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen()
    op.catch(() => {
      $('[data-act="fullscreen"]').hidden = true
    })
    return
  }
  if (act === 'power') {
    if (phase === 'playing') power = true
    return
  }
  if (act === 'gauntlet') return start(0, false, null, true)
  if (/^race[0-9]+$/.test(act)) return start(0, false, tracks[Number(act.slice(4))])
  if (act === 'maps' || act === 'powers' || act === 'arcade') {
    tab = act
    state = null
    how = false
    renderer.clear()
    showPhase()
    return
  }
  if (act === 'retry')
    return start(
      state.gauntlet || state.course ? 0 : state.chapter,
      state.practice,
      state.course,
      state.gauntlet,
    )
  const match = /^(chapter|practice|improve|equip)([0-2])$/.exec(act)
  if (match) {
    const i = Number(match[2])
    if (match[1] === 'chapter' || match[1] === 'practice') return start(i, match[1] === 'practice')
    if (match[1] === 'improve') improve(profile, i)
    else if (profile.ranks[i]) profile.selected = i
    saveProfile()
    play('pick')
    showPhase()
    return
  }
  if (act === 'dash') {
    dash = true
    return
  }
  if (act === 'start') return start()
  if (act === 'resume' || act === 'pause') return pause()
  if (act === 'home') {
    tab = ''
    state = null
    how = false
    renderer.clear()
  }
  if (act === 'how') how = true
  if (act === 'back') how = false
  if (act === 'endless') endless(state)
  if (act.startsWith('pick')) {
    choose(state, Number(act.slice(4)))
    play('pick')
  }
  showPhase()
}
function drawIcons(key, max, n) {
  return Array.from(
    { length: max },
    (_, i) => '<span class="' + (i < n ? '' : 'empty') + '">' + icon(key) + '</span>',
  ).join('')
}
let lastHud = ''
function hudUpdate() {
  const s = state,
    p = s.player
  const tag = [
    s.course?.id,
    s.penalty,
    s.gauntlet,
    s.wave,
    p.hp,
    p.hearts,
    s.stars,
    s.score,
    s.cleared,
    Math.ceil(s.count),
    s.phase,
  ].join('/')
  if (lastHud !== tag) {
    lastHud = tag
    $('#hearts').innerHTML = s.course
      ? s.penalty
        ? '+' + s.penalty + 's penalty'
        : icon('trophy') + ' ' + s.course.gold + 's'
      : drawIcons('heart', p.hearts, p.hp)
    $('#hearts').setAttribute('aria-label', s.course ? 'Penalty ' + s.penalty + ' seconds' : p.hp + ' hearts')
    $('#starMeter').innerHTML = drawIcons('star', RULES.stars.needed, s.stars)
    $('#starMeter').setAttribute('aria-label', s.stars + ' stars')
    $('#score').textContent = number(s.score)
    $('#wave').textContent =
      (s.practice ? 'PRACTICE' : mode === 'blizzard' ? 'BLIZZARD ' : 'WAVE ') +
      (s.practice ? '' : s.wave + (s.endless ? '  ∞' : ' / 10'))
    $('#starMeter').hidden = !!s.course
    if (s.course) $('#wave').textContent = 'STAR RUSH'
    if (s.gauntlet) $('#wave').textContent = 'BOSS ' + (s.chapter + 1) + ' / 3'
    $('#progress').style.setProperty('--bar', (100 * s.cleared) / s.total + '%')
    $('#remain').textContent = s.total - s.cleared + ' left'
    if (s.phase === 'countdown') {
      const hint = waveHint(s)
      $('#count').innerHTML =
        '<div class="countLabel"><span>' +
        s.map.name +
        '</span><strong>' +
        (s.course ? s.course.name : s.gauntlet ? 'Boss Rush' : s.practice ? 'Practice ' : 'Wave ' + s.wave) +
        ' &nbsp;·&nbsp; ' +
        Math.ceil(s.count) +
        '</strong><small>' +
        hint +
        '</small>' +
        (touch ? '' : '<span class="skip">Enter to start now</span>') +
        '</div>'
    }
  }
  if (s.course || s.gauntlet) {
    $('#score').textContent =
      (s.course ? Math.max(0, s.course.limit - elapsedTime(s)) : s.time).toFixed(1) + 's'
    if (s.course) $('#remain').textContent = s.cleared + ' / ' + s.total + ' stars'
  }
  const ability = $('#power')
  ability.hidden = !s.rank
  if (s.rank) {
    const status =
      (touch ? '' : 'E · ') +
      CHAPTERS[s.power].skill +
      (s.active ? ' · Active' : s.recharge ? ' · ' + Math.ceil(s.recharge) + 's' : '')
    if (ability.textContent !== status) ability.textContent = status
    ability.classList.toggle('cooling', s.recharge > 0 && !s.active)
  }
  const boss = s.enemies.find((e) => e.kind === 'boss')
  $('#boss').hidden = !boss
  if (boss)
    $('#boss span').textContent =
      s.map.boss + (boss.shield > 0 ? ' · Shield' : boss.stun > 0 ? ' · Stunned' : boss.enraged ? '!' : '')
  if (boss) $('#boss i').style.setProperty('--bar', (100 * boss.hp) / s.plan.bossHP + '%')
  $('#dashLabel i').style.setProperty('--bar', 100 * (1 - p.recharge / dashCooldown(s)) + '%')
  const combo = $('#combo')
  combo.hidden = s.chain < 2 || s.phase !== 'playing'
  if (!combo.hidden) {
    const mult = multiplier(s)
    if (combo.dataset.chain !== String(s.chain)) {
      combo.dataset.chain = s.chain
      combo.querySelector('span').textContent = s.chain + ' COMBO'
      combo.querySelector('strong').textContent = '×' + mult
      combo.classList.toggle('max', mult === RULES.combo.max)
    }
    combo.style.setProperty('--remaining', s.chainTime / RULES.combo.window)
  }
  const message = s.course
    ? p.hurt > 0
      ? '+2s'
      : s.boost > 0
        ? 'BOOST!'
        : ''
    : s.phase === 'victory' && !s.practice && !s.gauntlet
      ? '★ 12:00 ★'
      : s.freeze > 0
        ? 'FREEZE!  ' + Math.ceil(s.freeze)
        : ''
  if ($('#message').textContent !== message) $('#message').textContent = message
}

function waveHint(s) {
  if (s.course) return 'Collect stars in order · Rings teleport · Mint pads boost'
  if (s.plan.bossHP) return s.map.boss + ' · ' + s.map.tactic
  if (s.wave > 1 && (s.wave === s.map.first || s.endless)) return s.map.terrain
  if (s.rank && [5, 8].includes(s.wave))
    return (touch ? 'Tap the power button' : 'Press E') + ' · ' + CHAPTERS[s.power].description
  if (s.wave === 1 && mode === 'blizzard') return 'Blizzard · Watch for a second strike ahead!'
  if (s.wave === 1)
    return touch ? 'Drag to move · Auto throw is on' : 'WASD to move · Hold click or F to throw'
  if (s.wave === 2) return 'Collect 3 stars to freeze the crowd.'
  if (s.wave === 3) return 'Move across a penguin’s dotted line to dodge.'
  if (s.wave === 4) return 'Dash through danger for 25 extra points.'
  if (s.wave === 6) return 'Every third defeat in a combo raises your multiplier.'
  if (s.wave === 7) return 'Clear a wave untouched for 50 extra points.'
  return mode === 'blizzard' ? 'Ice armor takes an extra hit.' : 'A hit breaks your combo.'
}

function pointer(e) {
  const rect = arena.getBoundingClientRect()
  return { x: ((e.clientX - rect.left) * 960) / rect.width, y: ((e.clientY - rect.top) * 540) / rect.height }
}
const surface = touch ? $('#game') : arena
surface.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button') || (drag && e.pointerType === 'touch')) return
  if (e.button !== 0 || !['playing', 'countdown'].includes(phase)) return
  surface.setPointerCapture(e.pointerId)
  if (e.pointerType === 'touch') {
    drag = { ...pointer(e), id: e.pointerId }
    stick.style.left = drag.x / 9.6 + '%'
    stick.style.top = drag.y / 5.4 + '%'
    stick.hidden = false
  } else {
    target = pointer(e)
    firing = press = true
  }
})
surface.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'touch') {
    target = pointer(e)
    return
  }
  if (drag?.id !== e.pointerId) return
  const a = pointer(e),
    x = a.x - drag.x,
    y = a.y - drag.y
  const d = Math.max(40, Math.hypot(x, y))
  joystick = Math.hypot(x, y) < 5 ? { x: 0, y: 0 } : { x: x / d, y: y / d }
  $('#stick i').style.translate = joystick.x * 60 + '% ' + joystick.y * 60 + '%'
})
function release(e) {
  if (e.pointerType !== 'touch') firing = false
  if (drag?.id !== e.pointerId) return
  drag = null
  stick.hidden = true
  joystick = { x: 0, y: 0 }
  $('#stick i').style.translate = ''
}
window.addEventListener('pointerup', release)
window.addEventListener('pointercancel', release)
document.addEventListener('click', (e) => {
  const button = e.target.closest('button')
  if (button) action(button.dataset.act)
})
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  const code = e.code
  if (code === 'Tab' && !dialog.hidden) {
    const buttons = [...dialog.querySelectorAll('button')]
    const last = buttons.length - 1
    if (e.shiftKey && document.activeElement === buttons[0]) {
      e.preventDefault()
      buttons[last].focus()
    }
    if (!e.shiftKey && document.activeElement === buttons[last]) {
      e.preventDefault()
      buttons[0].focus()
    }
  }
  if (e.repeat) {
    if (['Space', 'Enter'].includes(code)) e.preventDefault()
    return
  }
  if (code === 'KeyM') return audioToggle()
  if (tab) {
    if (code === 'Escape') action('home')
    return
  }
  if (code === 'Escape' && how) return action('back')
  if (code === 'KeyP' || code === 'Escape') return pause()
  if (how) return
  if (phase === 'upgrade' && code === 'KeyF') {
    keys.add(code)
    return
  }
  if (phase === 'upgrade' && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(code)) {
    e.preventDefault()
    const choices = [...dialog.querySelectorAll('button')]
    const index = choices.indexOf(document.activeElement)
    const delta = code === 'ArrowLeft' || code === 'ArrowUp' ? -1 : 1
    choices[(index + choices.length + delta) % choices.length]?.focus()
    return
  }
  if (phase === 'countdown' && code === 'Enter') {
    e.preventDefault()
    state.count = 0
    return
  }
  if (phase === 'upgrade' && /^Digit[1-3]$/.test(code)) {
    const idx = Number(e.key) - 1
    if (document.querySelector('[data-act="pick' + idx + '"]')) action('pick' + idx)
    return
  }
  if (code === 'Enter' && !e.target.closest('button') && ['home', 'lost'].includes(phase)) {
    e.preventDefault()
    return phase === 'lost' ? action('retry') : start()
  }
  if (phase !== 'playing' && phase !== 'countdown') return
  if (code === 'Space' || code.startsWith('Arrow')) e.preventDefault()
  keys.add(code)
  if (code === 'Space') dash = true
  if (code === 'KeyE' && phase === 'playing') power = true
})
window.addEventListener('keyup', (e) => keys.delete(e.code))
function blur() {
  if (phase === 'playing' || phase === 'countdown') pause()
  resetInput()
}
window.addEventListener('blur', blur)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) blur()
})
document.addEventListener('fullscreenchange', utilities)
function input() {
  const held = (a, b) => Number(keys.has(a) || keys.has(b))
  return {
    x: joystick.x + held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
    y: joystick.y + held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp'),
    fire: firing || press,
    auto: (touch && !firing) || keys.has('KeyF'),
    dash,
    power,
    target,
  }
}
function tick(dt) {
  if (phase === 'victory') renderer.update(dt)
  if (!state || !['playing', 'countdown'].includes(phase)) return
  elapsed += Math.min(0.1, dt)
  const controls = input()
  while (elapsed >= RULES.step) {
    elapsed -= RULES.step
    step(state, controls)
    controls.power = power = controls.dash = dash = press = false
    for (const e of state.events) {
      renderer.effect(e)
      play(e.type)
    }
    state.events.length = 0
    renderer.update(RULES.step)
    if (!state.practice && !state.gauntlet && !state.course && state.score > best) {
      best = state.score
      storage.set(bestKey(), best)
    }
    if (phase !== state.phase) {
      if (state.phase === 'playing') {
        phase = 'playing'
        $('#announce').textContent =
          state.course?.name || (state.gauntlet || state.practice ? state.map.boss : 'Wave ' + state.wave)
        $('#count').hidden = true
        arena.style.cursor = 'none'
      } else {
        if (state.course || state.gauntlet) {
          if (state.phase === 'victory' && elapsedTime(state) < recordTime(state.course)) {
            storage.set(clockKey(state.course), elapsedTime(state))
            state.record = true
          }
        } else if (['upgrade', 'victory'].includes(state.phase) && !state.practice) {
          award(profile, state)
          saveProfile()
        }
        showPhase()
      }
      break
    }
  }
  hudUpdate()
}

$('[data-act="start"]').innerHTML = icon('play') + 'Play'
$('[data-act="how"]').innerHTML = icon('book') + 'How to play'
iconButton('pause', 'pause')
utilities()
snowfall($('#flakes'), home)
showPhase()
const k = kaplay({
  canvas: arena,
  width: 960,
  height: 540,
  global: false,
  debug: false,
  focus: false,
  loadingScreen: false,
  touchToMouse: false,
  texFilter: 'linear',
  pixelDensity: 1,
  background: '#132554',
})
renderer = createRenderer(k)
k.onLoad(() => {
  ready = true
  if (waiting) start(...pendingStart)
})
k.onUpdate(() => tick(k.dt()))
k.onDraw(() => {
  if (ready && state) renderer.draw(state, touch ? null : target)
})
