/* art-patterns.js: seeded, animated canvas art with film grain. One ES module, no dependencies, no build step.

   import { draw, PATTERNS } from "./art-patterns.js"
   const stop = draw(canvas, { pattern: "dial", variant: "astrolabe", seed: 7, palette: "Straw", grain: 0.6, animate: true })
   stop()

   The canvas needs a CSS size (e.g. width:100%; height:320px; display:block). The drawing fills it and follows resizes.
   pattern  "cells" | "dial" | "grain" | "collage" | "curve" | "growth" | "field" | "tiling" | "chaos"
   variant  a key of PATTERNS[pattern].variants (default: the first one)
   palette  a key of PATTERNS[pattern].palettes, or an object with the same fields (default: the first one)
   seed     any whole number; the same seed, size and options give the same picture
   grain    0 (none) to 1 (heavy), default 0.6
   animate  default true. Stays still under prefers-reduced-motion, and pauses off screen and in hidden tabs.
   Also accepted: time (seconds, the still frame), card ({x,y,w,h} of an element on top; dials centre behind it), font (dial numerals).
   Mark a decorative canvas aria-hidden="true".

   create(options) is the part below draw(): it takes { w, h, createCanvas, ...options } and returns
   { frame(ctx, t), setGrain(n) }, so it also runs in Node with any canvas library. Written for this project; no third-party code. */

const { PI, sin, cos, tan, atan2, min, max, abs, floor, ceil, round, hypot, sqrt } = Math, TAU = PI * 2
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v) }

/* ---------- seeded random, noise, colour ---------- */
const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
/* gradient noise in 3D, about -1 to 1; leave z out for 2D */
function noise(seed) {
  const r = rng(seed * 7919 + 17), p = new Uint8Array(512), g = []
  for (let i = 0; i < 256; i++) { p[i] = i; const z = r() * 2 - 1, a = r() * TAU, s = sqrt(1 - z * z); g.push(cos(a) * s, sin(a) * s, z) }
  for (let i = 255; i > 0; i--) { const j = floor(r() * (i + 1)), t = p[i]; p[i] = p[j]; p[j] = t }
  for (let i = 0; i < 256; i++) p[i + 256] = p[i]
  const f = (t) => t * t * t * (t * (t * 6 - 15) + 10)
  return (x, y, z = 0.37) => {
    const X = floor(x), Y = floor(y), Z = floor(z); x -= X; y -= Y; z -= Z
    const u = f(x), v = f(y), w = f(z); let s = 0
    for (let c = 0; c < 8; c++) { const i = c & 1, j = (c >> 1) & 1, k = c >> 2, h = p[p[p[(X + i) & 255] + ((Y + j) & 255)] + ((Z + k) & 255)] * 3
      s += (i ? u : 1 - u) * (j ? v : 1 - v) * (k ? w : 1 - w) * (g[h] * (x - i) + g[h + 1] * (y - j) + g[h + 2] * (z - k)) }
    return s * 1.7
  }
}
const fbm = (n, x, y, o = 3) => { let s = 0, a = 0.6; for (let i = 0; i < o; i++) { s += a * n(x, y); x = x * 2.03 + 11; y *= 2.03; a *= 0.5 } return s }
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return "#" + x.map((v, i) => round(v + (y[i] - v) * clamp(t)).toString(16).padStart(2, "0")).join("") }
const ramp = (cs, t) => { t = clamp(t, 0, 0.9999) * (cs.length - 1); return mix(cs[floor(t)], cs[floor(t) + 1], t % 1) }
const alpha = (h, a) => `rgba(${rgb(h)},${a})`

/* ---------- shared drawing helpers ---------- */
const layer = (env, w, h, k, f) => { const c = env.canvas(max(1, ceil(w * k)), max(1, ceil(h * k))), x = c.getContext("2d"); x.scale(k, k); f(x, c); return c }
const disc = (x, u, v, r, fill, line) => { x.beginPath(); x.arc(u, v, max(0, r), 0, TAU); if (fill) { x.fillStyle = fill; x.fill() } if (line) { x.lineWidth = line; x.stroke() } }
const poly = (x, p, close = true) => { x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); if (close) x.closePath() }
const seg = (x, a, b, c, d) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke() }
/* a smooth curve through the middle of each pair of points */
const soft = (x, p, close) => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = p.length; x.beginPath()
  if (close) { x.moveTo(...m(p[L - 1], p[0])); p.forEach((q, i) => x.quadraticCurveTo(q[0], q[1], ...m(q, p[(i + 1) % L]))); x.closePath() }
  else { x.moveTo(...p[0]); for (let i = 1; i < L - 1; i++) x.quadraticCurveTo(...p[i], ...m(p[i], p[i + 1])); x.lineTo(...p[L - 1]) } }

/* Film grain. Fine and clumped specks over everything, plus a stipple that shades: shade(S, W, H) fills S with 0..1, more = darker.
   Built once at one speck per CSS pixel and redrawn unsmoothed, so it stays crisp on dense screens. */
function film(env, shade, k = 1) {
  let built = -1, c
  return (ctx) => {
    const G = env.grain; if (G <= 0) return
    if (built !== G) {
      built = G; const s = max(1, sqrt((env.w * env.h) / 1.1e6)), W = ceil(env.w / s), H = ceil(env.h / s), r = rng(env.seed + 99), S = new Float32Array(W * H); shade?.(S, W, H, s)
      c ||= env.canvas(W, H); const x = c.getContext("2d"), d = x.createImageData(W, H), D = d.data, B = new Float32Array((W >> 1) + 2), [R, Q, U] = rgb(env.pal.speck || "#140d08")
      for (let j = 0, i = 0; j < H; j++) { if (!(j & 1)) for (let u = 0; u < B.length; u++) B[u] = r() - 0.5
        for (let u = 0; u < W; u++, i++) { const v = (r() - 0.5) * 1.25 + (r() - 0.5) * 0.55 + B[u >> 1] * 0.75, o = i * 4, dark = v < 0; let a = abs(v) * G * 0.62 * k
          if (S[i] > 0 && r() < S[i] * (0.35 + G * 0.5)) { a = 0.32 + G * 0.42; D[o] = R; D[o + 1] = Q; D[o + 2] = U } else if (dark) { D[o] = R; D[o + 1] = Q; D[o + 2] = U } else { D[o] = 255; D[o + 1] = 250; D[o + 2] = 238; if (v > 0.93) a = 0.25 + G * 0.5 }
          D[o + 3] = min(1, a) * 255 } }
      x.putImageData(d, 0, 0); c.s = s
    }
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(c, 0, 0, c.width * c.s, c.height * c.s); ctx.restore()
  }
}
const vignette = (k, u = 0.5, v = 0.5) => (S, W, H) => { const q = max(W, H) * 0.72; for (let j = 0, i = 0; j < H; j++) for (let x = 0; x < W; x++, i++) S[i] = k * smooth(0.35, 1.15, hypot(x - W * u, j - H * v) / q) }

/* ====================  CELLS  ==================== */
/* Voronoi cells by clipping against near neighbours, which stay the same while the points drift */
function mesh(P, reach) {
  const g = new Map(), key = (x, y) => floor(x / reach) * 4096 + floor(y / reach); P.forEach((p, i) => { const k = key(p[0], p[1]); g.has(k) ? g.get(k).push(i) : g.set(k, [i]) })
  const near = P.map((p, i) => { const l = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const j of g.get(key(p[0] + a * reach, p[1] + b * reach)) || []) if (j !== i) l.push([hypot(P[j][0] - p[0], P[j][1] - p[1]), j]); return l.sort((a, b) => a[0] - b[0]).slice(0, 26) })
  return (Q, i) => { const [cx, cy] = Q[i]; let c = [[cx - reach, cy - reach], [cx + reach, cy - reach], [cx + reach, cy + reach], [cx - reach, cy + reach]]
    let seen = 0; for (const [d, j] of near[i]) { if (++seen % 4 === 0) { let m = 0; for (const q of c) m = max(m, hypot(q[0] - cx, q[1] - cy)); if (d > 2 * m + 24) break } const dx = Q[j][0] - cx, dy = Q[j][1] - cy, m = (dx * dx + dy * dy) / 2, out = []; let a = c[c.length - 1], da = (a[0] - cx) * dx + (a[1] - cy) * dy - m
      for (const b of c) { const db = (b[0] - cx) * dx + (b[1] - cy) * dy - m; if (da * db < 0) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) } if (db <= 0) out.push(b); a = b; da = db }
      if (out.length > 2) c = out }
    return c }
}
const scatter = (r, w, h, m, gap, tries) => { const P = [], G = 8, g = new Map(); let big = 0
  for (let i = 0; i < tries; i++) { const x = -m + r() * (w + 2 * m), y = -m + r() * (h + 2 * m), d = gap(x, y); big = max(big, d); const k = ceil(big / G / 4), X = floor(x / G / 4), Y = floor(y / G / 4); let ok = true
    for (let a = -k; a <= k && ok; a++) for (let b = -k; b <= k && ok; b++) for (const p of g.get((X + a) * 4096 + Y + b) || []) if (hypot(p[0] - x, p[1] - y) < d) { ok = false; break }
    if (ok) { P.push([x, y]); const q = X * 4096 + Y; g.has(q) ? g.get(q).push([x, y]) : g.set(q, [[x, y]]) } }
  return P }
const relax = (P, reach, n, k) => { for (; n--; ) { const cell = mesh(P, reach), M = P.map((_, i) => { const c = cell(P, i); return [c.reduce((s, q) => s + q[0], 0) / c.length, c.reduce((s, q) => s + q[1], 0) / c.length] }); P.forEach((p, i) => { p[0] += (M[i][0] - p[0]) * k; p[1] += (M[i][1] - p[1]) * k }) } return P }
/* pull a cell in from its neighbours and round its corners */
const shrink = (c, cx, cy, gap) => c.map(([x, y]) => { const d = hypot(x - cx, y - cy) || 1, k = max(0.2, 1 - gap / d); return [cx + (x - cx) * k, cy + (y - cy) * k] })
const rounded = (x, q, r) => { q = q.filter((a, j) => { const b = q[(j + 1) % q.length]; return hypot(a[0] - b[0], a[1] - b[1]) > 2.5 }); const L = q.length; if (L < 3) return false; const a = q[L - 1], b = q[0]; x.beginPath(); x.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
  for (let j = 0; j < L; j++) { const o = q[j], e = q[(j + 1) % L]; x.arcTo(o[0], o[1], (o[0] + e[0]) / 2, (o[1] + e[1]) / 2, min(r, hypot(o[0] - e[0], o[1] - e[1]) * 0.45)) } x.closePath(); return true }
/* ragged dye: thresholded noise, darker where two stains overlap */
const dye = (env, n, k = 1) => layer(env, env.w / 1.6, env.h / 1.6, 1, (x, c) => { const W = c.width, H = c.height, d = x.createImageData(W, H), [R, G, B] = rgb(env.pal.stain)
  for (let j = 0, o = 0; j < H; j++) for (let i = 0; i < W; i++, o += 4) { const u = i * 1.6, v = j * 1.6, e = n(u * 0.05, v * 0.05) * 0.06 + n(u * 0.14, v * 0.14) * 0.05, a = fbm(n, u * 0.0042 + 40, v * 0.0056, 2) + e, b = fbm(n, u * 0.005 - 70, v * 0.006, 2) + e
    d.data[o] = R; d.data[o + 1] = G; d.data[o + 2] = B; d.data[o + 3] = ((a > 0.05 ? 96 : 0) + (b > 0.1 ? 78 : 0)) * k }
  x.putImageData(d, 0, 0) })
const shadeNoise = (n, f, k) => (S, W, H, s) => { for (let j = 0, i = 0; j < H; j++) for (let x = 0; x < W; x++, i++) { if (i % 3 && x) { S[i] = S[i - 1]; continue } S[i] = k * smooth(-0.1, 0.6, n(x * s * f, j * s * f * 1.3, 5.5)) } }

function tissue(env) {
  const { w, h, seed, pal } = env, r = rng(seed), n = noise(seed + 1), size = clamp(24 + w * 0.024, 26, 50)
  const P = relax(scatter(r, w, h, 60, (x, y) => size * (0.5 + 0.8 * smooth(-0.6, 0.6, n(x * 0.006, y * 0.006))), ((w + 120) * (h + 120)) / (size * size) * 2.6), size * 2.6, 2, 0.42), cell = mesh(P, size * 2.8), Q = P.map((p) => [...p])
  const S = P.map((p) => { const t = fbm(n, p[0] * 0.005 + 9, p[1] * 0.007, 2) * 0.95 + 0.54 + (r() - 0.5) * 0.24; return { fill: ramp(pal.tissue, t), lit: ramp(pal.tissue, t + 0.3), core: ramp(pal.tissue, t - 0.42), nuc: r() < 0.42 ? [r() - 0.5, r() - 0.5, r() * PI] : 0, spot: r() < 0.085, a: r() * 99 } })
  const stain = dye(env, n), dust = film(env, shadeNoise(n, 0.006, 0.26))
  return (ctx, t) => {
    ctx.fillStyle = pal.wall; ctx.fillRect(0, 0, w, h)
    P.forEach((p, i) => { Q[i][0] = p[0] + n(p[0] * 0.009, p[1] * 0.009, t * 0.1) * 11; Q[i][1] = p[1] + n(p[0] * 0.009 + 50, p[1] * 0.009, t * 0.1) * 11 })
    for (let i = 0; i < P.length; i++) { const s = S[i], [cx, cy] = Q[i], q = shrink(cell(Q, i), cx, cy, 1.7); if (!rounded(ctx, q, 7)) continue
      ctx.fillStyle = s.fill; ctx.fill(); ctx.strokeStyle = alpha(s.lit, 0.32); ctx.lineWidth = 2.6; ctx.stroke()
      if (s.spot) { const [ox, oy] = q[0], R = size * (0.95 + 0.12 * sin(t * 0.5 + s.a)), g = ctx.createRadialGradient(ox, oy, 0, ox, oy, R); g.addColorStop(0, alpha(pal.spot, 0.95)); g.addColorStop(0.5, alpha(pal.spot, 0.72)); g.addColorStop(1, alpha(pal.spot, 0)); ctx.fillStyle = g; ctx.fill() }
      if (s.nuc) { ctx.beginPath(); ctx.ellipse(cx + s.nuc[0] * 9, cy + s.nuc[1] * 9, size * 0.075, size * 0.045, s.nuc[2] + t * 0.04, 0, TAU); ctx.fillStyle = alpha(s.core, 0.85); ctx.fill() } }
    ctx.globalCompositeOperation = "multiply"; ctx.drawImage(stain, 0, 0, w, h); ctx.globalCompositeOperation = "source-over"; dust(ctx)
  }
}
/* leaf skin: jigsaw cells with breathing pores */
function leaf(env) {
  const { w, h, seed, pal } = env, r = rng(seed), n = noise(seed + 1), size = clamp(34 + w * 0.03, 42, 66)
  const P = relax(scatter(r, w, h, 80, () => size * 0.86, ((w + 160) * (h + 160)) / (size * size) * 7), size * 2.6, 2, 0.5), cell = mesh(P, size * 2.7), Q = P.map((p) => [...p]), amp = size * 0.155, f = 1 / (size * 0.36)
  const warp = ([x, y]) => [x + n(x * f, y * f, 1.5) * amp * 1.7, y + n(x * f + 31, y * f, 2.5) * amp * 1.7]
  const S = P.map((p) => { const t = 0.42 + fbm(n, p[0] * 0.005, p[1] * 0.006, 2) * 0.8 + (r() - 0.5) * 0.34; return { t, fill: ramp(pal.tissue, t), lit: ramp(pal.tissue, t + 0.24), a: r() * TAU, dots: Array.from({ length: 5 + floor(r() * 7) }, () => [(r() - 0.5) * size * 0.55, (r() - 0.5) * size * 0.55, 0.9 + r() * 1.3]) } })
  const pores = []; for (const i of P.map((_, i) => i).sort((a, b) => S[a].a - S[b].a)) if (pores.length < P.length * 0.13 && pores.every((j) => hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) > size * 2)) pores.push(i)
  const dust = film(env, shadeNoise(n, 0.005, 0.5))
  return (ctx, t) => {
    ctx.fillStyle = pal.wall; ctx.fillRect(0, 0, w, h); ctx.lineJoin = "round"
    P.forEach((p, i) => { Q[i][0] = p[0] + n(p[0] * 0.007, p[1] * 0.007, t * 0.08) * 9; Q[i][1] = p[1] + n(p[0] * 0.007 + 50, p[1] * 0.007, t * 0.08) * 9 })
    for (let i = 0; i < P.length; i++) { const s = S[i], c = cell(Q, i), [cx, cy] = Q[i], q = []
      c.forEach((a, j) => { const b = c[(j + 1) % c.length], k = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / 4)); for (let e = 0; e < k; e++) q.push(warp([a[0] + ((b[0] - a[0]) * e) / k, a[1] + ((b[1] - a[1]) * e) / k])) })
      soft(ctx, q, true); ctx.fillStyle = s.fill; ctx.fill(); ctx.strokeStyle = alpha(s.lit, 0.5); ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = pal.wall; ctx.lineWidth = 2.6; ctx.stroke()
      ctx.fillStyle = alpha(ramp(pal.tissue, s.t - 0.34), 0.7); for (const [u, v, k] of s.dots) { ctx.beginPath(); ctx.arc(cx + u + sin(t * 0.3 + u) * 1.6, cy + v + cos(t * 0.26 + v) * 1.6, k, 0, TAU); ctx.fill() } }
    for (const i of pores) { const s = S[i], R = size * 0.42, open = 0.16 + 0.07 * sin(t * 0.35 + s.a * 3); ctx.save(); ctx.translate(...warp(Q[i])); ctx.rotate(s.a)
      ctx.beginPath(); ctx.ellipse(0, 0, R * 1.18, R * 0.86, 0, 0, TAU); ctx.fillStyle = ramp(pal.tissue, 0.92); ctx.fill(); ctx.strokeStyle = pal.wall; ctx.lineWidth = 2.4; ctx.stroke()
      ctx.beginPath(); ctx.ellipse(0, 0, R * 0.86, R * 0.55, 0, 0, TAU); ctx.fillStyle = pal.spot; ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 0, R * 0.74, R * open, 0, 0, TAU); ctx.fillStyle = pal.tissue[0]; ctx.fill()
      ctx.lineWidth = 1.2; ctx.strokeStyle = pal.tissue[0]; seg(ctx, -R * 1.18, 0, -R * 0.74, 0); seg(ctx, R * 0.74, 0, R * 1.18, 0); ctx.restore() }
    dust(ctx)
  }
}
/* a cut stem: rings of cells around a pith, with wide vessels in each year's band */
function stem(env) {
  const { w, h, seed, pal } = env, r = rng(seed), n = noise(seed + 1), z = clamp(sqrt(w * h) / 620, 0.62, 1.15), left = r() < 0.5, cx = w * (left ? 0.22 : 0.78) + (r() - 0.5) * w * 0.12, cy = h * (0.42 + r() * 0.5), far = hypot(max(cx, w - cx), max(cy, h - cy)) + 40
  const P = [], K = [], year = (92 + r() * 40) * z; for (let R = 6 * z; R < far; ) { const u = (R % year) / year, pith = R < year * 0.55, s = (pith ? 25 : u < 0.12 ? 12 : u < 0.42 ? 32 - (u - 0.12) * 34 : 20 - u * 6) * z, N = max(5, round((TAU * R) / s)), o = r() * TAU
    for (let i = 0; i < N; i++) { const a = o + (i / N) * TAU + (r() - 0.5) * 0.24 * (s / R), q = R + (r() - 0.5) * s * 0.24, x = cx + cos(a) * q, y = cy + sin(a) * q; if (x < -40 || y < -40 || x > w + 40 || y > h + 40) continue
      const ray = !pith && abs(((a / TAU) * 26 + 99) % 1 - 0.5) > 0.455; P.push([x, y]); K.push({ u, pith, ray, s, a, R, v: r() }) } R += s * 0.92 }
  const cell = mesh(P, 62 * z), Q = P.map((p) => [...p]), S = K.map((k) => { const t = k.pith ? 0.72 : k.ray ? 0.98 : k.u < 0.12 ? 0.1 : 0.72 - k.u * 0.5; const f = t + (k.v - 0.5) * 0.24 + n(cos(k.a) * 2, sin(k.a) * 2) * 0.2; return { fill: ramp(pal.tissue, f), lit: ramp(pal.tissue, f + 0.25), spot: !k.pith && k.u > 0.14 && k.u < 0.4 && k.v > 0.93 } })
  const stain = dye(env, n, 0.5), dust = film(env, (A, W, H, s) => { for (let j = 0, i = 0; j < H; j++) for (let x = 0; x < W; x++, i++) { const q = hypot(x * s - cx, j * s - cy) % year / year; A[i] = 0.5 * smooth(0.55, 1, q) } })
  return (ctx, t) => {
    ctx.fillStyle = pal.wall; ctx.fillRect(0, 0, w, h)
    P.forEach((p, i) => { const k = 1 + 0.012 * sin(t * 0.32 - K[i].R * 0.012); Q[i][0] = cx + (p[0] - cx) * k; Q[i][1] = cy + (p[1] - cy) * k })
    for (let i = 0; i < P.length; i++) { const s = S[i], k = K[i], [x, y] = Q[i]; if (!rounded(ctx, shrink(cell(Q, i), x, y, k.u < 0.12 && !k.pith ? 1.2 : 2.3 * z), k.s * 0.42)) continue
      ctx.fillStyle = s.fill; ctx.fill(); if (k.s > 14 * z) { ctx.strokeStyle = alpha(s.lit, 0.5); ctx.lineWidth = 2.2; ctx.stroke() } if (s.spot) { ctx.fillStyle = alpha(pal.spot, 0.9); ctx.fill() } }
    ctx.globalCompositeOperation = "multiply"; ctx.drawImage(stain, 0, 0, w, h); ctx.globalCompositeOperation = "source-over"; dust(ctx)
  }
}
/* muscle: long banded fibres that bend together */
function fibre(env) {
  const { w, h, seed, pal } = env, r = rng(seed), n = noise(seed + 1), L = 7.5, size = clamp(17 + w * 0.013, 20, 32), tilt = (r() - 0.5) * 0.5, D = hypot(w, h), ca = cos(tilt), sa = sin(tilt)
  const P = relax(scatter(r, D / L, D, 40, () => size * 0.86, ((D / L + 80) * (D + 80)) / (size * size) * 6), size * 2.6, 1, 0.4), cell = mesh(P, size * 2.8), ph = r() * 9
  const place = (u, v, t) => { const x = u * L - D / 2, y = v - D / 2 + sin(x * 0.0062 + ph + t * 0.06) * 30 + n(x * 0.004, v * 0.004, t * 0.05) * 24; return [w / 2 + x * ca - y * sa, h / 2 + x * sa + y * ca] }
  const S = P.map((p) => { const t = 0.46 + n(p[0] * 0.05, p[1] * 0.02) * 0.5 + (r() - 0.5) * 0.5; return { t, fill: ramp(pal.tissue, t), dark: ramp(pal.tissue, t - 0.3), lit: ramp(pal.tissue, t + 0.28), o: r() * 9, nuc: r() < 0.75 ? r() * 0.5 - 0.25 : null, spot: r() < 0.045 } }), dust = film(env, shadeNoise(n, 0.006, 0.4))
  return (ctx, t) => {
    ctx.fillStyle = pal.wall; ctx.fillRect(0, 0, w, h); const E = 60
    for (let i = 0; i < P.length; i++) { const s = S[i], [cu, cv] = P[i], mid = place(cu, cv, t); if (mid[0] < -260 || mid[0] > w + 260 || mid[1] < -E || mid[1] > h + E) continue
      let c = cell(P, i); const v0 = c.reduce((m, q) => min(m, q[1]), 1e9), v1 = c.reduce((m, q) => max(m, q[1]), -1e9), u0 = c.reduce((m, q) => min(m, q[0]), 1e9), u1 = c.reduce((m, q) => max(m, q[0]), -1e9), hh = (v1 - v0) / 2 - 1.5, vm = (v0 + v1) / 2, du = u1 - u0
      /* a spindle that follows the bend, sized from its cell */
      const wide = (e) => hh * 1.08 * Math.pow(max(0, 1 - abs(e) ** 2.6), 0.62), top = [], bot = [], N = 14; for (let k = 0; k <= N; k++) { const e = (k / N) * 2 - 1, u = (u0 + u1) / 2 + e * du * 0.6, y = wide(e); top.push(place(u, vm - y, t)); bot.unshift(place(u, vm + y, t)) }
      poly(ctx, top.concat(bot)); ctx.fillStyle = s.spot ? pal.spot : s.fill; ctx.fill(); ctx.strokeStyle = pal.wall; ctx.lineWidth = 1.5; ctx.stroke()
      ctx.beginPath(); const T = 3.6 / L; for (let u = u0 - du * 0.08 + ((s.o + t * 0.12) % T); u < u1 + du * 0.08; u += T * 1.6) { const y = wide((u - (u0 + u1) / 2) / (du * 0.6)) * 0.86; if (y < 2) continue; ctx.moveTo(...place(u, vm - y, t)); ctx.lineTo(...place(u, vm + y, t)) } ctx.strokeStyle = alpha(s.dark, 0.62); ctx.lineWidth = 1.7; ctx.stroke()
      poly(ctx, top.slice(1, -1), false); ctx.strokeStyle = alpha(s.lit, 0.75); ctx.lineWidth = 1.8; ctx.stroke()
      if (s.nuc !== null) { const a = place(cu + s.nuc * du, vm + hh * 0.5, t), b = place(cu + s.nuc * du + 1, vm + hh * 0.5, t); ctx.beginPath(); ctx.ellipse(a[0], a[1], size * 0.38, size * 0.13, atan2(b[1] - a[1], b[0] - a[0]), 0, TAU); ctx.fillStyle = pal.tissue[0]; ctx.fill() } }
    dust(ctx)
  }
}
/* a culture dish: loose round cells, some dividing */
function culture(env) {
  const { w, h, seed, pal } = env, r = rng(seed), n = noise(seed + 1), z = clamp(sqrt(w * h) / 560, 0.6, 1.2), ground = mix(pal.tissue[1], pal.tissue[2], 0.35), C = []
  for (let i = 0; i < 900 && C.length < 170; i++) { const R = (i < 60 ? 46 : i < 300 ? 27 : 13) * z * (0.7 + r() * 0.7), x = r() * (w + 80) - 40, y = r() * (h + 80) - 40; if (C.every((c) => hypot(c.x - x, c.y - y) > (c.R + R) * 0.96)) C.push({ x, y, R, t: 0.62 + r() * 0.34, ph: r() * TAU, a: r() * TAU, two: R > 24 * z && r() < 0.4, spot: r() < 0.14, dots: Array.from({ length: 12 }, () => [r() * TAU, sqrt(r()) * 0.72, 0.03 + r() * 0.05]) }) }
  const stain = dye(env, n, 0.7), dust = film(env, vignette(0.75))
  return (ctx, t) => {
    ctx.fillStyle = ground; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = "multiply"; ctx.drawImage(stain, 0, 0, w, h); ctx.globalCompositeOperation = "source-over"
    for (const c of C) { const x = c.x + n(c.ph, 1, t * 0.06) * 14, y = c.y + n(c.ph, 9, t * 0.06) * 14, sep = c.two ? 0.46 + 0.06 * sin(t * 0.3 + c.ph) : 0, col = c.spot ? pal.spot : ramp(pal.tissue, c.t)
      const edge = (k, o = 0) => { const p = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, q = (c.two ? sep * abs(cos(a)) + sqrt(max(0, 0.52 - (sep * sin(a)) ** 2)) : 1) * (1 + 0.035 * n(cos(a) * 1.6 + c.ph, sin(a) * 1.6, t * 0.12)); p.push([cos(a) * q * c.R * k + o, sin(a) * q * c.R * k + o]) } soft(ctx, p, true) }
      ctx.save(); ctx.translate(x, y); ctx.rotate(c.a + t * 0.012)
      edge(1.15); ctx.fillStyle = alpha(pal.wall, 0.3); ctx.fill(); edge(1); ctx.fillStyle = pal.wall; ctx.fill(); edge(0.93); const g = ctx.createRadialGradient(-c.R * 0.3, -c.R * 0.3, 0, 0, 0, c.R * 1.1); g.addColorStop(0, mix(col, pal.wall, 0.45)); g.addColorStop(0.6, col); g.addColorStop(1, mix(col, pal.tissue[1], 0.6)); ctx.fillStyle = g; ctx.fill()
      ctx.fillStyle = alpha(pal.tissue[1], 0.55); for (const [a, q, k] of c.dots) disc(ctx, cos(a) * q * c.R, sin(a) * q * c.R * (c.two ? 0.7 : 1), k * c.R, ctx.fillStyle)
      for (const s of c.two ? [-1, 1] : [0]) { disc(ctx, s * sep * c.R * 1.05, 0, c.R * (c.two ? 0.24 : 0.33), pal.tissue[0]); disc(ctx, s * sep * c.R * 1.05 - c.R * 0.06, -c.R * 0.07, c.R * 0.09, ramp(pal.tissue, 0.55)) }
      ctx.restore() }
    dust(ctx)
  }
}

