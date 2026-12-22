// One population of cells that regroups into a different shape for every section.
// Pure and deterministic, so the server SVG and the browser canvas draw the same thing.

import { HEAD_C, HEAD_R } from './ork'

export const N = 400
const TEAM = 1
const PROTO = 4
const DEV = 6
const FILL = 22

/** tone: 0 soft, 1 strong, 2 core, 3 receded. g: group. mate: cell to match with. */
export type Cell = {
  x: number; y: number; r: number; p: number; tone: 0 | 1 | 2 | 3
  hollow?: boolean; dashed?: boolean; g?: number; /** thread width */ w?: number; mate?: number; matched?: boolean
}
export type LabelKey = 'platform' | 'team' | 'prototype' | 'shipped' | 'outside' | 'partner' | 'builder'
/** ext is how far the labeled group reaches, so the text always clears it. */
export type Label = { i: number; key: LabelKey; up: boolean; ext: number; intro?: boolean }
export type Formation = { cells: Cell[]; labels: Label[]; ring: number; core: boolean; tie: number }
export type Shape = 'hero' | 'service' | 'streams' | 'shield' | 'pairs' | 'tables' | 'rings' | 'mark'

const TAU = Math.PI * 2
const GOLD = Math.PI * (3 - Math.sqrt(5))
const rad = (deg: number) => (deg * Math.PI) / 180
const rnd = (i: number, salt = 0) => {
  const s = Math.sin(i * 127.1 + salt * 311.7 + 7.3) * 43758.5453
  return s - Math.floor(s)
}

export function build(shape: Shape, w: number, h: number, state = 0): Formation {
  const cells: Cell[] = Array.from({ length: N }, () => ({ x: 0, y: 0, r: 0, p: -1, tone: 0 }))
  const f: Formation = { cells, labels: [], ring: 0, core: false, tie: 0.8 }
  ;({ hero, service, streams, shield, pairs, tables, rings, mark })[shape](f, w, h, state)
  return f
}

export const labelY = (l: Label) => (l.up ? -1 : 1) * (l.ext + 34)

/** Scale a drawing made in a 600 unit square to fit the box, centered. */
function fit(f: Formation, w: number, h: number, zoom = 1) {
  const box = Math.min(w, h)
  const s = (box / 600) * zoom
  const dot = box < 420 ? 1.45 : 1
  f.core = true
  f.cells.forEach((c, i) => {
    c.x = w / 2 + (c.x - 300) * s
    c.y = h / 2 + (c.y - 300) * s
    c.r *= s * (i >= FILL ? dot : 1)
  })
  for (const l of f.labels) l.ext *= s
  // On a phone, name only what the step adds.
  if (box < 420) f.labels = f.labels.filter((l) => l.intro)
  f.ring *= s
}

function polar(c: Cell, r: number, a: number) {
  c.x = 300 + Math.cos(a) * r
  c.y = 300 + Math.sin(a) * r
}

