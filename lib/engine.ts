import { diagram } from '@/content/site'
import { LANES, N, NUT, RINGS, RING_R, SHIELD_BODY, SHIELD_EDGE, bend, build, hex, inShield, labelY, lookout, shieldBox, type Formation, type Shape } from './network'
import { HEAD_C, HEAD_R, POSE } from './ork'
import { puppet, type Art, type Mood } from './puppet'
import { TEETH, TEETH_H, teethScale, teethShift } from './teeth'

type Ground = 'field' | 'moss' | 'green' | 'lichen'
type Ink = { thread: string; tones: string[]; ground: string; label: string; alpha: number }

const F = '#eef1ec', M = '#16302a', G = '#2f6b4f', L = '#c9d3cc', I = '#5e7066'
// tones: soft, strong, core, receded
const INK: Record<Ground, Ink> = {
  field: { thread: G, tones: [I, G, M, L], ground: F, label: M, alpha: 0.6 },
  moss: { thread: L, tones: ['#8fa698', L, F, '#3d5a50'], ground: M, label: L, alpha: 0.45 },
  green: { thread: F, tones: [L, F, F, '#5b8c74'], ground: G, label: F, alpha: 0.5 },
  lichen: { thread: G, tones: [I, G, M, '#a9b8ae'], ground: L, label: M, alpha: 0.6 },
}
const REACH = 130 // cursor influence, px
const FAR = -1e5
const FALL = 0.2 // seconds the ork takes to land
const NOTCH = 0.209 // one ratchet step of a ring, 12 degrees
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

