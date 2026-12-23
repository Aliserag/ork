import { pages } from '@/content/pages'

/** Every service page, by the words people search for. */
export function Links({ skip, className = '' }: { skip?: string; className?: string }) {
  return (
    <ul className={`grid gap-x-10 gap-y-3 text-[1.0625rem] sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
      {pages.filter((p) => p.slug !== skip).map((p) => <li key={p.slug}><a href={`/${p.slug}`}>{p.nav}</a></li>)}
    </ul>
  )
}
