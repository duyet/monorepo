/* Plates of maps, plants, stones, cords and skies. See instruments.js. */
import {
  abs,
  atan2,
  clamp,
  cos,
  floor,
  hypot,
  max,
  min,
  PI,
  sin,
  smooth,
  sqrt,
  TAU,
} from "./core.js"
import { count } from "./instruments.js"
import { arc, beside, box, DARK, LIGHT, lines, plate, polar, scatter, through } from "./press.js"

const [PAPER, PALE, TINT, SECOND, DEEP, , CHALK, SPOT] = [0, 1, 2, 3, 4, 5, 6, 7]
/* weights along a row of roles: t from 0 (the first) to 1 (the last) */
const blend = (w, roles, t, much = 1) => {
  const at = clamp(t, 0, 0.9999) * (roles.length - 1),
    i = floor(at)
  w[roles[i]] += (1 - at + i) * much
  w[roles[i + 1]] += (at - i) * much
}

/* A chambered shell. It keeps every room it ever lived in: a context window. n rooms. */
export const shell = plate((k) => {
  const { W, H, S, wide, hair } = k,
    n = count(k, 14, 5, 24)
  k.panels([
    { to: 0.44, ground: "tint" },
    { to: 1, ground: "deep" },
  ])
  const u = W * (wide ? 0.5 : 0.52),
    v = H * (wide ? 0.5 : 0.48),
    most = wide ? H * 0.6 : W * 0.56,
    grow = Math.log(3.05) / TAU,
    end = TAU * 3.1,
    turn = 0.62,
    R = (t) => most * Math.exp(grow * (t - end)),
    at = (t, d = 1) => polar(u, v, R(t) * d, t + turn),
    /* rooms fill the last whorl and a half, up to the mouth where it lives now */
    mouth = end - 1.9,
    first = mouth - TAU * 1.62,
    step = (mouth - first) / n,
    coil = (a, b, d = 1) =>
      Array.from({ length: Math.ceil((b - a) * 26) + 1 }, (_, i) =>
        at(a + ((b - a) * i) / Math.ceil((b - a) * 26), d),
      )
  k.wash([...coil(end - TAU, end), ...coil(end - TAU * 2, end - TAU).reverse()], "chalk", 0.13)
  k.wash(coil(end - TAU * 1.4, end - 0.4), "pale", 0.4, { from: 0, to: W * 0.44 })
  /* a wall between two rooms: hollow toward the mouth */
  const wall = (t, bow = 1) => {
    const a = at(t),
      b = at(t - TAU + 0.34),
      m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      d = hypot(b[0] - a[0], b[1] - a[1]),
      side = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d],
      p = (s) => [
        m[0] + (b[0] - a[0]) * s + side[0] * d * 0.3 * bow * (1 - (s * 2) ** 2),
        m[1] + (b[1] - a[1]) * s + side[1] * d * 0.3 * bow * (1 - (s * 2) ** 2),
      ]
    return Array.from({ length: 17 }, (_, i) => p(i / 16 - 0.5))
  }
  const thread = []
  for (let i = 0; i <= n; i++) {
    const t = first + step * i,
      wide0 = R(t) - R(t - TAU),
      near = wall(t),
      cuts = Math.round(clamp((step * R(t) * 0.8) / (S * 0.0085), 3, 26))
    if (i)
      for (let j = 1; j < cuts; j++) {
        /* shade gathers behind each wall */
        const part = j / cuts,
          next = wall(t - step * part * part * 0.93),
          keep = 1 - part * 0.72,
          from = floor(next.length * (1 - keep) * 0.62)
        k.line(next.slice(from), hair * (1.15 - part * 0.6), { wander: 0.2, taper: 0.15 })
      }
    k.line(near, hair * (1.1 + (1.3 * wide0) / most), { taper: 1, wander: 0.4 })
    thread.push(near[8])
  }
  /* the thread that still runs through all of them */
  k.line(through(thread), hair * 1.7, { spot: true, wander: 0.4 })
  for (const p of thread) k.dot(p[0], p[1], S * 0.0062, { spot: true })
  k.line(coil(0.5, end - TAU), hair * 1.5, { taper: 1, wander: 0.4 })
  k.line(coil(end - TAU, end), S * 0.0068, { taper: 1, wander: 0.4, swell: 0.5 })
  k.line(coil(end - TAU, end - 0.02, 0.968), hair, { taper: 1, wander: 0.3 })
  /* growth lines on the outside of the living room */
  for (let j = 0; j < 46; j++) {
    const t = mouth + 0.1 + ((end - mouth - 0.12) * j) / 46,
      inner = R(t - TAU) / R(t) + 0.03,
      long = 0.28 + 0.5 * abs(sin(j * 1.7))
    k.line(
      Array.from({ length: 6 }, (_, i) =>
        at(t - (i / 5) ** 2 * 0.12, 0.96 - (0.96 - inner) * long * (i / 5)),
      ),
      hair * 0.85,
      { taper: 0.1, wander: 0.4 },
    )
  }
  const lip = at(end)
  k.line(through([lip, at(end + 0.05, 0.8), at(end - 0.02, 0.6), at(end - 0.16, 0.42)]), hair * 1.8)
  k.dashes(
    [
      [0, v],
      [W, v],
    ],
    hair * 0.7,
    S * 0.02,
    S * 0.01,
    { wander: 0.2 },
  )
  k.dashes(
    [
      [u, 0],
      [u, H],
    ],
    hair * 0.7,
    S * 0.02,
    S * 0.01,
    { wander: 0.2 },
  )
  if (!wide) {
    k.measure([u - most * 0.88, H * 0.92], [u + most * 0.88, H * 0.92], {
      ticks: [0.36],
      note: 0.4,
    })
    k.note(W * 0.07, H * 0.065, W * 0.28, { lines: 3 })
    k.letter("pl. IV", W * 0.86, H * 0.08, S * 0.036)
  }
})

