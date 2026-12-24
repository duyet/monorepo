/* Dials: engraved instruments, drawn with lines of slightly uneven weight. */

import { scatter } from "./cells.js"
import {
  abs,
  alpha,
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
  noise,
  PI,
  poly,
  rng,
  seg,
  sin,
  smooth,
  soft,
  sqrt,
  TAU,
  tan,
} from "./core.js"

/* an engraver's tools: lines of slightly uneven weight, drawn around the origin */
function graver(n, ink) {
  const cut = (x, x0, y0, x1, y1, lw) => {
    const k = max(2, ceil(hypot(x1 - x0, y1 - y0) / 9))
    for (let i = 0; i < k; i++) {
      const a = i / k,
        b = (i + 1.05) / k,
        v = n((x0 + (x1 - x0) * a) * 0.13, (y0 + (y1 - y0) * a) * 0.13)
      x.lineWidth = lw * (1 + v * 0.45)
      seg(x, x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b)
    }
  }
  const ring = (x, q, lw, a0 = 0, a1 = TAU) => {
    const k = ceil((q * (a1 - a0)) / 14) + 2,
      d = (a1 - a0) / k
    for (let i = 0; i < k; i++) {
      const a = a0 + i * d
      x.lineWidth = lw * (1 + n(cos(a) * 3 + q, sin(a) * 3) * 0.4)
      x.beginPath()
      x.arc(0, 0, q, a, a + d * 1.08)
      x.stroke()
    }
  }
  const spoke = (x, a, q0, q1, lw) => cut(x, cos(a) * q0, sin(a) * q0, cos(a) * q1, sin(a) * q1, lw)
  const ticks = (x, q, a0, a1, N, big, l, lw = 0.8) => {
    for (let i = 0; i <= N; i++)
      spoke(
        x,
        a0 + ((a1 - a0) * i) / N,
        q,
        q + l * (i % big ? (i % (big / 2) ? 0.45 : 0.7) : 1),
        i % big ? lw : lw * 2,
      )
  }
  const shaded = (x, q0, q1, gap, dark) => {
    for (let q = q0; q < q1; q += gap) {
      const k = ceil(q / 4) + 24
      for (let i = 0; i < k; i++) {
        const a = (i / k) * TAU
        x.lineWidth = 0.35 + gap * 0.5 * (0.5 + 0.5 * cos(a - dark))
        x.beginPath()
        x.arc(0, 0, q, a, a + (TAU / k) * 1.06)
        x.stroke()
      }
    }
  }
  /* a ball: lines curve round it and thicken on the dark side */
  const ball = (x, R, face, dark = 0.7) => {
    disc(x, 0, 0, R, face)
    x.save()
    x.beginPath()
    x.arc(0, 0, R, 0, TAU)
    x.clip()
    const N = ceil(R / 2.1)
    for (let i = 0; i < N; i++) {
      const e = (i / N) * 2 - 1,
        u = R * e
      x.lineWidth = max(0.25, 1.75 * smooth(-0.55, 1, e))
      x.beginPath()
      x.ellipse(0, 0, abs(u) + 0.1, R, 0, u < 0 ? PI / 2 : -PI / 2, u < 0 ? PI * 1.5 : PI / 2)
      x.stroke()
    }
    for (let i = 0; i < N; i++) {
      const e = (i / N) * 2 - 1
      if (e < 0.1) continue
      x.lineWidth = 0.9 * dark
      seg(x, R * (0.25 + (1 - e) * 0.5), R * e * 1.1 - R * 0.55, R, R * e * 1.1 - R * 0.9)
    }
    x.restore()
    x.lineWidth = 1.3
    disc(x, 0, 0, R, 0, 1.3)
  }
  return { cut, ring, spoke, ticks, shaded, ball, ink }
}
const label = (x, s, a, q, px, env, up = PI / 2) => {
  x.save()
  x.rotate(a)
  x.translate(q, 0)
  x.rotate(up)
  x.fillStyle = env.pal.ink
  x.font = `600 ${px}px ${env.font}`
  x.textAlign = "center"
  x.textBaseline = "middle"
  x.fillText(s, 0, 0)
  x.restore()
}
/* sets up size, centre and layers, and hands each dial its tools */
function dialBase(env, o = {}) {
  const { w, h, seed, pal } = env,
    r = rng(seed),
    n = noise(seed + 1),
    R = (env.card ? max(w * 0.47, h * 0.62) : min(w * 0.5, h * 0.82)) * (o.size || 1)
  const cx = env.card ? w * 0.5 : w * ((o.x ?? 0.42) + r() * 0.16),
    cy = env.card ? h * 0.52 : h * ((o.y ?? 0.56) + r() * 0.14),
    g = graver(n, pal.ink),
    D = R * 2.6
  const plate = (f, d = D) => {
    const c = layer(env, d, d, 1.5, (x) => {
      x.translate(d / 2, d / 2)
      x.strokeStyle = x.fillStyle = pal.ink
      f(x)
    })
    return (ctx) => ctx.drawImage(c, -d / 2, -d / 2, d, d)
  }
  const dust = film(
    env,
    o.shade ||
      ((S, W, H, s) => {
        for (let j = 0, i = 0; j < H; j++)
          for (let x = 0; x < W; x++, i++) {
            const q = hypot(x * s - cx, j * s - cy) / R
            S[i] =
              q > 1 ? 0.5 * smooth(1.55, 1, q) * (q > 1.2 ? 1 : 0.25) : 0.24 * smooth(0.3, 1, q)
          }
      }),
    0.8,
  )
  const at = (ctx, f) => {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.strokeStyle = ctx.fillStyle = pal.ink
    f()
    ctx.restore()
  }
  return { w, h, seed, pal, r, n, R, cx, cy, D, dust, plate, at, ...g }
}
const wedge = (x, q0, q1, a0, a1, fill) => {
  x.beginPath()
  x.arc(0, 0, q1, a0, a1)
  x.arc(0, 0, q0, a1, a0, true)
  x.closePath()
  x.fillStyle = fill
  x.fill()
}

