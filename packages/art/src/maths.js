/* Maths: pictures of equations. */

import { shadeNoise } from "./cells.js"
import {
  abs,
  atan2,
  ceil,
  clamp,
  cos,
  disc,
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
  tan,
  vignette,
} from "./core.js"

/* ====================  MATHS  ==================== */
/* Pictures of equations. They all share one set of colours: paper, ink, an accent and four flats. */
const stage = (env, o = {}) => {
  const { w, h, seed, card } = env,
    r = rng(seed),
    k = o.k ?? 0.5
  return {
    ...env,
    r,
    n: noise(seed + 1),
    U: clamp(sqrt(w * h) / 460, 0.7, 1.7),
    R: (card ? max(w * 0.47, h * 0.62) : min(w * 0.55, h * 0.8)) * (o.size || 1),
    cx: card ? w / 2 : w * (k - 0.06 + r() * 0.12),
    cy: card ? h * 0.52 : h * (0.48 + r() * 0.1),
  }
}
/* a full-size drawing kept as a picture */
const sheet = (env, f, k = 2) => {
  const { w, h, pal } = env,
    c = layer(env, w, h, w * h > 9e5 ? min(k, 1.4) : k, (x) => {
      x.fillStyle = pal.paper
      x.fillRect(0, 0, w, h)
      x.strokeStyle = x.fillStyle = pal.ink
      x.lineCap = x.lineJoin = "round"
      f(x)
    })
  return (ctx) => ctx.drawImage(c, 0, 0, w, h)
}
/* a square drawing around the origin, to be turned */
const turned = (env, d, f, k = 1.6) => {
  const c = layer(env, d, d, d > 1100 ? 1.1 : k, (x) => {
    x.translate(d / 2, d / 2)
    x.strokeStyle = x.fillStyle = env.pal.ink
    x.lineCap = x.lineJoin = "round"
    f(x)
  })
  return (ctx, a = 0) => {
    ctx.save()
    ctx.rotate(a)
    ctx.drawImage(c, -d / 2, -d / 2, d, d)
    ctx.restore()
  }
}
const trace = (x, N, f, close) => {
  x.beginPath()
  for (let i = 0; i <= N; i++) {
    const p = f(i / N)
    i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])
  }
  if (close) x.closePath()
}
const halo =
  (g, k = 0.5, q0 = 0.75, q1 = 1.7) =>
  (S, W, H, s) => {
    for (let j = 0, i = 0; j < H; j++)
      for (let x = 0; x < W; x++, i++)
        S[i] = k * smooth(q0, q1, hypot(x * s - g.cx, j * s - g.cy) / g.R)
  }
const light = (h) => {
  const [a, b, c] = rgb(h)
  return (a * 0.3 + b * 0.6 + c * 0.1) / 255
}
const pack = (h) => {
  const [a, b, c] = rgb(h)
  return ((255 << 24) | (c << 16) | (b << 8) | a) >>> 0
}
const packs = (stops, N = 1024) =>
  Uint32Array.from({ length: N }, (_, i) => pack(ramp(stops, i / (N - 1))))
/* from dark to light, whatever the palette */
const scale = (pal, ...c) => [pal.ink, ...c, pal.paper].sort((a, b) => light(a) - light(b))
/* a small picture filled number by number, shown unsmoothed so it keeps its specks */
const pixels = (env, cap = 3e5) => {
  const { w, h } = env,
    s = max(1, sqrt((w * h) / cap)),
    W = ceil(w / s),
    H = ceil(h / s),
    c = env.canvas(W, H),
    x = c.getContext("2d"),
    d = x.createImageData(W, H),
    q = rng(env.seed + 5)
  return {
    s,
    W,
    H,
    px: new Uint32Array(d.data.buffer),
    J: Float32Array.from({ length: W * H }, () => q() + q() - 1),
    show: (ctx) => {
      x.putImageData(d, 0, 0)
      ctx.save()
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(c, 0, 0, W * s, H * s)
      ctx.restore()
    },
  }
}

