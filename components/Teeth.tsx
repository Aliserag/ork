import { TEETH_H, TEETH_W, teethPath, teethScale, teethShift } from '@/lib/teeth'

/** Torn upper edge of a section, in that section's own color. */
export function Teeth({ n }: { n: number }) {
  const k = teethScale(n)
  return (
    <div aria-hidden="true" data-teeth={n} className="absolute inset-x-0 overflow-hidden" style={{ top: 1 - TEETH_H * k, height: TEETH_H * k }}>
      <div style={{ width: TEETH_W, height: TEETH_H, marginLeft: teethShift(n), background: 'var(--ground)', clipPath: teethPath, transform: `scale(${k})`, transformOrigin: '0 0' }} />
    </div>
  )
}
