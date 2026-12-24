/* Plates of instruments and buildings. Each stands for one idea about routing (MEANING in meaning.js), and `facts.n` or
   `facts.share` changes something you can count or measure in it. */
import { abs, atan2, clamp, cos, hypot, max, min, PI, round, sin, sqrt, TAU } from "./core.js"
import { arc, beside, box, lines, plate, polar, through } from "./press.js"

/* the number a fact gives, or the drawing's own */
export const count = (k, own, least, most) => clamp(round(k.facts.n ?? own), least, most)

/* A wayfinding dial. The four quarters are what a route is chosen by; the marked bearings are the routes on offer and the
   needle has picked one. */
export const compass = plate((k) => {
  const { W, H, S, wide, hair, r } = k,
    n = count(k, 3, 1, 12)
  k.panels([
    { to: wide ? 0.4 : 0.34, ground: "tint", on: "dots" },
    { to: 1, ground: "deep" },
  ])
  /* seen whole on its left side and run off the right: the way is still open there */
  const u = W * (wide ? 0.56 : 0.72),
    v = H * (wide ? 0.72 : 0.56),
    R = wide ? H * 0.62 : W * 0.6,
    up = -PI / 2
  k.ring(u, v, R, S * 0.0125, { swell: 0.5 })
  k.ring(u, v, R * 0.968, hair)
  k.ring(u, v, R * 0.775, hair * 1.5)
  k.ring(u, v, R * 0.635, hair)
  const words = ["Price", "Speed", "Uptime", "Quality"]
  for (let i = 0; i < 32; i++) {
    const a = up + (i * TAU) / 32,
      size = S * 0.036
    if (i % 8 === 0) {
      const [x, y] = polar(u, v, R * 0.835, a)
      k.letter(words[i / 8], x, y, size * 1.12, { angle: a - up })
    } else {
      const [x, y] = polar(u, v, R * 0.84, a)
      if (i % 2 === 0) k.letter(String(round((i * 360) / 32)), x, y, size * 0.86, { angle: a - up })
      else k.line([polar(u, v, R * 0.8, a), polar(u, v, R * 0.93, a)], hair * 0.9, { wander: 0.2 })
    }
  }
  for (let i = 0; i < 128; i++) {
    const a = up + (i * TAU) / 128
    k.line(
      [polar(u, v, R * (i % 4 ? 0.735 : 0.69), a), polar(u, v, R * 0.775, a)],
      hair * (i % 4 ? 0.8 : 1.3),
      {
        wander: 0,
      },
    )
  }
  /* the dark ring: close horizontal cuts, every second bay lighter */
  const gap = S * 0.0062
  k.engrave([u - R, v - R, u + R, v + R], (x, y) => {
    const d = hypot(x - u, y - v) / R
    if (d > 0.632 || d < 0.2) return 0
    const bay = ((atan2(y - v, x - u) - up) / TAU) * 32,
      odd = Math.floor(bay + 64.5) % 2,
      rim = d > 0.545
    const row = y / gap + k.n(x / (S * 0.03), y / (S * 0.012)) * 0.3
    if (rim) return lines(row, odd ? 0.95 : 0.5, gap)
    return lines(row, 0.66 + k.n(x / (S * 0.05), y / (S * 0.05)) * 0.25, gap)
  })
  k.ring(u, v, R * 0.545, hair * 1.2)
  const point = (a, long, half, w) => {
    const tip = polar(u, v, R * long, a),
      left = polar(u, v, R * w, a - half),
      right = polar(u, v, R * w, a + half)
    k.clear([[u, v], left, tip, right])
    k.hatch([[u, v], right, tip], a + 0.09, S * 0.0052, hair * 0.95)
    k.line([[u, v], left, tip, right, [u, v]], hair * 1.15, { taper: 1, wander: 0.4 })
    k.line([[u, v], tip], hair * 0.9, { wander: 0.3 })
  }
  for (let i = 0; i < 16; i++) point(up + ((i + 0.5) * TAU) / 16, 0.5, 0.17, 0.2)
  for (let i = 0; i < 4; i++) point(up + ((i + 0.5) * TAU) / 4, 0.545, 0.42, 0.17)
  for (let i = 0; i < 4; i++) point(up + (i * TAU) / 4, 0.63, 0.62, 0.15)
  k.clear(arc(u, v, R * 0.1))
  k.ring(u, v, R * 0.1, hair * 1.5)
  k.ring(u, v, R * 0.07, hair)
  /* the routes on offer, spread over the half that shows, and the one that is taken */
  const picked = Math.floor(r() * n),
    from = up - (wide ? 1.4 : 2.5),
    span = wide ? 2.6 : 2.7
  for (let i = 0; i < n; i++) {
    const a = from + (span * (i + 0.5)) / n + (n < 5 ? 0.13 : 0.05),
      [x, y] = polar(u, v, R * 1.055, a)
    if (i === picked) {
      k.line([polar(u, v, R * 0.1, a), polar(u, v, R * 1.02, a)], hair * 2.1, {
        spot: true,
        wander: 0.3,
      })
      k.dot(x, y, S * 0.014, { spot: true })
    } else k.ring(x, y, S * 0.0095, hair * 1.2)
  }
})

