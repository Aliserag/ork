import { diagram } from '@/content/site'
import { LANES, N, NUT, RINGS, SHIELD_BODY, SHIELD_EDGE, bend, build, hex, inShield, labelY, shieldBox, type Formation, type Shape } from './network'
import { HEAD, HEAD_C, HEAD_R } from './ork'
import { TEETH, TEETH_H, teethShift } from './teeth'

type Ground = 'field' | 'moss' | 'green' | 'lichen'
type Ink = { thread: string; tones: string[]; ground: string; label: string; alpha: number }

const F = '#eef1ec', M = '#16302a', G = '#2f6b4f', L = '#c9d3cc', I = '#5e7066'
// tones: soft, strong, core, receded
const INK: Record<Ground, Ink> = {
  field: { thread: G, tones: [I, G, M, L], ground: F, label: I, alpha: 0.6 },
  moss: { thread: L, tones: ['#8fa698', L, F, '#3d5a50'], ground: M, label: L, alpha: 0.45 },
  green: { thread: F, tones: [L, F, F, '#5b8c74'], ground: G, label: F, alpha: 0.5 },
  lichen: { thread: G, tones: [I, G, M, '#a9b8ae'], ground: L, label: M, alpha: 0.6 },
}
const REACH = 130 // cursor influence, px
const FAR = -1e5
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