/* ---------- curves ---------- */
/* guilloche: the lathe-cut rosettes of old banknotes. Each ring is a set of waves in polar form; the rings turn against each other */
export function guilloche(env) {
  const g = stage(env),
    { w, h, pal, r, R, cx, cy, U } = g,
    fold = 8 + 2 * floor(r() * 5),
    far = hypot(w, h) * 0.62,
    B = []
  for (let q = 0.1, i = 0; q * R < far && i < 6; i++) {
    const d = 0.17 + r() * 0.13
    B.push({
      q: q + d / 2,
      d,
      k: fold * (1 + (i % 3)),
      m: 1 + floor(r() * 3),
      a: r() * TAU,
      v: (i % 2 ? -1 : 1) * (0.012 + r() * 0.02),
      c: pal.flat[i % 4],
    })
    q += d * 0.94
  }
  const wave = sheet(env, (x) => {
    const f = 0.012 / U,
      a = 9 * U,
      e = r() * 9
    x.lineWidth = 0.55 * U
    for (let y = -20; y < h + 20; y += 4.2 * U) {
      trace(x, ceil(w / 7), (u) => [
        u * w,
        y + a * sin(u * w * f + e + y * 0.021) + a * 0.5 * sin(u * w * f * 2.7 - y * 0.013),
      ])
      x.stroke()
    }
  })
  B.forEach((b) => {
    const o = (b.q + b.d * 0.72) * R
    b.draw = turned(env, o * 2 + 8, (x) => {
      const at = (p, s) => (u) => {
        const a = u * TAU,
          z =
            (b.q + b.d * 0.5 * (0.72 * sin(b.k * a + p) + 0.28 * sin(b.k * b.m * a - p * 2)) * s) *
            R
        return [cos(a) * z, sin(a) * z]
      }
      x.fillStyle = b.c
      x.beginPath()
      x.arc(0, 0, (b.q + b.d / 2) * R, 0, TAU)
      x.arc(0, 0, max(0, b.q - b.d / 2) * R, TAU, 0, true)
      x.fill()
      const N = min(1500, b.k * 26)
      x.strokeStyle = light(b.c) < 0.4 ? mix(pal.paper, "#ffffff", 0.2) : pal.ink
      for (let j = 0; j < 14; j++) {
        x.lineWidth = (j % 7 ? 0.65 : 1.25) * U
        trace(x, N, at((j / 14) * TAU, 1), true)
        x.stroke()
      }
      x.lineWidth = 1.6 * U
      for (const e of [-0.5, 0.5]) {
        x.beginPath()
        x.arc(0, 0, max(0, b.q + b.d * e) * R, 0, TAU)
        x.stroke()
      }
    })
  })
  const boss = turned(env, R * 0.26, (x) => {
    disc(x, 0, 0, R * 0.11, pal.paper, 1.4 * U)
    x.lineWidth = 0.6 * U
    for (let i = 0; i < fold; i++) {
      trace(x, 40, (u) => {
        const a = u * TAU,
          z = R * 0.05
        return [cos(a) * z + cos((i / fold) * TAU) * z, sin(a) * z + sin((i / fold) * TAU) * z]
      })
      x.stroke()
    }
  })
  const dust = film(env, halo(g, 0.4, 0.5, 1.6), 0.85)
  return (ctx, t) => {
    wave(ctx)
    ctx.save()
    ctx.translate(cx, cy)
    for (let i = B.length; i--; ) B[i].draw(ctx, B[i].a + t * B[i].v)
    boss(ctx, t * 0.05)
    ctx.restore()
    dust(ctx)
  }
}
/* harmonograph: a pen hung from two swinging pendulums, each losing height as it goes */
export function harmonograph(env) {
  const g = stage(env),
    { w, h, pal, r, R, cx, cy, U } = g,
    [a, b] = [
      [2, 3],
      [1, 2],
      [3, 4],
      [3, 5],
      [1, 3],
      [2, 5],
    ][floor(r() * 6)],
    e = 0.004 + r() * 0.01,
    p = [r() * TAU, r() * TAU, r() * TAU],
    wide = min(1.35, (w * 0.47) / R),
    N = 3600,
    L = 44 * TAU
  const side = r() < 0.5,
    back = sheet(env, (x) => {
      x.fillStyle = pal.flat[0]
      x.fillRect(side ? 0 : cx, 0, side ? cx : w - cx, h)
      x.lineWidth = 0.5
      x.globalAlpha = 0.5
      const s = 18 * U
      for (let i = cx % s; i < w; i += s) seg(x, i, 0, i, h)
      for (let i = cy % s; i < h; i += s) seg(x, 0, i, w, i)
      x.globalAlpha = 1
      x.lineWidth = 1
      seg(x, cx, 0, cx, h)
      seg(x, 0, cy, w, cy)
    })
  const dust = film(env, halo(g, 0.5), 0.9)
  return (ctx, t) => {
    back(ctx)
    ctx.save()
    ctx.translate(cx, cy)
    ctx.lineJoin = "round"
    const f = (u) => {
      const s = u * L,
        d = Math.exp(-u * 1.5),
        q = p[0] + t * 0.05
      return [
        R * wide * d * (0.72 * sin(a * s + q) + 0.28 * sin((b + e) * s + p[1])),
        R * 0.62 * d * (0.74 * sin((b + e) * s + p[2] + t * 0.031) + 0.26 * sin(a * s - q)),
      ]
    }
    ;[
      [0, 1, pal.ink],
      [0.34, 1, pal.accent],
      [0.68, 1, pal.ink],
    ].forEach(([u0, , c], i) => {
      ctx.strokeStyle = c
      ctx.lineWidth = (i ? 0.75 : 0.85) * U
      for (let k = 0; k < 24; k++) {
        trace(ctx, N / 72, (u) => f(u0 + (k + u * 1.01) / 72))
        ctx.stroke()
      }
    })
    const q = f(0)
    disc(ctx, ...q, 4.5 * U, pal.accent, 1.2)
    ctx.restore()
    dust(ctx)
  }
}
/* Lissajous table: one figure for each pair of whole numbers, all sharing a slowly turning phase */
export function lissajous(env) {
  const { w, h, pal, r, U } = stage(env),
    s = h / max(2, round(h / (118 * U))),
    M = ceil(w / s) + 1,
    N = round(h / s),
    ox = (w - M * s) / 2,
    da = 1 + floor(r() * 2),
    db = 1 + floor(r() * 2),
    swap = r() < 0.5,
    T = []
  for (let j = 0; j < N; j++)
    for (let i = 0; i < M; i++) {
      const c = [pal.paper, ...pal.flat][floor(r() * 5)]
      T.push({
        x: ox + (i + 0.5) * s,
        y: (j + 0.5) * s,
        a: i + da,
        b: j + db,
        c,
        ink:
          light(c) < 0.42
            ? light(pal.paper) > 0.5
              ? pal.paper
              : pal.ink
            : light(pal.ink) > 0.5
              ? "#1c1916"
              : pal.ink,
        fill: r() < 0.3,
        p: r() * 0.7,
        v: 0.1 + r() * 0.12,
      })
    }
  const back = sheet(env, (x) =>
    T.forEach((k) => {
      x.fillStyle = k.c
      x.fillRect(k.x - s / 2, k.y - s / 2, s + 0.6, s + 0.6)
      x.strokeStyle = k.ink
      x.lineWidth = 0.7
      for (let q = 1; q < 10; q++)
        for (const e of [-1, 1]) {
          const u = (q / 10 - 0.5) * s
          seg(x, k.x + u, k.y + (e * s) / 2, k.x + u, k.y + e * (s / 2 - (q === 5 ? 6 : 3) * U))
          seg(x, k.x + (e * s) / 2, k.y + u, k.x + e * (s / 2 - (q === 5 ? 6 : 3) * U), k.y + u)
        }
    }),
  )
  const dust = film(env, (S, W, H, z) => {
    for (let j = 0, i = 0; j < H; j++)
      for (let x = 0; x < W; x++, i++) {
        const u = ((((x * z - ox) / s) % 1) + 1) % 1
        S[i] = 0.42 * smooth(0.35, 1.1, (u + (((j * z) / s) % 1)) / 2 + 0.12)
      }
  })
  return (ctx, t) => {
    back(ctx)
    ctx.lineJoin = "round"
    for (const k of T) {
      const d = k.p + t * k.v,
        a = swap ? k.b : k.a,
        b = swap ? k.a : k.b,
        z = s * 0.36,
        f = (o, m) => (u) => [
          k.x + m * z * sin(a * u * TAU + d + o),
          k.y + m * z * sin(b * u * TAU),
        ],
        n = 24 + 14 * max(a, b)
      ctx.strokeStyle = ctx.fillStyle = k.ink
      if (k.fill) {
        trace(ctx, n, f(0, 1), true)
        ctx.globalAlpha = 0.85
        ctx.fill("evenodd")
        ctx.globalAlpha = 1
      } else
        for (let o = 0; o < 4; o++) {
          ctx.lineWidth = (o ? 0.6 : 1.7) * U
          trace(ctx, n, f(o * 0.09, 1), true)
          ctx.stroke()
        }
      disc(ctx, ...f(0, 1)((t * 0.05 + k.p) % 1), 3 * U, pal.accent, 0.8)
    }
    dust(ctx)
  }
}
/* epicycles: a Fourier series drawn as wheels on wheels, and the closed line the last wheel draws */
export function epicycle(env) {
  const g = stage(env, { size: 0.9 }),
    { w, h, pal, r, R, cx, cy, U } = g,
    m = 3 + floor(r() * 5),
    sg = r() < 0.5 ? -1 : 1,
    C = [{ f: 1, a: 0.5, p: 0 }]
  for (const [j, a] of [
    [-1, 0.27],
    [1, 0.12],
    [-2, 0.085],
    [2, 0.05],
    [-3, 0.03],
  ])
    C.push({
      f: 1 + m * j,
      a: a * (0.75 + r() * 0.5),
      p: ((sg * PI) / 2) * (r() < 0.6 ? 1 : 0.4) + r() * 0.5,
    })
  const sum = C.reduce((s, c) => s + c.a, 0),
    Q = (R * 0.98) / sum,
    at = (v, k = C.length) => {
      let x = 0,
        y = 0
      for (let i = 0; i < k; i++) {
        const c = C[i],
          a = c.f * v + c.p
        x += c.a * Q * cos(a)
        y += c.a * Q * sin(a)
      }
      return [x, y]
    }
  const plate = sheet(env, (x) => {
    x.fillStyle = pal.flat[1]
    x.fillRect(0, cy, w, h - cy)
    x.translate(cx, cy)
    const N = 720,
      P = Array.from({ length: N }, (_, i) => at((i / N) * TAU))
    x.lineWidth = 0.6 * U
    const far = hypot(w, h)
    for (let q = 1.06; q * R < far; q += 0.07) {
      x.globalAlpha = 0.55
      disc(x, 0, 0, q * R, 0, (0.45 + 0.35 * (round(q / 0.07) % 4 === 0)) * U)
    }
    x.globalAlpha = 1
    disc(x, 0, 0, R * 1.02, pal.paper, 1.6 * U)
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * TAU,
        l = i % 15 ? (i % 5 ? 0.98 : 0.965) : 0.94
      x.lineWidth = (i % 15 ? 0.6 : 1.4) * U
      seg(x, cos(a) * R * l, sin(a) * R * l, cos(a) * R * 1.02, sin(a) * R * 1.02)
    }
    poly(x, P)
    x.fillStyle = pal.flat[0]
    x.fill("evenodd")
    x.save()
    x.clip("evenodd")
    x.lineWidth = 0.8 * U
    for (let q = 4.5 * U; q < R; q += 4.5 * U)
      disc(x, 0, 0, q, 0, clamp(0.4 + (q / R) * 1.5, 0.4, 1.7) * U)
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * TAU
      x.lineWidth = 0.45 * U
      seg(x, cos(a) * R * 0.12, sin(a) * R * 0.12, cos(a) * R, sin(a) * R)
    }
    x.restore()
    x.lineWidth = 2.6 * U
    poly(x, P)
    x.stroke()
  })
  const dust = film(env, halo(g, 0.5, 0.85, 1.7), 0.85)
  return (ctx, t) => {
    plate(ctx)
    ctx.save()
    ctx.translate(cx, cy)
    ctx.lineCap = "round"
    const v = t * 0.16 + 1
    let q = [0, 0]
    C.forEach((c, i) => {
      const e = at(v, i + 1),
        z = c.a * Q
      ctx.globalAlpha = 0.9
      ctx.strokeStyle = pal.ink
      disc(ctx, ...q, z, 0, 1 * U)
      ctx.globalAlpha = 1
      ctx.lineWidth = max(1.2, 3 - i * 0.4) * U
      seg(ctx, ...q, ...e)
      disc(ctx, ...q, max(1.8, 5 - i * 0.7) * U, pal.paper, 1.2 * U)
      q = e
    })
    ctx.strokeStyle = pal.accent
    ctx.lineWidth = 3.4 * U
    trace(ctx, 70, (u) => at(v - 0.55 + 0.55 * u))
    ctx.stroke()
    ctx.strokeStyle = pal.ink
    disc(ctx, ...q, 5 * U, pal.accent, 1.4 * U)
    ctx.restore()
    dust(ctx)
  }
}

