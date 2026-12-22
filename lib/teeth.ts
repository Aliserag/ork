// The torn edge between sections: a row of worn tusks. Shared by CSS and canvas so both cut the same line.
export const TEETH_H = 34
const PITCH = 62
export const TEETH: [number, number][] = []
for (let k = 0; k < 64; k++) {
  const a = Math.abs(Math.sin(k * 91.7 + 3.1) * 4375.85) % 1
  const b = Math.abs(Math.sin(k * 47.3 + 1.7) * 9137.21) % 1
  const x = k * PITCH
  const top = TEETH_H * (1 - (0.25 + a * 0.75))
  const tip = x + PITCH * (0.38 + b * 0.24)
  TEETH.push([x, TEETH_H])
  if (b > 0.72) TEETH.push([tip - 7, top + 8], [tip + 1, top + 11], [tip + 6, top + 5])
  else TEETH.push([tip, top])
}
export const TEETH_W = 64 * PITCH
export const teethPath = `polygon(${TEETH.map(([x, y]) => `${Math.round(x)}px ${Math.round(y)}px`).join(',')},${TEETH_W}px ${TEETH_H}px,${TEETH_W}px ${TEETH_H + 2}px,0px ${TEETH_H + 2}px)`
/** The first and last edges bite much harder than the ones between. */
export const teethScale = (n: number) => (n === 6 ? 2.6 : n === 1 ? 1.7 : 1)
/** Each section starts at a different point along the row. */
export const teethShift = (n: number) => -((n * 283) % (TEETH_W - 2600))