/** Hero: the ork, with a few heavy branches driven out from behind him, each splitting towards its end. */
function hero(f: Formation, w: number, h: number) {
  Object.assign(f.cells[0], { x: 300, y: 300, r: 158, tone: 2 })
  ;[205, 335, 90].forEach((deg, j) => {
    polar(f.cells[TEAM + j], j === 2 ? 222 : 236, rad(deg))
    Object.assign(f.cells[TEAM + j], { r: 12, p: 0, tone: 0, w: 5 })
  })
  const roomy = w > 900
  const limbs = 18, each = Math.floor((N - 4) / limbs)
  let i = 4
  for (let b = 0; b < limbs; b++) {
    // Leave the top and bottom open for the two labels, and the first branch short of the Contact link.
    const half = b % (limbs / 2)
    const deg = (b < limbs / 2 ? -75 : 105) + half * (150 / (limbs / 2 - 1)) + (rnd(b, 5) - 0.5) * 7
    const a = rad(deg)
    // Towards the headline the branches stay short; the other way they run off the page.
    const left = Math.max(0, -Math.cos(a))
    const reach = (roomy ? (b ? 380 : 246) - 152 * left ** 0.7 : 286) + (rnd(b, 6) - 0.5) * (roomy ? 24 : 44)
    const stem = 8
    let host = 0
    const trunk: number[] = []
    for (let k = 0; k < each; k++, i++) {
      const c = f.cells[i]
      c.g = b
      if (k < stem) {
        const u = (k + 1) / stem
        polar(c, 150 + (reach - 150) * u, a + Math.sin(u * 3 + b) * 0.05)
        Object.assign(c, { p: host, r: k === stem - 1 ? 11 : k === 4 ? 7.5 : 3.2, tone: 1, w: u < 0.55 ? 5 : 3 })
        host = i
        trunk.push(i)
        continue
      }
      // Two forks near the end of every branch.
      const q = k - stem, side = q % 2 ? 1 : -1, step = Math.floor(q / 2)
      const from = step ? i - 2 : trunk[side > 0 ? 4 : 5]
      const o = f.cells[from], turn = a + side * (0.95 - step * 0.13) + (rnd(i) - 0.5) * 0.5
      const d = 17 + rnd(i, 1) * 8
      if (step > 4 || ((!roomy || left > 0.35) && step > 2)) { Object.assign(c, { x: o.x, y: o.y, r: 0, p: -1 }); continue }
      Object.assign(c, { x: o.x + Math.cos(turn) * d, y: o.y + Math.sin(turn) * d, p: from, tone: step > 1 ? 1 : 0, r: step === 4 || ((!roomy || left > 0.35) && step === 2) ? 6 : 2.4 + rnd(i, 2), w: step < 2 ? 3 : 1.5 })
    }
  }
  f.labels.push({ i: 0, key: 'platform', up: true, ext: 196, intro: true })
  f.labels.push({ i: 3, key: 'team', up: false, ext: 12, intro: true })
  fit(f, w, h)
}

// Sixteen places on the outer ring, 15 degrees apart, that leave room for the team and the labels.
const CROWD = [1, 2, 4, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 22, 20, 23]

