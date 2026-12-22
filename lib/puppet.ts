import { ART, FACE, HINGE, POSES, ROAR_FACE, src, type Part } from './ork'

export type Art = Record<string, HTMLCanvasElement | HTMLImageElement>
const size = (i: Art[string]) => ('naturalWidth' in i ? { w: i.naturalWidth, h: i.naturalHeight } : { w: i.width, h: i.height })
/** Everything about how he feels right now. Drawing reads this and changes nothing. */
export type Mood = {
  t: number // seconds, drives lights and flicker
  breath: number // 0 empty, 1 full
  drop: number // how far the jaw hangs, in units
  ex: number; ey: number // where he is looking
  anger: number
  heat: number // 0 calm, 1 the cursor is close
  flash: number // 1 at a hit, then fades
  sway: number // antenna, radians
  blink: number // 0 open, 1 shut
  grind: number // jaw slides sideways, in units
  snort: number // 0 to 1 while he blows steam, or -1
  act: number // service ork's signature move, 0 to 1, or -1
}

const MINT = '150, 255, 215'
const DARK = '#071410'

export async function loadArt(): Promise<Art> {
  const art: Art = {}
  // A phone shows him small, so it draws from half-size copies. The giant stays sharp.
  const small = innerWidth < 700
  const get = async (name: string) => {
    const i = new Image()
    i.src = src(name)
    try { await i.decode() } catch { return }
    if (small && name !== 'eyes' && !name.startsWith('roar')) {
      const c = document.createElement('canvas')
      c.width = Math.round(i.naturalWidth / 2); c.height = Math.round(i.naturalHeight / 2)
      const p = c.getContext('2d')!
      p.imageSmoothingQuality = 'high'
      p.drawImage(i, 0, 0, c.width, c.height)
      art[name] = c
    } else art[name] = i
    dispatchEvent(new Event('ork-art'))
  }
  await Promise.all(['skull', 'jaw', 'antenna', 'eyes'].map(get))
  // The rest loads on its own time, in the order the page needs it.
  void (async () => { for (const n of ['s1', 's2', 's3', 's4', 's5', 's6', 'roar-head', 'roar-jaw']) await get(n) })()
  return art
}