/* Columns under one roof: every provider carries the same pediment. n columns. */
export const columns = plate((k) => {
  const { W, H, S, wide, hair } = k,
    n = count(k, 4, 2, 8)
  k.panels([
    { to: 0.66, ground: "second" },
    { to: 1, ground: "tint", on: "graph" },
  ])
  const left = wide ? W * 0.22 : W * 0.1,
    right = wide ? W * 0.86 : W * 0.86,
    foot = H * (wide ? 0.8 : 0.79),
    top = H * (wide ? 0.4 : 0.42),
    step = (right - left) / n,
    fat = min(step * 0.52, (foot - top) * 0.2),
    beam = S * 0.05,
    over = S * 0.03
  for (let i = 0; i < 3; i++) {
    const y = foot + i * S * 0.021,
      out = over * (0.5 + i * 0.75)
    k.line(
      [
        [left - out, y],
        [right + out, y],
      ],
      hair * 1.25,
      { taper: 1 },
    )
    k.line(
      [
        [left - out, y],
        [left - out, y + S * 0.021],
      ],
      hair,
    )
    k.line(
      [
        [right + out, y],
        [right + out, y + S * 0.021],
      ],
      hair,
    )
  }
  k.line(
    [
      [left - over * 2.6, foot + S * 0.063],
      [right + over * 2.9, foot + S * 0.063],
    ],
    hair * 1.5,
    { taper: 1 },
  )
  const cap = S * 0.03
  for (let i = 0; i < n; i++) {
    const u = left + (i + 0.5) * step,
      half = (t) => (fat / 2) * (0.8 + 0.2 * t + 0.045 * sin(PI * min(1, t * 1.15))),
      shaft = foot - top - cap
    /* the shaft: grooves crowd toward the edge, and the side away from the light fills with ink */
    k.engrave([u - fat, top + cap, u + fat, foot], (x, y) => {
      const t = (y - top - cap) / shaft,
        a = (x - u) / half(t)
      if (abs(a) > 1) return 0
      const turn = Math.asin(a) / (PI / 2),
        gap = S * 0.0085
      return max(
        lines(turn * 4.5 + 0.5, 0.1 + 0.16 * max(0, a), fat / 9),
        a > 0.3 ? lines(y / gap, (a - 0.3) * 1.25, gap) : 0,
      )
    })
    for (const side of [-1, 1])
      k.line(
        Array.from({ length: 13 }, (_, j) => [
          u + side * half(j / 12),
          top + cap + (shaft * j) / 12,
        ]),
        hair * (side > 0 ? 1.7 : 1.15),
        { taper: 1, wander: 0.4 },
      )
    const a = half(0),
      wing = fat * 0.62
    k.fill(box(u - a, top + cap - S * 0.004, a * 2, S * 0.007))
    k.line(
      [
        [u - a, top + cap],
        [u - wing, top + cap * 0.42],
        [u - wing, top],
        [u + wing, top],
        [u + wing, top + cap * 0.42],
        [u + a, top + cap],
      ],
      hair * 1.2,
      { taper: 1, wander: 0.4 },
    )
    k.line(
      [
        [u - wing, top + cap * 0.42],
        [u + wing, top + cap * 0.42],
      ],
      hair,
    )
    /* its plan below, as on a builder's drawing */
    const v = foot + (H - foot) * 0.66
    k.dashes(
      [
        [u, foot + S * 0.07],
        [u, v + fat * 0.5],
      ],
      hair * 0.7,
      S * 0.012,
      S * 0.008,
      { wander: 0.2 },
    )
    k.ring(u, v, fat * 0.34, hair * 1.1)
    k.hatch(arc(u, v, fat * 0.34), PI / 4, S * 0.0085, hair * 0.75)
  }
  const a = left - over * 0.6,
    b = right + over * 0.6
  for (const y of [0, 0.45, 1])
    k.line(
      [
        [a, top - beam * y],
        [b, top - beam * y],
      ],
      hair * (y === 0.45 ? 0.9 : 1.4),
      { taper: 1 },
    )
  for (let i = 0; i <= n * 3; i++) {
    const u = a + ((b - a) * (i + 0.5)) / (n * 3 + 1),
      w = S * 0.005
    for (const d of [-w, 0, w])
      k.line(
        [
          [u + d, top - beam * 0.92],
          [u + d, top - beam * 0.52],
        ],
        hair * 0.8,
      )
  }
  /* the one roof */
  const mid = (a + b) / 2,
    rise = min(H * 0.14, (b - a) * 0.19),
    eave = top - beam,
    roof = [
      [a - over * 0.6, eave],
      [mid, eave - rise],
      [b + over * 0.6, eave],
    ]
  k.line(roof, hair * 2.2, { taper: 1 })
  k.line(
    [
      [a + over, eave - S * 0.007],
      [mid, eave - rise + S * 0.016],
      [b - over, eave - S * 0.007],
    ],
    hair,
    { taper: 1 },
  )
  k.hatch(
    [
      [mid, eave - rise + S * 0.018],
      [b - over * 1.4, eave - S * 0.009],
      [mid, eave - S * 0.009],
    ],
    PI / 2,
    S * 0.0088,
    hair * 0.75,
  )
  k.dot(mid, eave - rise * 0.36, S * 0.017, { spot: true })
  k.dashes(
    [
      [mid, eave - rise - S * 0.09],
      [mid, foot + S * 0.1],
    ],
    hair * 0.7,
    S * 0.022,
    S * 0.008,
    { wander: 0.2 },
  )
  k.dashes(arc(mid, eave, (b - a) * 0.5, PI, TAU), hair * 0.7, S * 0.016, S * 0.012, {
    wander: 0.3,
  })
  k.measure([b + over * 2, foot], [b + over * 2, top], { ticks: [0.94], note: 0.42 })
  k.measure(
    [left + step * 0.5, H * (wide ? 0.95 : 0.965)],
    [left + step * 1.5, H * (wide ? 0.95 : 0.965)],
    { note: 0 },
  )
  k.note(wide ? W * 0.05 : W * 0.09, H * 0.07, S * 0.17, { lines: 3 })
})