/* A leaf laid on light-sensitive paper. One stem feeds every cell: one key, every model. n pairs of veins. */
export const leaf = plate((k) => {
  const { W, H, S, wide } = k,
    n = count(k, 8, 4, 14)
  k.panels([
    { to: wide ? 0.55 : 0.6, ground: "deep" },
    { to: 1, ground: "tint" },
  ])
  const cut = W * (wide ? 0.55 : 0.6),
    /* along the midrib (0 stem to 1 tip) and across it */
    foot = wide ? [W * 0.02, H * 1.16] : [W * 0.2, H * 1.12],
    tip = wide ? [W * 0.93, H * 0.2] : [W * 0.72, H * 0.12],
    long = hypot(tip[0] - foot[0], tip[1] - foot[1]),
    c = (tip[0] - foot[0]) / long,
    s = (tip[1] - foot[1]) / long,
    fat = long * (wide ? 0.27 : 0.34),
    half = (t) => (t <= 0 || t >= 1 ? 0 : fat * sin(PI * t ** 0.86) ** 0.8 * (1 - 0.24 * t)),
    sway = (t) => sin(t * PI * 1.15) * long * 0.045,
    map = (t, d) => [
      foot[0] + c * t * long - s * (d + sway(t)),
      foot[1] + s * t * long + c * (d + sway(t)),
    ],
    back = (x, y) => {
      const a = x - foot[0],
        b = y - foot[1],
        t = (a * c + b * s) / long
      return [t, -a * s + b * c - sway(t)]
    },
    coarse = scatter(k.seed + 3, S * 0.05),
    small = scatter(k.seed + 4, S * 0.018),
    warp = k.cloth(S * 0.03, 9),
    warp2 = k.cloth(S * 0.03, 10),
    mottle = k.cloth(S * 0.05, 11),
    fibre = k.cloth(2.6, 12)
  /* the print: blue where light fell, uneven where the brush was */
  k.paint([0, 0, cut, H], (x, y, w) => {
    const [t, d] = back(x, y),
      m = mottle(x, y) * 0.5 + fibre(x * 0.5, y * 2) * 0.3 + fibre(x, y) * 0.35,
      e = half(t) - abs(d),
      on = smooth(-S * 0.004, S * 0.006, e)
    w[DEEP] = 1
    w[TINT] = clamp(0.1 + m * 0.13) + on * (0.13 + max(0, m) * 0.12)
    w[DARK] = clamp(-m * 0.22)
  })
  const edges = []
  for (const side of [-1, 1])
    edges.push(
      Array.from({ length: 90 }, (_, i) =>
        map(
          0.005 + (0.99 * i) / 89,
          side * half(0.005 + (0.99 * i) / 89) * (1 + 0.012 * sin(i * 1.9)),
        ),
      ),
    )
  k.wash([...edges[0], ...[...edges[1]].reverse()], "second", 0.6, { from: cut, to: W })
  const veins = []
  for (let i = 0; i < n; i++)
    for (const side of [-1, 1]) {
      const t0 = 0.1 + (0.8 * (i + (side > 0 ? 0.32 : 0))) / n,
        p = []
      for (let j = 0; j <= 14; j++) {
        const q = j / 14,
          t = t0 + q ** 1.25 * 0.2 * (1 - t0 * 0.45)
        p.push(map(t, side * min(half(t) * 0.985, q ** 0.92 * half(t0 + 0.13) * 1.12)))
      }
      veins.push(p)
      k.line(through(p), S * 0.0092 * (1 - i / (n * 2.2)), { taper: 0.28, wander: 1.2, swell: 0.6 })
      /* and what branches off it before the edge */
      for (let j = 3; j < 10; j += 3) {
        const [a, b] = p[j],
          [e, f] = p[j + 1],
          turn = atan2(f - b, e - a) - side * (0.62 + 0.2 * k.r()),
          l = S * (0.05 + 0.05 * k.r())
        k.line(
          through([[a, b], polar(a, b, l * 0.5, turn), polar(a, b, l, turn + side * 0.32)]),
          S * 0.0038,
          { taper: 0.25, wander: 1.4 },
        )
      }
    }
  k.line(
    Array.from({ length: 40 }, (_, i) => map(-0.05 + (1.035 * i) / 39, 0)),
    S * 0.0165,
    { taper: 0.16, wander: 0.5, swell: 0.4 },
  )
  for (const e of edges) k.line(e, S * 0.0048, { wander: 1, taper: 0.5 })
  /* the net of the smallest veins, by pixel: walls between scattered points */
  k.engrave([0, 0, W, H], (x, y) => {
    const [t, d] = back(x, y)
    if (abs(d) > half(t) - 1) return 0
    const a = x + warp(x, y) * S * 0.009,
      b = y + warp2(x, y) * S * 0.009,
      [p, q] = coarse(a, b),
      [e, f] = small(a, b),
      line = (gap, cell, wide0) => clamp((wide0 - (gap * cell) / 2) / 1.1 + 0.5)
    return max(0.9 * line(q - p, S * 0.05, S * 0.00115), 0.5 * line(f - e, S * 0.018, S * 0.0007))
  })
  k.dot(...map(0.965, 0), S * 0.0085, { spot: true })
})

