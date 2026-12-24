/* Cells: tissue, plants and tiny life, drawn as packed shapes. */
import {
  abs,
  alpha,
  atan2,
  ceil,
  clamp,
  cos,
  disc,
  fbm,
  film,
  floor,
  hypot,
  layer,
  max,
  min,
  mix,
  noise,
  PI,
  poly,
  ramp,
  rgb,
  rng,
  round,
  seg,
  sin,
  smooth,
  soft,
  sqrt,
  TAU,
  vignette,
} from "./core.js"

/* Voronoi cells by clipping against near neighbours, which stay the same while the points drift */
function mesh(P, reach) {
  const g = new Map(),
    key = (x, y) => floor(x / reach) * 4096 + floor(y / reach)
  P.forEach((p, i) => {
    const k = key(p[0], p[1])
    g.has(k) ? g.get(k).push(i) : g.set(k, [i])
  })
  const near = P.map((p, i) => {
    const l = []
    for (let a = -1; a < 2; a++)
      for (let b = -1; b < 2; b++)
        for (const j of g.get(key(p[0] + a * reach, p[1] + b * reach)) || [])
          if (j !== i) l.push([hypot(P[j][0] - p[0], P[j][1] - p[1]), j])
    return l.sort((a, b) => a[0] - b[0]).slice(0, 26)
  })
  return (Q, i) => {
    const [cx, cy] = Q[i]
    let c = [
      [cx - reach, cy - reach],
      [cx + reach, cy - reach],
      [cx + reach, cy + reach],
      [cx - reach, cy + reach],
    ]
    let seen = 0
    for (const [d, j] of near[i]) {
      if (++seen % 4 === 0) {
        let m = 0
        for (const q of c) m = max(m, hypot(q[0] - cx, q[1] - cy))
        if (d > 2 * m + 24) break
      }
      const dx = Q[j][0] - cx,
        dy = Q[j][1] - cy,
        m = (dx * dx + dy * dy) / 2,
        out = []
      let a = c[c.length - 1],
        da = (a[0] - cx) * dx + (a[1] - cy) * dy - m
      for (const b of c) {
        const db = (b[0] - cx) * dx + (b[1] - cy) * dy - m
        if (da * db < 0) {
          const t = da / (da - db)
          out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
        }
        if (db <= 0) out.push(b)
        a = b
        da = db
      }
      if (out.length > 2) c = out
    }
    return c
  }
}
export const scatter = (r, w, h, m, gap, tries) => {
  const P = [],
    G = 8,
    g = new Map()
  let big = 0
  for (let i = 0; i < tries; i++) {
    const x = -m + r() * (w + 2 * m),
      y = -m + r() * (h + 2 * m),
      d = gap(x, y)
    big = max(big, d)
    const k = ceil(big / G / 4),
      X = floor(x / G / 4),
      Y = floor(y / G / 4)
    let ok = true
    for (let a = -k; a <= k && ok; a++)
      for (let b = -k; b <= k && ok; b++)
        for (const p of g.get((X + a) * 4096 + Y + b) || [])
          if (hypot(p[0] - x, p[1] - y) < d) {
            ok = false
            break
          }
    if (ok) {
      P.push([x, y])
      const q = X * 4096 + Y
      g.has(q) ? g.get(q).push([x, y]) : g.set(q, [[x, y]])
    }
  }
  return P
}
const relax = (P, reach, n, k) => {
  for (; n--; ) {
    const cell = mesh(P, reach),
      M = P.map((_, i) => {
        const c = cell(P, i)
        return [
          c.reduce((s, q) => s + q[0], 0) / c.length,
          c.reduce((s, q) => s + q[1], 0) / c.length,
        ]
      })
    P.forEach((p, i) => {
      p[0] += (M[i][0] - p[0]) * k
      p[1] += (M[i][1] - p[1]) * k
    })
  }
  return P
}
/* pull a cell in from its neighbours and round its corners */
const shrink = (c, cx, cy, gap) =>
  c.map(([x, y]) => {
    const d = hypot(x - cx, y - cy) || 1,
      k = max(0.2, 1 - gap / d)
    return [cx + (x - cx) * k, cy + (y - cy) * k]
  })
const rounded = (x, q, r) => {
  q = q.filter((a, j) => {
    const b = q[(j + 1) % q.length]
    return hypot(a[0] - b[0], a[1] - b[1]) > 2.5
  })
  const L = q.length
  if (L < 3) return false
  const a = q[L - 1],
    b = q[0]
  x.beginPath()
  x.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
  for (let j = 0; j < L; j++) {
    const o = q[j],
      e = q[(j + 1) % L]
    x.arcTo(
      o[0],
      o[1],
      (o[0] + e[0]) / 2,
      (o[1] + e[1]) / 2,
      min(r, hypot(o[0] - e[0], o[1] - e[1]) * 0.45),
    )
  }
  x.closePath()
  return true
}
/* ragged dye: thresholded noise, darker where two stains overlap */
const dye = (env, n, k = 1) =>
  layer(env, env.w / 1.6, env.h / 1.6, 1, (x, c) => {
    const W = c.width,
      H = c.height,
      d = x.createImageData(W, H),
      [R, G, B] = rgb(env.pal.stain)
    for (let j = 0, o = 0; j < H; j++)
      for (let i = 0; i < W; i++, o += 4) {
        const u = i * 1.6,
          v = j * 1.6,
          e = n(u * 0.05, v * 0.05) * 0.06 + n(u * 0.14, v * 0.14) * 0.05,
          a = fbm(n, u * 0.0042 + 40, v * 0.0056, 2) + e,
          b = fbm(n, u * 0.005 - 70, v * 0.006, 2) + e
        d.data[o] = R
        d.data[o + 1] = G
        d.data[o + 2] = B
        d.data[o + 3] = ((a > 0.05 ? 96 : 0) + (b > 0.1 ? 78 : 0)) * k
      }
    x.putImageData(d, 0, 0)
  })
export const shadeNoise = (n, f, k) => (S, W, H, s) => {
  for (let j = 0, i = 0; j < H; j++)
    for (let x = 0; x < W; x++, i++) {
      if (i % 3 && x) {
        S[i] = S[i - 1]
        continue
      }
      S[i] = k * smooth(-0.1, 0.6, n(x * s * f, j * s * f * 1.3, 5.5))
    }
}