/* An arch: many stones lean on one keystone. n stones, always odd. Left as built, right as the blueprint. */
export const arch = plate((k) => {
  const { W, H, S, wide, hair, r } = k,
    n = count(k, 11, 5, 21) | 1
  k.panels([
    { to: 0.5, ground: "pale" },
    { to: 1, ground: "deep", on: "graph" },
  ])
  const u = W / 2,
    v = wide ? H * 0.86 : H * 0.62,
    R = wide ? H * 0.62 : W * 0.43,
    q = R * 0.66,
    stone = (p, i) => {
      const inner = p.map(([x, y]) => [x + (r() - 0.5) * hair, y + (r() - 0.5) * hair])
      k.hatch(inner, r() * PI, S * (0.009 + r() * 0.008), hair * 0.75)
      if (i % 3 === 0) k.hatch(inner, r() * PI, S * 0.013, hair * 0.7)
      k.line([...p, p[0], p[1]], hair * 1.7, { taper: 1, wander: 0.8 })
    }
  for (let i = 0; i < n; i++) {
    const a = PI + (PI * (i + 0.04)) / n,
      b = PI + (PI * (i + 0.96)) / n,
      key = i === (n - 1) / 2,
      out = key ? R * 1.14 : R,
      into = key ? q * 0.93 : q,
      p = [...arc(u, v, out, a, b), ...arc(u, v, into, a, b).reverse()]
    if (key) {
      k.wash(p, "spot", 0.95)
      k.hatch(p, PI / 2, S * 0.0085, hair * 0.9)
      k.line([...p, p[0], p[1]], hair * 2, { taper: 1 })
    } else stone(p, i)
  }
  const wide0 = R - q
  for (const side of [-1, 1]) {
    let y = v + S * 0.004,
      i = 0
    while (y < H + S * 0.05) {
      const h = S * (0.05 + r() * 0.03),
        x0 = side < 0 ? u - R : u + q,
        cut = i % 2 ? x0 + wide0 * (0.35 + r() * 0.3) : 0
      if (cut) {
        stone(box(x0, y, cut - x0 - hair * 2, h - hair * 2), i)
        stone(box(cut, y, x0 + wide0 - cut, h - hair * 2), i + 1)
      } else stone(box(x0, y, wide0, h - hair * 2), i)
      y += h
      i++
    }
  }
  /* how it is set out: every joint points at one centre */
  for (let i = 0; i <= n; i++) {
    const a = PI + (PI * i) / n
    k.dashes(
      [polar(u, v, q * 0.06, a), polar(u, v, q * 0.94, a)],
      hair * 0.6,
      S * 0.014,
      S * 0.009,
      { wander: 0.2 },
    )
    k.dashes(
      [polar(u, v, R * (abs(i - n / 2) < 1 ? 1.2 : 1.05), a), polar(u, v, R * 1.34, a)],
      hair * 0.6,
      S * 0.014,
      S * 0.009,
      { wander: 0.2 },
    )
  }
  k.dashes(arc(u, v, R * 1.3, PI * 1.03, PI * 1.97), hair * 0.8, S * 0.018, S * 0.008)
  k.dot(u, v, S * 0.009, { spot: true })
  k.ring(u, v, S * 0.019, hair)
  k.measure([u - q, v + S * 0.05], [u + q, v + S * 0.05], { ticks: [0.5], note: 0.36 })
  if (!wide) {
    k.note(W * 0.07, H * 0.06, W * 0.3, { lines: 3 })
    k.letter("fig. 3", W * 0.86, H * 0.075, S * 0.036)
  }
})

