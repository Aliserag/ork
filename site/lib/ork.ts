// An original ork, drawn as flat plates in the site palette. 400 unit box, centered on x = 200.
const M = '#16302a', G = '#2f6b4f', I = '#5e7066', L = '#c9d3cc', F = '#eef1ec'

export type Plate = { d: string; fill?: string; stroke?: string; w?: number; alpha?: number; rim?: boolean; part?: 'jaw' | 'eye' | 'mouth' | 'brow' }

const flip = (d: string) => { let i = 0; return d.replace(/-?\d+(\.\d+)?/g, (n) => String(i++ % 2 ? n : 400 - Number(n))) }
const both = (p: Plate): Plate[] => [p, { ...p, d: flip(p.d) }]
const jaw = (p: Plate): Plate => ({ ...p, part: 'jaw' })
const box = (x: number, y: number, r: number) => `M${x - r} ${y - r * 0.45} L${x - r * 0.45} ${y - r} L${x + r * 0.45} ${y - r} L${x + r} ${y - r * 0.45} L${x + r} ${y + r * 0.45} L${x + r * 0.45} ${y + r} L${x - r * 0.45} ${y + r} L${x - r} ${y + r * 0.45} Z`
const rivets: [number, number][] = [[74, 304], [92, 338], [126, 365], [126, 330], [326, 304], [308, 338], [274, 365], [274, 330]]

const TUSK_L = 'M100 308 L88 262 L92 230 L108 196 L118 226 L134 256 L146 312 Z'
const TUSK_R = 'M300 308 L312 262 L309 236 L303 222 L284 209 L280 230 L266 256 L254 312 Z'

export const HEAD: Plate[] = [
  // Ears
  { d: 'M86 158 L6 108 L26 154 L12 168 L36 184 L32 200 L92 218 Z', fill: G, stroke: M, w: 9, rim: true },
  { d: 'M314 158 L394 108 L376 154 L380 178 L354 190 L308 218 Z', fill: G, stroke: M, w: 9, rim: true },
  ...both({ d: 'M80 168 L36 134 L48 166 L82 196 Z', fill: M }),
  // Mouth. The renderer stretches this down to the jaw.
  { d: 'M88 240 L312 240 L306 320 L94 320 Z', fill: M, part: 'mouth' },
  // Skull
  { d: 'M200 62 L150 66 L106 90 L78 134 L66 196 L82 262 L200 282 L318 262 L334 196 L322 134 L294 90 L250 66 Z', fill: G, stroke: M, w: 10, rim: true },
  { d: 'M200 67 L249 71 L291 94 L317 136 L329 196 L314 258 L200 278 L212 236 L226 226 L214 172 L232 132 L220 92 Z', fill: M, alpha: 0.32 },
  // Scar and stitches
  { d: 'M118 104 L150 122 L172 118', stroke: M, w: 6 },
  { d: 'M126 122 L134 100 M144 130 L150 108 M162 130 L162 108', stroke: M, w: 4.5 },
  // Eyes
  ...both({ d: 'M80 160 L128 158 L190 190 L182 214 L136 218 L92 200 Z', fill: M }),
  ...both({ d: 'M122 187 L166 200 L157 210 L133 207 Z', fill: F, part: 'eye' }),
  // Brow
  { d: 'M74 146 L88 126 L150 136 L200 172 L250 136 L312 126 L326 146 L322 169 L272 165 L218 190 L200 199 L182 190 L128 165 L78 169 Z', fill: G, part: 'brow' },
  ...both({ d: 'M78 168 L128 164 L186 193 L184 201 L128 173 L80 177 Z', fill: M, part: 'brow' }),
  // Nose
  { d: 'M200 186 L182 206 L164 240 L176 250 L224 250 L236 240 L218 206 Z', fill: G, stroke: M, w: 6 },
  ...both({ d: 'M174 240 L190 232 L194 246 L178 249 Z', fill: M }),
  // Upper teeth
  { d: 'M84 258 L200 276 L316 258 L309 284 L91 284 Z', fill: M },
  ...both({ d: 'M128 262 L148 266 L140 286 Z', fill: F }),
  ...both({ d: 'M158 268 L180 272 L170 290 Z', fill: F }),
  { d: 'M188 273 L212 273 L200 294 Z', fill: F },
  // Iron jaw
  ...[
    { d: 'M50 254 L84 268 L96 296 L200 312 L304 296 L316 268 L350 254 L358 302 L328 356 L264 388 L200 394 L136 388 L72 356 L42 302 Z', fill: I, stroke: M, w: 10, rim: true },
    { d: 'M200 316 L304 300 L319 274 L346 262 L352 301 L324 352 L262 383 L200 389 Z', fill: M, alpha: 0.32 },
    { d: 'M55 262 L81 273 L93 302 L200 318 L200 326 L88 311 L75 282 L56 274 Z', fill: L },
    ...both({ d: 'M150 314 L143 386', stroke: M, w: 6 }),
    { d: 'M156 336 L244 336 L241 353 L159 353 Z', fill: M },
    { d: 'M170 337 L171 352 M190 337 L190 352 M210 337 L210 352 M230 337 L229 352', stroke: I, w: 6 },
    ...rivets.map(([x, y]) => ({ d: box(x, y, 7), fill: M })),
    ...rivets.map(([x, y]) => ({ d: box(x - 1.3, y - 1.6, 3.8), fill: L })),
    // Tusks, one chipped
    // Shade sits between fill and outline, so the edge stays one clean line.
    { d: TUSK_L, fill: F },
    { d: TUSK_R, fill: F },
    { d: 'M118 226 L134 256 L146 312 L124 310 L121 262 Z', fill: L },
    { d: 'M280 230 L266 256 L254 312 L276 310 L279 262 Z', fill: L },
    { d: TUSK_L, stroke: M, w: 8 },
    { d: TUSK_R, stroke: M, w: 8 },
    { d: 'M92 292 L150 300 L152 318 L96 310 Z', fill: I, stroke: M, w: 6 },
    { d: 'M308 292 L250 300 L248 318 L304 310 Z', fill: I, stroke: M, w: 6 },
  ].map(jaw),
]
/** Units from the box center to the edge of the skull; a core of radius r is drawn at r / 150. */
export const HEAD_R = 150
export const HEAD_C = 226