/* A river that finds the sea by many mouths: one stream of requests, many places to go. n mouths. */
export const delta = plate((k) => {
  const { W, H, S, wide, hair, r } = k,
    n = count(k, 5, 2, 9)
  k.panels([
    { to: 0.62, ground: "pale" },
    { to: 1, ground: "tint" },
  ])
  const coast = (x) =>
      H * (wide ? 0.8 : 0.77) + sin((x / W) * PI) * S * 0.05 + k.n(x / (S * 0.16), 3) * S * 0.035,
    source = [W * (wide ? 0.46 : 0.42), -S * 0.03],
    fork = [W * (wide ? 0.48 : 0.5), H * (wide ? 0.24 : 0.36)],
    mouths = Array.from({ length: n }, (_, i) => {
      const x = W * (0.03 + (0.94 * (i + 0.5)) / n) + (r() - 0.5) * S * 0.03
      return [x, coast(x) + S * 0.03]
    }),
    /* rivers split in two and in two again: a tree over the mouths */
    streams = [],
    grow = (at, from, to, width) => {
      if (to - from === 1) {
        streams.push([at, mouths[from], width])
        return
      }
      const mid = Math.ceil((from + to) / 2),
        /* the last split leaves both halves their own way to go */
        parts = [
          [from, mid],
          [mid, to],
        ]
      for (const [a, b] of parts) {
        if (b - a === 1) {
          streams.push([at, mouths[a], width * 0.7])
          continue
        }
        const x = (mouths[a][0] + mouths[b - 1][0]) / 2,
          next = [at[0] + (x - at[0]) * 0.62, at[1] + (coast(x) - at[1]) * (0.3 + r() * 0.12)]
        streams.push([at, next, width * 0.82])
        grow(next, a, b, width * 0.76)
      }
    },
    wind = ([a, b], [c, d], amount) => {
      const p = []
      for (let i = 0; i <= 9; i++) {
        const t = i / 9,
          bow = sin(t * PI) * amount
        p.push([
          a +
            (c - a) * (t * 0.5 + 0.5 * t * t * (3 - 2 * t)) +
            bow * k.n(t * 2.2, a / 50 + c / 70) * hypot(c - a, d - b) * 0.42,
          b + (d - b) * t,
        ])
      }
      return through(p)
    }
  streams.push([source, fork, S * 0.062])
  grow(fork, 0, n, S * 0.046)
  const chosen = floor(r() * n),
    ribbons = streams.map(([a, b, w]) => {
      const p = wind(a, b, w > S * 0.06 ? 1.1 : 0.62),
        last = mouths.includes(b)
      return {
        p,
        w,
        last,
        own: last && mouths.indexOf(b) === chosen,
        L: beside(p, (t) => (w / 2) * (last ? 1 - 0.35 * t + max(0, t - 0.86) * 5 : 1)),
        R: beside(p, (t) => (-w / 2) * (last ? 1 - 0.35 * t + max(0, t - 0.86) * 5 : 1)),
      }
    }),
    shore = Array.from({ length: 121 }, (_, i) => [(W * i) / 120, coast((W * i) / 120)]),
    sea = [...shore, [W, H], [0, H]]
  /* land: contour lines and dry ground */
  k.engrave(
    [0, 0, W, H],
    (x, y) => {
      if (y > coast(x) - S * 0.012) return 0
      const h = k.fbm(x / (S * 0.42) + 9, y / (S * 0.36), 3) * 7 + (1 - y / H) * 6
      const e = 1.5,
        g = hypot(
          (k.fbm((x + e) / (S * 0.42) + 9, y / (S * 0.36), 3) * 7 - h + (1 - y / H) * 6) / e,
          0.03,
        )
      return clamp(hair * 0.45 - abs(h - Math.round(h)) / g + 0.5) * 0.9
    },
    { faint: true },
  )
  /* a round pool where streams part, so no corner of land shows between them */
  const pools = ribbons.map(({ p, w }) => arc(p[0][0], p[0][1], w * 0.5))
  for (const { L, R } of ribbons) k.clear([...L, ...[...R].reverse()])
  k.clear(sea)
  for (const o of [
    { from: 0, to: W * 0.62 },
    { from: W * 0.62, to: W },
  ]) {
    k.wash(sea, "second", 1, o)
    for (const { L, R } of ribbons) k.wash([...L, ...[...R].reverse()], "second", 1, o)
    for (const q of pools) k.wash(q, "second", 1, o)
  }
  for (const { L, R } of ribbons) {
    k.line(L, hair * 1.5, { taper: 1, wander: 0.5 })
    k.line(R, hair * 1.05, { taper: 1, wander: 0.5 })
  }
  /* where one stream leaves another, no bank crosses the water */
  for (const { L, R, w } of ribbons)
    k.clear([
      ...beside(L, 0).map((q, i) => mid(q, R[i], (hair * 1.7) / w)),
      ...beside(R, 0)
        .map((q, i) => mid(q, L[i], (hair * 1.7) / w))
        .reverse(),
    ])
  for (const { p, w } of ribbons) k.clear(arc(p[0][0], p[0][1], w * 0.5 - hair * 1.4))
  k.clear([...shore.map(([x, y]) => [x, y + S * 0.012]), [W, H], [0, H]])
  /* the shore, and the sea engraved in lines that follow it and thin out */
  for (let j = 0; j < 13; j++) {
    const drop = S * (0.012 + 0.0085 * j + 0.0014 * j * j),
      part = shore.map(([x, y], i) => [x, y + drop + k.n(i / 9, j * 0.6) * S * 0.004 * j ** 0.5])
    k.line(part, hair * max(0.5, 1.15 - j * 0.055), { taper: 1, wander: 0.4 })
  }
  let from = 0
  const gates = [
    ...mouths.map(([x], i) => [
      x,
      ribbons.find((q) => q.last && q.p.at(-1)[0] === mouths[i][0])?.w ?? S * 0.03,
    ]),
  ]
  for (const [x, w] of [...gates, [W * 1.2, 0]]) {
    const a = shore.filter((q) => q[0] >= from && q[0] <= x - w * 0.72)
    if (a.length > 2) k.line(a, hair * 2, { taper: 0.7, wander: 0.3 })
    from = x + w * 0.72
  }
  /* the current that takes this request */
  const way = [ribbons.find((q) => q.w > S * 0.06)]
  let here = ribbons.find((q) => q.own)
  const back = []
  while (here) {
    back.unshift(here)
    const [a, b] = here.p[0]
    here = ribbons.find((q) => q !== here && hypot(q.p.at(-1)[0] - a, q.p.at(-1)[1] - b) < 1)
    if (back.length > 9) break
  }
  const run = (back.length ? back : way).flatMap((q) => q.p)
  k.dashes(run, hair * 2.2, S * 0.022, S * 0.012, { spot: true, wander: 0.3 })
  mouths.forEach(([x, y], i) => {
    if (i === chosen) k.dot(x, y + S * 0.035, S * 0.015, { spot: true })
    else {
      k.clear(arc(x, y + S * 0.035, S * 0.012))
      k.ring(x, y + S * 0.035, S * 0.0105, hair * 1.4)
    }
  })
  k.letter("N", W * 0.88, H * (wide ? 0.13 : 0.075), S * 0.042)
  k.line(
    [
      [W * 0.88, H * (wide ? 0.17 : 0.09)],
      [W * 0.88, H * (wide ? 0.36 : 0.165)],
    ],
    hair * 1.4,
  )
  k.fill([
    [W * 0.88, H * (wide ? 0.16 : 0.084)],
    [W * 0.88 - S * 0.01, H * (wide ? 0.22 : 0.115)],
    [W * 0.88, H * (wide ? 0.2 : 0.107)],
  ])
  k.note(W * 0.06, H * 0.07, W * (wide ? 0.16 : 0.22), { lines: 2 })
})
const mid = ([a, b], [c, d], t) => [a + (c - a) * t, b + (d - b) * t]

