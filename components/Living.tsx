'use client'
import { useEffect, useRef } from 'react'

/** Loads the moving network after the page is ready, so it never delays the text. */
export function Living() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let stop: (() => void) | undefined
    let gone = false
    const load = async () => {
      const [{ startNetwork }, { loadArt }, { startSwell }, { startWaaagh }] = await Promise.all([import('@/lib/engine'), import('@/lib/puppet'), import('@/lib/swell'), import('@/lib/waaagh')])
      const art = await loadArt()
      await document.fonts.ready
      if (gone || !canvas.current) return
      const stops = [startNetwork(canvas.current, art), startSwell(), startWaaagh()]
      stop = () => stops.forEach((s) => s())
    }
    const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 200))
    idle(() => void load(), { timeout: 1200 })
    // Torn edges snap shut the first time they come into view.
    const snap = new IntersectionObserver((seen) => seen.forEach((s) => { if (s.isIntersecting) { s.target.classList.add('snap'); snap.unobserve(s.target) } }), { rootMargin: '0px 0px -18% 0px' })
    document.querySelectorAll('[data-teeth]').forEach((t) => snap.observe(t))
    return () => { gone = true; snap.disconnect(); stop?.() }
  }, [])
  return <canvas ref={canvas} className="net-canvas" aria-hidden="true" />
}
