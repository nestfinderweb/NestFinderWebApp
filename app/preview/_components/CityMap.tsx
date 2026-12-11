/**
 * A stylised, fictional city map drawn in code: blocky building footprints,
 * a river, parks, main roads and a railway, in desaturated map colours.
 * Deterministic (seeded), rendered on the server as a handful of SVG paths.
 */

export const MAP_W = 3400
export const MAP_H = 2100

type Pt = [number, number]

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Catmull-Rom through points, sampled into a dense polyline. */
function smooth(points: Pt[], closed: boolean, step = 10): Pt[] {
  const out: Pt[] = []
  const n = points.length
  const get = (i: number): Pt =>
    closed ? points[((i % n) + n) % n] : points[Math.max(0, Math.min(n - 1, i))]
  const segs = closed ? n : n - 1
  for (let i = 0; i < segs; i++) {
    const p0 = get(i - 1)
    const p1 = get(i)
    const p2 = get(i + 1)
    const p3 = get(i + 2)
    const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1])
    const steps = Math.max(2, Math.round(len / step))
    for (let s = 0; s < steps; s++) {
      const t = s / steps
      const t2 = t * t
      const t3 = t2 * t
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ])
    }
  }
  if (!closed) out.push(points[n - 1])
  return out
}

const r = (v: number) => Math.round(v)
const line = (pts: Pt[], close = false) =>
  pts.map((p, i) => `${i ? 'L' : 'M'}${r(p[0])} ${r(p[1])}`).join('') + (close ? 'Z' : '')

function inPoly(p: Pt, poly: Pt[]) {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]
    const b = poly[j]
    if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) {
      inside = !inside
    }
  }
  return inside
}

function near(p: Pt, pts: Pt[], d: number) {
  const d2 = d * d
  for (let i = 0; i < pts.length; i++) {
    const dx = pts[i][0] - p[0]
    const dy = pts[i][1] - p[1]
    if (dx * dx + dy * dy < d2) return true
  }
  return false
}

interface Shape {
  pts: Pt[]
  box: [number, number, number, number]
}
const shape = (pts: Pt[], pad: number): Shape => {
  let x0 = Infinity
  let y0 = Infinity
  let x1 = -Infinity
  let y1 = -Infinity
  for (const p of pts) {
    if (p[0] < x0) x0 = p[0]
    if (p[1] < y0) y0 = p[1]
    if (p[0] > x1) x1 = p[0]
    if (p[1] > y1) y1 = p[1]
  }
  return { pts, box: [x0 - pad, y0 - pad, x1 + pad, y1 + pad] }
}
const inBox = (p: Pt, s: Shape) => p[0] > s.box[0] && p[0] < s.box[2] && p[1] > s.box[1] && p[1] < s.box[3]