/* Hills by their contour lines, and the way over them that costs least. It is worked out, not drawn. n summits. */
export const contour = plate((k) => {
  const { W, H, S, wide, hair, r } = k,
    n = count(k, 3, 1, 8)
  k.panels([
    { to: 0.56, ground: "second" },
    { to: 1, ground: "pale", on: "graph" },
  ])
  const tops = Array.from({ length: n }, (_, i) => {
      const t = (i + 0.5) / n,
        a = [W * (0.2 + 0.62 * ((i * 0.618 + 0.35) % 1)), H * (0.14 + 0.72 * t)]
      return [
        ...(wide ? [W * (0.1 + 0.8 * t), H * (0.22 + 0.56 * ((i * 0.618 + 0.35) % 1))] : a),
        0.75 + r() * 0.5,
        S * (n > 4 ? 0.17 : 0.24),
      ]
    }),
    height = (x, y) => {
      let h = k.fbm(x / (S * 0.5) + 4, y / (S * 0.5) + 2, 3) * 0.42 + 0.2
      for (const [u, v, up, w] of tops) h += up * Math.exp(-((x - u) ** 2 + (y - v) ** 2) / (w * w))
      return h
    },
    /* on a grid once, then read smoothly */
    cell = 5,
    w = Math.ceil(W / cell) + 2,
    h = Math.ceil(H / cell) + 2,
    g = Float32Array.from({ length: w * h }, (_, i) => height((i % w) * cell, floor(i / w) * cell)),
    at = (x, y) => {
      const a = clamp(x / cell, 0, w - 1.01),
        b = clamp(y / cell, 0, h - 1.01),
        i = floor(a),
        j = floor(b),
        o = j * w + i
      return (
        (g[o] * (1 - a + i) + g[o + 1] * (a - i)) * (1 - b + j) +
        (g[o + w] * (1 - a + i) + g[o + w + 1] * (a - i)) * (b - j)
      )
    },
    every = 0.066
  k.engrave([0, 0, W, H], (x, y) => {
    const q = at(x, y),
      slope = hypot(at(x + 3, y) - at(x - 3, y), at(x, y + 3) - at(x, y - 3)) / 6,
      level = Math.round(q / every),
      away = abs(q - level * every) / max(slope, 0.00012),
      line = clamp(hair * (level % 5 ? 0.5 : 1.15) - away + 0.5),
      /* steep ground away from the light is hatched */
      lit = (at(x + 3, y + 3) - at(x - 3, y - 3)) / 8,
      gap = S * 0.0078,
      shade =
        lit < 0
          ? lines((x + y) / gap / Math.SQRT2, clamp(-lit * S * 0.085 - 0.13, 0, 0.24), gap)
          : 0
    return max(line, shade)
  })
  /* the cheapest way from corner to corner: Dijkstra over the same ground */
  const step = 4,
    P = Math.ceil(w / step),
    Q = Math.ceil(h / step),
    cost = new Float64Array(P * Q).fill(Infinity),
    from = new Int32Array(P * Q).fill(-1),
    open = [],
    id = (x, y) =>
      clamp(floor(y / cell / step), 0, Q - 1) * P + clamp(floor(x / cell / step), 0, P - 1),
    start = id(...(wide ? [W * 0.05, H * 0.86] : [W * 0.12, H * 0.94])),
    goal = id(...(wide ? [W * 0.95, H * 0.13] : [W * 0.88, H * 0.07])),
    alt = (i) => g[floor(i / P) * step * w + (i % P) * step]
  cost[start] = 0
  open.push(start)
  while (open.length) {
    let b = 0
    for (let i = 1; i < open.length; i++) if (cost[open[i]] < cost[open[b]]) b = i
    const c = open.splice(b, 1)[0]
    if (c === goal) break
    const x = c % P,
      y = floor(c / P)
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
      [2, 1],
      [1, 2],
      [-2, 1],
      [-1, 2],
      [2, -1],
      [1, -2],
      [-2, -1],
      [-1, -2],
    ]) {
      const a = x + dx,
        d = y + dy
      if (a < 1 || d < 1 || a >= P - 1 || d >= Q - 1) continue
      const e = d * P + a,
        far = hypot(dx, dy),
        next = cost[c] + far * (0.32 + alt(e) ** 2 * 1.6) + abs(alt(e) - alt(c)) * 9
      if (next >= cost[e]) continue
      if (cost[e] === Infinity) open.push(e)
      cost[e] = next
      from[e] = c
    }
  }
  const way = []
  for (let c = goal; c >= 0; c = from[c])
    way.push([(c % P) * step * cell, floor(c / P) * step * cell])
  const smoothed = through(way.filter((_, i) => i % 3 === 0 || i === way.length - 1))
  k.dashes(smoothed, S * 0.0072, S * 0.024, S * 0.013, { spot: true, wander: 0.4 })
  k.dot(...way[0], S * 0.0165, { spot: true })
  k.dot(...way.at(-1), S * 0.0165, { spot: true })
  for (const [u, v] of tops) {
    const t = S * 0.017
    k.clear(arc(u, v, t * 1.5))
    k.line(
      [
        [u, v - t],
        [u + t * 0.9, v + t * 0.6],
        [u - t * 0.9, v + t * 0.6],
        [u, v - t],
      ],
      hair * 1.4,
      { taper: 1, wander: 0.2 },
    )
    k.dot(u, v, S * 0.0036)
    const s = String(Math.round(at(u, v) * 100) * 10),
      side = u > W * 0.7 ? -1 : 1
    k.clear(
      box(u + side * S * 0.026 - (side < 0 ? S * 0.085 : 0), v - S * 0.02, S * 0.085, S * 0.034),
    )
    k.letter(s, u + side * S * 0.03, v + S * 0.01, S * 0.033, {
      align: side > 0 ? "left" : "right",
    })
  }
})

