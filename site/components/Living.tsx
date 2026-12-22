'use client'
import { useEffect, useRef } from 'react'

/** Loads the moving network after the page is ready, so it never delays the text. */
export function Living() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let stop: (() => void) | undefined
    let gone = false
    const load = async () => {
      const [{ startNetwork, loadArt }, { startSwell }] = await Promise.all([import('@/lib/engine'), import('@/lib/swell')])
      const art = await loadArt()
      await document.fonts.ready
      if (gone || !canvas.current) return
      const stops = [startNetwork(canvas.current, art), startSwell()]
      stop = () => stops.forEach((s) => s())
    }
    const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 200))
    idle(() => void load(), { timeout: 1200 })
    return () => { gone = true; stop?.() }
  }, [])
  return <canvas ref={canvas} className="net-canvas" aria-hidden="true" />
}
