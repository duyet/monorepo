/* Heavy-grain gradients. */
import {
  abs,
  atan2,
  ceil,
  clamp,
  cos,
  film,
  floor,
  hypot,
  max,
  noise,
  PI,
  ramp,
  rgb,
  rng,
  sin,
  smooth,
  sqrt,
  TAU,
} from "./core.js"

/* Each composition gives a tone from 0 (first colour) to 1 (paper) for every point. The tone is broken up with noise
   before it picks a colour, so shapes dissolve into specks. x runs 0..aspect, y runs 0..1. coarse = sample every 6th pixel. */
const FIELDS = {
  wave: {
    coarse: 6,
    make: (r, n, A) => {
      const a = (r() < 0.5 ? 0.6 : -0.6) + r() * 0.5,
        f = r() < 0.5,
        k = 1.5 + r()
      return (t) => (x, y) => {
        const u = (x - A / 2) * cos(a) + (y - 0.5) * sin(a),
          v = -(x - A / 2) * sin(a) + (y - 0.5) * cos(a)
        let e = v * 1.05 + 0.24 * sin(u * k * 1.7 + t * 0.12) + 0.17 * n(x * 1.1, y * 1.1, t * 0.05)
        if (f) e = -e
        return 0.46 + e * 0.95
      }
    },
  },
  eclipse: {
    make: (r, _n, A) => {
      const cx = A * (0.3 + r() * 0.4),
        cy = 0.44 + r() * 0.2,
        R = 0.3 + r() * 0.07,
        b = r() * TAU
      return (t) => {
        const lx = cos(b + t * 0.06),
          ly = sin(b + t * 0.06)
        return (x, y) => {
          const dx = x - cx,
            dy = y - cy,
            d = sqrt(dx * dx + dy * dy),
            s = (dx * lx + dy * ly) / (d + 1e-4)
          return d < R
            ? 0.03 + 0.42 * (d / R) ** 5 * (0.5 + 0.5 * s) + 0.12 * (1 - y)
            : 0.98 - 0.86 * Math.exp(-(d - R) * (4.6 - 2.6 * s)) * (0.62 + 0.38 * s) - 0.1 * y
        }
      }
    },
  },
  dunes: {
    columns: true,
    make: (r, n, _A) => {
      const K = 6,
        L = Array.from({ length: K }, (_, k) => ({
          y: 0.2 + k * 0.145 + r() * 0.05,
          a: 0.1 + r() * 0.07,
          f: 0.8 + r() * 0.9,
          o: r() * 40,
          s: r() < 0.5 ? 1 : -1,
        }))
      return (t) => (x) => {
        const e = L.map((l) => l.y + l.a * n(x * l.f + l.o + t * 0.03 * l.s, l.o))
        return (y) => {
          let k = K - 1
          while (k >= 0 && y < e[k]) k--
          if (k < 0) return 0.98 - 0.3 * smooth(-0.1, 0.36, y)
          const q = (y - e[k]) / 0.3
          return clamp(
            0.02 +
              (1 - k / (K - 1)) * 0.3 +
              0.62 * Math.exp(-q * 3.2) * (0.62 + 0.38 * sin(x * 2.4 + k * 2)),
            0,
            1,
          )
        }
      }
    },
  },
  curtain: {
    make: (r, n, A) => {
      const f = 2.5 + r() * 1.1,
        o = r() * 50,
        k = 0.05 + r() * 0.05,
        T = new Float32Array(2048)
      return (t) => {
        for (let i = 0; i < 2048; i++) {
          const x = (i / 2047) * (A + 0.6) - 0.3,
            a = n(x * f * 0.6 + o, 1.5, t * 0.05),
            b = n(x * f * 1.7 + o, 7.5, t * 0.06),
            v = (((x * f + a * 0.95 + b * 0.25) % 1) + 1) % 1
          T[i] = v ** 1.6 * (0.8 + 0.3 * a)
        }
        return (x, y) =>
          0.03 +
          T[floor(((x + 0.3 + k * sin(y * 2.6 + o + t * 0.07)) / (A + 0.6)) * 2047)] *
            (0.3 + 0.85 * y)
      }
    },
  },
  strata: {
    columns: true,
    make: (r, n, _A) => {
      const E = [0]
      while (E[E.length - 1] < 1.3) E.push(E[E.length - 1] + 0.09 + r() * 0.17)
      const o = r() * 40,
        T = E.map(() => [r() * 0.55, 0.35 + r() * 0.6, r() < 0.5])
      return (t) => (x) => {
        const e = E.map(
          (q, i) => q - 0.1 + 0.05 * n(x * 1.2 + o, i * 0.7, t * 0.05) + 0.012 * n(x * 7, i),
        )
        return (y) => {
          let i = 1
          while (i < e.length - 1 && y > e[i]) i++
          const u = clamp((y - e[i - 1]) / (e[i] - e[i - 1])),
            [a, d, up] = T[i]
          return clamp(a + d * (up ? u : 1 - u) ** 1.6)
        }
      }
    },
  },
  bloom: {
    coarse: 6,
    make: (r, n, A) => {
      const B = Array.from({ length: 5 }, (_, i) => ({
        x: r() * A,
        y: r(),
        q: 0.26 + r() * 0.3,
        v: i % 2 ? 0.9 : -0.75,
        p: r() * TAU,
      }))
      return (t) => {
        const C = B.map((b) => [
          b.x + 0.1 * cos(t * 0.09 + b.p),
          b.y + 0.09 * sin(t * 0.11 + b.p),
          b.q * b.q,
          b.v,
        ])
        return (x, y) => {
          let s = 0.52 + 0.1 * n(x * 1.6, y * 1.6, t * 0.04)
          for (const [u, v, q, k] of C)
            s += k * 0.62 * Math.exp((-(x - u) * (x - u) - (y - v) * (y - v)) / q)
          return s
        }
      }
    },
  },
  smoke: {
    coarse: 6,
    make: (r, n, _A) => {
      const o = r() * 60,
        k = 1 + r() * 0.5,
        s = 1.1 + r() * 0.6
      return (t) => (x, y) => {
        const u = x + s * n(x * k + o, y * k, t * 0.04),
          v = y + s * n(x * k, y * k + o, t * 0.04 + 7)
        return (
          0.5 +
          0.62 * n(u * 1.5, v * 1.5 + o, t * 0.03) +
          0.34 * n(u * 3.4 + 5, v * 3.4, 3) +
          0.22 * (0.5 - y)
        )
      }
    },
  },
  beams: {
    coarse: 6,
    make: (r, n, A) => {
      const sx = A * (0.15 + r() * 0.7),
        sy = -0.5 - r() * 0.3,
        o = r() * 50,
        f = 4.5 + r() * 2
      return (t) => (x, y) => {
        const dx = x - sx,
          dy = y - sy,
          a = atan2(dx, dy),
          d = sqrt(dx * dx + dy * dy),
          e = smooth(
            -0.3,
            0.32,
            n(a * f + o, 0.5, t * 0.05) + 0.45 * n(a * f * 3.1 + o, 4.5, t * 0.07),
          )
        return 0.04 + e * (1.25 - 0.62 * d) + 0.13 * n(x * 2.2, y * 2.2 - t * 0.03, 8)
      }
    },
  },
  petal: {
    make: (r, _n, A) => {
      const cx = A * (0.25 + r() * 0.5),
        cy = 0.4 + r() * 0.3,
        m = 5 + floor(r() * 4),
        K = 6,
        L = Array.from({ length: K }, (_, k) => [
          0.13 + 0.155 * k ** 1.12,
          r() * TAU,
          (k % 2 ? 1 : -1) * (0.012 + r() * 0.02),
        ])
      return (t) => (x, y) => {
        const dx = x - cx,
          dy = y - cy,
          d = sqrt(dx * dx + dy * dy),
          a = atan2(dy, dx)
        for (let k = 0; k < K; k++) {
          const [q, o, v] = L[k]
          if (d > q * 1.06) continue
          const c = abs(cos(((a + o + t * v) * m) / 2)),
            e = q * (0.74 + 0.32 * sqrt(c))
          if (d < e)
            return 0.02 + 0.07 * k + 0.86 * Math.exp((d - e) * (9 - k * 0.7)) * (0.45 + 0.55 * c)
        }
        return 0.9 - 0.35 * smooth(0.6, 1.8, d)
      }
    },
  },
  /* doorways one inside the next, each lit from its own side */
  doorway: {
    make: (r, n, A) => {
      const cx = A * (0.3 + r() * 0.4),
        top = 0.6 + r() * 0.12,
        K = 6,
        S = 0.092 + r() * 0.016,
        L = Array.from({ length: K + 3 }, () => 0.45 + r() * 0.4),
        flip = r() < 0.5 ? 1 : -1
      return (t) => (x, y) => {
        const dx = x - cx,
          d = y < top ? hypot(dx, y - top) : abs(dx),
          e = d / S - 0.35,
          k = floor(e)
        if (k < 0) return 0.93 - 0.1 * y
        const u = e - k,
          side =
            0.5 + 0.5 * flip * (k % 2 ? 1 : -1) * clamp(dx / (d + 0.02), -1, 1) * cos(t * 0.05),
          deep = clamp(k / (K + 5))
        return clamp(
          0.04 +
            0.5 * deep +
            L[k % L.length] * (1 - u) ** 2.2 * (0.25 + 0.75 * side) -
            0.05 * n(x * 2, y * 2, t * 0.04),
          0,
          0.97,
        )
      }
    },
  },
  /* a sheet folded many times and opened out: every crease has a bright side and a dark one */
  fold: {
    make: (r, n, A) => {
      const L = Array.from({ length: 7 }, (_, i) => {
        const a = (i % 2 ? 0.25 : 0.62) * PI + (r() - 0.5) * 0.7,
          x = A * r(),
          y = r()
        return [
          cos(a),
          sin(a),
          x * cos(a) + y * sin(a),
          3.2 + r() * 2.4,
          r() < 0.5 ? 1 : -1,
          r() * TAU,
        ]
      })
      return (t) => {
        const M = L.map(([a, b, c, k, s, p]) => [a, b, c + 0.012 * sin(t * 0.12 + p), k, s])
        return (x, y) => {
          let v = 0.5 + 0.1 * n(x * 1.2, y * 1.2, 2)
          for (const [a, b, c, k, s] of M) {
            const d = (x * a + y * b - c) * s
            v += d > 0 ? 0.36 * Math.exp(-d * k) - 0.03 : -0.32 * Math.exp(d * k * 0.8) + 0.05
          }
          return clamp(v, 0.02, 0.98)
        }
      }
    },
  },
}
export const gradient = (kind) => (env) => {
  const { w, h, seed, pal } = env,
    F = FIELDS[kind],
    s = max(1, sqrt((w * h) / 4.2e5)),
    W = ceil(w / s),
    H = ceil(h / s),
    r = rng(seed),
    A = w / h,
    field = F.make(r, noise(seed + 1), A),
    c = env.canvas(W, H),
    x = c.getContext("2d"),
    d = x.createImageData(W, H),
    px = new Uint32Array(d.data.buffer),
    G = new Float32Array(W * H),
    V = new Float32Array(W * H),
    q = rng(seed + 5)
  for (let i = 0; i < G.length; i++) G[i] = q() + q() - 1
  /* the first colour is the deepest; the last step runs out to paper */
  const stops = [...pal.colors, pal.back],
    lut = new Uint32Array(1024)
  for (let i = 0; i < 1024; i++) {
    const [a, b, e] = rgb(ramp(stops, i / 1023))
    lut[i] = (255 << 24) | (e << 16) | (b << 8) | a
  }
  const dust = film(env, null, 0.9)
  return (ctx, t) => {
    const f = field(t),
      amp = env.grain * 0.36,
      z = F.coarse
    if (F.columns)
      for (let i = 0; i < W; i++) {
        const col = f(((i + 0.5) / W) * A)
        for (let j = 0; j < H; j++) V[j * W + i] = col((j + 0.5) / H)
      }
    else if (z) {
      const M = ceil(W / z) + 2,
        N = ceil(H / z) + 2,
        C = new Float32Array(M * N)
      for (let j = 0; j < N; j++)
        for (let i = 0; i < M; i++) C[j * M + i] = f(((i * z) / W) * A, (j * z) / H)
      for (let j = 0, o = 0; j < H; j++) {
        const b = floor(j / z),
          v = (j % z) / z
        for (let i = 0; i < W; i++, o++) {
          const a = b * M + floor(i / z),
            u = (i % z) / z
          V[o] =
            (C[a] * (1 - u) + C[a + 1] * u) * (1 - v) + (C[a + M] * (1 - u) + C[a + M + 1] * u) * v
        }
      }
    } else
      for (let j = 0, o = 0; j < H; j++)
        for (let i = 0; i < W; i++, o++) V[o] = f(((i + 0.5) / W) * A, (j + 0.5) / H)
    for (let i = 0; i < V.length; i++) {
      const e = (V[i] + G[i] * amp) * 1023
      px[i] = lut[e < 0 ? 0 : e > 1023 ? 1023 : e | 0]
    }
    x.putImageData(d, 0, 0)
    ctx.save()
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(c, 0, 0, w, h)
    ctx.restore()
    dust(ctx)
  }
}
