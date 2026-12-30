// SPDX-License-Identifier: GPL-3.0-or-later
// Un crayon : des traits qui tremblent un peu, se repassent et changent de pression.
export let PAPER = '#f4f0e7', LEAD = '#37363a'
export const LAMP = '#e9a63a'
/** Change de papier et de mine pour les dessins qui suivent. */
export const ink = (paper = '#f4f0e7', lead = '#37363a') => { PAPER = paper; LEAD = lead }

/** Sur un papier sombre, une lampe éclaire plus fort que le trait. */
const dark = () => parseInt(PAPER.slice(1, 3), 16) < 128

export function pencil(seed) {
  let state = seed
  const r = () => (state = (state * 16807) % 2147483647) / 2147483647
  const n = (x) => x.toFixed(1)
  let out = '', down = 0

  /** Points réguliers le long d'une ligne brisée. */
  function sample(points, step = 9) {
    const list = [points[0]]
    for (let i = 1; i < points.length; i++) {
      const [[a, b], [c, d]] = [points[i - 1], points[i]]
      const count = Math.max(1, Math.round(Math.hypot(c - a, d - b) / step))
      for (let k = 1; k <= count; k++) list.push([a + (c - a) * k / count, b + (d - b) * k / count])
    }
    return list
  }
  /** Une courbe souple qui passe par tous les points. */
  function curve(p, closed = false) {
    const at = (i) => closed ? p[(i + p.length) % p.length] : p[Math.max(0, Math.min(p.length - 1, i))]
    const list = []
    for (let i = 0; i < p.length - (closed ? 0 : 1); i++) {
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
      for (let k = 0; k < 8; k++) {
        const t = k / 8
        list.push([0, 1].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)))
      }
    }
    list.push(at(closed ? 0 : p.length - 1))
    return list
  }
  function pass(points, w, o, shake, color) {
    let [dx, dy] = [0, 0]
    const moved = points.map(([x, y]) => {
      dx = dx * .8 + (r() - .5) * shake; dy = dy * .8 + (r() - .5) * shake
      return [x + dx, y + dy + down]
    })
    // La pression change par morceaux.
    for (let i = 0; i < moved.length - 1; i += 5) {
      const piece = moved.slice(i, i + 6)
      out += `<path d="M${piece.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}" stroke="${color}" stroke-width="${(w * (.75 + r() * .5)).toFixed(2)}" opacity="${(o * (.75 + r() * .3)).toFixed(2)}"/>`
    }
  }
  const line = (points, { w = 1.7, o = .85, passes = 2, shake = 1.1, color = LEAD } = {}) => {
    const s = sample(points)
    for (let i = 0; i < passes; i++) pass(s, i ? w * .6 : w, i ? o * .6 : o, shake * (1 + i * .5), color)
  }
  const soft = (points, more = {}) => line(curve(points, more.closed), more)
  const fill = (points, color = PAPER, o = 1) => { out += `<path d="M${points.map(([x, y]) => `${n(x)} ${n(y + down)}`).join('L')}Z" fill="${color}" stroke="none" opacity="${o}"/>` }
  /** Des hachures à l'intérieur d'une forme. */
  function hatch(shape, angle = 55, gap = 8, { w = 1.2, o = .5, loose = 5, color = LEAD, skip = 0 } = {}) {
    const t = angle * Math.PI / 180, [cos, sin] = [Math.cos(t), Math.sin(t)]
    const turned = shape.map(([x, y]) => [x * cos + y * sin, -x * sin + y * cos])
    const ys = turned.map((p) => p[1])
    for (let y = Math.min(...ys) + gap * r(); y < Math.max(...ys); y += gap * (.7 + r() * .6)) {
      const cuts = []
      turned.forEach(([a, b], i) => {
        const [c, d] = turned[(i + 1) % turned.length]
        if ((b <= y) !== (d <= y)) cuts.push(a + (c - a) * (y - b) / (d - b))
      })
      cuts.sort((a, b) => a - b)
      for (let i = 0; i + 1 < cuts.length; i += 2) {
        if (r() < skip) continue
        const [a, b] = [cuts[i] + (r() - .5) * loose, cuts[i + 1] + (r() - .5) * loose]
        if (b - a < 2) continue
        const tilt = (r() - .5) * 2
        pass(sample([[a * cos - y * sin, a * sin + y * cos], [b * cos - (y + tilt) * sin, b * sin + (y + tilt) * cos]], 16), w, o, .8, color)
      }
    }
  }
  const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
  const shut = (p) => [...p, p[0]]
  const oval = (x, y, a, b = a, from = 0, to = 360) => Array.from({ length: 41 }, (_, i) => { const t = (from + (to - from) * i / 40) * Math.PI / 180; return [x + Math.cos(t) * a, y + Math.sin(t) * b] })
  /** Une forme posée devant le reste. */
  const solid = (points, more) => { fill(points); line(shut(points), more) }
  const glow = (shape, gap = 5) => { fill(shape, LAMP, dark() ? 1 : .5); hatch(shape, 62, gap, { color: dark() ? '#ffd27a' : '#c98220', o: .55, w: 1.6, loose: 2 }) }
  return { r, line, soft, curve, fill, hatch, box, oval, solid, shut, glow, move: (dy) => { down = dy }, svg: () => out }
}