/* A knot is one cord, whatever it looks like: many providers, one line. n crossings, always odd. */
export const knot = plate((k) => {
  const { W, H, S, wide, hair, r } = k,
    n = count(k, 5, 3, 9) | 1
  k.panels([
    { to: 0.5, ground: "tint" },
    { to: 1, ground: "second" },
  ])
  const u = W * 0.5,
    v = H * (wide ? 0.5 : 0.47),
    a = (wide ? H * 0.36 : W * 0.37) * 1.02,
    b = a * (n > 5 ? 0.3 : 0.36),
    spin = -PI / 2 + PI / n,
    size = 900,
    p = Array.from({ length: size }, (_, i) => {
      const t = (i / size) * 2 * TAU,
        d = a + b * cos((n * t) / 2)
      return [u + cos(t + spin) * d, v + sin(t + spin) * d, sin((n * t) / 2)]
    }),
    width = S * (n > 7 ? 0.062 : 0.082),
    parts = []
  /* short lengths, the lowest first; each hides what it crosses */
  const each = Math.round(size / (n * 4))
  for (let i = 0; i < size; i += each)
    parts.push(Array.from({ length: each + 3 }, (_, j) => p[(i + j) % size]))
  const z = (q) => q[floor(q.length / 2)][2]
  /* the shadow it throws on the paper, down and to the right */
  for (const q of parts)
    for (let j = 1; j < 6; j++)
      k.line(
        q.map(([x, y]) => [
          x + (width * 0.5 + j * S * 0.0075) * 0.72,
          y + (width * 0.5 + j * S * 0.0075) * 0.72,
        ]),
        hair * (1.3 - j * 0.16),
        { faint: j > 3, wander: 0, taper: 1 },
      )
  for (const q of parts.sort((c, d) => z(c) - z(d)))
    k.cord(
      q.map(([x, y]) => [x, y]),
      width,
      { gap: width * 0.27 },
    )
  const mark = r() * TAU
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) * TAU) / n + spin + (PI / n) * ((n + 1) % 2),
      [x, y] = polar(u, v, a + b + width * 1.25, t + PI / n)
    if (y > H * 0.03 && y < H * 0.97 && x > W * 0.05 && x < W * 0.95)
      k.letter(String(i + 1), x, y + S * 0.011, S * 0.034)
  }
  /* one place on it is marked: follow the cord from there and you come back */
  const m = p[floor((mark / TAU) * size)]
  k.dot(m[0], m[1], S * 0.013, { spot: true })
  if (!wide) {
    k.note(W * 0.08, H * 0.91, W * 0.3, { lines: 2 })
    k.letter("fig. 9", W * 0.85, H * 0.93, S * 0.036)
  }
})

/* An exchange board. Any line can be put through to any other; one operator does it. n cords. */
export const switchboard = plate((k) => {
  const { W, H, S, wide, hair, r } = k,
    n = count(k, 4, 1, 7)
  k.panels([
    { to: wide ? 0.5 : 0.4, ground: "deep" },
    { to: 1, ground: "tint" },
  ])
  const cols = wide ? 12 : 6,
    rows = wide ? 5 : 9,
    gx = W / cols,
    gy = H / rows,
    at = (i, j) => [gx * (i + 0.5), gy * (j + 0.5)],
    R = min(gx, gy) * 0.27
  for (let j = 0; j < rows; j++) {
    k.line(
      [
        [0, gy * j + gy * 0.99],
        [W, gy * j + gy * 0.99],
      ],
      hair * 0.7,
      { taper: 1 },
    )
    for (let i = 0; i < cols; i++) {
      const [x, y] = at(i, j)
      k.ring(x, y, R, hair * 1.3, { wander: 0.4 })
      k.ring(x, y, R * 0.76, hair * 0.8, { wander: 0.3 })
      k.hatch(arc(x, y, R * 0.5), PI / 4, S * 0.0046, hair)
      k.ring(x, y, R * 0.5, hair * 1.2, { wander: 0.3 })
      k.line(
        [
          [x - R * 0.5, y - R * 1.42],
          [x + R * 0.5, y - R * 1.42],
        ],
        hair * 0.9,
      )
    }
  }
  const taken = new Set(),
    pick = (lo, hi, salt) => {
      for (let t = 0; t < 60; t++) {
        const i = lo + floor(r() * (hi - lo)),
          j = floor((((salt + 0.5) / n + r() * 0.22 + t * 0.13) % 1) * rows),
          key = `${i},${j}`
        if (taken.has(key)) continue
        taken.add(key)
        return at(i, j)
      }
      return at(lo, 0)
    },
    half = Math.round(cols * (wide ? 0.5 : 0.4)),
    order = Array.from({ length: n }, (_, i) => (i * (n > 3 ? 2 : 1) + 1) % n),
    ends = order.map((o, i) => [
      pick(0, half, i),
      pick(half + (cols - half > 2 ? 1 : 0), cols, n % 2 || n < 4 ? o : (i + n / 2 + 0.3) % n),
    ])
  ends.forEach(([a, b], i) => {
    const sag = S * (0.1 + 0.09 * r()) + abs(a[1] - b[1]) * 0.12,
      low = min(max(a[1], b[1]) + sag, max(H - S * 0.03, b[1] + S * 0.02)),
      p = through([
        a,
        [a[0] + (b[0] - a[0]) * 0.1, a[1] + (low - a[1]) * 0.72],
        [a[0] + (b[0] - a[0]) * 0.42, low],
        [a[0] + (b[0] - a[0]) * 0.82, b[1] + (low - b[1]) * 0.78],
        b,
      ])
    /* the shadow of the cord on the board */
    k.line(beside(p, -S * 0.02), S * 0.007, { wander: 0.6, faint: true })
    if (i === 0) {
      k.clear([...beside(p, S * 0.017), ...beside(p, -S * 0.017).reverse()])
      k.line(p, S * 0.025, { spot: true, taper: 1, wander: 0.2, swell: 0.12 })
      k.line(beside(p, S * 0.0135), hair * 1.2, { taper: 1, wander: 0.2 })
      k.line(beside(p, -S * 0.0135), hair * 1.2, { taper: 1, wander: 0.2 })
      let run = 0
      p.forEach((q, j) => {
        if (!j) return
        run += hypot(q[0] - p[j - 1][0], q[1] - p[j - 1][1])
        if (run < S * 0.017) return
        run = 0
        const t = atan2(q[1] - p[j - 1][1], q[0] - p[j - 1][0]) + 1
        k.line([polar(...q, S * 0.012, t), polar(...q, -S * 0.012, t)], hair, { wander: 0 })
      })
    } else k.cord(p, S * 0.027, { gap: S * 0.0125, shade: 0 })
    for (const [x, y] of [a, b]) {
      k.clear(arc(x, y, R * 0.98))
      k.ring(x, y, R * 0.95, hair * 2.2)
      k.hatch(arc(x, y, R * 0.93), PI / 5, S * 0.0052, hair * 1.1)
      k.clear(arc(x, y, R * 0.46))
      k.ring(x, y, R * 0.46, hair * 1.5)
      k.dot(x, y, R * 0.18, i === 0 ? { spot: true } : undefined)
    }
  })
})