/* ---------- growth ---------- */
/* a seed head: each floret sits one golden angle, 137.5 degrees, past the last, and moves out as new ones arrive */
export function seedhead(env) {
  const g = stage(env, { size: 0.58 }),
    { w, h, pal, r, R, cx, cy, U } = g,
    G = PI * (3 - sqrt(5)),
    N = 540,
    c = R / sqrt(N),
    arms = [8, 13, 21][floor(r() * 3)],
    o = r() * 99,
    dark = pal.flat[2],
    cols = [pal.flat[1], pal.flat[0], pal.flat[3]]
  const shades = Array.from({ length: arms }, (_, i) =>
      cols.map((q) => mix(q, pal.ink, [0, 0.16, 0.32][i % 3])),
    ),
    rows = 2 + floor(r() * 2),
    PN = 34
  const petals = turned(env, R * 3.5, (x) => {
    for (let k = rows; k--; )
      for (let i = 0; i < PN; i++) {
        const a = ((i + k * 0.5) / PN) * TAU + (r() - 0.5) * 0.08,
          l = R * (1.42 + k * 0.17 + r() * 0.1),
          b = R * 0.92,
          y = R * 0.105
        x.save()
        x.rotate(a)
        x.beginPath()
        x.moveTo(b, -y * 0.6)
        x.quadraticCurveTo((b + l) / 2, -y * 1.7, l, 0)
        x.quadraticCurveTo((b + l) / 2, y * 1.7, b, y * 0.6)
        x.closePath()
        x.fillStyle = k % 2 ? mix(pal.flat[3], pal.ink, 0.12) : pal.flat[3]
        x.fill()
        x.lineWidth = 1 * U
        x.stroke()
        x.lineWidth = 0.55 * U
        for (let j = -3; j < 4; j++) {
          x.beginPath()
          x.moveTo(b, j * y * 0.16)
          x.quadraticCurveTo(
            (b + l) / 2,
            j * y * 0.3,
            l - R * (0.07 + abs(j) * 0.055),
            j * y * 0.08,
          )
          x.stroke()
        }
        x.restore()
      }
  })
  const back = sheet(env, (x) => {
      x.fillStyle = pal.flat[0]
      x.fillRect(0, 0, w, h)
      x.fillStyle = pal.paper
      if (r() < 0.5) x.fillRect(0, 0, cx, h)
      else x.fillRect(0, 0, w, cy)
    }),
    dust = film(env, halo(g, 0.55, 0.9, 2.6), 0.9)
  return (ctx, t) => {
    back(ctx)
    ctx.save()
    ctx.translate(cx, cy)
    ctx.strokeStyle = ctx.fillStyle = pal.ink
    petals(ctx, 0.05 * sin(t * 0.13) + o)
    disc(ctx, 0, 0, R * 1.02, dark, 1.5 * U)
    ctx.lineWidth = 0.8 * U
    const g0 = t * 1.2 + o * 7,
      s0 = floor(g0),
      fr = g0 - s0
    for (let i = N; i--; ) {
      const m = s0 - i,
        q = c * sqrt(i + fr),
        a = m * G,
        z = c * (0.78 + 0.3 * (q / R)) * min(1, (i + fr) / 3),
        u = cos(a),
        v = sin(a),
        x = u * q,
        y = v * q,
        l = z * (0.75 + 0.55 * (q / R)),
        b = z * 0.72
      ctx.fillStyle = shades[((m % arms) + arms) % arms][q < R * 0.4 ? 0 : q < R * 0.78 ? 1 : 2]
      ctx.beginPath()
      ctx.moveTo(x + u * l, y + v * l)
      ctx.quadraticCurveTo(x - v * b * 1.5, y + u * b * 1.5, x - u * l, y - v * l)
      ctx.quadraticCurveTo(x + v * b * 1.5, y - u * b * 1.5, x + u * l, y + v * l)
      ctx.fill()
      ctx.stroke()
    }
    ctx.restore()
    dust(ctx)
  }
}
/* reaction and diffusion (the Gray-Scott equations): two chemicals, one feeding on the other, settle into spots and mazes */
export function coral(env) {
  const { w, h, pal, r, n } = stage(env),
    q = max(4.2, sqrt((w * h) / 13000)),
    M = ceil(w / q) + 3,
    N = ceil(h / q) + 3,
    L = M * N,
    F = new Float32Array(L),
    K = new Float32Array(L),
    P = pixels(env, 2.6e5),
    lut = packs(scale(pal, pal.flat[0], pal.flat[1])),
    k0 = 0.0585 + r() * 0.0014
  let A = new Float32Array(L).fill(1),
    B = new Float32Array(L),
    a2 = new Float32Array(L),
    b2 = new Float32Array(L),
    done = 0
  for (let j = 0, i = 0; j < N; j++)
    for (let x = 0; x < M; x++, i++) {
      const e = smooth(-0.45, 0.45, n((x * q) / 210, (j * q) / 210))
      F[i] = 0.034 + 0.012 * e
      K[i] = k0 + 0.0022 * e
    }
  /* small drops, far enough apart that none starves */
  for (let i = ceil(L / 150); i--; ) {
    const x = floor(r() * (M - 5)),
      y = floor(r() * (N - 5)),
      a = 3 + floor(r() * 3),
      b = 3 + floor(r() * 3)
    for (let v = 0; v < b; v++)
      for (let u = 0; u < a; u++) {
        const o = min(N - 1, y + v) * M + min(M - 1, x + u)
        A[o] = 0.5
        B[o] = 0.3 + r() * 0.1
      }
  }
  const step = () => {
    for (let j = 1; j < N - 1; j++)
      for (let i = j * M + 1, e = i + M - 2; i < e; i++) {
        const a = A[i],
          b = B[i],
          v = a * b * b
        a2[i] =
          a +
          0.2 * (A[i - 1] + A[i + 1] + A[i - M] + A[i + M]) +
          0.05 * (A[i - M - 1] + A[i - M + 1] + A[i + M - 1] + A[i + M + 1]) -
          a -
          v +
          F[i] * (1 - a)
        b2[i] =
          b +
          0.5 *
            (0.2 * (B[i - 1] + B[i + 1] + B[i - M] + B[i + M]) +
              0.05 * (B[i - M - 1] + B[i - M + 1] + B[i + M - 1] + B[i + M + 1]) -
              b) +
          v -
          (F[i] + K[i]) * b
      }
    for (const f of [a2, b2]) {
      for (let x = 0; x < M; x++) {
        f[x] = f[x + M]
        f[L - M + x] = f[L - 2 * M + x]
      }
      for (let j = 0; j < N; j++) {
        f[j * M] = f[j * M + 1]
        f[j * M + M - 1] = f[j * M + M - 2]
      }
    }
    ;[A, a2] = [a2, A]
    ;[B, b2] = [b2, B]
  }
  const dust = film(env, vignette(0.35), 0.8),
    a0 = r() * TAU,
    sm = (a, b, v) => {
      v = (v - a) / (b - a)
      return v < 0 ? 0 : v > 1 ? 1 : v * v * (3 - 2 * v)
    }
  return (ctx, t) => {
    const want = 1500 + min(900, max(0, (t - 6) * 10))
    for (let i = 0; i < 1500 && done < want; i++, done++) step()
    const lx = cos(a0 + t * 0.12) * 5.5,
      ly = sin(a0 + t * 0.12) * 5.5,
      amp = env.grain * 0.2,
      z = P.s / q
    for (let j = 0, o = 0; j < P.H; j++) {
      const v = j * z + 1,
        y = v | 0,
        fy = v - y
      for (let i = 0; i < P.W; i++, o++) {
        const u = i * z + 1,
          x = u | 0,
          fx = u - x,
          k = y * M + x,
          a = B[k],
          b = B[k + 1],
          c = B[k + M],
          d = B[k + M + 1],
          e = a + (b - a) * fx,
          f = c + (d - c) * fx,
          V = e + (f - e) * fy,
          gx = (b - a) * (1 - fy) + (d - c) * fy,
          gy = f - e
        const T = 0.1 + 0.62 * sm(0.13, 0.24, V) + (gx * lx + gy * ly) * 0.85 + P.J[o] * amp
        P.px[o] = lut[T <= 0 ? 0 : T >= 1 ? 1023 : (T * 1023) | 0]
      }
    }
    P.show(ctx)
    dust(ctx)
  }
}
/* pressed plants: each is a sentence that rewrites itself (an L-system), read out as stems and turns */
const RULES = [
  ["X", { X: "F[+X][-X]FX", F: "FF" }, 26, 6],
  ["X", { X: "F[+X]F[-X]+X", F: "FF" }, 20, 6],
  ["X", { X: "F-[[X]+X]+F[+FX]-X", F: "FF" }, 23, 5],
  ["Y", { Y: "YFX[+Y][-Y]", X: "X[-FFF][+FFF]FX" }, 25, 6],
  ["F", { F: "F[+F]F[-F]F" }, 25, 4],
  ["X", { X: "F[-X]F[+X][X]", F: "FF" }, 30, 5],
]
export function herbarium(env) {
  const { w, h, pal, r, U } = stage(env),
    M = max(1, round(w / (h * 0.52))),
    order = RULES.map((v) => [r(), v])
      .sort((a, b) => a[0] - b[0])
      .map((a) => a[1]),
    cols = [pal.paper, ...pal.flat],
    c0 = floor(r() * 5)
  let x0 = 0
  const W = Array.from({ length: M }, () => 0.75 + r() * 0.5),
    all = W.reduce((a, b) => a + b)
  const P = W.map((q, i) => {
    const [ax, rule, deg, it] = order[i % 6],
      bw = (q / all) * w,
      face = cols[(i + c0) % 5]
    let s = ax
    for (let k = 0; k < it - (w < 420 && it > 5 ? 1 : 0); k++)
      s = s.replace(/[A-Z]/g, (c) => rule[c] ?? c)
    /* read it once: a list of stems, each knowing its parent */
    const S = []
    let p = -1,
      a = 0,
      run = 0
    const st = [],
      turn = (deg * PI) / 180
    for (const c of s)
      if (c === "F") {
        if (run && p >= 0 && !S[p].fork && S[p].l < 9) S[p].l++
        else {
          S.push({ p, a, l: 1, d: st.length })
          p = S.length - 1
        }
        run = 1
      } else if (c === "+") {
        a += turn
        run = 0
      } else if (c === "-") {
        a -= turn
        run = 0
      } else if (c === "[") {
        if (p >= 0) S[p].fork = 1
        st.push([p, a])
      } else if (c === "]") {
        if (p >= 0) S[p].tip = !S[p].kids
        ;[p, a] = st.pop()
        run = 0
      }
    S.forEach((e) => {
      e.j = 1 + (r() - 0.5) * 0.12
      e.a += (r() - 0.5) * 0.09
      if (e.p >= 0) S[e.p].kids = 1
    })
    for (let k = S.length; k--; ) {
      const e = S[k]
      e.m = (e.m || 0) + 1
      if (e.p >= 0) S[e.p].m = (S[e.p].m || 0) + e.m
    }
    const X = new Float32Array(S.length),
      Y = new Float32Array(S.length),
      o = { S, X, Y, x: x0, w: bw, face, dark: light(face) < 0.42, ph: r() * 9 }
    let lo = 0,
      hi = 0,
      up = 0
    S.forEach((e, k) => {
      X[k] = (e.p < 0 ? 0 : X[e.p]) + sin(e.a) * e.l * e.j
      Y[k] = (e.p < 0 ? 0 : Y[e.p]) - cos(e.a) * e.l * e.j
      lo = min(lo, X[k])
      hi = max(hi, X[k])
      up = min(up, Y[k])
    })
    o.k = min((bw * 0.86) / (hi - lo), (h * 0.86) / -up)
    o.ox = x0 + bw / 2 - ((lo + hi) / 2) * o.k
    o.oy = h * 0.5 + (-up * o.k) / 2
    x0 += bw
    o.tips = S.filter((e) => !e.kids).length
    const big = S[0].m
    S.forEach((e) => {
      e.b = e.m > big * 0.18 ? 0 : e.m > big * 0.02 ? 1 : 2
    })
    return o
  })
  const ink = (o) =>
      o.dark
        ? light(pal.ink) > 0.5
          ? pal.ink
          : pal.paper
        : light(pal.ink) > 0.5
          ? "#1c1916"
          : pal.ink,
    leaf = (o, i) => {
      const c = [pal.accent, ...pal.flat].filter(
        (c) => c !== o.face && abs(light(c) - light(o.face)) > 0.12,
      )
      return c[i % max(1, c.length)] || ink(o)
    }
  const back = sheet(env, (x) =>
    P.forEach((o) => {
      x.fillStyle = o.face
      x.fillRect(o.x, 0, o.w + 0.6, h)
      x.strokeStyle = ink(o)
      x.globalAlpha = 0.35
      x.lineWidth = 0.5
      for (let y = 6 * U; y < h; y += 6 * U) seg(x, o.x, y, o.x + o.w, y)
      x.globalAlpha = 1
    }),
  )
  const dust = film(env, (S, W, H, s) => {
    P.forEach((o, i) => {
      for (let y = 0; y < H; y++)
        for (let x = floor(o.x / s); x < min(W, (o.x + o.w) / s); x++)
          S[y * W + x] = 0.5 * smooth(0.3, 1.1, i % 2 ? (y * s) / h : 1 - (x * s - o.x) / o.w)
    })
  })
  return (ctx, t) => {
    back(ctx)
    ctx.lineCap = "round"
    P.forEach((o, i) => {
      const { S, X, Y, k, ox, oy } = o,
        sw = 0.05 * sin(t * 0.5 + o.ph) + 0.025 * sin(t * 1.13 + o.ph * 2),
        T = [new Lines(), new Lines(), new Lines()],
        N = S.length,
        lf = clamp(min(k * 2.1, sqrt((o.w * h) / o.tips) * 0.17), 1.2 * U, 5.5 * U)
      for (let e = 0; e < N; e++) {
        const s = S[e],
          px = s.p < 0 ? 0 : X[s.p],
          py = s.p < 0 ? 0 : Y[s.p],
          a = s.a + sw * ((-py * k) / h) * 1.6 + sw * 0.35 * s.d
        X[e] = px + sin(a) * s.l * s.j
        Y[e] = py - cos(a) * s.l * s.j
        T[s.b].push(ox + px * k, oy + py * k, ox + X[e] * k, oy + Y[e] * k)
      }
      ctx.strokeStyle = ink(o)
      T.forEach((p, b) => {
        ctx.lineWidth = [3, 1.5, 0.8][b] * U
        p.stroke(ctx)
      })
      ctx.fillStyle = leaf(o, i)
      ctx.lineWidth = 0.6 * U
      ctx.beginPath()
      let got = 0
      for (let e = 0; e < N; e++)
        if (!S[e].kids) {
          const x = ox + X[e] * k,
            y = oy + Y[e] * k
          ctx.moveTo(x + lf * sin(S[e].a), y - lf * cos(S[e].a))
          ctx.ellipse(x, y, lf, lf * 0.62, S[e].a - PI / 2, 0, TAU)
          if (++got % 40 === 0) {
            ctx.fill()
            ctx.stroke()
            ctx.beginPath()
          }
        }
      ctx.fill()
      ctx.stroke()
    })
    dust(ctx)
  }
}
/* many short lines gathered into a few strokes: short paths are much cheaper to fill in than one long one */
class Lines {
  constructor() {
    this.a = []
  }
  push(...p) {
    this.a.push(...p)
  }
  stroke(x) {
    const a = this.a
    x.beginPath()
    for (let i = 0; i < a.length; i += 4) {
      if (i && i % 480 === 0) {
        x.stroke()
        x.beginPath()
      }
      x.moveTo(a[i], a[i + 1])
      x.lineTo(a[i + 2], a[i + 3])
    }
    x.stroke()
  }
}
/* ammonite: a tube wound on a logarithmic spiral. Turning it is the same as growing it, so it can grow for ever */
export function ammonite(env) {
  const g = stage(env, { size: 1.25 }),
    { w, h, pal, r, R, cx, cy, U } = g,
    W = 2.15 + r() * 0.75,
    b = Math.log(W) / TAU,
    ribs = 20 + floor(r() * 12),
    bend = 0.2 + r() * 0.3,
    turns = 5,
    o = r() * TAU,
    D = 1 / ribs,
    far = hypot(w, h) * 0.75,
    bump = 0.028 + r() * 0.02
  const back = sheet(env, (x) => {
      x.fillStyle = pal.flat[0]
      x.fillRect(0, 0, w, h)
      x.lineWidth = 0.6 * U
      x.globalAlpha = 0.6
      for (let i = -h; i < w + h; i += 5.5 * U) seg(x, i, 0, i - h * 0.6, h)
    }),
    dust = film(env, halo(g, 0.55, 0.7, 1.6), 0.9)
  const at = (a, s) => {
    const z = R * Math.exp(b * a),
      i = z / W,
      q = i + (z - i) * s
    return [cos(a - bend * s * s) * q, sin(a - bend * s * s) * q]
  }
  const tones = [pal.paper, pal.flat[1], pal.flat[3]].map((c) => [
    c,
    mix(c, pal.ink, 0.22),
    mix(c, pal.ink, 0.45),
  ])
  return (ctx, t) => {
    back(ctx)
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(o)
    ctx.strokeStyle = pal.ink
    ctx.lineJoin = "round"
    const f = (((t * 0.12) % 1) + 1) % 1,
      base = floor(t * 0.12)
    for (let i = -turns * ribs; i < 1; i++) {
      const a = (i + f) * D * TAU,
        e = a + D * TAU,
        z = R * Math.exp(b * a)
      if (z < 3 * U || z / W > far) continue
      const m = i - base,
        c =
          tones[
            (((m % ribs) + ribs) % ribs) % 9 === 0
              ? 2
              : (((m % ribs) + ribs) % ribs) % 3 === 0
                ? 1
                : 0
          ]
      const front = i === 0 ? f : 1
      if (front < 0.02) continue
      const e2 = a + (e - a) * front,
        P = []
      for (let k = 0; k <= 7; k++) P.push(at(a, 0.02 + (k / 7) * 0.98))
      const top = at((a + e2) / 2, 1 + bump * 2.2)
      const Q = []
      for (let k = 7; k >= 0; k--) Q.push(at(e2, 0.02 + (k / 7) * 0.98))
      const sh = ctx.createLinearGradient(...P[7], ...P[0])
      sh.addColorStop(0, c[1])
      sh.addColorStop(0.35, c[0])
      sh.addColorStop(1, c[2])
      poly(ctx, [...P, top, ...Q])
      ctx.fillStyle = sh
      ctx.fill()
      const lw = clamp(z / 120, 0.4, 1.8) * U
      ctx.lineWidth = lw
      ctx.stroke()
      ctx.lineWidth = lw * 0.55
      const n = clamp(round(z / 32), 1, 7)
      for (let j = 1; j <= n; j++) {
        const v = (j / (n + 1)) ** 1.4,
          d = a + (e2 - a) * v
        ctx.beginPath()
        for (let k = 0; k < 5; k++) {
          const p = at(d, 0.03 + (k / 4) * (0.95 - v * 0.5))
          k ? ctx.lineTo(...p) : ctx.moveTo(...p)
        }
        ctx.stroke()
      }
    }
    ctx.restore()
    dust(ctx)
  }
}

