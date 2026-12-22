'use client'
import { useEffect, useState } from 'react'
import { SERVICE_GROUNDS, diagram, services } from '@/content/site'

const total = services.items.length

/** A click during a smooth scroll can be swallowed by the browser, so ask again once it has settled on the new target. */
const go = (id: string) => requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(id)!.scrollIntoView()))

/** Six links that follow the service in view, and tell the diagram which state to show. */
export function Progress() {
  // 0 before the first service, then the number of the current one.
  const [state, setState] = useState(0)

  useEffect(() => {
    const blocks = services.items.map((s) => document.getElementById(s.id)!)
    const measure = () => setState(blocks.filter((b) => b.getBoundingClientRect().top <= innerHeight * 0.56).length)
    // One thin line at mid screen, so states step and never scrub.
    const io = new IntersectionObserver(measure, { rootMargin: '-56% 0px -44% 0px' })
    blocks.forEach((b) => io.observe(b))
    measure()
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const net = document.querySelector<HTMLElement>('#service-diagram .net')!
    net.dataset.state = String(state)
    services.items.forEach((s, i) => document.getElementById(s.id)!.classList.toggle('now', i + 1 === Math.max(1, state)))
    net.querySelector('p')!.textContent = diagram.descriptions[state]
  }, [state])

  const current = Math.max(1, state)
  return (
    <nav aria-label={services.headline} data-ink={SERVICE_GROUNDS[current - 1]} className="pointer-events-auto absolute right-3 xl:right-5">
      <ol className="flex w-11 flex-col">
        {services.items.map((s, i) => {
          const on = i + 1 === current
          return (
            <li key={s.id}>
              <a href={`#${s.id}`} onClick={() => go(s.id)} className="plain group flex h-11 items-center justify-center whitespace-nowrap text-[0.8125rem] text-[var(--quiet)] hover:text-[var(--link-on)]" aria-label={services.progressLabel(i + 1, total, s.name)} aria-current={on ? 'step' : undefined}>
                {on ? <span className="font-semibold text-[var(--link-on)]">{services.progress(i + 1, total)}</span>
                  : <span className="block size-2.5 rounded-full border-[1.5px] border-current group-hover:bg-current" />}
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