/* A station throat from above: when the straight track is closed the points send the train round. n tracks. */
export const junction = plate((k) => {
  const { W, H, S, wide, hair, r } = k,
    n = count(k, 4, 2, 7)
  k.panels([
    { to: 0.64, ground: "pale", on: "graph" },
    { to: 1, ground: "second" },
  ])
  /* s along the tracks (0 to 1), d across them (0 to 1) */
  const put = wide ? (s, d) => [s * W, d * H] : (s, d) => [d * W, (1 - s) * H],
    long = wide ? W : H,
    side = wide ? H : W,
    gauge = S * 0.0125,
    lane = (i) => 0.5 + ((i - (n - 1) / 2) * 0.76) / max(1.6, n - 1 + (n < 4 ? 0.6 : 0)),
    curve = (s0, d0, s1, d1) =>
      Array.from({ length: 25 }, (_, i) => {
        const t = i / 24
        return put(s0 + (s1 - s0) * t, d0 + (d1 - d0) * (t * t * (3 - 2 * t)))
      }),
    sleepers = (p, gap = S * 0.0155) => {
      let run = 0
      for (let i = 1; i < p.length; i++) {
        const len = hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]),
          c = (p[i][0] - p[i - 1][0]) / len,
          s = (p[i][1] - p[i - 1][1]) / len
        for (let t = gap - (run % gap); t < len; t += gap) {
          const [x, y] = [p[i - 1][0] + c * t, p[i - 1][1] + s * t]
          k.line(
            [
              [x - s * gauge * 1.05, y + c * gauge * 1.05],
              [x + s * gauge * 1.05, y - c * gauge * 1.05],
            ],
            hair * 1.2,
            { wander: 0, taper: 0.8 },
          )
        }
        run += len
      }
    },
    rails = (p, o) => {
      for (const d of [-gauge * 0.55, gauge * 0.55])
        k.line(beside(p, d), hair * 1.45, { taper: 1, wander: 0.15, ...o })
    }
  const main = floor((n - 1) / 2),
    other = main + 1,
    lead = (i) => 0.2 + abs(i - main) * 0.062,
    tracks = []
  for (let i = 0; i < n; i++) {
    const s0 = lead(i),
      s1 = s0 + 0.12 + abs(i - main) * 0.055,
      p =
        i === main
          ? [put(-0.02, lane(main)), put(1.02, lane(main))]
          : [...curve(s0, lane(main), s1, lane(i)), put(1.02, lane(i))]
    tracks.push({ p, s0, s1 })
  }
  /* platforms between some of the lanes */
  for (let i = 0; i < n - 1; i++) {
    if (i === main) continue
    const d0 = lane(i) + (gauge * 2.1) / side,
      d1 = lane(i + 1) - (gauge * 2.1) / side,
      a = max(tracks[i].s1, tracks[i + 1].s1) + 0.09
    if (d1 - d0 < 0.02 || a > 0.86) continue
    const o = [put(a, d0), put(0.93, d0), put(0.93, d1), put(a, d1)]
    k.hatch(o, PI / 4, S * 0.0088, hair * 0.75)
    k.line([...o, o[0], o[1]], hair * 1.3, { taper: 1 })
  }
  for (const { p } of tracks) sleepers(p)
  for (const { p } of tracks) rails(p)
  /* the closed track: a buffer and a cross */
  const shut = 0.6,
    stop = put(shut, lane(main)),
    w = gauge * 1.9
  k.clear([
    put(shut - 0.012, lane(main) - (w * 1.3) / side),
    put(shut + 0.05, lane(main) - (w * 1.3) / side),
    put(shut + 0.05, lane(main) + (w * 1.3) / side),
    put(shut - 0.012, lane(main) + (w * 1.3) / side),
  ])
  k.line(
    [
      [-w, -w],
      [w, w],
    ].map(([a, b]) => [stop[0] + a, stop[1] + b]),
    S * 0.0085,
    { taper: 0.8 },
  )
  k.line(
    [
      [-w, w],
      [w, -w],
    ].map(([a, b]) => [stop[0] + a, stop[1] + b]),
    S * 0.0085,
    { taper: 0.8 },
  )
  /* and the way round it */
  const go = [
    put(-0.02, lane(main)),
    put(tracks[other]?.s0 ?? 0.2, lane(main)),
    ...(tracks[other] ?? tracks[0]).p,
  ]
  k.line(go, S * 0.0105, { spot: true, taper: 1, wander: 0.2, swell: 0.2 })
  const [hx, hy] = put(0.95, lane(other)),
    t = S * 0.026
  k.fill(
    wide
      ? [
          [hx + t, hy],
          [hx - t * 0.4, hy - t * 0.72],
          [hx - t * 0.4, hy + t * 0.72],
        ]
      : [
          [hx, hy - t],
          [hx - t * 0.72, hy + t * 0.4],
          [hx + t * 0.72, hy + t * 0.4],
        ],
    { spot: true },
  )
  /* signals, and what the surveyor wrote */
  for (let i = 0; i < n; i++) {
    const [x, y] = put(tracks[i].s1 + 0.055, lane(i) + ((gauge * 2.6) / side) * (i > main ? 1 : -1))
    k.ring(x, y, S * 0.0095, hair * 1.3)
    if (i === main) k.dot(x, y, S * 0.0066)
    const [a, b] = put(0.978, lane(i) - (gauge * 3) / side)
    if (n < 6) k.letter(String(i + 1), a, b + S * 0.012, S * 0.033)
  }
  k.dashes(curve(0.02, lane(0) - 0.06, 0.4, lane(0) - 0.09), hair * 0.9, S * 0.016, S * 0.009)
  k.note(...(wide ? [W * 0.05, H * 0.14] : [W * 0.07, H * 0.9]), S * 0.2, { lines: 3 })
  k.measure(
    ...(wide
      ? [
          [W * 0.05, H * 0.93],
          [W * 0.27, H * 0.93],
        ]
      : [
          [W * 0.68, H * 0.955],
          [W * 0.93, H * 0.955],
        ]),
    { ticks: [0.5], note: 0 },
  )
  if (long && r)
    k.letter("fig. 7", ...(wide ? [W * 0.12, H * 0.84] : [W * 0.83, H * 0.915]), S * 0.036)
})

/* Weather that changes by itself, and flat blocks that do not: what a model does, and what the gateway holds still.
   n blocks. */