/* ---------- fields ---------- */
/* Chladni plates: sand on a ringing metal plate gathers along the lines that stay still */
export function chladni(env) {
  const { w, h, pal, r } = stage(env),
    P = pixels(env, 3.2e5),
    s = h / max(2, round(h / 190)),
    M = ceil(w / s),
    N = round(h / s),
    ox = (w - M * s) / 2,
    used = Array.from({ length: N }, () => new Uint8Array(M)),
    T = [],
    modes = [
      [1, 4],
      [2, 5],
      [3, 5],
      [2, 7],
      [3, 7],
      [4, 6],
      [1, 6],
      [5, 7],
      [4, 7],
      [3, 8],
    ],
    order = modes
      .map((m) => [r(), m])
      .sort((a, b) => a[0] - b[0])
      .map((a) => a[1])
  const c0 = floor(r() * 5)
  const big = M > 1 && N > 1 ? [floor(r() * (M - 1)), floor(r() * (N - 1))] : null,
    put = (i, j, z) => {
      for (let a = 0; a < z; a++) for (let b = 0; b < z; b++) used[j + b][i + a] = 1
      const k = T.length
      T.push({
        x: ox + i * s,
        y: j * s,
        z: z * s,
        a: order[k % 10],
        b: order[(k + 3) % 10],
        sg: r() < 0.5 ? 1 : -1,
        p: r() * 20,
        c: [pal.flat[2], pal.flat[0], pal.ink, pal.flat[3], pal.flat[1]][(k + c0) % 5],
      })
    }
  if (big) put(...big, 2)
  for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) if (!used[j][i]) put(i, j, 1)
  for (const k of T) {
    k.x0 = max(0, round(k.x / P.s))
    k.x1 = min(P.W, round((k.x + k.z) / P.s))
    k.y0 = max(0, round(k.y / P.s))
    k.y1 = min(P.H, round((k.y + k.z) / P.s))
    const dark = light(k.c) < 0.5
    k.sand = pack(
      dark
        ? light(pal.paper) > 0.5
          ? pal.paper
          : pal.ink
        : light(pal.ink) < 0.5
          ? pal.ink
          : "#1c1916",
    )
    k.shade = packs([mix(k.c, "#000000", 0.28), k.c, mix(k.c, "#ffffff", 0.12)], 64)
  }
  const dust = film(env, null, 0.7),
    tab = (m, x0, x1, o, z) =>
      Float32Array.from({ length: x1 - x0 }, (_, i) =>
        cos((m * PI * ((i + x0 + 0.5) * P.s - o)) / z),
      )
  for (const k of T)
    k.t = [k.a, k.b].map(([m, n]) => [
      tab(m, k.x0, k.x1, k.x, k.z),
      tab(n, k.x0, k.x1, k.x, k.z),
      tab(m, k.y0, k.y1, k.y, k.z),
      tab(n, k.y0, k.y1, k.y, k.z),
    ])
  return (ctx, t) => {
    const g = 0.35 + env.grain
    for (const k of T) {
      const v = 0.5 - 0.5 * cos((t + k.p) * 0.11),
        u = 1 - v,
        [[a, b, c, d], [e, f, l, m]] = k.t,
        rim = (0.035 * k.z) / P.s,
        X = k.x1 - k.x0,
        Y = k.y1 - k.y0
      for (let j = 0; j < Y; j++) {
        const c1 = c[j],
          d1 = d[j] * k.sg,
          l1 = l[j],
          m1 = m[j] * k.sg
        for (let i = 0, o = (j + k.y0) * P.W + k.x0; i < X; i++, o++) {
          const F = abs(u * (a[i] * d1 + b[i] * c1) + v * (e[i] * m1 + f[i] * l1)),
            J = P.J[o],
            q = i < rim || j < rim || X - i < rim || Y - j < rim
          P.px[o] =
            !q && F < 0.13 + J * 0.17 * g
              ? k.sand
              : k.shade[max(0, min(63, ((q ? 0.05 : 0.42 + 0.3 * F) + J * 0.3 * g) * 63)) | 0]
        }
      }
    }
    P.show(ctx)
    dust(ctx)
  }
}
/* two or three stones in still water: rings that add up in some places and cancel in others */
export function ripples(env) {
  const { w, h, pal, r } = stage(env),
    P = pixels(env, 3e5),
    K = 2 + floor(r() * 2),
    A = w / h,
    L = 0.05 + r() * 0.035,
    D = [],
    lut = packs(scale(pal, pal.flat[0], pal.flat[1])),
    C = Float32Array.from({ length: 1024 }, (_, i) => cos((i / 1024) * TAU)),
    a0 = r() * TAU,
    amp = Float32Array.from({ length: K * P.W * P.H })
  for (let k = 0; k < K; k++) {
    const a = a0 + (k / K) * TAU,
      x = A / 2 + cos(a) * A * (0.2 + r() * 0.14),
      y = 0.5 + sin(a) * (0.16 + r() * 0.3),
      d = new Uint16Array(P.W * P.H)
    for (let j = 0, o = 0; j < P.H; j++)
      for (let i = 0; i < P.W; i++, o++) {
        const q = hypot((i * P.s) / h - x, (j * P.s) / h - y)
        d[o] = ((q / L) * 1024) & 0xffff
        amp[k * d.length + o] = 0.3 / (0.55 + q * 0.9)
      }
    D.push(d)
  }
  const dust = film(env, vignette(0.3), 0.8)
  return (ctx, t) => {
    const g = env.grain * 0.26,
      m = P.px.length,
      ph = D.map((_, k) => 4096 * 1024 - floor(t * (0.16 + k * 0.012) * 1024))
    for (let o = 0; o < m; o++) {
      let v = 0.5
      for (let k = 0; k < K; k++) v += amp[k * m + o] * C[(D[k][o] + ph[k]) & 1023]
      v += P.J[o] * g
      P.px[o] = lut[v <= 0 ? 0 : v >= 1 ? 1023 : (v * 1023) | 0]
    }
    P.show(ctx)
    dust(ctx)
  }
}
/* magnets under paper: lines of force from pole to pole, with iron filings that turn to follow them */
export function magnet(env) {
  const { w, h, pal, r, U } = stage(env),
    K = 2 * (1 + floor(r() * 2)),
    S = min(w, h * 1.7),
    Z = Array.from({ length: K }, (_, i) => {
      const a = (i / K) * TAU + r() * 0.9
      return {
        x: w / 2 + cos(a) * w * (0.16 + r() * 0.13),
        y: h / 2 + sin(a) * h * (0.14 + r() * 0.2),
        q: i % 2 ? -1 : 1,
        p: r() * 9,
      }
    }),
    R = S * 0.052
  const s = 11.5 * U,
    G = []
  for (let y = -s / 2; y < h + s; y += s * 0.8)
    for (let x = -s / 2; x < w + s; x += s)
      G.push([x + (r() - 0.5) * s * 0.8, y + (r() - 0.5) * s * 0.7, r()])
  const back = sheet(
      env,
      (x) => {
        x.fillStyle = pal.flat[1]
        const a = r() < 0.5
        if (a) x.fillRect(w / 2, 0, w / 2, h)
        else x.fillRect(0, h / 2, w, h / 2)
      },
      1,
    ),
    dust = film(env, vignette(0.5), 0.9)
  return (ctx, t) => {
    back(ctx)
    const Q = Z.map((z, _i) => [
        z.x + S * 0.035 * sin(t * 0.21 + z.p),
        z.y + S * 0.03 * cos(t * 0.17 + z.p * 2),
        z.q,
      ]),
      f = (x, y) => {
        let u = 0,
          v = 0
        for (const [a, b, q] of Q) {
          const dx = x - a,
            dy = y - b,
            d = q / (dx * dx + dy * dy + 30)
          u += dx * d
          v += dy * d
        }
        return [u, v]
      }
    const B = [new Lines(), new Lines(), new Lines()]
    for (const [x, y, e] of G) {
      const [u, v] = f(x, y),
        m = hypot(u, v) + 1e-9,
        l = s * (0.3 + 0.24 * e),
        k = m * S
      B[k > 9 ? 2 : k > 4.5 ? 1 : 0].push(
        x - (u / m) * l,
        y - (v / m) * l,
        x + (u / m) * l,
        y + (v / m) * l,
      )
    }
    ctx.lineCap = "round"
    ctx.strokeStyle = pal.ink
    B.forEach((b, i) => {
      ctx.lineWidth = [0.7, 1.2, 1.9][i] * U
      b.stroke(ctx)
    })
    ctx.strokeStyle = pal.accent
    ctx.lineWidth = 1.5 * U
    Q.forEach(([a, b, q]) => {
      if (q < 0) return
      for (let i = 0; i < 18; i++) {
        const g = ((i + 0.5) / 18) * TAU
        let x = a + cos(g) * R,
          y = b + sin(g) * R
        ctx.beginPath()
        ctx.moveTo(x, y)
        for (let k = 0; k < 130; k++) {
          const [u, v] = f(x, y),
            m = hypot(u, v) + 1e-9,
            z = 7 * U
          const [u2, v2] = f(x + (u / m) * z * 0.5, y + (v / m) * z * 0.5),
            m2 = hypot(u2, v2) + 1e-9
          x += (u2 / m2) * z
          y += (v2 / m2) * z
          ctx.lineTo(x, y)
          if (
            x < -60 ||
            y < -60 ||
            x > w + 60 ||
            y > h + 60 ||
            Q.some((p) => p[2] < 0 && hypot(p[0] - x, p[1] - y) < R)
          )
            break
        }
        ctx.stroke()
      }
    })
    ctx.strokeStyle = pal.ink
    for (const [a, b, q] of Q) {
      disc(ctx, a, b, R, q > 0 ? pal.accent : pal.flat[2], 1.8 * U)
      ctx.lineWidth = 0.7 * U
      for (let i = 1; i < 6; i++) disc(ctx, a, b, R * (1 - i * 0.075), 0, 0.7 * U)
      const c = q > 0 ? pal.accent : pal.flat[2]
      ctx.save()
      ctx.strokeStyle = light(c) < 0.45 ? "#f6efe0" : "#1c1916"
      ctx.lineWidth = 3 * U
      seg(ctx, a - R * 0.32, b, a + R * 0.32, b)
      if (q > 0) seg(ctx, a, b - R * 0.32, a, b + R * 0.32)
      ctx.restore()
    }
    dust(ctx)
  }
}
/* wind: paths that never cross, along a field with no springs or drains. Short gusts run down them */
export function wind(env) {
  const { w, h, pal, r, n, U } = stage(env),
    gap = 6.6 * U,
    q = gap / 1.4,
    GW = ceil(w / q) + 22,
    GH = ceil(h / q) + 22,
    occ = new Int32Array(GW * GH).fill(-1),
    sc = 0.0034 / U,
    k = 1.5 + r(),
    lean = (r() - 0.5) * 1.2,
    L = []
  const f = (x, y) => {
      const e = 1.5,
        a = (n(x * sc, (y + e) * sc) - n(x * sc, (y - e) * sc)) * 300 * k,
        b = -(n((x + e) * sc, y * sc) - n((x - e) * sc, y * sc)) * 300 * k,
        u = a + 1.5,
        v = b + lean,
        m = hypot(u, v) + 1e-6
      return [u / m, v / m]
    },
    cell = (x, y) => {
      const i = floor(x / q) + 10,
        j = floor(y / q) + 10
      return i < 0 || j < 0 || i >= GW || j >= GH ? -2 : j * GW + i
    }
  for (let i = 0; i < 1500 && L.length < 420; i++) {
    const sx = r() * w,
      sy = r() * h,
      id = L.length
    if (occ[cell(sx, sy)] >= 0) continue
    const run = (d) => {
        const P = []
        let x = sx,
          y = sy
        for (let k = 0; k < 90; k++) {
          const [u, v] = f(x, y)
          x += u * d * 5 * U
          y += v * d * 5 * U
          const c = cell(x, y)
          if (c === -2 || (occ[c] >= 0 && occ[c] !== id)) break
          P.push([x, y])
        }
        return P
      },
      P = [...run(-1).reverse(), [sx, sy], ...run(1)]
    if (P.length < 14) continue
    for (const p of P)
      for (let a = -1; a < 2; a++)
        for (let b = -1; b < 2; b++) {
          const c = cell(p[0] + a * q * 0.8, p[1] + b * q * 0.8)
          if (c >= 0 && occ[c] < 0) occ[c] = id
        }
    const tone = n(sx * sc * 1.3 + 20, sy * sc * 1.3)
    L.push({
      P,
      c: tone > 0.24 ? 0 : tone > -0.08 ? 1 : 2,
      o: r() * 99,
      v: 9 + r() * 9,
      lw: 0.8 + r() * 1.6,
    })
  }
  const C = [pal.accent, pal.ink, light(pal.paper) > 0.5 ? pal.flat[2] : pal.flat[3]],
    back = sheet(env, (x) => {
      x.fillStyle = pal.flat[1]
      x.globalAlpha = 0.55
      for (let k = 0; k < 2; k++)
        disc(x, w * (0.2 + r() * 0.6), h * (0.2 + r() * 0.6), h * (0.24 + r() * 0.18), pal.flat[k])
      x.globalAlpha = 1
      for (const l of L) {
        x.strokeStyle = C[l.c]
        x.lineWidth = l.lw * U * 0.62
        soft(x, l.P)
        x.stroke()
      }
    }),
    dust = film(env, shadeNoise(n, 0.004, 0.35), 0.9)
  return (ctx, t) => {
    back(ctx)
    ctx.lineCap = "round"
    for (let c = 0; c < 3; c++) {
      ctx.strokeStyle = C[c]
      for (let z = 0; z < 2; z++) {
        ctx.lineWidth = (z ? 3.9 : 2.4) * U
        ctx.beginPath()
        for (const l of L) {
          if (l.c !== c) continue
          const M = l.P.length,
            e = (l.o + t * l.v) % (M + 26),
            a = max(0, e - (z ? 11 : 20)),
            b = min(M - 1, e)
          if (b - a < 1) continue
          ctx.moveTo(...l.P[ceil(a)])
          for (let i = ceil(a) + 1; i <= b; i++) ctx.lineTo(...l.P[i])
        }
        ctx.stroke()
      }
    }
    dust(ctx)
  }
}