export function tissue(env) {
  const { w, h, seed, pal } = env,
    r = rng(seed),
    n = noise(seed + 1),
    size = clamp(24 + w * 0.024, 26, 50)
  const P = relax(
      scatter(
        r,
        w,
        h,
        60,
        (x, y) => size * (0.5 + 0.8 * smooth(-0.6, 0.6, n(x * 0.006, y * 0.006))),
        (((w + 120) * (h + 120)) / (size * size)) * 2.6,
      ),
      size * 2.6,
      2,
      0.42,
    ),
    cell = mesh(P, size * 2.8),
    Q = P.map((p) => [...p])
  const S = P.map((p) => {
    const t = fbm(n, p[0] * 0.005 + 9, p[1] * 0.007, 2) * 0.95 + 0.54 + (r() - 0.5) * 0.24
    return {
      fill: ramp(pal.tissue, t),
      lit: ramp(pal.tissue, t + 0.3),
      core: ramp(pal.tissue, t - 0.42),
      nuc: r() < 0.42 ? [r() - 0.5, r() - 0.5, r() * PI] : 0,
      spot: r() < 0.085,
      a: r() * 99,
    }
  })
  const stain = dye(env, n),
    dust = film(env, shadeNoise(n, 0.006, 0.26))
  return (ctx, t) => {
    ctx.fillStyle = pal.wall
    ctx.fillRect(0, 0, w, h)
    P.forEach((p, i) => {
      Q[i][0] = p[0] + n(p[0] * 0.009, p[1] * 0.009, t * 0.1) * 11
      Q[i][1] = p[1] + n(p[0] * 0.009 + 50, p[1] * 0.009, t * 0.1) * 11
    })
    for (let i = 0; i < P.length; i++) {
      const s = S[i],
        [cx, cy] = Q[i],
        q = shrink(cell(Q, i), cx, cy, 1.7)
      if (!rounded(ctx, q, 7)) continue
      ctx.fillStyle = s.fill
      ctx.fill()
      ctx.strokeStyle = alpha(s.lit, 0.32)
      ctx.lineWidth = 2.6
      ctx.stroke()
      if (s.spot) {
        const [ox, oy] = q[0],
          R = size * (0.95 + 0.12 * sin(t * 0.5 + s.a)),
          g = ctx.createRadialGradient(ox, oy, 0, ox, oy, R)
        g.addColorStop(0, alpha(pal.spot, 0.95))
        g.addColorStop(0.5, alpha(pal.spot, 0.72))
        g.addColorStop(1, alpha(pal.spot, 0))
        ctx.fillStyle = g
        ctx.fill()
      }
      if (s.nuc) {
        ctx.beginPath()
        ctx.ellipse(
          cx + s.nuc[0] * 9,
          cy + s.nuc[1] * 9,
          size * 0.075,
          size * 0.045,
          s.nuc[2] + t * 0.04,
          0,
          TAU,
        )
        ctx.fillStyle = alpha(s.core, 0.85)
        ctx.fill()
      }
    }
    ctx.globalCompositeOperation = "multiply"
    ctx.drawImage(stain, 0, 0, w, h)
    ctx.globalCompositeOperation = "source-over"
    dust(ctx)
  }
}
/* leaf skin: jigsaw cells with breathing pores */
export function leaf(env) {
  const { w, h, seed, pal } = env,
    r = rng(seed),
    n = noise(seed + 1),
    size = clamp(34 + w * 0.03, 42, 66)
  const P = relax(
      scatter(r, w, h, 80, () => size * 0.86, (((w + 160) * (h + 160)) / (size * size)) * 7),
      size * 2.6,
      2,
      0.5,
    ),
    cell = mesh(P, size * 2.7),
    Q = P.map((p) => [...p]),
    amp = size * 0.155,
    f = 1 / (size * 0.36)
  const warp = ([x, y]) => [
    x + n(x * f, y * f, 1.5) * amp * 1.7,
    y + n(x * f + 31, y * f, 2.5) * amp * 1.7,
  ]
  const S = P.map((p) => {
    const t = 0.42 + fbm(n, p[0] * 0.005, p[1] * 0.006, 2) * 0.8 + (r() - 0.5) * 0.34
    return {
      t,
      fill: ramp(pal.tissue, t),
      lit: ramp(pal.tissue, t + 0.24),
      a: r() * TAU,
      dots: Array.from({ length: 5 + floor(r() * 7) }, () => [
        (r() - 0.5) * size * 0.55,
        (r() - 0.5) * size * 0.55,
        0.9 + r() * 1.3,
      ]),
    }
  })
  const pores = []
  for (const i of P.map((_, i) => i).sort((a, b) => S[a].a - S[b].a))
    if (
      pores.length < P.length * 0.13 &&
      pores.every((j) => hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) > size * 2)
    )
      pores.push(i)
  const dust = film(env, shadeNoise(n, 0.005, 0.5))
  return (ctx, t) => {
    ctx.fillStyle = pal.wall
    ctx.fillRect(0, 0, w, h)
    ctx.lineJoin = "round"
    P.forEach((p, i) => {
      Q[i][0] = p[0] + n(p[0] * 0.007, p[1] * 0.007, t * 0.08) * 9
      Q[i][1] = p[1] + n(p[0] * 0.007 + 50, p[1] * 0.007, t * 0.08) * 9
    })
    for (let i = 0; i < P.length; i++) {
      const s = S[i],
        c = cell(Q, i),
        [cx, cy] = Q[i],
        q = []
      c.forEach((a, j) => {
        const b = c[(j + 1) % c.length],
          k = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / 4))
        for (let e = 0; e < k; e++)
          q.push(warp([a[0] + ((b[0] - a[0]) * e) / k, a[1] + ((b[1] - a[1]) * e) / k]))
      })
      soft(ctx, q, true)
      ctx.fillStyle = s.fill
      ctx.fill()
      ctx.strokeStyle = alpha(s.lit, 0.5)
      ctx.lineWidth = 7
      ctx.stroke()
      ctx.strokeStyle = pal.wall
      ctx.lineWidth = 2.6
      ctx.stroke()
      ctx.fillStyle = alpha(ramp(pal.tissue, s.t - 0.34), 0.7)
      for (const [u, v, k] of s.dots) {
        ctx.beginPath()
        ctx.arc(cx + u + sin(t * 0.3 + u) * 1.6, cy + v + cos(t * 0.26 + v) * 1.6, k, 0, TAU)
        ctx.fill()
      }
    }
    for (const i of pores) {
      const s = S[i],
        R = size * 0.42,
        open = 0.16 + 0.07 * sin(t * 0.35 + s.a * 3)
      ctx.save()
      ctx.translate(...warp(Q[i]))
      ctx.rotate(s.a)
      ctx.beginPath()
      ctx.ellipse(0, 0, R * 1.18, R * 0.86, 0, 0, TAU)
      ctx.fillStyle = ramp(pal.tissue, 0.92)
      ctx.fill()
      ctx.strokeStyle = pal.wall
      ctx.lineWidth = 2.4
      ctx.stroke()
      ctx.beginPath()
      ctx.ellipse(0, 0, R * 0.86, R * 0.55, 0, 0, TAU)
      ctx.fillStyle = pal.spot
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(0, 0, R * 0.74, R * open, 0, 0, TAU)
      ctx.fillStyle = pal.tissue[0]
      ctx.fill()
      ctx.lineWidth = 1.2
      ctx.strokeStyle = pal.tissue[0]
      seg(ctx, -R * 1.18, 0, -R * 0.74, 0)
      seg(ctx, R * 0.74, 0, R * 1.18, 0)
      ctx.restore()
    }
    dust(ctx)
  }
}
/* a cut stem: rings of cells around a pith, with wide vessels in each year's band */
export function stem(env) {
  const { w, h, seed, pal } = env,
    r = rng(seed),
    n = noise(seed + 1),
    z = clamp(sqrt(w * h) / 620, 0.62, 1.15),
    left = r() < 0.5,
    cx = w * (left ? 0.22 : 0.78) + (r() - 0.5) * w * 0.12,
    cy = h * (0.42 + r() * 0.5),
    far = hypot(max(cx, w - cx), max(cy, h - cy)) + 40
  const P = [],
    K = [],
    year = (92 + r() * 40) * z
  for (let R = 6 * z; R < far; ) {
    const u = (R % year) / year,
      pith = R < year * 0.55,
      s = (pith ? 25 : u < 0.12 ? 12 : u < 0.42 ? 32 - (u - 0.12) * 34 : 20 - u * 6) * z,
      N = max(5, round((TAU * R) / s)),
      o = r() * TAU
    for (let i = 0; i < N; i++) {
      const a = o + (i / N) * TAU + (r() - 0.5) * 0.24 * (s / R),
        q = R + (r() - 0.5) * s * 0.24,
        x = cx + cos(a) * q,
        y = cy + sin(a) * q
      if (x < -40 || y < -40 || x > w + 40 || y > h + 40) continue
      const ray = !pith && abs((((a / TAU) * 26 + 99) % 1) - 0.5) > 0.455
      P.push([x, y])
      K.push({ u, pith, ray, s, a, R, v: r() })
    }
    R += s * 0.92
  }
  const cell = mesh(P, 62 * z),
    Q = P.map((p) => [...p]),
    S = K.map((k) => {
      const t = k.pith ? 0.72 : k.ray ? 0.98 : k.u < 0.12 ? 0.1 : 0.72 - k.u * 0.5
      const f = t + (k.v - 0.5) * 0.24 + n(cos(k.a) * 2, sin(k.a) * 2) * 0.2
      return {
        fill: ramp(pal.tissue, f),
        lit: ramp(pal.tissue, f + 0.25),
        spot: !k.pith && k.u > 0.14 && k.u < 0.4 && k.v > 0.93,
      }
    })
  const stain = dye(env, n, 0.5),
    dust = film(env, (A, W, H, s) => {
      for (let j = 0, i = 0; j < H; j++)
        for (let x = 0; x < W; x++, i++) {
          const q = (hypot(x * s - cx, j * s - cy) % year) / year
          A[i] = 0.5 * smooth(0.55, 1, q)
        }
    })
  return (ctx, t) => {
    ctx.fillStyle = pal.wall
    ctx.fillRect(0, 0, w, h)
    P.forEach((p, i) => {
      const k = 1 + 0.012 * sin(t * 0.32 - K[i].R * 0.012)
      Q[i][0] = cx + (p[0] - cx) * k
      Q[i][1] = cy + (p[1] - cy) * k
    })
    for (let i = 0; i < P.length; i++) {
      const s = S[i],
        k = K[i],
        [x, y] = Q[i]
      if (
        !rounded(ctx, shrink(cell(Q, i), x, y, k.u < 0.12 && !k.pith ? 1.2 : 2.3 * z), k.s * 0.42)
      )
        continue
      ctx.fillStyle = s.fill
      ctx.fill()
      if (k.s > 14 * z) {
        ctx.strokeStyle = alpha(s.lit, 0.5)
        ctx.lineWidth = 2.2
        ctx.stroke()
      }
      if (s.spot) {
        ctx.fillStyle = alpha(pal.spot, 0.9)
        ctx.fill()
      }
    }
    ctx.globalCompositeOperation = "multiply"
    ctx.drawImage(stain, 0, 0, w, h)
    ctx.globalCompositeOperation = "source-over"
    dust(ctx)
  }
}
/* muscle: long banded fibres that bend together */
export function fibre(env) {
  const { w, h, seed, pal } = env,
    r = rng(seed),
    n = noise(seed + 1),
    L = 7.5,
    size = clamp(17 + w * 0.013, 20, 32),
    tilt = (r() - 0.5) * 0.5,
    D = hypot(w, h),
    ca = cos(tilt),
    sa = sin(tilt)
  const P = relax(
      scatter(r, D / L, D, 40, () => size * 0.86, (((D / L + 80) * (D + 80)) / (size * size)) * 6),
      size * 2.6,
      1,
      0.4,
    ),
    cell = mesh(P, size * 2.8),
    ph = r() * 9
  const place = (u, v, t) => {
    const x = u * L - D / 2,
      y = v - D / 2 + sin(x * 0.0062 + ph + t * 0.06) * 30 + n(x * 0.004, v * 0.004, t * 0.05) * 24
    return [w / 2 + x * ca - y * sa, h / 2 + x * sa + y * ca]
  }
  const S = P.map((p) => {
      const t = 0.46 + n(p[0] * 0.05, p[1] * 0.02) * 0.5 + (r() - 0.5) * 0.5
      return {
        t,
        fill: ramp(pal.tissue, t),
        dark: ramp(pal.tissue, t - 0.3),
        lit: ramp(pal.tissue, t + 0.28),
        o: r() * 9,
        nuc: r() < 0.75 ? r() * 0.5 - 0.25 : null,
        spot: r() < 0.045,
      }
    }),
    dust = film(env, shadeNoise(n, 0.006, 0.4))
  return (ctx, t) => {
    ctx.fillStyle = pal.wall
    ctx.fillRect(0, 0, w, h)
    const E = 60
    for (let i = 0; i < P.length; i++) {
      const s = S[i],
        [cu, cv] = P[i],
        mid = place(cu, cv, t)
      if (mid[0] < -260 || mid[0] > w + 260 || mid[1] < -E || mid[1] > h + E) continue
      const c = cell(P, i)
      const v0 = c.reduce((m, q) => min(m, q[1]), 1e9),
        v1 = c.reduce((m, q) => max(m, q[1]), -1e9),
        u0 = c.reduce((m, q) => min(m, q[0]), 1e9),
        u1 = c.reduce((m, q) => max(m, q[0]), -1e9),
        hh = (v1 - v0) / 2 - 1.5,
        vm = (v0 + v1) / 2,
        du = u1 - u0
      /* a spindle that follows the bend, sized from its cell */
      const wide = (e) => hh * 1.08 * max(0, 1 - abs(e) ** 2.6) ** 0.62,
        top = [],
        bot = [],
        N = 14
      for (let k = 0; k <= N; k++) {
        const e = (k / N) * 2 - 1,
          u = (u0 + u1) / 2 + e * du * 0.6,
          y = wide(e)
        top.push(place(u, vm - y, t))
        bot.unshift(place(u, vm + y, t))
      }
      poly(ctx, top.concat(bot))
      ctx.fillStyle = s.spot ? pal.spot : s.fill
      ctx.fill()
      ctx.strokeStyle = pal.wall
      ctx.lineWidth = 1.5
      ctx.stroke()
      ctx.beginPath()
      const T = 3.6 / L
      for (let u = u0 - du * 0.08 + ((s.o + t * 0.12) % T); u < u1 + du * 0.08; u += T * 1.6) {
        const y = wide((u - (u0 + u1) / 2) / (du * 0.6)) * 0.86
        if (y < 2) continue
        ctx.moveTo(...place(u, vm - y, t))
        ctx.lineTo(...place(u, vm + y, t))
      }
      ctx.strokeStyle = alpha(s.dark, 0.62)
      ctx.lineWidth = 1.7
      ctx.stroke()
      poly(ctx, top.slice(1, -1), false)
      ctx.strokeStyle = alpha(s.lit, 0.75)
      ctx.lineWidth = 1.8
      ctx.stroke()
      if (s.nuc !== null) {
        const a = place(cu + s.nuc * du, vm + hh * 0.5, t),
          b = place(cu + s.nuc * du + 1, vm + hh * 0.5, t)
        ctx.beginPath()
        ctx.ellipse(a[0], a[1], size * 0.38, size * 0.13, atan2(b[1] - a[1], b[0] - a[0]), 0, TAU)
        ctx.fillStyle = pal.tissue[0]
        ctx.fill()
      }
    }
    dust(ctx)
  }
}
/* a culture dish: loose round cells, some dividing */
export function culture(env) {
  const { w, h, seed, pal } = env,
    r = rng(seed),
    n = noise(seed + 1),
    z = clamp(sqrt(w * h) / 560, 0.6, 1.2),
    ground = mix(pal.tissue[1], pal.tissue[2], 0.35),
    C = []
  for (let i = 0; i < 900 && C.length < 170; i++) {
    const R = (i < 60 ? 46 : i < 300 ? 27 : 13) * z * (0.7 + r() * 0.7),
      x = r() * (w + 80) - 40,
      y = r() * (h + 80) - 40
    if (C.every((c) => hypot(c.x - x, c.y - y) > (c.R + R) * 0.96))
      C.push({
        x,
        y,
        R,
        t: 0.62 + r() * 0.34,
        ph: r() * TAU,
        a: r() * TAU,
        two: R > 24 * z && r() < 0.4,
        spot: r() < 0.14,
        dots: Array.from({ length: 12 }, () => [r() * TAU, sqrt(r()) * 0.72, 0.03 + r() * 0.05]),
      })
  }
  const stain = dye(env, n, 0.7),
    dust = film(env, vignette(0.75))
  return (ctx, t) => {
    ctx.fillStyle = ground
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = "multiply"
    ctx.drawImage(stain, 0, 0, w, h)
    ctx.globalCompositeOperation = "source-over"
    for (const c of C) {
      const x = c.x + n(c.ph, 1, t * 0.06) * 14,
        y = c.y + n(c.ph, 9, t * 0.06) * 14,
        sep = c.two ? 0.46 + 0.06 * sin(t * 0.3 + c.ph) : 0,
        col = c.spot ? pal.spot : ramp(pal.tissue, c.t)
      const edge = (k, o = 0) => {
        const p = []
        for (let i = 0; i < 40; i++) {
          const a = (i / 40) * TAU,
            q =
              (c.two ? sep * abs(cos(a)) + sqrt(max(0, 0.52 - (sep * sin(a)) ** 2)) : 1) *
              (1 + 0.035 * n(cos(a) * 1.6 + c.ph, sin(a) * 1.6, t * 0.12))
          p.push([cos(a) * q * c.R * k + o, sin(a) * q * c.R * k + o])
        }
        soft(ctx, p, true)
      }
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(c.a + t * 0.012)
      edge(1.15)
      ctx.fillStyle = alpha(pal.wall, 0.3)
      ctx.fill()
      edge(1)
      ctx.fillStyle = pal.wall
      ctx.fill()
      edge(0.93)
      const g = ctx.createRadialGradient(-c.R * 0.3, -c.R * 0.3, 0, 0, 0, c.R * 1.1)
      g.addColorStop(0, mix(col, pal.wall, 0.45))
      g.addColorStop(0.6, col)
      g.addColorStop(1, mix(col, pal.tissue[1], 0.6))
      ctx.fillStyle = g
      ctx.fill()
      ctx.fillStyle = alpha(pal.tissue[1], 0.55)
      for (const [a, q, k] of c.dots)
        disc(ctx, cos(a) * q * c.R, sin(a) * q * c.R * (c.two ? 0.7 : 1), k * c.R, ctx.fillStyle)
      for (const s of c.two ? [-1, 1] : [0]) {
        disc(ctx, s * sep * c.R * 1.05, 0, c.R * (c.two ? 0.24 : 0.33), pal.tissue[0])
        disc(
          ctx,
          s * sep * c.R * 1.05 - c.R * 0.06,
          -c.R * 0.07,
          c.R * 0.09,
          ramp(pal.tissue, 0.55),
        )
      }
      ctx.restore()
    }
    dust(ctx)
  }
}