export function startNetwork(canvas: HTMLCanvasElement) {
  const g = canvas.getContext('2d')
  if (!g) return () => {}
  const root = document.documentElement
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const font = getComputedStyle(document.body).fontFamily
  const head = HEAD.map((p) => ({ ...p, path: new Path2D(p.d) }))
  const anchors = [...document.querySelectorAll<HTMLElement>('[data-net]')]
  const bands = [...document.querySelectorAll<HTMLElement>('[data-ground]')].map((el) => {
    const teeth = el.querySelector<HTMLElement>(':scope > [data-teeth]')
    return { el, ink: INK[el.dataset.ground as Ground], shift: teeth ? teethShift(Number(teeth.dataset.teeth)) : null }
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
  let cracks: { x: number; y: number; t: number; lines: [number, number][][]; shards: { x: number; y: number; vx: number; vy: number; s: number; a: number }[] }[] = []
  let pulses: { lane: number; t: number }[] = []
  let queue: { i: number; at: number }[] = []
  let raidAt = 0, swapAt = 0
  /** Hold everything still for a moment, so a hit lands. */
  const impact = (power: number, hold = 0.055) => { shake = Math.max(shake, power); if (clock > hitAt) { freeze = hold; hitAt = clock + 0.22 } }
  const spin = new Float32Array(8), spinV = new Float32Array(8)

  const wake = () => { calm = 0; if (!raf) { last = 0; raf = requestAnimationFrame(frame) } }
  const stir = () => { age = 0; wake() }
  const wave = (px: number, py: number, power = 1) => { if (waves.length < 5) waves.push({ x: px, y: py, t: 0, power }) }
  const chomp = () => { if (!still.matches) { if (bite < 0) bite = 0; stir() } }

  function resize() {
    const w = root.clientWidth
    const h = innerHeight
    if (w === W && h <= H / 1.24) return wake()
    W = w
    H = Math.ceil(h * 1.3)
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
    if (best === anchor && (px !== ax || py !== ay)) {
      const dx = px - ax, dy = py - ay
      for (let i = 0; i < N; i++) { x[i] += dx; y[i] += dy; tx[i] += dx; ty[i] += dy }
    }
    const moved = best !== anchor
    if (moved) { press = null; ringHeld = -1 }
    anchor = best; ax = px; ay = py; bw = box.width; bh = box.height
    const next = `${anchors.indexOf(best)}:${best.dataset.state}:${Math.round(bw)}:${Math.round(bh)}`
    if (next === key) return
    const first = !form
    key = next
    shape = best.dataset.net as Shape
    form = build(shape, bw, bh, Number(best.dataset.state))
    light(-1)
    if (held >= 0) drop(false)
    glow.fill(0); drawn.fill(0); spin.fill(0); spinV.fill(0)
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
    if (jump) { mix = 1; landed = true; ring = form.ring; hang = form.open }
    else { mix = moved && speed > 2500 ? 0.4 : 0; landed = false }
    if (shape === 'mark' && moved && !jump) {
      // Skull from above, jaw from below: he closes around the address without crossing it.
      const s = form.cells[0].r / HEAD_R
      x[0] = tx[0]; y[0] = ty[0] - 460; vx[0] = vy[0] = wait[0] = 0; r[0] = form.cells[0].r
      hang = form.open + 900 / s
    }
    if (first && !still.matches) opening = 0
    calm = age = clock = 0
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
    if (shape === 'pairs') {
      form.cells.forEach((c, i) => { const d = Math.hypot(x[i] - px, y[i] - py); if (d < 150 && !c.matched) queue.push({ i, at: clock + d / 420 }) })
    }
    if (shape === 'rings') for (let k = 0; k < 6; k++) spinV[k] += (k % 2 ? -1 : 1) * 3.2
    if (form.core) chomp()
    shake = Math.max(shake, 7)
    wave(px, py, 1.5)
    if (shape === 'mark') { vy[0] -= 620; return }
    if (shape === 'pairs' || (form.core && Math.hypot(px - x[0], py - y[0]) < r[0] * 1.2)) return
    const turn = Math.random() * 6
    cracks.push({
      x: px, y: py, t: 0,
      lines: Array.from({ length: 5 }, (_, k) => {
        // Main fractures, each splitting once.
        const main = fracture(0, 0, turn + (k * Math.PI * 2) / 5 + (Math.random() - 0.5) * 0.7, 5, 18)
        const from = main[2]
        return [main, [from, ...fracture(from[0], from[1], Math.atan2(from[1], from[0]) + (k % 2 ? 0.9 : -0.9), 3, 11).slice(1)]]
      }).flat(),
      shards: Array.from({ length: 9 }, () => {
        const a = Math.random() * 6.3, v = 160 + Math.random() * 300
        return { x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 220, s: 4 + Math.random() * 8, a }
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
    if (thrown) wave(x[held], y[held], clamp(v / 1400, 0.2, 1.6))
    // A plain click on the ork gets the whole bite; a throw goes straight to the slam.
    if (roar) { roar = false; bite = moved < 6 ? 0 : 0.12 }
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
          if (q > 120) continue
          const s = 1 - q / 120
          vx[e] -= (dx / d) * s * (hard ? 620 : 240); vy[e] -= (dy / d) * s * (hard ? 620 : 240)
          glow[e] = Math.max(glow[e], s)
        }
        if (hard) {
          // The whole plate rocks back.
          for (let e = 0; e < SHIELD_BODY; e++) { vx[e] -= (dx / d) * 130; vy[e] -= (dy / d) * 130 }
          impact(6, 0.035)
        }
      }
    } else if (shape === 'tables' && clock > swapAt && mix === 1) {
      const hubs = cells.flatMap((c, i) => (c.tone === 2 ? [i] : []))
      const away = (i: number) => Math.hypot(x[i] - tx[i], y[i] - ty[i]) > 36
      for (const a of hubs) for (const o of hubs) {
        if (a === o || !away(a) || clock <= swapAt) continue
        const dx = x[o] - x[a], dy = y[o] - y[a], d = Math.hypot(dx, dy) || 1
        // A hub is 0.3 of its table's radius.
        if (d > ((cells[a].r + cells[o].r) / 0.3) * 0.72) continue
        const ma = cells[a].r, mo = cells[o].r, push = 900
        if (a !== held) { vx[a] = -(dx / d) * push * (mo / (ma + mo)); vy[a] = -(dy / d) * push * (mo / (ma + mo)) }
        if (o !== held) { vx[o] = (dx / d) * push * (ma / (ma + mo)) * 1.3; vy[o] = (dy / d) * push * (ma / (ma + mo)) * 1.3 }
        swap(cells[a].g!, cells[o].g!)
        swapAt = clock + 0.7
        impact(8)
        wave(x[a] + dx / 2, y[a] + dy / 2, 0.6)
      }
    } else if (shape === 'rings') {
      for (let k = 0; k < 6; k++) {
        if (k !== ringHeld) spin[k] += spinV[k] * dt
        spinV[k] *= Math.exp(-dt * 2.2)
        if (Math.abs(spinV[k]) < 0.004) spinV[k] = 0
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
        spinV[ringHeld] = clamp(da * 40, -8, 8)
        return
      }
      const k = ringAt(q)
      if (k >= 0) spinV[k] = clamp(spinV[k] + ((qx * dy - qy * dx) / (q * q)) * 5, -5, 5)
    }
  }
  const ringAt = (q: number) => { const k = Math.round((q / ((Math.min(bw, bh) / 600) * RINGS) - 88) / 33.6); return k >= 0 && k < 6 ? k : -1 }

  function step(dt: number) {
    const cells = form!.cells
    clock += dt
    age += dt
    mix = Math.min(1, mix + dt / 0.7)
    ring += (form!.ring - ring) * Math.min(1, dt * 9)
    hang += (form!.open - hang) * Math.min(1, dt * 11)
    rules(dt)

    // The new shape hits home.
    if (!landed && mix > 0.72) {
      landed = true
      shake = Math.max(shake, shape === 'mark' ? 9 : 4)
      if (form!.core) wave(tx[0], ty[0], 0.8)
      if (form!.core) bite = 0.06
      if (shape === 'streams') for (let l = 0; l < LANES; l++) pulses.push({ lane: l, t: -l * 0.03 })
      if (shape === 'shield') raid(ax, ay + bh / 2, 6)
    }

    if (opening >= 0) {
      opening += dt
      if (opening > 0.26 && opening - dt <= 0.26) { bite = 0.12; wave(tx[0], ty[0], 1.6) }
      if (opening > 1.2) opening = -1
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
        impact(shape === 'mark' ? 13 : 8, 0.06)
        wave(x[0], y[0], shape === 'mark' ? 2.6 : 1.2)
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
    const locked = shape === 'mark' && bitten
    const lookX = inside && !locked ? clamp((mx - x[0]) / 60, -6, 6) : 0
    const lookY = locked ? 3 : inside ? clamp((my - y[0]) / 90, -2.5, 3) : 0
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

    const hub = shape === 'tables' && hover >= 0 && cells[hover].tone === 2 ? hover : -1
    const focus = shape === 'rings' && inside ? ringAt(Math.hypot(mx - ax - bw / 2, my - ay - bh / 2)) : -1
    let fast = 0
    for (let i = 0; i < N; i++) {
      const c = cells[i]
      const p = c.p
      if (wait[i] > 0) { wait[i] -= dt; fast = 9; continue }
      let hx = tx[i], hy = ty[i]
      let grow = 1 + glow[i] * (c.r > 5 ? 0.35 : 0.9)
      if (shape === 'rings' && i && spin[c.g!]) {
        const cs = Math.cos(spin[c.g!]), sn = Math.sin(spin[c.g!]), ox = hx - ax - bw / 2, oy = hy - ay - bh / 2
        hx = ax + bw / 2 + ox * cs - oy * sn
        hy = ay + bh / 2 + ox * sn + oy * cs
      }
      if (shape === 'mark' && i) { const s = 1 + jaw * 0.05 * (c.g! + 1); hx = tx[0] + (hx - tx[0]) * s; hy = ty[0] + (hy - ty[0]) * s }
      if (focus >= 0 && c.g === focus) grow += 0.55
      if (hub >= 0 && c.g === cells[hub].g && i !== hub) { hx += (x[hub] - hx) * 0.16; hy += (y[hub] - hy) * 0.16; grow += 0.2 }
      let hard = 1
      if (opening >= 0 && i) {
        // First move: the ork draws everything in, then lets go.
        const d = Math.hypot(hx - tx[0], hy - ty[0])
        if (opening < 0.24 + d * 0.0007) { hx += (tx[0] - hx) * 0.24; hy += (ty[0] - hy) * 0.24; hard = 2.4 }
      }
      let qx = hx + pull[i * 2], qy = hy + pull[i * 2 + 1]
      if (p >= 0 && !pull[i * 2] && c.mate === undefined) { qx += (x[p] - tx[p]) * tie; qy += (y[p] - ty[p]) * tie }
      if (c.mate !== undefined && c.matched && (held === c.mate)) { qx += (x[held] - tx[held]) * 0.5; qy += (y[held] - ty[held]) * 0.5 }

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
        const k = (loose ? 9 : 150 * pace[i]) * mass * hard
        const d = (loose ? 2.6 : 15 * Math.sqrt(pace[i])) * Math.sqrt(hard) + Math.max(0, age - 1.6) * 8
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
        for (const w of waves) {
          const dx = x[i] - w.x, dy = y[i] - w.y, q = Math.hypot(dx, dy) || 1
          const gap = q - w.t * 1500
          if (gap < 0 && gap > -90 && i) { const s = 14000 * w.power * Math.exp(-q / (shape === 'mark' ? 700 : 330)) * mix; fx += (dx / q) * s; fy += (dy / q) * s }
        }
        vx[i] += fx * dt; vy[i] += fy * dt
        x[i] += vx[i] * dt; y[i] += vy[i] * dt
      }
      if (c.r > 12) grow = Math.min(grow, i === 0 && form!.core ? 1.02 : 1.1)
      r[i] += (c.r * grow - r[i]) * Math.min(1, dt * 12)
      fast = Math.max(fast, Math.abs(vx[i]) + Math.abs(vy[i]), Math.abs(c.r * grow - r[i]) * 20)
    }
    const busy = held >= 0 || ringHeld >= 0 || press || sated || anger || waves.length || cracks.length || pulses.length || queue.length || shake || bite >= 0 || opening >= 0 || spinV.some((v) => v)
      || glow.some((v) => v) || (shape === 'pairs' && cells.some((c, i) => c.matched && drawn[i] < 1))
    calm = fast < 1.5 && mix === 1 && !busy ? calm + dt : 0
  }

  function drawHead(k: number) {
    const s = r[0] / HEAD_R
    g!.save()
    g!.translate(x[0], y[0])
    g!.rotate(tilt)
    g!.scale(s, s)
    const drop = hang + jaw * (shape === 'mark' ? 32 : 58) - (shape === 'mark' ? anger * 6 : 0)
    g!.translate(-200, -HEAD_C - jaw * 9)
    g!.miterLimit = 3
    g!.lineCap = 'butt'
    for (const p of head) {
      g!.save()
      if (p.part === 'jaw') g!.translate(0, drop)
      if (p.part === 'mouth') { g!.translate(0, 240); g!.scale(1, 1 + drop / 80); g!.translate(0, -240) }
      if (p.part === 'eye') { g!.translate(ex, ey + 200 + anger * 5); g!.scale(1, 1 - anger * 0.38); g!.translate(0, -200) }
      if (p.part === 'brow') g!.translate(0, anger * 8)
      g!.globalAlpha = (p.alpha ?? 1) * k
      if (p.stroke) { g!.strokeStyle = p.stroke; g!.lineWidth = p.w!; }
      if (p.fill) { g!.fillStyle = p.fill; g!.fill(p.path) }
      if (p.stroke) g!.stroke(p.path)
      g!.restore()
    }
    g!.restore()
  }

  function paint(top: number) {
    if (!g || !form) return
    const { cells, labels } = form
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, W, H)
    const fade = still.matches ? 1 : Math.max(0, (mix - 0.35) / 0.65)
    const focus = shape === 'rings' && inside ? ringAt(Math.hypot(mx - ax - bw / 2, my - ay - bh / 2)) : -1
    const line = (i: number) => {
      const c = cells[i], p = c.p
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
    for (const { el, ink, shift } of bands) {
      const b = el.getBoundingClientRect()
      const y0 = b.top + scrollY - top
      if (y0 > H + TEETH_H || y0 + b.height < 0) continue
      g.save()
      g.beginPath()
      if (shift === null) g.rect(0, y0, W, b.height)
      else {
        g.moveTo(0, y0 + b.height)
        g.lineTo(0, y0)
        for (const [px, py] of TEETH) { const sx = px + shift; if (sx > -80 && sx < W + 80) g.lineTo(sx, y0 + 1 - TEETH_H + py) }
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
      g.beginPath()
      if (fade) for (let i = 0; i < N; i++) if (cells[i].p >= 0 && r[i] > 0.4 && !lit[i] && !cells[i].dashed) line(i)
      g.stroke()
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
      if (shape === 'shield') {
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

      // Cells: rivets when small, hex nuts when large
      for (let tone = 0; tone < 4; tone++) {
        g.fillStyle = ink.tones[tone]
        g.beginPath()
        for (let i = 0; i < N; i++) {
          const c = cells[i]
          const own = lit[i] || glow[i] > 0.45 || (focus >= 0 && c.g === focus) ? 2 : c.tone
          if (own !== tone || r[i] < 0.3 || c.hollow || (i === 0 && form.core)) continue
          if (r[i] < NUT) { g.moveTo(x[i] + r[i], y[i]); g.arc(x[i], y[i], r[i], 0, 7); continue }
          hex(x[i], y[i], r[i] * 1.06, i + (x[i] - tx[i]) * 0.02).forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py)))
          g.closePath()
        }
        g.fill()
      }
      g.fillStyle = ink.ground
      g.beginPath()
      for (let i = form.core ? 1 : 0; i < N; i++) if (r[i] > 4 && !cells[i].hollow) { g.moveTo(x[i] + r[i] * 0.42, y[i]); g.arc(x[i], y[i], r[i] * 0.42, 0, 7) }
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

      if (form.core) drawHead(1)

      // Cracks where the ground was struck
      if (cracks.length) {
        g.strokeStyle = g.fillStyle = ink.tones[2]
        g.lineJoin = 'miter'
        for (const c of cracks) {
          const grown = Math.min(1, c.t / 0.06)
          const left = Math.max(0, 1 - c.t / 0.9)
          for (const l of c.lines) for (let k = 1; k < l.length; k++) {
            g.lineWidth = Math.max(0.4, 6 * left * (1 - k / l.length))
            g.beginPath()
            g.moveTo(c.x + l[k - 1][0] * grown, c.y + l[k - 1][1] * grown)
            g.lineTo(c.x + l[k][0] * grown, c.y + l[k][1] * grown)
            g.stroke()
          }
          g.beginPath()
          for (const q of c.shards) for (let k = 0; k < 3; k++) {
            const a = q.a + k * 2.1 + (k === 1 ? 0.5 : 0), d = q.s * left
            if (k) g.lineTo(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d)
            else g.moveTo(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d)
          }
          g.fill()
        }
      }

      // Labels
      g.globalAlpha = mix > 0.75 ? (mix - 0.75) * 4 : 0
      if (g.globalAlpha) {
        const size = W >= 1600 ? 15 : 13
        g.font = `400 ${size}px ${font}`
        g.textBaseline = 'middle'
        g.textAlign = 'center'
        for (const l of labels) {
          const lx = x[l.i], ly = y[l.i] + labelY(l) + (l.i === 0 && !l.up ? jaw * 20 : 0)
          const half = g.measureText(diagram.labels[l.key]).width / 2 + 6
          g.fillStyle = ink.ground
          g.fillRect(lx - half, ly - size * 0.8, half * 2, size * 1.6)
          g.fillStyle = ink.label
          g.fillText(diagram.labels[l.key], lx, ly)
        }
      }
      g.restore()
    }
    g.globalAlpha = 1
  }

  function frame(now: number) {
    raf = 0
    const dt = last ? Math.min((now - last) / 1000, 0.034) : 0.016
    last = now
    speed = Math.abs(scrollY - seen) / dt
    seen = scrollY
    const scrolled = scrollY !== lastScroll
    if (press && now - press.t > 250 && press.i >= 0) seize()
    aim()
    if (!form) return
    if (inside) { mx = cx + scrollX; my = cy + scrollY }
    if (inside && held < 0 && !finger && (scrolled || count++ % 4 === 0)) light(onLink || mix < 1 ? -1 : pick(mx, my))
    if (still.matches) calm = 1
    else if (freeze > 0) { freeze -= dt; calm = 0 }
    else { step(dt / 2); step(dt / 2) }
    const page = canvas.parentElement!.offsetHeight
    const top = Math.round(clamp(scrollY - (H - innerHeight) / 2, 0, Math.max(0, page - H)))
    const jx = shake ? Math.sin(now * 0.09) * shake : 0
    const jy = shake ? Math.cos(now * 0.117) * shake : 0
    canvas.style.transform = `translate(${jx.toFixed(1)}px, ${(top + jy).toFixed(1)}px)`
    paint(top)
    if (calm < 0.2) raf = requestAnimationFrame(frame)
  }

  let bitten = false
  let seen = scrollY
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
  const at = (e: PointerEvent) => { cx = e.clientX; cy = e.clientY; mx = e.pageX; my = e.pageY }
  const move = (e: PointerEvent) => {
    const dx = e.pageX - mx, dy = e.pageY - my
    at(e)
    if (e.pointerType === 'touch') {
      // Read the gesture first: only a sideways pull takes hold, so scrolling is never hijacked.
      if (finger && held < 0) {
        const fx = Math.abs(e.pageX - finger.x), fy = Math.abs(e.pageY - finger.y)
        if (fx > 8 && fx > fy) { const i = pick(finger.x, finger.y, 30); if (i >= 0) { mx = finger.x; my = finger.y; grab(i); at(e) } finger = null }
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
    if (e.pointerType === 'touch') { inside = false; mx = my = FAR; light(-1) }
    stir()
  }
  const leave = () => { inside = false; mx = my = FAR; light(-1); stir() }
  const bait = (e: Event) => {
    bitten = e.type === 'pointerenter' || e.type === 'focus'
    if (!bitten) bite = 0.12
    stir()
  }

  const off = new AbortController()
  const on = { signal: off.signal, passive: true }
  addEventListener('scroll', stir, on)
  addEventListener('resize', resize, on)
  if (!still.matches) {
    addEventListener('pointermove', move, on)
    addEventListener('pointerdown', down, { signal: off.signal })
    addEventListener('pointerup', up, on)
    addEventListener('pointercancel', up, on)
    addEventListener('blur', () => { drop(false); press = null; ringHeld = -1; root.classList.remove('net-held'); wake() }, on)
    root.addEventListener('pointerleave', leave, on)
    document.querySelector('.ork')?.addEventListener('pointerenter', () => form?.core && chomp(), on)
    for (const el of document.querySelectorAll('[data-bite]')) for (const t of ['pointerenter', 'pointerleave', 'focus', 'blur']) el.addEventListener(t, bait, on)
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
    root.classList.remove('net-live', 'net-grab', 'net-held')
  }
}
