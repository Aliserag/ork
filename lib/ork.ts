// The ork is painted art, cut into parts so he can move. Units: the portrait is 400 wide.
type Box = [x: number, y: number, w: number, h: number]
export const ART: Record<'skull' | 'jaw' | 'roar-head' | 'roar-jaw' | 'ork' | 'roar', Box> = {
  skull: [2.83, -4.17, 394, 319.33],
  jaw: [51.17, 163.83, 302.17, 232.83],
  ork: [2.83, -4.17, 394, 400.83],
  'roar-head': [4.0, 8.36, 391.45, 415.45],
  'roar-jaw': [49.82, 233.09, 299.64, 253.82],
  roar: [4.0, 8.36, 391.45, 478.55],
}
export const src = (name: string) => `/ork/${name}.webp`

// Eye openings and iris centers on the skull. iris.webp holds both irises side by side.
export const EYES: { opening: [number, number][]; iris: [number, number] }[] = [
  { opening: [[124.6, 129.5], [127.5, 127.1], [130.8, 124.7], [133.8, 123.7], [138.8, 123.3], [142.5, 125.7], [146, 129.6], [150.3, 135.2], [145, 137.8], [138.8, 139.2], [133.8, 137.5], [128.3, 134.2]], iris: [137.9, 129.4] },
  { opening: [[248.8, 135], [252.4, 131.7], [257, 127.5], [262.8, 124], [268.7, 123.6], [272.8, 126.7], [275.4, 129.7], [271.6, 135.4], [267, 138.2], [261.2, 138.9], [254.5, 136.8]], iris: [261.7, 129.4] },
]
export const IRIS = 104 / 6 // width of one iris tile, in units

/** Units from the head's center to its cheek; a core of radius r is drawn at r / HEAD_R. */
export const HEAD_R = 168
export const HEAD_C = 200