export const sky = plate((k) => {
  const { W, H, S, wide, r } = k,
    n = count(k, 6, 2, 10)
  k.panels([
    { to: wide ? 0.44 : 0.5, ground: "tint" },
    { to: 1, ground: "tint" },
  ])
  const cut = W * (wide ? 0.44 : 0.5),
    bristle = k.cloth(3.4, 21),
    bristle2 = k.cloth(9, 22),
    low = H * (wide ? 0.8 : 0.78),
    /* a bank of cloud is a heap of balls, the far ones first. Each is [x, y, radius] */
    heap = (from, to, base, size, much) => {
      const list = []
      for (let i = 0; i < much; i++) {
        const t = r(),
          pile = sin(PI * t) ** 0.7,
          up = r() ** 1.3
        list.push([
          from + (to - from) * t,
          base - up * pile * size * 2.1,
          size * (0.24 + 0.5 * pile * (1 - up * 0.62) * (0.5 + r() * 0.5)),
        ])
      }
      return list.sort((a, b) => a[1] - b[1])
    },
    banks = [
      ...heap(-S * 0.1, cut * 1.15, low * 0.98, S * 0.27, 64),
      ...heap(cut * 0.8, W + S * 0.1, low * 0.72, S * 0.24, 54),
      ...heap(cut * 1.1, W + S * 0.2, low * 1.02, S * 0.14, 34),
    ],
    warp = k.cloth(S * 0.03, 23),
    warp2 = k.cloth(S * 0.012, 24)
  k.paint([0, 0, W, H], (x, y, w) => {
    const night = x < cut,
      a = x / S,
      b = y / S,
      brush =
        bristle(x + y * 0.6, y * 1.5 - x * 0.3) * 0.06 + bristle2(x * 0.4 + y * 0.3, y * 1.8) * 0.06
    if (y > low + k.n(a * 3, 1) * S * 0.006) {
      /* the sea: long strokes, light where the sky opens */
      const t = (y - low) / (H - low),
        glint =
          k.n(a * 3.4, b * 30 * (1.25 - t * 0.6), 3) * 0.5 + bristle2(x * 0.16, y * 1.7) * 0.16
      blend(
        w,
        night ? [DEEP, DEEP, SECOND, TINT] : [DEEP, SECOND, TINT, PALE],
        0.4 + glint - t * 0.12 + brush * 1.6,
      )
      w[DARK] = night ? 0.18 : 0.03
      return
    }
    const level = y / low
    blend(
      w,
      night ? [DEEP, SECOND, SECOND, TINT] : [SECOND, SECOND, TINT, PALE],
      level * (night ? 0.7 : 0.9) + k.n(a * 1.4, b * 3, 9) * 0.16 + brush * 1.8,
    )
    w[DARK] = night ? 0.26 * (1 - level * 0.6) : 0.02
    const p = x + warp(x, y) * S * 0.02 + warp2(x, y) * S * 0.007,
      q = y + warp(y, x) * S * 0.02 + warp2(y, x) * S * 0.007
    let light = 0,
      body = 0
    for (const [u, v, R] of banks) {
      const c = (p - u) / R,
        d = (q - v) / R,
        e = c * c + d * d
      if (e > 1) continue
      const on = smooth(1, 0.72, e),
        z = sqrt(1 - e),
        /* lit from the upper right, with light coming back from the sea */
        own = clamp(0.46 + c * 0.34 - d * 0.5 + z * 0.12 - (v / low - 0.55) * 0.5)
      light = light * (1 - on) + own * on
      body = body * (1 - on) + on
    }
    if (body < 0.01) return
    for (let i = 0; i < w.length; i++) w[i] *= 1 - body
    /* one hue from shade to light, or a bank of cloud falls into patches */
    blend(
      w,
      night ? [DEEP, TINT, CHALK] : [TINT, PALE, CHALK],
      light * (night ? 0.94 : 1) + brush * 1.5,
      body,
    )
    /* a little of the accent where the light is low, as in an evening sky */
    if (!night) w[SPOT] += body * 0.24 * clamp(0.75 - light) * (0.5 + level)
    w[DARK] += body * (night ? 0.2 * (1 - light) + 0.03 : 0.3 * (1 - light) ** 1.5)
  })
  /* the blocks climb from one corner to the other on a coarse grid, and never cover the light */
  const cols = wide ? 9 : 5,
    rows = wide ? 5 : 8,
    gx = W / cols,
    gy = H / rows,
    roles = [
      "tint",
      "second",
      "paper",
      "second",
      "spot",
      "tint",
      "paper",
      "second",
      "tint",
      "paper",
    ]
  let i = 0
  for (let q = 0; q < n; q++) {
    const t = n === 1 ? 0 : q / (n - 1),
      c = clamp(floor(t * cols + (r() - 0.5) * 1.1), 0, cols - 1),
      d = clamp(floor((1 - t) * rows + (r() - 0.5) * 0.9 - 0.2), 0, rows - 1),
      role = roles[i++ % roles.length],
      /* the accent stays small */
      most = role === "spot" ? 0 : 1,
      a = 1 + floor(r() * (wide ? 2.4 : 1.9)) * most,
      b = 1 + floor(r() * 1.7) * most
    k.wash(
      box(Math.round(c * gx), Math.round(d * gy), Math.round(gx * a), Math.round(gy * b)),
      role,
    )
  }
})

/* Two materials cut to one edge: what goes in and what comes out. The cut stands at `share`, the input's part of the
   price, so a dear answer takes most of the plate. */