/* ---------- tilings ---------- */
/* Truchet tiles: two quarter rings in opposite corners. Any turn still joins up, so the ribbons never break */
export function truchet(env) {
  const { w, h, pal, r, U } = stage(env),
    s = h / max(3, round(h / (74 * U))),
    M = ceil(w / s) + 1,
    N = round(h / s),
    ox = (w - M * s) / 2,
    T = [],
    n = noise(env.seed + 3),
    lines = 5,
    B = 0.4,
    cols = [pal.flat[0], pal.flat[1], pal.flat[2], pal.flat[3]]
  for (let j = 0; j < N; j++)
    for (let i = 0; i < M; i++)
      T.push({
        x: ox + (i + 0.5) * s,
        y: (j + 0.5) * s,
        a: r() < 0.5 ? 0 : 1,
        p: r() * 40,
        c: floor(clamp(n(i * 0.27, j * 0.27) * 1.1 + 0.5 + (r() - 0.5) * 0.35, 0, 0.99) * 4),
      })
  const tile = cols.map((c) =>
    layer(env, s, s, 2, (x) => {
      x.fillStyle = c
      x.fillRect(0, 0, s, s)
      const ink = light(pal.ink) > 0.5 ? "#1c1916" : pal.ink,
        face = light(pal.paper) > 0.5 ? pal.paper : pal.ink
      for (const [u, v] of [
        [0, 0],
        [s, s],
      ]) {
        x.strokeStyle = ink
        x.lineWidth = 0.5 * U
        for (let q = 0.07; q < 0.29; q += 0.055) disc(x, u, v, s * q, 0, 0.55 * U)
        disc(x, u, v, s * 0.5, 0, s * B + 2.4 * U)
        x.strokeStyle = face
        disc(x, u, v, s * 0.5, 0, s * B - 0.4 * U)
        x.strokeStyle = ink
        for (let k = 1; k < lines; k++)
          disc(
            x,
            u,
            v,
            s * (0.5 - B / 2 + (B * k) / lines),
            0,
            (k === 1 || k === lines - 1 ? 1.5 : 0.7) * U,
          )
      }
    }),
  )
  const dust = film(env, shadeNoise(n, 0.006, 0.4), 0.95)
  const under = cols.map((c) => mix(c, "#1c1210", 0.3))
  return (ctx, t) => {
    for (let pass = 0; pass < 2; pass++)
      for (const k of T) {
        const v = (t + k.p) / 20,
          f = v % 1,
          turn = f < 0.07 ? smooth(0, 0.07, f) : 1,
          moving = turn < 1
        if (moving !== !!pass) continue
        const a = k.a + floor(v) + turn
        if (moving) {
          ctx.fillStyle = under[k.c]
          ctx.fillRect(k.x - s / 2 - 0.3, k.y - s / 2 - 0.3, s + 0.6, s + 0.6)
        }
        ctx.save()
        ctx.translate(k.x, k.y)
        ctx.rotate(((a % 4) * PI) / 2)
        const z = s * (moving ? 1 - 0.29 * sin(turn * PI) : 1.004)
        ctx.drawImage(tile[k.c], -z / 2, -z / 2, z, z)
        ctx.restore()
      }
    dust(ctx)
  }
}
/* Penrose tiles: two rhombs that fill the plane and never repeat, cut smaller and smaller by the golden ratio */
export function penrose(env) {
  const g = stage(env),
    { w, h, pal, r, cx, cy, U } = g,
    far = hypot(w, h) * 0.66,
    phi = (1 + sqrt(5)) / 2,
    edge = 40 * U,
    k = ceil(Math.log(far / 0.8 / edge) / Math.log(phi)),
    D = edge * phi ** k
  let T = []
  for (let i = 0; i < 10; i++) {
    let b = [D * cos(((2 * i - 1) * PI) / 10), D * sin(((2 * i - 1) * PI) / 10)],
      c = [D * cos(((2 * i + 1) * PI) / 10), D * sin(((2 * i + 1) * PI) / 10)]
    if (i % 2) [b, c] = [c, b]
    T.push([0, [0, 0], b, c])
  }
  const on = (a, b) => [a[0] + (b[0] - a[0]) / phi, a[1] + (b[1] - a[1]) / phi]
  for (let i = 0; i < k; i++)
    T = T.flatMap(([q, a, b, c]) => {
      if (!q) {
        const p = on(a, b)
        return [
          [0, c, p, b],
          [1, p, c, a],
        ]
      }
      const m = on(b, a),
        p = on(b, c)
      return [
        [1, p, c, a],
        [1, m, p, b],
        [0, p, m, a],
      ]
    }).filter((t) => hypot(t[1][0], t[1][1]) < far + (D / phi ** i) * 1.7)
  /* pair the half tiles into whole rhombs */
  const seen = new Set(),
    P = []
  for (const [q, a, b, c] of T) {
    const x = b[0] + c[0],
      y = b[1] + c[1],
      id = `${round(x * 4)},${round(y * 4)}`
    if (seen.has(id)) continue
    seen.add(id)
    P.push({
      q,
      v: [a, b, [x - a[0], y - a[1]], c],
      x: x / 2,
      y: y / 2,
      d: hypot(x, y) / 2,
      a: atan2(y, x),
      o: ((round((atan2(a[1] - y / 2, a[0] - x / 2) / PI) * 5) % 5) + 5) % 5,
    })
  }
  const tone = (p) =>
    (p.q
      ? [pal.flat[0], pal.flat[0], pal.flat[3], pal.flat[0], pal.flat[3]]
      : [pal.flat[1], pal.flat[2], pal.flat[1], pal.paper, pal.flat[2]])[p.o]
  const all = turned(
    env,
    far * 2,
    (x) => {
      x.fillStyle = "#1c1916"
      x.fillRect(-far - 2, -far - 2, far * 2 + 4, far * 2 + 4)
      for (const p of P) {
        if (p.d > far + edge) continue
        const c = tone(p),
          [a, b, e, f] = p.v
        poly(x, p.v)
        x.fillStyle = c
        x.fill()
        x.save()
        x.clip()
        x.strokeStyle =
          light(c) < 0.4 ? mix(c, "#ffffff", 0.5) : light(pal.ink) > 0.5 ? "#1c1916" : pal.ink
        x.lineWidth = 0.6 * U
        for (let i = 1; i < 9; i++) {
          const u = i / 9
          seg(
            x,
            a[0] + (b[0] - a[0]) * u,
            a[1] + (b[1] - a[1]) * u,
            f[0] + (e[0] - f[0]) * u,
            f[1] + (e[1] - f[1]) * u,
          )
        }
        x.lineWidth = 1.7 * U
        for (const m of [a, e]) disc(x, ...m, edge * (p.q ? 0.24 : 0.36), 0, 1.7 * U)
        x.restore()
        x.strokeStyle = light(pal.ink) > 0.5 ? "#1c1916" : pal.ink
        x.lineWidth = 1.8 * U
        poly(x, p.v)
        x.stroke()
      }
    },
    1.5,
  )
  const dust = film(env, halo({ ...g, R: far }, 0.55, 0.2, 0.95), 0.9),
    a0 = r() * TAU,
    hot = P.filter((p) => p.q && p.d < far)
  return (ctx, t) => {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(a0 + t * 0.008)
    all(ctx)
    ctx.fillStyle = pal.accent
    const ph = t * 0.35
    for (const p of hot) {
      const e = sin(p.d / (edge * 2.6) - ph + 2.5 * sin(p.a * 5) * 0.12)
      if (e < 0.72) continue
      const z = min(0.66, (e - 0.72) * 4)
      ctx.beginPath()
      p.v.forEach((v, i) => {
        const x = p.x + (v[0] - p.x) * z,
          y = p.y + (v[1] - p.y) * z
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
      })
      ctx.fill()
    }
    ctx.restore()
    dust(ctx)
  }
}
/* star pattern: lines leave the middle of every edge at one angle and meet their neighbours. The angle opens and closes */
export function starwork(env) {
  const { w, h, pal, r, U } = stage(env),
    hex = r() < 0.4,
    e = (hex ? 58 : 50) * U,
    P = [],
    a0 = (r() - 0.5) * 0.5,
    far = hypot(w, h) / 2 + e * 2.5,
    ink = light(pal.ink) > 0.5 ? "#1c1916" : pal.ink,
    face = light(pal.paper) > 0.5 ? pal.paper : pal.ink
  const add = (x, y, n, R, a) => {
    if (hypot(x, y) < far) P.push({ x, y, n, m: R, a, o: hypot(x, y) })
  }
  /* octagons and squares, or twelve-sided shapes and triangles */
  if (!hex) {
    const d = e * (1 + sqrt(2))
    for (let j = -ceil(far / d); j <= far / d; j++)
      for (let i = -ceil(far / d); i <= far / d; i++) {
        add(i * d, j * d, 8, d / 2, 0)
        add((i + 0.5) * d, (j + 0.5) * d, 4, e / 2, PI / 4)
      }
  } else {
    const m = e / 2 / tan(PI / 12),
      d = 2 * m,
      q = e / 2 / tan(PI / 3)
    for (let j = -ceil(far / d) * 2; j <= (far / d) * 2; j++)
      for (let i = -ceil(far / d) * 2; i <= (far / d) * 2; i++) {
        const x = (i + j / 2) * d,
          y = j * d * sqrt(0.75)
        add(x, y, 12, m, 0)
        for (const s of [1, -1])
          add(x + d / 2, y + s * (d * sqrt(1 / 12)), 3, q, s > 0 ? PI * 1.5 : PI / 2)
      }
  }
  const back = pal.flat[2],
    cols = [pal.flat[0], pal.flat[1], pal.flat[3]],
    dust = film(env, vignette(0.5, 0.3 + r() * 0.4, 0.3 + r() * 0.4), 0.95)
  return (ctx, t) => {
    ctx.fillStyle = back
    ctx.fillRect(0, 0, w, h)
    ctx.save()
    ctx.translate(w / 2, h / 2)
    ctx.rotate(a0)
    ctx.lineJoin = "round"
    const S = P.map((p) => {
      const th = (hex ? 0.95 : 0.92) + 0.24 * sin(t * 0.22 - p.o * 0.004),
        T = tan(PI / p.n),
        V = [],
        s = (p.m * T) / (cos(th) + T * sin(th)),
        q = hypot(p.m - s * sin(th), s * cos(th))
      for (let i = 0; i < p.n; i++) {
        const a = p.a + (i / p.n) * TAU,
          b = a + PI / p.n
        V.push([p.x + cos(a) * p.m, p.y + sin(a) * p.m], [p.x + cos(b) * q, p.y + sin(b) * q])
      }
      p.in = q
      return V
    })
    P.forEach((p, i) => {
      poly(ctx, S[i])
      ctx.fillStyle = p.n > 4 ? cols[0] : cols[1]
      ctx.fill()
    })
    ctx.beginPath()
    for (const V of S) {
      V.forEach((v, i) => {
        if (i) ctx.lineTo(...v)
        else ctx.moveTo(...v)
      })
      ctx.closePath()
    }
    ctx.strokeStyle = ink
    ctx.lineWidth = 7.4 * U
    ctx.stroke()
    ctx.strokeStyle = face
    ctx.lineWidth = 4.8 * U
    ctx.stroke()
    ctx.strokeStyle = ink
    ctx.lineWidth = 0.7 * U
    ctx.stroke()
    P.forEach((p) => {
      if (p.n < 8) return
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.a + PI / p.n)
      const R = p.in * 0.74
      ctx.beginPath()
      for (let i = 0; i < p.n * 2; i++) {
        const q = i % 2 ? R * 0.62 : R,
          a = (i / p.n) * PI
        ctx.lineTo(cos(a) * q, sin(a) * q)
      }
      ctx.closePath()
      ctx.fillStyle = cols[2]
      ctx.fill()
      ctx.strokeStyle = ink
      ctx.lineWidth = 1 * U
      ctx.stroke()
      for (let i = 0; i < p.n; i++) {
        const a = (i / p.n) * TAU
        seg(ctx, 0, 0, cos(a) * R, sin(a) * R)
      }
      disc(ctx, 0, 0, R * 0.26, pal.accent, 1 * U)
      ctx.restore()
    })
    ctx.restore()
    dust(ctx)
  }
}
/* the hyperbolic plane in a disc: every tile is the same size in its own geometry, and the edge is infinitely far */
export function hyperbolic(env) {
  const g = stage(env, { size: 0.66 }),
    { w, h, pal, r, R, cx, cy, U } = g,
    [p, q] = [
      [5, 4],
      [6, 4],
      [4, 6],
      [8, 4],
    ][floor(r() * 4)],
    ch = (v) => Math.acosh(v),
    rin = ch(cos(PI / q) / sin(PI / p)),
    rout = ch(1 / (tan(PI / p) * tan(PI / q))),
    E = Math.tanh(rout / 2)
  /* moves are (a, b): z -> (a z + b) / (b* z + a*) */
  const mul = (m, k) => [
      m[0] * k[0] - m[1] * k[1] + m[2] * k[2] + m[3] * k[3],
      m[0] * k[1] + m[1] * k[0] - m[2] * k[3] + m[3] * k[2],
      m[0] * k[2] - m[1] * k[3] + m[2] * k[0] + m[3] * k[1],
      m[0] * k[3] + m[1] * k[2] - m[2] * k[1] + m[3] * k[0],
    ],
    turn = (a) => [cos(a / 2), sin(a / 2), 0, 0],
    slide = (d) => [Math.cosh(d / 2), 0, Math.sinh(d / 2), 0]
  const act = (m, x, y) => {
    const a = m[0] * x - m[1] * y + m[2],
      b = m[0] * y + m[1] * x + m[3],
      c = m[2] * x + m[3] * y + m[0],
      d = m[2] * y - m[3] * x - m[1],
      e = c * c + d * d
    return [(a * c + b * d) / e, (b * c - a * d) / e]
  }
  const gen = Array.from({ length: p }, (_, i) =>
      mul(mul(turn((i / p) * TAU), slide(2 * rin)), turn(PI)),
    ),
    T = [{ m: [1, 0, 0, 0], s: 0 }],
    seen = new Set(["0,0"])
  for (let i = 0; i < T.length && T.length < 700; i++)
    for (const k of gen) {
      const m = mul(T[i].m, k),
        c = act(m, 0, 0),
        id = `${round(c[0] * 900)},${round(c[1] * 900)}`
      if (hypot(...c) > 0.982 || seen.has(id)) continue
      seen.add(id)
      T.push({ m, s: 1 - T[i].s })
    }
  /* one tile's outline, walked along true straight lines (arcs in the disc) */
  const V = []
  for (let i = 0; i < p; i++) {
    const _a = ((i - 0.5) / p) * TAU,
      _b = ((i + 0.5) / p) * TAU,
      m = mul(turn((i / p) * TAU), slide(rin)),
      half = Math.tanh(Math.asinh(sin(PI / p) * Math.sinh(rout)) / 2)
    for (let k = 0; k < 6; k++) V.push(act(m, 0, half * (k / 3 - 1)))
  }
  const two = [
      pal.flat[0],
      light(pal.flat[1]) - light(pal.flat[0]) > 0.12 ||
      light(pal.flat[0]) - light(pal.flat[1]) > 0.12
        ? pal.flat[1]
        : pal.paper,
    ],
    ink = light(pal.ink) > 0.5 ? "#1c1916" : pal.ink
  const back = sheet(env, (x) => {
      x.fillStyle = pal.paper
      x.fillRect(0, 0, w, h)
      x.lineWidth = 0.6 * U
      const far = hypot(w, h)
      for (let q = R * 1.03; q < far; q += 6 * U)
        disc(x, cx, cy, q, 0, clamp(1.6 - (q - R) / (R * 0.5), 0.35, 1.6) * U)
      disc(x, cx, cy, R * 1.02, ink)
    }),
    dust = film(
      env,
      (S, W, H, s) => {
        for (let j = 0, i = 0; j < H; j++)
          for (let x = 0; x < W; x++, i++) {
            const q = hypot(x * s - cx, j * s - cy) / R
            S[i] = q > 1 ? 0.3 * smooth(1, 1.6, q) : 0.45 * smooth(0.45, 1, q)
          }
      },
      0.9,
    ),
    spin = r() * TAU
  return (ctx, t) => {
    back(ctx)
    ctx.save()
    ctx.translate(cx, cy)
    ctx.lineJoin = "round"
    const view = mul(
        mul(turn(t * 0.05 + spin), slide(0.55 + 0.35 * sin(t * 0.13))),
        turn(-t * 0.08),
      ),
      L = p * 6
    for (const k of T) {
      const m = mul(view, k.m),
        c = act(m, 0, 0),
        d = 1 - c[0] * c[0] - c[1] * c[1],
        z = d * R * E
      if (
        z < 2 ||
        abs(c[0] * R + cx - w / 2) > w / 2 + z * 1.5 ||
        abs(c[1] * R + cy - h / 2) > h / 2 + z * 1.5
      )
        continue
      const st = z > 34 * U ? 1 : z > 9 ? 2 : 3
      const rings = z > 60 * U ? 5 : z > 26 * U ? 3 : z > 12 * U ? 2 : 1
      for (let a = 0; a < rings; a++) {
        const f = 1 - a / rings
        ctx.beginPath()
        for (let i = 0; i < L; i += a ? min(3, st * (a > 1 ? 3 : 1)) : st) {
          const s = a ? f * (a % 2 && i % 6 === 0 ? 1 : a % 2 ? 0.86 : 1) : 1,
            v = act(m, V[i][0] * s, V[i][1] * s)
          i ? ctx.lineTo(v[0] * R, v[1] * R) : ctx.moveTo(v[0] * R, v[1] * R)
        }
        ctx.closePath()
        ctx.fillStyle = (a + k.s) % 2 ? two[0] : two[1]
        if (a === rings - 1 && a) ctx.fillStyle = k.s ? pal.accent : pal.flat[3]
        ctx.fill()
        ctx.strokeStyle = ink
        ctx.lineWidth = clamp(z / 34, 0.35, 1.7) * U * (a ? 0.7 : 1)
        ctx.stroke()
      }
    }
    ctx.strokeStyle = ink
    disc(ctx, 0, 0, R, 0, 3 * U)
    ctx.restore()
    dust(ctx)
  }
}

