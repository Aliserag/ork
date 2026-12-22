import { MARK_JAW, MARK_UPPER } from '@/lib/mark'

export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" fill="currentColor">
      <path d={MARK_UPPER} className="skull" />
      <g className="jaw">{MARK_JAW.map((d) => <path key={d} d={d} />)}</g>
    </svg>
  )
}

/** The company name set with the mark as its O. */
export function Wordmark() {
  return (
    <>
      <span className="sr-only">Ork AI Labs</span>
      <span aria-hidden="true" className="inline-flex items-baseline">
        <Mark className="mr-[0.05em] h-[0.8em] w-[0.8em] translate-y-[0.06em] overflow-visible" />
        rk AI Labs
      </span>
    </>
  )
}