function build() {
  const rand = mulberry32(20261)
  const between = (a: number, b: number) => a + rand() * (b - a)

  // ---- Water -------------------------------------------------------------
  const RIVER_W = 128
  const river = smooth(
    [
      [-160, 1190], [280, 1130], [700, 940], [1100, 860], [1500, 975], [1850, 1150],
      [2250, 1125], [2620, 905], [2980, 820], [3560, 915],
    ],
    false,
    8,
  )
  const brook = smooth([[2360, -40], [2330, 240], [2210, 470], [2240, 720], [2400, 880], [2500, 980]], false, 8)

  // ---- Parks -------------------------------------------------------------
  const parkOutlines: Pt[][] = [
    [[1160, 960], [1420, 1030], [1700, 1140], [1790, 1250], [1570, 1262], [1310, 1196], [1140, 1090]],
    [[880, 372], [1080, 330], [1196, 470], [1168, 690], [984, 756], [862, 600]],
    [[2700, 770], [2910, 716], [2970, 860], [2810, 950], [2676, 884]],
    [[2810, 1380], [3030, 1340], [3130, 1520], [3010, 1704], [2830, 1640], [2770, 1500]],
    [[1110, 1570], [1330, 1540], [1366, 1690], [1180, 1750], [1086, 1660]],
    [[1730, 1610], [1900, 1596], [1950, 1730], [1790, 1790], [1700, 1700]],
    [[290, 310], [520, 280], [560, 450], [380, 500], [270, 420]],
    [[2040, 250], [2200, 236], [2240, 400], [2090, 440], [2020, 340]],
    [[470, 1500], [640, 1470], [700, 1610], [560, 1680], [450, 1600]],
    [[2140, 1740], [2330, 1720], [2360, 1880], [2190, 1920], [2110, 1830]],
    [[3080, 330], [3260, 300], [3300, 470], [3140, 520], [3050, 420]],
    [[150, 820], [330, 790], [380, 930], [230, 990], [130, 910]],
  ]
  const parks = parkOutlines.map((o) => shape(smooth(o, true, 12), 16))

  // ---- Railway -----------------------------------------------------------
  const rails = [
    smooth([[-80, 180], [600, 236], [1200, 170], [1900, 110], [2600, 190], [3500, 130]], false, 8),
    smooth([[2010, 2200], [1990, 1840], [1966, 1500], [2040, 1200], [2130, 900], [2150, 600], [2050, 330], [1900, 110]], false, 8),
  ]

  const riverShape = shape(river, RIVER_W / 2 + 14)
  const brookShape = shape(brook, 20)
  const railShapes = rails.map((l) => shape(l, 16))

  const blocked = (p: Pt) => {
    if (inBox(p, riverShape) && near(p, river, RIVER_W / 2 + 12)) return true
    if (inBox(p, brookShape) && near(p, brook, 16)) return true
    for (const s of railShapes) if (inBox(p, s) && near(p, s.pts, 13)) return true
    for (const s of parks) if (inBox(p, s) && (inPoly(p, s.pts) || near(p, s.pts, 13))) return true
    return false
  }

  // ---- Street grid: rotated, gently warped -------------------------------
  const theta = -0.2
  const cos = Math.cos(theta)
  const sin = Math.sin(theta)
  const cx = MAP_W / 2
  const cy = MAP_H / 2
  const node = (u: number, v: number): Pt => {
    const x = cx + u * cos - v * sin
    const y = cy + u * sin + v * cos
    return [
      x + 40 * Math.sin(y / 410 + 1.3) + 24 * Math.sin((x + y) / 630 + 0.4),
      y + 34 * Math.sin(x / 470 + 2.1) + 20 * Math.sin((x - y) / 560 + 1.7),
    ]
  }

  const EXT = 2150
  const us: number[] = []
  const vs: number[] = []
  for (let u = -EXT; u < EXT; u += between(98, 148)) us.push(u)
  for (let v = -EXT; v < EXT; v += between(70, 102)) vs.push(v)

  // road class: 0 street, 1 main road, 2 trunk road
  const classify = (count: number, first: number) => {
    const cls = new Array<number>(count).fill(0)
    let mains = 0
    for (let i = first; i < count; i += 4 + Math.floor(rand() * 3)) {
      cls[i] = mains % 3 === 1 ? 2 : 1
      mains++
    }
    return cls
  }
  const uCls = classify(us.length, 2)
  const vCls = classify(vs.length, 3)
  const half = [4, 7.5, 10] // half road width by class

  const grid: Pt[][] = us.map((u) => vs.map((v) => node(u, v)))
  const visible = (p: Pt) => p[0] > -220 && p[0] < MAP_W + 220 && p[1] > -220 && p[1] < MAP_H + 220

  const roadPaths = ['', '', '']
  for (let i = 0; i < us.length; i++) {
    const pts = grid[i].filter(visible)
    if (pts.length > 1) roadPaths[uCls[i]] += line(pts)
  }
  for (let j = 0; j < vs.length; j++) {
    const pts = grid.map((col) => col[j]).filter(visible)
    if (pts.length > 1) roadPaths[vCls[j]] += line(pts)
  }

  // ---- Buildings ---------------------------------------------------------
  const tones = ['', '']
  let gardens = ''
  let plazas = ''

  for (let i = 0; i < us.length - 1; i++) {
    for (let j = 0; j < vs.length - 1; j++) {
      const A = grid[i][j]
      const B = grid[i + 1][j]
      const C = grid[i + 1][j + 1]
      const D = grid[i][j + 1]
      const mid: Pt = [(A[0] + B[0] + C[0] + D[0]) / 4, (A[1] + B[1] + C[1] + D[1]) / 4]
      if (mid[0] < -120 || mid[0] > MAP_W + 120 || mid[1] < -120 || mid[1] > MAP_H + 120) continue

      const wPx = Math.hypot(B[0] - A[0], B[1] - A[1])
      const hPx = Math.hypot(D[0] - A[0], D[1] - A[1])
      const at = (s: number, t: number): Pt => [
        A[0] * (1 - s) * (1 - t) + B[0] * s * (1 - t) + C[0] * s * t + D[0] * (1 - s) * t,
        A[1] * (1 - s) * (1 - t) + B[1] * s * (1 - t) + C[1] * s * t + D[1] * (1 - s) * t,
      ]
      const pave = 5
      const s0 = (half[uCls[i]] + pave) / wPx
      const s1 = 1 - (half[uCls[i + 1]] + pave) / wPx
      const t0 = (half[vCls[j]] + pave) / hPx
      const t1 = 1 - (half[vCls[j + 1]] + pave) / hPx
      const sx = (px: number) => px / wPx
      const ty = (px: number) => px / hPx

      const quad = (a: number, b: number, c: number, d: number): Pt[] => [at(a, b), at(c, b), at(c, d), at(a, d)]
      const put = (a: number, b: number, c: number, d: number) => {
        if (c - a <= 0 || d - b <= 0) return
        const q = quad(a, b, c, d)
        const centre = at((a + c) / 2, (b + d) / 2)
        if (blocked(centre) || q.some(blocked)) return
        tones[rand() < 0.22 ? 1 : 0] += line(q, true)
      }

      const kind = rand()
      if (kind < 0.07) {
        // garden square
        const q = quad(s0 + sx(6), t0 + ty(6), s1 - sx(6), t1 - ty(6))
        if (!q.some(blocked)) gardens += line(q, true)
        continue
      }
      if (kind < 0.12) {
        // open yard
        const q = quad(s0, t0, s1, t1)
        if (!q.some(blocked)) plazas += line(q, true)
        continue
      }
      if (kind < 0.2) {
        // one large building with a wing
        const inset = 0.06
        put(s0 + inset, t0 + ty(4), s1 - inset, t0 + (t1 - t0) * between(0.38, 0.52))
        const wing = between(0.3, 0.5)
        const left = rand() < 0.5
        put(left ? s0 + inset : s1 - inset - (s1 - s0) * wing, t0 + ty(4), left ? s0 + inset + (s1 - s0) * wing : s1 - inset, t1 - ty(4))
        continue
      }
      if (kind < 0.36) {
        // slabs
        const nx = rand() < 0.5 ? 2 : 3
        const ny = hPx > 84 && rand() < 0.6 ? 2 : 1
        const gs = sx(7)
        const gt = ty(7)
        const cw = (s1 - s0 - gs * (nx - 1)) / nx
        const ch = (t1 - t0 - gt * (ny - 1)) / ny
        for (let a = 0; a < nx; a++) {
          for (let b = 0; b < ny; b++) {
            if (rand() < 0.08) continue
            put(s0 + a * (cw + gs), t0 + b * (ch + gt), s0 + a * (cw + gs) + cw, t0 + b * (ch + gt) + ch)
          }
        }
        continue
      }

      // terraces around the edge of the block, gardens in the middle
      const depth = Math.min(between(19, 25), (hPx * (t1 - t0)) / 2 - 6)
      const row = (top: boolean) => {
        let s = s0
        while (s < s1 - sx(14)) {
          const run = sx(between(22, 34) * (1 + Math.floor(rand() * 3)))
          const end = Math.min(s1, s + run)
          const d = ty(depth + between(-3, 3))
          if (rand() > 0.07) {
            if (top) put(s, t0, end, t0 + d)
            else put(s, t1 - d, end, t1)
          }
          s = end + sx(3)
        }
      }
      row(true)
      row(false)
      const colTop = t0 + ty(depth + 7)
      const colBottom = t1 - ty(depth + 7)
      if ((colBottom - colTop) * hPx > 18) {
        const d = sx(between(18, 23))
        if (rand() > 0.25) put(s0, colTop, s0 + d, colBottom)
        if (rand() > 0.25) put(s1 - d, colTop, s1, colBottom)
      }
    }
  }

  // ---- Park detail -------------------------------------------------------
  const paths = [
    smooth([[1190, 1010], [1400, 1100], [1600, 1150], [1760, 1230]], false),
    smooth([[1320, 1190], [1420, 1110], [1560, 1090]], false),
    smooth([[900, 420], [1020, 540], [1150, 640]], false),
    smooth([[1000, 740], [1040, 560], [1100, 360]], false),
    smooth([[2800, 1400], [2940, 1520], [2990, 1680]], false),
    smooth([[2790, 1560], [2930, 1500], [3100, 1500]], false),
    smooth([[1120, 1600], [1230, 1640], [1340, 1620]], false),
    smooth([[2710, 800], [2820, 850], [2940, 800]], false),
  ]
  const ponds = [
    { cx: 1470, cy: 1146, rx: 58, ry: 24, rot: 14 },
    { cx: 1016, cy: 610, rx: 34, ry: 20, rot: -20 },
    { cx: 2930, cy: 1560, rx: 40, ry: 22, rot: 30 },
  ]

  return {
    river: line(river),
    riverW: RIVER_W,
    brook: line(brook),
    parks: parks.map((p) => line(p.pts, true)).join(''),
    parkPaths: paths.map((p) => line(p)).join(''),
    ponds,
    rails: rails.map((l) => line(l)).join(''),
    roads: roadPaths,
    tones,
    gardens,
    plazas,
  }
}