export function startNetwork(canvas: HTMLCanvasElement, art: Art) {
  const g = canvas.getContext('2d')
  if (!g) return () => {}
  const root = document.documentElement
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const font = getComputedStyle(document.body).fontFamily
  const ork = puppet(g, art)
  const anchors = [...document.querySelectorAll<HTMLElement>('[data-net]')]
  const bands = [...document.querySelectorAll<HTMLElement>('[data-ground]')].map((el) => {
    const teeth = el.querySelector<HTMLElement>(':scope > [data-teeth]')
    return { el, ink: INK[el.dataset.ground as Ground], shift: teeth ? teethShift(Number(teeth.dataset.teeth)) : null, big: teeth ? teethScale(Number(teeth.dataset.teeth)) : 1 }
  })

  // Positions are in page coordinates, so scrolling never adds lag.
  const f32 = () => new Float32Array(N)
  const x = f32(), y = f32(), vx = f32(), vy = f32(), tx = f32(), ty = f32(), r = f32()
  const wait = f32() // seconds before a cell sets off for its new place
  const glow = f32() // 0 to 1, a cell a section is calling attention to
  const drawn = f32() // how much of a matched thread has been drawn
  const lit = new Uint8Array(N)
  const pull = new Float32Array(N * 2)
  const pace = Float32Array.from({ length: N }, (_, i) => 0.7 + ((i * 0.618) % 1) * 0.6)

  let form: Formation | null = null
  let shape: Shape = 'hero'
  let key = ''
  let anchor: HTMLElement | null = null
  let ax = 0, ay = 0, bw = 0, bh = 0
  let mix = 1 // 0 just regrouped, 1 threads fully drawn
  let landed = true
  let ring = 0
  let W = 0, H = 0, dpr = 1
  let raf = 0, last = 0, calm = 0, age = 0, clock = 0, count = 0
  let held = -1, hover = -1, gx = 0, gy = 0
  let mx = FAR, my = FAR, cx = FAR, cy = FAR, inside = false, onLink = false
  let heading = 1, lastScroll = scrollY
  let opening = -1
  // Jaw: 0 shut, 1 wide open. A bite opens it, then slams it.
  let jaw = 0, bite = -1, roar = false, anger = 0, sated = 0, freeze = 0, hitAt = 0, speed = 0, tilt = 0, ex = 0, ey = 0
  let shake = 0, hang = 0
  let press: { x: number; y: number; t: number; i: number } | null = null
  let moved = 0, ringHeld = -1
  let finger: { x: number; y: number; id: number } | null = null
  let waves: { x: number; y: number; t: number; power: number }[] = []
  let cracks: { x: number; y: number; t: number; front?: boolean; lines: [number, number][][]; shards: { x: number; y: number; vx: number; vy: number; s: number; a: number }[] }[] = []
  let pulses: { lane: number; t: number }[] = []
  let queue: { i: number; at: number }[] = []
  let plateAt = 0, fresh = false // fresh: the cells are still on their way into a new section
  let raidAt = 0, swapAt = 0
  /** Hold everything still for a moment, so a hit lands. */
  const words = [...document.querySelectorAll<HTMLElement>('h1, h2, h3')]
  words.forEach((h) => h.addEventListener('animationend', (e) => { if (e.target === h) h.classList.remove('jolt') }))
  const impact = (power: number, hold = 0.055) => {
    // A heavy hit is felt by the words nearby too.
    if (power >= 12) for (const h of words) { const b = h.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) h.classList.add('jolt') }
    shake = Math.max(shake, power); if (clock > hitAt) { freeze = hold; hitAt = clock + 0.22 }
  }
  let flung = -1, flungFor = 0, homing = false, squash = 0
  let bitten = false // the reader is on the address
  let lunge = -1, burst = 0, zoom = 1, angry: number[] = [], demoAt = 0
  let velocity = 0
  // What he is doing: breath, blink and lights run for as long as he is on screen.
  const mood: Mood = { t: 0, breath: 0.35, drop: 0, ex: 0, ey: 0, anger: 0, heat: 0, flash: 0, sway: 0, blink: 0, grind: 0, snort: -1, act: -1 }
  /** Where he is: on his cell, or keeping watch behind the shield. */
  const seat = () => {
    if (shape !== 'shield') return { x: x[0], y: y[0], r: r[0] }
    const s = lookout(bw, bh)
    return { x: ax + s.x, y: ay + s.y + (1 - peek) * s.r * 1.9, r: s.r }
  }
  const present = () => !!form && (form.core || shape === 'shield' || shape === 'tables')
  let peek = 0 // 0 hidden behind the shield, 1 looking over it
  let quirk = 0, quirkAt = 7, quirkT = -1 // now and then he snorts, grinds his jaw, or reads the headline
  let aside = false
  let lastMove = 0
  let gaze = { x: 0, y: 0, until: 0 } // where a finger last touched
  let blinkAt = 2.5, swayV = 0, lastX = 0
  let pose = 0, nextPose = 0, pop = -1 // which ork is on stage, and how far the swap has got
  const cutUntil = f32()
  const shown = new Float32Array(8)
  const spin = new Float32Array(8), spinV = new Float32Array(8)

  const wake = () => { calm = 0; if (!raf) { last = 0; raf = requestAnimationFrame(frame) } }
  const stir = () => { age = 0; wake() }
  const wave = (px: number, py: number, power = 1) => { if (waves.length < 5) waves.push({ x: px, y: py, t: 0, power }) }
  const chomp = () => { if (!still.matches) { if (bite < 0) bite = 0; stir() } }

  function resize() {
    const w = root.clientWidth
    const h = innerHeight
    if (w === W && h <= H / 1.34) return wake()
    W = w
    H = Math.ceil(h * 1.4)
    dpr = Math.min(devicePixelRatio || 1, w < 700 ? 1.75 : 2)
    canvas.width = W * dpr
    canvas.height = H * dpr
    canvas.style.width = W + 'px'
    canvas.style.height = H + 'px'
    wake()
  }

  /** Follow the shape the reader is heading towards. */
  function aim() {
    if (Math.abs(scrollY - lastScroll) > 2) { heading = Math.sign(scrollY - lastScroll); lastScroll = scrollY }
    const mid = innerHeight * (0.5 + 0.17 * heading)
    let best: HTMLElement | null = null
    let near = Infinity
    let box: DOMRect | null = null
    for (const a of anchors) {
      const b = a.getBoundingClientRect()
      if (!b.width) continue
      // Distance to the shape, then to its center, so tall shapes hold on while they fill the screen.
      const d = Math.max(0, b.top - mid, mid - b.bottom) * 3 + Math.abs(b.top + b.height / 2 - mid) * 0.5 - (a === anchor ? 40 : 0)
      if (d < near) { near = d; best = a; box = b }
    }
    if (!best || !box) return
    const px = box.left + scrollX
    const py = box.top + scrollY
    const next = `${anchors.indexOf(best)}:${best.dataset.state}:${Math.round(box.width)}:${Math.round(box.height)}`
    if (best === anchor && (px !== ax || py !== ay)) {
      // A new service moves the diagram to the other side; he has to cross the page to get there.
      const dx = next === key ? px - ax : 0, dy = py - ay
      for (let i = 0; i < N; i++) { x[i] += dx; y[i] += dy; tx[i] += dx; ty[i] += dy }
    }
    const moved = best !== anchor
    if (moved) { press = null; ringHeld = -1 }
    if (moved) {
      // The shape left behind stays on the page as a still drawing, so no section is ever empty.
      anchor?.classList.add('seen')
      anchor?.classList.remove('on')
      best.classList.add('on')
    }
    anchor = best; ax = px; ay = py; bw = box.width; bh = box.height
    if (next === key) return
    const first = !form
    key = next
    shape = best.dataset.net as Shape
    form = build(shape, bw, bh, Number(best.dataset.state))
    light(-1)
    if (held >= 0) drop(false)
    glow.fill(0); drawn.fill(0); spin.fill(0); spinV.fill(0); shown.fill(0); cutUntil.fill(0)
    flung = lunge = -1; homing = false; burst = squash = demoAt = 0; zoom = 1; angry = []
    pulses = []; queue = []; cracks = []
    const jump = first || still.matches
    const topEdge = scrollY - 40, lowEdge = scrollY + innerHeight + 40
    form.cells.forEach((c, i) => {
      tx[i] = ax + c.x
      ty[i] = ay + c.y
      if (jump) { x[i] = tx[i]; y[i] = ty[i]; r[i] = c.r; vx[i] = vy[i] = 0; drawn[i] = c.matched ? 1 : 0; return }
      if (moved && (speed > 2500 || Math.abs(y[i] - ty[i]) > innerHeight * 2.2)) {
        // The reader is moving fast: skip the journey and slam in from close by.
        const a = i * 2.4, d = 60 + ((i * 0.618) % 1) * 90
        x[i] = tx[i] + Math.cos(a) * d; y[i] = ty[i] + Math.sin(a) * d
        vx[i] = vy[i] = wait[i] = 0
        r[i] = c.r
      } else if (moved) {
        // Cells left behind on a long jump come in from just off screen.
        const spare = ((i * 0.618) % 1) * 160
        if (y[i] < topEdge) { y[i] = topEdge - spare; x[i] += (tx[i] - x[i]) * 0.5; vx[i] = vy[i] = 0 }
        else if (y[i] > lowEdge) { y[i] = lowEdge + spare; x[i] += (tx[i] - x[i]) * 0.5; vx[i] = vy[i] = 0 }
        wait[i] = clamp(Math.abs(y[i] - (heading > 0 ? lowEdge : topEdge)) / innerHeight, 0, 1) * 0.22
        if (shape === 'rings') wait[i] += Math.max(0, c.g ?? 0) * 0.05
      }
    })
    mood.act = -1
    nextPose = shape === 'service' ? Math.max(1, Number(best.dataset.state)) : shape === 'rings' ? 2 : 0
    if (jump || !form.core || shape === 'mark') { pose = nextPose; pop = -1 }
    else if (nextPose !== pose) pop = 0
    anchor.classList.toggle('landed', jump)
    if (jump) { mix = 1; landed = true; ring = form.ring; hang = 0 }
    else { mix = moved && speed > 2500 ? 0.4 : 0; landed = false }
    if (shape === 'mark' && moved && !jump) {
      // Skull from above, jaw from below: he closes around the address without crossing it.
      const s = form.cells[0].r / HEAD_R
      x[0] = tx[0]; y[0] = ty[0] - 460; vx[0] = vy[0] = wait[0] = 0; r[0] = form.cells[0].r
      hang = 900 / s
    }
    if (first && !still.matches && shape === 'hero' && scrollY < innerHeight * 0.5) {
      // The ork drops in from above; everything else waits at the point of impact.
      opening = 0
      mix = 0
      y[0] = Math.min(scrollY - r[0] * 1.6, ty[0] - 300)
      for (let i = 1; i < N; i++) {
        wait[i] = FALL + 0.02 + Math.hypot(tx[i] - tx[0], ty[i] - ty[0]) * 0.0006
        x[i] = tx[0]; y[i] = ty[0]; r[i] = 0
      }
    }
    calm = age = clock = plateAt = hitAt = 0
    fresh = moved && !jump
    if (moved) peek = 1
  }

  function pick(px: number, py: number, reach = 16) {
    if (!form) return -1
    let best = -1
    let near = Infinity
    // The giant in the last section cannot be picked up, only provoked.
    for (let i = shape === 'mark' ? 1 : 0; i < N; i++) {
      if (r[i] < 0.6) continue
      const d = Math.hypot(x[i] - px, y[i] - py) - r[i]
      if (d < reach && d < near) { near = d; best = i }
    }
    return best
  }

  function light(i: number) {
    if (i === hover) return
    hover = i
    lit.fill(0)
    root.classList.toggle('net-grab', i >= 0)
    if (i < 0 || !form || shape === 'rings' || shape === 'mark' || shape === 'shield') return
    if (shape === 'pairs') return match(i)
    for (let k = 0; i >= 0 && k < 60; k++) { lit[i] = 1; i = form.cells[i].p }
  }

  /** CovidImpact: draw the thread between two partners and knock them together. */
  function match(i: number) {
    const c = form!.cells[i]
    if (c.mate === undefined) return
    const o = form!.cells[c.mate]
    glow[i] = glow[c.mate] = 1
    if (c.matched) return
    c.matched = o.matched = true
    const dx = x[c.mate] - x[i], dy = y[c.mate] - y[i], d = Math.hypot(dx, dy) || 1
    vx[i] += (dx / d) * 420; vy[i] += (dy / d) * 420
    vx[c.mate] -= (dx / d) * 420; vy[c.mate] -= (dy / d) * 420
  }

  /** WeShield: throw the strays nearest a point at the shield. */
  function raid(px: number, py: number, n: number) {
    const { m, cx: sx, top } = shieldBox(bw, bh)
    Array.from({ length: N - SHIELD_BODY }, (_, k) => SHIELD_BODY + k)
      .filter((i) => form!.cells[i].r > 0 && i !== held)
      .sort((a, b) => Math.hypot(x[a] - px, y[a] - py) - Math.hypot(x[b] - px, y[b] - py))
      .slice(0, n)
      .forEach((i) => {
        const dx = ax + sx - x[i], dy = ay + top + m * 0.45 - y[i], d = Math.hypot(dx, dy) || 1
        vx[i] = (dx / d) * 1150; vy[i] = (dy / d) * 1150
      })
  }

  /** Hackathons: two tables that collide trade some of their people. */
  function swap(a: number, b: number) {
    const cells = form!.cells
    const seats = (t: number) => cells.flatMap((c, i) => (c.g === t && c.tone === 1 && cells[c.p]?.tone !== 2 ? [i] : [])).slice(-8)
    const one = seats(a), two = seats(b)
    for (let k = 0; k < Math.min(one.length, two.length); k++) {
      const i = one[k], j = two[k]
      ;[tx[i], tx[j]] = [tx[j], tx[i]]
      ;[ty[i], ty[j]] = [ty[j], ty[i]]
      ;[cells[i].p, cells[j].p] = [cells[j].p, cells[i].p]
      ;[cells[i].g, cells[j].g] = [cells[j].g, cells[i].g]
      glow[i] = glow[j] = 1
    }
  }

  /** A click or tap on open ground: every section answers in its own way. */
  function stomp(px: number, py: number) {
    if (!form) return
    if (shape === 'streams') for (let l = 0; l < LANES; l++) pulses.push({ lane: l, t: -Math.abs(l - LANES / 2) * 0.02 })
    if (shape === 'shield') raid(px, py, 13)
    if (shape === 'pairs' && !form.cells.some((c, i) => !c.matched && Math.hypot(x[i] - px, y[i] - py) < 420)) {
      // Nothing left here to match: tear the pairs apart so they can be made again.
      form.cells.forEach((c, i) => { c.matched = false; drawn[i] = 0; c.tone = 1; vx[i] += (c.g ? 1 : -1) * (500 + ((i * 0.618) % 1) * 700); vy[i] += (((i * 0.414) % 1) - 0.5) * 700 })
      impact(12, 0.06)
    } else if (shape === 'pairs') {
      form.cells.forEach((c, i) => { const d = Math.hypot(x[i] - px, y[i] - py); if (d < 420 && !c.matched) queue.push({ i, at: clock + d / 620 }) })
      impact(9, 0.05)
    }
    if (shape === 'rings') for (let k = 0; k < RING_R.length; k++) spinV[k] += (k % 2 ? -1 : 1) * 3.2
    if (pose && form.core) act()
    else if (form.core && shape !== 'mark') chomp()
    shake = Math.max(shake, 7)
    wave(px, py, 1.5)
    if (shape === 'mark') {
      angry = [...angry.filter((t) => clock - t < 3), clock]
      if (lunge < 0 || lunge > 0.22) { lunge = 0; bite = -1 }
      return
    }
    if (shape === 'streams') return sever(px)
    if (shape === 'tables') return knockFrom(px, py)
    if (shape === 'pairs' || shape === 'shield' || (form.core && Math.hypot(px - x[0], py - y[0]) < r[0] * 1.2)) return
    crack(px, py)
  }

  /** Flow: cut every strand at one point; they whip apart and join again one by one. */
  function sever(px: number) {
    const per = N / LANES
    for (let l = 0; l < LANES; l++) {
      let col = 1, near = Infinity
      for (let k = 1; k < per; k++) { const d = Math.abs(x[k * LANES + l] - px); if (d < near) { near = d; col = k } }
      cutUntil[col * LANES + l] = clock + 0.45 + l * 0.03
      for (let k = Math.max(0, col - 3); k < Math.min(per, col + 3); k++) {
        const i = k * LANES + l, side = k < col ? -1 : 1, near = 1 - Math.abs(k - col + 0.5) / 4
        vx[i] += side * 900 * near
        vy[i] += (l - LANES / 2) * 90 * near + side * 200
      }
    }
  }

  const hubs = () => form!.cells.flatMap((c, i) => (c.tone === 2 && c.r > 6 ? [i] : []))
  function knock(i: number, dx: number, dy: number) {
    const d = Math.hypot(dx, dy) || 1
    vx[i] = (dx / d) * 1500; vy[i] = (dy / d) * 1500
    flung = i; flungFor = 0
  }
  /** Hackathons: hit the nearest table away from the click. */
  function knockFrom(px: number, py: number) {
    const i = hubs().sort((a, b) => Math.hypot(x[a] - px, y[a] - py) - Math.hypot(x[b] - px, y[b] - py))[0]
    if (i !== undefined) knock(i, x[i] - px, y[i] - py)
  }

  function crack(px: number, py: number, size = 1, spread = 0) {
    const turn = Math.random() * 6
    cracks.push({
      x: px, y: py, t: 0,
      lines: Array.from({ length: 5 }, (_, k) => {
        // Main fractures, each splitting once.
        const main = fracture(0, 0, (size > 2.5 ? 0.1 + (k * 2.94) / 4 : turn + (k * Math.PI * 2) / 5) + (Math.random() - 0.5) * (size > 2.5 ? 0.3 : 0.7), 5, 18 * size)
        const from = main[2]
        return [main, [from, ...fracture(from[0], from[1], Math.atan2(from[1], from[0]) + (k % 2 ? 0.9 : -0.9), 3, 11 * size).slice(1)]]
      }).flat(),
      shards: Array.from({ length: 9 }, () => {
        const a = Math.random() * 6.3, v = 160 + Math.random() * 300
        return { x: px + (Math.random() - 0.5) * spread, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 220, s: (4 + Math.random() * 8) * size, a }
      }),
    })
  }
  function fracture(qx: number, qy: number, a: number, steps: number, size: number) {
    const out: [number, number][] = [[qx, qy]]
    for (let s = 0; s < steps; s++) {
      a += (Math.random() - 0.5) * 1.2
      const d = size * (0.6 + Math.random())
      qx += Math.cos(a) * d; qy += Math.sin(a) * d
      out.push([qx, qy])
    }
    return out
  }

  function grab(i: number) {
    flung = -1; homing = false
    held = i
    moved = 0
    gx = x[i] - mx; gy = y[i] - my
    light(i)
    root.classList.add('net-held')
    if (i === 0 && form!.core) roar = true
  }
  function drop(thrown = true) {
    if (held < 0) return
    const v = Math.hypot(vx[held], vy[held])
    if (v > 2600) { vx[held] *= 2600 / v; vy[held] *= 2600 / v }
    if (thrown && moved < 6 && shape === 'tables' && held === 0) {
      // The judge bangs the table.
      mood.act = 0; mood.flash = 1; squash = 1
      impact(12, 0.06)
      wave(x[0], y[0], 1.8)
      crack(x[0], y[0] + r[0], 1.4, r[0])
    } else if (thrown && moved < 6 && shape === 'tables') {
      const i = held
      knock(i, bw / 2 - (x[i] - ax) || 1, bh / 2 - (y[i] - ay) || 1)
    } else if (thrown && v > 850 && form!.cells[held].r > 12) {
      // Thrown hard enough, it flies until it hits something.
      const k = clamp(v, 1500, 2600) / v
      vx[held] *= k; vy[held] *= k
      flung = held; flungFor = 0; roar = false
    }
    if (thrown) wave(x[held], y[held], clamp(v / 1400, 0.2, 1.6))
    // A plain click on the ork gets the whole bite; a throw goes straight to the slam.
    if (roar) { roar = false; if (pose) { act(); mood.flash = 1; squash = 1 } else bite = moved < 6 ? 0 : 0.12 }
    held = -1
    root.classList.remove('net-held')
  }

  /** Forces and signals that belong to one section only. */
  function rules(dt: number) {
    const cells = form!.cells
    for (let i = 0; i < N; i++) if (glow[i]) glow[i] = glow[i] < 0.02 ? 0 : glow[i] * Math.exp(-dt * 3.2)
    for (const w of queue) if (w.at <= clock) match(w.i)
    queue = queue.filter((w) => w.at > clock)

    if (shape === 'streams') {
      const per = N / LANES
      for (const p of pulses) {
        p.t += dt / 1.1
        for (let k = 0; k < per; k++) {
          const d = k / (per - 1) - p.t
          if (d < 0.02 && d > -0.09) glow[k * LANES + p.lane] = 1
        }
      }
      pulses = pulses.filter((p) => p.t < 1.05)
    } else if (shape === 'pairs') {
      for (let i = 0; i < N; i++) if (cells[i].matched && drawn[i] < 1 && mix > 0.6) drawn[i] = Math.min(1, drawn[i] + dt * 3)
    } else if (shape === 'shield') {
      const { m, cx: sx, top } = shieldBox(bw, bh)
      for (let i = SHIELD_BODY; i < N; i++) {
        if (!cells[i].r || wait[i] > 0) continue
        // Strays keep to their own ground and never run under the text.
        if (x[i] < ax + 8 && vx[i] < 0 || x[i] > ax + bw - 8 && vx[i] > 0) vx[i] *= -0.5
        if (y[i] < ay + 8 && vy[i] < 0 || y[i] > ay + bh - 8 && vy[i] > 0) vy[i] *= -0.5
        const u = (x[i] - ax - sx) / m, v = (y[i] - ay - top) / m
        if (!inShield(u, v, 0.03) || mix < 0.9) continue
        // Bounced off the plate: the nearest edge cells take the dent.
        const dx = u, dy = v - 0.45, d = Math.hypot(dx, dy) || 1
        const speed = Math.max(260, Math.hypot(vx[i], vy[i]) * 0.75)
        const hard = speed > 400
        for (let s = 0; s < 60 && inShield((x[i] - ax - sx) / m, (y[i] - ay - top) / m, 0.03); s++) { x[i] += (dx / d) * 3; y[i] += (dy / d) * 3 }
        if (i !== held) { vx[i] = (dx / d) * speed; vy[i] = (dy / d) * speed }
        glow[i] = 1
        for (let e = 0; e < SHIELD_EDGE; e++) {
          const q = Math.hypot(x[e] - x[i], y[e] - y[i])
          const wide = m * 0.24, soft = Math.min(1, m / 460)
          if (q > wide) continue
          const s = (1 - q / wide) * soft
          vx[e] -= (dx / d) * s * (hard ? 620 : 240); vy[e] -= (dy / d) * s * (hard ? 620 : 240)
          glow[e] = Math.max(glow[e], s)
        }
        if (hard && clock > plateAt) {
          // The whole plate rocks back, once per volley.
          plateAt = clock + 0.4
          for (let e = 0; e < SHIELD_BODY; e++) { const k = 130 * Math.min(1, m / 460) ** 2; vx[e] -= (dx / d) * k; vy[e] -= (dy / d) * k }
          mood.flash = 1
          impact(6, 0.035)
        }
      }
    } else if (shape === 'tables' && clock > swapAt && mix === 1) {
      const tables = hubs()
      const span = (i: number) => cells[i].r / (cells[i].g ? 0.3 : 0.62)
      const away = (i: number) => Math.hypot(x[i] - tx[i], y[i] - ty[i]) > 36
      for (const a of tables) for (const o of tables) {
        if (a === o || !away(a) || clock <= swapAt) continue
        const dx = x[o] - x[a], dy = y[o] - y[a], d = Math.hypot(dx, dy) || 1
        // How far each table reaches, from the size of its hub.
        if (d > (span(a) + span(o)) * 0.72) continue
        const ma = cells[a].r, mo = cells[o].r, push = 900
        if (a !== held) { vx[a] = -(dx / d) * push * (mo / (ma + mo)); vy[a] = -(dy / d) * push * (mo / (ma + mo)) }
        if (o !== held) { vx[o] = (dx / d) * push * (ma / (ma + mo)) * 1.3; vy[o] = (dy / d) * push * (ma / (ma + mo)) * 1.3 }
        swap(cells[a].g!, cells[o].g!)
        swapAt = clock + 0.7
        flung = -1
        impact(8)
        wave(x[a] + dx / 2, y[a] + dy / 2, 0.6)
      }
    } else if (shape === 'rings') {
      for (let k = 0; k < RING_R.length; k++) {
        if (k !== ringHeld) spin[k] += spinV[k] * dt
        spinV[k] *= Math.exp(-dt * 2.2)
        if (Math.abs(spinV[k]) < 0.05) spinV[k] = 0
        // Rings move in notches and stop hard.
        const notch = Math.round(spin[k] / NOTCH) * NOTCH
        if (Math.abs(notch - shown[k]) > NOTCH * 0.9) shake = Math.max(shake, 2.2)
        shown[k] += (notch - shown[k]) * Math.min(1, dt * 26)
        if (Math.abs(notch - shown[k]) < 0.0005) shown[k] = notch
      }
    }
  }

  function onMove(dx: number, dy: number) {
    if (!form || mix < 1 || !anchor) return
    const lx = mx - ax, ly = my - ay
    const over = lx > -20 && ly > -20 && lx < bw + 20 && ly < bh + 20
    if (!over) return
    if (shape === 'streams' && clock > raidAt) {
      raidAt = clock + 0.09
      let best = 0, near = Infinity
      for (let i = 0; i < N; i++) { const d = Math.hypot(x[i] - mx, y[i] - my); if (d < near) { near = d; best = i } }
      if (near < 90) pulses.push({ lane: best % LANES, t: Math.floor(best / LANES) / (N / LANES - 1) })
    } else if (shape === 'shield' && clock > raidAt && Math.hypot(dx, dy) > 2) {
      const { m, cx: sx, top } = shieldBox(bw, bh)
      if (!inShield((lx - sx) / m, (ly - top) / m)) { raidAt = clock + 0.4; raid(mx, my, 2) }
    } else if (shape === 'rings') {
      const qx = lx - bw / 2, qy = ly - bh / 2, q = Math.hypot(qx, qy)
      if (ringHeld >= 0) {
        const turn = Math.atan2(qy, qx) - Math.atan2(qy - dy, qx - dx)
        const da = Math.atan2(Math.sin(turn), Math.cos(turn))
        spin[ringHeld] += da
        for (const n of [ringHeld - 1, ringHeld + 1]) if (n >= 0 && n < RING_R.length) spin[n] -= da * 0.5
        spinV[ringHeld] = clamp(da * 40, -8, 8)
        return
      }
      const k = ringAt(q)
      if (k >= 0) spinV[k] = clamp(spinV[k] + ((qx * dy - qy * dx) / (q * q)) * 5, -5, 5)
    }
  }
  const ringAt = (q: number) => { const k = Math.round((q / ((Math.min(bw, bh) / 600) * RINGS) - RING_R[0]) / 34); return k >= 0 && k < RING_R.length ? k : -1 }

  function step(dt: number) {
    const cells = form!.cells
    clock += dt
    age += dt
    mix = Math.min(1, mix + dt / 0.7)
    ring += (form!.ring - ring) * Math.min(1, dt * 9)
    hang -= hang * Math.min(1, dt * 11)
    rules(dt)

    // The new shape hits home.
    if (!landed && mix > 0.72) {
      landed = true
      fresh = false
      anchor?.classList.add('landed')
      demoAt = clock + 0.6
      shake = Math.max(shake, shape === 'mark' ? 9 : 4)
      if (shape === 'service') act()
      if (form!.core && opening < 0 && shape !== 'service') { wave(tx[0], ty[0], 0.8); bite = 0.06 }
      if (shape === 'streams') for (let l = 0; l < LANES; l++) pulses.push({ lane: l, t: -l * 0.03 })
      if (shape === 'shield') raid(ax, ay + bh / 2, 6)
    }

    if (opening >= 0) {
      const was = opening
      opening += dt
      if (opening < FALL) {
        const from = W < 1024 ? ty[0] - bh * 0.42 : Math.min(scrollY - cells[0].r * 1.6, ty[0] - 300)
        y[0] = from + (ty[0] - from) * (opening / FALL) ** 2
        vy[0] = 0
        jaw = 1
      } else if (was < FALL) {
        y[0] = ty[0]; vy[0] = 420; squash = mood.flash = 1
        bite = 0.2
        impact(14, 0.06)
        crack(tx[0], ty[0] + cells[0].r, 2.6, cells[0].r * 1.7)
      }
      if (opening > 1) opening = -1
    }

    // The giant's attack: rear up, lunge, let go.
    if (lunge >= 0) {
      const was = lunge
      lunge += dt
      const strike = angry.length >= 3 ? 1.05 : 0.14
      if (lunge < strike) {
        zoom += (0.94 - zoom) * Math.min(1, dt * 18)
        jaw += (1 - jaw) * Math.min(1, dt * 24)
        if (strike > 1) {
          // The third hit: everything winds up at once.
          const wind = lunge / strike
          shake = Math.max(shake, 3 + wind * 13); burst = Math.max(burst, wind * 0.25)
          mood.flash = Math.max(mood.flash, wind * 0.8); mood.heat = 1
        }
      } else if (lunge < strike + 0.07) { zoom = 0.94 + 0.2 * ((lunge - strike) / 0.07); jaw = Math.max(0, jaw - dt / 0.05) }
      else if (was < strike + 0.07) {
        zoom = 1.14; jaw = 0; anger = mood.flash = 1; sated = 0.9; burst = 0.6 + angry.length * 0.35
        impact(12 + angry.length * 4, 0.06 + angry.length * 0.015)
        const s = cells[0].r / HEAD_R
        cracks.push({ x: 0, y: 0, t: 0, lines: [], shards: [74, 126, 274, 326].map((u) => ({ x: x[0] + (u - 200) * s, y: y[0] + (400 - HEAD_C) * s, vx: (u - 200) * 5, vy: -520 - u, s: 15, a: u })) })
        if (angry.length >= 3) angry = []
      } else {
        zoom += (1 - zoom) * Math.min(1, dt * 9)
        if (lunge > strike + 0.9) { lunge = -1; zoom = 1 }
      }
    }
    if (pop >= 0) {
      // He folds into the swarm, crosses, and slams back out.
      const was = pop
      pop += dt
      if (was < 0.15 && pop >= 0.15) { pose = nextPose; x[0] += (tx[0] - x[0]) * 0.7; y[0] += (ty[0] - y[0]) * 0.7 }
      if (was < 0.34 && pop >= 0.34) { squash = 1; mood.flash = 1; burst = Math.max(burst, 0.5); wave(tx[0], ty[0], 1.6); impact(10, 0.05) }
      if (pop > 0.5) pop = -1
    }
    if (mood.act >= 0) {
      const was = mood.act
      mood.act += dt / (pose === 3 ? 1.05 : 1.6)
      perform(was, mood.act)
      if (mood.act > 1) mood.act = -1
    }
    burst = burst < 0.004 ? 0 : burst * Math.exp(-dt * 4.5)
    squash = squash < 0.01 ? 0 : squash * Math.exp(-dt * 12)

    // Each section shows its own move once, shortly after it settles.
    if (demoAt && clock > demoAt) {
      demoAt = 0
      if (shape === 'rings') spinV[1] = 3
      if (shape === 'pairs') cells.forEach((c, i) => { if (i % 23 === 5 && !c.matched) queue.push({ i, at: clock + i * 0.0015 }) })
      if (shape === 'tables' && held < 0) knock(0, 1, 1)
    }

    // Jaw: open wide, hang, slam, stay clamped.
    sated = Math.max(0, sated - dt)
    if (bite >= 0) {
      const was = bite
      bite += dt
      if (bite < 0.12) jaw += (1 - jaw) * Math.min(1, dt * 34)
      else if (bite < 0.2) jaw = 1
      else if (bite < 0.25) jaw = 1 - (bite - 0.2) / 0.05
      else if (was < 0.25) {
        jaw = 0
        anger = 1
        sated = 0.85
        mood.flash = 1
        burst = Math.max(burst, shape === 'mark' ? 0 : 0.75)
        squash = 0.8
        impact(shape === 'mark' ? 13 : 12, 0.07)
        wave(x[0], y[0], shape === 'mark' ? 2.6 : 2)
      } else if (bite > 0.52) bite = -1
    } else {
      const near = form!.core && inside && shape !== 'mark' ? clamp(1.35 - Math.hypot(x[0] - mx, y[0] - my) / (cells[0].r * 2), 0, 0.4) : 0
      const want = roar ? 1 : shape === 'mark' && bitten ? 1 : sated ? 0 : near
      jaw += (want - jaw) * Math.min(1, dt * 11)
      if (Math.abs(jaw - want) < 0.002) jaw = want
    }
    const cross = bite >= 0.25 || sated > 0.35 ? 1 : roar ? 0.6 : 0
    anger += (cross - anger) * Math.min(1, dt * 14)
    if (anger < 0.004 && !cross) anger = 0
    // The next torn edge is climbing towards him, and he has seen it.
    const floor = shape === 'service' ? document.querySelector('article.now')?.getBoundingClientRect().bottom : undefined
    const dread = floor === undefined || W < 1024 ? 0 : clamp((innerHeight * 0.98 - floor) / (innerHeight * 0.3), 0, 1)
    if (dread > 0.2) mood.flash = Math.max(mood.flash, dread * 0.3)
    const locked = shape === 'mark' && bitten
    const seen = inside ? { x: mx, y: my } : performance.now() < gaze.until ? gaze : null
    const glance = quirk === 3 && quirkT >= 0 && shape !== 'shield'
    const lookX = shape === 'shield' || glance ? ex : seen && !locked ? clamp((seen.x - x[0]) / 45, -8, 8) : 0
    const lookY = shape === 'shield' || glance ? ey : dread > 0 && !inside ? 4 * dread : locked ? 3 : seen ? clamp((seen.y - y[0]) / 80, -3, 3.5) : clamp(velocity / 700, -3, 3)
    ex += (lookX - ex) * Math.min(1, dt * 14)
    ey += (lookY - ey) * Math.min(1, dt * 14)
    tilt += ((held === 0 ? clamp(vx[0] / 2600, -0.3, 0.3) : 0) - tilt) * Math.min(1, dt * 12)
    shake = shake < 0.15 ? 0 : shake * Math.exp(-dt * 13)

    const tie = mix * mix * form!.tie
    pull.fill(0)
    if (held >= 0) {
      // The held cell drags its line of parents; children follow through the tie below.
      const ox = x[held] - tx[held], oy = y[held] - ty[held]
      let f = 0.55
      for (let p = cells[held].p, k = 0; p >= 0 && k < 8; p = cells[p].p, k++, f *= 0.62) { pull[p * 2] = ox * f; pull[p * 2 + 1] = oy * f }
    }
    for (const w of waves) w.t += dt
    waves = waves.filter((w) => w.t < 0.9)
    for (const c of cracks) c.t += dt
    cracks = cracks.filter((c) => c.t < 0.9)
    for (const c of cracks) for (const s of c.shards) { s.vy += 1500 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a += dt * 9 }

    const hub = shape === 'tables' && hover > 0 && cells[hover].tone === 2 ? hover : -1
    const focus = shape === 'rings' && inside ? ringAt(Math.hypot(mx - ax - bw / 2, my - ay - bh / 2)) : -1
    let fast = 0
    for (let i = 0; i < N; i++) {
      const c = cells[i]
      const p = c.p
      if (wait[i] > 0) { wait[i] -= dt; fast = 9; continue }
      let hx = tx[i], hy = ty[i]
      let grow = 1 + glow[i] * (c.r > 5 ? 0.35 : 0.9)
      if (shape === 'rings' && i && shown[c.g!]) {
        const cs = Math.cos(shown[c.g!]), sn = Math.sin(shown[c.g!]), ox = hx - ax - bw / 2, oy = hy - ay - bh / 2
        hx = ax + bw / 2 + ox * cs - oy * sn
        hy = ay + bh / 2 + ox * sn + oy * cs
      }
      if (burst && i && form!.core && shape !== 'mark') { const s = 1 + burst * (W < 1024 ? 0.12 : 0.3); hx = tx[0] + (hx - tx[0]) * s; hy = ty[0] + (hy - ty[0]) * s; }
      if (shape === 'mark' && i) { const s = 1 + jaw * 0.05 * (c.g! + 1) + burst * (0.55 + c.g! * 0.2); hx = tx[0] + (hx - tx[0]) * s; hy = ty[0] + (hy - ty[0]) * s }
      if (focus >= 0 && c.g === focus) grow += 0.55
      if (i === hub) { hx += clamp((mx - hx) * 0.3, -8, 8); hy += clamp((my - hy) * 0.3, -8, 8) }
      if (hub >= 0 && c.g === cells[hub].g && i !== hub) { hx += (x[hub] - hx) * 0.16; hy += (y[hub] - hy) * 0.16; grow += 0.2 }
      let qx = hx + pull[i * 2], qy = hy + pull[i * 2 + 1]
      if (p >= 0 && !pull[i * 2] && c.mate === undefined) { qx += (x[p] - tx[p]) * tie; qy += (y[p] - ty[p]) * tie }
      if (c.mate !== undefined && c.matched && (held === c.mate)) { qx += (x[held] - tx[held]) * 0.5; qy += (y[held] - ty[held]) * 0.5 }

      if (i === flung) {
        flungFor += dt
        const core = i === 0 && form!.core
        const R = core ? r[0] * 0.95 : c.r * 1.6
        const x0 = core ? scrollX + R : ax + R, x1 = core ? scrollX + W - R : ax + bw - R
        const y0 = core ? scrollY + R : ay + R, y1 = core ? scrollY + innerHeight - r[0] * 1.2 : ay + bh - R
        x[i] += vx[i] * dt; y[i] += vy[i] * dt
        const hitX = x[i] < x0 ? -1 : x[i] > x1 ? 1 : 0
        const hitY = y[i] < y0 ? -1 : y[i] > y1 ? 1 : 0
        if (hitX || hitY || flungFor > 0.7) {
          x[i] = clamp(x[i], x0, Math.max(x0, x1)); y[i] = clamp(y[i], y0, Math.max(y0, y1))
          if (hitX || hitY) {
            squash = core ? 1 : 0
            impact(core ? 15 : 9, 0.06)
            crack(x[i] + hitX * R, y[i] + hitY * R, core ? 2.4 : 1.2)
            wave(x[i], y[i], 2)
          }
          vx[i] = vy[i] = 0
          flung = -1
          homing = core
        }
        r[i] += (c.r - r[i]) * Math.min(1, dt * 12)
        fast = 9
        continue
      }
      if (i === 0 && homing && Math.hypot(x[0] - tx[0], y[0] - ty[0]) < 14) { homing = false; bite = 0.1; wave(x[0], y[0], 1) }
      if (i === held) {
        // Heavy things lag behind the hand, and nothing stretches forever.
        let nx = mx + gx, ny = my + gy
        const ox = nx - tx[i], oy = ny - ty[i], d = Math.hypot(ox, oy)
        if (d > 220) { const s = (220 + (d - 220) * 0.45) / d; nx = tx[i] + ox * s; ny = ty[i] + oy * s }
        const lag = Math.min(1, dt / (c.r > 12 ? 0.055 : 0.012))
        const px = x[i], py = y[i]
        x[i] += (nx - x[i]) * lag; y[i] += (ny - y[i]) * lag
        vx[i] = vx[i] * 0.7 + ((x[i] - px) / dt) * 0.3
        vy[i] = vy[i] * 0.7 + ((y[i] - py) / dt) * 0.3
        grow = c.r > 12 ? 1.04 : 1.5
        moved = Math.max(moved, Math.hypot(mx + gx - tx[i], my + gy - ty[i]))
      } else {
        // Heavy springs: quick to move, little bounce. Damping rises with time, so all of it comes to rest.
        const loose = shape === 'shield' && c.g === 2 && x[i] > ax && x[i] < ax + bw && y[i] > ay && y[i] < ay + bh
        const mass = c.r > 12 ? 0.6 : 1
        const k = (loose ? 9 + Math.max(0, age - 1) * 70 : 150 * pace[i]) * mass
        const d = (loose ? 2.6 : 15 * Math.sqrt(pace[i])) + Math.max(0, age - 1.6) * (loose ? 4 : 8)
        let fx = (qx - x[i]) * k - vx[i] * d
        let fy = (qy - y[i]) * k - vy[i] * d
        if (inside && held < 0 && shape !== 'rings') {
          const dx = x[i] - mx, dy = y[i] - my, q = Math.hypot(dx, dy)
          if (q < REACH && q > 0.1) {
            const s = (1 - q / REACH) ** 2
            // The cell under the cursor holds still so it can be grabbed. Flow parts like water round a stone.
            if (i !== hover && c.r < 12) {
              if (shape === 'streams') fy += Math.sign(dy) * s * 5200
              else { fx += (dx / q) * s * 2900; fy += (dy / q) * s * 2900 }
            }
            grow += s * 0.9
          }
        }
        if (shape === 'rings' && i && Math.abs(x[0] - tx[0]) + Math.abs(y[0] - ty[0]) > 24) {
          // The ork smashes through his own rings when he is pulled about.
          const dx = x[i] - x[0], dy = y[i] - y[0], q = Math.hypot(dx, dy) || 1, out = r[0] * 1.05 + 45
          if (q < out) { const s = (1 - q / out) * 42000; fx += (dx / q) * s; fy += (dy / q) * s }
        }
        for (const w of waves) {
          const dx = x[i] - w.x, dy = y[i] - w.y, q = Math.hypot(dx, dy) || 1
          const gap = q - w.t * 1500
          if (gap < 0 && gap > -90 && i) { const s = (shape === 'shield' && i < SHIELD_BODY ? 0.16 : 1) * 14000 * w.power * Math.exp(-q / (shape === 'mark' ? 700 : 330)) * mix; fx += (dx / q) * s; fy += (dy / q) * s }
        }
        vx[i] += fx * dt; vy[i] += fy * dt
        x[i] += vx[i] * dt; y[i] += vy[i] * dt
      }
      if (c.r > 12) grow = Math.min(grow, i === 0 && form!.core ? 1.02 : 1.1)
      r[i] += (c.r * grow - r[i]) * Math.min(1, dt * 12)
      fast = Math.max(fast, Math.abs(vx[i]) + Math.abs(vy[i]), Math.abs(c.r * grow - r[i]) * 20)
    }
    const busy = held >= 0 || ringHeld >= 0 || press || sated || anger || waves.length || cracks.length || pulses.length || queue.length || shake || bite >= 0 || opening >= 0 || spinV.some((v) => v) || flung >= 0 || homing || lunge >= 0 || pop >= 0 || mood.act >= 0 || burst || squash || demoAt
      || glow.some((v) => v) || (shape === 'pairs' && cells.some((c, i) => c.matched && drawn[i] < 1))
    calm = fast < 1.5 && mix === 1 && !busy ? calm + dt : 0
  }

  const act = () => { mood.act = 0 }
  /** A point on the service ork, in page pixels. */
  const spot = (u: number, v: number): [number, number] => { const k = (POSE * r[0]) / 100; return [x[0] + (u - 50) * k, y[0] + (v - 50) * k] }
  /** What each service's move does to the network around him. */
  function perform(was: number, now: number) {
    const cells = form!.cells
    const at = (t: number) => was < t && now >= t
    if (pose === 1) {
      if (at(0.06)) { squash = 1; mood.flash = 0.8; burst = Math.max(burst, 0.7); impact(12, 0.05); wave(x[0], y[0], 1.6) } // he snaps the plan open
      // The scan carries on past the page and picks out every node.
      const line = ay + bh * (0.1 + now * 0.9)
      for (let i = 1; i < N; i++) if (r[i] > 0.5 && Math.abs(y[i] - line) < 16) glow[i] = 1
    } else if (pose === 2) {
      for (const t of [0.12, 0.3, 0.42, 0.66]) if (at(t)) {
        const [px, py] = spot(56.7, 54.4)
        mood.flash = Math.max(mood.flash, 0.5)
        shake = Math.max(shake, 3)
        cracks.push({ x: px, y: py, t: 0, front: true, lines: [], shards: Array.from({ length: 7 }, (_, k) => ({ x: px, y: py, vx: (Math.random() - 0.5) * 620, vy: -200 - Math.random() * 420, s: 3.5, a: k })) })
      }
      if (at(0.45)) for (let i = 1; i < N; i++) if (cells[i].hollow) glow[i] = 1
    } else if (pose === 3) {
      if (at(0.28)) {
        // The head comes down on the shipped feature and sends it flying.
        const [px, py] = [x[4], y[4]]
        for (let i = 1; i < N; i++) if (r[i] > 0.5 && (i === 4 || cells[i].p === 4 || Math.hypot(x[i] - px, y[i] - py) < 90)) { const k = Math.random(); vx[i] += 500 + k * 900; vy[i] -= 700 + k * 900; glow[i] = 1 }
        mood.flash = 1; burst = 1
        impact(18, 0.08)
        crack(px, py, 2.6)
        wave(px, py, 2.6)
      }
    } else if (pose === 4) {
      for (const t of [0.04, 0.2, 0.36]) if (at(t)) { const [px, py] = spot(18, 20); wave(px, py, 1.5); shake = Math.max(shake, 7); mood.flash = Math.max(mood.flash, 0.6) }
    } else if (pose === 5) {
      if (at(0.12)) {
        // The manual slams, and pages fly.
        squash = 1; mood.flash = 1; burst = Math.max(burst, 0.5)
        impact(13, 0.06)
      }
      for (const t of [0.125, 0.15, 0.18, 0.21, 0.25]) if (at(t)) {
        const [px, py] = spot(66, 53)
        cracks.push({ x: px, y: py, t: 0, front: true, lines: [], shards: Array.from({ length: 5 }, (_, k) => ({ x: px + ((k + Math.random()) / 5 - 0.5) * r[0] * 1.1, y: py + Math.random() * 14, vx: (k - 2) * 150 + (Math.random() - 0.5) * 260, vy: -420 - Math.random() * 480, s: 12 + Math.random() * 12, a: Math.random() * 6 })) })
      }
      // Light passes from the manual to the team, one at a time.
      for (let i = 1; i < N; i++) if (r[i] > 0.5) { const d = Math.hypot(x[i] - x[0], y[i] - y[0]) / (bh * 0.5); if (d > was * 1.3 && d <= now * 1.3) glow[i] = 1 }
    } else if (pose === 6) {
      if (at(0.3)) { const [px, py] = spot(33.6, 11.4); mood.flash = 1; burst = 0.9; wave(px, py, 2); impact(12, 0.06); for (let i = 1; i < N; i++) glow[i] = 1 }
    }
  }

  /** Breath, blinks and lights. Runs on its own clock, even while everything else rests. */
  function live(dt: number) {
    mood.t += dt
    // In quickly, out slowly, and harder when he is worked up.
    const phase = (mood.t * (0.24 + mood.heat * 0.12)) % 1
    const full = phase < 0.4 ? 0.5 - 0.5 * Math.cos((phase / 0.4) * Math.PI) : 0.5 + 0.5 * Math.cos(((phase - 0.4) / 0.6) * Math.PI)
    mood.breath += (full - mood.breath) * Math.min(1, dt * 6)
    const me = seat()
    const near = inside ? clamp(1.5 - Math.hypot(me.x - mx, me.y - my) / (me.r * 1.7), 0, 1) : 0
    mood.heat += (near - mood.heat) * Math.min(1, dt * 5)
    mood.flash = mood.flash < 0.01 ? 0 : mood.flash * Math.exp(-dt * 4)
    if (mood.t > blinkAt + 0.16) blinkAt = mood.t + 2 + Math.random() * 4
    const b = (mood.t - blinkAt) / 0.16
    mood.blink = b > 0 && b < 1 ? Math.sin(b * Math.PI) : 0
    // Left alone, he finds something to do.
    if (quirkT < 0 && mood.t > quirkAt && (!inside || performance.now() - lastMove > 5000) && form!.core && held < 0) { quirk = 1 + Math.floor(Math.random() * 3); quirkT = 0 }
    if (quirkT >= 0) {
      quirkT += dt
      const words = pose && pose % 2 === 0 && shape === 'service' ? 8 : -8 // towards the words
      const long = quirk === 3 ? 1.6 : 1
      mood.snort = quirk === 1 && quirkT < 1 ? quirkT : -1
      mood.grind = quirk === 2 ? Math.sin(quirkT * 16) * 7 * Math.sin((Math.min(1, quirkT) * Math.PI)) : 0
      if (quirk === 1 && quirkT < 0.12) mood.flash = Math.max(mood.flash, 0.45)
      if (quirk === 3) { ex += ((quirkT < 1.2 ? words : 0) - ex) * Math.min(1, dt * 9); ey += ((quirkT < 1.2 ? -1.5 : 0) - ey) * Math.min(1, dt * 9) }
      if (quirkT > long) { quirkT = -1; quirkAt = mood.t + 6 + Math.random() * 6; mood.snort = -1; mood.grind = 0 }
    }
    if (shape === 'mark' && bitten) {
      // The address is in his mouth and he is straining not to bite.
      mood.heat += (1 - mood.heat) * Math.min(1, dt * 8)
      mood.flash = Math.max(mood.flash, 0.42 + 0.3 * Math.sin(mood.t * 11))
      mood.grind = Math.sin(mood.t * 47) * 2.8
      shake = Math.max(shake, 1.6)
    } else if (quirkT < 0) mood.grind = 0
    // The antenna whips with every move of the head.
    const v = clamp((me.x - lastX) / dt, -1500, 1500)
    lastX = me.x
    if (shape === 'shield') {
      // He ducks when something hits the plate or a hand comes near.
      const up = near < 0.45 && mood.flash < 0.25 ? 1 : 0
      peek += (up - peek) * Math.min(1, dt * (up ? 5 : 22))
      const look = Math.min(1, dt * 10)
      ex += ((inside ? clamp((mx - me.x) / 60, -6, 6) : Math.sin(mood.t * 0.7) * 5) - ex) * look
      ey += ((inside ? clamp((my - me.y) / 90, -2.5, 3) : 1) - ey) * look
    } else peek = 0
    swayV += (-mood.sway * 190 - swayV * 5 - v * 0.02 + Math.sin(mood.t * 2.3) * 0.7 + mood.flash * Math.sin(mood.t * 60) * 26) * dt
    mood.sway = clamp(mood.sway + swayV * dt, -0.5, 0.5)
  }

  function drawHead() {
    const giant = shape === 'mark'
    const me = seat()
    mood.ex = ex; mood.ey = ey; mood.anger = anger
    let size = 1
    if (pop >= 0) size = pop < 0.15 ? 1 - 0.85 * (pop / 0.15) ** 2 : pop < 0.34 ? 0.15 + 0.97 * ((pop - 0.15) / 0.19) : 1.12 - 0.12 * Math.min(1, (pop - 0.34) / 0.1)
    g!.save()
    g!.translate(me.x, me.y)
    g!.rotate(tilt + (pop >= 0 ? clamp((tx[0] - x[0]) / 1800, -0.35, 0.35) : 0))
    const role = shape === 'tables' ? 5 : pose // at the hackathons he is the judge
    if (role && !giant && shape !== 'shield') {
      const k = ((POSE * r[0]) / 100) * size * (shape === 'tables' ? 1.4 : 1)
      g!.scale(k * (1 + squash * 0.07), k * (1 - squash * 0.09))
      g!.translate(-50, -50 + squash * 5)
      const done = ork.pose(role, mood)
      g!.restore()
      if (done) return
      g!.save()
      g!.translate(x[0], y[0])
    }
    const s = (me.r / HEAD_R) * size
    g!.scale(s, s)
    let drop = hang + jaw * (giant ? 20 : 62) - (giant ? anger * 6 : 0)
    if (giant) {
      // The jaw may never rise past the address, wherever the skull is.
      const lift = lunge >= 0 && zoom < 1 ? (1 - zoom) * 420 : 0
      drop = Math.max(drop, 236 / zoom - 243 + (lift + jaw * 5) / Math.min(1, zoom) + (ty[0] - y[0]) / s)
      g!.translate(0, 105); g!.scale(zoom, zoom); g!.translate(0, -105)
    }
    if (squash) { g!.translate(0, 190); g!.scale(1 + squash * 0.07, 1 - squash * 0.1); g!.translate(0, -190) }
    g!.translate(-200, -HEAD_C - jaw * (giant ? 5 : 12) - (lunge >= 0 && zoom < 1 ? (1 - zoom) * 420 : 0))
    mood.drop = drop
    ork.head(giant, mood)
    g!.restore()
  }

  function paint(top: number, idle = false) {
    if (!g || !form) return
    const { cells, labels } = form
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.save()
    if (idle) {
      // Only he is moving, so only his part of the canvas is drawn again.
      const me = seat(), w = me.r * 1.75
      g.beginPath()
      g.rect(me.x - w, me.y - top - w, w * 2, w * (shape === 'mark' ? 2.4 : 2))
      g.clip()
    }
    g.clearRect(0, 0, W, H)
    const home = fresh ? anchor?.closest<HTMLElement>('[data-ground]')?.getBoundingClientRect() : null
    if (home) {
      // Until they settle, cells keep to their own section and off the words of the last one.
      g.beginPath()
      g.rect(0, home.top + scrollY - top, W, home.height)
      g.clip()
    }
    if (W < 1024 && (shape === 'service' || shape === 'hero')) {
      // On a phone the words are right below, so nothing may spill onto them.
      g.beginPath()
      const from = shape === 'hero' ? ay - 10 - top : (anchor?.closest('[data-ground]')?.getBoundingClientRect().top ?? 0) + scrollY - top - 30
      g.rect(0, from, W, ay + bh + 6 - top - from)
      g.clip()
    }
    const fade = still.matches ? 1 : Math.max(0, (mix - 0.35) / 0.65)
    const focus = shape === 'rings' && inside ? ringAt(Math.hypot(mx - ax - bw / 2, my - ay - bh / 2)) : -1
    const line = (i: number) => {
      const c = cells[i], p = c.p
      if (cutUntil[i] > clock) return
      if (c.mate === undefined) { g.moveTo(x[p], y[p]); g.lineTo(x[i], y[i]); return }
      // Matched threads are drawn from one partner to the other.
      const t = drawn[i]
      if (!c.matched || !t) return
      const [qx, qy] = bend(x[p], y[p], x[i], y[i], 26)
      const ux = x[p] + (qx - x[p]) * t, uy = y[p] + (qy - y[p]) * t
      const wx = qx + (x[i] - qx) * t, wy = qy + (y[i] - qy) * t
      g.moveTo(x[p], y[p])
      g.quadraticCurveTo(ux, uy, ux + (wx - ux) * t, uy + (wy - uy) * t)
    }
    for (const { el, ink, shift, big } of bands) {
      const b = el.getBoundingClientRect()
      const y0 = b.top + scrollY - top
      if (y0 > H + TEETH_H * big || y0 + b.height < 0) continue
      g.save()
      g.beginPath()
      if (shift === null) g.rect(0, y0, W, b.height)
      else {
        g.moveTo(0, y0 + b.height)
        g.lineTo(0, y0)
        for (const [px, py] of TEETH) { const sx = px * big + shift; if (sx > -200 && sx < W + 200) g.lineTo(sx, y0 + 1 + (py - TEETH_H) * big) }
        g.lineTo(W, y0)
        g.lineTo(W, y0 + b.height)
      }
      g.clip()
      g.translate(0, -top)

      // Threads
      g.lineCap = 'butt'
      g.lineWidth = shape === 'pairs' ? 2.4 : 1.5
      g.strokeStyle = ink.thread
      g.globalAlpha = ink.alpha * fade
      const plain = g.lineWidth
      for (const wide of shape === 'hero' ? [5, 3, 1.5] : [0]) {
        g.lineWidth = wide ? wide * (W < 700 ? 0.6 : 1) : plain
        g.beginPath()
        if (fade) for (let i = 0; i < N; i++) if (cells[i].p >= 0 && r[i] > 0.4 && !lit[i] && !cells[i].dashed && (!wide || (cells[i].w ?? 1.5) === wide)) line(i)
        g.stroke()
      }
      if (fade && (hover >= 0 || focus >= 0)) {
        g.globalAlpha = fade
        g.lineWidth = 3
        g.strokeStyle = ink.tones[2]
        g.beginPath()
        for (let i = 0; i < N; i++) if (cells[i].p >= 0 && (lit[i] || (focus >= 0 && cells[i].g === focus))) line(i)
        g.stroke()
      }
      if (shape === 'pairs') {
        g.globalAlpha = 1
        g.lineWidth = 3.4
        g.strokeStyle = ink.tones[2]
        g.beginPath()
        for (let i = 0; i < N; i++) if (cells[i].p >= 0 && glow[i] > 0.12) line(i)
        g.stroke()
      }
      if (shape === 'shield' && landed) {
        // Strays leave a streak when they charge.
        g.globalAlpha = 0.7
        g.lineWidth = 3
        g.strokeStyle = ink.tones[2]
        g.beginPath()
        for (let i = SHIELD_BODY; i < N; i++) if (r[i] > 1 && Math.hypot(vx[i], vy[i]) > 260) { g.moveTo(x[i], y[i]); g.lineTo(x[i] - vx[i] * 0.055, y[i] - vy[i] * 0.055) }
        g.stroke()
      }
      g.globalAlpha = fade
      g.lineWidth = 1.5
      g.strokeStyle = ink.thread
      g.setLineDash([5, 6])
      g.beginPath()
      for (let i = 1; i < 22; i++) if (cells[i].dashed) { g.moveTo(x[0], y[0]); g.lineTo(x[i], y[i]) }
      if (ring > 2) { g.moveTo(x[0] + ring, y[0]); g.arc(x[0], y[0], ring, 0, 7) }
      g.stroke()
      g.setLineDash([])
      g.globalAlpha = 1

      if (shape === 'shield') {
        // He keeps watch from behind the plate.
        if (landed && (peek > 0.01 || still.matches)) drawHead()
        g.fillStyle = landed ? ink.ground : 'transparent'
        g.beginPath()
        for (let i = 0; i < SHIELD_EDGE; i++) i ? g.lineTo(x[i], y[i]) : g.moveTo(x[i], y[i])
        g.fill()
        g.strokeStyle = ink.thread
        g.globalAlpha = ink.alpha * fade
        g.beginPath()
        for (let i = SHIELD_EDGE; i < SHIELD_BODY; i++) if (cells[i].p >= 0 && r[i] > 0.4) line(i)
        g.stroke()
        g.globalAlpha = 1
      }

      // Cells: rivets when small, hex nuts when large
      for (let tone = 0; tone < 4; tone++) {
        g.fillStyle = ink.tones[tone]
        g.beginPath()
        for (let i = 0; i < N; i++) {
          const c = cells[i]
          const own = lit[i] || glow[i] > 0.45 || (focus >= 0 && c.g === focus) ? 2 : c.tone
          if (own !== tone || r[i] < 0.3 || c.hollow || (i === 0 && (form.core || shape === 'tables'))) continue
          if (r[i] < NUT) { g.moveTo(x[i] + r[i], y[i]); g.arc(x[i], y[i], r[i], 0, 7); continue }
          hex(x[i], y[i], r[i] * 1.06, i + (x[i] - tx[i]) * 0.02).forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py)))
          g.closePath()
        }
        g.fill()
      }
      g.fillStyle = ink.ground
      g.beginPath()
      for (let i = form.core || shape === 'tables' ? 1 : 0; i < N; i++) if (r[i] > 4 && !cells[i].hollow) { g.moveTo(x[i] + r[i] * 0.42, y[i]); g.arc(x[i], y[i], r[i] * 0.42, 0, 7) }
      g.fill()
      g.fillStyle = ink.ground
      g.strokeStyle = ink.thread
      for (let i = 1; i < N; i++) if (cells[i].hollow && r[i] > 0.8) {
        g.setLineDash(r[i] > 8 ? [4, 4] : [])
        g.beginPath()
        g.arc(x[i], y[i], r[i], 0, 7)
        g.fill()
        g.stroke()
      }
      g.setLineDash([])

      // Cracks where the ground was struck
      if (cracks.length) {
        g.strokeStyle = g.fillStyle = ink.tones[2]
        g.lineJoin = 'miter'
        for (const c of cracks) {
          const wide = c.lines[0] ? Math.hypot(...c.lines[0][c.lines[0].length - 1]) / 80 : 1
          const grown = Math.min(1, c.t / 0.06)
          const left = Math.max(0, 1 - c.t / 0.9)
          for (const l of c.lines) for (let k = 1; k < l.length; k++) {
            g.lineWidth = Math.max(0.4, (4 + 4 * wide) * left * (1 - k / l.length))
            g.beginPath()
            g.moveTo(c.x + l[k - 1][0] * grown, c.y + l[k - 1][1] * grown)
            g.lineTo(c.x + l[k][0] * grown, c.y + l[k][1] * grown)
            g.stroke()
          }
        }
      }

      // Labels
      g.globalAlpha = mix > 0.75 ? (mix - 0.75) * 4 : 0
      if (g.globalAlpha) {
        const size = W >= 1024 ? 15 : 13
        g.font = `400 ${size}px ${font}`
        g.textBaseline = 'middle'
        g.textAlign = 'center'
        for (const l of labels) {
          if (l.i && (burst > 0.08 || cracks.length)) continue // the branches are swinging; come back when they settle
          const half = g.measureText(diagram.labels[l.key]).width / 2 + 8
          const lx = clamp(x[l.i], half, W - half), ly = y[l.i] + labelY(l) * (l.i ? 1 + burst * 0.7 : 1) 
          if (W < 1024 && (shape === 'service' || shape === 'hero') && ly > ay + bh - 46) continue // would sit in the fade
          g.strokeStyle = ink.ground
          g.lineWidth = 9
          g.lineJoin = 'round'
          g.strokeText(diagram.labels[l.key], lx, ly)
          g.fillStyle = ink.label
          g.fillText(diagram.labels[l.key], lx, ly)
        }
      }
      g.globalAlpha = 1

      // Ground splinters fly behind him; pages and sparks from his hands fly in front.
      const behind = shape === 'service' || shape === 'hero' || shape === 'rings'
      const splinters = (front: boolean) => {
        g.fillStyle = front ? '#b9f3dc' : ink.tones[behind ? 1 : 2]
        g.strokeStyle = M
        for (const c of cracks) {
          if (!!c.front !== front) continue
          const left = Math.max(0, 1 - c.t / 0.9)
          g.lineWidth = 2 * left
          g.beginPath()
          for (const q of c.shards) if (front && q.s > 8) {
            // A loose page, turning as it falls.
            const h = q.s * left, w = h * 0.72 * Math.cos(q.a * 1.7), cs = Math.cos(q.a * 0.5), sn = Math.sin(q.a * 0.5)
            ;[[-w, -h], [w, -h * 0.86], [w, h], [-w, h * 0.86]].forEach(([u, v], k) => { const px = q.x + (u * cs - v * sn) * 0.62, py = q.y + (u * sn + v * cs) * 0.62; if (k) g.lineTo(px, py); else g.moveTo(px, py) })
            g.closePath()
          } else if (q.s * left > 1.6) for (let k = 0; k < 3; k++) {
            const a = q.a + k * 2.1 + (k === 1 ? 0.5 : 0), d = q.s * left
            if (k) g.lineTo(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d)
            else g.moveTo(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d)
          }
          g.fill()
          if (!front) g.stroke()
        }
      }
      if (behind) splinters(false)
      if (form.core || shape === 'tables') drawHead()
      if (!behind) splinters(false)
      splinters(true)
      g.restore()
    }
    const words = shape === 'mark' ? document.querySelector('.email')?.getBoundingClientRect().top : undefined
    if (words !== undefined || (W < 1024 && (shape === 'service' || shape === 'hero'))) {
      // Fade out just above the words instead of stopping at a line.
      const end = words !== undefined ? words + scrollY - top : ay + bh + 6 - top, fade = g.createLinearGradient(0, end - 46, 0, end)
      fade.addColorStop(0, 'rgba(0, 0, 0, 0)')
      fade.addColorStop(1, '#000')
      g.globalCompositeOperation = 'destination-out'
      g.fillStyle = fade
      g.fillRect(0, end - 46, W, words === undefined ? 48 : H)
      g.globalCompositeOperation = 'source-over'
    }
    g.restore()
    g.globalAlpha = 1
  }

  function frame(now: number) {
    raf = 0
    const idle = calm >= 0.2
    // At rest he only breathes, which needs half the frames.
    if (idle && now - last < 30) { raf = requestAnimationFrame(frame); return }
    const dt = last ? Math.min((now - last) / 1000, 0.034) : 0.016
    last = now
    velocity = velocity * 0.5 + ((scrollY - seenY) / dt) * 0.5
    speed = Math.abs(scrollY - seenY) / dt
    seenY = scrollY
    const scrolled = scrollY !== lastScroll
    if (press && now - press.t > 250 && press.i >= 0) seize()
    aim()
    if (!form) return
    if (inside) { mx = cx + scrollX; my = cy + scrollY }
    if (inside && held < 0 && !finger && (scrolled || count++ % 4 === 0)) light(onLink || mix < 1 ? -1 : pick(mx, my))
    const me = seat()
    const onStage = present() && me.y + me.r * 2 > scrollY && me.y - me.r * 2 < scrollY + innerHeight
    if (!still.matches && onStage && !(freeze > 0)) live(dt)
    if (still.matches) calm = 1
    else if (idle && calm >= 0.2) {}
    else if (freeze > 0) { freeze -= dt; calm = 0 }
    else { step(dt / 2); step(dt / 2) }
    // The step links stand aside while he swings.
    const swinging = shape === 'service' && (mood.act >= 0 || cracks.length > 0)
    if (swinging !== aside) { aside = swinging; root.classList.toggle('net-act', swinging) }
    const page = canvas.parentElement!.offsetHeight
    const top = Math.round(clamp(scrollY - (H - innerHeight) * (0.5 - clamp(velocity / 9000, -0.45, 0.45)), 0, Math.max(0, page - H)))
    const jx = shake ? Math.sin(now * 0.09) * shake : 0
    const jy = shake ? Math.cos(now * 0.117) * shake : 0
    canvas.style.transform = `translate(${jx.toFixed(1)}px, ${(top + jy).toFixed(1)}px)`
    paint(top, idle && calm >= 0.2)
    if (calm < 0.2 || (onStage && !still.matches)) raf = requestAnimationFrame(frame)
  }

  let over = false, focused = false
  let seenY = scrollY
  /** A press on a small cell becomes a grab only once it moves or lingers. */
  function seize() {
    if (!press) return
    const { x: px, y: py, i } = press
    press = null
    const hx = mx, hy = my
    mx = px; my = py
    grab(i)
    mx = hx; my = hy
  }
  const at = (e: PointerEvent) => { lastMove = performance.now(); cx = e.clientX; cy = e.clientY; mx = e.pageX; my = e.pageY }
  const move = (e: PointerEvent) => {
    const dx = e.pageX - mx, dy = e.pageY - my
    at(e)
    if (e.pointerType === 'touch') {
      // Read the gesture first: only a sideways pull takes hold, so scrolling is never hijacked.
      if (finger && held < 0) {
        const fx = Math.abs(e.pageX - finger.x), fy = Math.abs(e.pageY - finger.y)
        if (fx > 8 && fx > fy && shape === 'rings') { ringHeld = ringAt(Math.hypot(finger.x - ax - bw / 2, finger.y - ay - bh / 2)); if (ringHeld >= 0) finger = null }
        if (finger && fx > 8 && fx > fy) { const i = pick(finger.x, finger.y, 30); if (i >= 0) { mx = finger.x; my = finger.y; grab(i); at(e) } finger = null }
      }
      if (held >= 0 || shape === 'rings') { inside = true; onMove(dx, dy) }
      return stir()
    }
    inside = true
    if (press && Math.hypot(mx - press.x, my - press.y) > 6) { if (press.i >= 0) seize(); else press = null }
    onLink = !!(e.target as Element).closest?.('a')
    if (held < 0 && !press) light(onLink || mix < 1 ? -1 : pick(mx, my))
    if (dx > -300 && dx < 300) onMove(dx, dy)
    stir()
  }
  const down = (e: PointerEvent) => {
    const el = e.target as Element
    if (e.button || !form || el.closest?.('a, button')) return
    const touch = e.pointerType === 'touch'
    if (touch && !el.closest?.('.net')) return
    at(e)
    if (touch) { finger = { x: mx, y: my, id: e.pointerId }; return stir() }
    const text = el.closest?.('p, h1, h2, h3')
    if (shape === 'rings') {
      const k = ringAt(Math.hypot(mx - ax - bw / 2, my - ay - bh / 2))
      if (k >= 0 && !text) { ringHeld = k; root.classList.add('net-held'); e.preventDefault() }
    }
    const i = shape === 'rings' && ringHeld >= 0 ? -1 : pick(mx, my)
    // The ork and other heavy things are taken at once; for a small cell, wait to see if it is a click.
    if (i >= 0 && form.cells[i].r > 12) { grab(i); e.preventDefault() }
    else if (!text || (i >= 0 && r[i] > 5)) { press = { x: mx, y: my, t: performance.now(), i }; if (!text) e.preventDefault() }
    stir()
  }
  const up = (e: PointerEvent) => {
    if (held >= 0) drop(e.type === 'pointerup')
    else if (press) { if (e.type === 'pointerup') stomp(press.x, press.y) }
    else if (finger && e.type === 'pointerup') stomp(finger.x, finger.y)
    finger = null
    press = null
    ringHeld = -1
    root.classList.remove('net-held')
    if (e.pointerType === 'touch') { gaze = { x: e.pageX, y: e.pageY, until: performance.now() + 2600 }; inside = false; mx = my = FAR; light(-1) }
    stir()
  }
  const leave = () => { inside = false; mx = my = FAR; light(-1); stir() }
  const bait = (e: Event) => {
    if (e.type === 'pointerenter') over = true
    if (e.type === 'pointerleave') over = false
    if (e.type === 'focus') focused = true
    if (e.type === 'blur') focused = false
    const was = bitten
    bitten = over || focused
    if (was && !bitten) bite = 0.12
    stir()
  }

  const off = new AbortController()
  const on = { signal: off.signal, passive: true }
  addEventListener('scroll', stir, on)
  addEventListener('ork-art', wake, on)
  // Provoked past his limit: the whole page takes the blow.
  addEventListener('waaagh', (e) => {
    if (!form) return
    const { x: px, y: py } = (e as CustomEvent<{ x: number; y: number }>).detail
    mood.flash = 1; anger = 1; burst = Math.max(burst, 1.1); squash = 1
    impact(26, 0.09)
    crack(px, py, 3.4)
    wave(px, py, 3)
    if (pose) act(); else if (form.core) { bite = -1; jaw = 1; if (shape === 'mark') lunge = 0; else bite = 0.1 }
    stir()
  }, on)
  addEventListener('resize', resize, on)
  if (!still.matches) {
    addEventListener('pointermove', move, on)
    addEventListener('pointerdown', down, { signal: off.signal })
    addEventListener('pointerup', up, on)
    addEventListener('pointercancel', up, on)
    addEventListener('blur', () => { drop(false); press = null; ringHeld = -1; root.classList.remove('net-held'); wake() }, on)
    root.addEventListener('pointerleave', leave, on)
    document.querySelector('.ork')?.addEventListener('pointerenter', () => form?.core && chomp(), on)
    for (const el of document.querySelectorAll('[data-bite]')) {
      for (const t of ['pointerenter', 'pointerleave', 'focus', 'blur']) el.addEventListener(t, bait, on)
      el.addEventListener('click', () => { if (shape === 'mark') { lunge = 0; bite = -1; stir() } }, on)
    }
  }
  const watch = new MutationObserver(stir)
  anchors.forEach((a) => watch.observe(a, { attributeFilter: ['data-state'] }))
  const size = new ResizeObserver(wake)
  size.observe(canvas.parentElement!)

  resize()
  root.classList.add('net-live')
  return () => {
    off.abort()
    watch.disconnect()
    size.disconnect()
    cancelAnimationFrame(raf)
    root.classList.remove('net-live', 'net-grab', 'net-held', 'net-act')
    anchors.forEach((a) => a.classList.remove('on', 'seen', 'landed'))
  }
}
