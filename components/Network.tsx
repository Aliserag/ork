import { useId } from 'react'
import { diagram } from '@/content/site'
import { NUT, bend, build, hex, labelY, type Shape } from '@/lib/network'
import { ART, HEAD_C, HEAD_R, POSE, src, type Part } from '@/lib/ork'

const f1 = (n: number) => Math.round(n * 10) / 10
const TONES = ['var(--soft)', 'var(--thread)', 'var(--ink)', 'var(--dim)']

/**
 * The still version of a network, drawn on the server.
 * The browser canvas takes over its place (data-net) once it has loaded.
 */
export function Network({ shape, state = 0, w = 600, h = 600, className = '', label, live }: {
  shape: Shape; state?: number; w?: number; h?: number; className?: string; label?: string; live?: boolean
}) {
  const id = useId()
  const f = build(shape, w, h, state)
  const { cells } = f
  let threads = ''
  let dashed = ''
  let holes = ''
  const nuts: Record<number, string> = {}
  const dots: Record<string, string> = {}
  cells.forEach((c, i) => {
    if (c.r <= 0) return
    if (c.p >= 0 && !(c.mate !== undefined && !c.matched)) {
      const p = cells[c.p]
      const [qx, qy] = bend(p.x, p.y, c.x, c.y, 18)
      const d = `M${f1(p.x)} ${f1(p.y)}${c.mate === undefined ? 'L' : `Q${f1(qx)} ${f1(qy)} `}${f1(c.x)} ${f1(c.y)}`
      if (c.dashed) dashed += d
      else threads += d
    }
    if ((i === 0 && f.core) || c.hollow) return
    if (c.r >= NUT) {
      if (c.r > 4) holes += `M${f1(c.x)} ${f1(c.y)}h0`
      nuts[c.tone] = (nuts[c.tone] ?? '') + 'M' + hex(c.x, c.y, c.r, i).map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L') + 'Z'
      return
    }
    const key = `${c.tone}|${Math.max(1, Math.round(c.r * 2) / 2)}`
    dots[key] = (dots[key] ?? '') + `M${f1(c.x)} ${f1(c.y)}h0`
  })
  const core = cells[0]
  // A service ork is a plain image, so it can wait until it is near the screen.
  const name = `s${Math.max(1, state)}` as Part
  const [px, py, pw] = ART[name]
  const side = POSE * core.r
  return (
    <div className={`net ${className}`} data-net={shape} data-state={state} {...(label && { role: 'img', 'aria-labelledby': id })}>
      {label && <p id={id} className="sr-only" aria-live={live ? 'polite' : undefined}>{label}</p>}
      <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true" preserveAspectRatio="xMidYMid meet">
        <path d={threads} fill="none" stroke="var(--thread)" strokeWidth="1.5" opacity="0.6" />
        {dashed && <path d={dashed} fill="none" stroke="var(--thread)" strokeWidth="1.5" strokeDasharray="4 6" />}
        {f.ring > 0 && <circle cx={core.x} cy={core.y} r={f.ring} fill="none" stroke="var(--thread)" strokeWidth="1.5" strokeDasharray="4 6" />}
        {Object.entries(dots).map(([key, d]) => {
          const [tone, r] = key.split('|').map(Number)
          return <path key={key} d={d} stroke={TONES[tone]} strokeWidth={r * 2} strokeLinecap="round" />
        })}
        {cells.map((c, i) => c.hollow && <circle key={i} cx={f1(c.x)} cy={f1(c.y)} r={f1(c.r)} fill="var(--ground)" stroke="var(--thread)" strokeWidth="1.5" strokeDasharray={c.r > 8 ? '4 4' : undefined} />)}
        {Object.entries(nuts).map(([tone, d]) => <path key={tone} d={d} fill={TONES[Number(tone)]} />)}
        <path d={holes} stroke="var(--ground)" strokeWidth="4" strokeLinecap="round" />
        {f.core && shape !== 'service' && <use href={shape === 'mark' ? '#ork-roar' : '#ork'} transform={`translate(${f1(core.x)} ${f1(core.y)}) scale(${core.r / HEAD_R}) translate(-200 ${-HEAD_C})`} />}
        {f.labels.map((l) => (
          <text key={l.key} x={f1(cells[l.i].x)} y={f1(cells[l.i].y + labelY(l) + 4)} textAnchor="middle">{diagram.labels[l.key]}</text>
        ))}
      </svg>
      {shape === 'service' && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src(name)} alt="" loading="lazy" decoding="async" className="absolute max-w-none"
          style={{ left: `${f1((100 * (core.x - side / 2 + (px / 100) * side)) / w)}%`, top: `${f1((100 * (core.y - side / 2 + (py / 100) * side)) / h)}%`, width: `${f1((pw * side) / w)}%` }} />
      )}
    </div>
  )
}

/** The ork, defined once and reused by every still drawing. */
export function OrkSymbol() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      {(['ork', 'roar'] as const).map((name) => {
        const [x, y, width, height] = ART[name]
        return <image key={name} id={name === 'ork' ? 'ork' : 'ork-roar'} href={src(name)} x={x} y={y} width={width} height={height} />
      })}
    </svg>
  )
}