let cache: ReturnType<typeof build> | null = null

export const MAP_COLORS = {
  land: '#F3F4F0',
  street: '#FFFFFF',
  building: '#E5E8E1',
  buildingAlt: '#DADFD7',
  yard: '#EFEADC',
  park: '#CFE3D1',
  parkPath: '#E6F0E5',
  water: '#C2DAE6',
  trunk: '#BEC4D8',
  rail: '#C9CDD3',
}

/** The full map as an inline SVG. Render once; reuse elsewhere with <use href="#nf-city" />. */
export default function CityMap() {
  const m = cache ?? (cache = build())
  const c = MAP_COLORS
  return (
    <svg
      width={MAP_W}
      height={MAP_H}
      viewBox={`0 0 ${MAP_W} ${MAP_H}`}
      aria-hidden="true"
      focusable="false"
      style={{ display: 'block' }}
    >
      <g id="nf-city" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <rect width={MAP_W} height={MAP_H} fill={c.land} />
        <path d={m.plazas} fill={c.yard} />
        <path d={m.roads[0]} stroke={c.street} strokeWidth={8} />
        <path d={m.tones[0]} fill={c.building} />
        <path d={m.tones[1]} fill={c.buildingAlt} />
        <path d={m.gardens} fill={c.park} stroke={c.park} strokeWidth={8} />
        <path d={m.parks} fill={c.park} stroke={c.park} strokeWidth={22} />
        <path d={m.parkPaths} stroke={c.parkPath} strokeWidth={5} />
        <path d={m.brook} stroke={c.water} strokeWidth={15} />
        <path d={m.river} stroke={c.water} strokeWidth={m.riverW} strokeLinecap="butt" />
        {m.ponds.map((p) => (
          <ellipse key={p.cx} cx={p.cx} cy={p.cy} rx={p.rx} ry={p.ry} fill={c.water} transform={`rotate(${p.rot} ${p.cx} ${p.cy})`} />
        ))}
        <path d={m.rails} stroke={c.rail} strokeWidth={5} />
        <path d={m.rails} stroke={c.land} strokeWidth={2.5} strokeDasharray="10 10" strokeLinecap="butt" />
        <path d={m.roads[1]} stroke={c.street} strokeWidth={15} />
        <path d={m.roads[2]} stroke={c.street} strokeWidth={20} />
        <path d={m.roads[2]} stroke={c.trunk} strokeWidth={9} />
      </g>
    </svg>
  )
}
