/** Headline letters square up and widen near the cursor. Text is split only on first contact. */
export function startSwell() {
  const title = document.querySelector<HTMLElement>('[data-swell]')
  if (!title || !matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return () => {}
  const text = title.textContent!
  let letters: { el: HTMLElement; x: number; y: number; v: number; to: number }[] = []
  let raf = 0
  let mx = -1e4
  let my = -1e4

  const split = () => {
    const range = document.createRange()
    const node = title.firstChild!
    const lines: string[] = []
    let top = NaN
    for (let i = 0; i < text.length; i++) {
      range.setStart(node, i)
      range.setEnd(node, i + 1)
      const r = range.getBoundingClientRect()
      if (text[i] !== ' ' && !(Math.abs(r.top - top) < 4)) { top = r.top; lines.push('') }
      lines[lines.length - 1] += text[i]
    }
    const spoken = document.createElement('span')
    spoken.className = 'sr-only'
    spoken.textContent = text
    const shown = document.createElement('span')
    shown.ariaHidden = 'true'
    for (const l of lines) {
      const line = document.createElement('span')
      line.className = 'line'
      for (const ch of l.trimEnd()) {
        const s = document.createElement('span')
        s.textContent = ch
        line.append(s)
      }
      shown.append(line)
    }
    title.replaceChildren(spoken, shown)
    letters = [...shown.querySelectorAll<HTMLElement>('.line > span')].map((el) => {
      const r = el.getBoundingClientRect()
      return { el, x: r.left + r.width / 2 + scrollX, y: r.top + r.height / 2 + scrollY, v: 0, to: 0 }
    })
  }
  const join = () => {
    if (!letters.length) return
    letters = []
    title.textContent = text
  }
  const tick = () => {
    raf = 0
    let busy = false
    for (const l of letters) {
      const d = Math.hypot(l.x - mx, (l.y - my) * 1.25)
      l.to = Math.max(0, 1 - d / 190) ** 1.4
      const next = Math.abs(l.to - l.v) < 0.004 ? l.to : l.v + (l.to - l.v) * 0.17
      if (next === l.v) continue
      l.v = next
      busy = true
      l.el.style.fontVariationSettings = l.v ? `'wdth' ${(82 + 18 * l.v).toFixed(1)}, 'opsz' 96` : ''
    }
    if (busy) raf = requestAnimationFrame(tick)
  }
  const move = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    mx = e.pageX
    my = e.pageY
    if (!letters.length) {
      const r = title.getBoundingClientRect()
      if (e.clientX > r.right + 190 || e.clientY > r.bottom + 190 || e.clientY < r.top - 190) return
      split()
    }
    raf ||= requestAnimationFrame(tick)
  }
  const leave = () => { mx = my = -1e4; raf ||= requestAnimationFrame(tick) }
  addEventListener('pointermove', move, { passive: true })
  document.documentElement.addEventListener('pointerleave', leave)
  addEventListener('resize', join)
  return () => {
    cancelAnimationFrame(raf)
    removeEventListener('pointermove', move)
    document.documentElement.removeEventListener('pointerleave', leave)
    removeEventListener('resize', join)
    join()
  }
}
