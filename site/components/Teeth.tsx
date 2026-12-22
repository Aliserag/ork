import { TEETH_H, TEETH_W, teethPath, teethShift } from '@/lib/teeth'

/** Torn upper edge of a section, in that section's own color. */
export function Teeth({ n }: { n: number }) {
  return (
    <div aria-hidden="true" data-teeth={n} className="absolute inset-x-0 overflow-hidden" style={{ top: 1 - TEETH_H, height: TEETH_H }}>
      <div style={{ width: TEETH_W, height: '100%', marginLeft: teethShift(n), background: 'var(--ground)', clipPath: teethPath }} />
    </div>
  )
}