/** Services: states 0 to 6. The ork stands in the middle; each new node grows its own fan of cells. */
function service(f: Formation, w: number, h: number, state: number) {
  const wide = state >= 6
  const small = Math.min(w, h) < 520
  const early = state < 4
  const angle: number[] = []
  const at = (i: number, r: number, deg: number, extra: Partial<Cell>) => {
    polar(f.cells[i], r, rad(deg))
    Object.assign(f.cells[i], extra)
    angle[i] = rad(deg)
  }
  Object.assign(f.cells[0], { x: 300, y: 300, r: 150, tone: 2 })
  f.ring = state === 1 || state === 2 ? 192 : 0
  const trained = state === 5
  ;[225, 315, 90].forEach((deg, j) => at(TEAM + j, trained ? 212 : 204, deg, { r: trained ? 22 : state > 5 ? 11 : 10, p: 0, tone: trained ? 2 : state > 5 ? 1 : 0 }))
  ;[0, 45].forEach((deg, j) => {
    const on = state >= 2
    const trial = state === 2
    at(PROTO + j, on ? 208 : 0, deg, { r: on ? (trial ? 20 : state === 3 ? 22 : 11) : 0, p: 0, tone: trained ? 3 : 1, hollow: trial, dashed: trial })
  })
  for (let j = 0; j < 16; j++) {
    const on = state >= 4 && (j < 8 || wide)
    const deg = wide ? CROWD[j] * 15 : 22.5 + 45 * j
    at(DEV + j, on ? (wide ? 226 + (j % 3) * 13 : 240) : 0, deg, { r: on ? (wide ? 8.5 : 11) : 0, p: 0, tone: trained ? 3 : 1 })
  }
  if (state === 3 && !small) f.cells[TEAM].r = 0
  const count: number[] = []
  const reachUp: number[] = []
  const reachDown: number[] = []
  const placed: number[][] = []
  for (let i = FILL; i < N; i++) {
    const k = i - FILL
    const c = f.cells[i]
    let host = k % 7 === 0 ? TEAM + ((k / 7) % 3) : k % 9 === 1 ? PROTO + (Math.floor(k / 9) % 2) : DEV + (k % 16)
    if (host >= DEV + 8 && !wide) host -= 8
    // Training moves cells from the outer ring into the team.
    if (trained && host >= DEV && Math.floor(k / 16) % 2) host = TEAM + (k % 3)
    // Build's title stands where the upper left team would be.
    const aside = state === 3 && !small && host === TEAM
    const on = !aside && (host < PROTO || (host < DEV ? state >= 2 : state >= 4))
    if (!on ) { Object.assign(c, { x: 300, y: 300, r: 0, p: 0 }); continue }
    const n = (count[host] = (count[host] ?? 0) + 1)
    if (n > (trained && host < PROTO ? (small ? 12 : 26) : wide ? 8 : 11)) { Object.assign(c, { x: f.cells[host].x, y: f.cells[host].y, r: 0, p: 0 }); continue }
    const base = f.cells[host]
    const spread = host < PROTO ? (trained ? 0.92 : 1.4) : host < DEV ? 1.25 : wide ? 1.35 : 1.2
    const a = angle[host] + (((n * 0.618) % 1) - 0.5) * 2 * spread
    const d = base.r + 5 + Math.sqrt(n) * (host >= DEV ? 9.6 : trained && host < PROTO ? 9.8 : 10)
    c.x = base.x + Math.cos(a) * d
    c.y = base.y + Math.sin(a) * d
    c.p = host
    let score = d
    for (const q of placed[host] ?? []) {
      const s = Math.hypot(f.cells[q].x - c.x, f.cells[q].y - c.y)
      if (s < score) { score = s; c.p = q }
    }
    ;(placed[host] ??= []).push(i)
    c.r = (host >= DEV && wide ? 2.6 : 3) + rnd(i) * 1.8 + (state === 2 && host >= PROTO ? 1 : 0)
    c.tone = host < PROTO ? (state < 5 ? 0 : 1) : trained ? 3 : 1
    if (state === 2 && host >= PROTO) c.hollow = true
    reachUp[host] = Math.max(reachUp[host] ?? base.r, base.y - c.y + c.r)
    reachDown[host] = Math.max(reachDown[host] ?? base.r, c.y - base.y + c.r)
  }
  const label = (i: number, key: LabelKey, up: boolean, intro = false) =>
    f.labels.push({ i, key, up, intro, ext: i ? (up ? reachUp : reachDown)[i] : 192 })
  label(0, 'platform', true, state === 1)
  if (state !== 4 && state !== 6) label(TEAM + 2, 'team', false, state === 1 || trained)
  if (state === 2) label(PROTO + 1, 'prototype', false, true)
  if (state === 3) label(small ? PROTO + 1 : PROTO, 'shipped', false, true)
  if (state === 4) { label(DEV + 6, 'outside', true, true); label(DEV + 1, 'partner', false, true) }
  if (wide) label(DEV + 14, 'builder', true, true)
  // Nothing may sit under a label.
  for (let i = FILL; i < N; i++) {
    const c = f.cells[i], q = f.cells[c.p]
    if (!c.r) continue
    const under = f.labels.some((l) => {
      const b = f.cells[l.i], ly = b.y + labelY(l)
      for (let t = 0; t <= 1; t += 0.25) if (Math.abs(c.x + (q.x - c.x) * t - b.x) < 60 && Math.abs(c.y + (q.y - c.y) * t - ly) < 19) return true
      return false
    })
    if (under || (c.p >= FILL && !q.r)) c.r = 0
  }
  // The view pulls back as the platform grows.
  fit(f, w, h, early ? (small ? 1.03 : 1.09) : 1)
}

export const LANES = 16

/** Flow: many streams through one narrow point, crossing the whole panel. */
function streams(f: Formation, w: number, h: number) {
  f.tie = 0.35
  const per = N / LANES
  const wide = w > 900
  f.cells.forEach((c, i) => {
    const lane = ((i % LANES) - (LANES - 1) / 2) / LANES
    const k = Math.floor(i / LANES)
    const t = k / (per - 1)
    const neck = 0.16 + 0.84 * Math.pow(Math.abs(t - 0.46) / 0.54, 1.5)
    const mid = wide ? 0.56 - 0.3 * t : 0.5
    c.x = w * (-0.03 + t * 1.06)
    c.y = h * mid + lane * h * (wide ? 0.8 - 0.3 * t : 0.86) * neck + Math.sin(t * TAU * 0.9 + 0.5) * h * 0.07
    c.r = 1.7 + rnd(i) * 1.8 + (rnd(i, 3) > 0.9 ? 4 : 0)
    c.p = k ? i - LANES : -1
    c.tone = 1
    c.g = i % LANES
  })
}