/* onion skin: long cells in courses like brickwork, each with a nucleus pushed to its wall and grains streaming past it */
export function onion(env) {
  const { w, h, seed, pal } = env,
    r = rng(seed),
    n = noise(seed + 1),
    D = hypot(w, h) + 60,
    H = clamp(h * 0.13, 17, 38),
    tilt = (r() - 0.5) * 0.9,
    bow = (x, k) => 9 * n(x * 0.004, k * 0.45),
    C = []
  for (let k = 0, y = -D / 2; y < D / 2; k++) {
    const e = H * (0.8 + r() * 0.5)
    for (let x = -D / 2 - r() * H * 4; x < D / 2; ) {
      const l = H * (2.4 + r() * 3.2)
      C.push({
        x,
        y,
        l,
        e,
        k,
        a: (r() - 0.5) * H * 0.7,
        b: (r() - 0.5) * H * 0.7,
        t: 0.45 + r() * 0.5,
        u: r(),
        up: r() < 0.5,
        spot: r() < 0.06,
        ph: r() * 99,
      })
      x += l
    }
    y += e
  }
  /* neighbours in a course share a slanted end wall */
  C.forEach((c, i) => {
    const o = C[i + 1]
    if (o && o.k === c.k) o.a = c.b
  })
  const stain = dye(env, n, 0.55),
    dust = film(env, shadeNoise(n, 0.005, 0.3))
  return (ctx, t) => {
    ctx.fillStyle = pal.wall
    ctx.fillRect(0, 0, w, h)
    ctx.save()
    ctx.translate(w / 2, h / 2)
    ctx.rotate(tilt)
    for (const c of C) {
      const g = 1.3,
        p = Array.from({ length: 7 }, (_, i) => i / 6),
        at = (i, s) => c.x + g + (c.l - 2 * g) * i + s * (c.a * (1 - i) + c.b * i) * 0.5
      const q = [
        ...p.map((i) => [at(i, 1), c.y + g + bow(at(i, 1), c.k)]),
        ...p.reverse().map((i) => [at(i, -1), c.y + c.e - g + bow(at(i, -1), c.k + 1)]),
      ]
      if (!rounded(ctx, q, 6)) continue
      ctx.fillStyle = c.spot ? pal.spot : ramp(pal.tissue, c.t)
      ctx.fill()
      ctx.strokeStyle = alpha(ramp(pal.tissue, 0.98), 0.4)
      ctx.lineWidth = 2.4
      ctx.stroke()
      const y = (x) => c.y + bow(x, c.k + 0.5),
        grain = alpha(pal.tissue[1], 0.5)
      for (let i = 0; i < 7; i++) {
        const x =
          c.x + H * 0.5 + ((c.u * 7 + i / 7 + t * 0.012 * (c.up ? 1 : -1) + 99) % 1) * (c.l - H)
        disc(ctx, x, y(x) + c.e * (0.3 + 0.4 * ((i * 0.618) % 1)), H * 0.03 + (i % 3) * 0.4, grain)
      }
      const x = c.x + c.l * (0.25 + 0.5 * c.u) + 5 * n(c.ph, t * 0.05),
        v = y(x) + c.e * (c.up ? 0.32 : 0.68)
      ctx.beginPath()
      ctx.ellipse(x, v, H * 0.22, H * 0.14, 0.1, 0, TAU)
      ctx.fillStyle = pal.tissue[0]
      ctx.fill()
      disc(ctx, x + H * 0.06, v - H * 0.02, H * 0.05, ramp(pal.tissue, 0.75))
    }
    ctx.restore()
    ctx.globalCompositeOperation = "multiply"
    ctx.drawImage(stain, 0, 0, w, h)
    ctx.globalCompositeOperation = "source-over"
    dust(ctx)
  }
}
/* nerve cells: branching arms that thin as they go, with signals running down them */
export function neuron(env) {
  const { w, h, seed, pal } = env,
    r = rng(seed),
    n = noise(seed + 1),
    z = clamp(sqrt(w * h) / 460, 0.42, 1.25),
    ground = mix(pal.wall, pal.tissue[4], 0.35),
    P = scatter(r, w, h, 20 * z, () => 128 * z, 260).slice(0, 26),
    runs = []
  const grow = (x, y, a, q, len, out, d) => {
    const p = [[x, y, q]]
    for (let i = 0; i < len; i++) {
      a += n((x * 0.012) / z, (y * 0.012) / z, d) * 0.34 + (r() - 0.5) * 0.22
      x += cos(a) * 6 * z
      y += sin(a) * 6 * z
      q *= 0.965
      p.push([x, y, q])
      if (d < 4 && i > 4 && r() < 0.1)
        grow(x, y, a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.5), q * 0.8, len * 0.62, out, d + 1)
    }
    out.push(p)
  }
  const cells = P.map(([x, y], i) => {
    const out = [],
      N = 5 + floor(r() * 3),
      o = r() * TAU,
      R = (9 + r() * 6) * z
    for (let k = 0; k < N; k++) {
      const a = o + ((k + r() * 0.5) / N) * TAU
      grow(
        x + cos(a) * R * 0.6,
        y + sin(a) * R * 0.6,
        a,
        (k ? 3 : 4.4) * z,
        k ? 20 + r() * 18 : 46,
        out,
        0,
      )
    }
    const near = i % 3 !== 1
    if (near) for (const p of out) if (p.length > 16 && r() < 0.6) runs.push([p, r()])
    return {
      x,
      y,
      R,
      out,
      near,
      N,
      col: ramp(pal.tissue, near ? 0.1 + r() * 0.34 : 0.66 + r() * 0.2),
      a: r() * TAU,
      spot: r() < 0.2,
    }
  })
  const body = layer(env, w, h, 2, (x) => {
    x.lineCap = "round"
    x.fillStyle = ground
    x.fillRect(0, 0, w, h)
    for (const c of cells.sort((a, b) => a.near - b.near)) {
      x.strokeStyle = c.col
      for (const p of c.out)
        for (let i = 1; i < p.length; i++) {
          const [a, b, q] = p[i],
            [u, v] = p[i - 1]
          x.lineWidth = max(0.5, q)
          seg(x, u, v, a, b)
          if (i % 3 === 0 && c.near) {
            const s = i % 2 ? 0.6 : -0.6
            x.lineWidth = 0.7
            seg(x, a, b, a - (b - v) * s, b + (a - u) * s)
          }
        }
      soft(
        x,
        Array.from({ length: c.N * 2 }, (_, i) => {
          const a = c.a + (i / c.N / 2) * TAU,
            q = c.R * (i % 2 ? 0.95 : 1.4)
          return [c.x + cos(a) * q, c.y + sin(a) * q]
        }),
        true,
      )
      x.fillStyle = c.col
      x.fill()
      if (c.near) {
        disc(x, c.x, c.y, c.R * 0.52, c.spot ? pal.spot : ramp(pal.tissue, 0.8))
        disc(x, c.x + c.R * 0.1, c.y - c.R * 0.08, c.R * 0.18, pal.tissue[0])
      }
    }
  })
  const stain = dye(env, n, 0.35),
    dust = film(env, shadeNoise(n, 0.004, 0.3))
  return (ctx, t) => {
    ctx.drawImage(body, 0, 0, w, h)
    for (const [p, o] of runs) {
      const u = ((t * 0.09 + o) % 1.6) * p.length,
        i = floor(u)
      if (i < p.length - 1) {
        const [x, y, q] = p[i]
        disc(
          ctx,
          x + (p[i + 1][0] - x) * (u - i),
          y + (p[i + 1][1] - y) * (u - i),
          1.2 + q * 0.75,
          pal.spot,
        )
      }
    }
    ctx.globalCompositeOperation = "multiply"
    ctx.drawImage(stain, 0, 0, w, h)
    ctx.globalCompositeOperation = "source-over"
    dust(ctx)
  }
}
/* diatoms: glass shells of single-celled algae, each pierced in its own regular order */
export function diatom(env) {
  const { w, h, seed, pal } = env,
    r = rng(seed),
    n = noise(seed + 1),
    z = clamp(sqrt(w * h) / 500, 0.4, 1.25),
    C = [],
    pale = ramp(pal.tissue, 0.97),
    ground = mix(pal.tissue[0], pal.tissue[1], 0.6)
  for (let i = 0; i < 1400 && C.length < 120; i++) {
    const R = (i < 40 ? 66 : i < 320 ? 34 : 15) * z * (0.75 + r() * 0.5),
      x = r() * (w + R) - R / 2,
      y = r() * (h + R) - R / 2
    if (C.every((c) => hypot(c.x - x, c.y - y) > (c.R + R) * 1.02 + 2))
      C.push({
        x,
        y,
        R,
        kind: floor(r() * 4),
        m: 3 + floor(r() * 3),
        a: r() * TAU,
        v: (r() - 0.5) * 0.08,
        ph: r() * 99,
        col: r() < 0.12 ? pal.spot : ramp(pal.tissue, 0.3 + r() * 0.6),
      })
  }
  for (const c of C)
    c.pic = layer(env, c.R * 2.2, c.R * 2.2, 2, (x) => {
      const { R, kind, m, col } = c
      x.translate(R * 1.1, R * 1.1)
      x.lineCap = "round"
      x.strokeStyle = pale
      /* the outline is a radius for every angle: disc, lobes, boat or star */
      const e = (a) =>
          kind === 0
            ? 1
            : kind === 1
              ? 0.84 + 0.16 * cos(a * m)
              : kind === 2
                ? 0.34 / sqrt(sin(a) ** 2 + (0.34 * cos(a)) ** 2)
                : 0.72 + 0.28 * abs(cos((a * (m + 2)) / 2)) ** 0.8,
        shape = (k) =>
          poly(
            x,
            Array.from({ length: 120 }, (_, i) => {
              const a = (i / 120) * TAU,
                q = R * k * e(a)
              return [cos(a) * q, sin(a) * q]
            }),
          )
      shape(1)
      x.fillStyle = mix(col, pal.tissue[0], 0.35)
      x.fill()
      x.lineWidth = max(1, R * 0.05)
      x.stroke()
      shape(0.88)
      x.fillStyle = col
      x.fill()
      x.lineWidth = 0.8
      x.stroke()
      if (kind === 2) {
        const N = max(8, round(R / 2.6))
        x.lineWidth = max(0.6, R * 0.018)
        for (let i = 1; i < N; i++) {
          const u = ((i / N) * 2 - 1) * R * 0.86,
            v = 0.34 * sqrt(max(0, R * R * 0.77 - u * u))
          if (v > 1) for (const s of [-1, 1]) seg(x, u, s * v * 0.24, u * 1.02, s * v * 0.96)
        }
        x.lineWidth = max(0.9, R * 0.03)
        seg(x, -R * 0.8, 0, -R * 0.1, 0)
        seg(x, R * 0.1, 0, R * 0.8, 0)
        disc(x, 0, 0, R * 0.06, pale)
        return
      }
      const L = max(3, round(R / 7)),
        s = kind === 0 ? 8 : kind === 1 ? m * 2 : m + 2
      for (let k = 1; k <= L; k++)
        for (let i = 0; i < s * k; i++) {
          const a = ((i + (k % 2) * 0.5 * (kind ? 0 : 1)) / (s * k)) * TAU,
            q = R * 0.8 * (k / L) * e(a)
          disc(
            x,
            cos(a) * q,
            sin(a) * q,
            max(0.6, R * (0.052 - 0.016 * (k / L)) * min(1.6, 5 / L + 0.5)),
            k === L ? pale : mix(pal.tissue[0], col, 0.15),
          )
        }
      disc(x, 0, 0, R * 0.09, pale)
      x.globalAlpha = 0.5
      x.lineWidth = 0.6
      for (let i = 0; i < s; i++) {
        const a = (i / s) * TAU,
          q = R * 0.86 * e(a)
        seg(x, cos(a) * R * 0.12, sin(a) * R * 0.12, cos(a) * q, sin(a) * q)
      }
      x.globalAlpha = 1
      x.lineWidth = 0.9
      const T = round(R * 1.5)
      for (let i = 0; i < T; i++) {
        const a = (i / T) * TAU,
          q = R * e(a)
        seg(x, cos(a) * q * 0.89, sin(a) * q * 0.89, cos(a) * q * 0.98, sin(a) * q * 0.98)
      }
    })
  const stain = dye(env, n, 0.6),
    dust = film(env, vignette(0.6))
  return (ctx, t) => {
    ctx.fillStyle = ground
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = "multiply"
    ctx.drawImage(stain, 0, 0, w, h)
    ctx.globalCompositeOperation = "source-over"
    for (const c of C) {
      ctx.save()
      ctx.translate(c.x + n(c.ph, 1, t * 0.06) * 6 * z, c.y + n(c.ph, 9, t * 0.06) * 6 * z)
      ctx.rotate(c.a + t * c.v)
      ctx.drawImage(c.pic, -c.R * 1.1, -c.R * 1.1, c.R * 2.2, c.R * 2.2)
      ctx.restore()
    }
    dust(ctx)
  }
}

