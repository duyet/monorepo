/* The shared toolbox: seeded random numbers, noise, colour, small drawing helpers and film grain. */
export const { PI, sin, cos, tan, atan2, min, max, abs, floor, ceil, round, hypot, sqrt } = Math
export const TAU = PI * 2
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v)),
  smooth = (a, b, v) => {
    v = clamp((v - a) / (b - a))
    return v * v * (3 - 2 * v)
  }

/* ---------- seeded random, noise, colour ---------- */
export const rng = (a) => () => {
  a = (a + 0x6d2b79f5) | 0
  let t = Math.imul(a ^ (a >>> 15), 1 | a)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
/* gradient noise in 3D, about -1 to 1; leave z out for 2D */
export function noise(seed) {
  const r = rng(seed * 7919 + 17),
    p = new Uint8Array(512),
    g = []
  for (let i = 0; i < 256; i++) {
    p[i] = i
    const z = r() * 2 - 1,
      a = r() * TAU,
      s = sqrt(1 - z * z)
    g.push(cos(a) * s, sin(a) * s, z)
  }
  for (let i = 255; i > 0; i--) {
    const j = floor(r() * (i + 1)),
      t = p[i]
    p[i] = p[j]
    p[j] = t
  }
  for (let i = 0; i < 256; i++) p[i + 256] = p[i]
  const f = (t) => t * t * t * (t * (t * 6 - 15) + 10)
  return (x, y, z = 0.37) => {
    const X = floor(x),
      Y = floor(y),
      Z = floor(z)
    x -= X
    y -= Y
    z -= Z
    const u = f(x),
      v = f(y),
      w = f(z)
    let s = 0
    for (let c = 0; c < 8; c++) {
      const i = c & 1,
        j = (c >> 1) & 1,
        k = c >> 2,
        h = p[p[p[(X + i) & 255] + ((Y + j) & 255)] + ((Z + k) & 255)] * 3
      s +=
        (i ? u : 1 - u) *
        (j ? v : 1 - v) *
        (k ? w : 1 - w) *
        (g[h] * (x - i) + g[h + 1] * (y - j) + g[h + 2] * (z - k))
    }
    return s * 1.7
  }
}
export const fbm = (n, x, y, o = 3) => {
  let s = 0,
    a = 0.6
  for (let i = 0; i < o; i++) {
    s += a * n(x, y)
    x = x * 2.03 + 11
    y *= 2.03
    a *= 0.5
  }
  return s
}
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
export const mix = (a, b, t) => {
  const x = rgb(a),
    y = rgb(b)
  return (
    "#" +
    x
      .map((v, i) =>
        round(v + (y[i] - v) * clamp(t))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  )
}
export const ramp = (cs, t) => {
  t = clamp(t, 0, 0.9999) * (cs.length - 1)
  return mix(cs[floor(t)], cs[floor(t) + 1], t % 1)
}
export const alpha = (h, a) => `rgba(${rgb(h)},${a})`

/* ---------- shared drawing helpers ---------- */
export const layer = (env, w, h, k, f) => {
  const c = env.canvas(max(1, ceil(w * k)), max(1, ceil(h * k))),
    x = c.getContext("2d")
  x.scale(k, k)
  f(x, c)
  return c
}
export const disc = (x, u, v, r, fill, line) => {
  x.beginPath()
  x.arc(u, v, max(0, r), 0, TAU)
  if (fill) {
    x.fillStyle = fill
    x.fill()
  }
  if (line) {
    x.lineWidth = line
    x.stroke()
  }
}
export const poly = (x, p, close = true) => {
  x.beginPath()
  p.forEach((q, i) => {
    if (i) x.lineTo(q[0], q[1])
    else x.moveTo(q[0], q[1])
  })
  if (close) x.closePath()
}
export const seg = (x, a, b, c, d) => {
  x.beginPath()
  x.moveTo(a, b)
  x.lineTo(c, d)
  x.stroke()
}
/* a smooth curve through the middle of each pair of points */
export const soft = (x, p, close) => {
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    L = p.length
  x.beginPath()
  if (close) {
    x.moveTo(...m(p[L - 1], p[0]))
    p.forEach((q, i) => {
      x.quadraticCurveTo(q[0], q[1], ...m(q, p[(i + 1) % L]))
    })
    x.closePath()
  } else {
    x.moveTo(...p[0])
    for (let i = 1; i < L - 1; i++) x.quadraticCurveTo(...p[i], ...m(p[i], p[i + 1]))
    x.lineTo(...p[L - 1])
  }
}

/* Film grain. Fine and clumped specks over everything, plus a stipple that shades: shade(S, W, H) fills S with 0..1, more = darker.
   Built once at one speck per CSS pixel and redrawn unsmoothed, so it stays crisp on dense screens. */
export function film(env, shade, k = 1) {
  let built = -1,
    c
  return (ctx) => {
    const G = env.grain
    if (G <= 0) return
    if (built !== G) {
      built = G
      const s = max(1, sqrt((env.w * env.h) / 1.1e6)),
        W = ceil(env.w / s),
        H = ceil(env.h / s),
        r = rng(env.seed + 99),
        S = new Float32Array(W * H)
      shade?.(S, W, H, s)
      c ||= env.canvas(W, H)
      const x = c.getContext("2d"),
        d = x.createImageData(W, H),
        D = d.data,
        B = new Float32Array((W >> 1) + 2),
        [R, Q, U] = rgb(env.pal.speck || "#140d08")
      for (let j = 0, i = 0; j < H; j++) {
        if (!(j & 1)) for (let u = 0; u < B.length; u++) B[u] = r() - 0.5
        for (let u = 0; u < W; u++, i++) {
          const v = (r() - 0.5) * 1.25 + (r() - 0.5) * 0.55 + B[u >> 1] * 0.75,
            o = i * 4,
            dark = v < 0
          let a = abs(v) * G * 0.62 * k
          if (S[i] > 0 && r() < S[i] * (0.35 + G * 0.5)) {
            a = 0.32 + G * 0.42
            D[o] = R
            D[o + 1] = Q
            D[o + 2] = U
          } else if (dark) {
            D[o] = R
            D[o + 1] = Q
            D[o + 2] = U
          } else {
            D[o] = 255
            D[o + 1] = 250
            D[o + 2] = 238
            if (v > 0.93) a = 0.25 + G * 0.5
          }
          D[o + 3] = min(1, a) * 255
        }
      }
      x.putImageData(d, 0, 0)
      c.s = s
    }
    ctx.save()
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(c, 0, 0, c.width * c.s, c.height * c.s)
    ctx.restore()
  }
}
export const vignette =
  (k, u = 0.5, v = 0.5) =>
  (S, W, H) => {
    const q = max(W, H) * 0.72
    for (let j = 0, i = 0; j < H; j++)
      for (let x = 0; x < W; x++, i++)
        S[i] = k * smooth(0.35, 1.15, hypot(x - W * u, j - H * v) / q)
  }
