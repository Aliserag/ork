// The ork is painted art, cut into parts so he can move.
type Box = [x: number, y: number, w: number, h: number]
type Point = [x: number, y: number]

/** Where each part sits. Heads use a portrait 400 units wide; the service orks use a 100 unit square. */
export const ART = {
  skull: [1.5, 4.5, 396.17, 290.33],
  jaw: [56.67, 165.83, 286, 228.83],
  antenna: [51.83, 3.83, 32.5, 69.5],
  ork: [1.5, 3.83, 396.17, 390.83],
  'roar-head': [4.91, 9.45, 390.91, 341.27],
  'roar-jaw': [49.45, 230.36, 300.91, 256],
  roar: [4.91, 9.45, 390.91, 476.91],
  s1: [0, 1.9, 100, 93.12],
  s2: [0.71, 1.98, 98.18, 96.44],
  s3: [2.14, 0.95, 93.43, 97.31],
  s4: [0.47, 2.06, 99.05, 95.49],
  s5: [1.74, 1.74, 96.91, 95.17],
  s6: [1.66, 0.95, 93.51, 98.1],
} satisfies Record<string, Box>
export type Part = keyof typeof ART
export const src = (name: string) => `/ork/${name}.webp`

/** Units from the head's center to its cheek; a core of radius r is drawn at r / HEAD_R. */
export const HEAD_R = 168
export const HEAD_C = 200
/** A service ork fills a square this many core radii wide. */
export const POSE = 2.3

type Face = {
  opening: Point[]; iris: Point; irisW: number; lens: Point; lensW: number; tile: number
  lights: Point[]; gauges: Point[]; vents: [x0: number, x1: number, y0: number, y1: number][]; leds: Point[]; bulb: Point
}
export const FACE: Face = {
  opening: [[124.7, 128.9], [127.3, 126.9], [131.2, 124.6], [134.7, 123.3], [138.5, 122.9], [142.1, 125.2], [144, 128.4], [146.2, 130.1], [150.3, 134.2], [146.9, 136.2], [142.7, 137.6], [139.2, 138.1], [135, 137.2], [130.5, 135.4], [126.8, 132.4]],
  iris: [138.2, 128.7], irisW: 17.33, lens: [265.8, 128.3], lensW: 37.33, tile: 0,
  lights: [[131.2, 300], [268.7, 299.3], [299.3, 346], [266.7, 368.8], [133.5, 368.8], [101.5, 345.8]],
  gauges: [[128.5, 336], [271.3, 336]],
  vents: [[174.4, 225.6, 334.5, 342.2], [171.5, 228.4, 346.7, 354.2], [169.6, 230.5, 359, 367], [168.4, 231, 371.3, 377.6]],
  leds: [[258, 46], [280, 48], [291, 55], [262, 60], [286, 66], [294, 68]],
  bulb: [61.5, 13.2],
}
export const ROAR_FACE: Face = {
  opening: [[132.8, 122.9], [135.1, 121.2], [138.6, 119.1], [141.8, 117.8], [145.2, 117.6], [148.4, 119.6], [150.2, 122.5], [152.2, 124], [155.8, 127.7], [152.8, 129.6], [149, 130.8], [145.8, 131.2], [142, 130.4], [138, 128.9], [134.6, 126.1]],
  iris: [144.9, 122.7], irisW: 16, lens: [262.4, 121.6], lensW: 34.2, tile: 2,
  lights: [[130.7, 385.8], [269.8, 386.4], [299.5, 433], [266.9, 459], [133.6, 459], [100.5, 432.4]],
  gauges: [[127.8, 424.4], [272.5, 424.5]],
  vents: [[172, 228, 423.6, 432.1], [169, 230, 437, 445.5], [167, 233, 450, 458], [166, 233, 463, 470]],
  leds: [[256, 46], [272, 47], [285, 53], [259, 60], [276, 66], [286, 68]],
  bulb: [68.2, 18.9],
}
/** Where the antenna bends. */
export const HINGE: Point = [77.8, 74.5]

/** The service orks: goggle lens, living eye, head, antenna bulb, and the jaw patch that heaves as he breathes. */
export const POSES: { lens: Point; eye: Point; bulb: Point; jaw: Box; head?: Box; prop?: Box }[] = [
  { lens: [55.9, 20.7], eye: [44.6, 21.4], head: [49.5, 25, 15, 21], prop: [49, 88, 125, 54], bulb: [35.9, 3.6], jaw: [48.6, 37.9, 13, 10] },
  { lens: [56.7, 16.9], eye: [42.9, 18], head: [49, 24, 18, 25], bulb: [33.3, 3.6], jaw: [49.6, 37.4, 14, 10.7] },
  { lens: [65.7, 43.9], eye: [56, 42.9], head: [60, 47, 13, 17], bulb: [50.7, 30.4], jaw: [59.3, 55, 12, 9.3] },
  { lens: [53, 31.1], eye: [45.4, 30.3], bulb: [58.3, 21], jaw: [45.4, 44.3, 10, 8.6] },
  { lens: [55.3, 17.6], eye: [43.3, 17.9], head: [48, 24, 17, 23], prop: [70, 65, 50, 25], bulb: [35.7, 3.1], jaw: [48.1, 35, 13.6, 10] },
  { lens: [58.9, 37.1], eye: [49.7, 36.9], head: [53, 43, 13, 17], bulb: [65.4, 29], jaw: [51.4, 47.1, 11.4, 9.3] },
]