/* ---------- chaos ---------- */
/* Lorenz's weather: three small equations whose path never settles and never repeats, turned in space */
export function lorenz(env) {
  const g = stage(env),
    { w, h, pal, r, R, cx, cy, U } = g,
    N = 5200,
    P = new Float32Array(N * 3)
  let x = 1 + r(),
    y = r(),
    z = 20 + r() * 9
  for (let i = -600; i < N; i++) {
    for (let k = 0; k < 2; k++) {
      const d = 0.0048,
        a = 10 * (y - x),
        b = x * (28 - z) - y,
        c = x * y - (8 / 3) * z,
        x2 = x + (a * d) / 2,
        y2 = y + (b * d) / 2,
        z2 = z + (c * d) / 2
      x += 10 * (y2 - x2) * d
      y += (x2 * (28 - z2) - y2) * d
      z += (x2 * y2 - (8 / 3) * z2) * d
    }
    if (i >= 0) P.set([x, y, z - 25], i * 3)
  }
  const back = sheet(
      env,
      (x) => {
        const a = r() < 0.5
        x.fillStyle = pal.flat[1]
        x.fillRect(0, a ? cy + R * 0.32 : 0, w, a ? h : cy - R * 0.1)
        disc(x, cx + (r() - 0.5) * R * 0.5, cy, R * 0.52, pal.flat[0])
        x.lineWidth = 0.5 * U
        x.globalAlpha = 0.6
        for (let y = 5; y < h; y += 5.5 * U) seg(x, 0, y, w, y)
      },
      1.5,
    ),
    dust = film(env, halo(g, 0.5, 0.5, 1.6), 0.9),
    a0 = r() * 0.9 - 0.45,
    k = (R * 0.84) / 27,
    sx = min(1.35, (w * 0.46) / R)
  return (ctx, t) => {
    back(ctx)
    ctx.save()
    ctx.translate(cx, cy)
    ctx.lineJoin = "round"
    const a = a0 + 0.5 * sin(t * 0.09),
      c = cos(a),
      s = sin(a),
      X = new Float32Array(N),
      Y = new Float32Array(N)
    for (let i = 0; i < N; i++) {
      X[i] = (P[i * 3] * c + P[i * 3 + 1] * s * 0.8) * k * sx
      Y[i] = -(P[i * 3 + 2] * 0.94 + (P[i * 3 + 1] * c - P[i * 3] * s) * 0.2) * k * 0.78
    }
    for (const [i0, i1, col, lw] of [
      [0, N * 0.55, pal.ink, 0.7],
      [N * 0.55, N * 0.8, pal.accent, 0.95],
      [N * 0.8, N, pal.ink, 0.95],
    ]) {
      ctx.strokeStyle = col
      ctx.lineWidth = lw * U
      ctx.beginPath()
      for (let i = floor(i0); i < i1; i++) {
        ctx.lineTo(X[i], Y[i])
        if (i % 60 === 59) {
          ctx.stroke()
          ctx.beginPath()
          ctx.moveTo(X[i], Y[i])
        }
      }
      ctx.stroke()
    }
    ctx.strokeStyle = pal.ink
    for (let j = 0; j < 3; j++) {
      const e = floor((t * 34 + j * 1700) % (N - 60))
      ctx.lineCap = "round"
      ctx.strokeStyle = light(pal.paper) > 0.5 ? pal.paper : pal.ink
      ctx.lineWidth = 3 * U
      ctx.beginPath()
      for (let i = e; i < e + 44; i++) ctx.lineTo(X[i], Y[i])
      ctx.stroke()
      ctx.strokeStyle = "#1c1916"
      disc(ctx, X[e + 44], Y[e + 44], 5.4 * U, [pal.accent, pal.flat[3], pal.flat[2]][j], 1.4 * U)
    }
    ctx.restore()
    dust(ctx)
  }
}
/* silk: a million landings of one hopping point (the Clifford map), counted like exposures on a photographic plate */
export function silk(env) {
  const { pal, r } = stage(env),
    P = pixels(env, 3.6e5),
    { W, H } = P,
    D = new Float32Array(W * H),
    hop = (q, x, y) => [sin(q[0] * y) + q[2] * cos(q[0] * x), sin(q[1] * x) + q[3] * cos(q[1] * y)]
  let best,
    top = -1
  /* try a few settings and keep the one that spreads widest */
  for (let k = 0; k < 40; k++) {
    const s = () => (r() < 0.5 ? -1 : 1),
      q = [
        s() * (1.35 + r() * 0.6),
        s() * (1.35 + r() * 0.6),
        s() * (0.4 + r() * 0.8),
        s() * (0.4 + r() * 0.8),
      ],
      B = new Uint8Array(1600)
    let x = 0.1,
      y = 0.1,
      n = 0
    for (let i = 0; i < 3000; i++) {
      ;[x, y] = hop(q, x, y)
      const o = floor((x / 2.4 / 2 + 0.5) * 40) * 40 + floor((y / 2.4 / 2 + 0.5) * 40)
      if (!B[o]) {
        B[o] = 1
        n++
      }
    }
    if (n > top) {
      top = n
      best = q
    }
  }
  const [a, b, c, d] = best,
    tilt = r() * TAU,
    ct = cos(tilt),
    st = sin(tilt),
    k = (max(W, H * 1.35) * 0.62) / 2.2,
    kx = W / 2,
    ky = H / 2
  let x = 0.1,
    y = 0.1,
    big = 0
  const at = (x, y) => [kx + (x * ct - y * st) * k, ky + (x * st + y * ct) * k * 0.72]
  for (let i = 0; i < 1.5e6; i++) {
    const u = sin(a * y) + c * cos(a * x)
    y = sin(b * x) + d * cos(b * y)
    x = u
    const X = (kx + (x * ct - y * st) * k) | 0,
      Y = (ky + (x * st + y * ct) * k * 0.72) | 0
    if (X > 0 && Y > 0 && X < W && Y < H) {
      const v = ++D[Y * W + X]
      if (v > big) big = v
    }
  }
  const lg = 1 / Math.log(1 + big * 0.35),
    stops =
      light(pal.paper) > 0.5
        ? [pal.paper, pal.flat[1], pal.flat[0], pal.ink]
        : [pal.paper, pal.flat[0], pal.accent, pal.ink],
    lut = packs(stops)
  for (let i = 0; i < D.length; i++) D[i] = Math.log(1 + D[i]) * lg * 1.06
  const dust = film(env, vignette(0.35), 0.85),
    M = 5200
  let kept = -1
  return (ctx, t) => {
    if (kept !== env.grain) {
      kept = env.grain
      for (let i = 0; i < D.length; i++) {
        const v = D[i] + P.J[i] * 0.16 * kept * (0.35 + D[i])
        P.px[i] = lut[v <= 0 ? 0 : v >= 1 ? 1023 : (v * 1023) | 0]
      }
    }
    P.show(ctx)
    const s = P.s,
      e = 0.02 * sin(t * 0.21),
      z = max(1, s) * 1.05,
      q = [a + e, b - e * 0.7, c, d]
    let x = 0.1,
      y = 0.1
    ctx.fillStyle = light(pal.paper) > 0.5 ? pal.accent : pal.flat[3]
    ctx.beginPath()
    for (let i = 0; i < M; i++) {
      ;[x, y] = hop(q, x, y)
      if (i < 20) continue
      const p = at(x, y)
      ctx.rect(p[0] * s, p[1] * s, z, z)
    }
    ctx.fill()
    dust(ctx)
  }
}
/* cascade: x becomes r x (1 - x). Turn r up and one answer splits into two, four, eight, then chaos, with calm windows */
export function cascade(env) {
  const { w, h, pal, r, U } = stage(env),
    P = pixels(env, 3.6e5),
    { W, H } = P,
    a = 2.85 + r() * 0.3,
    b = 4 - r() * 0.06,
    flip = r() < 0.5,
    down = r() < 0.5,
    lut = packs(
      light(pal.paper) > 0.5
        ? [pal.paper, pal.flat[1], pal.flat[0], pal.ink, pal.ink]
        : [pal.paper, pal.flat[0], pal.accent, pal.ink, pal.ink],
    ),
    rate = (u) => a + (b - a) * (1 - (1 - (flip ? 1 - u : u)) ** 1.5),
    Yof = (v) => (down ? v : 1 - v) * 0.92 + 0.04,
    D = new Float32Array(W * H)
  for (let i = 0; i < W; i++) {
    const q = rate((i + 0.5) / W)
    let x = 0.4 + i * 1e-4
    for (let k = 0; k < 260; k++) x = q * x * (1 - x)
    for (let k = 0; k < 900; k++) {
      x = q * x * (1 - x)
      D[floor(Yof(x) * H) * W + i] += 1
    }
  }
  let kept = -1
  const dust = film(env, null, 0.85)
  return (ctx, t) => {
    if (kept !== env.grain) {
      kept = env.grain
      for (let j = 0, o = 0; j < H; j++)
        for (let i = 0; i < W; i++, o++) {
          const v = D[o]
            ? clamp(0.18 + (Math.log(1 + D[o]) / Math.log(60)) * 0.85)
            : 0.02 + 0.2 * smooth(0.2, 1, flip ? 1 - i / W : i / W) * (0.4 + j / H)
          P.px[o] = lut[floor(clamp(v + P.J[o] * 0.2 * kept, 0, 0.999) * 1024)]
        }
    }
    P.show(ctx)
    /* a needle walks along r; its beads are the answers there, joined by the hops between them */
    const u = 0.5 + 0.44 * sin(t * 0.07 + 0.9),
      q = rate(u),
      X = u * w,
      Q = []
    let x = 0.4
    for (let k = 0; k < 400; k++) x = q * x * (1 - x)
    for (let k = 0; k < 24; k++) {
      x = q * x * (1 - x)
      Q.push(Yof(x) * h)
    }
    ctx.strokeStyle = pal.ink
    ctx.lineWidth = 1.2 * U
    seg(ctx, X, 0, X, h)
    ctx.lineWidth = 0.8 * U
    for (let k = 1; k < 9; k++) {
      ctx.beginPath()
      ctx.ellipse(
        X,
        (Q[k] + Q[k - 1]) / 2,
        abs(Q[k] - Q[k - 1]) * 0.24,
        abs(Q[k] - Q[k - 1]) / 2,
        0,
        (k % 2 ? -PI : 0) / 2 + (k % 2 ? 0 : PI / 2),
        (k % 2 ? PI : 0) / 2 + (k % 2 ? 0 : PI * 1.5),
      )
      ctx.stroke()
    }
    ctx.strokeStyle = "#1c1916"
    for (const y of Q) disc(ctx, X, y, 4.2 * U, pal.accent, 1.2 * U)
    dust(ctx)
  }
}