/* ====================  DIALS  ==================== */
/* an engraver's tools: lines of slightly uneven weight, drawn around the origin */
function graver(n, ink) {
  const cut = (x, x0, y0, x1, y1, lw) => { const k = max(2, ceil(hypot(x1 - x0, y1 - y0) / 9)); for (let i = 0; i < k; i++) { const a = i / k, b = (i + 1.05) / k, v = n((x0 + (x1 - x0) * a) * 0.13, (y0 + (y1 - y0) * a) * 0.13); x.lineWidth = lw * (1 + v * 0.45); seg(x, x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b) } }
  const ring = (x, q, lw, a0 = 0, a1 = TAU) => { const k = ceil((q * (a1 - a0)) / 14) + 2, d = (a1 - a0) / k; for (let i = 0; i < k; i++) { const a = a0 + i * d; x.lineWidth = lw * (1 + n(cos(a) * 3 + q, sin(a) * 3) * 0.4); x.beginPath(); x.arc(0, 0, q, a, a + d * 1.08); x.stroke() } }
  const spoke = (x, a, q0, q1, lw) => cut(x, cos(a) * q0, sin(a) * q0, cos(a) * q1, sin(a) * q1, lw)
  const ticks = (x, q, a0, a1, N, big, l, lw = 0.8) => { for (let i = 0; i <= N; i++) spoke(x, a0 + ((a1 - a0) * i) / N, q, q + l * (i % big ? (i % (big / 2) ? 0.45 : 0.7) : 1), i % big ? lw : lw * 2) }
  const shaded = (x, q0, q1, gap, dark) => { for (let q = q0; q < q1; q += gap) { const k = ceil(q / 4) + 24; for (let i = 0; i < k; i++) { const a = (i / k) * TAU; x.lineWidth = 0.35 + gap * 0.5 * (0.5 + 0.5 * cos(a - dark)); x.beginPath(); x.arc(0, 0, q, a, a + (TAU / k) * 1.06); x.stroke() } } }
  /* a ball: lines curve round it and thicken on the dark side */
  const ball = (x, R, face, dark = 0.7) => { disc(x, 0, 0, R, face); x.save(); x.beginPath(); x.arc(0, 0, R, 0, TAU); x.clip(); const N = ceil(R / 2.1); for (let i = 0; i < N; i++) { const e = (i / N) * 2 - 1, u = R * e; x.lineWidth = max(0.25, 1.75 * smooth(-0.55, 1, e)); x.beginPath(); x.ellipse(0, 0, abs(u) + 0.1, R, 0, u < 0 ? PI / 2 : -PI / 2, u < 0 ? PI * 1.5 : PI / 2); x.stroke() } for (let i = 0; i < N; i++) { const e = (i / N) * 2 - 1; if (e < 0.1) continue; x.lineWidth = 0.9 * dark; seg(x, R * (0.25 + (1 - e) * 0.5), R * e * 1.1 - R * 0.55, R, R * e * 1.1 - R * 0.9) } x.restore(); x.lineWidth = 1.3; disc(x, 0, 0, R, 0, 1.3) }
  return { cut, ring, spoke, ticks, shaded, ball, ink }
}
const label = (x, s, a, q, px, env, up = PI / 2) => { x.save(); x.rotate(a); x.translate(q, 0); x.rotate(up); x.fillStyle = env.pal.ink; x.font = `600 ${px}px ${env.font}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(s, 0, 0); x.restore() }
/* sets up size, centre and layers, and hands each dial its tools */
function dialBase(env, o = {}) {
  const { w, h, seed, pal } = env, r = rng(seed), n = noise(seed + 1), R = (env.card ? max(w * 0.47, h * 0.62) : min(w * 0.5, h * 0.82)) * (o.size || 1)
  const cx = env.card ? w * 0.5 : w * ((o.x ?? 0.42) + r() * 0.16), cy = env.card ? h * 0.52 : h * ((o.y ?? 0.56) + r() * 0.14), g = graver(n, pal.ink), D = R * 2.6
  const plate = (f, d = D) => { const c = layer(env, d, d, 1.5, (x) => { x.translate(d / 2, d / 2); x.strokeStyle = x.fillStyle = pal.ink; f(x) }); return (ctx) => ctx.drawImage(c, -d / 2, -d / 2, d, d) }
  const dust = film(env, o.shade || ((S, W, H, s) => { for (let j = 0, i = 0; j < H; j++) for (let x = 0; x < W; x++, i++) { const q = hypot(x * s - cx, j * s - cy) / R; S[i] = q > 1 ? 0.5 * smooth(1.55, 1, q) * (q > 1.2 ? 1 : 0.25) : 0.24 * smooth(0.3, 1, q) } }), 0.8)
  const at = (ctx, f) => { ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = ctx.fillStyle = pal.ink; f(); ctx.restore() }
  return { w, h, seed, pal, r, n, R, cx, cy, D, dust, plate, at, ...g }
}
const wedge = (x, q0, q1, a0, a1, fill) => { x.beginPath(); x.arc(0, 0, q1, a0, a1); x.arc(0, 0, q0, a1, a0, true); x.closePath(); x.fillStyle = fill; x.fill() }

const CODES = ["200", "401", "402", "403", "404", "408", "425", "429", "500", "502", "503", "504"]
function compass(env) {
  const { w, h, seed, pal, r, R, cx, dust, plate, at, cut, ring, spoke, shaded, ticks } = dialBase(env), hands = 12 + 4 * floor(r() * 2), turns = 5 + floor(r() * 4)
  const face = plate((x) => {
    for (const [q, l] of [[1, 1.6], [0.985, 0.7], [0.8, 1.4], [0.785, 0.6], [0.7, 0.8], [1.2, 0.8]]) ring(x, R * q, l)
    ticks(x, R, 0, TAU, 360, 30, R * 0.05, 0.7)
    for (let i = 0; i < 24; i++) if (i % 2) for (let j = 0; j < 26; j++) spoke(x, ((i + j / 26) / 24) * TAU, R * 0.8, R * 0.985, 0.9 + (j / 26) * 1.5); else for (let q = 0; q < 5; q++) ring(x, R * (0.83 + q * 0.03), 0.6, (i / 24) * TAU + 0.03, ((i + 1) / 24) * TAU - 0.03)
    CODES.forEach((c, i) => label(x, c, (i / 12) * TAU - PI / 2, R * 1.125, R * 0.082, env)); shaded(x, R * 0.1, R * 0.69, R * 0.0125, 2.5)
  })
  const star = plate((x) => { const pt = (N, off, len, base) => { for (let i = 0; i < N; i++) { const a = ((i + off) / N) * TAU, b = PI / N, tip = [cos(a) * len, sin(a) * len], l = [cos(a - b) * base, sin(a - b) * base], q = [cos(a + b) * base, sin(a + b) * base]; poly(x, [[0, 0], l, tip, q]); x.fillStyle = pal.face; x.fill(); x.lineWidth = 1.2; x.stroke(); cut(x, 0, 0, ...tip, 1)
      for (let j = 1; j < 26; j++) { const u = j / 26, m = [tip[0] * u, tip[1] * u]; cut(x, ...m, q[0] + (tip[0] - q[0]) * u, q[1] + (tip[1] - q[1]) * u, 1.35 * (1 - u * 0.5)); if (j % 5 === 0) cut(x, ...m, l[0] + (tip[0] - l[0]) * u, l[1] + (tip[1] - l[1]) * u, 0.5) } } }
    pt(hands * 2, 0.5, R * 0.52, R * 0.2); pt(hands, 0.5, R * 0.6, R * 0.17); pt(4, 0, R * 0.76, R * 0.13); disc(x, 0, 0, R * 0.125, pal.face); ring(x, R * 0.125, 1.6); ring(x, R * 0.11, 0.7) })
  return (ctx, t) => {
    ctx.fillStyle = pal.left; ctx.fillRect(0, 0, w, h); ctx.fillStyle = pal.right; ctx.fillRect(cx, 0, w - cx, h)
    at(ctx, () => { face(ctx); const a = t * 0.05 + seed; wedge(ctx, R * 0.7, R * 0.785, a, a + 0.62 + 0.1 * sin(t * 0.4), pal.accent); ctx.save(); ctx.rotate(t * 0.02 + sin(t * 0.25) * 0.05); star(ctx); ctx.restore(); ctx.lineWidth = 0.6
      for (let k = 0; k < 6; k++) { soft(ctx, Array.from({ length: 72 }, (_, i) => { const q = (i / 72) * TAU, d = R * (0.075 + 0.026 * sin(q * turns + k * 1.05 + t * 0.25)); return [cos(q) * d, sin(q) * d] }), true); ctx.stroke() } })
    dust(ctx)
  }
}
/* astrolabe: the lines of a real plate (altitude and azimuth circles in stereographic projection) under a turning star net */
function astrolabe(env) {
  const { w, h, seed, pal, r, R, dust, plate, at, ring, ticks, spoke, cut } = dialBase(env, { size: 0.84, y: 0.44 }), lat = 0.6 + r() * 0.35, E = R * 0.5, L = R * 0.78, s = sin(lat), c = cos(lat), alt = (a) => [(-E * c) / (s + sin(a)), (E * cos(a)) / (s + sin(a))]
  const face = plate((x) => { disc(x, 0, 0, R * 1.02, pal.left); wedge(x, L, R * 0.985, 0, TAU, pal.face); disc(x, 0, 0, L, pal.left)
    for (const [q, l] of [[1.02, 1.8], [0.985, 0.8], [0.9, 0.8], [0.78, 2]]) ring(x, R * q, l); ticks(x, R * 0.9, 0, TAU, 360, 10, R * 0.075, 0.6)
    for (let i = 0; i < 24; i++) label(x, String(((i + 17) % 24) + 1), (i / 24) * TAU + TAU / 48, R * 0.84, R * 0.06, env); for (let i = 0; i < 24; i++) spoke(x, (i / 24) * TAU, L, R * 0.9, 0.9)
    x.save(); x.beginPath(); x.arc(0, 0, L, 0, TAU); x.clip(); for (const q of [E, E * 0.655]) { x.lineWidth = 1; disc(x, 0, 0, q, 0, 1) } cut(x, 0, -L, 0, L, 1.1); cut(x, -L, 0, L, 0, 1.1)
    /* below the horizon: hatching */
    const H = alt(0); x.save(); x.beginPath(); x.rect(-L, -L, 2 * L, 2 * L); x.arc(0, H[0], H[1], 0, TAU, true); x.clip(); for (let k = -L * 2; k < L * 2; k += R * 0.019) { x.lineWidth = 0.9; seg(x, k, L, k + L * 1.2, -L) } x.restore()
    disc(x, 0, H[0], H[1], 0, 2); x.beginPath(); x.arc(0, H[0], H[1], 0, TAU); x.clip(); for (let a = 5; a < 90; a += 5) { const [y, q] = alt((a * PI) / 180); disc(x, 0, y, q, 0, a % 10 ? 0.5 : 0.95) }
    const zy = E * tan(lat), zr = E / c; for (let a = -80; a < 90; a += 10) { const A = (a * PI) / 180; x.save(); x.beginPath(); x.rect(-L * 3, -L * 3, L * 6, L * 6); x.clip(); disc(x, zr * tan(A), zy, zr / cos(A), 0, a % 30 ? 0.4 : 0.8); x.restore() } x.restore() })
  /* the star net: an off-centre zodiac ring, struts and flame pointers */
  const ob = 0.409, er = (E * (tan(PI / 4 + ob / 2) + tan(PI / 4 - ob / 2))) / 2, ey = er - E * tan(PI / 4 - ob / 2)
  const net = plate((x) => { const band = (y, q, t) => { x.beginPath(); x.arc(0, y, q, 0, TAU); x.arc(0, y, q - t, 0, TAU, true); x.fillStyle = pal.accent; x.fill(); x.lineWidth = 1.5; x.stroke() }
    x.lineWidth = R * 0.03; x.strokeStyle = pal.accent; for (const a of [0.1, PI - 0.1, PI / 2]) { x.beginPath(); x.moveTo(0, 0); x.lineTo(cos(a) * L * 0.98, sin(a) * L * 0.98); x.stroke() } x.strokeStyle = pal.ink
    band(0, L * 0.99, R * 0.032); band(-ey, er, R * 0.062); x.save(); x.translate(0, -ey); ticks(x, er - R * 0.06, 0, TAU, 72, 6, R * 0.055, 0.8); x.restore()
    for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU + r() * 0.3, q = L * (0.36 + r() * 0.46), l = R * (0.13 + r() * 0.09), d = a + (r() < 0.5 ? 1 : -1) * 0.75; x.save(); x.translate(cos(a) * q, sin(a) * q); x.rotate(d); x.beginPath(); x.moveTo(0, -R * 0.022); x.bezierCurveTo(l * 0.4, -R * 0.075, l * 0.62, R * 0.045, l, 0); x.bezierCurveTo(l * 0.62, R * 0.085, l * 0.34, 0, 0, R * 0.022); x.closePath(); x.fillStyle = pal.accent; x.fill(); x.lineWidth = 1.1; x.stroke(); disc(x, 0, 0, R * 0.026, pal.face, 1.1); x.restore() } })
  const rule = plate((x) => { const q = R * 0.032; poly(x, [[-R * 0.96, 0], [-R * 0.84, -q], [R * 0.84, -q], [R * 0.96, 0], [R * 0.84, 0], [-R * 0.84, 0]]); x.fillStyle = pal.face; x.fill(); x.lineWidth = 1.4; x.stroke(); for (let i = -40; i <= 40; i++) if (abs(i) > 3) cut(x, i * R * 0.02, 0, i * R * 0.02, -q * (i % 5 ? 0.45 : 0.9), 0.7); disc(x, 0, 0, R * 0.055, pal.face, 1.6); disc(x, 0, 0, R * 0.03, pal.ink) })
  return (ctx, t) => { ctx.fillStyle = pal.right; ctx.fillRect(0, 0, w, h); at(ctx, () => { ctx.lineWidth = 0.7; for (let k = 0; k < 5; k++) disc(ctx, 0, 0, R * (1.08 + k * 0.045), 0, 0.7); face(ctx); ctx.save(); ctx.rotate(seed + t * 0.03); net(ctx); ctx.restore(); ctx.save(); ctx.rotate(-0.5 - (seed % 5) * 0.2 + sin(t * 0.12) * 0.25); rule(ctx); ctx.restore() }); dust(ctx) }
}
/* pressure gauge */
function gauge(env) {
  const { w, h, seed, pal, r, R, dust, plate, at, ring, ticks, spoke, cut, shaded, n } = dialBase(env, { y: 0.46, size: 0.86 }), A0 = PI * 0.8, A1 = PI * 2.2, sp = A1 - A0, hot = 0.68 + r() * 0.1
  const face = plate((x) => { disc(x, 0, 0, R * 1.08, pal.left); shaded(x, R * 0.99, R * 1.08, R * 0.011, 1.2); disc(x, 0, 0, R * 0.98, pal.face); ring(x, R * 1.08, 2.4); ring(x, R * 0.98, 2.2); ring(x, R * 0.955, 0.7)
    for (let i = 0; i < 8; i++) { x.save(); x.rotate((i / 8) * TAU + 0.2); x.translate(R * 1.035, 0); disc(x, 0, 0, R * 0.028, pal.face, 1.3); x.rotate(i * 1.7); x.lineWidth = 2.2; seg(x, -R * 0.018, 0, R * 0.018, 0); x.restore() }
    wedge(x, R * 0.77, R * 0.84, A0, A0 + sp * 0.4, pal.right); wedge(x, R * 0.77, R * 0.84, A0 + sp * hot, A1, pal.accent); for (let i = 0; i < 60; i++) spoke(x, A0 + sp * (0.4 + ((hot - 0.4) * i) / 60), R * 0.77, R * 0.84, 0.6 + i * 0.026); x.lineWidth = 1.2; for (const q of [0.77, 0.84]) ring(x, R * q, 1.3, A0, A1)
    ticks(x, R * 0.84, A0, A1, 100, 10, R * 0.075, 0.9); for (let i = 0; i <= 10; i++) label(x, String(i * 10), A0 + (sp * i) / 10, R * 0.665, R * 0.098, env)
    for (let q = 0.12; q < 0.56; q += 0.022) ring(x, R * q, 0.45 + 0.5 * smooth(0.2, 0.56, q), A0 + 0.05, A1 - 0.05)
    x.save(); x.translate(0, R * 0.5); disc(x, 0, 0, R * 0.27, pal.right); shaded(x, R * 0.03, R * 0.2, R * 0.012, 2); ring(x, R * 0.27, 1.6); ring(x, R * 0.205, 0.8); ticks(x, R * 0.21, 0, TAU, 60, 5, R * 0.045, 0.7); x.restore() })
  const needle = plate((x) => { poly(x, [[-R * 0.24, -R * 0.03], [R * 0.2, -R * 0.03], [R * 0.86, 0], [R * 0.2, R * 0.03], [-R * 0.24, R * 0.03], [-R * 0.3, R * 0.06], [-R * 0.3, -R * 0.06]]); x.fillStyle = pal.ink; x.fill(); x.strokeStyle = pal.face; cut(x, -R * 0.2, 0, R * 0.8, 0, 1); x.strokeStyle = pal.ink; disc(x, 0, 0, R * 0.095, pal.face); shaded(x, R * 0.012, R * 0.09, R * 0.013, 0.7); ring(x, R * 0.095, 2) })
  return (ctx, t) => { ctx.fillStyle = pal.right; ctx.fillRect(0, 0, w, h); ctx.fillStyle = pal.left; ctx.fillRect(0, h * 0.62, w, h)
    at(ctx, () => { face(ctx); ctx.save(); ctx.translate(0, R * 0.5); ctx.rotate(t * 0.22 + seed); poly(ctx, [[-R * 0.06, -R * 0.012], [R * 0.19, 0], [-R * 0.06, R * 0.012]]); ctx.fillStyle = pal.accent; ctx.fill(); disc(ctx, 0, 0, R * 0.024, pal.ink); ctx.restore(); ctx.rotate(A0 + sp * clamp(0.52 + 0.3 * n(t * 0.05 + seed, 3) + 0.006 * sin(t * 3), 0.02, 0.98)); needle(ctx) }); dust(ctx) }
}
/* orrery: hatched planets on ticked orbits */
function orrery(env) {
  const { w, h, seed, pal, r, R, cx, cy, plate, at, ring, ticks, ball, cut, spoke, dust } = dialBase(env, { size: 0.92, y: 0.44 }), N = 6, O = Array.from({ length: N }, (_, i) => ({ q: R * (0.27 + 0.155 * i + (r() - 0.5) * 0.02), s: R * [0.03, 0.046, 0.05, 0.036, 0.098, 0.074][i] * (0.9 + r() * 0.25), a: r() * TAU, v: 0.2 / (1 + i * 1.1), moon: i > 1 && r() < 0.8, belt: i === 5 }))
  const face = plate((x) => { disc(x, 0, 0, R * 1.18, pal.right); ring(x, R * 1.18, 1.8); ring(x, R * 1.165, 0.6); ticks(x, R * 1.115, 0, TAU, 360, 30, R * 0.05, 0.6); ring(x, R * 1.115, 0.8)
    O.forEach((o, i) => { ring(x, o.q, i % 2 ? 0.8 : 1.4); if (i % 2) ring(x, o.q + R * 0.012, 0.5); ticks(x, o.q, 0, TAU, 24 + i * 24, 6, R * 0.016, 0.5) }); for (let i = 0; i < 260; i++) { const a = r() * TAU, q = (O[3].q + O[4].q) / 2 + (r() + r() - 1) * R * 0.04; disc(x, cos(a) * q, sin(a) * q, 0.6 + r() * 1.6, pal.ink) }
    const rays = 32; for (let i = 0; i < rays; i++) { const a = (i / rays) * TAU, l = R * (i % 2 ? 0.17 : 0.225), b = 0.085; poly(x, [[cos(a - b) * R * 0.11, sin(a - b) * R * 0.11], [cos(a) * l, sin(a) * l], [cos(a + b) * R * 0.11, sin(a + b) * R * 0.11]]); x.fillStyle = i % 2 ? pal.face : pal.accent; x.fill(); x.lineWidth = 1; x.stroke() } disc(x, 0, 0, R * 0.115, pal.accent, 1.6); for (let q = 0.02; q < 0.11; q += 0.012) ring(x, R * q, 0.5 + q * 6) })
  const balls = O.map((o, i) => plate((x) => ball(x, o.s, i === 4 ? pal.accent : pal.face), o.s * 2.4)), moon = plate((x) => ball(x, R * 0.015, pal.face), R * 0.05)
  return (ctx, t) => { ctx.fillStyle = pal.left; ctx.fillRect(0, 0, w, h); at(ctx, () => { face(ctx)
    O.forEach((o, i) => { const a = o.a + t * o.v; ctx.save(); ctx.rotate(a); ctx.lineWidth = 1; seg(ctx, R * 0.115, 0, o.q - o.s, 0); ctx.translate(o.q, 0); if (o.moon) { disc(ctx, 0, 0, o.s * 1.75, 0, 0.7); ctx.save(); ctx.rotate(t * 0.4 + i); ctx.translate(o.s * 1.75, 0); moon(ctx); ctx.restore() } balls[i](ctx)
      if (o.belt) { ctx.rotate(0.5); for (const k of [1.5, 1.66, 1.8]) { ctx.lineWidth = k === 1.66 ? 2.6 : 1.1; ctx.beginPath(); ctx.ellipse(0, 0, o.s * k, o.s * k * 0.3, 0, -0.25, PI + 0.25); ctx.stroke() } } ctx.restore() }) }); dust(ctx) }
}
/* sun dial: hour lines at their true angles for the latitude, and a shadow that sweeps them */
function sundial(env) {
  const { w, h, seed, pal, r, R, cx, cy, dust, at, plate, ring, ticks, cut, shaded, spoke } = dialBase(env, { y: 0.22, size: 1.12 }), lat = 0.7 + r() * 0.25, K = R * 0.98, ang = (H) => PI / 2 + atan2(sin(lat) * sin((H * PI) / 12), cos((H * PI) / 12)), dy = -h * (env.card ? 0.34 : 0)
  const NUM = ["VI", "VII", "VIII", "IX", "X", "XI", "XII", "I", "II", "III", "IV", "V", "VI"], a0 = ang(-6), a1 = ang(6)
  const face = plate((x) => { wedge(x, 0, K * 1.02, a0, a1, pal.face); wedge(x, K * 0.78, K * 0.93, a0, a1, pal.left)
    for (let i = -6; i <= 6; i++) { cut(x, 0, 0, cos(ang(i)) * K * 0.93, sin(ang(i)) * K * 0.93, 1.5); label(x, NUM[i + 6], ang(i), K * 0.855, K * 0.075, env, -PI / 2) }
    for (let i = -24; i < 24; i++) { const a = ang(i / 4), b = ang((i + 1) / 4); if (i % 4) spoke(x, a, K * 0.42, K * 0.78, 0.6); if (i & 1) for (let j = 0; j < 7; j++) spoke(x, a + ((b - a) * j) / 7, K * 0.93, K * 1.0, 1.5); }
    for (let q = 0.2; q < 0.42; q += 0.02) ring(x, K * q, 0.5, a0, a1); for (const [q, l] of [[0.42, 1], [0.78, 1.2], [0.93, 1.2], [1.0, 0.8], [1.02, 2]]) ring(x, K * q, l, a0, a1)
    /* a sun above the plate */
    for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, l = R * (i % 2 ? 0.215 : 0.27), b = 0.1, q = R * 0.135; x.beginPath(); x.moveTo(cos(a - b) * q, sin(a - b) * q); if (i % 2) x.lineTo(cos(a) * l, sin(a) * l); else { x.quadraticCurveTo(cos(a - b * 1.6) * l * 0.8, sin(a - b * 1.6) * l * 0.8, cos(a) * l, sin(a) * l); x.quadraticCurveTo(cos(a) * l * 0.76, sin(a) * l * 0.76, cos(a + b) * q, sin(a + b) * q) } x.lineTo(cos(a + b) * q, sin(a + b) * q); x.closePath(); x.fillStyle = i % 2 ? pal.face : pal.accent; x.fill(); x.lineWidth = 1.1; x.stroke() } disc(x, 0, 0, R * 0.14, pal.face); shaded(x, R * 0.012, R * 0.135, R * 0.012, 1.2); ring(x, R * 0.14, 1.8) })
  const blade = plate((x) => { const l = K * 0.52, q = K * 0.03; poly(x, [[-q * 2.2, 0], [0, l], [q * 2.2, 0]]); x.fillStyle = pal.accent; x.fill(); x.lineWidth = 1.5; x.stroke(); poly(x, [[0, 0], [0, l], [q * 2.2, 0]]); x.save(); x.clip(); for (let i = 0; i < 60; i++) { x.lineWidth = 1.1; seg(x, 0, (i / 50) * l, q * 3, (i / 50) * l - q * 1.4) } x.restore(); disc(x, 0, 0, K * 0.05, pal.face, 1.6); disc(x, 0, 0, K * 0.022, pal.ink) })
  return (ctx, t) => { ctx.fillStyle = pal.right; ctx.fillRect(0, 0, w, h); poly(ctx, [[0, 0], [cx + w * 0.16, 0], [cx - w * 0.16, h], [0, h]]); ctx.fillStyle = pal.left; ctx.fill()
    at(ctx, () => { ctx.translate(0, dy); ctx.lineWidth = 0.8; for (let i = 0; i < 7; i++) disc(ctx, 0, 0, K * (1.07 + i * 0.05), 0, 0.8); face(ctx); const H = -5 + ((seed * 1.7 + t * 0.07) % 10), a = ang(H), b = 0.052; ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, K * 0.93, a - b, a + b); ctx.closePath(); ctx.globalAlpha = 0.78; ctx.fillStyle = "#140d08"; ctx.fill(); ctx.restore(); blade(ctx) }); dust(ctx) }
}
/* tide chart: a month of high and low water wrapped round the moon's phases */
function tide(env) {
  const { w, h, seed, pal, r, R, dust, at, plate, ring, ticks, ball, spoke } = dialBase(env, { y: 0.44, size: 0.8 }), days = 28, M = 720, o = r() * TAU
  const sea = (a, t) => { const p = a - o; return (0.5 + 0.34 * abs(cos(p))) * cos(a * days + t * 0.35) + 0.16 * cos(a * days * 0.5 + 1) }, curve = (q, k, t) => Array.from({ length: M }, (_, i) => { const a = (i / M) * TAU, d = q + sea(a, t) * k; return [cos(a) * d, sin(a) * d] })
  const phase = (x, q, p) => { disc(x, 0, 0, q, pal.ink); const c = cos(p * TAU); x.save(); x.rotate(p > 0.5 ? PI : 0); x.beginPath(); x.arc(0, 0, q, -PI / 2, PI / 2); x.ellipse(0, 0, abs(c) * q + 0.01, q, 0, PI / 2, -PI / 2, c > 0); x.closePath(); x.fillStyle = pal.face; x.fill(); x.restore(); disc(x, 0, 0, q, 0, 1.2) }
  const face = plate((x) => { disc(x, 0, 0, R * 1.17, pal.left); wedge(x, R * 0.95, R * 1.17, 0, TAU, pal.face); for (const [q, l] of [[1.17, 2], [1.155, 0.6], [0.965, 0.6], [0.95, 1.6], [0.3, 1.2]]) ring(x, R * q, l)
    for (let i = 0; i < days; i++) { const a = o + (i / days) * TAU; if (i % 2) { spoke(x, a, R * 1.0, R * 1.12, 0.8); continue } x.save(); x.rotate(a); x.translate(R * 1.06, 0); x.rotate(PI / 2); phase(x, R * (i % 14 ? 0.046 : 0.07), (i / days) % 1); x.restore() } ticks(x, R * 0.92, 0, TAU, 336, 12, R * 0.03, 0.6)
    for (let q = 0.36; q < 0.92; q += 0.08) { x.setLineDash([2, 5]); x.lineWidth = 0.8; disc(x, 0, 0, R * q, 0, 0.8); x.setLineDash([]) } })
  const moon = plate((x) => { ball(x, R * 0.225, pal.face); x.globalAlpha = 0.85; for (let i = 0; i < 9; i++) { const a = r() * TAU, q = r() * R * 0.15, k = R * (0.012 + r() * 0.026); x.save(); x.translate(cos(a) * q, sin(a) * q); disc(x, 0, 0, k, pal.face, 1.1); for (let j = -k; j < k; j += 2.4) { x.lineWidth = 0.8; seg(x, 0, j, sqrt(max(0, k * k - j * j)), j) } x.restore() } }, R * 0.6)
  return (ctx, t) => { ctx.fillStyle = pal.right; ctx.fillRect(0, 0, w, h); at(ctx, () => { face(ctx)
    poly(ctx, curve(R * 0.66, R * 0.2, t)); ctx.fillStyle = pal.right; ctx.fill(); ctx.lineWidth = 2.2; ctx.stroke(); for (let k = 1; k < 15; k++) { const e = k / 15; poly(ctx, curve(R * (0.66 - 0.35 * e), R * 0.2 * (1 - e) ** 1.4, t)); ctx.lineWidth = 0.5 + 1.1 * (1 - e); ctx.stroke() }
    disc(ctx, 0, 0, R * 0.3, pal.left, 1.6); moon(ctx); ctx.save(); ctx.rotate(o + t * 0.03); poly(ctx, [[R * 0.3, -R * 0.014], [R * 0.93, 0], [R * 0.3, R * 0.014]]); ctx.fillStyle = pal.accent; ctx.fill(); ctx.lineWidth = 0.9; ctx.stroke(); ctx.restore() }); dust(ctx) }
}

/* ====================  GRAIN GRADIENTS  ==================== */
/* Each composition gives a tone from 0 (first colour) to 1 (paper) for every point. The tone is broken up with noise
   before it picks a colour, so shapes dissolve into specks. x runs 0..aspect, y runs 0..1. coarse = sample every 6th pixel. */
const FIELDS = {
  wave: { coarse: 6, make: (r, n, A) => { const a = (r() < 0.5 ? 0.6 : -0.6) + r() * 0.5, f = r() < 0.5, k = 1.5 + r(); return (t) => (x, y) => { const u = (x - A / 2) * cos(a) + (y - 0.5) * sin(a), v = -(x - A / 2) * sin(a) + (y - 0.5) * cos(a); let e = v * 1.05 + 0.24 * sin(u * k * 1.7 + t * 0.12) + 0.17 * n(x * 1.1, y * 1.1, t * 0.05); if (f) e = -e; return 0.46 + e * 0.95 } } },
  eclipse: { make: (r, n, A) => { const cx = A * (0.3 + r() * 0.4), cy = 0.44 + r() * 0.2, R = 0.3 + r() * 0.07, b = r() * TAU; return (t) => { const lx = cos(b + t * 0.06), ly = sin(b + t * 0.06); return (x, y) => { const dx = x - cx, dy = y - cy, d = sqrt(dx * dx + dy * dy), s = (dx * lx + dy * ly) / (d + 1e-4); return d < R ? 0.03 + 0.42 * (d / R) ** 5 * (0.5 + 0.5 * s) + 0.12 * (1 - y) : 0.98 - 0.86 * Math.exp(-(d - R) * (4.6 - 2.6 * s)) * (0.62 + 0.38 * s) - 0.1 * y } } } },
  dunes: { columns: true, make: (r, n, A) => { const K = 6, L = Array.from({ length: K }, (_, k) => ({ y: 0.2 + k * 0.145 + r() * 0.05, a: 0.1 + r() * 0.07, f: 0.8 + r() * 0.9, o: r() * 40, s: r() < 0.5 ? 1 : -1 })); return (t) => (x) => { const e = L.map((l) => l.y + l.a * n(x * l.f + l.o + t * 0.03 * l.s, l.o)); return (y) => { let k = K - 1; while (k >= 0 && y < e[k]) k--; if (k < 0) return 0.98 - 0.3 * smooth(-0.1, 0.36, y); const q = (y - e[k]) / 0.3; return clamp(0.02 + (1 - k / (K - 1)) * 0.3 + 0.62 * Math.exp(-q * 3.2) * (0.62 + 0.38 * sin(x * 2.4 + k * 2)) , 0, 1) } } } },
  curtain: { make: (r, n, A) => { const f = 2.5 + r() * 1.1, o = r() * 50, k = 0.05 + r() * 0.05, T = new Float32Array(2048); return (t) => { for (let i = 0; i < 2048; i++) { const x = (i / 2047) * (A + 0.6) - 0.3, a = n(x * f * 0.6 + o, 1.5, t * 0.05), b = n(x * f * 1.7 + o, 7.5, t * 0.06), v = (((x * f + a * 0.95 + b * 0.25) % 1) + 1) % 1; T[i] = v ** 1.6 * (0.8 + 0.3 * a) } return (x, y) => 0.03 + T[floor(((x + 0.3 + k * sin(y * 2.6 + o + t * 0.07)) / (A + 0.6)) * 2047)] * (0.3 + 0.85 * y) } } },
  strata: { columns: true, make: (r, n, A) => { const E = [0]; while (E[E.length - 1] < 1.3) E.push(E[E.length - 1] + 0.09 + r() * 0.17); const o = r() * 40, T = E.map(() => [r() * 0.55, 0.35 + r() * 0.6, r() < 0.5]); return (t) => (x) => { const e = E.map((q, i) => q - 0.1 + 0.05 * n(x * 1.2 + o, i * 0.7, t * 0.05) + 0.012 * n(x * 7, i)); return (y) => { let i = 1; while (i < e.length - 1 && y > e[i]) i++; const u = clamp((y - e[i - 1]) / (e[i] - e[i - 1])), [a, d, up] = T[i]; return clamp(a + d * (up ? u : 1 - u) ** 1.6) } } } },
  bloom: { coarse: 6, make: (r, n, A) => { const B = Array.from({ length: 5 }, (_, i) => ({ x: r() * A, y: r(), q: 0.26 + r() * 0.3, v: i % 2 ? 0.9 : -0.75, p: r() * TAU })); return (t) => { const C = B.map((b) => [b.x + 0.1 * cos(t * 0.09 + b.p), b.y + 0.09 * sin(t * 0.11 + b.p), b.q * b.q, b.v]); return (x, y) => { let s = 0.52 + 0.1 * n(x * 1.6, y * 1.6, t * 0.04); for (const [u, v, q, k] of C) s += k * 0.62 * Math.exp((-(x - u) * (x - u) - (y - v) * (y - v)) / q); return s } } } },
}
/* Matched to the unseen blue gradients: glows, curves and stars. Not a grain wash.
   pal.quiet leaves the film specks off. */
function glow(ctx, x, y, rx, ry, stops) {
  ctx.save(); ctx.translate(x, y); ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (const [t, c] of stops) g.addColorStop(t, c);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.restore();
}
function flare(ctx, x, y, arm, core, color) {
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineWidth = max(0.6, core * 0.45); ctx.beginPath();
  ctx.moveTo(x - arm, y); ctx.lineTo(x + arm, y); ctx.moveTo(x, y - arm); ctx.lineTo(x, y + arm); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, core, 0, TAU); ctx.fill(); ctx.restore();
}
function bow(ctx, a, b, c, width, color, blur) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.shadowColor = color; ctx.shadowBlur = blur; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]); ctx.stroke(); ctx.restore();
}
function blueScene(kind) {
  return (env) => {
    const { w, h, pal } = env, dust = pal.quiet ? () => {} : film(env, null, 0.28);
    return (ctx) => {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, pal.sky || pal.back || "#163a86"); sky.addColorStop(1, pal.ground || pal.back || "#163a86");
      ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
      if (kind === "pool") {
        glow(ctx, w * 0.18, h * 0.08, w * 0.9, h * 0.42, [[0, "#7eb6ff"], [1, "rgba(0,0,0,0)"]]);
        glow(ctx, w * 0.78, h * 0.7, w * 0.42, h * 0.28, [[0, "#fff4c4"], [0.22, "#ffb14a"], [0.48, "#f07440"], [1, "rgba(0,0,0,0)"]]);
        glow(ctx, w * 0.28, h * 0.82, w * 0.55, h * 0.36, [[0, "#3d78e4"], [0.6, "#2458c0"], [1, "rgba(0,0,0,0)"]]);
      } else if (kind === "night") {
        glow(ctx, w * 0.2, h * 0.62, w * 0.55, h * 0.08, [[0, "#b8ffd4"], [0.45, "#f0a070"], [1, "rgba(0,0,0,0)"]]);
        bow(ctx, [0, h * 0.66], [w * 0.42, h * 0.5], [w, h * 0.58], h * 0.045, "#ffd0b0", 18);
        ctx.fillStyle = "#061018"; ctx.beginPath(); ctx.moveTo(0, h * 0.7); ctx.quadraticCurveTo(w * 0.45, h * 0.58, w, h * 0.64); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
        glow(ctx, w * 0.72, h * 0.78, w * 0.5, h * 0.12, [[0, "#ffc4a0"], [1, "rgba(0,0,0,0)"]]);
        for (const [x, y, arm, core, color] of [[0.22, 0.16, 5, 1.1, "#9ec4ff"], [0.3, 0.3, 4, 1.2, "#ffb060"], [0.7, 0.1, 11, 1.6, "#fff"], [0.6, 0.26, 4, 0.9, "#d0e4ff"], [0.55, 0.36, 4, 1.1, "#ffb060"], [0.78, 0.46, 6, 1.2, "#7dffc4"], [0.16, 0.5, 8, 1.3, "#ffb0c8"], [0.84, 0.56, 4, 1, "#ffb060"]]) flare(ctx, x * w, y * h, arm, core, color);
      } else if (kind === "fold") {
        ctx.fillStyle = "#12306e"; ctx.beginPath(); ctx.moveTo(0, h * 0.42); ctx.quadraticCurveTo(w * 0.4, h * 0.5, w, h * 0.36); ctx.lineTo(w, h * 0.58); ctx.quadraticCurveTo(w * 0.5, h * 0.7, 0, h * 0.62); ctx.fill();
        bow(ctx, [0, h * 0.46], [w * 0.55, h * 0.52], [w * 0.78, h * 0.48], h * 0.012, "#ff8a3a", 10);
        glow(ctx, w * 0.62, h * 0.5, w * 0.16, h * 0.06, [[0, "#fff"], [0.35, "#ffd0a0"], [1, "rgba(0,0,0,0)"]]);
        glow(ctx, w * 0.4, h * 0.68, w * 0.38, h * 0.16, [[0, "#ffe0a0"], [0.4, "#ff9850"], [1, "rgba(0,0,0,0)"]]);
      } else if (kind === "arc") {
        ctx.fillStyle = "#050c18"; ctx.beginPath(); ctx.ellipse(w * 0.85, h * 0.42, w * 0.55, h * 0.22, -0.4, 0, TAU); ctx.fill();
        bow(ctx, [w * 0.05, h * 0.92], [w * 0.28, h * 0.38], [w, h * 0.16], h * 0.07, "#d8f4ff", 28);
        bow(ctx, [w * 0.08, h * 0.9], [w * 0.32, h * 0.42], [w, h * 0.2], h * 0.018, "#fff", 8);
        flare(ctx, w * 0.62, h * 0.22, 12, 1.7, "#fff"); flare(ctx, w * 0.22, h * 0.72, 8, 1.3, "#fff");
      } else if (kind === "dune") {
        for (let i = 0; i < 4; i++) {
          const y = h * (0.52 + i * 0.1);
          ctx.beginPath(); ctx.moveTo(0, h);
          for (let x = 0; x <= w; x += 8) ctx.lineTo(x, y + sin(x * 0.008 + i) * h * 0.02 + sin(x * 0.02 + i * 2) * h * 0.008);
          ctx.lineTo(w, h); ctx.closePath(); ctx.fillStyle = i % 2 ? "#1d4e9a" : "#4a86d4"; ctx.fill();
        }
        bow(ctx, [w * 0.18, h * 0.64], [w * 0.42, h * 0.58], [w * 0.62, h * 0.6], h * 0.016, "#fff4e0", 12);
        flare(ctx, w * 0.5, h * 0.28, 14, 1.8, "#fff");
      } else if (kind === "ribbon") {
        bow(ctx, [0, h * 0.22], [w * 0.35, h * 0.48], [w * 0.55, h * 0.58], h * 0.09, "#d7ecff", 24);
        bow(ctx, [w * 0.4, h * 0.52], [w * 0.7, h * 0.7], [w, h * 0.95], h * 0.12, "#f0c070", 20);
        glow(ctx, w * 0.48, h * 0.56, w * 0.08, h * 0.04, [[0, "#ffb060"], [1, "rgba(0,0,0,0)"]]);
        for (const [x, y] of [[0.3, 0.18], [0.72, 0.3], [0.6, 0.72], [0.8, 0.84]]) flare(ctx, x * w, y * h, 4, 0.8, "#fff6e0");
      } else {
        bow(ctx, [w * 0.05, h * 0.28], [w * 0.4, h * 0.22], [w * 0.85, h * 0.4], h * 0.012, "#ffb060", 14);
        glow(ctx, w * 0.42, h * 0.48, w * 0.22, h * 0.16, [[0, "#ffe0a8"], [0.5, "#ffb060"], [1, "rgba(0,0,0,0)"]]);
        ctx.fillStyle = "#0c1838"; ctx.beginPath(); ctx.moveTo(0, h * 0.78); ctx.quadraticCurveTo(w * 0.5, h * 0.62, w, h * 0.84); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
        bow(ctx, [0, h * 0.8], [w * 0.5, h * 0.66], [w, h * 0.86], h * 0.01, "#ffc090", 8);
        flare(ctx, w * 0.55, h * 0.32, 6, 1, "#fff"); flare(ctx, w * 0.82, h * 0.4, 5, 0.9, "#fff");
      }
      dust(ctx);
    };
  };
}
const gradient = (kind) => (env) => {
  const { w, h, seed, pal } = env, F = FIELDS[kind], s = max(1, sqrt((w * h) / 4.2e5)), W = ceil(w / s), H = ceil(h / s), r = rng(seed), A = w / h, field = F.make(r, noise(seed + 1), A), c = env.canvas(W, H), x = c.getContext("2d"), d = x.createImageData(W, H), px = new Uint32Array(d.data.buffer), G = new Float32Array(W * H), V = new Float32Array(W * H), q = rng(seed + 5)
  for (let i = 0; i < G.length; i++) G[i] = q() + q() - 1
  /* the first colour is the deepest; the last step runs out to paper */
  const stops = [...pal.colors, pal.back], lut = new Uint32Array(1024); for (let i = 0; i < 1024; i++) { const [a, b, e] = rgb(ramp(stops, i / 1023)); lut[i] = (255 << 24) | (e << 16) | (b << 8) | a }
  const dust = film(env, null, 0.9)
  return (ctx, t) => {
    const f = field(t), amp = env.grain * 0.36, z = F.coarse
    if (F.columns) for (let i = 0; i < W; i++) { const col = f(((i + 0.5) / W) * A); for (let j = 0; j < H; j++) V[j * W + i] = col((j + 0.5) / H) }
    else if (z) { const M = ceil(W / z) + 2, N = ceil(H / z) + 2, C = new Float32Array(M * N); for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) C[j * M + i] = f(((i * z) / W) * A, (j * z) / H); for (let j = 0, o = 0; j < H; j++) { const b = floor(j / z), v = (j % z) / z; for (let i = 0; i < W; i++, o++) { const a = b * M + floor(i / z), u = (i % z) / z; V[o] = (C[a] * (1 - u) + C[a + 1] * u) * (1 - v) + (C[a + M] * (1 - u) + C[a + M + 1] * u) * v } } }
    else for (let j = 0, o = 0; j < H; j++) for (let i = 0; i < W; i++, o++) V[o] = f(((i + 0.5) / W) * A, (j + 0.5) / H)
    for (let i = 0; i < V.length; i++) { const e = (V[i] + G[i] * amp) * 1023; px[i] = lut[e < 0 ? 0 : e > 1023 ? 1023 : e | 0] }
    x.putImageData(d, 0, 0); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(c, 0, 0, w, h); ctx.restore(); dust(ctx)
  }
}

/* ====================  COLLAGE  ==================== */
/* Layouts split the frame into blocks; each set brings its own drawings. A tile is { still(x, b), move(x, b, t) }, both optional. */
const LAYOUT = {
  columns: (r, w, h) => { const B = [], U = max(3, round(w / (h * 0.62)) + 1), v = Array.from({ length: U }, () => 0.6 + r() * 1.1), sum = v.reduce((a, b) => a + b); let x = 0; for (const q of v) { const cw = (q / sum) * w, k = r(), p = k < 0.3 ? [1] : [0.3 + r() * 0.42]; if (p[0] < 1) p.push(1 - p[0]); let y = 0; for (const e of p) { B.push({ x, y, w: cw, h: e * h }); y += e * h } x += cw } return B },
  bands: (r, w, h) => { const B = [], N = max(3, round(h / 130)), v = Array.from({ length: N }, () => 0.7 + r() * 0.9), sum = v.reduce((a, b) => a + b); let y = 0; for (const q of v) { const bh = (q / sum) * h, k = max(2, round(w / bh / 2.3)); let x = 0; const c = Array.from({ length: k }, () => 0.45 + r() * 1.5), s = c.reduce((a, b) => a + b); for (const e of c) { B.push({ x, y, w: (e / s) * w, h: bh }); x += (e / s) * w } y += bh } return B },
  squares: (r, w, h) => { const M = max(2, round(h / 150)), s = h / M, N = ceil(w / s), used = new Set(), B = [], sx = w / N; for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { if (used.has(i + j * 99)) continue; const big = r() < 0.3 && i + 1 < N && j + 1 < M && !used.has(i + 1 + j * 99), k = big ? 2 : 1; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) used.add(i + a + (j + b) * 99); B.push({ x: i * sx, y: j * s, w: sx * k, h: s * k }) } return B },
  split: (r, w, h) => { const B = [], cut = (x, y, W, H, d) => { if (d <= 0 || (W < 110 && H < 110)) return B.push({ x, y, w: W, h: H }); const k = 0.34 + r() * 0.32; if (W > H * 1.05) { cut(x, y, W * k, H, d - 1); cut(x + W * k, y, W * (1 - k), H, d - 1) } else { cut(x, y, W, H * k, d - 1); cut(x, y + H * k, W, H * (1 - k), d - 1) } }; cut(0, 0, w, h, w * h > 9e4 ? 3 : 2); return B },
}
/* a hand-ruled line: two passes that bow a little */
const ruled = (r) => (x, a, b, c, d, lw) => { x.lineWidth = lw; const l = hypot(c - a, d - b) * 0.006 + 0.3, o = () => (r() - 0.5) * 2 * l; x.beginPath(); x.moveTo(a + o() * 0.3, b + o() * 0.3); x.bezierCurveTo(a + (c - a) * 0.33 + o(), b + (d - b) * 0.33 + o(), a + (c - a) * 0.66 + o(), b + (d - b) * 0.66 + o(), c + o() * 0.3, d + o() * 0.3); x.stroke() }
const TILES = {
  /* bench */
  rings: ({ pal }) => ({ on: "dark", move: (x, b, t) => { const q = hypot(b.w, b.h), gap = 7.5; for (const [u, v, ph, a] of [[b.w * 0.26, b.h * 0.7, 0, 0.62], [b.w * 0.8, b.h * 0.24, 0.4, 0.5]]) { x.strokeStyle = pal.shell; for (let k = 0; k * gap < q; k++) { const R = (k + ((t * 0.16 + ph) % 1)) * gap, f = 1 - R / (q * 0.86); if (f <= 0) break; x.globalAlpha = a * (0.18 + 0.82 * f); disc(x, u, v, R, 0, 0.6 + 2.6 * f * f) } x.globalAlpha = 1; disc(x, u, v, 4, pal.accent) } } }),
  plot: ({ pal, n, seed }) => ({ on: "graph", still: (x, b) => { x.strokeStyle = alpha(pal.ink, 0.3); const s = 11; for (let i = 0; i * s < b.w; i++) { x.lineWidth = i % 5 ? 0.4 : 0.9; seg(x, i * s, 0, i * s, b.h) } for (let i = 0; i * s < b.h; i++) { x.lineWidth = i % 5 ? 0.4 : 0.9; seg(x, 0, b.h - i * s, b.w, b.h - i * s) } }, move: (x, b, t) => { x.lineCap = "round"; for (const [k, lw, c] of [[0, 3.2, pal.ink], [1, 2, pal.accent]]) { x.strokeStyle = c; soft(x, Array.from({ length: 16 }, (_, i) => [(i / 15) * (b.w + 40) - 20, b.h * (0.5 + 0.42 * n(i * 0.31 + k * 7 + t * 0.06, k * 3 + (seed % 50) + 0.5))])); x.lineWidth = lw; x.stroke() } } }),
  board: ({ pal, r, rule }) => ({ on: "stone", still: (x, b) => { const N = max(3, round(b.w / 44)), M = max(2, round(b.h / 44)), px = b.w / N, py = b.h / M, q = min(px, py) * 0.27, at = (i, j) => [px * (i + 0.5), py * (j + 0.5)]
    for (let j = 1; j < M; j++) rule(x, 0, py * j, b.w, py * j, j % 2 ? 0.5 : 0.9); for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const [u, v] = at(i, j); for (const [e, l] of [[1, 1], [0.8, 0.5], [0.45, 1]]) disc(x, u, v, q * e, 0, l); disc(x, u, v, q * 0.32, alpha(pal.ink, 0.45)) }
    for (let k = 0; k < max(2, round(N * 0.6)); k++) { const [u, v] = at(floor(r() * N), floor(r() * M)), [a, c] = at(floor(r() * N), floor(r() * M)), sag = 24 + r() * b.h * 0.3; if (u === a) continue; for (const [col, l] of [[pal.stone, 7], [pal.ink, 5], [k % 2 ? pal.accent : pal.flat[2], 3]]) { x.strokeStyle = col; x.lineCap = "round"; x.beginPath(); x.moveTo(u, v); x.bezierCurveTo(u, v + sag, a, c + sag, a, c); x.lineWidth = l; x.stroke(); disc(x, u, v, l * 0.95, col); disc(x, a, c, l * 0.95, col) } } } }),
  rays: ({ rule }) => ({ still: (x, b) => { const q = hypot(b.w, b.h) * 1.05; for (let i = 0; i <= 44; i++) { const a = (i / 44) * PI * 0.5, e = i % 2 ? 0.62 : 0.8; rule(x, cos(a) * q * 0.16, b.h - sin(a) * q * 0.16, cos(a) * q * e, b.h - sin(a) * q * e, i % 2 ? 0.6 : 0.9) } for (const e of [0.16, 0.12, 0.8, 0.83]) disc(x, 0, b.h, q * e, 0, 0.9) } }),
  /* loom */
  weave: ({ pal, r }) => ({ on: "stone", still: (x, b) => { const s = 15, N = ceil(b.w / s), M = ceil(b.h / s), k = 1 + floor(r() * 3); for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const over = (i + j * k) % 4 < 2, u = i * s, v = j * s; x.fillStyle = over ? (floor(i / 4) % 3 === 1 ? pal.accent : pal.ink) : pal.shell; if (over) x.fillRect(u + 1.5, v, s - 3, s + 0.5); else x.fillRect(u, v + 1.5, s + 0.5, s - 3); x.strokeStyle = over ? alpha(pal.shell, 0.35) : alpha(pal.ink, 0.55); x.lineWidth = 0.7; for (const e of [0.35, 0.65]) over ? seg(x, u + s * e, v, u + s * e, v + s) : seg(x, u, v + s * e, u + s, v + s * e) } } }),
  punch: ({ pal, r, rule }) => ({ on: "graph", still: (x, b) => { const s = 17, N = max(3, floor((b.w - 14) / s)), M = max(2, floor((b.h - 14) / s)), ox = (b.w - (N - 1) * s) / 2, oy = (b.h - (M - 1) * s) / 2; for (let j = 0; j < M; j++) { if (j && j % 4 === 0) rule(x, 0, oy + (j - 0.5) * s, b.w, oy + (j - 0.5) * s, 0.8); for (let i = 0; i < N; i++) r() < 0.44 ? disc(x, ox + i * s, oy + j * s, s * 0.3, pal.dark) : disc(x, ox + i * s, oy + j * s, 1.3, pal.ink) } } }),
  warp: ({ pal, seed }) => ({ move: (x, b, t) => { const s = 6, N = ceil(b.w / s); for (let i = 0; i < N; i++) { const u = (i + 0.5) * s, up = i % 2 ? 1 : -1; x.strokeStyle = i % 9 === 4 ? pal.accent : pal.ink; x.beginPath(); for (let k = 0; k <= 12; k++) { const v = (k / 12) * b.h, y = u + up * 2.6 * sin((k / 12) * PI * 3 + t * 0.4 + i * 0.09 + seed); k ? x.lineTo(y, v) : x.moveTo(y, v) } x.lineWidth = i % 9 === 4 ? 2.2 : 1.1; x.stroke() } } }),
  spool: ({ pal }) => ({ on: "dark", move: (x, b, t) => { const R = min(b.w, b.h) * 0.43; x.translate(b.w / 2, b.h / 2); x.rotate(t * 0.06); x.strokeStyle = pal.shell; x.beginPath(); for (let a = 0; a < TAU * 13; a += 0.12) { const q = R * (0.26 + (0.74 * a) / (TAU * 13)); a ? x.lineTo(cos(a) * q, sin(a) * q) : x.moveTo(q, 0) } x.lineWidth = max(1.2, R * 0.03); x.stroke(); disc(x, 0, 0, R * 0.2, pal.accent); disc(x, 0, 0, R * 0.07, pal.dark); for (let i = 0; i < 6; i++) disc(x, cos((i / 6) * TAU) * R * 0.135, sin((i / 6) * TAU) * R * 0.135, R * 0.022, pal.dark) } }),
  /* weather */
  isobars: ({ pal, n, seed }) => ({ on: "graph", move: (x, b, t) => { const q = hypot(b.w, b.h) * 0.66; for (const [u, v, d, c] of [[0.36, 0.42, 3, pal.ink]]) for (let k = 1; k < 15; k++) { const R = (k / 14) * q; soft(x, Array.from({ length: 44 }, (_, i) => { const a = (i / 44) * TAU, e = R * (1 + 0.36 * n(cos(a) * 1.1 + seed, sin(a) * 1.1, k * 0.09 + t * 0.05) * min(1, k / 4)); return [b.w * u + cos(a) * e * 1.15, b.h * v + sin(a) * e * 0.9] }), true); x.strokeStyle = k % 5 === 0 ? pal.accent : c; x.lineWidth = k % 5 === 0 ? 2.4 : 1; x.stroke() } } }),
  rain: ({ pal, r }) => { const D = Array.from({ length: 150 }, () => [r(), r(), 0.5 + r()]); return { on: "dark", move: (x, b, t) => { x.lineCap = "round"; const N = min(150, (b.w * b.h) / 260); for (let i = 0; i < N; i++) { const [u, v, k] = D[i], y = ((v + t * 0.05 * k) % 1.1) * (b.h + 40) - 30, a = u * (b.w + 60) - y * 0.32 + 10; x.strokeStyle = i % 11 ? alpha(pal.shell, 0.35 + 0.4 * (k - 0.5)) : pal.accent; x.lineWidth = 1 + k; seg(x, a, y, a - 8 * k, y + 25 * k) } } } },
  halfsun: ({ pal, rule }) => ({ still: (x, b) => { const R = min(b.w * 0.36, b.h * 0.5), u = b.w / 2, v = b.h; for (let i = 0; i <= 36; i++) { const a = PI + (i / 36) * PI; rule(x, u + cos(a) * R * 1.12, v + sin(a) * R * 1.12, u + cos(a) * R * (i % 2 ? 1.45 : 1.9), v + sin(a) * R * (i % 2 ? 1.45 : 1.9), i % 2 ? 0.8 : 1.3) } disc(x, u, v, R, pal.accent, 1.4); x.save(); x.beginPath(); x.arc(u, v, R, 0, TAU); x.clip(); for (let k = 0; k < 16; k++) rule(x, u - R, v - R * (1 - (k / 16) ** 0.6), u + R, v - R * (1 - (k / 16) ** 0.6), 0.6 + k * 0.09); x.restore() } }),
  clouds: ({ pal }) => ({ on: "stone", still: (x, b) => { const s = clamp(b.w / 5, 34, 58); for (let j = -1; j < b.h / (s * 0.3) + 2; j++) for (let i = -1; i < b.w / s + 1; i++) { const u = (i + (j % 2 ? 0.5 : 0)) * s, v = j * s * 0.3; for (let k = 5; k > 0; k--) { x.strokeStyle = pal.ink; disc(x, u, v + s * 0.5, (s * 0.5 * k) / 5, k === 3 && (i * 7 + j * 5) % 11 === 0 ? pal.accent : pal.stone, k === 5 ? 1.4 : 0.8) } } } }),
  vanes: ({ pal, n, seed }) => ({ move: (x, b, t) => { const s = 27, N = max(2, round(b.w / s)), M = max(2, round(b.h / s)); x.lineCap = "round"; for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = n(i * 0.17 + seed, j * 0.17, t * 0.07) * 3.4; x.save(); x.translate(((i + 0.5) / N) * b.w, ((j + 0.5) / M) * b.h); x.rotate(a); x.strokeStyle = pal.ink; x.lineWidth = 1.5; seg(x, -10, 0, 9, 0); seg(x, 9, 0, 4, -4); seg(x, 9, 0, 4, 4); disc(x, -10, 0, 2, (i + j) % 6 ? pal.ink : pal.accent); x.restore() } } }),
  /* garden */
  frond: ({ pal, r }) => ({ on: "graph", still: (x, b) => { const N = 9, u0 = b.w * 0.5, L = min(b.w * 0.5, b.h * 0.3), lean = (r() - 0.5) * b.w * 0.2, st = (v) => [u0 + lean * sin(v * 2), b.h * (1.02 - v * 0.94)]; soft(x, Array.from({ length: 12 }, (_, i) => st(i / 11))); x.lineWidth = 2.4; x.stroke(); for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const v = 0.1 + (i / N) * 0.82, [a, c] = st(v), l = L * (1.05 - v * 0.62); x.save(); x.translate(a, c); x.rotate(s < 0 ? PI + 0.62 : -0.62); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * 0.4, -l * 0.27, l, 0); x.quadraticCurveTo(l * 0.4, l * 0.27, 0, 0); x.fillStyle = (i + (s > 0)) % 4 ? pal.leaf || pal.flat[0] : pal.accent; x.fill(); x.lineWidth = 1.2; x.stroke(); x.clip(); x.lineWidth = 0.7; seg(x, 0, 0, l, 0); for (let k = 1; k < 13; k++) { seg(x, (k / 13) * l, 0, (k / 13) * l + l * 0.12, -l * 0.2); seg(x, (k / 13) * l, 0, (k / 13) * l + l * 0.12, l * 0.2) } x.restore() } } }),
  seeds: ({ pal }) => ({ on: "dark", move: (x, b, t) => { const R = min(b.w, b.h) * 0.46, N = 260; x.translate(b.w / 2, b.h / 2); x.rotate(t * 0.03); for (let i = 1; i < N; i++) { const a = i * 2.39996, q = R * sqrt(i / N), k = R * (0.012 + 0.026 * sqrt(i / N)) * (1 + 0.16 * sin(t * 0.5 - i * 0.05)); disc(x, cos(a) * q, sin(a) * q, k, i % 13 === 0 ? pal.accent : pal.shell) } } }),
  furrows: ({ pal, r }) => ({ still: (x, b) => { const f = r() < 0.5, k = 7; for (let i = -b.h; i < b.w + b.h; i += k) { x.beginPath(); for (let v = 0; v <= b.h; v += 6) { const u = i + (f ? v : b.h - v) * 0.5 + 12 * sin(v * 0.035); v ? x.lineTo(u, v) : x.moveTo(u, v) } x.lineWidth = round(i / k) % 4 ? 1 : 2.6; x.stroke() } } }),
  pods: ({ pal }) => ({ on: "stone", still: (x, b) => { const s = clamp(min(b.w, b.h) / 2, 44, 74), N = max(1, round(b.w / s)), M = max(1, round(b.h / s)), px = b.w / N, py = b.h / M, q = min(px, py) * 0.42; for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { x.save(); x.translate((i + 0.5) * px, (j + 0.5) * py); x.rotate(((i + j) % 4) * (PI / 2)); disc(x, 0, 0, q, pal.shell, 1.4); x.beginPath(); x.arc(0, 0, q, 0, PI); x.closePath(); x.fillStyle = pal.flat[(i + j * 2) % 3]; x.fill(); x.lineWidth = 1.4; x.stroke(); for (let k = 1; k < 7; k++) { x.lineWidth = 0.7; x.beginPath(); x.arc(0, 0, (q * k) / 7, 0, PI); x.stroke() } for (const k of [-0.55, 0, 0.55]) disc(x, k * q, -q * (k ? 0.3 : 0.45), q * 0.12, pal.ink); x.restore() } } }),
  /* facade */
  arches: ({ pal, r }) => ({ on: "stone", still: (x, b) => { const N = max(2, round(b.w / 46)), M = max(1, round(b.h / 78)), px = b.w / N, py = b.h / M; for (let j = 0; j < M; j++) { x.lineWidth = 1.6; seg(x, 0, (j + 1) * py - 2, b.w, (j + 1) * py - 2); for (let i = 0; i < N; i++) { const u = (i + 0.5) * px, q = px * 0.3, top = j * py + py * 0.16 + q, lit = r() < 0.2; for (const [e, fill, l] of [[1.28, pal.shell, 1], [1, lit ? pal.accent : pal.dark, 1.3]]) { x.beginPath(); x.moveTo(u - q * e, (j + 1) * py - 5); x.lineTo(u - q * e, top); x.arc(u, top, q * e, PI, TAU); x.lineTo(u + q * e, (j + 1) * py - 5); x.closePath(); x.fillStyle = fill; x.fill(); x.lineWidth = l; x.stroke() } x.strokeStyle = alpha(lit ? pal.ink : pal.shell, 0.6); x.lineWidth = 1; seg(x, u, top - q, u, (j + 1) * py - 5); seg(x, u - q, top + q * 0.3, u + q, top + q * 0.3); x.strokeStyle = pal.ink } } } }),
  stairs: ({ pal, r }) => ({ still: (x, b) => { const N = max(4, round(b.w / 24)), s = b.w / N, f = r() < 0.5, k = b.h / N, X = (u) => (f ? u : b.w - u); x.beginPath(); x.moveTo(X(0), b.h); for (let i = 0; i < N; i++) { x.lineTo(X(i * s), b.h - (i + 1) * k * 0.9); x.lineTo(X((i + 1) * s), b.h - (i + 1) * k * 0.9) } x.lineTo(X(b.w), b.h); x.closePath(); x.fillStyle = pal.dark; x.fill(); x.save(); x.clip(); x.strokeStyle = pal.shell; for (let i = 0; i < N; i++) for (let q = 0; q < 5; q++) { x.globalAlpha = 0.75 - q * 0.13; x.lineWidth = 1.2; seg(x, X(i * s), b.h - (i + 1) * k * 0.9 + 3 + q * 3.4, X((i + 1) * s), b.h - (i + 1) * k * 0.9 + 3 + q * 3.4) } x.restore() } }),
  bricks: ({ pal, r, rule }) => ({ still: (x, b) => { const bw = 34, bh = 14; for (let j = 0; j * bh < b.h; j++) for (let i = -1; i * bw < b.w; i++) { const u = i * bw + (j % 2) * bw * 0.5, v = j * bh; if (r() < 0.16) { x.fillStyle = r() < 0.4 ? pal.accent : alpha(pal.ink, 0.45); x.fillRect(u + 1.5, v + 1.5, bw - 3, bh - 3) } if (r() < 0.3) for (let k = 4; k < bw; k += 4) { x.lineWidth = 0.6; seg(x, u + k, v + 2, u + k - 3, v + bh - 2) } rule(x, u, v, u, v + bh, 0.9) } for (let j = 0; j * bh < b.h; j++) rule(x, 0, j * bh, b.w, j * bh, 1) } }),
  blinds: ({ pal, seed }) => ({ on: "dark", move: (x, b, t) => { const N = max(2, round(b.w / 34)), M = max(2, round(b.h / 38)), px = b.w / N, py = b.h / M; for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const z = sin(i * 12.9 + j * 78.2 + seed) * 43758.5, f = z - floor(z), on = smooth(0.35, 0.75, 0.5 + 0.5 * sin(t * 0.3 + f * TAU * 3)); x.fillStyle = mix(pal.dark, f < 0.25 ? pal.accent : pal.shell, 0.12 + 0.85 * on * (f < 0.72 ? 1 : 0.1)); x.fillRect((i + 0.18) * px, (j + 0.16) * py, px * 0.64, py * 0.68); x.strokeStyle = alpha(pal.dark, 0.7); x.lineWidth = 1; for (let k = 1; k < 6; k++) seg(x, (i + 0.18) * px, (j + 0.16 + 0.113 * k) * py, (i + 0.82) * px, (j + 0.16 + 0.113 * k) * py) } } }),
}
const collage = (plan, kinds) => (env) => {
  const { w, h, seed, pal } = env, r = rng(seed), n = noise(seed + 1), B = LAYOUT[plan](r, w, h), tools = { pal, r, n, seed, rule: ruled(r) }, shift = floor(r() * kinds.length)
  /* the biggest blocks carry the drawings, the rest stay flat */
  const many = plan === "columns" ? kinds.length : ceil(B.length * 0.68); const size = B.map((b) => [b.w * b.h * (0.8 + r() * 0.4), b]).sort((a, b) => b[0] - a[0]).map((a) => a[1]); size.forEach((b, i) => { b.k = i < many ? TILES[kinds[(i + shift) % kinds.length]](tools) : {} })
  /* at least one block moves */
  if (!B.some((b) => b.k.move)) size[0].k = kinds.map((k) => TILES[k](tools)).find((k) => k.move)
  let c = floor(r() * 9), last = ""; for (const b of B) { b.c = b.k.on ? pal[b.k.on] : pal.flat[c++ % pal.flat.length]; if (b.c === last && !b.k.on) b.c = pal.flat[c++ % pal.flat.length]; last = b.c; b.edge = floor(r() * 4); b.deep = 0.35 + r() * 0.5 }
  const inside = (x, b, f) => { x.save(); x.beginPath(); x.rect(b.x, b.y, b.w, b.h); x.clip(); x.translate(b.x, b.y); x.strokeStyle = x.fillStyle = pal.ink; f(); x.restore() }
  const base = layer(env, w, h, 2, (x) => { for (const b of B) { x.fillStyle = b.c; x.fillRect(b.x, b.y, b.w + 0.6, b.h + 0.6); if (b.k.still) inside(x, b, () => b.k.still(x, b)) } })
  /* every block is stippled towards one of its sides */
  const dust = film(env, (S, W, H, s) => { for (const b of B) { const x1 = min(W, ceil((b.x + b.w) / s)), y1 = min(H, ceil((b.y + b.h) / s)); for (let y = max(0, floor(b.y / s)); y < y1; y++) for (let x = max(0, floor(b.x / s)); x < x1; x++) { const u = (x * s - b.x) / b.w, v = (y * s - b.y) / b.h, e = [u, v, 1 - u, 1 - v][b.edge]; S[y * W + x] = b.deep * smooth(0.25, 1.05, e) } } })
  return (ctx, t) => { ctx.drawImage(base, 0, 0, w, h); for (const b of B) if (b.k.move) inside(ctx, b, () => b.k.move(ctx, b, t)); dust(ctx) }
}

/* ====================  MATHS  ==================== */
/* Pictures of equations. They all share one set of colours: paper, ink, an accent and four flats. */
const stage = (env, o = {}) => { const { w, h, seed, card } = env, r = rng(seed), k = o.k ?? 0.5
  return { ...env, r, n: noise(seed + 1), U: clamp(sqrt(w * h) / 460, 0.7, 1.7), R: (card ? max(w * 0.47, h * 0.62) : min(w * 0.55, h * 0.8)) * (o.size || 1), cx: card ? w / 2 : w * (k - 0.06 + r() * 0.12), cy: card ? h * 0.52 : h * (0.48 + r() * 0.1) } }
/* a full-size drawing kept as a picture */
const sheet = (env, f, k = 2) => { const { w, h, pal } = env, c = layer(env, w, h, w * h > 9e5 ? min(k, 1.4) : k, (x) => { x.fillStyle = pal.paper; x.fillRect(0, 0, w, h); x.strokeStyle = x.fillStyle = pal.ink; x.lineCap = x.lineJoin = "round"; f(x) }); return (ctx) => ctx.drawImage(c, 0, 0, w, h) }
/* a square drawing around the origin, to be turned */
const turned = (env, d, f, k = 1.6) => { const c = layer(env, d, d, d > 1100 ? 1.1 : k, (x) => { x.translate(d / 2, d / 2); x.strokeStyle = x.fillStyle = env.pal.ink; x.lineCap = x.lineJoin = "round"; f(x) }); return (ctx, a = 0) => { ctx.save(); ctx.rotate(a); ctx.drawImage(c, -d / 2, -d / 2, d, d); ctx.restore() } }
const trace = (x, N, f, close) => { x.beginPath(); for (let i = 0; i <= N; i++) { const p = f(i / N); i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]) } if (close) x.closePath() }
const halo = (g, k = 0.5, q0 = 0.75, q1 = 1.7) => (S, W, H, s) => { for (let j = 0, i = 0; j < H; j++) for (let x = 0; x < W; x++, i++) S[i] = k * smooth(q0, q1, hypot(x * s - g.cx, j * s - g.cy) / g.R) }
const light = (h) => { const [a, b, c] = rgb(h); return (a * 0.3 + b * 0.6 + c * 0.1) / 255 }
const pack = (h) => { const [a, b, c] = rgb(h); return ((255 << 24) | (c << 16) | (b << 8) | a) >>> 0 }
const packs = (stops, N = 1024) => Uint32Array.from({ length: N }, (_, i) => pack(ramp(stops, i / (N - 1))))
/* from dark to light, whatever the palette */
const scale = (pal, ...c) => [pal.ink, ...c, pal.paper].sort((a, b) => light(a) - light(b))
/* a small picture filled number by number, shown unsmoothed so it keeps its specks */
const pixels = (env, cap = 3e5) => { const { w, h } = env, s = max(1, sqrt((w * h) / cap)), W = ceil(w / s), H = ceil(h / s), c = env.canvas(W, H), x = c.getContext("2d"), d = x.createImageData(W, H), q = rng(env.seed + 5)
  return { s, W, H, px: new Uint32Array(d.data.buffer), J: Float32Array.from({ length: W * H }, () => q() + q() - 1), show: (ctx) => { x.putImageData(d, 0, 0); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(c, 0, 0, W * s, H * s); ctx.restore() } } }

/* ---------- curves ---------- */
/* guilloche: the lathe-cut rosettes of old banknotes. Each ring is a set of waves in polar form; the rings turn against each other */
function guilloche(env) {
  const g = stage(env), { w, h, pal, r, R, cx, cy, U } = g, fold = 8 + 2 * floor(r() * 5), far = hypot(w, h) * 0.62, B = []
  for (let q = 0.1, i = 0; q * R < far && i < 6; i++) { const d = 0.17 + r() * 0.13; B.push({ q: q + d / 2, d, k: fold * (1 + (i % 3)), m: 1 + floor(r() * 3), a: r() * TAU, v: (i % 2 ? -1 : 1) * (0.012 + r() * 0.02), c: pal.flat[i % 4] }); q += d * 0.94 }
  const wave = sheet(env, (x) => { const f = 0.012 / U, a = 9 * U, e = r() * 9; x.lineWidth = 0.55 * U; for (let y = -20; y < h + 20; y += 4.2 * U) { trace(x, ceil(w / 7), (u) => [u * w, y + a * sin(u * w * f + e + y * 0.021) + a * 0.5 * sin(u * w * f * 2.7 - y * 0.013)]); x.stroke() } })
  B.forEach((b) => { const o = (b.q + b.d * 0.72) * R; b.draw = turned(env, o * 2 + 8, (x) => {
    const at = (p, s) => (u) => { const a = u * TAU, z = (b.q + b.d * 0.5 * (0.72 * sin(b.k * a + p) + 0.28 * sin(b.k * b.m * a - p * 2)) * s) * R; return [cos(a) * z, sin(a) * z] }
    x.fillStyle = b.c; x.beginPath(); x.arc(0, 0, (b.q + b.d / 2) * R, 0, TAU); x.arc(0, 0, max(0, b.q - b.d / 2) * R, TAU, 0, true); x.fill()
    const N = min(1500, b.k * 26); x.strokeStyle = light(b.c) < 0.4 ? mix(pal.paper, "#ffffff", 0.2) : pal.ink; for (let j = 0; j < 14; j++) { x.lineWidth = (j % 7 ? 0.65 : 1.25) * U; trace(x, N, at((j / 14) * TAU, 1), true); x.stroke() }
    x.lineWidth = 1.6 * U; for (const e of [-0.5, 0.5]) { x.beginPath(); x.arc(0, 0, max(0, b.q + b.d * e) * R, 0, TAU); x.stroke() } }) })
  const boss = turned(env, R * 0.26, (x) => { disc(x, 0, 0, R * 0.11, pal.paper, 1.4 * U); x.lineWidth = 0.6 * U; for (let i = 0; i < fold; i++) { trace(x, 40, (u) => { const a = u * TAU, z = R * 0.05; return [cos(a) * z + cos((i / fold) * TAU) * z, sin(a) * z + sin((i / fold) * TAU) * z] }); x.stroke() } })
  const dust = film(env, halo(g, 0.4, 0.5, 1.6), 0.85)
  return (ctx, t) => { wave(ctx); ctx.save(); ctx.translate(cx, cy); for (let i = B.length; i--; ) B[i].draw(ctx, B[i].a + t * B[i].v); boss(ctx, t * 0.05); ctx.restore(); dust(ctx) }
}
/* harmonograph: a pen hung from two swinging pendulums, each losing height as it goes */
function harmonograph(env) {
  const g = stage(env), { w, h, pal, r, R, cx, cy, U } = g, [a, b] = [[2, 3], [1, 2], [3, 4], [3, 5], [1, 3], [2, 5]][floor(r() * 6)], e = 0.004 + r() * 0.01, p = [r() * TAU, r() * TAU, r() * TAU], wide = min(1.35, (w * 0.47) / R), N = 3600, L = 44 * TAU
  const side = r() < 0.5, back = sheet(env, (x) => { x.fillStyle = pal.flat[0]; x.fillRect(side ? 0 : cx, 0, side ? cx : w - cx, h); x.lineWidth = 0.5; x.globalAlpha = 0.5; const s = 18 * U; for (let i = cx % s; i < w; i += s) seg(x, i, 0, i, h); for (let i = cy % s; i < h; i += s) seg(x, 0, i, w, i); x.globalAlpha = 1; x.lineWidth = 1; seg(x, cx, 0, cx, h); seg(x, 0, cy, w, cy) })
  const dust = film(env, halo(g, 0.5), 0.9)
  return (ctx, t) => {
    back(ctx); ctx.save(); ctx.translate(cx, cy); ctx.lineJoin = "round"
    const f = (u) => { const s = u * L, d = Math.exp(-u * 1.5), q = p[0] + t * 0.05; return [R * wide * d * (0.72 * sin(a * s + q) + 0.28 * sin((b + e) * s + p[1])), R * 0.62 * d * (0.74 * sin((b + e) * s + p[2] + t * 0.031) + 0.26 * sin(a * s - q))] }
    ;[[0, 1, pal.ink], [0.34, 1, pal.accent], [0.68, 1, pal.ink]].forEach(([u0, , c], i) => { ctx.strokeStyle = c; ctx.lineWidth = (i ? 0.75 : 0.85) * U; for (let k = 0; k < 24; k++) { trace(ctx, N / 72, (u) => f(u0 + (k + u * 1.01) / 72)); ctx.stroke() } })
    const q = f(0); disc(ctx, ...q, 4.5 * U, pal.accent, 1.2); ctx.restore(); dust(ctx)
  }
}
/* Lissajous table: one figure for each pair of whole numbers, all sharing a slowly turning phase */
function lissajous(env) {
  const { w, h, pal, r, U } = stage(env), s = h / max(2, round(h / (118 * U))), M = ceil(w / s) + 1, N = round(h / s), ox = (w - M * s) / 2, da = 1 + floor(r() * 2), db = 1 + floor(r() * 2), swap = r() < 0.5, T = []
  for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) { const c = [pal.paper, ...pal.flat][floor(r() * 5)]; T.push({ x: ox + (i + 0.5) * s, y: (j + 0.5) * s, a: i + da, b: j + db, c, ink: light(c) < 0.42 ? (light(pal.paper) > 0.5 ? pal.paper : pal.ink) : light(pal.ink) > 0.5 ? "#1c1916" : pal.ink, fill: r() < 0.3, p: r() * 0.7, v: 0.1 + r() * 0.12 }) }
  const back = sheet(env, (x) => T.forEach((k) => { x.fillStyle = k.c; x.fillRect(k.x - s / 2, k.y - s / 2, s + 0.6, s + 0.6); x.strokeStyle = k.ink; x.lineWidth = 0.7; for (let q = 1; q < 10; q++) for (const e of [-1, 1]) { const u = (q / 10 - 0.5) * s; seg(x, k.x + u, k.y + (e * s) / 2, k.x + u, k.y + e * (s / 2 - (q === 5 ? 6 : 3) * U)); seg(x, k.x + (e * s) / 2, k.y + u, k.x + e * (s / 2 - (q === 5 ? 6 : 3) * U), k.y + u) } }))
  const dust = film(env, (S, W, H, z) => { for (let j = 0, i = 0; j < H; j++) for (let x = 0; x < W; x++, i++) { const u = (((x * z - ox) / s) % 1 + 1) % 1; S[i] = 0.42 * smooth(0.35, 1.1, (u + ((j * z) / s) % 1) / 2 + 0.12) } })
  return (ctx, t) => { back(ctx); ctx.lineJoin = "round"
    for (const k of T) { const d = k.p + t * k.v, a = swap ? k.b : k.a, b = swap ? k.a : k.b, z = s * 0.36, f = (o, m) => (u) => [k.x + m * z * sin(a * u * TAU + d + o), k.y + m * z * sin(b * u * TAU)], n = 24 + 14 * max(a, b); ctx.strokeStyle = ctx.fillStyle = k.ink
      if (k.fill) { trace(ctx, n, f(0, 1), true); ctx.globalAlpha = 0.85; ctx.fill("evenodd"); ctx.globalAlpha = 1 } else for (let o = 0; o < 4; o++) { ctx.lineWidth = (o ? 0.6 : 1.7) * U; trace(ctx, n, f(o * 0.09, 1), true); ctx.stroke() }
      disc(ctx, ...f(0, 1)((t * 0.05 + k.p) % 1), 3 * U, pal.accent, 0.8) }
    dust(ctx) }
}
/* epicycles: a Fourier series drawn as wheels on wheels, and the closed line the last wheel draws */
function epicycle(env) {
  const g = stage(env, { size: 0.9 }), { w, h, pal, r, R, cx, cy, U } = g, m = 3 + floor(r() * 5), sg = r() < 0.5 ? -1 : 1, C = [{ f: 1, a: 0.5, p: 0 }]
  for (const [j, a] of [[-1, 0.27], [1, 0.12], [-2, 0.085], [2, 0.05], [-3, 0.03]]) C.push({ f: 1 + m * j, a: a * (0.75 + r() * 0.5), p: (sg * PI) / 2 * (r() < 0.6 ? 1 : 0.4) + r() * 0.5 })
  const sum = C.reduce((s, c) => s + c.a, 0), Q = (R * 0.98) / sum, at = (v, k = C.length) => { let x = 0, y = 0; for (let i = 0; i < k; i++) { const c = C[i], a = c.f * v + c.p; x += c.a * Q * cos(a); y += c.a * Q * sin(a) } return [x, y] }
  const plate = sheet(env, (x) => { x.fillStyle = pal.flat[1]; x.fillRect(0, cy, w, h - cy); x.translate(cx, cy); const N = 720, P = Array.from({ length: N }, (_, i) => at((i / N) * TAU))
    x.lineWidth = 0.6 * U; const far = hypot(w, h); for (let q = 1.06; q * R < far; q += 0.07) { x.globalAlpha = 0.55; disc(x, 0, 0, q * R, 0, (0.45 + 0.35 * (round(q / 0.07) % 4 === 0)) * U) } x.globalAlpha = 1
    disc(x, 0, 0, R * 1.02, pal.paper, 1.6 * U); for (let i = 0; i < 180; i++) { const a = (i / 180) * TAU, l = i % 15 ? (i % 5 ? 0.98 : 0.965) : 0.94; x.lineWidth = (i % 15 ? 0.6 : 1.4) * U; seg(x, cos(a) * R * l, sin(a) * R * l, cos(a) * R * 1.02, sin(a) * R * 1.02) }
    poly(x, P); x.fillStyle = pal.flat[0]; x.fill("evenodd"); x.save(); x.clip("evenodd"); x.lineWidth = 0.8 * U; for (let q = 4.5 * U; q < R; q += 4.5 * U) disc(x, 0, 0, q, 0, clamp(0.4 + (q / R) * 1.5, 0.4, 1.7) * U); for (let i = 0; i < 90; i++) { const a = (i / 90) * TAU; x.lineWidth = 0.45 * U; seg(x, cos(a) * R * 0.12, sin(a) * R * 0.12, cos(a) * R, sin(a) * R) } x.restore(); x.lineWidth = 2.6 * U; poly(x, P); x.stroke() })
  const dust = film(env, halo(g, 0.5, 0.85, 1.7), 0.85)
  return (ctx, t) => { plate(ctx); ctx.save(); ctx.translate(cx, cy); ctx.lineCap = "round"; const v = t * 0.16 + 1; let q = [0, 0]
    C.forEach((c, i) => { const e = at(v, i + 1), z = c.a * Q; ctx.globalAlpha = 0.9; ctx.strokeStyle = pal.ink; disc(ctx, ...q, z, 0, 1 * U); ctx.globalAlpha = 1; ctx.lineWidth = max(1.2, 3 - i * 0.4) * U; seg(ctx, ...q, ...e); disc(ctx, ...q, max(1.8, 5 - i * 0.7) * U, pal.paper, 1.2 * U); q = e })
    ctx.strokeStyle = pal.accent; ctx.lineWidth = 3.4 * U; trace(ctx, 70, (u) => at(v - 0.55 + 0.55 * u)); ctx.stroke(); ctx.strokeStyle = pal.ink; disc(ctx, ...q, 5 * U, pal.accent, 1.4 * U); ctx.restore(); dust(ctx) }
}

/* ---------- growth ---------- */
/* a seed head: each floret sits one golden angle, 137.5 degrees, past the last, and moves out as new ones arrive */
function seedhead(env) {
  const g = stage(env, { size: 0.58 }), { w, h, pal, r, R, cx, cy, U } = g, G = PI * (3 - sqrt(5)), N = 540, c = R / sqrt(N), arms = [8, 13, 21][floor(r() * 3)], o = r() * 99, dark = pal.flat[2], cols = [pal.flat[1], pal.flat[0], pal.flat[3]]
  const shades = Array.from({ length: arms }, (_, i) => cols.map((q) => mix(q, pal.ink, [0, 0.16, 0.32][i % 3]))), rows = 2 + floor(r() * 2), PN = 34
  const petals = turned(env, R * 3.5, (x) => { for (let k = rows; k--; ) for (let i = 0; i < PN; i++) { const a = ((i + k * 0.5) / PN) * TAU + (r() - 0.5) * 0.08, l = R * (1.42 + k * 0.17 + r() * 0.1), b = R * 0.92, y = R * 0.105; x.save(); x.rotate(a); x.beginPath(); x.moveTo(b, -y * 0.6); x.quadraticCurveTo((b + l) / 2, -y * 1.7, l, 0); x.quadraticCurveTo((b + l) / 2, y * 1.7, b, y * 0.6); x.closePath(); x.fillStyle = k % 2 ? mix(pal.flat[3], pal.ink, 0.12) : pal.flat[3]; x.fill(); x.lineWidth = 1 * U; x.stroke(); x.lineWidth = 0.55 * U; for (let j = -3; j < 4; j++) { x.beginPath(); x.moveTo(b, j * y * 0.16); x.quadraticCurveTo((b + l) / 2, j * y * 0.3, l - R * (0.07 + abs(j) * 0.055), j * y * 0.08); x.stroke() } x.restore() } })
  const back = sheet(env, (x) => { x.fillStyle = pal.flat[0]; x.fillRect(0, 0, w, h); x.fillStyle = pal.paper; if (r() < 0.5) x.fillRect(0, 0, cx, h); else x.fillRect(0, 0, w, cy) }), dust = film(env, halo(g, 0.55, 0.9, 2.6), 0.9)
  return (ctx, t) => { back(ctx); ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = ctx.fillStyle = pal.ink; petals(ctx, 0.05 * sin(t * 0.13) + o); disc(ctx, 0, 0, R * 1.02, dark, 1.5 * U); ctx.lineWidth = 0.8 * U
    const g0 = t * 1.2 + o * 7, s0 = floor(g0), fr = g0 - s0; for (let i = N; i--; ) { const m = s0 - i, q = c * sqrt(i + fr), a = m * G, z = c * (0.78 + 0.3 * (q / R)) * min(1, (i + fr) / 3), u = cos(a), v = sin(a), x = u * q, y = v * q, l = z * (0.75 + 0.55 * (q / R)), b = z * 0.72; ctx.fillStyle = shades[((m % arms) + arms) % arms][q < R * 0.4 ? 0 : q < R * 0.78 ? 1 : 2]
      ctx.beginPath(); ctx.moveTo(x + u * l, y + v * l); ctx.quadraticCurveTo(x - v * b * 1.5, y + u * b * 1.5, x - u * l, y - v * l); ctx.quadraticCurveTo(x + v * b * 1.5, y - u * b * 1.5, x + u * l, y + v * l); ctx.fill(); ctx.stroke() }
    ctx.restore(); dust(ctx) }
}
/* reaction and diffusion (the Gray-Scott equations): two chemicals, one feeding on the other, settle into spots and mazes */
function coral(env) {
  const { w, h, seed, pal, r, n } = stage(env), q = max(4.2, sqrt((w * h) / 13000)), M = ceil(w / q) + 3, N = ceil(h / q) + 3, L = M * N, F = new Float32Array(L), K = new Float32Array(L), P = pixels(env, 2.6e5), lut = packs(scale(pal, pal.flat[0], pal.flat[1])), k0 = 0.0585 + r() * 0.0014
  let A = new Float32Array(L).fill(1), B = new Float32Array(L), a2 = new Float32Array(L), b2 = new Float32Array(L), done = 0
  for (let j = 0, i = 0; j < N; j++) for (let x = 0; x < M; x++, i++) { const e = smooth(-0.45, 0.45, n((x * q) / 210, (j * q) / 210)); F[i] = 0.034 + 0.012 * e; K[i] = k0 + 0.0022 * e }
  /* small drops, far enough apart that none starves */
  for (let i = ceil(L / 150); i--; ) { const x = floor(r() * (M - 5)), y = floor(r() * (N - 5)), a = 3 + floor(r() * 3), b = 3 + floor(r() * 3); for (let v = 0; v < b; v++) for (let u = 0; u < a; u++) { const o = min(N - 1, y + v) * M + min(M - 1, x + u); A[o] = 0.5; B[o] = 0.3 + r() * 0.1 } }
  const step = () => { for (let j = 1; j < N - 1; j++) for (let i = j * M + 1, e = i + M - 2; i < e; i++) { const a = A[i], b = B[i], v = a * b * b
      a2[i] = a + 0.2 * (A[i - 1] + A[i + 1] + A[i - M] + A[i + M]) + 0.05 * (A[i - M - 1] + A[i - M + 1] + A[i + M - 1] + A[i + M + 1]) - a - v + F[i] * (1 - a)
      b2[i] = b + 0.5 * (0.2 * (B[i - 1] + B[i + 1] + B[i - M] + B[i + M]) + 0.05 * (B[i - M - 1] + B[i - M + 1] + B[i + M - 1] + B[i + M + 1]) - b) + v - (F[i] + K[i]) * b }
    for (const f of [a2, b2]) { for (let x = 0; x < M; x++) { f[x] = f[x + M]; f[L - M + x] = f[L - 2 * M + x] } for (let j = 0; j < N; j++) { f[j * M] = f[j * M + 1]; f[j * M + M - 1] = f[j * M + M - 2] } }
    ;[A, a2] = [a2, A]; [B, b2] = [b2, B] }
  const dust = film(env, vignette(0.35), 0.8), a0 = r() * TAU, sm = (a, b, v) => { v = (v - a) / (b - a); return v < 0 ? 0 : v > 1 ? 1 : v * v * (3 - 2 * v) }
  return (ctx, t) => { const want = 1500 + min(900, max(0, (t - 6) * 10)); for (let i = 0; i < 1500 && done < want; i++, done++) step()
    const lx = cos(a0 + t * 0.12) * 5.5, ly = sin(a0 + t * 0.12) * 5.5, amp = env.grain * 0.2, z = P.s / q
    for (let j = 0, o = 0; j < P.H; j++) { const v = j * z + 1, y = v | 0, fy = v - y; for (let i = 0; i < P.W; i++, o++) { const u = i * z + 1, x = u | 0, fx = u - x, k = y * M + x, a = B[k], b = B[k + 1], c = B[k + M], d = B[k + M + 1], e = a + (b - a) * fx, f = c + (d - c) * fx, V = e + (f - e) * fy, gx = (b - a) * (1 - fy) + (d - c) * fy, gy = f - e
        const T = 0.1 + 0.62 * sm(0.13, 0.24, V) + (gx * lx + gy * ly) * 0.85 + P.J[o] * amp; P.px[o] = lut[T <= 0 ? 0 : T >= 1 ? 1023 : (T * 1023) | 0] } }
    P.show(ctx); dust(ctx) }
}
/* pressed plants: each is a sentence that rewrites itself (an L-system), read out as stems and turns */
const RULES = [["X", { X: "F[+X][-X]FX", F: "FF" }, 26, 6], ["X", { X: "F[+X]F[-X]+X", F: "FF" }, 20, 6], ["X", { X: "F-[[X]+X]+F[+FX]-X", F: "FF" }, 23, 5], ["Y", { Y: "YFX[+Y][-Y]", X: "X[-FFF][+FFF]FX" }, 25, 6], ["F", { F: "F[+F]F[-F]F" }, 25, 4], ["X", { X: "F[-X]F[+X][X]", F: "FF" }, 30, 5]]
function herbarium(env) {
  const { w, h, pal, r, U } = stage(env), M = max(1, round(w / (h * 0.52))), order = RULES.map((v) => [r(), v]).sort((a, b) => a[0] - b[0]).map((a) => a[1]), cols = [pal.paper, ...pal.flat], c0 = floor(r() * 5); let x0 = 0; const W = Array.from({ length: M }, () => 0.75 + r() * 0.5), all = W.reduce((a, b) => a + b)
  const P = W.map((q, i) => { const [ax, rule, deg, it] = order[i % 6], bw = (q / all) * w, face = cols[(i + c0) % 5]; let s = ax; for (let k = 0; k < it - (w < 420 && it > 5 ? 1 : 0); k++) s = s.replace(/[A-Z]/g, (c) => rule[c] ?? c)
    /* read it once: a list of stems, each knowing its parent */
    const S = []; let p = -1, a = 0, run = 0; const st = [], turn = (deg * PI) / 180
    for (const c of s) if (c === "F") { if (run && p >= 0 && !S[p].fork && S[p].l < 9) S[p].l++; else { S.push({ p, a, l: 1, d: st.length }); p = S.length - 1 } run = 1 } else if (c === "+") { a += turn; run = 0 } else if (c === "-") { a -= turn; run = 0 } else if (c === "[") { if (p >= 0) S[p].fork = 1; st.push([p, a]) } else if (c === "]") { if (p >= 0) S[p].tip = !S[p].kids; [p, a] = st.pop(); run = 0 }
    S.forEach((e) => { e.j = 1 + (r() - 0.5) * 0.12; e.a += (r() - 0.5) * 0.09; if (e.p >= 0) S[e.p].kids = 1 }); for (let k = S.length; k--; ) { const e = S[k]; e.m = (e.m || 0) + 1; if (e.p >= 0) S[e.p].m = (S[e.p].m || 0) + e.m }
    const X = new Float32Array(S.length), Y = new Float32Array(S.length), o = { S, X, Y, x: x0, w: bw, face, dark: light(face) < 0.42, ph: r() * 9 }; let lo = 0, hi = 0, up = 0
    S.forEach((e, k) => { X[k] = (e.p < 0 ? 0 : X[e.p]) + sin(e.a) * e.l * e.j; Y[k] = (e.p < 0 ? 0 : Y[e.p]) - cos(e.a) * e.l * e.j; lo = min(lo, X[k]); hi = max(hi, X[k]); up = min(up, Y[k]) }); o.k = min((bw * 0.86) / (hi - lo), (h * 0.86) / -up); o.ox = x0 + bw / 2 - ((lo + hi) / 2) * o.k; o.oy = h * 0.5 + (-up * o.k) / 2; x0 += bw
    o.tips = S.filter((e) => !e.kids).length; const big = S[0].m; S.forEach((e) => { e.b = e.m > big * 0.18 ? 0 : e.m > big * 0.02 ? 1 : 2 }); return o })
  const ink = (o) => (o.dark ? (light(pal.ink) > 0.5 ? pal.ink : pal.paper) : light(pal.ink) > 0.5 ? "#1c1916" : pal.ink), leaf = (o, i) => { const c = [pal.accent, ...pal.flat].filter((c) => c !== o.face && abs(light(c) - light(o.face)) > 0.12); return c[i % max(1, c.length)] || ink(o) }
  const back = sheet(env, (x) => P.forEach((o) => { x.fillStyle = o.face; x.fillRect(o.x, 0, o.w + 0.6, h); x.strokeStyle = ink(o); x.globalAlpha = 0.35; x.lineWidth = 0.5; for (let y = 6 * U; y < h; y += 6 * U) seg(x, o.x, y, o.x + o.w, y); x.globalAlpha = 1 }))
  const dust = film(env, (S, W, H, s) => { P.forEach((o, i) => { for (let y = 0; y < H; y++) for (let x = floor(o.x / s); x < min(W, (o.x + o.w) / s); x++) S[y * W + x] = 0.5 * smooth(0.3, 1.1, i % 2 ? (y * s) / h : 1 - (x * s - o.x) / o.w) }) })
  return (ctx, t) => { back(ctx); ctx.lineCap = "round"
    P.forEach((o, i) => { const { S, X, Y, k, ox, oy } = o, sw = 0.05 * sin(t * 0.5 + o.ph) + 0.025 * sin(t * 1.13 + o.ph * 2), T = [new Lines(), new Lines(), new Lines()], N = S.length, lf = clamp(min(k * 2.1, sqrt((o.w * h) / o.tips) * 0.17), 1.2 * U, 5.5 * U)
      for (let e = 0; e < N; e++) { const s = S[e], px = s.p < 0 ? 0 : X[s.p], py = s.p < 0 ? 0 : Y[s.p], a = s.a + sw * (-py * k / h) * 1.6 + sw * 0.35 * s.d; X[e] = px + sin(a) * s.l * s.j; Y[e] = py - cos(a) * s.l * s.j; T[s.b].push(ox + px * k, oy + py * k, ox + X[e] * k, oy + Y[e] * k) }
      ctx.strokeStyle = ink(o); T.forEach((p, b) => { ctx.lineWidth = [3, 1.5, 0.8][b] * U; p.stroke(ctx) }); ctx.fillStyle = leaf(o, i); ctx.lineWidth = 0.6 * U; ctx.beginPath(); let got = 0
      for (let e = 0; e < N; e++) if (!S[e].kids) { const x = ox + X[e] * k, y = oy + Y[e] * k; ctx.moveTo(x + lf * sin(S[e].a), y - lf * cos(S[e].a)); ctx.ellipse(x, y, lf, lf * 0.62, S[e].a - PI / 2, 0, TAU); if (++got % 40 === 0) { ctx.fill(); ctx.stroke(); ctx.beginPath() } } ctx.fill(); ctx.stroke() })
    dust(ctx) }
}
/* many short lines gathered into a few strokes: short paths are much cheaper to fill in than one long one */
class Lines { constructor() { this.a = [] } push(...p) { this.a.push(...p) } stroke(x) { const a = this.a; x.beginPath(); for (let i = 0; i < a.length; i += 4) { if (i && i % 480 === 0) { x.stroke(); x.beginPath() } x.moveTo(a[i], a[i + 1]); x.lineTo(a[i + 2], a[i + 3]) } x.stroke() } }
/* ammonite: a tube wound on a logarithmic spiral. Turning it is the same as growing it, so it can grow for ever */
function ammonite(env) {
  const g = stage(env, { size: 1.25 }), { w, h, pal, r, R, cx, cy, U } = g, W = 2.15 + r() * 0.75, b = Math.log(W) / TAU, ribs = 20 + floor(r() * 12), bend = 0.2 + r() * 0.3, turns = 5, o = r() * TAU, D = 1 / ribs, far = hypot(w, h) * 0.75, bump = 0.028 + r() * 0.02
  const back = sheet(env, (x) => { x.fillStyle = pal.flat[0]; x.fillRect(0, 0, w, h); x.lineWidth = 0.6 * U; x.globalAlpha = 0.6; for (let i = -h; i < w + h; i += 5.5 * U) seg(x, i, 0, i - h * 0.6, h) }), dust = film(env, halo(g, 0.55, 0.7, 1.6), 0.9)
  const at = (a, s) => { const z = R * Math.exp(b * a), i = z / W, q = i + (z - i) * s; return [cos(a - bend * s * s) * q, sin(a - bend * s * s) * q] }
  const tones = [pal.paper, pal.flat[1], pal.flat[3]].map((c) => [c, mix(c, pal.ink, 0.22), mix(c, pal.ink, 0.45)])
  return (ctx, t) => { back(ctx); ctx.save(); ctx.translate(cx, cy); ctx.rotate(o); ctx.strokeStyle = pal.ink; ctx.lineJoin = "round"; const f = ((t * 0.12) % 1 + 1) % 1, base = floor(t * 0.12)
    for (let i = -turns * ribs; i < 1; i++) { const a = (i + f) * D * TAU, e = a + D * TAU, z = R * Math.exp(b * a); if (z < 3 * U || z / W > far) continue; const m = i - base, c = tones[(((m % ribs) + ribs) % ribs) % 9 === 0 ? 2 : (((m % ribs) + ribs) % ribs) % 3 === 0 ? 1 : 0]
      const front = i === 0 ? f : 1; if (front < 0.02) continue; const e2 = a + (e - a) * front, P = []; for (let k = 0; k <= 7; k++) P.push(at(a, 0.02 + (k / 7) * 0.98)); const top = at((a + e2) / 2, 1 + bump * 2.2); const Q = []; for (let k = 7; k >= 0; k--) Q.push(at(e2, 0.02 + (k / 7) * 0.98))
      const sh = ctx.createLinearGradient(...P[7], ...P[0]); sh.addColorStop(0, c[1]); sh.addColorStop(0.35, c[0]); sh.addColorStop(1, c[2]); poly(ctx, [...P, top, ...Q]); ctx.fillStyle = sh; ctx.fill(); const lw = clamp(z / 120, 0.4, 1.8) * U; ctx.lineWidth = lw; ctx.stroke()
      ctx.lineWidth = lw * 0.55; const n = clamp(round(z / 32), 1, 7); for (let j = 1; j <= n; j++) { const v = (j / (n + 1)) ** 1.4, d = a + (e2 - a) * v; ctx.beginPath(); for (let k = 0; k < 5; k++) { const p = at(d, 0.03 + (k / 4) * (0.95 - v * 0.5)); k ? ctx.lineTo(...p) : ctx.moveTo(...p) } ctx.stroke() } }
    ctx.restore(); dust(ctx) }
}

/* ---------- fields ---------- */
/* Chladni plates: sand on a ringing metal plate gathers along the lines that stay still */
function chladni(env) {
  const { w, h, pal, r } = stage(env), P = pixels(env, 3.2e5), s = h / max(2, round(h / 190)), M = ceil(w / s), N = round(h / s), ox = (w - M * s) / 2, used = Array.from({ length: N }, () => new Uint8Array(M)), T = [], modes = [[1, 4], [2, 5], [3, 5], [2, 7], [3, 7], [4, 6], [1, 6], [5, 7], [4, 7], [3, 8]], order = modes.map((m) => [r(), m]).sort((a, b) => a[0] - b[0]).map((a) => a[1]); let c0 = floor(r() * 5)
  const big = M > 1 && N > 1 ? [floor(r() * (M - 1)), floor(r() * (N - 1))] : null, put = (i, j, z) => { for (let a = 0; a < z; a++) for (let b = 0; b < z; b++) used[j + b][i + a] = 1; const k = T.length; T.push({ x: ox + i * s, y: j * s, z: z * s, a: order[k % 10], b: order[(k + 3) % 10], sg: r() < 0.5 ? 1 : -1, p: r() * 20, c: [pal.flat[2], pal.flat[0], pal.ink, pal.flat[3], pal.flat[1]][(k + c0) % 5] }) }
  if (big) put(...big, 2); for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) if (!used[j][i]) put(i, j, 1)
  for (const k of T) { k.x0 = max(0, round(k.x / P.s)); k.x1 = min(P.W, round((k.x + k.z) / P.s)); k.y0 = max(0, round(k.y / P.s)); k.y1 = min(P.H, round((k.y + k.z) / P.s)); const dark = light(k.c) < 0.5; k.sand = pack(dark ? (light(pal.paper) > 0.5 ? pal.paper : pal.ink) : light(pal.ink) < 0.5 ? pal.ink : "#1c1916"); k.shade = packs([mix(k.c, "#000000", 0.28), k.c, mix(k.c, "#ffffff", 0.12)], 64) }
  const dust = film(env, null, 0.7), tab = (m, x0, x1, o, z) => Float32Array.from({ length: x1 - x0 }, (_, i) => cos((m * PI * ((i + x0 + 0.5) * P.s - o)) / z))
  for (const k of T) k.t = [k.a, k.b].map(([m, n]) => [tab(m, k.x0, k.x1, k.x, k.z), tab(n, k.x0, k.x1, k.x, k.z), tab(m, k.y0, k.y1, k.y, k.z), tab(n, k.y0, k.y1, k.y, k.z)])
  return (ctx, t) => { const g = 0.35 + env.grain
    for (const k of T) { const v = 0.5 - 0.5 * cos((t + k.p) * 0.11), u = 1 - v, [[a, b, c, d], [e, f, l, m]] = k.t, rim = 0.035 * k.z / P.s, X = k.x1 - k.x0, Y = k.y1 - k.y0
      for (let j = 0; j < Y; j++) { const c1 = c[j], d1 = d[j] * k.sg, l1 = l[j], m1 = m[j] * k.sg; for (let i = 0, o = (j + k.y0) * P.W + k.x0; i < X; i++, o++) { const F = abs(u * (a[i] * d1 + b[i] * c1) + v * (e[i] * m1 + f[i] * l1)), J = P.J[o], q = i < rim || j < rim || X - i < rim || Y - j < rim; P.px[o] = !q && F < 0.13 + J * 0.17 * g ? k.sand : k.shade[max(0, min(63, ((q ? 0.05 : 0.42 + 0.3 * F) + J * 0.3 * g) * 63)) | 0] } } }
    P.show(ctx); dust(ctx) }
}
/* two or three stones in still water: rings that add up in some places and cancel in others */
function ripples(env) {
  const { w, h, pal, r } = stage(env), P = pixels(env, 3e5), K = 2 + floor(r() * 2), A = w / h, L = 0.05 + r() * 0.035, D = [], lut = packs(scale(pal, pal.flat[0], pal.flat[1])), C = Float32Array.from({ length: 1024 }, (_, i) => cos((i / 1024) * TAU)), a0 = r() * TAU, amp = Float32Array.from({ length: K * P.W * P.H })
  for (let k = 0; k < K; k++) { const a = a0 + (k / K) * TAU, x = A / 2 + cos(a) * A * (0.2 + r() * 0.14), y = 0.5 + sin(a) * (0.16 + r() * 0.3), d = new Uint16Array(P.W * P.H); for (let j = 0, o = 0; j < P.H; j++) for (let i = 0; i < P.W; i++, o++) { const q = hypot(((i * P.s) / h) - x, (j * P.s) / h - y); d[o] = ((q / L) * 1024) & 0xffff; amp[k * d.length + o] = 0.3 / (0.55 + q * 0.9) } D.push(d) }
  const dust = film(env, vignette(0.3), 0.8)
  return (ctx, t) => { const g = env.grain * 0.26, m = P.px.length, ph = D.map((_, k) => 4096 * 1024 - floor(t * (0.16 + k * 0.012) * 1024))
    for (let o = 0; o < m; o++) { let v = 0.5; for (let k = 0; k < K; k++) v += amp[k * m + o] * C[(D[k][o] + ph[k]) & 1023]; v += P.J[o] * g; P.px[o] = lut[v <= 0 ? 0 : v >= 1 ? 1023 : (v * 1023) | 0] }
    P.show(ctx); dust(ctx) }
}
/* magnets under paper: lines of force from pole to pole, with iron filings that turn to follow them */
function magnet(env) {
  const { w, h, pal, r, n, U } = stage(env), K = 2 * (1 + floor(r() * 2)), S = min(w, h * 1.7), Z = Array.from({ length: K }, (_, i) => { const a = (i / K) * TAU + r() * 0.9; return { x: w / 2 + cos(a) * w * (0.16 + r() * 0.13), y: h / 2 + sin(a) * h * (0.14 + r() * 0.2), q: i % 2 ? -1 : 1, p: r() * 9 } }), R = S * 0.052
  const s = 11.5 * U, G = []; for (let y = -s / 2; y < h + s; y += s * 0.8) for (let x = -s / 2; x < w + s; x += s) G.push([x + (r() - 0.5) * s * 0.8, y + (r() - 0.5) * s * 0.7, r()])
  const back = sheet(env, (x) => { x.fillStyle = pal.flat[1]; const a = r() < 0.5; if (a) x.fillRect(w / 2, 0, w / 2, h); else x.fillRect(0, h / 2, w, h / 2) }, 1), dust = film(env, vignette(0.5), 0.9)
  return (ctx, t) => { back(ctx); const Q = Z.map((z, i) => [z.x + S * 0.035 * sin(t * 0.21 + z.p), z.y + S * 0.03 * cos(t * 0.17 + z.p * 2), z.q]), f = (x, y) => { let u = 0, v = 0; for (const [a, b, q] of Q) { const dx = x - a, dy = y - b, d = q / (dx * dx + dy * dy + 30); u += dx * d; v += dy * d } return [u, v] }
    const B = [new Lines(), new Lines(), new Lines()]; for (const [x, y, e] of G) { const [u, v] = f(x, y), m = hypot(u, v) + 1e-9, l = s * (0.3 + 0.24 * e), k = m * S; B[k > 9 ? 2 : k > 4.5 ? 1 : 0].push(x - (u / m) * l, y - (v / m) * l, x + (u / m) * l, y + (v / m) * l) }
    ctx.lineCap = "round"; ctx.strokeStyle = pal.ink; B.forEach((b, i) => { ctx.lineWidth = [0.7, 1.2, 1.9][i] * U; b.stroke(ctx) })
    ctx.strokeStyle = pal.accent; ctx.lineWidth = 1.5 * U; Q.forEach(([a, b, q]) => { if (q < 0) return; for (let i = 0; i < 18; i++) { const g = ((i + 0.5) / 18) * TAU; let x = a + cos(g) * R, y = b + sin(g) * R; ctx.beginPath(); ctx.moveTo(x, y); for (let k = 0; k < 130; k++) { const [u, v] = f(x, y), m = hypot(u, v) + 1e-9, z = 7 * U; const [u2, v2] = f(x + (u / m) * z * 0.5, y + (v / m) * z * 0.5), m2 = hypot(u2, v2) + 1e-9; x += (u2 / m2) * z; y += (v2 / m2) * z; ctx.lineTo(x, y); if (x < -60 || y < -60 || x > w + 60 || y > h + 60 || Q.some((p) => p[2] < 0 && hypot(p[0] - x, p[1] - y) < R)) break } ctx.stroke() } })
    ctx.strokeStyle = pal.ink; for (const [a, b, q] of Q) { disc(ctx, a, b, R, q > 0 ? pal.accent : pal.flat[2], 1.8 * U); ctx.lineWidth = 0.7 * U; for (let i = 1; i < 6; i++) disc(ctx, a, b, R * (1 - i * 0.075), 0, 0.7 * U); const c = q > 0 ? pal.accent : pal.flat[2]; ctx.save(); ctx.strokeStyle = light(c) < 0.45 ? "#f6efe0" : "#1c1916"; ctx.lineWidth = 3 * U; seg(ctx, a - R * 0.32, b, a + R * 0.32, b); if (q > 0) seg(ctx, a, b - R * 0.32, a, b + R * 0.32); ctx.restore() }
    dust(ctx) }
}
/* wind: paths that never cross, along a field with no springs or drains. Short gusts run down them */
function wind(env) {
  const { w, h, pal, r, n, U } = stage(env), gap = 6.6 * U, q = gap / 1.4, GW = ceil(w / q) + 22, GH = ceil(h / q) + 22, occ = new Int32Array(GW * GH).fill(-1), sc = 0.0034 / U, k = 1.5 + r(), lean = (r() - 0.5) * 1.2, L = []
  const f = (x, y) => { const e = 1.5, a = (n(x * sc, (y + e) * sc) - n(x * sc, (y - e) * sc)) * 300 * k, b = -(n((x + e) * sc, y * sc) - n((x - e) * sc, y * sc)) * 300 * k, u = a + 1.5, v = b + lean, m = hypot(u, v) + 1e-6; return [u / m, v / m] }, cell = (x, y) => { const i = floor(x / q) + 10, j = floor(y / q) + 10; return i < 0 || j < 0 || i >= GW || j >= GH ? -2 : j * GW + i }
  for (let i = 0; i < 1500 && L.length < 420; i++) { const sx = r() * w, sy = r() * h, id = L.length; if (occ[cell(sx, sy)] >= 0) continue; const run = (d) => { const P = []; let x = sx, y = sy; for (let k = 0; k < 90; k++) { const [u, v] = f(x, y); x += u * d * 5 * U; y += v * d * 5 * U; const c = cell(x, y); if (c === -2 || (occ[c] >= 0 && occ[c] !== id)) break; P.push([x, y]) } return P }, P = [...run(-1).reverse(), [sx, sy], ...run(1)]; if (P.length < 14) continue
    for (const p of P) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const c = cell(p[0] + a * q * 0.8, p[1] + b * q * 0.8); if (c >= 0 && occ[c] < 0) occ[c] = id } const tone = n(sx * sc * 1.3 + 20, sy * sc * 1.3); L.push({ P, c: tone > 0.24 ? 0 : tone > -0.08 ? 1 : 2, o: r() * 99, v: 9 + r() * 9, lw: 0.8 + r() * 1.6 }) }
  const C = [pal.accent, pal.ink, light(pal.paper) > 0.5 ? pal.flat[2] : pal.flat[3]], back = sheet(env, (x) => { x.fillStyle = pal.flat[1]; x.globalAlpha = 0.55; for (let k = 0; k < 2; k++) disc(x, w * (0.2 + r() * 0.6), h * (0.2 + r() * 0.6), h * (0.24 + r() * 0.18), pal.flat[k]); x.globalAlpha = 1; for (const l of L) { x.strokeStyle = C[l.c]; x.lineWidth = l.lw * U * 0.62; soft(x, l.P); x.stroke() } }), dust = film(env, shadeNoise(n, 0.004, 0.35), 0.9)
  return (ctx, t) => { back(ctx); ctx.lineCap = "round"; for (let c = 0; c < 3; c++) { ctx.strokeStyle = C[c]; for (let z = 0; z < 2; z++) { ctx.lineWidth = (z ? 3.9 : 2.4) * U; ctx.beginPath(); for (const l of L) { if (l.c !== c) continue; const M = l.P.length, e = (l.o + t * l.v) % (M + 26), a = max(0, e - (z ? 11 : 20)), b = min(M - 1, e); if (b - a < 1) continue; ctx.moveTo(...l.P[ceil(a)]); for (let i = ceil(a) + 1; i <= b; i++) ctx.lineTo(...l.P[i]) } ctx.stroke() } } dust(ctx) }
}

/* ---------- tilings ---------- */
/* Truchet tiles: two quarter rings in opposite corners. Any turn still joins up, so the ribbons never break */
function truchet(env) {
  const { w, h, pal, r, U } = stage(env), s = h / max(3, round(h / (74 * U))), M = ceil(w / s) + 1, N = round(h / s), ox = (w - M * s) / 2, T = [], n = noise(env.seed + 3), lines = 5, B = 0.4, cols = [pal.flat[0], pal.flat[1], pal.flat[2], pal.flat[3]]
  for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) T.push({ x: ox + (i + 0.5) * s, y: (j + 0.5) * s, a: r() < 0.5 ? 0 : 1, p: r() * 40, c: floor(clamp(n(i * 0.27, j * 0.27) * 1.1 + 0.5 + (r() - 0.5) * 0.35, 0, 0.99) * 4) })
  const tile = cols.map((c) => layer(env, s, s, 2, (x) => { x.fillStyle = c; x.fillRect(0, 0, s, s); const ink = light(pal.ink) > 0.5 ? "#1c1916" : pal.ink, face = light(pal.paper) > 0.5 ? pal.paper : pal.ink
    for (const [u, v] of [[0, 0], [s, s]]) { x.strokeStyle = ink; x.lineWidth = 0.5 * U; for (let q = 0.07; q < 0.29; q += 0.055) disc(x, u, v, s * q, 0, 0.55 * U); disc(x, u, v, s * 0.5, 0, s * B + 2.4 * U); x.strokeStyle = face; disc(x, u, v, s * 0.5, 0, s * B - 0.4 * U); x.strokeStyle = ink; for (let k = 1; k < lines; k++) disc(x, u, v, s * (0.5 - B / 2 + (B * k) / lines), 0, (k === 1 || k === lines - 1 ? 1.5 : 0.7) * U) } }))
  const dust = film(env, shadeNoise(n, 0.006, 0.4), 0.95)
  const under = cols.map((c) => mix(c, "#1c1210", 0.3))
  return (ctx, t) => { for (let pass = 0; pass < 2; pass++) for (const k of T) { const v = (t + k.p) / 20, f = v % 1, turn = f < 0.07 ? smooth(0, 0.07, f) : 1, moving = turn < 1; if (moving !== !!pass) continue; const a = k.a + floor(v) + turn; if (moving) { ctx.fillStyle = under[k.c]; ctx.fillRect(k.x - s / 2 - 0.3, k.y - s / 2 - 0.3, s + 0.6, s + 0.6) } ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(((a % 4) * PI) / 2); const z = s * (moving ? 1 - 0.29 * sin(turn * PI) : 1.004); ctx.drawImage(tile[k.c], -z / 2, -z / 2, z, z); ctx.restore() } dust(ctx) }
}
/* Penrose tiles: two rhombs that fill the plane and never repeat, cut smaller and smaller by the golden ratio */
function penrose(env) {
  const g = stage(env), { w, h, pal, r, cx, cy, U } = g, far = hypot(w, h) * 0.66, phi = (1 + sqrt(5)) / 2, edge = 40 * U, k = ceil(Math.log(far / 0.8 / edge) / Math.log(phi)), D = edge * phi ** k; let T = []
  for (let i = 0; i < 10; i++) { let b = [D * cos(((2 * i - 1) * PI) / 10), D * sin(((2 * i - 1) * PI) / 10)], c = [D * cos(((2 * i + 1) * PI) / 10), D * sin(((2 * i + 1) * PI) / 10)]; if (i % 2) [b, c] = [c, b]; T.push([0, [0, 0], b, c]) }
  const on = (a, b) => [a[0] + (b[0] - a[0]) / phi, a[1] + (b[1] - a[1]) / phi]
  for (let i = 0; i < k; i++) T = T.flatMap(([q, a, b, c]) => { if (!q) { const p = on(a, b); return [[0, c, p, b], [1, p, c, a]] } const m = on(b, a), p = on(b, c); return [[1, p, c, a], [1, m, p, b], [0, p, m, a]] }).filter((t) => hypot(t[1][0], t[1][1]) < far + (D / phi ** i) * 1.7)
  /* pair the half tiles into whole rhombs */
  const seen = new Set(), P = []; for (const [q, a, b, c] of T) { const x = b[0] + c[0], y = b[1] + c[1], id = round(x * 4) + "," + round(y * 4); if (seen.has(id)) continue; seen.add(id); P.push({ q, v: [a, b, [x - a[0], y - a[1]], c], x: x / 2, y: y / 2, d: hypot(x, y) / 2, a: atan2(y, x), o: (((round((atan2(a[1] - y / 2, a[0] - x / 2) / PI) * 5) % 5) + 5) % 5) }) }
  const tone = (p) => (p.q ? [pal.flat[0], pal.flat[0], pal.flat[3], pal.flat[0], pal.flat[3]] : [pal.flat[1], pal.flat[2], pal.flat[1], pal.paper, pal.flat[2]])[p.o]
  const all = turned(env, far * 2, (x) => { x.fillStyle = "#1c1916"; x.fillRect(-far - 2, -far - 2, far * 2 + 4, far * 2 + 4); for (const p of P) { if (p.d > far + edge) continue; const c = tone(p), [a, b, e, f] = p.v; poly(x, p.v); x.fillStyle = c; x.fill(); x.save(); x.clip(); x.strokeStyle = light(c) < 0.4 ? mix(c, "#ffffff", 0.5) : light(pal.ink) > 0.5 ? "#1c1916" : pal.ink; x.lineWidth = 0.6 * U; for (let i = 1; i < 9; i++) { const u = i / 9; seg(x, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, f[0] + (e[0] - f[0]) * u, f[1] + (e[1] - f[1]) * u) } x.lineWidth = 1.7 * U; for (const m of [a, e]) disc(x, ...m, edge * (p.q ? 0.24 : 0.36), 0, 1.7 * U); x.restore(); x.strokeStyle = light(pal.ink) > 0.5 ? "#1c1916" : pal.ink; x.lineWidth = 1.8 * U; poly(x, p.v); x.stroke() } }, 1.5)
  const dust = film(env, halo({ ...g, R: far }, 0.55, 0.2, 0.95), 0.9), a0 = r() * TAU, hot = P.filter((p) => p.q && p.d < far)
  return (ctx, t) => { ctx.save(); ctx.translate(cx, cy); ctx.rotate(a0 + t * 0.008); all(ctx); ctx.fillStyle = pal.accent; const ph = t * 0.35; for (const p of hot) { const e = sin(p.d / (edge * 2.6) - ph + 2.5 * sin(p.a * 5) * 0.12); if (e < 0.72) continue; const z = min(0.66, (e - 0.72) * 4); ctx.beginPath(); p.v.forEach((v, i) => { const x = p.x + (v[0] - p.x) * z, y = p.y + (v[1] - p.y) * z; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y) }); ctx.fill() } ctx.restore(); dust(ctx) }
}
/* star pattern: lines leave the middle of every edge at one angle and meet their neighbours. The angle opens and closes */
function starwork(env) {
  const { w, h, pal, r, U } = stage(env), hex = r() < 0.4, e = (hex ? 58 : 50) * U, P = [], a0 = (r() - 0.5) * 0.5, far = hypot(w, h) / 2 + e * 2.5, ink = light(pal.ink) > 0.5 ? "#1c1916" : pal.ink, face = light(pal.paper) > 0.5 ? pal.paper : pal.ink
  const add = (x, y, n, R, a) => { if (hypot(x, y) < far) P.push({ x, y, n, m: R, a, o: hypot(x, y) }) }
  /* octagons and squares, or twelve-sided shapes and triangles */
  if (!hex) { const d = e * (1 + sqrt(2)); for (let j = -ceil(far / d); j <= far / d; j++) for (let i = -ceil(far / d); i <= far / d; i++) { add(i * d, j * d, 8, d / 2, 0); add((i + 0.5) * d, (j + 0.5) * d, 4, e / 2, PI / 4) } }
  else { const m = e / 2 / tan(PI / 12), d = 2 * m, q = e / 2 / tan(PI / 3); for (let j = -ceil(far / d) * 2; j <= (far / d) * 2; j++) for (let i = -ceil(far / d) * 2; i <= (far / d) * 2; i++) { const x = (i + j / 2) * d, y = j * d * sqrt(0.75); add(x, y, 12, m, 0); for (const s of [1, -1]) add(x + d / 2, y + s * (d * sqrt(1 / 12)), 3, q, s > 0 ? PI * 1.5 : PI / 2) } }
  const back = pal.flat[2], cols = [pal.flat[0], pal.flat[1], pal.flat[3]], dust = film(env, vignette(0.5, 0.3 + r() * 0.4, 0.3 + r() * 0.4), 0.95)
  return (ctx, t) => { ctx.fillStyle = back; ctx.fillRect(0, 0, w, h); ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(a0); ctx.lineJoin = "round"
    const S = P.map((p) => { const th = (hex ? 0.95 : 0.92) + 0.24 * sin(t * 0.22 - p.o * 0.004), T = tan(PI / p.n), V = [], s = (p.m * T) / (cos(th) + T * sin(th)), q = hypot(p.m - s * sin(th), s * cos(th)); for (let i = 0; i < p.n; i++) { const a = p.a + (i / p.n) * TAU, b = a + PI / p.n; V.push([p.x + cos(a) * p.m, p.y + sin(a) * p.m], [p.x + cos(b) * q, p.y + sin(b) * q]) } p.in = q; return V })
    P.forEach((p, i) => { poly(ctx, S[i]); ctx.fillStyle = p.n > 4 ? cols[0] : cols[1]; ctx.fill() })
    ctx.beginPath(); for (const V of S) { V.forEach((v, i) => (i ? ctx.lineTo(...v) : ctx.moveTo(...v))); ctx.closePath() } ctx.strokeStyle = ink; ctx.lineWidth = 7.4 * U; ctx.stroke(); ctx.strokeStyle = face; ctx.lineWidth = 4.8 * U; ctx.stroke(); ctx.strokeStyle = ink; ctx.lineWidth = 0.7 * U; ctx.stroke()
    P.forEach((p) => { if (p.n < 8) return; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a + PI / p.n); const R = p.in * 0.74; ctx.beginPath(); for (let i = 0; i < p.n * 2; i++) { const q = i % 2 ? R * 0.62 : R, a = (i / p.n) * PI; ctx.lineTo(cos(a) * q, sin(a) * q) } ctx.closePath(); ctx.fillStyle = cols[2]; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1 * U; ctx.stroke(); for (let i = 0; i < p.n; i++) { const a = (i / p.n) * TAU; seg(ctx, 0, 0, cos(a) * R, sin(a) * R) } disc(ctx, 0, 0, R * 0.26, pal.accent, 1 * U); ctx.restore() })
    ctx.restore(); dust(ctx) }
}
/* the hyperbolic plane in a disc: every tile is the same size in its own geometry, and the edge is infinitely far */
function hyperbolic(env) {
  const g = stage(env, { size: 0.66 }), { w, h, pal, r, R, cx, cy, U } = g, [p, q] = [[5, 4], [6, 4], [4, 6], [8, 4]][floor(r() * 4)], ch = (v) => Math.acosh(v), rin = ch(cos(PI / q) / sin(PI / p)), rout = ch(1 / (tan(PI / p) * tan(PI / q))), E = Math.tanh(rout / 2)
  /* moves are (a, b): z -> (a z + b) / (b* z + a*) */
  const mul = (m, k) => [m[0] * k[0] - m[1] * k[1] + m[2] * k[2] + m[3] * k[3], m[0] * k[1] + m[1] * k[0] - m[2] * k[3] + m[3] * k[2], m[0] * k[2] - m[1] * k[3] + m[2] * k[0] + m[3] * k[1], m[0] * k[3] + m[1] * k[2] - m[2] * k[1] + m[3] * k[0]], turn = (a) => [cos(a / 2), sin(a / 2), 0, 0], slide = (d) => [Math.cosh(d / 2), 0, Math.sinh(d / 2), 0]
  const act = (m, x, y) => { const a = m[0] * x - m[1] * y + m[2], b = m[0] * y + m[1] * x + m[3], c = m[2] * x + m[3] * y + m[0], d = m[2] * y - m[3] * x - m[1], e = c * c + d * d; return [(a * c + b * d) / e, (b * c - a * d) / e] }
  const gen = Array.from({ length: p }, (_, i) => mul(mul(turn((i / p) * TAU), slide(2 * rin)), turn(PI))), T = [{ m: [1, 0, 0, 0], s: 0 }], seen = new Set(["0,0"])
  for (let i = 0; i < T.length && T.length < 700; i++) for (const k of gen) { const m = mul(T[i].m, k), c = act(m, 0, 0), id = round(c[0] * 900) + "," + round(c[1] * 900); if (hypot(...c) > 0.982 || seen.has(id)) continue; seen.add(id); T.push({ m, s: 1 - T[i].s }) }
  /* one tile's outline, walked along true straight lines (arcs in the disc) */
  const V = []; for (let i = 0; i < p; i++) { const a = ((i - 0.5) / p) * TAU, b = ((i + 0.5) / p) * TAU, m = mul(turn((i / p) * TAU), slide(rin)), half = Math.tanh(Math.asinh(sin(PI / p) * Math.sinh(rout)) / 2); for (let k = 0; k < 6; k++) V.push(act(m, 0, half * (k / 3 - 1))) }
  const two = [pal.flat[0], light(pal.flat[1]) - light(pal.flat[0]) > 0.12 || light(pal.flat[0]) - light(pal.flat[1]) > 0.12 ? pal.flat[1] : pal.paper], ink = light(pal.ink) > 0.5 ? "#1c1916" : pal.ink
  const back = sheet(env, (x) => { x.fillStyle = pal.paper; x.fillRect(0, 0, w, h); x.lineWidth = 0.6 * U; const far = hypot(w, h); for (let q = R * 1.03; q < far; q += 6 * U) disc(x, cx, cy, q, 0, clamp(1.6 - (q - R) / (R * 0.5), 0.35, 1.6) * U); disc(x, cx, cy, R * 1.02, ink) }), dust = film(env, (S, W, H, s) => { for (let j = 0, i = 0; j < H; j++) for (let x = 0; x < W; x++, i++) { const q = hypot(x * s - cx, j * s - cy) / R; S[i] = q > 1 ? 0.3 * smooth(1, 1.6, q) : 0.45 * smooth(0.45, 1, q) } }, 0.9), spin = r() * TAU
  return (ctx, t) => { back(ctx); ctx.save(); ctx.translate(cx, cy); ctx.lineJoin = "round"; const view = mul(mul(turn(t * 0.05 + spin), slide(0.55 + 0.35 * sin(t * 0.13))), turn(-t * 0.08)), L = p * 6
    for (const k of T) { const m = mul(view, k.m), c = act(m, 0, 0), d = 1 - c[0] * c[0] - c[1] * c[1], z = d * R * E; if (z < 2 || abs(c[0] * R + cx - w / 2) > w / 2 + z * 1.5 || abs(c[1] * R + cy - h / 2) > h / 2 + z * 1.5) continue; const st = z > 34 * U ? 1 : z > 9 ? 2 : 3
      const rings = z > 60 * U ? 5 : z > 26 * U ? 3 : z > 12 * U ? 2 : 1; for (let a = 0; a < rings; a++) { const f = 1 - a / rings; ctx.beginPath(); for (let i = 0; i < L; i += a ? min(3, st * (a > 1 ? 3 : 1)) : st) { const s = a ? f * (a % 2 && i % 6 === 0 ? 1 : a % 2 ? 0.86 : 1) : 1, v = act(m, V[i][0] * s, V[i][1] * s); i ? ctx.lineTo(v[0] * R, v[1] * R) : ctx.moveTo(v[0] * R, v[1] * R) } ctx.closePath(); ctx.fillStyle = (a + k.s) % 2 ? two[0] : two[1]; if (a === rings - 1 && a) ctx.fillStyle = k.s ? pal.accent : pal.flat[3]; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = clamp(z / 34, 0.35, 1.7) * U * (a ? 0.7 : 1); ctx.stroke() } }
    ctx.strokeStyle = ink; disc(ctx, 0, 0, R, 0, 3 * U); ctx.restore(); dust(ctx) }
}

/* ---------- chaos ---------- */
/* Lorenz's weather: three small equations whose path never settles and never repeats, turned in space */
function lorenz(env) {
  const g = stage(env), { w, h, pal, r, R, cx, cy, U } = g, N = 5200, P = new Float32Array(N * 3); let x = 1 + r(), y = r(), z = 20 + r() * 9; for (let i = -600; i < N; i++) { for (let k = 0; k < 2; k++) { const d = 0.0048, a = 10 * (y - x), b = x * (28 - z) - y, c = x * y - (8 / 3) * z, x2 = x + (a * d) / 2, y2 = y + (b * d) / 2, z2 = z + (c * d) / 2; x += 10 * (y2 - x2) * d; y += (x2 * (28 - z2) - y2) * d; z += (x2 * y2 - (8 / 3) * z2) * d } if (i >= 0) P.set([x, y, z - 25], i * 3) }
  const back = sheet(env, (x) => { const a = r() < 0.5; x.fillStyle = pal.flat[1]; x.fillRect(0, a ? cy + R * 0.32 : 0, w, a ? h : cy - R * 0.1); disc(x, cx + (r() - 0.5) * R * 0.5, cy, R * 0.52, pal.flat[0]) ; x.lineWidth = 0.5 * U; x.globalAlpha = 0.6; for (let y = 5; y < h; y += 5.5 * U) seg(x, 0, y, w, y) }, 1.5), dust = film(env, halo(g, 0.5, 0.5, 1.6), 0.9), a0 = r() * 0.9 - 0.45, k = (R * 0.84) / 27, sx = min(1.35, (w * 0.46) / R)
  return (ctx, t) => { back(ctx); ctx.save(); ctx.translate(cx, cy); ctx.lineJoin = "round"; const a = a0 + 0.5 * sin(t * 0.09), c = cos(a), s = sin(a), X = new Float32Array(N), Y = new Float32Array(N); for (let i = 0; i < N; i++) { X[i] = (P[i * 3] * c + P[i * 3 + 1] * s * 0.8) * k * sx; Y[i] = -(P[i * 3 + 2] * 0.94 + (P[i * 3 + 1] * c - P[i * 3] * s) * 0.2) * k * 0.78 }
    for (const [i0, i1, col, lw] of [[0, N * 0.55, pal.ink, 0.7], [N * 0.55, N * 0.8, pal.accent, 0.95], [N * 0.8, N, pal.ink, 0.95]]) { ctx.strokeStyle = col; ctx.lineWidth = lw * U; ctx.beginPath(); for (let i = floor(i0); i < i1; i++) { ctx.lineTo(X[i], Y[i]); if (i % 60 === 59) { ctx.stroke(); ctx.beginPath(); ctx.moveTo(X[i], Y[i]) } } ctx.stroke() }
    ctx.strokeStyle = pal.ink; for (let j = 0; j < 3; j++) { const e = floor((t * 34 + j * 1700) % (N - 60)); ctx.lineCap = "round"; ctx.strokeStyle = light(pal.paper) > 0.5 ? pal.paper : pal.ink; ctx.lineWidth = 3 * U; ctx.beginPath(); for (let i = e; i < e + 44; i++) ctx.lineTo(X[i], Y[i]); ctx.stroke(); ctx.strokeStyle = "#1c1916"; disc(ctx, X[e + 44], Y[e + 44], 5.4 * U, [pal.accent, pal.flat[3], pal.flat[2]][j], 1.4 * U) }
    ctx.restore(); dust(ctx) }
}
/* silk: a million landings of one hopping point (the Clifford map), counted like exposures on a photographic plate */
function silk(env) {
  const { w, h, seed, pal, r } = stage(env), P = pixels(env, 3.6e5), { W, H } = P, D = new Float32Array(W * H), hop = (q, x, y) => [sin(q[0] * y) + q[2] * cos(q[0] * x), sin(q[1] * x) + q[3] * cos(q[1] * y)]; let best, top = -1
  /* try a few settings and keep the one that spreads widest */
  for (let k = 0; k < 40; k++) { const s = () => (r() < 0.5 ? -1 : 1), q = [s() * (1.35 + r() * 0.6), s() * (1.35 + r() * 0.6), s() * (0.4 + r() * 0.8), s() * (0.4 + r() * 0.8)], B = new Uint8Array(1600); let x = 0.1, y = 0.1, n = 0; for (let i = 0; i < 3000; i++) { [x, y] = hop(q, x, y); const o = floor((x / 2.4 / 2 + 0.5) * 40) * 40 + floor((y / 2.4 / 2 + 0.5) * 40); if (!B[o]) { B[o] = 1; n++ } } if (n > top) { top = n; best = q } }
  const [a, b, c, d] = best, tilt = r() * TAU, ct = cos(tilt), st = sin(tilt), k = (max(W, H * 1.35) * 0.62) / 2.2, kx = W / 2, ky = H / 2; let x = 0.1, y = 0.1, big = 0; const at = (x, y) => [kx + (x * ct - y * st) * k, ky + (x * st + y * ct) * k * 0.72]
  for (let i = 0; i < 1.5e6; i++) { const u = sin(a * y) + c * cos(a * x); y = sin(b * x) + d * cos(b * y); x = u; const X = (kx + (x * ct - y * st) * k) | 0, Y = (ky + (x * st + y * ct) * k * 0.72) | 0; if (X > 0 && Y > 0 && X < W && Y < H) { const v = ++D[Y * W + X]; if (v > big) big = v } }
  const lg = 1 / Math.log(1 + big * 0.35), stops = light(pal.paper) > 0.5 ? [pal.paper, pal.flat[1], pal.flat[0], pal.ink] : [pal.paper, pal.flat[0], pal.accent, pal.ink], lut = packs(stops); for (let i = 0; i < D.length; i++) D[i] = Math.log(1 + D[i]) * lg * 1.06
  const dust = film(env, vignette(0.35), 0.85), M = 5200
  let kept = -1
  return (ctx, t) => { if (kept !== env.grain) { kept = env.grain; for (let i = 0; i < D.length; i++) { const v = D[i] + P.J[i] * 0.16 * kept * (0.35 + D[i]); P.px[i] = lut[v <= 0 ? 0 : v >= 1 ? 1023 : (v * 1023) | 0] } }
    P.show(ctx); const s = P.s, e = 0.02 * sin(t * 0.21), z = max(1, s) * 1.05, q = [a + e, b - e * 0.7, c, d]; let x = 0.1, y = 0.1; ctx.fillStyle = light(pal.paper) > 0.5 ? pal.accent : pal.flat[3]; ctx.beginPath(); for (let i = 0; i < M; i++) { [x, y] = hop(q, x, y); if (i < 20) continue; const p = at(x, y); ctx.rect(p[0] * s, p[1] * s, z, z) } ctx.fill(); dust(ctx) }
}
/* cascade: x becomes r x (1 - x). Turn r up and one answer splits into two, four, eight, then chaos, with calm windows */
function cascade(env) {
  const { w, h, pal, r, U } = stage(env), P = pixels(env, 3.6e5), { W, H, s } = P, a = 2.85 + r() * 0.3, b = 4 - r() * 0.06, flip = r() < 0.5, down = r() < 0.5, lut = packs(light(pal.paper) > 0.5 ? [pal.paper, pal.flat[1], pal.flat[0], pal.ink, pal.ink] : [pal.paper, pal.flat[0], pal.accent, pal.ink, pal.ink]), rate = (u) => a + (b - a) * (1 - (1 - (flip ? 1 - u : u)) ** 1.5), Yof = (v) => (down ? v : 1 - v) * 0.92 + 0.04, D = new Float32Array(W * H)
  for (let i = 0; i < W; i++) { const q = rate((i + 0.5) / W); let x = 0.4 + i * 1e-4; for (let k = 0; k < 260; k++) x = q * x * (1 - x); for (let k = 0; k < 900; k++) { x = q * x * (1 - x); D[floor(Yof(x) * H) * W + i] += 1 } }
  let kept = -1; const dust = film(env, null, 0.85)
  return (ctx, t) => { if (kept !== env.grain) { kept = env.grain; for (let j = 0, o = 0; j < H; j++) for (let i = 0; i < W; i++, o++) { const v = D[o] ? clamp(0.18 + (Math.log(1 + D[o]) / Math.log(60)) * 0.85) : 0.02 + 0.2 * smooth(0.2, 1, (flip ? 1 - i / W : i / W)) * (0.4 + j / H); P.px[o] = lut[floor(clamp(v + P.J[o] * 0.2 * kept, 0, 0.999) * 1024)] } }
    P.show(ctx)
    /* a needle walks along r; its beads are the answers there, joined by the hops between them */
    const u = 0.5 + 0.44 * sin(t * 0.07 + 0.9), q = rate(u), X = u * w, Q = []; let x = 0.4; for (let k = 0; k < 400; k++) x = q * x * (1 - x); for (let k = 0; k < 24; k++) { x = q * x * (1 - x); Q.push(Yof(x) * h) } ctx.strokeStyle = pal.ink; ctx.lineWidth = 1.2 * U; seg(ctx, X, 0, X, h); ctx.lineWidth = 0.8 * U; for (let k = 1; k < 9; k++) { ctx.beginPath(); ctx.ellipse(X, (Q[k] + Q[k - 1]) / 2, abs(Q[k] - Q[k - 1]) * 0.24, abs(Q[k] - Q[k - 1]) / 2, 0, (k % 2 ? -PI : 0) / 2 + (k % 2 ? 0 : PI / 2), (k % 2 ? PI : 0) / 2 + (k % 2 ? 0 : PI * 1.5)); ctx.stroke() } ctx.strokeStyle = "#1c1916"; for (const y of Q) disc(ctx, X, y, 4.2 * U, pal.accent, 1.2 * U); dust(ctx) }
}

/* ---------- press ---------- */
/* Anthropic-ish print language: warm paper, clay and ink, marks made by hand */
function pressDither(env) {
  const { w, h, pal, r, n, U } = stage(env), step = max(3, 3.4 * U), ox = w * (0.3 + r() * 0.4), oy = h * (0.3 + r() * 0.4), rad = min(w, h) * (0.3 + r() * 0.16), bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], warm = [pal.accent, pal.soft, pal.flat[1]]
  const back = sheet(env, (x) => {
    for (let y = step / 2; y < h; y += step) for (let u = step / 2; u < w; u += step) {
      const d = hypot(u - ox, y - oy) / rad + n(u * 0.012, y * 0.012) * 0.34
      if (d > 1) continue
      const v = 1 - d, th = (bayer[(floor(y / step) % 4) * 4 + (floor(u / step) % 4)] + 0.5) / 16
      if (v < th) continue
      x.fillStyle = warm[v > 0.62 ? 0 : v > 0.3 ? 1 : 2]; x.beginPath(); x.arc(u, y, step * (0.2 + v * 0.28), 0, TAU); x.fill()
    }
  }, 1.4)
  return (ctx, t) => {
    back(ctx)
    ctx.fillStyle = alpha(pal.accent, 0.5); ctx.beginPath(); ctx.arc(ox + cos(t * 0.2) * rad * 0.5, oy + sin(t * 0.2) * rad * 0.5, 2.4 * U, 0, TAU); ctx.fill()
  }
}
function pressHatch(env) {
  const { w, h, pal, r, n, U } = stage(env), cx = w / 2, cy = h / 2, R = min(w, h) * 0.36, tilt = (r() - 0.5) * 0.6
  const pts = Array.from({ length: 140 }, (_, i) => { const a = (i / 140) * TAU, rr = R * (0.82 + 0.28 * n(cos(a) * 1.2 + 5, sin(a) * 1.2, 1.7)); return [cos(a) * rr, sin(a) * rr] })
  const back = sheet(env, (x) => {
    x.save(); x.translate(cx, cy); x.rotate(tilt)
    poly(x, pts); x.fillStyle = pal.soft; x.fill()
    x.save(); x.clip()
    for (let y = -R * 1.5; y < R * 1.5; y += 4.2 * U) {
      x.beginPath()
      for (let u = -R * 1.5; u <= R * 1.5; u += 5 * U) { const yy = y + n(u * 0.02, y * 0.02, 3) * 9; u === -R * 1.5 ? x.moveTo(u, yy) : x.lineTo(u, yy) }
      x.strokeStyle = pal.ink; x.lineWidth = (0.35 + 1.5 * (0.5 + 0.5 * n(0, y * 0.02, 9))) * U; x.stroke()
    }
    for (let k = 0; k < 3; k++) {
      x.save(); x.rotate(PI / 4 + k * 0.9)
      for (let u = -R * 2; u < R * 2; u += 7 * U) {
        const band = smooth(0.1, 0.9, 0.5 + 0.5 * n(u * 0.01, k * 7, 2)); if (band < 0.35) continue
        x.beginPath(); x.moveTo(u, -R * 1.6); x.lineTo(u, R * 1.6); x.strokeStyle = alpha(pal.accent, band * 0.45); x.lineWidth = 1.2 * U; x.stroke()
      }
      x.restore()
    }
    x.restore()
    poly(x, pts); x.strokeStyle = pal.ink; x.lineWidth = 1.8 * U; x.stroke()
    x.restore()
  }, 1.6)
  return (ctx, t) => {
    back(ctx)
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt); ctx.strokeStyle = alpha(pal.accent, 0.55); ctx.lineWidth = 1.1 * U
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(0, 0, R * (0.45 + k * 0.22), t * 0.15 + k, t * 0.15 + k + 1.1); ctx.stroke() }
    ctx.restore()
  }
}
function pressStipple(env) {
  const { w, h, pal, r, n, U } = stage(env), cx = w / 2, cy = h / 2, R = min(w, h) * 0.38, dots = []
  for (let i = 0; i < 14000; i++) {
    const x = r() * w, y = r() * h, d = hypot(x - cx, y - cy) / R
    if (d > 1.05) continue
    if (r() > (1 - d) * 0.9 + 0.45 * n(x * 0.01, y * 0.01, 2.7)) continue
    dots.push([x, y, 0.5 + r() * 1.3])
  }
  const back = sheet(env, (x) => { x.fillStyle = pal.ink; for (const [a, b, s] of dots) { x.beginPath(); x.arc(a, b, s * U, 0, TAU); x.fill() } }, 1.8)
  return (ctx, t) => {
    back(ctx)
    ctx.strokeStyle = alpha(pal.accent, 0.6); ctx.lineWidth = 1.1 * U
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(cx, cy, R * (0.4 + k * 0.24), sin(t * 0.1 + k) - 0.6, sin(t * 0.1 + k) + 1.7); ctx.stroke() }
  }
}

/* ---------- vista ---------- */
/* Rolling country after the landscape photographs: layered hills, a big
   sky, one tree and a very small figure. */
function vistaTree(ctx, x, y, size, pal, t, n) {
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = max(1, size * 0.09);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + sin(t * 0.1) * size * 0.06, y - size);
  ctx.stroke();
  ctx.fillStyle = alpha(pal.flat[3], 0.85);
  ctx.beginPath();
  for (let a = 0; a <= TAU + 0.01; a += 0.2) {
    const rad = size * (0.42 + 0.16 * n(cos(a) + 5, sin(a), 2));
    const px = x + cos(a) * rad;
    const py = y - size + sin(a) * rad * 0.7;
    a ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}
function vistaHills(env) {
  const { w, h, pal, r, n, U } = stage(env);
  const horizon = h * (0.38 + r() * 0.14);
  const sunX = w * (0.15 + r() * 0.7);
  const sunY = horizon * (0.3 + r() * 0.45);
  const layers = Array.from({ length: 5 }, (_, i) => ({
    base: horizon + (h - horizon) * (i / 4) ** 1.5,
    amp: h * (0.025 + i * 0.012),
    freq: 0.5 + r() * 0.8,
    phase: r() * TAU,
    col: mix(pal.flat[0], pal.flat[1], (i / 4) * 0.7),
  }));
  const clouds = Array.from({ length: 4 }, () => ({
    x: r() * w,
    y: horizon * (0.15 + r() * 0.55),
    s: 0.5 + r() * 0.9,
    v: 1.5 + r() * 5,
  }));
  const tree = { x: w * (0.15 + r() * 0.7), layer: 2 + floor(r() * 2), s: 0.6 + r() * 0.7 };
  const figure = { x: w * (0.25 + r() * 0.5), layer: 3 };
  const grass = Array.from({ length: round(w * 0.7) }, () => ({
    x: r() * w,
    y: h * (0.8 + r() * 0.2),
    l: 3 + r() * 8,
    a: (r() - 0.5) * 0.6,
  }));
  return (ctx, t) => {
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, pal.paper);
    sky.addColorStop(1, mix(pal.paper, "#ffffff", 0.55));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, h * 0.32);
    glow.addColorStop(0, alpha(pal.accent, 0.45));
    glow.addColorStop(1, alpha(pal.accent, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, horizon);
    for (const c of clouds) {
      const x = ((c.x + t * c.v) % (w + 200)) - 100;
      ctx.fillStyle = alpha("#ffffff", 0.45);
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(x + i * 24 * c.s, c.y + sin(i * 2 + c.x) * 5, (26 - i * 3) * c.s, 9 * c.s, 0, 0, TAU);
        ctx.fill();
      }
    }
    layers.forEach((layer, i) => {
      const ys = [];
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 6) {
        const y = layer.base + sin(x * 0.0045 * layer.freq + layer.phase + t * 0.04) * layer.amp + n(x * 0.0035, i * 9.3, t * 0.02) * layer.amp * 0.9;
        ys.push([x, y]);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = layer.col;
      ctx.fill();
      ctx.beginPath();
      ys.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.strokeStyle = alpha(mix(layer.col, "#ffffff", 0.3), 0.4);
      ctx.lineWidth = U;
      ctx.stroke();
      const at = ys[floor(tree.x / 6)]?.[1] ?? layer.base;
      if (i === tree.layer) vistaTree(ctx, tree.x, at, tree.s * h * 0.08, pal, t, n);
      if (i === figure.layer) {
        const y = ys[floor(figure.x / 6)]?.[1] ?? layer.base;
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 2 * U;
        ctx.beginPath();
        ctx.moveTo(figure.x, y);
        ctx.lineTo(figure.x, y - 10 * U);
        ctx.stroke();
      }
    });
    ctx.strokeStyle = alpha(pal.accent, 0.7);
    ctx.lineWidth = U;
    for (const g of grass) {
      ctx.beginPath();
      ctx.moveTo(g.x, g.y);
      ctx.lineTo(g.x + sin(g.a + t * 0.4) * g.l * 0.3, g.y - g.l);
      ctx.stroke();
    }
  };
}
function vistaCoast(env) {
  const { w, h, pal, r, n, U } = stage(env);
  const horizon = h * (0.4 + r() * 0.1);
  const shore = h * (0.62 + r() * 0.08);
  const sunX = w * (0.2 + r() * 0.6);
  const sunY = horizon * (0.3 + r() * 0.4);
  const peakX = w * (0.2 + r() * 0.6);
  const peakH = h * (0.05 + r() * 0.07);
  const flowers = Array.from({ length: round(w * 0.5) }, () => ({
    x: r() * w,
    y: shore + r() * (h - shore),
    s: 0.8 + r() * 1.6,
    gold: r() < 0.7,
  }));
  return (ctx, t) => {
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, pal.paper);
    sky.addColorStop(1, mix(pal.paper, "#ffffff", 0.6));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, h * 0.3);
    glow.addColorStop(0, alpha(pal.accent, 0.5));
    glow.addColorStop(1, alpha(pal.accent, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, horizon + 2);
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    for (let x = 0; x <= w; x += 8) ctx.lineTo(x, horizon - peakH * Math.exp(-(((x - peakX) / (w * 0.22)) ** 2)) * (0.85 + 0.15 * n(x * 0.01, 2)));
    ctx.lineTo(w, horizon + 4);
    ctx.lineTo(0, horizon + 4);
    ctx.closePath();
    ctx.fillStyle = mix(pal.sea, pal.ink, 0.25);
    ctx.fill();
    ctx.fillStyle = pal.sea;
    ctx.fillRect(0, horizon + 2, w, shore - horizon);
    for (let i = 0; i < 90; i++) {
      const y = horizon + 4 + ((i * 37) % max(1, shore - horizon - 6));
      const x = (i * 211 + t * (6 + (i % 5))) % w;
      ctx.strokeStyle = alpha("#ffffff", 0.18 + (i % 4) * 0.05);
      ctx.lineWidth = U;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 10 + (i % 7) * 4, y);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, shore);
    for (let x = 0; x <= w; x += 6) {
      const y = shore + sin(x * 0.006 + 1) * 6 + n(x * 0.004, 5, t * 0.03) * 9;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = mix(pal.flat[0], pal.flat[1], 0.45);
    ctx.fill();
    for (const f of flowers) {
      ctx.fillStyle = f.gold ? alpha(pal.accent, 0.85) : alpha("#ffffff", 0.8);
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.s * U, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = alpha(pal.flat[3], 0.6);
    ctx.lineWidth = U;
    for (let i = 0; i < round(w * 0.5); i++) {
      const x = ((i * 97 + t * 3) % w);
      const y = shore + ((i * 53) % max(1, h - shore));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + sin(i + t * 0.3) * 3, y - 5);
      ctx.stroke();
    }
  };
}

/* ---------- horizon ---------- */
/* Minimal film stills: a split horizon, a moon or a floating plane, and a
   very small figure, after the vextral_vex photographs. */
const horizonDust = (env, line, above, below) =>
  film(env, (S, W, H, s) => {
    for (let j = 0, i = 0; j < H; j++)
      for (let x = 0; x < W; x++, i++) S[i] = j * s < line ? above : below;
  }, 0.9);
function horizonMoon(env) {
  const { w, h, pal, r, U } = stage(env);
  const line = h * (0.45 + r() * 0.22);
  const moonX = w * (0.25 + r() * 0.5);
  const moonY = line * (0.2 + r() * 0.5);
  const moonR = min(w, h) * (0.02 + r() * 0.02);
  const dust = horizonDust(env, line, 0.2, 0.5);
  return (ctx, t) => {
    const sky = ctx.createLinearGradient(0, 0, 0, line);
    sky.addColorStop(0, pal.flat[0]);
    sky.addColorStop(1, mix(pal.flat[1], pal.paper, 0.35));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, line);
    ctx.fillStyle = mix(pal.paper, pal.flat[1], 0.22);
    ctx.fillRect(0, line, w, h - line);
    ctx.strokeStyle = alpha(pal.paper, 0.45);
    for (let y = line + 6; y < h; y += 5 + (y - line) * 0.06) {
      ctx.lineWidth = U * (0.35 + ((y - line) / h) * 1.2);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + sin(y * 0.05 + t * 0.1) * 1.5);
      ctx.stroke();
    }
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = moonR * 0.45;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR, -PI * 0.65, PI * 0.65);
    ctx.stroke();
    dust(ctx);
  };
}
function horizonFloat(env) {
  const { w, h, pal, r, U } = stage(env);
  const line = h * (0.42 + r() * 0.16);
  const cx = w * (0.35 + r() * 0.3);
  const cy = line + h * 0.08;
  const size = min(w, h) * (0.18 + r() * 0.1);
  const dust = horizonDust(env, line, 0.15, 0.45);
  return (ctx, t) => {
    const sky = ctx.createLinearGradient(0, 0, 0, line);
    sky.addColorStop(0, mix(pal.flat[1], pal.paper, 0.15));
    sky.addColorStop(1, pal.flat[0]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, line);
    const sea = ctx.createLinearGradient(0, line, 0, h);
    sea.addColorStop(0, mix(pal.flat[0], pal.ink, 0.1));
    sea.addColorStop(1, mix(pal.flat[0], pal.ink, 0.55));
    ctx.fillStyle = sea;
    ctx.fillRect(0, line, w, h - line);
    ctx.strokeStyle = alpha(pal.paper, 0.25);
    for (let y = line + 4; y < h; y += 7) {
      ctx.lineWidth = U * (0.4 + ((y - line) / h) * 1.1);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + sin(y * 0.04 + t * 0.15) * 2);
      ctx.stroke();
    }
    const bob = sin(t * 0.2) * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - size * 0.22 + bob);
    ctx.lineTo(cx + size, cy + bob);
    ctx.lineTo(cx, cy + size * 0.22 + bob);
    ctx.lineTo(cx - size, cy + bob);
    ctx.closePath();
    ctx.fillStyle = mix(pal.flat[1], pal.paper, 0.25);
    ctx.fill();
    ctx.strokeStyle = alpha(pal.paper, 0.6);
    ctx.lineWidth = U;
    ctx.stroke();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2 * U;
    ctx.beginPath();
    ctx.moveTo(cx, cy - size * 0.04 + bob);
    ctx.lineTo(cx, cy - size * 0.04 - 9 * U + bob);
    ctx.stroke();
    dust(ctx);
  };
}
function horizonDune(env) {
  const { w, h, pal, r, n, U } = stage(env);
  const figureX = w * (0.3 + r() * 0.4);
  const dust = horizonDust(env, h * 0.35, 0.55, 0.35);
  return (ctx, t) => {
    ctx.fillStyle = pal.flat[0];
    ctx.fillRect(0, 0, w, h);
    for (let k = 0; k < 4; k++) {
      const col = mix(pal.flat[0], pal.flat[1], 0.18 + k * 0.22);
      ctx.strokeStyle = alpha(col, 0.55);
      ctx.lineWidth = U * (0.5 + k * 0.45);
      for (let i = 0; i < 60; i++) {
        ctx.beginPath();
        for (let x = -20; x <= w + 20; x += 14) {
          const y =
            h * (0.12 + k * 0.24) +
            i * 4.5 +
            n(x * 0.004 + k, i * 0.05, t * 0.02) * 34;
          x === -20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
    ctx.strokeStyle = pal.paper;
    ctx.lineWidth = 2 * U;
    ctx.beginPath();
    ctx.moveTo(figureX, h * 0.94);
    ctx.lineTo(figureX, h * 0.94 - 9 * U);
    ctx.stroke();
    dust(ctx);
  };
}
function horizonTide(env) {
  const { w, h, pal, r, U } = stage(env);
  const line = h * (0.3 + r() * 0.15);
  const figureX = w * (0.3 + r() * 0.4);
  const figureY = line + (h - line) * (0.3 + r() * 0.3);
  const dust = horizonDust(env, line, 0.2, 0.4);
  return (ctx, t) => {
    ctx.fillStyle = mix(pal.flat[0], pal.accent, 0.35);
    ctx.fillRect(0, 0, w, line);
    ctx.fillStyle = pal.flat[1];
    ctx.fillRect(0, line, w, h - line);
    ctx.strokeStyle = alpha(pal.paper, 0.35);
    for (let y = line + 3; y < h; y += 4 + (y - line) * 0.03) {
      ctx.lineWidth = U * (0.4 + ((y - line) / h) * 1.6);
      ctx.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const yy = y + sin(x * 0.03 + y * 0.2 + t * 0.2) * 1.4;
        x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2 * U;
    ctx.beginPath();
    ctx.moveTo(figureX, figureY);
    ctx.lineTo(figureX, figureY - 10 * U);
    ctx.stroke();
    ctx.strokeStyle = alpha(pal.ink, 0.35);
    ctx.lineWidth = U;
    ctx.beginPath();
    ctx.moveTo(figureX, figureY);
    ctx.lineTo(figureX - 12 * U, figureY + 2 * U);
    ctx.stroke();
    dust(ctx);
  };
}

/* ---------- atelier ---------- */
/* Anthropic site visual language: warm paper, clay, muted blue, collaged
   paper tiles, engraved dials, printed dots and a ruled grid. */
function atelierCollage(env) {
  const { w, h, pal, r, n, U } = stage(env), cols = 2 + floor(r() * 2), rows = 2 + floor(r() * 2), tiles = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++)
    tiles.push({ x: i / cols, y: j / rows, w: 1 / cols, h: 1 / rows, kind: floor(r() * 5), col: floor(r() * pal.flat.length), phase: r() * TAU });
  const dust = film(env, vignette(0.35), 0.9);
  return (ctx, t) => {
    ctx.fillStyle = pal.paper; ctx.fillRect(0, 0, w, h);
    for (const tile of tiles) {
      const x = tile.x * w, y = tile.y * h, tw = tile.w * w, th = tile.h * h, col = pal.flat[tile.col];
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, tw, th); ctx.clip();
      ctx.fillStyle = col; ctx.fillRect(x, y, tw, th);
      if (tile.kind === 0) {
        ctx.strokeStyle = pal.ink; ctx.lineWidth = 1.2 * U;
        for (let k = -6; k < 12; k++) { ctx.beginPath(); ctx.moveTo(x + tw * (k / 6), y); ctx.lineTo(x + tw * (k / 6 + 0.7), y + th); ctx.stroke(); }
      } else if (tile.kind === 1) {
        ctx.fillStyle = alpha(pal.paper, 0.6);
        for (let y2 = y + 6 * U; y2 < y + th; y2 += 10 * U) for (let x2 = x + 6 * U; x2 < x + tw; x2 += 10 * U) {
          ctx.beginPath(); ctx.arc(x2, y2, (1.2 + 0.6 * n(x2 * 0.01, y2 * 0.01, t * 0.05)) * U, 0, TAU); ctx.fill();
        }
      } else if (tile.kind === 2) {
        ctx.strokeStyle = alpha(pal.ink, 0.7); ctx.lineWidth = 1.1 * U;
        for (let k = 0; k < 7; k++) { const rad = min(tw, th) * (0.12 + k * 0.075); ctx.beginPath(); ctx.arc(x + tw / 2, y + th / 2, rad, tile.phase + t * 0.04, tile.phase + t * 0.04 + PI * 1.3); ctx.stroke(); }
      } else if (tile.kind === 3) {
        ctx.strokeStyle = alpha(pal.paper, 0.7); ctx.lineWidth = U;
        for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(x + tw * (k / 9), y); ctx.lineTo(x + tw * (k / 9), y + th); ctx.stroke(); }
      } else {
        ctx.fillStyle = alpha(pal.accent, 0.5); ctx.beginPath(); ctx.arc(x + tw / 2, y + th / 2, min(tw, th) * 0.36, 0, TAU); ctx.fill();
      }
      ctx.restore(); ctx.strokeStyle = alpha(pal.ink, 0.35); ctx.lineWidth = U; ctx.strokeRect(x, y, tw, th);
    }
    dust(ctx);
  };
}
function atelierAstrolabe(env) {
  const { w, h, pal, r, U } = stage(env), cx = w / 2, cy = h / 2, R = min(w, h) * 0.38, rings = 6 + floor(r() * 4), spin = r() * TAU, dust = film(env, vignette(0.4), 0.85);
  return (ctx, t) => {
    ctx.fillStyle = pal.paper; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = pal.ink;
    for (let k = 0; k < rings; k++) {
      const rad = R * (0.2 + (0.8 * k) / (rings - 1));
      ctx.lineWidth = (k % 3 === 0 ? 1.5 : 0.6) * U; ctx.beginPath(); ctx.arc(0, 0, rad, 0, TAU); ctx.stroke();
      const count = 12 + k * 6;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * TAU + spin + t * (k % 2 ? 0.02 : -0.015), inner = rad - (i % 5 === 0 ? 9 : 4) * U;
        ctx.lineWidth = (i % 5 === 0 ? 1.1 : 0.5) * U; ctx.beginPath(); ctx.moveTo(cos(a) * inner, sin(a) * inner); ctx.lineTo(cos(a) * rad, sin(a) * rad); ctx.stroke();
      }
    }
    ctx.rotate(spin + t * 0.03); ctx.lineWidth = 1.2 * U;
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cos(a) * R * 0.92, sin(a) * R * 0.92); ctx.stroke(); }
    ctx.fillStyle = pal.accent; ctx.beginPath(); ctx.arc(0, 0, 5 * U, 0, TAU); ctx.fill(); ctx.restore(); dust(ctx);
  };
}
function atelierDots(env) {
  const { w, h, pal, r, n, U } = stage(env), step = max(6, 9 * U), ox = w * (0.2 + r() * 0.6), oy = h * (0.2 + r() * 0.6), rad = min(w, h) * (0.28 + r() * 0.15), dust = film(env, vignette(0.3), 0.9);
  return (ctx, t) => {
    ctx.fillStyle = pal.paper; ctx.fillRect(0, 0, w, h);
    for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) {
      const d = hypot(x - ox, y - oy) / rad + n(x * 0.01, y * 0.01, t * 0.03) * 0.25;
      if (d > 1) continue;
      ctx.fillStyle = d < 0.35 ? pal.accent : d < 0.7 ? pal.ink : pal.flat[2];
      ctx.beginPath(); ctx.arc(x, y, step * (0.18 + 0.22 * (1 - d)), 0, TAU); ctx.fill();
    }
    dust(ctx);
  };
}
function atelierGrid(env) {
  const { w, h, pal, r, U } = stage(env), cols = 6 + floor(r() * 4), rows = 6 + floor(r() * 4), cw = w / cols, ch = h / rows, ink = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) ink.push(r() < 0.12 ? floor(r() * pal.flat.length) : -1);
  const dust = film(env, vignette(0.25), 0.85);
  return (ctx, t) => {
    ctx.fillStyle = pal.paper; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = alpha(pal.ink, 0.35); ctx.lineWidth = 0.5 * U;
    for (let i = 1; i < cols; i++) { ctx.beginPath(); ctx.moveTo(i * cw, 0); ctx.lineTo(i * cw, h); ctx.stroke(); }
    for (let j = 1; j < rows; j++) { ctx.beginPath(); ctx.moveTo(0, j * ch); ctx.lineTo(w, j * ch); ctx.stroke(); }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = ink[j * cols + i]; if (k < 0) continue;
      ctx.fillStyle = k === 0 ? pal.accent : pal.flat[k % pal.flat.length];
      ctx.beginPath(); ctx.arc((i + 0.5) * cw, (j + 0.5) * ch, min(cw, ch) * (0.32 + 0.08 * sin(t * 0.5 + i + j)), 0, TAU); ctx.fill();
    }
    dust(ctx);
  };
}

/* colours for all of the maths families */
const TONES = {
  Straw: { paper: "#f3ead0", ink: "#1a1814", accent: "#c4522b", flat: ["#ecc95f", "#e5d6ae", "#8ba6c0", "#d9793f"] },
  Slate: { paper: "#e6e8e2", ink: "#141c26", accent: "#d98032", flat: ["#8ba6c0", "#c6d2d8", "#34517f", "#e3b04a"] },
  Rust: { paper: "#f0e2cc", ink: "#221510", accent: "#2f4d6e", flat: ["#cf6a3f", "#e8b98a", "#8f3a1e", "#ecc67c"] },
  Night: { paper: "#18202b", ink: "#eadfc6", accent: "#e0783c", flat: ["#2c4464", "#24332f", "#3d5a52", "#d8a95a"] },
  Kelp: { paper: "#e2e6c8", ink: "#0d2420", accent: "#e07a3a", flat: ["#5c9276", "#a6c49a", "#1f5246", "#e3b85c"] },
  Madder: { paper: "#f3d9c4", ink: "#36090f", accent: "#c9a227", flat: ["#b8323a", "#e58a6c", "#6b1420", "#eebf8a"] },
  Dusk: { paper: "#2b1a30", ink: "#f3d3bd", accent: "#eb8a5e", flat: ["#6d3a63", "#40264a", "#a9577a", "#e6b35a"] },
}
const tones = (...k) => Object.fromEntries(k.map((n) => [n, TONES[n]]))

/* ====================  THE LIST  ==================== */
export const PATTERNS = {
  cells: { name: "Cell", still: 4, variants: {
    tissue: { name: "Tissue", make: tissue, note: "Drifting cells under a ragged stain." },
    leaf: { name: "Leaf skin", make: leaf, note: "Cells locked like a jigsaw, with pores that open and close." },
    stem: { name: "Stem", make: stem, note: "A cut stem: a soft centre, then a ring of cells for each year." },
    fibre: { name: "Muscle", make: fibre, note: "Long banded fibres that bend together." },
    culture: { name: "Culture", make: culture, note: "Loose round cells in a dish, some of them dividing." } }, palettes: {
    Madder: { tissue: ["#3b0b12", "#6b1420", "#9c2430", "#c8493f", "#e58a6c"], wall: "#e3a48f", stain: "#4a0a1c", spot: "#c9b23a" },
    Kelp: { tissue: ["#0d2420", "#16423a", "#2a6654", "#5c9276", "#a6c49a"], wall: "#c3d8b4", stain: "#0c2f38", spot: "#e07a3a" },
    Iodine: { tissue: ["#3a1c06", "#6d380c", "#a45d17", "#d0903a", "#ecc67c"], wall: "#f6e3b6", stain: "#5a2408", spot: "#3f6f8f" },
    Ink: { tissue: ["#0e1830", "#1c2f55", "#34517f", "#6282ab", "#a9bdd3"], wall: "#d3deea", stain: "#111c46", spot: "#e8a13c" } } },
  dial: { name: "Dial", still: 9, variants: {
    compass: { name: "Compass", make: compass, note: "An engraved star. The numbers are HTTP status codes." },
    astrolabe: { name: "Astrolabe", make: astrolabe, note: "Height and direction lines for one latitude, under a turning star net." },
    gauge: { name: "Gauge", make: gauge, note: "A pressure gauge whose needle wanders." },
    orrery: { name: "Orrery", make: orrery, note: "Hatched planets, each at its own speed." },
    sundial: { name: "Sun dial", make: sundial, note: "Hour lines at their true angles, and a shadow that crosses them." },
    tide: { name: "Tide chart", make: tide, note: "A month of high and low water, ringed by the moon's phases." } }, palettes: {
    Straw: { left: "#f7f4ea", right: "#ecd488", ink: "#1a1814", face: "#fbf8ee", accent: "#c4522b" },
    Rust: { left: "#e9ddcb", right: "#cf6a3f", ink: "#221510", face: "#f4eadb", accent: "#2f4d6e" },
    Slate: { left: "#e4e6e2", right: "#8ba6c0", ink: "#141c26", face: "#f2f3ee", accent: "#d98032" },
    Night: { left: "#1d211f", right: "#30453c", ink: "#e9e2cf", face: "#26302b", accent: "#b5552c" } } },
  grain: { name: "Grain", still: 9, variants: {
    wave: { name: "Wave", make: gradient("wave"), note: "One slow fold of colour that breaks up into paper." },
    eclipse: { name: "Eclipse", make: gradient("eclipse"), note: "A dark disc, with light moving round its rim." },
    dunes: { name: "Dunes", make: gradient("dunes"), note: "Ridges, each lit along its crest." },
    curtain: { name: "Curtain", make: gradient("curtain"), note: "Upright folds that open and close." },
    strata: { name: "Strata", make: gradient("strata"), note: "Uneven layers, each with its own fade." },
    bloom: { name: "Bloom", make: gradient("bloom"), note: "Soft pools of light and dark that drift past each other." } }, palettes: {
    Ember: { back: "#fdf3ec", colors: ["#b8492a", "#c65a2f", "#e9a65a"] },
    Tide: { back: "#eef3f6", colors: ["#1f4b6e", "#4c86ad", "#a9cbd8"] },
    Fern: { back: "#f3f4e8", colors: ["#2f5a3c", "#7a9a52", "#d3cf86"] },
    Dusk: { back: "#f8ede9", colors: ["#5a3358", "#a9577a", "#eaa88c"] },
    Coal: { back: "#f0c987", colors: ["#1c1412", "#5b2116", "#c4522b"] },
    Lagoon: { back: "#f6e7c4", colors: ["#123c43", "#2f7f78", "#e38a4f"] } } },
  collage: { name: "Collage", still: 3, variants: {
    bench: { name: "Lab bench", make: collage("columns", ["rings", "plot", "board", "rays"]), note: "A switchboard, graph paper and two sets of ripples." },
    loom: { name: "Loom", make: collage("bands", ["weave", "warp", "punch", "spool"]), note: "Woven cloth, threads, punched cards and spools." },
    weather: { name: "Weather", make: collage("columns", ["isobars", "rain", "clouds", "halfsun", "vanes"]), note: "Pressure lines, rain, cloud, a low sun and wind arrows." },
    garden: { name: "Garden", make: collage("squares", ["frond", "seeds", "pods", "furrows"]), note: "Fronds, seed heads, pods and ploughed rows on a square grid." },
    facade: { name: "Façade", make: collage("split", ["arches", "stairs", "blinds", "bricks"]), note: "Arches, stairs, brick and windows that light up in turn." } }, palettes: {
    Quarry: { flat: ["#6b9a63", "#b9cdc2", "#7393bd", "#c95f36", "#e2d3ae"], dark: "#211a17", graph: "#d9c7a0", stone: "#dcd6c8", shell: "#f2efe8", ink: "#26211c", accent: "#b5441f" },
    Harbour: { flat: ["#3f6f8f", "#d9cfb8", "#b8c7cf", "#e0a03c", "#7f9fb0"], dark: "#13202b", graph: "#e6ddc6", stone: "#c9d3d2", shell: "#e8f0f2", ink: "#16222c", accent: "#c4522b" },
    Orchard: { flat: ["#c4522b", "#e7c66b", "#9db08a", "#f0d9c0", "#b98a94"], dark: "#2a1a22", graph: "#efe2c2", stone: "#e3d2c2", shell: "#fbe9dc", ink: "#2b1b1a", accent: "#5f7d4c" },
    Graphite: { flat: ["#8d8a83", "#c9c5bb", "#a19d94", "#e0ddd4", "#c4522b"], dark: "#1a1a19", graph: "#d6d3c9", stone: "#e4e1d9", shell: "#f4f2ec", ink: "#1d1c1a", accent: "#c4522b" } } },
  curve: { name: "Curve", still: 9, variants: {
    guilloche: { name: "Guilloche", make: guilloche, note: "Banknote rosettes, ring over ring, turning against each other." },
    harmonograph: { name: "Harmonograph", make: harmonograph, note: "The line left by a pen on two slowing pendulums." },
    lissajous: { name: "Lissajous", make: lissajous, note: "A table of figures, one for each pair of whole numbers." },
    epicycle: { name: "Epicycles", make: epicycle, note: "Wheels on wheels: a Fourier series drawing one closed line." } }, palettes: tones("Straw", "Slate", "Rust", "Night", "Madder") },
  growth: { name: "Growth", still: 6, variants: {
    seedhead: { name: "Seed head", make: seedhead, note: "Each floret sits 137.5 degrees past the last, so none line up." },
    coral: { name: "Coral", make: coral, gap: 64, note: "Two chemicals spread and react until they settle into a maze." },
    herbarium: { name: "Herbarium", make: herbarium, note: "Plants grown from short rewriting rules, moving in a draught." },
    ammonite: { name: "Ammonite", make: ammonite, note: "A shell on a logarithmic spiral that never stops growing." } }, palettes: tones("Rust", "Kelp", "Straw", "Madder", "Night") },
  field: { name: "Field", still: 9, variants: {
    chladni: { name: "Chladni plates", make: chladni, gap: 64, note: "Sand on ringing plates gathers where the metal stays still." },
    ripples: { name: "Ripples", make: ripples, gap: 64, note: "Rings of water that add up here and cancel there." },
    magnet: { name: "Magnets", make: magnet, note: "Iron filings turning to follow the pull between poles." },
    wind: { name: "Wind", make: wind, note: "Paths that never cross, with gusts running along them." } }, palettes: tones("Slate", "Kelp", "Straw", "Dusk", "Rust") },
  tiling: { name: "Tiling", still: 5, variants: {
    truchet: { name: "Truchet", make: truchet, note: "One tile, turned at random. The ribbons always join." },
    penrose: { name: "Penrose", make: penrose, note: "Two shapes that cover the plane and never repeat." },
    starwork: { name: "Star work", make: starwork, note: "Woven stars whose points open and close." },
    hyperbolic: { name: "Hyperbolic", make: hyperbolic, note: "Equal tiles in a curved space, with its edge infinitely far away." } }, palettes: tones("Rust", "Slate", "Kelp", "Madder", "Straw") },
  chaos: { name: "Chaos", still: 11, variants: {
    lorenz: { name: "Lorenz", make: lorenz, note: "Three equations for weather. The path never repeats." },
    silk: { name: "Silk", make: silk, note: "One point hopping more than a million times, counted like light on film." },
    cascade: { name: "Cascade", make: cascade, note: "One answer splits into two, four, eight, then chaos." } }, palettes: tones("Slate", "Madder", "Dusk", "Straw", "Night") },
  press: { name: "Press", still: 6, variants: {
    dither: { name: "Dither", make: pressDither, note: "A soft form printed as a field of dots." },
    hatch: { name: "Hatch", make: pressHatch, note: "Engraved lines swelling over a hand-drawn form." },
    stipple: { name: "Stipple", make: pressStipple, note: "Ink dots gathered where the form turns dark." } }, palettes: {
    Paper: { paper: "#f0eee6", ink: "#1f1e1b", accent: "#d97757", soft: "#e8d4b8", flat: ["#d97757", "#8a9a7a", "#c9a227", "#8a7f6f"] },
    Clay: { paper: "#efe3d3", ink: "#241c15", accent: "#c15f3c", soft: "#ddc6a8", flat: ["#c15f3c", "#7f8f6a", "#c9a227", "#6f6255"] },
    Night: { paper: "#1c1b18", ink: "#efe9dc", accent: "#e08a5f", soft: "#3a3730", flat: ["#e08a5f", "#6f8a7a", "#b7a45c", "#8a8074"] } } },
  vista: { name: "Vista", still: 6, variants: {
    hills: { name: "Hills", make: vistaHills, note: "Layered hills, a big sky and one small figure." },
    coast: { name: "Coast", make: vistaCoast, note: "Sea, a far mountain and a meadow of flowers." } }, palettes: {
    Verdant: { paper: "#cfe0ee", ink: "#1f241c", accent: "#e0b34a", soft: "#e8dcc0", sea: "#6f93a8", flat: ["#4d6b3a", "#8fae5f", "#d9c46a", "#2f4a2c"] },
    Terra: { paper: "#f0d9c2", ink: "#2a1d14", accent: "#c96a3f", soft: "#efe6d2", sea: "#8a9a8f", flat: ["#7a6a3f", "#b09a5a", "#d9a441", "#4d3d2a"] },
    Dusk: { paper: "#2b2f45", ink: "#f0e6d2", accent: "#e08a5f", soft: "#3d3a33", sea: "#33465a", flat: ["#2f4a3c", "#4d6b4a", "#c9a25a", "#1c2a22"] } } },
  horizon: { name: "Horizon", still: 8, variants: {
    moon: { name: "Moon", make: horizonMoon, note: "A split horizon under one thin crescent." },
    float: { name: "Float", make: horizonFloat, note: "A plane hovering over a hazy sea." },
    dune: { name: "Dune", make: horizonDune, note: "Wind-written ground with a figure at the edge." },
    tide: { name: "Tide", make: horizonTide, note: "A flat sky over rippled water." } }, palettes: {
    Verdant: { paper: "#e9e2d4", ink: "#10231a", accent: "#cfe3d6", soft: "#3f6b4f", flat: ["#1f4a32", "#7fa88d"] },
    Amber: { paper: "#f2e4cf", ink: "#2a1c12", accent: "#e8b98a", soft: "#c96a3f", flat: ["#c96a3f", "#e8c9a0"] },
    Tide: { paper: "#dde6ea", ink: "#10202b", accent: "#e8f0f2", soft: "#4a7f9a", flat: ["#d9581f", "#3f6f8f"] },
    Rust: { paper: "#ead9c4", ink: "#2a160c", accent: "#e8b07a", soft: "#a8552a", flat: ["#a8552a", "#d98a4a"] } } },
  atelier: { name: "Atelier", still: 6, variants: {
    collage: { name: "Collage", make: atelierCollage, note: "Paper tiles with engraved lines, dots and arcs." },
    astrolabe: { name: "Astrolabe", make: atelierAstrolabe, note: "An engraved circle of fine ticks and turning rules." },
    dots: { name: "Dots", make: atelierDots, note: "A printed field of clay and ink dots." },
    grid: { name: "Grid", make: atelierGrid, note: "A ruled sheet with a few colored marks." } }, palettes: {
    Clay: { paper: "#f1ece1", ink: "#241c16", accent: "#c96442", soft: "#dfc3a5", flat: ["#c96442", "#8aa8c4", "#d9c46a", "#e6d9c3", "#3f6b52"] },
    Sage: { paper: "#eceee3", ink: "#1d261f", accent: "#d97757", soft: "#c2d0b8", flat: ["#7c9c78", "#c2d0b8", "#d97757", "#e8d8b0", "#3f5c4e"] },
    Slate: { paper: "#e8e7e2", ink: "#1d2229", accent: "#d97757", soft: "#a9bfd3", flat: ["#6e8fb2", "#a9bfd3", "#d97757", "#d6d3c8", "#4a5b6e"] } } },
  blue: { name: "Blue", still: 8, variants: {
    pool: { name: "Pool", make: blueScene("pool"), note: "A smooth blue field with one warm pool." },
    night: { name: "Night", make: blueScene("night"), note: "Stars over a green and peach horizon." },
    fold: { name: "Fold", make: blueScene("fold"), note: "A dark fold, an orange rim, and a white point." },
    arc: { name: "Arc", make: blueScene("arc"), note: "A bright blue arc and two stars." },
    dune: { name: "Dune", make: blueScene("dune"), note: "One star over a lit ridge." },
    ribbon: { name: "Ribbon", make: blueScene("ribbon"), note: "A pale ribbon that turns gold." },
    halo: { name: "Halo", make: blueScene("halo"), note: "A thin warm arc over a soft glow." } }, palettes: {
    Pool: { back: "#2a62c4", sky: "#1a4ec8", ground: "#3d78e0", quiet: 1 },
    Night: { back: "#0c1a3a", sky: "#071428", ground: "#16325a" },
    Fold: { back: "#2a5cb8", sky: "#1a408c", ground: "#4a86d0", quiet: 1 },
    Arc: { back: "#071428", sky: "#071018", ground: "#12305a" },
    Dune: { back: "#2f6ec4", sky: "#3a78d4", ground: "#2a62b8" },
    Ribbon: { back: "#122a68", sky: "#0c1848", ground: "#1a3a88" },
    Halo: { back: "#2a5aaa", sky: "#1a3068", ground: "#3a6cb8", quiet: 1 } } },
}

/* ====================  RUNNING IT  ==================== */
export function create({ pattern = "cells", variant, palette, seed = 7, grain = 0.6, w, h, card = null, font = 'Georgia, "Times New Roman", serif', createCanvas }) {
  const P = PATTERNS[pattern]; if (!P) throw new Error(`Unknown pattern "${pattern}". Use one of: ${Object.keys(PATTERNS).join(", ")}`)
  const V = P.variants[variant ?? Object.keys(P.variants)[0]]; if (!V) throw new Error(`Unknown variant "${variant}". Use one of: ${Object.keys(P.variants).join(", ")}`)
  const pal = palette && typeof palette === "object" ? palette : P.palettes[palette ?? Object.keys(P.palettes)[0]]; if (!pal) throw new Error(`Unknown palette "${palette}". Use one of: ${Object.keys(P.palettes).join(", ")}`)
  const canvas = createCanvas || ((a, b) => { const c = document.createElement("canvas"); c.width = a; c.height = b; return c })
  const env = { w, h, seed: floor(seed), pal, card, font, canvas, grain: clamp(+grain) }, paint = V.make(env)
  return { still: P.still, setGrain: (g) => { env.grain = clamp(+g) }, frame: (ctx, t = P.still) => { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); paint(ctx, t); ctx.restore() } }
}

export function draw(canvas, options = {}) {
  const calm = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)"), doc = canvas.ownerDocument, own = canvas.clientWidth === undefined, w0 = canvas.width, h0 = canvas.height
  let art, ctx, cost = 0, raf = 0, t = options.time ?? PATTERNS[options.pattern || "cells"]?.still ?? 4, seen = !globalThis.IntersectionObserver, gap = options.pattern === "grain" ? 64 : PATTERNS[options.pattern || "cells"]?.variants[options.variant]?.gap || 31, size = "", dead = false, last = 0
  const build = () => {
    const w = own ? w0 : canvas.clientWidth, h = own ? h0 : canvas.clientHeight; if (dead || !w || !h || size === w + "x" + h) return
    const k = own ? 1 : min(globalThis.devicePixelRatio || 1, 2), W = round(w * k), H = round(h * k); art = create({ ...options, w, h }); size = w + "x" + h; if (canvas.width !== W) canvas.width = W; if (canvas.height !== H) canvas.height = H
    ctx = canvas.getContext("2d"); ctx.setTransform(k, 0, 0, k, 0, 0); art.frame(ctx, t)
  }
  const go = () => { const run = !dead && art && options.animate !== false && !calm?.matches && seen && !doc?.hidden; if (!run) { globalThis.cancelAnimationFrame?.(raf); raf = 0 } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(step) } }
  /* about 30 frames a second, fewer when a frame is costly, so the page keeps most of the time; pictures made pixel by pixel run at 15 */
  const step = (now) => { raf = requestAnimationFrame(step); const d = now - last; if (d < max(gap, cost * 3)) return; last = now; t += min(d, 250) / 1000; const a = performance.now(); art.frame(ctx, t); cost += (performance.now() - a - cost) * 0.2 }
  const ro = globalThis.ResizeObserver && !own ? new ResizeObserver(() => { build(); go() }) : null, io = globalThis.IntersectionObserver ? new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; go() }, { rootMargin: "40px" }) : null
  build(); ro?.observe(canvas); io?.observe(canvas); doc?.addEventListener?.("visibilitychange", go); calm?.addEventListener?.("change", go); go()
  return () => { dead = true; go(); ro?.disconnect(); io?.disconnect(); doc?.removeEventListener?.("visibilitychange", go); calm?.removeEventListener?.("change", go) }
}