const CODES = ["200", "401", "402", "403", "404", "408", "425", "429", "500", "502", "503", "504"]
export function compass(env) {
  const { w, h, seed, pal, r, R, cx, dust, plate, at, cut, ring, spoke, shaded, ticks } =
      dialBase(env),
    hands = 12 + 4 * floor(r() * 2),
    turns = 5 + floor(r() * 4)
  const face = plate((x) => {
    for (const [q, l] of [
      [1, 1.6],
      [0.985, 0.7],
      [0.8, 1.4],
      [0.785, 0.6],
      [0.7, 0.8],
      [1.2, 0.8],
    ])
      ring(x, R * q, l)
    ticks(x, R, 0, TAU, 360, 30, R * 0.05, 0.7)
    for (let i = 0; i < 24; i++)
      if (i % 2)
        for (let j = 0; j < 26; j++)
          spoke(x, ((i + j / 26) / 24) * TAU, R * 0.8, R * 0.985, 0.9 + (j / 26) * 1.5)
      else
        for (let q = 0; q < 5; q++)
          ring(x, R * (0.83 + q * 0.03), 0.6, (i / 24) * TAU + 0.03, ((i + 1) / 24) * TAU - 0.03)
    CODES.forEach((c, i) => {
      label(x, c, (i / 12) * TAU - PI / 2, R * 1.125, R * 0.082, env)
    })
    shaded(x, R * 0.1, R * 0.69, R * 0.0125, 2.5)
  })
  const star = plate((x) => {
    const pt = (N, off, len, base) => {
      for (let i = 0; i < N; i++) {
        const a = ((i + off) / N) * TAU,
          b = PI / N,
          tip = [cos(a) * len, sin(a) * len],
          l = [cos(a - b) * base, sin(a - b) * base],
          q = [cos(a + b) * base, sin(a + b) * base]
        poly(x, [[0, 0], l, tip, q])
        x.fillStyle = pal.face
        x.fill()
        x.lineWidth = 1.2
        x.stroke()
        cut(x, 0, 0, ...tip, 1)
        for (let j = 1; j < 26; j++) {
          const u = j / 26,
            m = [tip[0] * u, tip[1] * u]
          cut(x, ...m, q[0] + (tip[0] - q[0]) * u, q[1] + (tip[1] - q[1]) * u, 1.35 * (1 - u * 0.5))
          if (j % 5 === 0) cut(x, ...m, l[0] + (tip[0] - l[0]) * u, l[1] + (tip[1] - l[1]) * u, 0.5)
        }
      }
    }
    pt(hands * 2, 0.5, R * 0.52, R * 0.2)
    pt(hands, 0.5, R * 0.6, R * 0.17)
    pt(4, 0, R * 0.76, R * 0.13)
    disc(x, 0, 0, R * 0.125, pal.face)
    ring(x, R * 0.125, 1.6)
    ring(x, R * 0.11, 0.7)
  })
  return (ctx, t) => {
    ctx.fillStyle = pal.left
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = pal.right
    ctx.fillRect(cx, 0, w - cx, h)
    at(ctx, () => {
      face(ctx)
      const a = t * 0.05 + seed
      wedge(ctx, R * 0.7, R * 0.785, a, a + 0.62 + 0.1 * sin(t * 0.4), pal.accent)
      ctx.save()
      ctx.rotate(t * 0.02 + sin(t * 0.25) * 0.05)
      star(ctx)
      ctx.restore()
      ctx.lineWidth = 0.6
      for (let k = 0; k < 6; k++) {
        soft(
          ctx,
          Array.from({ length: 72 }, (_, i) => {
            const q = (i / 72) * TAU,
              d = R * (0.075 + 0.026 * sin(q * turns + k * 1.05 + t * 0.25))
            return [cos(q) * d, sin(q) * d]
          }),
          true,
        )
        ctx.stroke()
      }
    })
    dust(ctx)
  }
}
/* astrolabe: the lines of a real plate (altitude and azimuth circles in stereographic projection) under a turning star net */
export function astrolabe(env) {
  const { w, h, seed, pal, r, R, dust, plate, at, ring, ticks, spoke, cut } = dialBase(env, {
      size: 0.84,
      y: 0.44,
    }),
    lat = 0.6 + r() * 0.35,
    E = R * 0.5,
    L = R * 0.78,
    s = sin(lat),
    c = cos(lat),
    alt = (a) => [(-E * c) / (s + sin(a)), (E * cos(a)) / (s + sin(a))]
  const face = plate((x) => {
    disc(x, 0, 0, R * 1.02, pal.left)
    wedge(x, L, R * 0.985, 0, TAU, pal.face)
    disc(x, 0, 0, L, pal.left)
    for (const [q, l] of [
      [1.02, 1.8],
      [0.985, 0.8],
      [0.9, 0.8],
      [0.78, 2],
    ])
      ring(x, R * q, l)
    ticks(x, R * 0.9, 0, TAU, 360, 10, R * 0.075, 0.6)
    for (let i = 0; i < 24; i++)
      label(x, String(((i + 17) % 24) + 1), (i / 24) * TAU + TAU / 48, R * 0.84, R * 0.06, env)
    for (let i = 0; i < 24; i++) spoke(x, (i / 24) * TAU, L, R * 0.9, 0.9)
    x.save()
    x.beginPath()
    x.arc(0, 0, L, 0, TAU)
    x.clip()
    for (const q of [E, E * 0.655]) {
      x.lineWidth = 1
      disc(x, 0, 0, q, 0, 1)
    }
    cut(x, 0, -L, 0, L, 1.1)
    cut(x, -L, 0, L, 0, 1.1)
    /* below the horizon: hatching */
    const H = alt(0)
    x.save()
    x.beginPath()
    x.rect(-L, -L, 2 * L, 2 * L)
    x.arc(0, H[0], H[1], 0, TAU, true)
    x.clip()
    for (let k = -L * 2; k < L * 2; k += R * 0.019) {
      x.lineWidth = 0.9
      seg(x, k, L, k + L * 1.2, -L)
    }
    x.restore()
    disc(x, 0, H[0], H[1], 0, 2)
    x.beginPath()
    x.arc(0, H[0], H[1], 0, TAU)
    x.clip()
    for (let a = 5; a < 90; a += 5) {
      const [y, q] = alt((a * PI) / 180)
      disc(x, 0, y, q, 0, a % 10 ? 0.5 : 0.95)
    }
    const zy = E * tan(lat),
      zr = E / c
    for (let a = -80; a < 90; a += 10) {
      const A = (a * PI) / 180
      x.save()
      x.beginPath()
      x.rect(-L * 3, -L * 3, L * 6, L * 6)
      x.clip()
      disc(x, zr * tan(A), zy, zr / cos(A), 0, a % 30 ? 0.4 : 0.8)
      x.restore()
    }
    x.restore()
  })
  /* the star net: an off-centre zodiac ring, struts and flame pointers */
  const ob = 0.409,
    er = (E * (tan(PI / 4 + ob / 2) + tan(PI / 4 - ob / 2))) / 2,
    ey = er - E * tan(PI / 4 - ob / 2)
  const net = plate((x) => {
    const band = (y, q, t) => {
      x.beginPath()
      x.arc(0, y, q, 0, TAU)
      x.arc(0, y, q - t, 0, TAU, true)
      x.fillStyle = pal.accent
      x.fill()
      x.lineWidth = 1.5
      x.stroke()
    }
    x.lineWidth = R * 0.03
    x.strokeStyle = pal.accent
    for (const a of [0.1, PI - 0.1, PI / 2]) {
      x.beginPath()
      x.moveTo(0, 0)
      x.lineTo(cos(a) * L * 0.98, sin(a) * L * 0.98)
      x.stroke()
    }
    x.strokeStyle = pal.ink
    band(0, L * 0.99, R * 0.032)
    band(-ey, er, R * 0.062)
    x.save()
    x.translate(0, -ey)
    ticks(x, er - R * 0.06, 0, TAU, 72, 6, R * 0.055, 0.8)
    x.restore()
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * TAU + r() * 0.3,
        q = L * (0.36 + r() * 0.46),
        l = R * (0.13 + r() * 0.09),
        d = a + (r() < 0.5 ? 1 : -1) * 0.75
      x.save()
      x.translate(cos(a) * q, sin(a) * q)
      x.rotate(d)
      x.beginPath()
      x.moveTo(0, -R * 0.022)
      x.bezierCurveTo(l * 0.4, -R * 0.075, l * 0.62, R * 0.045, l, 0)
      x.bezierCurveTo(l * 0.62, R * 0.085, l * 0.34, 0, 0, R * 0.022)
      x.closePath()
      x.fillStyle = pal.accent
      x.fill()
      x.lineWidth = 1.1
      x.stroke()
      disc(x, 0, 0, R * 0.026, pal.face, 1.1)
      x.restore()
    }
  })
  const rule = plate((x) => {
    const q = R * 0.032
    poly(x, [
      [-R * 0.96, 0],
      [-R * 0.84, -q],
      [R * 0.84, -q],
      [R * 0.96, 0],
      [R * 0.84, 0],
      [-R * 0.84, 0],
    ])
    x.fillStyle = pal.face
    x.fill()
    x.lineWidth = 1.4
    x.stroke()
    for (let i = -40; i <= 40; i++)
      if (abs(i) > 3) cut(x, i * R * 0.02, 0, i * R * 0.02, -q * (i % 5 ? 0.45 : 0.9), 0.7)
    disc(x, 0, 0, R * 0.055, pal.face, 1.6)
    disc(x, 0, 0, R * 0.03, pal.ink)
  })
  return (ctx, t) => {
    ctx.fillStyle = pal.right
    ctx.fillRect(0, 0, w, h)
    at(ctx, () => {
      ctx.lineWidth = 0.7
      for (let k = 0; k < 5; k++) disc(ctx, 0, 0, R * (1.08 + k * 0.045), 0, 0.7)
      face(ctx)
      ctx.save()
      ctx.rotate(seed + t * 0.03)
      net(ctx)
      ctx.restore()
      ctx.save()
      ctx.rotate(-0.5 - (seed % 5) * 0.2 + sin(t * 0.12) * 0.25)
      rule(ctx)
      ctx.restore()
    })
    dust(ctx)
  }
}
/* pressure gauge */
export function gauge(env) {
  const { w, h, seed, pal, r, R, dust, plate, at, ring, ticks, spoke, cut, shaded, n } = dialBase(
      env,
      { y: 0.46, size: 0.86 },
    ),
    A0 = PI * 0.8,
    A1 = PI * 2.2,
    sp = A1 - A0,
    hot = 0.68 + r() * 0.1
  const face = plate((x) => {
    disc(x, 0, 0, R * 1.08, pal.left)
    shaded(x, R * 0.99, R * 1.08, R * 0.011, 1.2)
    disc(x, 0, 0, R * 0.98, pal.face)
    ring(x, R * 1.08, 2.4)
    ring(x, R * 0.98, 2.2)
    ring(x, R * 0.955, 0.7)
    for (let i = 0; i < 8; i++) {
      x.save()
      x.rotate((i / 8) * TAU + 0.2)
      x.translate(R * 1.035, 0)
      disc(x, 0, 0, R * 0.028, pal.face, 1.3)
      x.rotate(i * 1.7)
      x.lineWidth = 2.2
      seg(x, -R * 0.018, 0, R * 0.018, 0)
      x.restore()
    }
    wedge(x, R * 0.77, R * 0.84, A0, A0 + sp * 0.4, pal.right)
    wedge(x, R * 0.77, R * 0.84, A0 + sp * hot, A1, pal.accent)
    for (let i = 0; i < 60; i++)
      spoke(x, A0 + sp * (0.4 + ((hot - 0.4) * i) / 60), R * 0.77, R * 0.84, 0.6 + i * 0.026)
    x.lineWidth = 1.2
    for (const q of [0.77, 0.84]) ring(x, R * q, 1.3, A0, A1)
    ticks(x, R * 0.84, A0, A1, 100, 10, R * 0.075, 0.9)
    for (let i = 0; i <= 10; i++)
      label(x, String(i * 10), A0 + (sp * i) / 10, R * 0.665, R * 0.098, env)
    for (let q = 0.12; q < 0.56; q += 0.022)
      ring(x, R * q, 0.45 + 0.5 * smooth(0.2, 0.56, q), A0 + 0.05, A1 - 0.05)
    x.save()
    x.translate(0, R * 0.5)
    disc(x, 0, 0, R * 0.27, pal.right)
    shaded(x, R * 0.03, R * 0.2, R * 0.012, 2)
    ring(x, R * 0.27, 1.6)
    ring(x, R * 0.205, 0.8)
    ticks(x, R * 0.21, 0, TAU, 60, 5, R * 0.045, 0.7)
    x.restore()
  })
  const needle = plate((x) => {
    poly(x, [
      [-R * 0.24, -R * 0.03],
      [R * 0.2, -R * 0.03],
      [R * 0.86, 0],
      [R * 0.2, R * 0.03],
      [-R * 0.24, R * 0.03],
      [-R * 0.3, R * 0.06],
      [-R * 0.3, -R * 0.06],
    ])
    x.fillStyle = pal.ink
    x.fill()
    x.strokeStyle = pal.face
    cut(x, -R * 0.2, 0, R * 0.8, 0, 1)
    x.strokeStyle = pal.ink
    disc(x, 0, 0, R * 0.095, pal.face)
    shaded(x, R * 0.012, R * 0.09, R * 0.013, 0.7)
    ring(x, R * 0.095, 2)
  })
  return (ctx, t) => {
    ctx.fillStyle = pal.right
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = pal.left
    ctx.fillRect(0, h * 0.62, w, h)
    at(ctx, () => {
      face(ctx)
      ctx.save()
      ctx.translate(0, R * 0.5)
      ctx.rotate(t * 0.22 + seed)
      poly(ctx, [
        [-R * 0.06, -R * 0.012],
        [R * 0.19, 0],
        [-R * 0.06, R * 0.012],
      ])
      ctx.fillStyle = pal.accent
      ctx.fill()
      disc(ctx, 0, 0, R * 0.024, pal.ink)
      ctx.restore()
      ctx.rotate(
        A0 + sp * clamp(0.52 + 0.3 * n(t * 0.05 + seed, 3) + 0.006 * sin(t * 3), 0.02, 0.98),
      )
      needle(ctx)
    })
    dust(ctx)
  }
}
/* orrery: hatched planets on ticked orbits */
export function orrery(env) {
  const { w, h, pal, r, R, plate, at, ring, ticks, ball, dust } = dialBase(env, {
      size: 0.92,
      y: 0.44,
    }),
    N = 6,
    O = Array.from({ length: N }, (_, i) => ({
      q: R * (0.27 + 0.155 * i + (r() - 0.5) * 0.02),
      s: R * [0.03, 0.046, 0.05, 0.036, 0.098, 0.074][i] * (0.9 + r() * 0.25),
      a: r() * TAU,
      v: 0.2 / (1 + i * 1.1),
      moon: i > 1 && r() < 0.8,
      belt: i === 5,
    }))
  const face = plate((x) => {
    disc(x, 0, 0, R * 1.18, pal.right)
    ring(x, R * 1.18, 1.8)
    ring(x, R * 1.165, 0.6)
    ticks(x, R * 1.115, 0, TAU, 360, 30, R * 0.05, 0.6)
    ring(x, R * 1.115, 0.8)
    O.forEach((o, i) => {
      ring(x, o.q, i % 2 ? 0.8 : 1.4)
      if (i % 2) ring(x, o.q + R * 0.012, 0.5)
      ticks(x, o.q, 0, TAU, 24 + i * 24, 6, R * 0.016, 0.5)
    })
    for (let i = 0; i < 260; i++) {
      const a = r() * TAU,
        q = (O[3].q + O[4].q) / 2 + (r() + r() - 1) * R * 0.04
      disc(x, cos(a) * q, sin(a) * q, 0.6 + r() * 1.6, pal.ink)
    }
    const rays = 32
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * TAU,
        l = R * (i % 2 ? 0.17 : 0.225),
        b = 0.085
      poly(x, [
        [cos(a - b) * R * 0.11, sin(a - b) * R * 0.11],
        [cos(a) * l, sin(a) * l],
        [cos(a + b) * R * 0.11, sin(a + b) * R * 0.11],
      ])
      x.fillStyle = i % 2 ? pal.face : pal.accent
      x.fill()
      x.lineWidth = 1
      x.stroke()
    }
    disc(x, 0, 0, R * 0.115, pal.accent, 1.6)
    for (let q = 0.02; q < 0.11; q += 0.012) ring(x, R * q, 0.5 + q * 6)
  })
  const balls = O.map((o, i) =>
      plate((x) => ball(x, o.s, i === 4 ? pal.accent : pal.face), o.s * 2.4),
    ),
    moon = plate((x) => ball(x, R * 0.015, pal.face), R * 0.05)
  return (ctx, t) => {
    ctx.fillStyle = pal.left
    ctx.fillRect(0, 0, w, h)
    at(ctx, () => {
      face(ctx)
      O.forEach((o, i) => {
        const a = o.a + t * o.v
        ctx.save()
        ctx.rotate(a)
        ctx.lineWidth = 1
        seg(ctx, R * 0.115, 0, o.q - o.s, 0)
        ctx.translate(o.q, 0)
        if (o.moon) {
          disc(ctx, 0, 0, o.s * 1.75, 0, 0.7)
          ctx.save()
          ctx.rotate(t * 0.4 + i)
          ctx.translate(o.s * 1.75, 0)
          moon(ctx)
          ctx.restore()
        }
        balls[i](ctx)
        if (o.belt) {
          ctx.rotate(0.5)
          for (const k of [1.5, 1.66, 1.8]) {
            ctx.lineWidth = k === 1.66 ? 2.6 : 1.1
            ctx.beginPath()
            ctx.ellipse(0, 0, o.s * k, o.s * k * 0.3, 0, -0.25, PI + 0.25)
            ctx.stroke()
          }
        }
        ctx.restore()
      })
    })
    dust(ctx)
  }
}
/* sun dial: hour lines at their true angles for the latitude, and a shadow that sweeps them */
export function sundial(env) {
  const { w, h, seed, pal, r, R, cx, dust, at, plate, ring, cut, shaded, spoke } = dialBase(env, {
      y: 0.22,
      size: 1.12,
    }),
    lat = 0.7 + r() * 0.25,
    K = R * 0.98,
    ang = (H) => PI / 2 + atan2(sin(lat) * sin((H * PI) / 12), cos((H * PI) / 12)),
    dy = -h * (env.card ? 0.34 : 0)
  const NUM = ["VI", "VII", "VIII", "IX", "X", "XI", "XII", "I", "II", "III", "IV", "V", "VI"],
    a0 = ang(-6),
    a1 = ang(6)
  const face = plate((x) => {
    wedge(x, 0, K * 1.02, a0, a1, pal.face)
    wedge(x, K * 0.78, K * 0.93, a0, a1, pal.left)
    for (let i = -6; i <= 6; i++) {
      cut(x, 0, 0, cos(ang(i)) * K * 0.93, sin(ang(i)) * K * 0.93, 1.5)
      label(x, NUM[i + 6], ang(i), K * 0.855, K * 0.075, env, -PI / 2)
    }
    for (let i = -24; i < 24; i++) {
      const a = ang(i / 4),
        b = ang((i + 1) / 4)
      if (i % 4) spoke(x, a, K * 0.42, K * 0.78, 0.6)
      if (i & 1) for (let j = 0; j < 7; j++) spoke(x, a + ((b - a) * j) / 7, K * 0.93, K * 1.0, 1.5)
    }
    for (let q = 0.2; q < 0.42; q += 0.02) ring(x, K * q, 0.5, a0, a1)
    for (const [q, l] of [
      [0.42, 1],
      [0.78, 1.2],
      [0.93, 1.2],
      [1.0, 0.8],
      [1.02, 2],
    ])
      ring(x, K * q, l, a0, a1)
    /* a sun above the plate */
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU,
        l = R * (i % 2 ? 0.215 : 0.27),
        b = 0.1,
        q = R * 0.135
      x.beginPath()
      x.moveTo(cos(a - b) * q, sin(a - b) * q)
      if (i % 2) x.lineTo(cos(a) * l, sin(a) * l)
      else {
        x.quadraticCurveTo(
          cos(a - b * 1.6) * l * 0.8,
          sin(a - b * 1.6) * l * 0.8,
          cos(a) * l,
          sin(a) * l,
        )
        x.quadraticCurveTo(cos(a) * l * 0.76, sin(a) * l * 0.76, cos(a + b) * q, sin(a + b) * q)
      }
      x.lineTo(cos(a + b) * q, sin(a + b) * q)
      x.closePath()
      x.fillStyle = i % 2 ? pal.face : pal.accent
      x.fill()
      x.lineWidth = 1.1
      x.stroke()
    }
    disc(x, 0, 0, R * 0.14, pal.face)
    shaded(x, R * 0.012, R * 0.135, R * 0.012, 1.2)
    ring(x, R * 0.14, 1.8)
  })
  const blade = plate((x) => {
    const l = K * 0.52,
      q = K * 0.03
    poly(x, [
      [-q * 2.2, 0],
      [0, l],
      [q * 2.2, 0],
    ])
    x.fillStyle = pal.accent
    x.fill()
    x.lineWidth = 1.5
    x.stroke()
    poly(x, [
      [0, 0],
      [0, l],
      [q * 2.2, 0],
    ])
    x.save()
    x.clip()
    for (let i = 0; i < 60; i++) {
      x.lineWidth = 1.1
      seg(x, 0, (i / 50) * l, q * 3, (i / 50) * l - q * 1.4)
    }
    x.restore()
    disc(x, 0, 0, K * 0.05, pal.face, 1.6)
    disc(x, 0, 0, K * 0.022, pal.ink)
  })
  return (ctx, t) => {
    ctx.fillStyle = pal.right
    ctx.fillRect(0, 0, w, h)
    poly(ctx, [
      [0, 0],
      [cx + w * 0.16, 0],
      [cx - w * 0.16, h],
      [0, h],
    ])
    ctx.fillStyle = pal.left
    ctx.fill()
    at(ctx, () => {
      ctx.translate(0, dy)
      ctx.lineWidth = 0.8
      for (let i = 0; i < 7; i++) disc(ctx, 0, 0, K * (1.07 + i * 0.05), 0, 0.8)
      face(ctx)
      const H = -5 + ((seed * 1.7 + t * 0.07) % 10),
        a = ang(H),
        b = 0.052
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.arc(0, 0, K * 0.93, a - b, a + b)
      ctx.closePath()
      ctx.globalAlpha = 0.78
      ctx.fillStyle = "#140d08"
      ctx.fill()
      ctx.restore()
      blade(ctx)
    })
    dust(ctx)
  }
}
/* tide chart: a month of high and low water wrapped round the moon's phases */
export function tide(env) {
  const { w, h, pal, r, R, dust, at, plate, ring, ticks, ball, spoke } = dialBase(env, {
      y: 0.44,
      size: 0.8,
    }),
    days = 28,
    M = 720,
    o = r() * TAU
  const sea = (a, t) => {
      const p = a - o
      return (0.5 + 0.34 * abs(cos(p))) * cos(a * days + t * 0.35) + 0.16 * cos(a * days * 0.5 + 1)
    },
    curve = (q, k, t) =>
      Array.from({ length: M }, (_, i) => {
        const a = (i / M) * TAU,
          d = q + sea(a, t) * k
        return [cos(a) * d, sin(a) * d]
      })
  const phase = (x, q, p) => {
    disc(x, 0, 0, q, pal.ink)
    const c = cos(p * TAU)
    x.save()
    x.rotate(p > 0.5 ? PI : 0)
    x.beginPath()
    x.arc(0, 0, q, -PI / 2, PI / 2)
    x.ellipse(0, 0, abs(c) * q + 0.01, q, 0, PI / 2, -PI / 2, c > 0)
    x.closePath()
    x.fillStyle = pal.face
    x.fill()
    x.restore()
    disc(x, 0, 0, q, 0, 1.2)
  }
  const face = plate((x) => {
    disc(x, 0, 0, R * 1.17, pal.left)
    wedge(x, R * 0.95, R * 1.17, 0, TAU, pal.face)
    for (const [q, l] of [
      [1.17, 2],
      [1.155, 0.6],
      [0.965, 0.6],
      [0.95, 1.6],
      [0.3, 1.2],
    ])
      ring(x, R * q, l)
    for (let i = 0; i < days; i++) {
      const a = o + (i / days) * TAU
      if (i % 2) {
        spoke(x, a, R * 1.0, R * 1.12, 0.8)
        continue
      }
      x.save()
      x.rotate(a)
      x.translate(R * 1.06, 0)
      x.rotate(PI / 2)
      phase(x, R * (i % 14 ? 0.046 : 0.07), (i / days) % 1)
      x.restore()
    }
    ticks(x, R * 0.92, 0, TAU, 336, 12, R * 0.03, 0.6)
    for (let q = 0.36; q < 0.92; q += 0.08) {
      x.setLineDash([2, 5])
      x.lineWidth = 0.8
      disc(x, 0, 0, R * q, 0, 0.8)
      x.setLineDash([])
    }
  })
  const moon = plate((x) => {
    ball(x, R * 0.225, pal.face)
    x.globalAlpha = 0.85
    for (let i = 0; i < 9; i++) {
      const a = r() * TAU,
        q = r() * R * 0.15,
        k = R * (0.012 + r() * 0.026)
      x.save()
      x.translate(cos(a) * q, sin(a) * q)
      disc(x, 0, 0, k, pal.face, 1.1)
      for (let j = -k; j < k; j += 2.4) {
        x.lineWidth = 0.8
        seg(x, 0, j, sqrt(max(0, k * k - j * j)), j)
      }
      x.restore()
    }
  }, R * 0.6)
  return (ctx, t) => {
    ctx.fillStyle = pal.right
    ctx.fillRect(0, 0, w, h)
    at(ctx, () => {
      face(ctx)
      poly(ctx, curve(R * 0.66, R * 0.2, t))
      ctx.fillStyle = pal.right
      ctx.fill()
      ctx.lineWidth = 2.2
      ctx.stroke()
      for (let k = 1; k < 15; k++) {
        const e = k / 15
        poly(ctx, curve(R * (0.66 - 0.35 * e), R * 0.2 * (1 - e) ** 1.4, t))
        ctx.lineWidth = 0.5 + 1.1 * (1 - e)
        ctx.stroke()
      }
      disc(ctx, 0, 0, R * 0.3, pal.left, 1.6)
      moon(ctx)
      ctx.save()
      ctx.rotate(o + t * 0.03)
      poly(ctx, [
        [R * 0.3, -R * 0.014],
        [R * 0.93, 0],
        [R * 0.3, R * 0.014],
      ])
      ctx.fillStyle = pal.accent
      ctx.fill()
      ctx.lineWidth = 0.9
      ctx.stroke()
      ctx.restore()
    })
    dust(ctx)
  }
}