/* Bodies of every size that keep to one centre: models round one endpoint. n of them. */
export const orrery = plate((k) => {
  const { W, H, S, wide, hair, r } = k,
    n = count(k, 5, 2, 9)
  k.panels([
    { to: wide ? 0.52 : 0.42, ground: "tint" },
    { to: 1, ground: "deep" },
  ])
  const u = wide ? W * 0.5 : W * 0.42,
    v = wide ? H * 1.02 : H * 0.6,
    most = wide ? H * 0.94 : W * 0.86,
    first = most * 0.27,
    grow = (most - first) / (n - 0.4)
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
  for (let i = 0; i < n; i++)
    k.ring(u, v, first + grow * i, hair * (i % 2 ? 0.95 : 1.4), { wander: 0.6 })
  for (let i = 0; i < 180; i++) {
    const a = (i * TAU) / 180,
      R = first + grow * (n - 1) + S * 0.018
    k.line([polar(u, v, R, a), polar(u, v, R + S * (i % 5 ? 0.009 : 0.02), a)], hair * 0.85, {
      wander: 0,
    })
  }
  k.ring(u, v, first + grow * (n - 1) + S * 0.018, hair)
  /* the centre: every line in the picture starts here */
  for (let i = 0; i < 64; i++) {
    const a = (i * TAU) / 64
    k.line(
      [polar(u, v, S * 0.052, a), polar(u, v, S * (i % 2 ? 0.075 : 0.105), a)],
      hair * (i % 2 ? 0.9 : 1.4),
      { wander: 0.2, taper: 0.2 },
    )
  }
  k.clear(arc(u, v, S * 0.05))
  k.dot(u, v, S * 0.044, { spot: true })
  k.ring(u, v, S * 0.052, hair * 1.3)
  /* the golden angle, turned up and kept in view, so no two bodies stand in line */
  const lift = wide ? [PI * 1.12, PI * 0.76] : [-PI * 0.86, PI * 1.72],
    placed = []
  for (let i = 0; i < n; i++) {
    const d = first + grow * i,
      start = r()
    let a = lift[0] + lift[1] * start,
      best = -1
    /* of the places in view on its ring, the one furthest from the others */
    for (let t = 0; t < 64; t++) {
      const c = lift[0] + lift[1] * ((start + t / 64) % 1),
        [x, y] = polar(u, v, d, c)
      if (x < S * 0.09 || x > W - S * 0.09 || y < S * 0.09 || y > H - S * 0.09) continue
      const room = min(
        S,
        ...placed.map(
          ([p, q]) =>
            hypot(p - x, q - y) * (abs(sin((atan2(q - v, p - u) - c) / 2)) < 0.14 ? 0.4 : 1),
        ),
      )
      if (room > best * 1.04) {
        best = room
        a = c
      }
    }
    placed.push(polar(u, v, d, a))
    const [x, y] = polar(u, v, d, a),
      size =
        S * [0.036, 0.056, 0.03, 0.074, 0.046, 0.038, 0.06, 0.033, 0.048][i] * (n > 6 ? 0.8 : 1.05)
    k.line([polar(u, v, S * 0.055, a), polar(u, v, d - size, a)], hair * 1.5, { wander: 0.2 })
    k.ball(x, y, size, { gap: S * 0.0072, tilt: 0.3 + r() * 0.8 })
    if (i === 3) {
      const ring = arc(0, 0, size * 1.75, -0.16 * PI, 1.16 * PI, 0.3).map(([p, q]) => [
        x + p * 0.95 - q * 0.3,
        y + q * 0.95 + p * 0.3,
      ])
      k.line(ring, hair * 1.6)
      k.line(beside(ring, S * 0.008), hair)
    }
    k.letter(String.fromCharCode(97 + i), x + size + S * 0.02, y - size * 0.75, S * 0.031)
  }
})