/* honeycomb: six-sided wells seen from a little to one side. Some stand empty, some hold honey, some are sealed with wax */
export function comb(env) {
  const { w, h, seed, pal } = env,
    r = rng(seed),
    n = noise(seed + 1)
  const size = clamp(20 + sqrt(w * h) * 0.03, 22, 58),
    tilt = (r() - 0.5) * 0.5,
    far = hypot(w, h) / 2 + size * 2
  const ca = cos(tilt),
    sa = sin(tilt),
    lean = r() * TAU,
    C = []
  const six = (q, u = 0, v = 0) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = tilt + PI / 6 + (i * PI) / 3
      return [cos(a) * q + u, sin(a) * q + v]
    })
  for (let j = -ceil(far / size / 1.5); j * size * 1.5 < far; j++)
    for (let i = -ceil(far / size / 1.7); i * size * 1.732 < far; i++) {
      const u = (i + (j & 1) / 2) * size * 1.732,
        v = j * size * 1.5,
        x = w / 2 + u * ca - v * sa,
        y = h / 2 + u * sa + v * ca,
        k = r(),
        a = r()
      if (x < -size * 1.5 || y < -size * 1.5 || x > w + size * 1.5 || y > h + size * 1.5) continue
      const e = n(x * 0.0042 + 3, y * 0.0055) * 1.5 + (k - 0.5) * 0.5
      C.push({
        x: x + n(x * 0.02, y * 0.02) * size * 0.12,
        y: y + n(x * 0.02 + 40, y * 0.02) * size * 0.12,
        kind: e > 0.36 ? 2 : e > -0.2 ? 1 : 0,
        t: 0.55 + e * 0.5,
        a,
        spot: k > 0.955,
      })
    }
  const stain = dye(env, n, 0.55),
    dust = film(env, shadeNoise(n, 0.005, 0.32))
  const wax = ramp(pal.tissue, 0.93),
    deep = mix(pal.tissue[0], pal.tissue[1], 0.4)
  return (ctx, t) => {
    ctx.fillStyle = pal.wall
    ctx.fillRect(0, 0, w, h)
    ctx.lineJoin = "round"
    const look = lean + 0.35 * sin(t * 0.12),
      dx = cos(look) * size * 0.2,
      dy = sin(look) * size * 0.2
    for (const c of C) {
      ctx.save()
      ctx.translate(c.x, c.y)
      poly(ctx, six(size * 0.9))
      ctx.fillStyle = c.kind === 2 ? wax : deep
      ctx.fill()
      ctx.save()
      ctx.clip()
      if (c.kind < 2) {
        /* the six inner walls, each lit by the way it faces, then the floor */
        const rim = six(size * 0.9),
          floorAt = six(size * (c.kind ? 0.7 : 0.5), dx, dy)
        rim.forEach((p, i) => {
          const q = (i + 1) % 6,
            a = tilt + PI / 6 + ((i + 0.5) * PI) / 3
          poly(ctx, [p, rim[q], floorAt[q], floorAt[i]])
          ctx.fillStyle = ramp(pal.tissue, 0.28 + 0.34 * cos(a - look))
          ctx.fill()
        })
        poly(ctx, floorAt)
        ctx.fillStyle = c.spot ? pal.spot : c.kind ? ramp(pal.tissue, c.t) : pal.tissue[0]
        ctx.fill()
        if (c.kind) {
          ctx.beginPath()
          ctx.ellipse(
            dx - size * 0.22 + sin(t * 0.3 + c.a * 9) * size * 0.05,
            dy - size * 0.24,
            size * 0.2,
            size * 0.09,
            -0.6,
            0,
            TAU,
          )
          ctx.fillStyle = alpha(pal.wall, 0.78)
          ctx.fill()
          ctx.strokeStyle = alpha(pal.wall, 0.4)
          ctx.lineWidth = size * 0.04
          ctx.beginPath()
          ctx.arc(dx, dy, size * 0.46, 0.3, 1.5)
          ctx.stroke()
        }
      } else {
        ctx.strokeStyle = alpha(ramp(pal.tissue, 0.55), 0.55)
        ctx.lineWidth = 1.4
        for (let k = 1; k < 4; k++) {
          soft(
            ctx,
            Array.from({ length: 14 }, (_, i) => {
              const a = (i / 14) * TAU,
                q = size * k * 0.2 * (1 + 0.35 * n(cos(a) * 1.4 + c.a * 40, sin(a) * 1.4, k))
              return [cos(a) * q, sin(a) * q]
            }),
            true,
          )
          ctx.stroke()
        }
        disc(ctx, -size * 0.2, -size * 0.22, size * 0.16, alpha(pal.wall, 0.55))
      }
      ctx.restore()
      poly(ctx, six(size * 0.9))
      ctx.strokeStyle = alpha(pal.tissue[1], 0.75)
      ctx.lineWidth = 1.6
      ctx.stroke()
      ctx.restore()
    }
    ctx.globalCompositeOperation = "multiply"
    ctx.drawImage(stain, 0, 0, w, h)
    ctx.globalCompositeOperation = "source-over"
    dust(ctx)
  }
}
/* pollen: grains under a microscope, some spiked, some netted, some with three furrows */
export function pollen(env) {
  const { w, h, seed, pal } = env,
    r = rng(seed),
    n = noise(seed + 1),
    z = clamp(sqrt(w * h) / 500, 0.4, 1.4),
    C = [],
    ground = mix(pal.tissue[0], pal.tissue[1], 0.45),
    pale = ramp(pal.tissue, 0.98)
  for (let i = 0; i < 1600 && C.length < 90; i++) {
    const R = (i < 30 ? 82 : i < 260 ? 40 : 17) * z * (0.75 + r() * 0.5),
      x = r() * (w + R) - R / 2,
      y = r() * (h + R) - R / 2
    if (C.every((c) => hypot(c.x - x, c.y - y) > (c.R + R) * 1.12))
      C.push({
        x,
        y,
        R,
        kind: floor(r() * 3),
        a: r() * TAU,
        v: (r() - 0.5) * 0.06,
        ph: r() * 99,
        col: r() < 0.16 ? pal.spot : ramp(pal.tissue, 0.45 + r() * 0.45),
      })
  }
  for (const c of C)
    c.pic = layer(env, c.R * 2.8, c.R * 2.8, 2, (x) => {
      const { R, kind, col } = c,
        dark = mix(col, pal.tissue[0], 0.55)
      x.translate(R * 1.4, R * 1.4)
      x.lineJoin = x.lineCap = "round"
      /* points spread evenly over a ball: one golden angle apart, pole to pole */
      const N = kind === 0 ? clamp(round(R * 1.5), 24, 90) : clamp(round(R * 1.7), 26, 110),
        P = Array.from({ length: N * 2 }, (_, i) => {
          const e = 1 - (i + 0.5) / N,
            q = sqrt(1 - e * e),
            a = i * 2.39996
          return [cos(a) * q, sin(a) * q, e]
        }).filter((p) => p[2] > -0.12)
      if (kind === 0)
        for (const [u, v, e] of P)
          if (e < 0.45) {
            const a = atan2(v, u),
              b = R * 0.09,
              X = u * R,
              Y = v * R,
              l = R * 0.24 * sqrt(1 - e * e)
            poly(x, [
              [X - sin(a) * b, Y + cos(a) * b],
              [X + cos(a) * l, Y + sin(a) * l],
              [X + sin(a) * b, Y - cos(a) * b],
            ])
            x.fillStyle = col
            x.fill()
            x.strokeStyle = dark
            x.lineWidth = 0.9
            x.stroke()
          }
      const g = x.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.05, 0, 0, R * 1.05)
      g.addColorStop(0, mix(col, pale, 0.7))
      g.addColorStop(0.55, col)
      g.addColorStop(1, dark)
      disc(x, 0, 0, R, g)
      x.save()
      x.beginPath()
      x.arc(0, 0, R, 0, TAU)
      x.clip()
      if (kind === 0)
        for (const [u, v, e] of P) {
          if (e < 0.2) continue
          const l = R * 0.1
          disc(x, u * R, v * R, l * 0.62 * e, alpha(dark, 0.55))
          poly(x, [
            [u * R - l * 0.4 * e, v * R],
            [u * R + u * l * 1.6, v * R + v * l * 1.6 - l * 0.35],
            [u * R + l * 0.4 * e, v * R],
          ])
          x.fillStyle = mix(col, pale, 0.65)
          x.fill()
        }
      else if (kind === 1)
        for (const [u, v, e] of P) {
          if (e < 0.02) continue
          const q = R * clamp(1.75 / sqrt(N), 0.13, 0.3)
          x.save()
          x.translate(u * R, v * R)
          x.rotate(atan2(v, u))
          x.beginPath()
          x.ellipse(0, 0, q * 0.62 * (0.25 + 0.75 * e), q * 0.62, 0, 0, TAU)
          x.fillStyle = alpha(dark, 0.85)
          x.fill()
          x.lineWidth = max(0.7, R * 0.02)
          x.strokeStyle = mix(col, pale, 0.6)
          x.stroke()
          x.restore()
        }
      else {
        for (let k = 0; k < 3; k++) {
          x.save()
          x.rotate((k / 3) * TAU)
          for (const [f, s] of [
            [1, dark],
            [0.45, pal.tissue[0]],
          ]) {
            x.beginPath()
            x.moveTo(R * 0.12, 0)
            x.quadraticCurveTo(R * 0.5, R * 0.2 * f, R * 1.02, 0)
            x.quadraticCurveTo(R * 0.5, -R * 0.2 * f, R * 0.12, 0)
            x.fillStyle = s
            x.fill()
          }
          x.restore()
        }
        for (const [u, v, e] of P)
          if (e > 0.1) disc(x, u * R, v * R, max(0.6, R * 0.022 * e), alpha(pale, 0.7))
      }
      x.restore()
      x.strokeStyle = dark
      disc(x, 0, 0, R, 0, max(1, R * 0.03))
    })
  const stain = dye(env, n, 0.6),
    dust = film(env, vignette(0.55))
  return (ctx, t) => {
    ctx.fillStyle = ground
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = "multiply"
    ctx.drawImage(stain, 0, 0, w, h)
    ctx.globalCompositeOperation = "source-over"
    for (const c of C) {
      ctx.save()
      ctx.translate(c.x + n(c.ph, 1, t * 0.06) * 8 * z, c.y + n(c.ph, 9, t * 0.06) * 8 * z)
      ctx.rotate(c.a + t * c.v)
      ctx.drawImage(c.pic, -c.R * 1.4, -c.R * 1.4, c.R * 2.8, c.R * 2.8)
      ctx.restore()
    }
    dust(ctx)
  }
}