/* clockwork: a train of wheels. Tooth counts set the speeds, and each wheel is turned so its teeth fall in its neighbour's gaps */
export function clockwork(env) {
  const { w, h, seed, pal, r, R, cx, cy, plate, at, ring, spoke, ticks, shaded, dust } = dialBase(
      env,
      { size: 0.9, y: 0.42 },
    ),
    m = R / 26,
    G = []
  const add = (N, from, a) => {
    const q = (m * N) / 2,
      d = from ? from.q + q : 0,
      g = { N, q, from, a, x: from ? from.x + cos(a) * d : 0, y: from ? from.y + sin(a) * d : 0 }
    if (from && G.some((o) => o !== from && hypot(o.x - g.x, o.y - g.y) < o.q + q + m * 1.4)) return
    G.push(g)
  }
  add(36)
  for (let i = 0; i < 120 && G.length < 12; i++) {
    const f = G[floor(r() * min(G.length, 5))],
      a = r() * TAU,
      N = [12, 16, 20, 24, 30, 44][floor(r() * 6)]
    if (
      abs(cx + f.x + cos(a) * f.q - w / 2) < w * 0.6 &&
      abs(cy + f.y + sin(a) * f.q - h / 2) < h * 0.7
    )
      add(N, f, a)
  }
  for (const g of G) {
    const { N, q } = g,
      arms = N < 18 ? 0 : 4 + (N % 3),
      kind = floor(r() * 3)
    g.plate = plate(
      (x) => {
        x.beginPath()
        for (let i = 0; i < N; i++)
          for (const [u, k] of [
            [-0.27, -1.15],
            [-0.14, 1],
            [0.14, 1],
            [0.27, -1.15],
          ]) {
            const a = ((i + u) / N) * TAU,
              e = q + m * k
            x.lineTo(cos(a) * e, sin(a) * e)
          }
        x.closePath()
        x.fillStyle = N < 18 ? pal.accent : kind ? pal.face : pal.right
        x.fill()
        x.lineWidth = 1.4
        x.stroke()
        for (let i = 0; i < arms; i++) {
          const a = (i / arms) * TAU,
            b = TAU / arms
          x.beginPath()
          x.arc(0, 0, q * 0.76, a + 0.13, a + b - 0.13)
          x.arc(0, 0, q * 0.3, a + b - 0.32, a + 0.32, true)
          x.closePath()
          x.fillStyle = pal.left
          x.fill()
          x.lineWidth = 1.2
          x.stroke()
          x.save()
          x.clip()
          for (let k = 0; k < 9; k++) ring(x, q * (0.75 - k * 0.012), 1.3 - k * 0.12, a, a + b)
          x.restore()
        }
        if (arms) {
          ring(x, q * 0.86, 1)
          for (let i = 0; i < N * 3; i++)
            spoke(x, (i / N / 3) * TAU, q * 0.79, q * (i % 3 ? 0.83 : 0.86), 0.6)
        }
        shaded(x, q * 0.1, q * (arms ? 0.24 : 0.7), max(2, R * 0.011), 2.2)
        ring(x, q * (arms ? 0.25 : 0.72), 1.2)
        disc(x, 0, 0, max(3, q * 0.09), pal.ink)
        disc(x, 0, 0, max(1.4, q * 0.04), pal.face)
      },
      q * 2 + m * 4,
    )
  }
  const back = plate((x) => {
    ring(x, R * 1.24, 2)
    ring(x, R * 1.22, 0.7)
    ticks(x, R * 1.14, 0, TAU, 240, 20, R * 0.07, 0.7)
    ring(x, R * 1.14, 0.8)
    for (let q = 0.1; q < 1.12; q += 0.034) ring(x, R * q, 0.4)
  })
  return (ctx, t) => {
    ctx.fillStyle = pal.left
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = pal.right
    ctx.fillRect(0, 0, cx, h)
    at(ctx, () => {
      back(ctx)
      for (const g of G) {
        const f = g.from
        g.turn = f ? g.a + PI - (TAU * (0.5 - ((g.a - f.turn) * f.N) / TAU)) / g.N : seed + t * 0.05
        ctx.save()
        ctx.translate(g.x, g.y)
        ctx.rotate(g.turn)
        g.plate(ctx)
        ctx.restore()
      }
    })
    dust(ctx)
  }
}
/* circular slide rule: two rings marked in logarithms. Turning one against the other multiplies */
export function sliderule(env) {
  const { w, h, seed, pal, R, cx, n, plate, at, ring, spoke, shaded, dust } = dialBase(env, {
      size: 1.04,
      y: 0.5,
    }),
    log = (v) => Math.log10(v) * TAU - PI / 2
  const scale = (x, q, out, big) => {
    for (let i = 100; i < 1000; i += i < 200 ? 2 : i < 500 ? 5 : 10) {
      const k = i % 100 === 0 ? 1 : i % 50 === 0 ? 0.76 : i % 10 === 0 ? 0.56 : 0.34
      spoke(x, log(i / 100), q, q + out * R * 0.075 * k, k === 1 ? 1.9 : k > 0.5 ? 1 : 0.6)
    }
    for (let v = 1; v < 10; v++) label(x, String(v), log(v), q + out * R * 0.118, R * big, env)
    if (big > 0.06)
      for (let v = 1.5; v < 5; v++) label(x, String(v), log(v), q + out * R * 0.108, R * 0.036, env)
  }
  const outer = plate((x) => {
    disc(x, 0, 0, R * 1.12, pal.face)
    ring(x, R * 1.12, 2.2)
    ring(x, R * 1.1, 0.7)
    scale(x, R * 0.86, 1, 0.075)
    ring(x, R * 0.86, 1.4)
  })
  const inner = plate((x) => {
    disc(x, 0, 0, R * 0.855, pal.right)
    ring(x, R * 0.855, 1.2)
    scale(x, R * 0.85, -1, 0.065)
    ring(x, R * 0.68, 0.8)
    scale(x, R * 0.52, 1, 0.045)
    ring(x, R * 0.52, 1.2)
    wedge(x, R * 0.42, R * 0.5, log(1), log(PI), pal.accent)
    ring(x, R * 0.5, 0.7)
    for (let i = 0; i < 90; i++) spoke(x, log(1 + i / 10), R * 0.42, R * 0.5, 0.7)
    disc(x, 0, 0, R * 0.42, pal.face, 1.2)
    shaded(x, R * 0.12, R * 0.41, R * 0.0125, 2.4)
    disc(x, 0, 0, R * 0.11, pal.accent, 1.6)
    for (let q = 0.02; q < 0.1; q += 0.016) ring(x, R * q, 0.8)
  })
  const hair = plate((x) => {
    poly(x, [
      [R * 0.1, -R * 0.06],
      [R * 1.16, -R * 0.1],
      [R * 1.16, R * 0.1],
      [R * 0.1, R * 0.06],
    ])
    x.fillStyle = alpha(pal.left, 0.42)
    x.fill()
    x.lineWidth = 1.3
    x.stroke()
    x.strokeStyle = pal.accent
    x.lineWidth = 2
    seg(x, R * 0.12, 0, R * 1.16, 0)
  })
  return (ctx, t) => {
    ctx.fillStyle = pal.right
    ctx.fillRect(0, 0, w, h)
    poly(ctx, [
      [0, 0],
      [cx + h * 0.35, 0],
      [cx - h * 0.35, h],
      [0, h],
    ])
    ctx.fillStyle = pal.left
    ctx.fill()
    at(ctx, () => {
      outer(ctx)
      ctx.save()
      ctx.rotate(seed * 0.7 + 2.4 * n(t * 0.03, 0.5))
      inner(ctx)
      ctx.restore()
      ctx.save()
      ctx.rotate(seed * 1.3 + 1.6 * n(t * 0.04 + 9, 0.5))
      hair(ctx)
      ctx.restore()
    })
    dust(ctx)
  }
}
/* star chart: an invented sky turning behind a window cut for one latitude */
export function starchart(env) {
  const { w, h, seed, pal, r, R, cy, plate, at, ring, spoke, ticks, dust } = dialBase(env, {
      size: 1.02,
      y: 0.48,
    }),
    S = scatter(r, R * 2, R * 2, 0, () => R * 0.085, 900)
      .map(([x, y]) => [x - R, y - R, r() ** 3])
      .filter(([x, y]) => hypot(x, y) < R * 0.93),
    lit = pal.face,
    used = new Set()
  /* a figure starts at a bright star and walks to near neighbours that no other figure has taken */
  const figures = []
  S.forEach(([, , m], i) => {
    if (m < 0.36 || used.has(i) || figures.length > 12) return
    const p = [i]
    used.add(i)
    for (let k = 3 + r() * 4, c = i; k > 0; k--) {
      const o = S.map((s, j) => [hypot(s[0] - S[c][0], s[1] - S[c][1]), j])
        .filter(([d, j]) => !used.has(j) && d < R * 0.27 && d > R * 0.1)
        .sort((a, b) => a[0] - b[0])
      if (!o.length) break
      c = o[floor(r() * min(3, o.length))][1]
      used.add(c)
      p.push(c)
    }
    figures.push(p)
  })
  const sky = plate((x) => {
    disc(x, 0, 0, R, pal.ink)
    x.strokeStyle = alpha(lit, 0.4)
    for (let q = 1; q < 5; q++) {
      x.setLineDash(q === 3 ? [] : [2, 5])
      disc(x, 0, 0, R * q * 0.19, 0, q === 3 ? 1.2 : 0.8)
    }
    x.setLineDash([])
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU,
        q = i % 6 ? R * 0.19 : 0
      x.lineWidth = i % 6 ? 0.5 : 1
      seg(x, cos(a) * q, sin(a) * q, cos(a) * R * 0.95, sin(a) * R * 0.95)
    }
    /* the band of the milky way, as dust */
    const b = r() * TAU,
      dusty = alpha(lit, 0.6)
    for (let i = 0; i < 2600; i++) {
      const u = (r() * 2 - 1) * R * 0.95,
        v = (r() + r() + r() - 1.5) * R * 0.24 + R * 0.12 * sin((u / R) * 2.4)
      if (hypot(u, v) < R * 0.94)
        disc(x, u * cos(b) - v * sin(b), u * sin(b) + v * cos(b), 0.35 + r() * 0.8, dusty)
    }
    x.strokeStyle = pal.accent
    x.lineWidth = 1.5
    for (const p of figures)
      for (let i = 1; i < p.length; i++) {
        const a = S[p[i - 1]],
          c = S[p[i]],
          X = c[0] - a[0],
          Y = c[1] - a[1],
          g = (R * 0.022) / hypot(X, Y)
        seg(x, a[0] + X * g, a[1] + Y * g, c[0] - X * g, c[1] - Y * g)
      }
    S.forEach(([u, v, m], i) => {
      const q = R * (0.0045 + 0.014 * m + (used.has(i) ? 0.005 : 0))
      if (m < 0.5) {
        disc(x, u, v, q, lit)
        return
      }
      poly(
        x,
        Array.from({ length: 16 }, (_, k) => {
          const a = (k / 16) * TAU,
            e = k % 2 ? q * 0.7 : k % 4 ? q * 1.3 : q * 2
          return [u + cos(a) * e, v + sin(a) * e]
        }),
      )
      x.fillStyle = lit
      x.fill()
    })
  })
  const rim = plate((x) => {
    wedge(x, R * 0.95, R * 1.18, 0, TAU, pal.face)
    for (const [q, l] of [
      [0.95, 2],
      [0.97, 0.6],
      [1.06, 0.8],
      [1.16, 0.6],
      [1.18, 2],
    ])
      ring(x, R * q, l)
    ticks(x, R * 0.97, 0, TAU, 365, 73, R * 0.04, 0.6)
    for (let i = 0; i < 12; i++) {
      spoke(x, (i / 12) * TAU, R * 1.06, R * 1.16, 1)
      label(x, "JFMAMJJASOND"[i], ((i + 0.5) / 12) * TAU, R * 1.11, R * 0.066, env)
    }
  })
  const mask = plate((x) => {
    const e = R * 0.75,
      o = R * 0.17,
      oval = (k) => x.ellipse(0, o, e + k, e * 0.87 + k, 0, 0, TAU, true)
    x.beginPath()
    x.arc(0, 0, R * 0.95, 0, TAU)
    oval(0)
    x.fillStyle = alpha(pal.right, 0.86)
    x.fill()
    for (let k = 0; k < 4; k++) {
      x.beginPath()
      oval(k * 4)
      x.lineWidth = k ? 0.7 : 2
      x.stroke()
    }
  })
  return (ctx, t) => {
    ctx.fillStyle = pal.right
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = pal.left
    ctx.fillRect(0, 0, w, cy)
    at(ctx, () => {
      ctx.save()
      ctx.rotate(seed + t * 0.02)
      sky(ctx)
      ctx.restore()
      mask(ctx)
      ctx.rotate(seed * 2 + t * 0.012)
      rim(ctx)
    })
    dust(ctx)
  }
}