/* One plate that reads a whole sky: an astrolabe. n stars on its net, each with a pointer of its own. */
export const astrolabe = plate((k) => {
  const { W, H, S, wide, hair, r } = k,
    n = count(k, 9, 3, 16)
  k.panels([
    { to: 0.38, ground: "second", on: "graph" },
    { to: 1, ground: "pale" },
  ])
  const u = wide ? W * 0.52 : W * 0.56,
    v = wide ? H * 0.92 : H * 0.55,
    R = wide ? H * 0.8 : W * 0.6,
    inside = (p) => p.filter(([x, y]) => hypot(x - u, y - v) < R * 0.83)
  k.ring(u, v, R, S * 0.009, { swell: 0.4 })
  k.ring(u, v, R * 0.965, hair)
  k.ring(u, v, R * 0.86, hair * 1.3)
  k.ring(u, v, R * 0.835, hair * 0.9)
  for (let i = 0; i < 120; i++) {
    const a = (i * TAU) / 120
    k.line([polar(u, v, R * (i % 5 ? 0.93 : 0.88), a), polar(u, v, R * 0.965, a)], hair * 0.85, {
      wander: 0,
    })
  }
  /* lines of height and direction for one latitude */
  const fi = 0.72,
    e = R * 0.5
  for (let h = 0; h < 8; h++) {
    const a = h * 0.19,
      down = Math.tan(PI / 4 - fi / 2 + (PI / 2 - a) / 2),
      up = Math.tan(PI / 4 - fi / 2 - (PI / 2 - a) / 2),
      c = (e * (down + up)) / 2,
      d = (e * abs(down - up)) / 2,
      p = inside(arc(u, v - c, d, -PI / 2 + 0.01, TAU - PI / 2))
    if (p.length > 6 && p.length < 4000) {
      let part = []
      for (const q of p) {
        if (part.length && hypot(q[0] - part.at(-1)[0], q[1] - part.at(-1)[1]) > S * 0.05) {
          if (part.length > 3) k.line(part, hair * 0.85)
          part = []
        }
        part.push(q)
      }
      if (part.length > 3) k.line(part, hair * (h ? 0.85 : 1.4))
    }
  }
  for (const s of [0.42, 0.62]) k.ring(u, v, R * s, hair * 0.8)
  /* the net of stars, a cut band that stands on the plate */
  const [cu, cv, cr] = [u + R * 0.08, v - R * 0.2, R * 0.56],
    band = S * 0.028
  k.clear([...arc(cu, cv, cr + band / 2), ...arc(cu, cv, cr - band / 2).reverse()])
  k.ring(cu, cv, cr + band / 2, hair * 1.7)
  k.ring(cu, cv, cr - band / 2, hair * 1.3)
  for (let i = 0; i < 72; i++)
    k.line(
      [
        polar(cu, cv, cr - band / 2, (i * TAU) / 72),
        polar(cu, cv, cr - (i % 6 ? band * 0.1 : -band / 2), (i * TAU) / 72),
      ],
      hair * 0.8,
      { wander: 0 },
    )
  const own = Math.floor(r() * n)
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.3) * TAU) / n - PI / 2,
      out = i % 2 ? 1 : -1,
      root = polar(cu, cv, cr + (out * band) / 2, a),
      len = R * (0.13 + r() * 0.07),
      tip = polar(cu, cv, cr + out * (band / 2 + len), a + out * 0.16),
      bend = polar(cu, cv, cr + out * (band / 2 + len * 0.5), a + out * 0.02)
    const p = through([root, bend, tip]),
      fat = (t) => (sin(PI * (0.12 + t * 0.88)) ** 1.4 * 0.7 + (1 - t) * 0.3) * S * 0.0125,
      left = beside(p, fat),
      right = beside(p, (t) => -fat(t))
    k.clear([
      ...beside(p, (t) => fat(t) + hair * 2),
      ...beside(p, (t) => -fat(t) - hair * 2).reverse(),
    ])
    k.hatch([...left, ...beside(p, 0).reverse()], a, S * 0.0042, hair)
    k.line(left, hair * 1.3, { wander: 0 })
    k.line(right, hair * 1.3, { wander: 0 })
    const o = i === own ? { spot: true } : undefined,
      s = S * (i === own ? 0.024 : 0.014)
    for (let j = 0; j < 4; j++)
      k.line([polar(...tip, s, (j * PI) / 4), polar(...tip, s, (j * PI) / 4 + PI)], hair * 1.2, {
        ...o,
        taper: 0.1,
        wander: 0,
      })
  }
  /* the rule laid across it, on the star that was asked for */
  const a = atan2(cv - v, cu - u) + 0.95 + r() * 0.3,
    c = cos(a),
    s = sin(a),
    at = (d, w) => [u + c * d - s * w, v + s * d + c * w],
    w = S * 0.02,
    bar = [
      at(-R * 0.98, 0),
      at(-R * 0.82, w),
      at(R * 0.82, w),
      at(R * 0.98, 0),
      at(R * 0.82, -w),
      at(-R * 0.82, -w),
    ]
  k.clear(bar)
  k.hatch(
    [at(-R * 0.98, 0), at(-R * 0.82, w), at(R * 0.82, w), at(R * 0.98, 0)],
    a,
    S * 0.0056,
    hair * 0.8,
  )
  k.line([...bar, bar[0]], hair * 1.7, { taper: 1, wander: 0.3 })
  k.line([at(-R * 0.98, 0), at(R * 0.98, 0)], hair, { wander: 0.2 })
  k.clear(arc(u, v, S * 0.036))
  k.ring(u, v, S * 0.036, hair * 1.6)
  k.ring(u, v, S * 0.014, hair * 1.3)
  if (!wide) k.note(W * 0.06, H * 0.06, W * 0.24, { lines: 3 })
})

