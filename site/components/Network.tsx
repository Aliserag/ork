import { useId } from 'react'
import { diagram } from '@/content/site'
import { NUT, ROAR, bend, build, hex, labelY, type Shape } from '@/lib/network'
import { HEAD, HEAD_C, HEAD_R } from '@/lib/ork'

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
        {f.core && <use href={f.open ? '#ork-roar' : '#ork'} transform={`translate(${f1(core.x)} ${f1(core.y)}) scale(${core.r / HEAD_R}) translate(-200 ${-HEAD_C})`} />}
        {f.labels.map((l) => (
          <text key={l.key} x={f1(cells[l.i].x)} y={f1(cells[l.i].y + labelY(l) + 4)} textAnchor="middle">{diagram.labels[l.key]}</text>
        ))}
      </svg>
    </div>
  )
}

/** The ork, defined once and reused by every still drawing. */
export function OrkSymbol() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      {[0, ROAR].map((open) => (
        <g key={open} id={open ? 'ork-roar' : 'ork'}>
          {open > 0 && HEAD.map((p, i) => p.rim && <path key={i} d={p.d} fill="none" stroke="var(--color-lichen)" strokeWidth={p.w! + 8} strokeMiterlimit="3" transform={p.part === 'jaw' ? `translate(0 ${open})` : undefined} />)}
          {HEAD.map((p, i) => (
            <path key={i} d={p.d} fill={p.fill ?? 'none'} stroke={p.stroke} strokeWidth={p.w} opacity={p.alpha} strokeMiterlimit="3"
              transform={!open ? undefined : p.part === 'jaw' ? `translate(0 ${open})` : p.part === 'mouth' ? `translate(0 240) scale(1 ${1 + open / 80}) translate(0 -240)` : undefined} />
          ))}
        </g>
      ))}
    </svg>
  )
}