export function puppet(g: CanvasRenderingContext2D, art: Art) {
  // One soft dot, drawn once and reused for every light.
  const dot = document.createElement('canvas')
  dot.width = dot.height = 64
  const dg = dot.getContext('2d')!
  const fall = dg.createRadialGradient(32, 32, 0, 32, 32, 32)
  fall.addColorStop(0, `rgba(${MINT}, 1)`)
  fall.addColorStop(0.35, `rgba(${MINT}, 0.42)`)
  fall.addColorStop(1, `rgba(${MINT}, 0)`)
  dg.fillStyle = fall
  dg.fillRect(0, 0, 64, 64)
  // The same, in pale steam.
  const cloud = document.createElement('canvas')
  cloud.width = cloud.height = 64
  const cg = cloud.getContext('2d')!
  const haze = cg.createRadialGradient(32, 32, 0, 32, 32, 32)
  haze.addColorStop(0, 'rgba(206, 222, 214, 0.9)')
  haze.addColorStop(0.5, 'rgba(206, 222, 214, 0.35)')
  haze.addColorStop(1, 'rgba(206, 222, 214, 0)')
  cg.fillStyle = haze
  cg.fillRect(0, 0, 64, 64)
  const puff = (x: number, y: number, r: number, a: number) => { g.globalAlpha = a; g.drawImage(cloud, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1 }
  const glow = (x: number, y: number, r: number, a: number) => {
    if (a <= 0.01) return
    g.globalAlpha = Math.min(1, a)
    g.drawImage(dot, x - r, y - r, r * 2, r * 2)
    g.globalAlpha = 1
  }
  const ready = (name: string) => !!art[name]
  const part = (name: Part, dx = 0, dy = 0) => {
    if (!ready(name)) return
    const [x, y, w, h] = ART[name]
    g.drawImage(art[name], x + dx, y + dy, w, h)
  }
  const outline = (f: typeof FACE) => new Path2D('M' + f.opening.map((q) => q.join(' ')).join('L') + 'Z')
  const lids = [outline(FACE), outline(ROAR_FACE)]
  const noise = (i: number, t: number) => { const s = Math.sin(i * 91.7 + Math.floor(t) * 47.3) * 43758.5; return s - Math.floor(s) }

  function eyes(f: typeof FACE, m: Mood) {
    if (!ready('eyes')) return
    const [ix, iy] = f.iris
    g.save()
    g.clip(lids[f.tile / 2])
    g.drawImage(art.eyes, f.tile * 96, 0, 96, 96, ix - f.irisW / 2 + m.ex, iy - f.irisW / 2 + m.ey * 0.6, f.irisW, f.irisW)
    const shut = Math.max(m.blink, m.anger * 0.3)
    if (shut) { g.fillStyle = DARK; g.fillRect(ix - 20, iy - 10, 40, 20 * shut) }
    g.restore()
    glow(ix + m.ex, iy, 15, (0.28 + m.heat * 0.3 + m.flash * 0.5) * (1 - m.blink))
    // The lens tracks a little less, and pulls focus as the cursor comes near.
    const [lx, ly] = f.lens
    const zoom = 1 + 0.035 * Math.sin(m.t * 1.3) - m.heat * 0.16 + m.flash * 0.12
    const w = f.lensW * zoom
    g.drawImage(art.eyes, (f.tile + 1) * 96, 0, 96, 96, lx - w / 2 + m.ex * 1.1, ly - w / 2 + m.ey * 1.1, w, w)
    g.strokeStyle = `rgba(${MINT}, ${0.35 + m.heat * 0.45})`
    g.lineWidth = 1.5
    for (let k = 0; k < 3; k++) {
      const a = m.t * (0.5 + m.heat * 1.6) + k * 2.094
      g.beginPath()
      g.arc(lx, ly, f.lensW * 0.58, a, a + 0.75)
      g.stroke()
    }
    glow(lx + m.ex * 1.1, ly + m.ey * 1.1, 34 + m.heat * 10 + m.flash * 30, 0.32 + 0.1 * Math.sin(m.t * 2.1) + m.heat * 0.25 + m.flash * 0.6)
  }

  function machine(f: typeof FACE, m: Mood, dx: number, dy: number) {
    g.save()
    g.translate(dx, dy)
    // Lights chase around the jaw, faster when he is stirred up.
    const beat = m.t * (1.4 + m.heat * 4)
    f.lights.forEach(([x, y], k) => {
      const on = Math.max(0, Math.cos(((beat - k) / 6) * Math.PI * 2)) ** 3
      glow(x, y, 13 + on * 7 + m.flash * 14, 0.14 + on * 0.75 + m.flash)
    })
    // Heat behind the vents rises and falls with his breath.
    for (const [x0, x1, y0, y1] of f.vents) {
      g.fillStyle = `rgba(${MINT}, ${0.04 + m.breath * 0.3 + m.heat * 0.14 + m.flash * 0.5})`
      g.fillRect(x0 + 3, y0 + 1, x1 - x0 - 6, y1 - y0 - 2)
    }
    // Gauges: pressure follows the breath, and a hit throws the needle round.
    f.gauges.forEach(([x, y], k) => {
      g.fillStyle = '#d2cfb8'
      g.beginPath(); g.arc(x, y, 8.6, 0, 7); g.fill()
      const a = -2.5 + (k ? 1 - m.breath : m.breath) * 1.5 + m.heat * 0.9 + m.flash * 2.4 + Math.sin(m.t * 17 + k * 2) * (0.03 + m.heat * 0.07)
      g.strokeStyle = g.fillStyle = '#14201b'
      g.lineWidth = 1.5
      g.beginPath(); g.moveTo(x - Math.cos(a) * 3, y - Math.sin(a) * 3); g.lineTo(x + Math.cos(a) * 8.6, y + Math.sin(a) * 8.6); g.stroke()
      g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill()
    })
    g.restore()
  }

  function bolt(x: number, y: number, m: Mood, reach: number, a: number) {
    // A small arc of electricity, redrawn about 20 times a second.
    g.strokeStyle = `rgba(${MINT}, ${a})`
    g.lineWidth = reach / 16
    for (let b = 0; b < 3; b++) {
      let qx = x, qy = y
      const dir = noise(b, m.t * 20) * 6.3
      g.beginPath(); g.moveTo(qx, qy)
      for (let s = 1; s < 5; s++) {
        const d = dir + (noise(b * 7 + s, m.t * 20) - 0.5) * 2
        qx += Math.cos(d) * reach * 0.3; qy += Math.sin(d) * reach * 0.3
        g.lineTo(qx, qy)
      }
      g.stroke()
    }
  }

  /** The portrait, or the giant with his mouth open. Units: 400 wide, origin at the art's corner. */
  function head(giant: boolean, m: Mood) {
    const f = giant ? ROAR_FACE : FACE
    const lx = m.ex * 1.4, ly = m.ey * 1.3 + m.anger * 3 - m.breath * 3.5
    const drop = m.drop + m.breath * (giant ? 5 : 15)
    if (!giant) {
      g.save()
      g.translate(HINGE[0] + lx, HINGE[1] + ly)
      g.rotate(m.sway)
      g.translate(-HINGE[0], -HINGE[1])
      part('antenna')
      const spark = Math.max(m.flash, m.heat * 0.6 * (noise(3, m.t * 5) > 0.75 ? 1 : 0))
      glow(...f.bulb, 24 + m.flash * 34, 0.35 + 0.3 * Math.max(0, Math.sin(m.t * 3)) + spark * 0.6)
      if (spark > 0.15) bolt(...f.bulb, m, 26 + m.flash * 34, Math.min(1, spark * 1.4))
      g.restore()
      g.fillStyle = DARK
      g.fill(new Path2D(`M92 215 L308 215 L304 ${262 + drop} L262 ${300 + drop} L138 ${300 + drop} L96 ${262 + drop} Z`))
    }
    // Pistons join the jaw to the skull, and slide as it moves.
    for (const side of [0, 1]) {
      const px = giant ? (side ? 331 : 70) : side ? 322 : 75
      const y0 = (giant ? 270 : 205) + ly, y1 = (giant ? 345 : 262) + drop + ly * 0.4
      for (const [w, ink, to] of [[17, DARK, y1], [10, '#6f776f', y1], [3, '#c9d3cc', y1]] as const) {
        g.strokeStyle = ink
        g.lineWidth = w
        g.beginPath(); g.moveTo(px + lx - (w === 3 ? 2 : 0), y0); g.lineTo(px + lx * 0.4 - (w === 3 ? 2 : 0), to); g.stroke()
      }
    }
    part(giant ? 'roar-head' : 'skull', lx, ly)
    g.save()
    g.translate(lx, ly)
    eyes(f, m)
    f.leds.forEach(([x, y], k) => { if (noise(k, m.t * (2.5 + k * 0.4)) > 0.45 - m.heat * 0.3) glow(x, y, 5, 0.9) })
    if (giant) glow(...f.bulb, 24 + m.flash * 40, 0.35 + 0.3 * Math.max(0, Math.sin(m.t * 3)) + m.flash)
    g.restore()
    const jx = lx * 0.4 + m.grind
    part(giant ? 'roar-jaw' : 'jaw', jx, drop + ly * 0.4)
    machine(f, m, jx, drop + ly * 0.4)
    if (m.snort >= 0) {
      // Steam from the vents, out to both sides.
      for (let k = 0; k < 14; k++) {
        const life = m.snort * 1.35 - (k % 7) * 0.05
        if (life < 0 || life > 1) continue
        const side = k % 2 ? 1 : -1, far = life ** 0.6
        puff(200 + side * (26 + far * (70 + noise(k, 3) * 70)), (giant ? 448 : 356) + drop - far * noise(k, 4) * 46, 12 + far * 46, 0.5 * (1 - life))
      }
    }
  }

  // A service ork's jaw or head, lifted out with soft edges so it can move on its own.
  const jaws: Record<string, HTMLCanvasElement> = {}
  function patchOf(name: Part, [cx, cy, rx, ry]: number[], kind: string) {
    if (jaws[name + kind]) return jaws[name + kind]
    const [x, y, w, h] = ART[name]
    const img = art[name], k = size(img).w / w
    const c = document.createElement('canvas')
    c.width = Math.ceil(rx * 2 * k); c.height = Math.ceil(ry * 2 * k)
    const p = c.getContext('2d')!
    p.drawImage(img, -(cx - rx - x) * k, -(cy - ry - y) * k)
    p.globalCompositeOperation = 'destination-in'
    p.scale(rx * k, ry * k)
    p.fillStyle = softEdge(p)
    p.fillRect(0, 0, 2, 2)
    return (jaws[name + kind] = c)
  }

  // The body with a part cut out, plus that part moved, added together so nothing shows double.
  const stage = document.createElement('canvas'), sg = stage.getContext('2d')!
  const cuts: Record<string, HTMLCanvasElement> = {}
  type Cut = { box: number[]; kind: string; dx: number; dy: number; wide: number }
  const copy = (from: Art[string]) => {
    const c = document.createElement('canvas')
    c.width = size(from).w; c.height = size(from).h
    const p = c.getContext('2d')!
    p.drawImage(from, 0, 0)
    return [c, p] as const
  }
  function assemble(name: Part, parts: Cut[]) {
    const [x, y, w, h] = ART[name], k = size(art[name]).w / w
    let base = art[name], key: string = name
    const pieces: HTMLCanvasElement[] = []
    for (const { box: [cx, cy, rx, ry], kind } of parts) {
      key += kind
      if (!cuts[key + '-']) {
        const [rest, p] = copy(base), [piece, q] = copy(base)
        for (const [ctx, mode] of [[p, 'destination-out'], [q, 'destination-in']] as const) {
          ctx.globalCompositeOperation = mode
          ctx.translate((cx - rx - x) * k, (cy - ry - y) * k)
          ctx.scale(rx * k, ry * k)
          ctx.fillStyle = softEdge(ctx)
          ctx.fillRect(mode === 'destination-in' ? -99 : 0, mode === 'destination-in' ? -99 : 0, mode === 'destination-in' ? 200 : 2, mode === 'destination-in' ? 200 : 2)
        }
        cuts[key + '-'] = rest; cuts[key + '+'] = piece
      }
      base = cuts[key + '-']
      pieces.push(cuts[key + '+'])
    }
    // Room at the sides for a part that stretches past the body.
    const W = size(art[name]).w, H = size(art[name]).h, pad = Math.round(W * 0.14)
    stage.width = W + pad * 2; stage.height = H
    sg.drawImage(base, pad, 0)
    sg.globalCompositeOperation = 'lighter'
    parts.forEach(({ box, dx, dy, wide }, i) => {
      const mid = pad + (box[0] - x) * k
      sg.setTransform(wide, 0, 0, 1, mid - mid * wide + dx * k, dy * k)
      sg.drawImage(pieces[i], pad, 0)
    })
    sg.setTransform(1, 0, 0, 1, 0, 0)
    if (parts.length > 1) {
      // Where the part came away there is only shadow.
      if (!cuts[name + 'dark']) {
        const [c, p] = copy(art[name])
        p.globalCompositeOperation = 'source-atop'
        p.fillStyle = 'rgba(7, 20, 16, 0.86)'
        p.fillRect(0, 0, c.width, c.height)
        cuts[name + 'dark'] = c
      }
      sg.globalCompositeOperation = 'destination-over'
      sg.drawImage(cuts[name + 'dark'], pad, 0)
    }
    g.drawImage(stage, x - pad / k, y, (W + pad * 2) / k, h)
  }
  function softEdge(p: CanvasRenderingContext2D) {
    const soft = p.createRadialGradient(1, 1, 0.6, 1, 1, 1)
    soft.addColorStop(0, '#000'); soft.addColorStop(1, 'transparent')
    return soft
  }

  const pulse = (a: number, from: number, to: number) => (a < from || a > to ? 0 : Math.sin(((a - from) / (to - from)) * Math.PI))

  /** A service ork at work. Units: a 100 unit square. Returns false until his art has loaded. */
  function pose(n: number, m: Mood) {
    const name = `s${n}` as Part
    if (!ready(name)) return false
    const { lens, bulb, jaw } = POSES[n - 1]
    const a = m.act
    g.save()
    // Chest fills, shoulders rise, and he leans towards the cursor.
    g.translate(50, 97)
    let turn = m.ex * 0.004
    let lunge = 0
    if (n === 3 && a >= 0) {
      // Short wind-up, one hard blow that brings the hammer head down on the feature, slow recovery.
      const blow = a < 0.2 ? 0 : a < 0.28 ? (a - 0.2) / 0.08 : (1 - (a - 0.28) / 0.72) ** 2
      turn += a < 0.2 ? -0.16 * Math.sin((a / 0.2) * 1.57) : a < 0.28 ? -0.16 + 0.68 * blow : 0.52 * blow
      lunge = blow * 3
    }
    // The others throw their weight into it too.
    if (n === 1 && a >= 0) turn += pulse(a, 0, 0.5) * 0.05
    if (n === 2 && a >= 0) turn -= 0.055 * Math.max(pulse(a, 0.12, 0.24), pulse(a, 0.3, 0.4), pulse(a, 0.42, 0.56), pulse(a, 0.66, 0.8))
    if (n === 4 && a >= 0) turn -= pulse(a, 0, 0.6) * 0.09
    if (n === 5 && a >= 0) turn += Math.sin(a * 19) * 0.03 * (1 - a)
    if (n === 6 && a >= 0) lunge = -pulse(a, 0, 0.55) * 5
    g.translate(n === 3 ? lunge : 0, 0)
    g.rotate(turn)
    g.scale(1 - m.breath * 0.004, 1 + m.breath * 0.022 + m.flash * 0.015)
    g.translate(-50 + m.ex * 0.12, -97 + (n === 6 ? lunge : 0))
    // The head turns towards the cursor ahead of the shoulders.
    const hx = m.ex * 0.14, hy = m.ey * 0.16 - m.breath * 0.5
    // What he holds moves on its own: the manual is lifted and slammed, the plan is yanked wide.
    const { head: skull, prop } = POSES[n - 1]
    const busy = prop && a >= 0 && a < 0.4
    const lift = n !== 5 || !busy ? 0 : a < 0.09 ? Math.sin((a / 0.09) * 1.57) : a < 0.12 ? 1 - ((a - 0.09) / 0.03) * 1.3 : -0.3 * Math.exp(-(a - 0.12) * 14) * Math.cos((a - 0.12) * 50)
    const wide = n !== 1 || !busy ? 1 : 1 + 0.09 * (a < 0.06 ? a / 0.06 : Math.exp(-(a - 0.06) * 9) * Math.cos((a - 0.06) * 26))
    const parts: Cut[] = []
    if (skull) parts.push({ box: skull, kind: 'head', dx: hx, dy: hy, wide: 1 })
    if (busy) parts.push({ box: prop, kind: 'prop', dx: 0, dy: -lift * 9, wide })
    if (parts.length) assemble(name, parts)
    else part(name)
    const [sx, sy] = POSES[n - 1].head ? [hx, hy] : [0, 0]
    // The living eye: a glint that follows, and a lid.
    const eye = POSES[n - 1].eye
    if (m.blink > 0.25 || m.flash > 0.5) { g.fillStyle = DARK; g.beginPath(); g.ellipse(eye[0] + sx, eye[1] + sy, 2.1, 1.15, 0.12, 0, 7); g.fill() }
    else glow(eye[0] + sx + m.ex * 0.06, eye[1] + sy, 2.2, 0.75)
    // The lens swivels in its housing.
    if (ready('eyes')) { const w = (n === 3 || n === 4 || n === 6 ? 5.2 : 6.4) * (1 - m.heat * 0.14 + m.flash * 0.1); g.drawImage(art.eyes, 96, 0, 96, 96, lens[0] + sx - w / 2 + m.ex * 0.11, lens[1] + sy - w / 2 + m.ey * 0.11, w, w) }
    const patch = patchOf(name, jaw, 'jaw')
    const heave = 0.1 + m.breath * 2.1 + (n === 4 || n === 6 ? pulse(a, 0, 0.8) * 1.3 : 0)
    g.drawImage(patch, jaw[0] - jaw[2] + sx + m.grind * 0.12, jaw[1] - jaw[3] + sy + heave, jaw[2] * 2, jaw[3] * 2)
    glow(lens[0] + sx + m.ex * 0.11, lens[1] + sy + m.ey * 0.11, 8 + m.heat * 3 + m.flash * 8, 0.35 + 0.12 * Math.sin(m.t * 2) + m.heat * 0.3 + m.flash * 0.6)
    glow(bulb[0], bulb[1], 5 + m.flash * 7, 0.35 + 0.35 * Math.max(0, Math.sin(m.t * 3)) + m.flash)
    if (m.snort >= 0) for (let k = 0; k < 12; k++) {
      const life = m.snort * 1.35 - (k % 6) * 0.06
      if (life < 0 || life > 1) continue
      const side = k % 2 ? 1 : -1, far = life ** 0.6
      puff(jaw[0] + side * (3 + far * (8 + noise(k, 3) * 8)), jaw[1] + 2 - far * noise(k, 4) * 6, 1.6 + far * 5.6, 0.7 * (1 - life))
    }
    if (m.flash > 0.2) bolt(bulb[0], bulb[1], m, 9, m.flash)

    if (n === 1) {
      // The lens sweeps the blueprint, and each part of the plan lights as the beam crosses it.
      const y = a >= 0 ? 60 + a * 34 : 60 + ((m.t * 0.16) % 1) * 34
      const strong = a >= 0 ? 1 : 0.55
      g.fillStyle = `rgba(${MINT}, ${0.05 + 0.05 * Math.sin(m.t * 9) + (a >= 0 ? 0.1 : 0)})`
      g.beginPath(); g.moveTo(55.9, 21); g.lineTo(35.7, 63); g.lineTo(70, 77); g.fill()
      g.save()
      g.beginPath(); g.moveTo(19, 58); g.lineTo(45, 65.5); g.lineTo(80, 66); g.lineTo(72, 89); g.lineTo(48, 92.5); g.lineTo(27, 85); g.clip()
      g.fillStyle = `rgba(${MINT}, ${0.6 * strong})`
      g.fillRect(15, y, 70, 0.7)
      g.restore()
      for (const [px, py] of [[30.7, 65.4], [47.6, 66.6], [63.9, 71.1], [51.4, 76.7], [36.4, 80.4], [68.9, 79.4], [50.7, 88.3], [41, 75.3]]) {
        const d = y - py
        glow(px, py, 6, (d > 0 && d < 14 ? 1 - d / 14 : 0) * strong * 1.3)
      }
    } else if (n === 2) {
      // Solder spits; the little machine's eye wakes up.
      const busy = a >= 0 ? 1 : 0.35 + m.heat * 0.4
      glow(56.7, 54.4, 7 + noise(1, m.t * 24) * 5 * busy, 0.5 + noise(2, m.t * 24) * 0.5)
      g.strokeStyle = '#f6ffe9'
      g.lineWidth = 0.35
      for (let k = 0; k < 14 * busy; k++) {
        const life = (m.t * (1.6 + noise(k, 1)) + noise(k, 5)) % 1, d = -2.6 + noise(k + 9, m.t * 0.7) * 2.2
        const v = 9 + noise(k + 3, 2) * 12 * busy
        const px = 56.7 + Math.cos(d) * v * life, py = 54.4 + Math.sin(d) * v * life + 14 * life * life
        g.globalAlpha = 1 - life
        g.beginPath(); g.moveTo(px, py); g.lineTo(px - Math.cos(d) * 1.6, py - Math.sin(d) * 1.6 - life * 1.4); g.stroke()
      }
      g.globalAlpha = 1
      glow(79.9, 46, 7 + pulse(a, 0.2, 1) * 9, 0.25 + 0.2 * Math.sin(m.t * 5) + pulse(a, 0.2, 1))
    } else if (n === 3) {
      // The hammer charges between blows.
      const charge = a >= 0 ? (a < 0.28 ? 1 : 1 - (a - 0.28) / 0.72) : 0.3 + m.heat * 0.4 + 0.2 * Math.sin(m.t * 2.4)
      for (const [px, py, r] of [[90.7, 23.6, 7], [75.7, 32.1, 8], [87, 12, 8], [27, 49, 5], [33.5, 60.5, 5]]) glow(px, py, r + charge * 4, charge)
      if (charge > 0.8) bolt(82, 22, m, 14, 0.8)
    } else if (n === 4) {
      // Rings of sound leave the horn.
      const vent = 0.35 + 0.3 * Math.abs(Math.sin(m.t * 7)) + (a >= 0 ? 0.4 : 0)
      glow(23.6, 23.6, 7, vent); glow(13.6, 17.7, 9, vent)
      for (let k = 0; k < 3; k++) {
        const life = a >= 0 ? a * 1.5 - k * 0.2 : (m.t * 0.42 + k / 3) % 1
        if (life < 0 || life > 1) continue
        g.strokeStyle = `rgba(${MINT}, ${(1 - life) * (a >= 0 ? 1 : 0.55)})`
        g.lineWidth = a >= 0 ? 1.5 : 0.8
        g.beginPath(); g.arc(18, 20, 14 + life * (a >= 0 ? 46 : 26), 2.75, 4.35); g.stroke()
      }
    } else if (n === 5) {
      // Light breathes in the pages and scraps of it drift up.
      g.translate(0, -lift * 9)
      const lit = 0.18 + 0.1 * Math.sin(m.t * 1.8) + m.heat * 0.15 + pulse(a, 0, 1) * 0.5
      g.fillStyle = `rgba(${MINT}, ${lit})`
      g.beginPath(); g.moveTo(39, 55); g.lineTo(63.6, 62.5); g.lineTo(93, 47); g.lineTo(86, 45.5); g.lineTo(66, 53); g.lineTo(60, 55); g.fill()
      glow(66, 53, 26, lit)
      const many = a >= 0 ? 18 : 7
      for (let k = 0; k < many; k++) {
        const life = (m.t * (0.22 + noise(k, 1) * 0.2) * (a >= 0 ? 2.4 : 1) + noise(k, 2)) % 1
        const s = 0.8 + noise(k, 3) * 1.1
        g.fillStyle = `rgba(${MINT}, ${Math.sin(life * Math.PI) * 0.95})`
        g.fillRect(44 + noise(k, 4) * 44 + Math.sin(life * 6 + k) * 1.5, 55 - life * 34, s, s)
      }
    } else if (n === 6) {
      // The nut's core surges.
      const surge = 0.5 + 0.25 * Math.sin(m.t * 3.1) + m.heat * 0.35 + pulse(a, 0, 1)
      glow(33.6, 11.4, 11 + surge * 6, surge)
      g.strokeStyle = `rgba(${MINT}, ${Math.min(1, surge * 0.55)})`
      g.lineWidth = 0.5
      for (let k = 0; k < 9; k++) {
        const d = k * 0.698 + m.t * 0.35, r0 = 14 + noise(k, m.t * 6) * 2
        g.beginPath(); g.moveTo(33.6 + Math.cos(d) * r0, 11.4 + Math.sin(d) * r0); g.lineTo(33.6 + Math.cos(d) * (r0 + 2 + surge * 5), 11.4 + Math.sin(d) * (r0 + 2 + surge * 5)); g.stroke()
      }
      if (m.heat > 0.4 || a >= 0) bolt(33.6, 11.4, m, 16, 0.7)
    }
    g.restore()
    return true
  }
  return { head, pose }
}