/* chart recorder: a day drawn on a turning paper disc. The hour lines bend because a real pen swings on an arm */
export function recorder(env) {
  const { w, h, seed, pal, r, n, R, cx, dust, plate, at, ring, ticks, shaded, cut } = dialBase(
    env,
    { y: 0.48, size: 0.98 },
  )
  const bend = (q) => 0.62 * (q / R) ** 2,
    put = (q, a) => [cos(a + bend(q)) * q, sin(a + bend(q)) * q],
    o = r() * 9,
    hours = 24
  const arc = (x, a, q0, q1, lw) => {
    x.lineWidth = lw
    poly(
      x,
      Array.from({ length: 16 }, (_, i) => put(q0 + ((q1 - q0) * i) / 15, a)),
      false,
    )
    x.stroke()
  }
  const paper = plate((x) => {
    disc(x, 0, 0, R * 1.08, pal.face)
    for (const [q, l] of [
      [1.08, 2.2],
      [1.06, 0.7],
      [0.93, 1.4],
      [0.26, 1.4],
      [0.24, 0.6],
    ])
      ring(x, R * q, l)
    x.save()
    x.beginPath()
    x.arc(0, 0, R * 0.93, 0, TAU)
    x.arc(0, 0, R * 0.26, 0, TAU, true)
    x.clip()
    for (let i = 0; i < hours; i += 2) {
      const N = 14,
        p = []
      for (let k = 0; k <= N; k++) p.push(put(R * (0.26 + (0.67 * k) / N), (i / hours) * TAU))
      for (let k = N; k >= 0; k--) p.push(put(R * (0.26 + (0.67 * k) / N), ((i + 1) / hours) * TAU))
      poly(x, p)
      x.fillStyle = alpha(pal.right, 0.3)
      x.fill()
    }
    x.restore()
    for (let i = 0; i < hours * 4; i++)
      arc(x, (i / hours / 4) * TAU, R * 0.26, R * (i % 4 ? 0.93 : 1.06), i % 4 ? 0.45 : 1.2)
    for (let k = 1; k < 20; k++) ring(x, R * (0.26 + 0.0335 * k), k % 5 ? 0.45 : 1.1)
    for (let i = 0; i < hours; i++)
      label(x, String(i || 24), ((i + 0.5) / hours) * TAU + bend(R), R * 0.995, R * 0.062, env)
    /* three pens, each holding its own level, with one bad hour in the day */
    const bad = r() * TAU
    for (const [q, amp, ink, lw, f] of [
      [0.76, 0.1, pal.ink, 2, 2.2],
      [0.58, 0.075, pal.accent, 3, 1.4],
      [0.4, 0.05, pal.ink, 1.3, 3.2],
    ]) {
      const p = Array.from({ length: 1100 }, (_, i) => {
        const a = (i / 1100) * TAU,
          s = Math.exp(-((((a - bad + PI + TAU) % TAU) - PI) ** 2) * 26)
        return put(
          R *
            (q +
              amp *
                (0.8 * n(cos(a) * f + o, sin(a) * f, q * 9) +
                  0.5 * n(cos(a) * f * 9, sin(a) * f * 9 + o, q * 9) * (0.35 + s * 1.6)) -
              amp * 1.3 * s),
          a,
        )
      })
      x.strokeStyle = ink
      x.lineWidth = lw * clamp(R / 260, 0.6, 1.7)
      poly(x, p)
      x.stroke()
    }
    x.strokeStyle = pal.ink
    disc(x, 0, 0, R * 0.235, pal.right)
    shaded(x, R * 0.07, R * 0.22, R * 0.012, 2.4)
    ticks(x, R * 0.235, 0, TAU, 96, 8, R * 0.022, 0.6)
    disc(x, 0, 0, R * 0.06, pal.face, 1.6)
  })
  const px = R * 1.32,
    py = -R * 0.62
  const arm = plate((x) => {
    for (const [d, tip] of [[0, pal.accent]]) {
      poly(x, [
        [R * 0.1, -R * 0.045 + d],
        [-R * 0.9, -R * 0.011 + d],
        [-R * 0.9, R * 0.011 + d],
        [R * 0.1, R * 0.045 + d],
      ])
      x.fillStyle = pal.left
      x.fill()
      x.lineWidth = 1.5
      x.stroke()
      cut(x, R * 0.05, d, -R * 0.86, d, 0.9)
      poly(x, [
        [-R * 0.88, -R * 0.03 + d],
        [-R * 0.97, d],
        [-R * 0.88, R * 0.03 + d],
      ])
      x.fillStyle = tip
      x.fill()
      x.stroke()
    }
    disc(x, 0, 0, R * 0.11, pal.face, 2)
    shaded(x, R * 0.02, R * 0.1, R * 0.013, 0.8)
  })
  return (ctx, t) => {
    ctx.fillStyle = pal.left
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = pal.right
    ctx.fillRect(0, 0, cx, h)
    at(ctx, () => {
      ctx.save()
      ctx.rotate(seed - t * 0.02)
      paper(ctx)
      ctx.restore()
      ctx.save()
      ctx.translate(px * 1.03, py)
      ctx.rotate(-0.62 + 0.02 * n(t * 0.3, 2) + 0.012 * sin(t * 1.7))
      arm(ctx)
      ctx.restore()
    })
    dust(ctx)
  }
}
/* selector: an old telephone exchange drawn as a dial. Cords join the lines round the rim, and a wiper steps from one to the next */
export function selector(env) {
  const { w, h, seed, pal, r, n, R, dust, plate, at, ring, spoke, shaded, ticks } = dialBase(env, {
      y: 0.48,
      size: 0.96,
    }),
    N = 24 + 4 * floor(r() * 3),
    a = (i) => (i / N) * TAU - PI / 2
  const lines = Array.from({ length: N }, (_, i) => [r(), i])
      .sort((p, q) => p[0] - q[0])
      .map((p) => p[1]),
    pairs = Array.from({ length: floor(N * 0.4) }, (_, i) => [
      lines[i * 2],
      lines[i * 2 + 1],
      0.12 + r() * 0.3,
    ])
  const used = new Set(pairs.flatMap((p) => p.slice(0, 2)))
  const cord = (x, [i, j, k], ink, lw) => {
    const q = R * 0.76,
      m = (a(i) + a(j)) / 2 + (abs(i - j) > N / 2 ? PI : 0),
      e = R * k * (1 + 1.6 * (1 - min(abs(i - j), N - abs(i - j)) / (N / 2)))
    x.beginPath()
    x.moveTo(cos(a(i)) * q, sin(a(i)) * q)
    x.bezierCurveTo(
      cos(a(i)) * R * 0.34 + cos(m) * e * 0.5,
      sin(a(i)) * R * 0.34 + sin(m) * e * 0.5,
      cos(a(j)) * R * 0.34 + cos(m) * e * 0.5,
      sin(a(j)) * R * 0.34 + sin(m) * e * 0.5,
      cos(a(j)) * q,
      sin(a(j)) * q,
    )
    x.strokeStyle = ink
    x.lineWidth = lw
    x.stroke()
  }
  const face = plate((x) => {
    disc(x, 0, 0, R * 1.12, pal.face)
    for (const [q, l] of [
      [1.12, 2.4],
      [1.1, 0.7],
      [0.9, 1.4],
      [0.885, 0.6],
    ])
      ring(x, R * q, l)
    disc(x, 0, 0, R * 0.885, pal.right)
    shaded(x, R * 0.24, R * 0.87, R * 0.017, 2.2)
    ticks(x, R * 0.9, 0, TAU, N * 5, 5, R * 0.03, 0.6)
    for (let i = 0; i < N; i++) {
      label(x, String(i + 1).padStart(2, "0"), a(i), R * 1.02, R * 0.07, env)
      x.save()
      x.rotate(a(i))
      x.translate(R * 0.8, 0)
      disc(x, 0, 0, R * 0.046, pal.face, 1.6)
      disc(x, 0, 0, R * 0.024, pal.ink)
      x.restore()
      spoke(x, a(i + 0.5), R * 0.9, R * 1.1, 0.7)
    }
    const c = [pal.accent, pal.left, pal.face]
    x.lineCap = "round"
    pairs.forEach((p, i) => {
      const k = R * 0.028
      cord(x, p, pal.ink, k + 3.4)
      cord(x, p, i % 3 ? c[i % 3] : c[0], k)
      x.strokeStyle = pal.ink
    })
    for (const [i, j] of pairs)
      for (const k of [i, j]) {
        x.save()
        x.rotate(a(k))
        poly(x, [
          [R * 0.68, -R * 0.027],
          [R * 0.79, -R * 0.02],
          [R * 0.79, R * 0.02],
          [R * 0.68, R * 0.027],
        ])
        x.fillStyle = pal.ink
        x.fill()
        x.restore()
      }
  })
  const wiper = plate((x) => {
    poly(x, [
      [-R * 0.16, -R * 0.034],
      [R * 0.6, -R * 0.013],
      [R * 0.75, 0],
      [R * 0.6, R * 0.013],
      [-R * 0.16, R * 0.034],
    ])
    x.fillStyle = pal.left
    x.fill()
    x.lineWidth = 1.8
    x.stroke()
    disc(x, R * 0.8, 0, R * 0.068, 0, R * 0.018)
    disc(x, 0, 0, R * 0.17, pal.face, 2)
    shaded(x, R * 0.03, R * 0.16, R * 0.013, 0.9)
    disc(x, 0, 0, R * 0.045, pal.accent, 1.6)
  })
  const free = Array.from({ length: N }, (_, i) => i).filter((i) => !used.has(i)),
    stops = free.length ? free : [0]
  return (ctx, t) => {
    ctx.fillStyle = pal.left
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = pal.right
    ctx.fillRect(0, h * 0.56, w, h)
    const u = t * 0.16 + (seed % 97),
      k = floor(u),
      f = smooth(0.7, 1, u - k),
      p = stops[k % stops.length],
      q = stops[(k + 1) % stops.length] + (k % stops.length === stops.length - 1 ? N : 0)
    at(ctx, () => {
      face(ctx)
      ctx.save()
      ctx.rotate(a(p + (q - p) * f) + 0.004 * n(t, 1))
      wiper(ctx)
      ctx.restore()
    })
    dust(ctx)
  }
}