export const SHIELD_EDGE = 104
export const SHIELD_BODY = 330
export const shieldBox = (w: number, h: number) => {
  const m = Math.min(w * 0.68, h * 0.72)
  return { m, cx: w * 0.52, top: h / 2 - m * 0.4 }
}
/** Where the ork hides behind the shield: center and size. */
export const lookout = (w: number, h: number) => {
  const { m, cx, top } = shieldBox(w, h)
  return { x: cx, y: top - m * 0.1, r: m * 0.19 }
}
const crown = (u: number) => 0.055 * (1 - Math.abs(u) / 0.44)
const flank = (v: number) => (v < 0.42 ? 0.44 : 0.44 * Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.42) / 0.62, 2))))
/** Is a point, in shield units, within pad of the shield? */
export const inShield = (u: number, v: number, pad = 0) => v > -crown(Math.min(0.44, Math.abs(u))) - pad && v < 1.04 + pad && Math.abs(u) < flank(v - pad) + pad

/** WeShield: a mesh behind a shield edge, with strays held outside. */
function shield(f: Formation, w: number, h: number) {
  f.tie = 0.3
  const { m, cx, top } = shieldBox(w, h)
  const edge: [number, number][] = []
  for (let k = 0; k <= 60; k++) edge.push([-0.44 + (0.88 * k) / 60, -crown(-0.44 + (0.88 * k) / 60)])
  for (let k = 1; k <= 120; k++) edge.push([flank((1.04 * k) / 120), (1.04 * k) / 120])
  for (let k = 119; k > 0; k--) edge.push([-flank((1.04 * k) / 120), (1.04 * k) / 120])
  const len = [0]
  for (let k = 1; k < edge.length; k++) len[k] = len[k - 1] + Math.hypot(edge[k][0] - edge[k - 1][0], edge[k][1] - edge[k - 1][1])
  const total = len[len.length - 1]
  let seg = 0
  for (let i = 0; i < SHIELD_EDGE; i++) {
    const d = (total * i) / SHIELD_EDGE
    while (len[seg + 1] < d) seg++
    const t = (d - len[seg]) / (len[seg + 1] - len[seg] || 1)
    const [ax, ay] = edge[seg]
    const [bx, by] = edge[seg + 1]
    Object.assign(f.cells[i], { x: cx + (ax + (bx - ax) * t) * m, y: top + (ay + (by - ay) * t) * m, r: 4.2 * (m / 460) + 0.8, p: i ? i - 1 : SHIELD_EDGE - 1, tone: 2, g: 0 })
  }
  let i = SHIELD_EDGE
  const step = 0.0615
  let above: number[] = []
  for (let row = 0; row < 18 && i < SHIELD_BODY; row++) {
    const v = 0.065 + row * step * 0.88
    const line: number[] = []
    for (let col = -8; col <= 8 && i < SHIELD_BODY; col++) {
      const u = (col + (row % 2 ? 0.5 : 0)) * step
      if (Math.abs(u) > flank(v + 0.04) - 0.055) continue
      const c = f.cells[i]
      Object.assign(c, { x: cx + u * m, y: top + v * m, r: 1.7 + rnd(i) * 1.6, tone: 1, g: 1 })
      // Every link leans the same way, so the plate reads as one clean weave.
      const near = above.find((q) => f.cells[q].x > c.x && f.cells[q].x - c.x < step * m * 0.8)
      c.p = near ?? -1
      line.push(i++)
    }
    above = line
  }
  for (let k = 0; i < N; i++, k++) {
    const a = k * GOLD
    const d = 0.69 + rnd(i, 1) * 0.28
    const px = cx + Math.cos(a) * m * d
    const py = h / 2 + Math.sin(a) * m * d
    const off = px < 8 || px > w - 8 || py < 8 || py > h - 8
    Object.assign(f.cells[i], { x: px, y: py, r: off ? 0 : 3.6 + rnd(i, 2) * 5, p: -1, tone: 0, g: 2 })
  }
}