/* Parallel light, one lens, one point: any kind of input goes to one endpoint. n rays. */
export const lens = plate((k) => {
  const { W, H, S, wide, hair } = k,
    n = count(k, 5, 1, 9)
  k.panels([
    { to: wide ? 0.4 : 0.44, ground: "tint" },
    { to: 1, ground: "deep" },
  ])
  const u = W * (wide ? 0.4 : 0.44),
    v = H * 0.52,
    tall = H * (wide ? 0.4 : 0.32),
    thick = S * 0.075,
    fu = W * (wide ? 0.76 : 0.83),
    bulge = (y) => thick * (1 - ((y - v) / tall) ** 2),
    wave = S * 0.0165
  /* wave fronts: flat before the glass, round after it, and they close on the focus */
  k.engrave([0, 0, W, H], (x, y) => {
    const t = (y - v) / tall
    if (abs(t) > 1.02) return 0
    if (x < u - max(0, bulge(y))) return lines(x / wave, 0.16 + 0.05 * k.n(x / 90, y / 60), wave)
    if (x < u + max(0, bulge(y))) return 0
    const d = hypot(x - fu, y - v),
      full = hypot(u - fu, tall),
      edge = abs(atan2(y - v, abs(x - fu)))
    if (edge > atan2(tall, fu - u) * 1.0 || (x > fu && x > W)) return 0
    return lines(d / wave, x < fu ? 0.16 + 0.2 * (1 - d / full) : 0.1, wave)
  })
  k.dashes(
    [
      [0, v],
      [W, v],
    ],
    hair * 0.9,
    S * 0.026,
    S * 0.01,
    { wander: 0.2 },
  )
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : (i / (n - 1)) * 2 - 1,
      y = v + t * tall * 0.86,
      mid = (n - 1) / 2 === i,
      o = { wander: 0.15, taper: 1, spot: i === 0 }
    k.line(
      [
        [0, y],
        [u, y],
      ],
      hair * 1.9,
      o,
    )
    const far = (W - fu) / (fu - u)
    k.line(
      [
        [u, y],
        [fu, v],
        [W, v + (v - y) * far],
      ],
      hair * 1.9,
      o,
    )
    if (!mid) {
      const x = W * 0.1
      k.fill(
        [
          [x + S * 0.026, y],
          [x, y - S * 0.0085],
          [x, y + S * 0.0085],
        ],
        { spot: i === 0 },
      )
    }
  }
  const glass = [
    ...Array.from({ length: 41 }, (_, i) => [
      u + bulge(v - tall + (tall * i) / 20),
      v - tall + (tall * i) / 20,
    ]),
    ...Array.from({ length: 41 }, (_, i) => [
      u - bulge(v + tall - (tall * i) / 20),
      v + tall - (tall * i) / 20,
    ]),
  ]
  k.engrave([u - thick, v - tall, u + thick, v + tall], (x, y) => {
    const a = (x - u) / (bulge(y) || 1)
    if (abs(a) >= 1) return 0
    const gap = S * 0.0068
    return lines((y + a * a * S * 0.02) / gap, 0.12 + 0.62 * a * a * (a > 0 ? 1 : 0.65), gap)
  })
  k.line([...glass, glass[0], glass[1]], hair * 2.4, { taper: 1, wander: 0.3 })
  k.line(
    [
      [u, v - tall * 1.16],
      [u, v + tall * 1.16],
    ],
    hair,
  )
  /* the focus */
  for (let i = 0; i < 24; i++)
    k.line(
      [
        polar(fu, v, S * 0.018, (i * TAU) / 24),
        polar(fu, v, S * (i % 2 ? 0.036 : 0.058), (i * TAU) / 24),
      ],
      hair,
      { wander: 0, taper: 0.1 },
    )
  k.dot(fu, v, S * 0.013)
  k.letter("F", fu, v + S * 0.1, S * 0.042)
  k.measure([u, v + tall * 1.24], [fu, v + tall * 1.24], { note: 0.4 })
  k.letter("fig. 1", W * (wide ? 0.05 : 0.14), H * 0.075, S * 0.036)
  if (!wide) k.note(W * 0.52, H * 0.065, W * 0.36, { lines: 3 })
})

/* The moon, cut in one unbroken line that only swells and thins, from the middle to the rim: one endpoint draws it all.
   Below it the month, in n phases: credit that comes round again. */
