import { shout } from '@/content/site'

const HITS = 5 // clicks
const WINDOW = 1700 // ms
const NEAR = 90 // px

/** Hit the same spot enough times and he loses his temper. */
export function startWaaagh() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  let hits: { x: number; y: number; t: number }[] = []
  let busy = false
  const hit = (e: PointerEvent) => {
    if (e.button || (e.target as Element).closest?.('a, button')) return
    const now = performance.now()
    hits = [...hits.filter((h) => now - h.t < WINDOW && Math.hypot(h.x - e.clientX, h.y - e.clientY) < NEAR), { x: e.clientX, y: e.clientY, t: now }]
    if (hits.length < HITS || busy) return
    hits = []
    busy = true
    const el = document.createElement('div')
    el.className = 'waaagh'
    el.ariaHidden = 'true'
    // Each letter is bigger than the last, like a shout getting louder.
    const word = document.createElement('div')
    ;[...shout].forEach((c, i) => {
      const s = document.createElement('span')
      s.textContent = s.dataset.c = c
      s.style.setProperty('--i', String(i))
      s.style.setProperty('--n', String(shout.length))
      word.append(s)
    })
    const burst = document.createElement('i')
    const face = new Image()
    face.src = '/ork/roar.webp'
    face.alt = ''
    el.append(burst, face, word)
    el.style.setProperty('--x', `${e.clientX}px`)
    el.style.setProperty('--y', `${e.clientY}px`)
    document.body.append(el)
    if (!calm) dispatchEvent(new CustomEvent('waaagh', { detail: { x: e.pageX, y: e.pageY } }))
    setTimeout(() => { el.remove(); busy = false }, calm ? 1600 : 1900)
  }
  addEventListener('pointerdown', hit, { passive: true })
  return () => removeEventListener('pointerdown', hit)
}