/** CovidImpact: two groups, matched one to one by height. */
function pairs(f: Formation, w: number, h: number) {
  const half = N / 2
  const tall = h > w * 1.1
  const rx = tall ? w * 0.4 : w * 0.165
  const ry = Math.min(tall ? h * 0.2 : h * 0.4, rx * 1.75)
  for (let side = 0; side < 2; side++) for (let k = 0; k < half; k++) {
    const a = k * GOLD + side * 1.9
    const d = Math.sqrt((k + 0.5) / half)
    const cx = w * (tall ? 0.5 : side ? 0.8 : 0.2)
    const cy = h * (tall ? (side ? 0.76 : 0.24) : 0.5)
    Object.assign(f.cells[side * half + k], { x: cx + Math.cos(a) * d * rx, y: cy + Math.sin(a) * d * ry, r: 2.4 + rnd(k, side) * 1.9, g: side, tone: 1 })
  }
  const by = (side: number) => Array.from({ length: half }, (_, k) => side * half + k)
    .sort((a, b) => (tall ? f.cells[a].x - f.cells[b].x : f.cells[a].y - f.cells[b].y))
  const left = by(0)
  by(1).forEach((i, k) => {
    const j = left[k]
    f.cells[i].mate = j
    f.cells[j].mate = i
    f.cells[i].p = j
    if (k % 7 === 3) Object.assign(f.cells[i], { matched: true, tone: 2 }), Object.assign(f.cells[j], { matched: true, tone: 2 })
  })
}

/** Hackathons: teams of different sizes gathered around tables. */
function tables(f: Formation, w: number, h: number) {
  const wide = w > h * 1.05
  const plan: [number, number, number][] = wide
    ? [[0.3, 0.33, 84], [0.7, 0.68, 72], [0.74, 0.2, 56], [0.3, 0.81, 48], [0.51, 0.54, 34], [0.15, 0.59, 32], [0.9, 0.44, 28], [0.52, 0.12, 24], [0.5, 0.9, 22]]
    : [[0.3, 0.22, 84], [0.68, 0.62, 72], [0.76, 0.2, 56], [0.24, 0.6, 48], [0.52, 0.4, 34], [0.1, 0.42, 32], [0.9, 0.41, 28], [0.4, 0.86, 24], [0.8, 0.88, 22]]
  const unit = Math.sqrt(w * h) * 0.0193
  let i = 0
  plan.forEach(([px, py, n], g) => {
    const hub = i
    const R = unit * Math.sqrt(n)
    const x = w * px
    const y = h * py
    Object.assign(f.cells[i++], { x, y, r: R * (g ? 0.3 : 0.62), p: -1, tone: 2, g })
    const rows = n > 60 ? 3 : n > 30 ? 2 : 1
    const share = [[1], [0.4, 0.6], [0.24, 0.34, 0.42]][rows - 1]
    let left = n - 1
    let inner: number[] = []
    for (let q = 0; q < rows; q++) {
      const seats = q === rows - 1 ? left : Math.round((n - 1) * share[q])
      left -= seats
      const line: number[] = []
      const d = R * (!g ? 0.8 + 0.13 * q : rows === 1 ? 0.72 : 0.54 + (0.46 * q) / (rows - 1))
      for (let k = 0; k < seats; k++) {
        const a = (k / seats) * TAU + g + q * 0.2
        const c = f.cells[i]
        Object.assign(c, { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r: unit * (0.36 - q * 0.05) + rnd(i) * 0.8, tone: 1, g, p: hub })
        let score = Infinity
        for (const o of inner) {
          const s = Math.hypot(f.cells[o].x - c.x, f.cells[o].y - c.y)
          if (s < score) { score = s; c.p = o }
        }
        line.push(i++)
      }
      inner = line
    }
  })
}

export const RINGS = 0.98
export const RING_R = [152, 186, 220, 254]