export const moon = plate((k) => {
  const { W, H, S, wide, hair, r } = k,
    n = count(k, 7, 3, 12)
  k.panels([
    { to: 0.36, ground: "second" },
    { to: 1, ground: "deep" },
  ])
  const u = W * (wide ? 0.42 : 0.5),
    v = H * (wide ? 0.44 : 0.4),
    R = wide ? H * 0.36 : W * 0.41,
    gap = S * 0.0088,
    pits = Array.from({ length: 34 }, () => {
      const a = r() * TAU,
        d = sqrt(r()) * 0.94
      return [cos(a) * d, sin(a) * d, 0.03 + r() ** 3 * 0.15]
    })
  k.engrave([u - R, v - R, u + R, v + R], (x, y) => {
    const a = (x - u) / R,
      b = (y - v) / R,
      d = hypot(a, b)
    if (d >= 1) return 0
    const z = sqrt(1 - d * d)
    let light = clamp((a * 0.5 - b * 0.34 + z * 0.8) * 1.0)
    light -= max(0, k.fbm(a * 1.7 + 3, b * 1.7 + k.seed, 4)) * 0.62
    for (const [p, q, s] of pits) {
      const e = hypot((a - p) / max(0.35, z), b - q) / s
      if (e < 1.25) light += e < 1 ? (((a - p + (q - b)) * (e > 0.55 ? 1.9 : 0.8)) / s) * 0.13 : 0.1
    }
    /* on dark paper the line is the light; on light paper it is the shade */
    const lit = x < W * 0.36 ? 1 - light : light
    return lines((d * R) / gap - atan2(b, a) / TAU, 0.12 + clamp(lit) * 0.76, gap)
  })
  k.ring(u, v, R, hair * 0.9, { wander: 0.3 })
  k.dashes(arc(u, v, R * 1.13), hair * 0.8, S * 0.005, S * 0.012, { wander: 0.2 })
  const row = H * (wide ? 0.9 : 0.8),
    from = W * (wide ? 0.08 : 0.1),
    step = (W * 0.98 - from) / n,
    s = min(step * 0.36, S * 0.05)
  k.line(
    [
      [0, row],
      [W, row],
    ],
    hair * 0.8,
  )
  for (let i = 0; i < n; i++) {
    const x = from + step * (i + 0.36),
      part = (i + 0.5) / n,
      o = arc(x, row, s),
      bend = cos(part * TAU)
    k.clear(o)
    const lit =
      part < 0.5
        ? [
            ...arc(x, row, s, -PI / 2, PI / 2),
            ...arc(0, 0, s, PI / 2, -PI / 2).map(([p, q]) => [x + p * bend, row + q]),
          ]
        : [
            ...arc(x, row, s, PI / 2, PI * 1.5),
            ...arc(0, 0, s, -PI / 2, PI / 2).map(([p, q]) => [x - p * bend, row + q]),
          ]
    k.hatch(lit, PI / 2, S * 0.0052, hair * 1.15)
    k.ring(x, row, s, hair * 1.2, { wander: 0.3 })
    if (i === Math.floor(n / 2)) k.dot(x, row + s + S * 0.032, S * 0.0085, { spot: true })
  }
  if (!wide)
    k.measure([from + step * 0.36, H * 0.92], [from + step * (n - 0.64), H * 0.92], { note: 0.4 })
})