/* colours for all of the maths families */
const TONES = {
  Straw: {
    paper: "#f3ead0",
    ink: "#1a1814",
    accent: "#c4522b",
    flat: ["#ecc95f", "#e5d6ae", "#8ba6c0", "#d9793f"],
  },
  Slate: {
    paper: "#e6e8e2",
    ink: "#141c26",
    accent: "#d98032",
    flat: ["#8ba6c0", "#c6d2d8", "#34517f", "#e3b04a"],
  },
  Rust: {
    paper: "#f0e2cc",
    ink: "#221510",
    accent: "#2f4d6e",
    flat: ["#cf6a3f", "#e8b98a", "#8f3a1e", "#ecc67c"],
  },
  Night: {
    paper: "#18202b",
    ink: "#eadfc6",
    accent: "#e0783c",
    flat: ["#2c4464", "#24332f", "#3d5a52", "#d8a95a"],
  },
  Kelp: {
    paper: "#e2e6c8",
    ink: "#0d2420",
    accent: "#e07a3a",
    flat: ["#5c9276", "#a6c49a", "#1f5246", "#e3b85c"],
  },
  Madder: {
    paper: "#f3d9c4",
    ink: "#36090f",
    accent: "#c9a227",
    flat: ["#b8323a", "#e58a6c", "#6b1420", "#eebf8a"],
  },
  Dusk: {
    paper: "#2b1a30",
    ink: "#f3d3bd",
    accent: "#eb8a5e",
    flat: ["#6d3a63", "#40264a", "#a9577a", "#e6b35a"],
  },
}
export const tones = (...k) => Object.fromEntries(k.map((n) => [n, TONES[n]]))