/** About: growth rings, one season outside the next. */
function rings(f: Formation, w: number, h: number) {
  f.tie = 0
  Object.assign(f.cells[0], { x: 300, y: 300, r: 124, tone: 2, g: -1 })
  const radii = RING_R
  const sum = radii.reduce((a, b) => a + b, 0)
  let i = 1
  radii.forEach((R, ring) => {
    const n = ring === radii.length - 1 ? N - i : Math.round(((N - 1) * R) / sum)
    for (let k = 0; k < n; k++, i++) {
      const a = (k / n) * TAU + ring * 0.7
      const wob = 1 + 0.028 * Math.sin(a * 3 + 1) + 0.018 * Math.sin(a * 5 + ring * 0.25)
      polar(f.cells[i], R * wob + (rnd(i) - 0.5) * 3, a)
      Object.assign(f.cells[i], { r: 2.8 + rnd(i, 1) * 1.8 + (rnd(i, 2) > 0.93 ? 4 : 0), p: k ? i - 1 : i + n - 1, tone: ring % 2 ? 1 : 0, g: ring })
    }
  })
  fit(f, w, h, RINGS)
}

// The finale: the ork himself, huge and roaring, with every other cell thrown out around him.
const LOOP: [number, number][] = [[200, 6], [135, 16], [92, 50], [4, 88], [8, 122], [42, 200], [54, 262], [50, 312], [56, 392], [86, 442], [136, 476], [200, 480]]

/** Contact. The box is 510 head units square, with the head's x = 200 in its middle. */
const BOX = 510
function mark(f: Formation, w: number, h: number) {
  f.tie = 0.25
  f.core = true
  const s = h / BOX
  const px = (x: number) => w / 2 + (x - 200) * s
  const py = (y: number) => (y + 10) * s
  Object.assign(f.cells[0], { x: px(200), y: py(HEAD_C), r: HEAD_R * s, tone: 2 })
  const loop = [...LOOP, ...LOOP.slice(1, -1).reverse().map(([x, y]) => [400 - x, y] as [number, number])]
  let i = 1
  const share = [0.29, 0.335, 0.375]
  share.forEach((q, ringNo) => {
    const n = ringNo === 2 ? N - i : Math.round((N - 1) * q)
    const out = loop.map(([x, y]) => {
      const dx = x - 200, dy = y - 245, d = Math.hypot(dx, dy)
      const far = d + (17 + ringNo * (17 + ringNo * 4)) * (h < 900 ? 0.62 : 1)
      return [px(200 + (dx / d) * far), py(245 + (dy / d) * far)] as [number, number]
    })
    const len = out.map(([x, y], k) => { const [bx, by] = out[(k + 1) % out.length]; return Math.hypot(bx - x, by - y) })
    const total = len.reduce((a, b) => a + b, 0)
    let seg = 0
    let gone = 0
    const first = i
    for (let k = 0; k < n; k++, i++) {
      const at = (total * k) / n
      while (gone + len[seg] < at) gone += len[seg++]
      const t = (at - gone) / len[seg]
      const [ax, ay] = out[seg]
      const [bx, by] = out[(seg + 1) % out.length]
      Object.assign(f.cells[i], { x: ax + (bx - ax) * t, y: ay + (by - ay) * t, r: [5.6, 4.2, 2.6][ringNo] * Math.min(1, s / 2) + (rnd(i) > 0.9 ? 2.5 : 0), p: i > first ? i - 1 : first + n - 1, tone: ([1, 0, 0] as const)[ringNo], g: ringNo })
    }
  })
}

/** Quadratic control point, bowed to the clockwise side. */
export function bend(ax: number, ay: number, bx: number, by: number, most: number): [number, number] {
  const dx = bx - ax
  const dy = by - ay
  const d = Math.hypot(dx, dy) || 1
  const o = Math.min(most, d * 0.16)
  return [(ax + bx) / 2 - (dy / d) * o, (ay + by) / 2 + (dx / d) * o]
}

/** A hex nut, turned a little differently for each cell. */
export const NUT = 3.1
export function hex(x: number, y: number, r: number, turn: number): [number, number][] {
  return Array.from({ length: 6 }, (_, k) => [x + Math.cos(turn + (k * TAU) / 6) * r, y + Math.sin(turn + (k * TAU) / 6) * r])
}
