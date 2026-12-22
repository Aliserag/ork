import { MARK_JAW, MARK_JAW_SMALL, MARK_UPPER } from '@/lib/mark'

export function Mark({ className, small }: { className?: string; small?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" fill="currentColor">
      <path d={MARK_UPPER} className="skull" />
      <g className="jaw">{(small ? MARK_JAW_SMALL : MARK_JAW).map((d) => <path key={d} d={d} />)}</g>
    </svg>
  )
}

/** The company name set with the mark as its O. */
export function Wordmark({ small }: { small?: boolean }) {
  return (
    <>
      <span className="sr-only">Ork AI Labs</span>
      <span aria-hidden="true" className="inline-flex items-baseline">
        <Mark small={small} className="mr-[0.05em] h-[0.8em] w-[0.8em] translate-y-[0.06em] overflow-visible" />
        rk AI Labs
      </span>
    </>
  )
}