/* The section of a lock. Only the right key lifts every pin to the line where the two papers meet. n pins. */
export const lock = plate((k) => {
  const { W, H, S, wide, hair, r } = k,
    n = count(k, 5, 3, 7),
    /* drawn lying down; a tall plate stands it up, bow at the foot */
    put = wide ? (a, b) => [a * W, b * H] : (a, b) => [b * W, (1 - a) * H],
    P = (list) => list.map(([a, b]) => put(a, b))
  k.panels(
    wide
      ? [
          { to: 0.36, ground: "tint" },
          { to: 1, ground: "pale", on: "graph" },
        ]
      : [
          { to: 0.55, ground: "tint" },
          { to: 1, ground: "second" },
        ],
  )
  const shear = 0.55,
    from = wide ? 0.42 : 0.43,
    step = (wide ? 0.5 : 0.5) / n,
    half = step * 0.27,
    cut = Array.from({ length: n }, (_, i) => 0.03 + ((i * 0.618 + r() * 0.5) % 1) * 0.105),
    toWide = wide ? shear - 0.1 : shear - 0.12
  /* plug and body, cut through */
  const body = P([
    [from - step * 0.45, 0.07],
    [1.04, 0.07],
    [1.04, 0.95],
    [from - step * 0.45, 0.95],
  ])
  k.line([...body, body[0]], hair * 1.8, { taper: 1 })
  k.hatch(
    P([
      [from - step * 0.45, 0.93],
      [1.04, 0.93],
      [1.04, 0.95],
      [from - step * 0.45, 0.95],
    ]),
    PI / 4,
    S * 0.009,
  )
  const metal = (a0, b0, a1, b1, turn) =>
    k.hatch(
      P([
        [a0, b0],
        [a1, b0],
        [a1, b1],
        [a0, b1],
      ]),
      turn,
      S * 0.0135,
      hair * 0.75,
    )
  metal(from - step * 0.45, shear + 0.004, 1.04, 0.93, PI / 4)
  metal(from - step * 0.45, 0.07, 1.04, 0.2, -PI / 4)
  metal(from - step * 0.45, shear - 0.155, 1.04, shear - 0.004, -PI / 4)
  for (let i = 0; i < n; i++) {
    const a = from + step * (i + 0.5),
      a0 = a - half,
      a1 = a + half,
      floor = toWide - 0.12 + cut[i],
      hole = P([
        [a0, floor - 0.03],
        [a1, floor - 0.03],
        [a1, 0.93],
        [a0, 0.93],
      ])
    k.clear(hole)
    k.line(
      P([
        [a0, floor],
        [a0, 0.93],
        [a1, 0.93],
        [a1, floor],
      ]),
      hair * 1.2,
      { taper: 1, wander: 0.4 },
    )
    /* the pin rests on the key and ends exactly on the shear line */
    const pin = P([
      [a0 + half * 0.12, floor + half * 0.7],
      [a, floor],
      [a1 - half * 0.12, floor + half * 0.7],
      [a1 - half * 0.12, shear],
      [a0 + half * 0.12, shear],
    ])
    k.wash(pin, "spot", 0.95)
    k.line([...pin, pin[0]], hair * 1.4, { taper: 1, wander: 0.4 })
    k.hatch(
      P([
        [a + half * 0.3, floor + 0.04],
        [a1 - half * 0.12, floor + 0.04],
        [a1 - half * 0.12, shear],
        [a + half * 0.3, shear],
      ]),
      wide ? PI / 2 : 0,
      S * 0.006,
      hair * 0.8,
    )
    const top = P([
      [a0 + half * 0.12, shear + 0.006],
      [a1 - half * 0.12, shear + 0.006],
      [a1 - half * 0.12, shear + 0.13],
      [a0 + half * 0.12, shear + 0.13],
    ])
    k.hatch(top, wide ? PI / 2 : 0, S * 0.0058, hair)
    k.line([...top, top[0]], hair * 1.4, { taper: 1, wander: 0.4 })
    /* the spring */
    const coil = []
    for (let j = 0; j <= 96; j++)
      coil.push(
        put(
          a + sin((j / 96) * TAU * 6) * half * 0.8,
          shear + 0.135 + ((0.925 - shear - 0.135) * j) / 96 + cos((j / 96) * TAU * 6) * 0.008,
        ),
      )
    k.line(coil, hair * 1.5, { taper: 1, wander: 0.2 })
  }
  k.line(
    P([
      [from - step * 0.45, shear],
      [1.04, shear],
    ]),
    hair * 1.3,
    { taper: 1 },
  )
  /* the key: a bow you can hold, and a blade cut to the pins */
  const low = toWide - 0.3,
    mid = (low + toWide - 0.02) / 2,
    blade = [[0.33, low]]
  blade.push([from + step * n + 0.02, low], [from + step * n + 0.05, low + 0.08])
  for (let i = n - 1; i >= 0; i--) {
    const a = from + step * (i + 0.5),
      y = toWide - 0.12 + cut[i]
    blade.push([a + step * 0.5, toWide + 0.012], [a + step * 0.13, y], [a - step * 0.13, y])
  }
  blade.push([from, toWide + 0.012], [0.33, toWide + 0.012])
  const p = P(blade)
  k.clear(p)
  k.engrave(
    [0, 0, W, H],
    (() => {
      const gap = S * 0.0078,
        [x0, y0] = put(from, low),
        [x1, y1] = put(1, low + 0.12)
      return (x, y) => {
        const a = wide ? x : H - y,
          b = wide ? y : x,
          a0 = wide ? x0 : H - y0,
          [b0, b1] = wide ? [y0, y1] : [x0, x1]
        if (a < a0 - S * 0.16 || a > (from + step * n) * (wide ? W : H) || b < b0 || b > b1)
          return 0
        return lines(b / gap, 0.75 - (0.6 * (b - b0)) / (b1 - b0), gap)
      }
    })(),
  )
  k.line([...p], hair * 2, { taper: 1, wander: 0.4 })
  const [u, v] = put(wide ? 0.17 : 0.18, mid),
    R = S * 0.2
  k.clear(arc(u, v, R))
  k.ring(u, v, R, hair * 2.4)
  k.ring(u, v, R * 0.88, hair)
  k.engrave([u - R, v - R, u + R, v + R], (x, y) => {
    const d = hypot(x - u, y - v) / R,
      a = atan2(y - v, x - u),
      gap = S * 0.0075
    if (d > 0.99 || d < 0.44) return 0
    return lines(
      (d * R) / gap,
      d > 0.88 ? 0.6 : 0.24 + 0.42 * (0.5 + 0.5 * sin(a + 2.6 + (wide ? 0 : 1.2))),
      gap,
    )
  })
  k.clear(arc(u, v, R * 0.44))
  k.ring(u, v, R * 0.44, hair * 2)
  k.ring(u, v, R * 0.5, hair)
  k.note(...(wide ? [W * 0.05, H * 0.9] : [W * 0.64, H * 0.8]), W * (wide ? 0.2 : 0.27), {
    lines: 3,
  })
  if (!wide) k.letter("fig. 5", W * 0.84, H * 0.94, S * 0.036)
})