export const diptych = plate((k) => {
  const { W, H, S, wide, r } = k,
    share = clamp(k.facts.share ?? 0.5, 0.14, 0.86),
    cut = Math.round(W * share),
    v = H * (wide ? 0.34 : 0.3)
  k.panels([
    { to: share, ground: "deep" },
    { to: 1, ground: "tint" },
  ])
  /* one curve carries over the cut: both materials lie under the same edge */
  const lean = r() < 0.5 ? 1 : -1,
    edge = (x) => v + ((x - W * (lean > 0 ? 0.75 : 0.25)) / W) ** 2 * H * (wide ? 0.42 : 0.3),
    fine = k.cloth(2.2, 31),
    soft = k.cloth(S * 0.05, 32),
    size = S * 0.062
  /* scales of a wing, row over row, each with its own sheen */
  k.paint([0, 0, cut, H], (x, y, w) => {
    const e = edge(x),
      t = y - e
    w[DEEP] = 1
    if (t < 0) {
      w[DARK] = 0.42 + fine(x, y) * 0.06 + soft(x, y) * 0.05
      const rim = Math.exp(t / (S * 0.011))
      w[CHALK] = rim * 0.24
      return
    }
    let best = -1,
      bx = 0,
      by = 0,
      row = 0
    for (let j = floor(t / (size * 0.56)) - 3; j <= t / (size * 0.56); j++) {
      const odd = j & 1,
        cy = j * size * 0.56,
        cx = (floor(x / size - odd * 0.5) + 0.5 + odd * 0.5) * size,
        a = (x - cx) / (size * 0.56),
        b = (t - cy) / (size * 1.22)
      if (b < 0 || b > 1 || abs(a) > 1 - max(0, b - 0.5) ** 2 * 3.1) continue
      best = 1
      bx = a
      by = b
      row = j * 57 + floor(cx)
      break
    }
    const id = abs(sin(row * 12.9898) * 43758.5453) % 1,
      sheen = clamp(
        0.2 + by * 0.6 + k.n(x / (S * 0.33), y / (S * 0.3), 5) * 0.75 + (id - 0.5) * 0.36,
      ),
      rib = abs(((bx * 6.5) % 1) - 0.5) * 2
    w.fill(0)
    if (best < 0) {
      w[DEEP] = 1
      w[DARK] = 0.6
      return
    }
    blend(w, [DEEP, SECOND, SPOT, TINT, PALE], sheen * 0.92 + fine(x, y) * 0.05)
    const edge0 = clamp(1 - (1 - max(0, by - 0.5) ** 2 * 3.1 - abs(bx)) * 6)
    w[DARK] = 0.14 + edge0 * 0.55 + rib * 0.17 + max(0, 0.34 - by) * 1.15
    w[LIGHT] = by > 0.72 && by < 0.93 ? 0.16 * sheen : 0
  })
  /* agate: bands laid down one after the other round a hollow */
  const cu = W * (share < 0.6 ? 0.94 : 1.02),
    cv = H * (wide ? 1.0 : 0.86)
  k.paint([cut, 0, W, H], (x, y, w) => {
    const t = y - edge(x)
    if (t < 0) {
      w[TINT] = 1
      w[LIGHT] = 0.1 + soft(x, y) * 0.06
      w[DARK] = max(0, fine(x, y)) * 0.03
      return
    }
    const a = x / S,
      b = y / S,
      d =
        hypot((x - cu) * 1.05, y - cv) / S +
        k.n(a * 2.6, b * 2.6, 2) * 0.13 +
        k.n(a * 7, b * 7, 4) * 0.032,
      q = d * 19,
      band = floor(q),
      id = abs(sin(band * 78.233 + 3) * 43758.5453) % 1,
      part = q - band
    if (d < 0.13) {
      /* the hollow in the middle, grown full of crystal */
      const g = k.n(a * 34, b * 34, 6)
      blend(w, [DEEP, SECOND, CHALK], 0.38 + g * 0.9)
      return
    }
    blend(w, [PALE, TINT, SECOND, PAPER, DEEP], id * 0.94 + (part - 0.5) * 0.1)
    const fineLine = abs(((q * 3.7) % 1) - 0.5) * 2
    w[DARK] =
      clamp((0.12 - part) * 3.4) * 0.6 + max(0, fineLine - 0.72) * 0.3 + max(0, fine(x, y)) * 0.06
    w[LIGHT] = clamp((part - 0.86) * 4) * 0.4
    const rim = Math.exp(-t / (S * 0.008))
    w[DARK] += rim * 0.7
  })
  k.line(
    Array.from({ length: 60 }, (_, i) => [(W * i) / 59, edge((W * i) / 59)]),
    S * 0.0035,
    { taper: 1, wander: 0.6 },
  )
})

/* Small stones set in one bed: tokens, none of which is the picture. n of them are lit. */
export const tesserae = plate((k) => {
  const { W, H, S, wide } = k,
    n = count(k, 5, 1, 12)
  k.panels([
    { to: wide ? 0.62 : 0.68, ground: "deep" },
    { to: 1, ground: "second" },
  ])
  const cut = W * (wide ? 0.62 : 0.68),
    big = S * 0.108,
    cells = scatter(k.seed + 8, big, 0.94),
    warp = k.cloth(S * 0.045, 41),
    warp2 = k.cloth(S * 0.045, 42),
    fine = k.cloth(1.9, 43),
    pool = k.cloth(S * 0.026, 44),
    /* the lit stones lie on a path through the bed */
    lit = Array.from({ length: n }, (_, i) => {
      const t = (i + 0.5) / n
      return wide
        ? cells(W * t, H * (0.5 + 0.28 * sin(t * 5 + 1)))
        : cells(W * (0.5 + 0.3 * sin(t * 4.4 + 0.6)), H * t)
    }).map((q) => `${q[3].toFixed(1)},${q[4].toFixed(1)}`)
  const bed = (x, y) => cells(x + warp(x, y) * S * 0.006, y + warp2(x, y) * S * 0.006)
  k.paint([0, 0, W, H], (x, y, w) => {
    const q = bed(x, y),
      wall = ((q[1] - q[0]) * big) / 2,
      own = lit.includes(`${q[3].toFixed(1)},${q[4].toFixed(1)}`),
      depth = clamp(wall / (S * 0.03)),
      water = pool(x, y) * 0.16 + fine(x, y) * 0.06,
      grey = q[2]
    if (own) blend(w, [SPOT, SPOT, PALE], 0.42 + water * 2 - depth * 0.3)
    else if (x < cut) blend(w, [DEEP, DEEP, SECOND, TINT], grey * 0.86 + water + (1 - depth) * 0.12)
    else blend(w, [SECOND, TINT, PALE], grey * 0.9 + water + (1 - depth) * 0.12)
    w[DARK] = clamp(
      (x < cut ? 0.12 : 0.02) + (1 - depth) * 0.13 + (fine(x * 0.7, y * 1.7) > 0.72 ? 0.12 : 0),
    )
    /* a facet: one straight plane across the stone catches the light */
    const turn = q[2] * TAU,
      side = (x - q[3]) * cos(turn) + (y - q[4]) * sin(turn)
    w[LIGHT] = side > S * 0.008 ? 0.1 : 0
  })
  k.engrave([0, 0, W, H], (x, y) => {
    const q = bed(x, y),
      wall = ((q[1] - q[0]) * big) / 2,
      wide0 = S * (0.0042 + 0.0016 * warp(x * 1.4, y * 1.4))
    return clamp((wide0 - wall) / 1.2 + 0.5)
  })
})
