/* Collage: blocks of flat colour, each with its own small drawing. */
import {
  abs,
  alpha,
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
  rng,
  round,
  seg,
  sin,
  smooth,
  soft,
  sqrt,
  TAU,
} from "./core.js"

/* Layouts split the frame into blocks; each set brings its own drawings. A tile is { still(x, b), move(x, b, t) }, both optional. */
const LAYOUT = {
  columns: (r, w, h) => {
    const B = [],
      U = max(3, round(w / (h * 0.62)) + 1),
      v = Array.from({ length: U }, () => 0.6 + r() * 1.1),
      sum = v.reduce((a, b) => a + b)
    let x = 0
    for (const q of v) {
      const cw = (q / sum) * w,
        k = r(),
        p = k < 0.3 ? [1] : [0.3 + r() * 0.42]
      if (p[0] < 1) p.push(1 - p[0])
      let y = 0
      for (const e of p) {
        B.push({ x, y, w: cw, h: e * h })
        y += e * h
      }
      x += cw
    }
    return B
  },
  bands: (r, w, h) => {
    const B = [],
      N = max(3, round(h / 130)),
      v = Array.from({ length: N }, () => 0.7 + r() * 0.9),
      sum = v.reduce((a, b) => a + b)
    let y = 0
    for (const q of v) {
      const bh = (q / sum) * h,
        k = max(2, round(w / bh / 2.3))
      let x = 0
      const c = Array.from({ length: k }, () => 0.45 + r() * 1.5),
        s = c.reduce((a, b) => a + b)
      for (const e of c) {
        B.push({ x, y, w: (e / s) * w, h: bh })
        x += (e / s) * w
      }
      y += bh
    }
    return B
  },
  squares: (r, w, h) => {
    const M = max(2, round(h / 150)),
      s = h / M,
      N = ceil(w / s),
      used = new Set(),
      B = [],
      sx = w / N
    for (let j = 0; j < M; j++)
      for (let i = 0; i < N; i++) {
        if (used.has(i + j * 99)) continue
        const big = r() < 0.3 && i + 1 < N && j + 1 < M && !used.has(i + 1 + j * 99),
          k = big ? 2 : 1
        for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) used.add(i + a + (j + b) * 99)
        B.push({ x: i * sx, y: j * s, w: sx * k, h: s * k })
      }
    return B
  },
  split: (r, w, h) => {
    const B = [],
      cut = (x, y, W, H, d) => {
        if (d <= 0 || (W < 110 && H < 110)) return B.push({ x, y, w: W, h: H })
        const k = 0.34 + r() * 0.32
        if (W > H * 1.05) {
          cut(x, y, W * k, H, d - 1)
          cut(x + W * k, y, W * (1 - k), H, d - 1)
        } else {
          cut(x, y, W, H * k, d - 1)
          cut(x, y + H * k, W, H * (1 - k), d - 1)
        }
      }
    cut(0, 0, w, h, w * h > 9e4 ? 3 : 2)
    return B
  },
}
/* a hand-ruled line: two passes that bow a little */
const ruled = (r) => (x, a, b, c, d, lw) => {
  x.lineWidth = lw
  const l = hypot(c - a, d - b) * 0.006 + 0.3,
    o = () => (r() - 0.5) * 2 * l
  x.beginPath()
  x.moveTo(a + o() * 0.3, b + o() * 0.3)
  x.bezierCurveTo(
    a + (c - a) * 0.33 + o(),
    b + (d - b) * 0.33 + o(),
    a + (c - a) * 0.66 + o(),
    b + (d - b) * 0.66 + o(),
    c + o() * 0.3,
    d + o() * 0.3,
  )
  x.stroke()
}
const wedgeOf = (x, q0, q1, a0, a1, fill) => {
  x.beginPath()
  x.arc(0, 0, q1, a0, a1)
  x.arc(0, 0, q0, a1, a0, true)
  x.closePath()
  x.fillStyle = fill
  x.fill()
}
const TILES = {
  /* bench */
  rings: ({ pal }) => ({
    on: "dark",
    move: (x, b, t) => {
      const q = hypot(b.w, b.h),
        gap = 7.5
      for (const [u, v, ph, a] of [
        [b.w * 0.26, b.h * 0.7, 0, 0.62],
        [b.w * 0.8, b.h * 0.24, 0.4, 0.5],
      ]) {
        x.strokeStyle = pal.shell
        for (let k = 0; k * gap < q; k++) {
          const R = (k + ((t * 0.16 + ph) % 1)) * gap,
            f = 1 - R / (q * 0.86)
          if (f <= 0) break
          x.globalAlpha = a * (0.18 + 0.82 * f)
          disc(x, u, v, R, 0, 0.6 + 2.6 * f * f)
        }
        x.globalAlpha = 1
        disc(x, u, v, 4, pal.accent)
      }
    },
  }),
  plot: ({ pal, n, seed }) => ({
    on: "graph",
    still: (x, b) => {
      x.strokeStyle = alpha(pal.ink, 0.3)
      const s = 11
      for (let i = 0; i * s < b.w; i++) {
        x.lineWidth = i % 5 ? 0.4 : 0.9
        seg(x, i * s, 0, i * s, b.h)
      }
      for (let i = 0; i * s < b.h; i++) {
        x.lineWidth = i % 5 ? 0.4 : 0.9
        seg(x, 0, b.h - i * s, b.w, b.h - i * s)
      }
    },
    move: (x, b, t) => {
      x.lineCap = "round"
      for (const [k, lw, c] of [
        [0, 3.2, pal.ink],
        [1, 2, pal.accent],
      ]) {
        x.strokeStyle = c
        soft(
          x,
          Array.from({ length: 16 }, (_, i) => [
            (i / 15) * (b.w + 40) - 20,
            b.h * (0.5 + 0.42 * n(i * 0.31 + k * 7 + t * 0.06, k * 3 + (seed % 50) + 0.5)),
          ]),
        )
        x.lineWidth = lw
        x.stroke()
      }
    },
  }),
  board: ({ pal, r, rule }) => ({
    on: "stone",
    still: (x, b) => {
      const N = max(3, round(b.w / 44)),
        M = max(2, round(b.h / 44)),
        px = b.w / N,
        py = b.h / M,
        q = min(px, py) * 0.27,
        at = (i, j) => [px * (i + 0.5), py * (j + 0.5)]
      for (let j = 1; j < M; j++) rule(x, 0, py * j, b.w, py * j, j % 2 ? 0.5 : 0.9)
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          const [u, v] = at(i, j)
          for (const [e, l] of [
            [1, 1],
            [0.8, 0.5],
            [0.45, 1],
          ])
            disc(x, u, v, q * e, 0, l)
          disc(x, u, v, q * 0.32, alpha(pal.ink, 0.45))
        }
      for (let k = 0; k < max(2, round(N * 0.6)); k++) {
        const [u, v] = at(floor(r() * N), floor(r() * M)),
          [a, c] = at(floor(r() * N), floor(r() * M)),
          sag = 24 + r() * b.h * 0.3
        if (u === a) continue
        for (const [col, l] of [
          [pal.stone, 7],
          [pal.ink, 5],
          [k % 2 ? pal.accent : pal.flat[2], 3],
        ]) {
          x.strokeStyle = col
          x.lineCap = "round"
          x.beginPath()
          x.moveTo(u, v)
          x.bezierCurveTo(u, v + sag, a, c + sag, a, c)
          x.lineWidth = l
          x.stroke()
          disc(x, u, v, l * 0.95, col)
          disc(x, a, c, l * 0.95, col)
        }
      }
    },
  }),
  rays: ({ rule }) => ({
    still: (x, b) => {
      const q = hypot(b.w, b.h) * 1.05
      for (let i = 0; i <= 44; i++) {
        const a = (i / 44) * PI * 0.5,
          e = i % 2 ? 0.62 : 0.8
        rule(
          x,
          cos(a) * q * 0.16,
          b.h - sin(a) * q * 0.16,
          cos(a) * q * e,
          b.h - sin(a) * q * e,
          i % 2 ? 0.6 : 0.9,
        )
      }
      for (const e of [0.16, 0.12, 0.8, 0.83]) disc(x, 0, b.h, q * e, 0, 0.9)
    },
  }),
  /* loom */
  weave: ({ pal, r }) => ({
    on: "stone",
    still: (x, b) => {
      const s = 15,
        N = ceil(b.w / s),
        M = ceil(b.h / s),
        k = 1 + floor(r() * 3)
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          const over = (i + j * k) % 4 < 2,
            u = i * s,
            v = j * s
          x.fillStyle = over ? (floor(i / 4) % 3 === 1 ? pal.accent : pal.ink) : pal.shell
          if (over) x.fillRect(u + 1.5, v, s - 3, s + 0.5)
          else x.fillRect(u, v + 1.5, s + 0.5, s - 3)
          x.strokeStyle = over ? alpha(pal.shell, 0.35) : alpha(pal.ink, 0.55)
          x.lineWidth = 0.7
          for (const e of [0.35, 0.65])
            over ? seg(x, u + s * e, v, u + s * e, v + s) : seg(x, u, v + s * e, u + s, v + s * e)
        }
    },
  }),
  punch: ({ pal, r, rule }) => ({
    on: "graph",
    still: (x, b) => {
      const s = 17,
        N = max(3, floor((b.w - 14) / s)),
        M = max(2, floor((b.h - 14) / s)),
        ox = (b.w - (N - 1) * s) / 2,
        oy = (b.h - (M - 1) * s) / 2
      for (let j = 0; j < M; j++) {
        if (j && j % 4 === 0) rule(x, 0, oy + (j - 0.5) * s, b.w, oy + (j - 0.5) * s, 0.8)
        for (let i = 0; i < N; i++)
          r() < 0.44
            ? disc(x, ox + i * s, oy + j * s, s * 0.3, pal.dark)
            : disc(x, ox + i * s, oy + j * s, 1.3, pal.ink)
      }
    },
  }),
  warp: ({ pal, seed }) => ({
    move: (x, b, t) => {
      const s = 6,
        N = ceil(b.w / s)
      for (let i = 0; i < N; i++) {
        const u = (i + 0.5) * s,
          up = i % 2 ? 1 : -1
        x.strokeStyle = i % 9 === 4 ? pal.accent : pal.ink
        x.beginPath()
        for (let k = 0; k <= 12; k++) {
          const v = (k / 12) * b.h,
            y = u + up * 2.6 * sin((k / 12) * PI * 3 + t * 0.4 + i * 0.09 + seed)
          k ? x.lineTo(y, v) : x.moveTo(y, v)
        }
        x.lineWidth = i % 9 === 4 ? 2.2 : 1.1
        x.stroke()
      }
    },
  }),
  spool: ({ pal }) => ({
    on: "dark",
    move: (x, b, t) => {
      const R = min(b.w, b.h) * 0.43
      x.translate(b.w / 2, b.h / 2)
      x.rotate(t * 0.06)
      x.strokeStyle = pal.shell
      x.beginPath()
      for (let a = 0; a < TAU * 13; a += 0.12) {
        const q = R * (0.26 + (0.74 * a) / (TAU * 13))
        a ? x.lineTo(cos(a) * q, sin(a) * q) : x.moveTo(q, 0)
      }
      x.lineWidth = max(1.2, R * 0.03)
      x.stroke()
      disc(x, 0, 0, R * 0.2, pal.accent)
      disc(x, 0, 0, R * 0.07, pal.dark)
      for (let i = 0; i < 6; i++)
        disc(x, cos((i / 6) * TAU) * R * 0.135, sin((i / 6) * TAU) * R * 0.135, R * 0.022, pal.dark)
    },
  }),
  /* weather */
  isobars: ({ pal, n, seed }) => ({
    on: "graph",
    move: (x, b, t) => {
      const q = hypot(b.w, b.h) * 0.66
      for (const [u, v, c] of [[0.36, 0.42, pal.ink]])
        for (let k = 1; k < 15; k++) {
          const R = (k / 14) * q
          soft(
            x,
            Array.from({ length: 44 }, (_, i) => {
              const a = (i / 44) * TAU,
                e =
                  R *
                  (1 +
                    0.36 *
                      n(cos(a) * 1.1 + seed, sin(a) * 1.1, k * 0.09 + t * 0.05) *
                      min(1, k / 4))
              return [b.w * u + cos(a) * e * 1.15, b.h * v + sin(a) * e * 0.9]
            }),
            true,
          )
          x.strokeStyle = k % 5 === 0 ? pal.accent : c
          x.lineWidth = k % 5 === 0 ? 2.4 : 1
          x.stroke()
        }
    },
  }),
  rain: ({ pal, r }) => {
    const D = Array.from({ length: 150 }, () => [r(), r(), 0.5 + r()])
    return {
      on: "dark",
      move: (x, b, t) => {
        x.lineCap = "round"
        const N = min(150, (b.w * b.h) / 260)
        for (let i = 0; i < N; i++) {
          const [u, v, k] = D[i],
            y = ((v + t * 0.05 * k) % 1.1) * (b.h + 40) - 30,
            a = u * (b.w + 60) - y * 0.32 + 10
          x.strokeStyle = i % 11 ? alpha(pal.shell, 0.35 + 0.4 * (k - 0.5)) : pal.accent
          x.lineWidth = 1 + k
          seg(x, a, y, a - 8 * k, y + 25 * k)
        }
      },
    }
  },
  halfsun: ({ pal, rule }) => ({
    still: (x, b) => {
      const R = min(b.w * 0.36, b.h * 0.5),
        u = b.w / 2,
        v = b.h
      for (let i = 0; i <= 36; i++) {
        const a = PI + (i / 36) * PI
        rule(
          x,
          u + cos(a) * R * 1.12,
          v + sin(a) * R * 1.12,
          u + cos(a) * R * (i % 2 ? 1.45 : 1.9),
          v + sin(a) * R * (i % 2 ? 1.45 : 1.9),
          i % 2 ? 0.8 : 1.3,
        )
      }
      disc(x, u, v, R, pal.accent, 1.4)
      x.save()
      x.beginPath()
      x.arc(u, v, R, 0, TAU)
      x.clip()
      for (let k = 0; k < 16; k++)
        rule(
          x,
          u - R,
          v - R * (1 - (k / 16) ** 0.6),
          u + R,
          v - R * (1 - (k / 16) ** 0.6),
          0.6 + k * 0.09,
        )
      x.restore()
    },
  }),
  clouds: ({ pal }) => ({
    on: "stone",
    still: (x, b) => {
      const s = clamp(b.w / 5, 34, 58)
      for (let j = -1; j < b.h / (s * 0.3) + 2; j++)
        for (let i = -1; i < b.w / s + 1; i++) {
          const u = (i + (j % 2 ? 0.5 : 0)) * s,
            v = j * s * 0.3
          for (let k = 5; k > 0; k--) {
            x.strokeStyle = pal.ink
            disc(
              x,
              u,
              v + s * 0.5,
              (s * 0.5 * k) / 5,
              k === 3 && (i * 7 + j * 5) % 11 === 0 ? pal.accent : pal.stone,
              k === 5 ? 1.4 : 0.8,
            )
          }
        }
    },
  }),
  vanes: ({ pal, n, seed }) => ({
    move: (x, b, t) => {
      const s = 27,
        N = max(2, round(b.w / s)),
        M = max(2, round(b.h / s))
      x.lineCap = "round"
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          const a = n(i * 0.17 + seed, j * 0.17, t * 0.07) * 3.4
          x.save()
          x.translate(((i + 0.5) / N) * b.w, ((j + 0.5) / M) * b.h)
          x.rotate(a)
          x.strokeStyle = pal.ink
          x.lineWidth = 1.5
          seg(x, -10, 0, 9, 0)
          seg(x, 9, 0, 4, -4)
          seg(x, 9, 0, 4, 4)
          disc(x, -10, 0, 2, (i + j) % 6 ? pal.ink : pal.accent)
          x.restore()
        }
    },
  }),
  /* garden */
  frond: ({ pal, r }) => ({
    on: "graph",
    still: (x, b) => {
      const N = 9,
        u0 = b.w * 0.5,
        L = min(b.w * 0.5, b.h * 0.3),
        lean = (r() - 0.5) * b.w * 0.2,
        st = (v) => [u0 + lean * sin(v * 2), b.h * (1.02 - v * 0.94)]
      soft(
        x,
        Array.from({ length: 12 }, (_, i) => st(i / 11)),
      )
      x.lineWidth = 2.4
      x.stroke()
      for (let i = 0; i < N; i++)
        for (const s of [-1, 1]) {
          const v = 0.1 + (i / N) * 0.82,
            [a, c] = st(v),
            l = L * (1.05 - v * 0.62)
          x.save()
          x.translate(a, c)
          x.rotate(s < 0 ? PI + 0.62 : -0.62)
          x.beginPath()
          x.moveTo(0, 0)
          x.quadraticCurveTo(l * 0.4, -l * 0.27, l, 0)
          x.quadraticCurveTo(l * 0.4, l * 0.27, 0, 0)
          x.fillStyle = (i + (s > 0)) % 4 ? pal.leaf || pal.flat[0] : pal.accent
          x.fill()
          x.lineWidth = 1.2
          x.stroke()
          x.clip()
          x.lineWidth = 0.7
          seg(x, 0, 0, l, 0)
          for (let k = 1; k < 13; k++) {
            seg(x, (k / 13) * l, 0, (k / 13) * l + l * 0.12, -l * 0.2)
            seg(x, (k / 13) * l, 0, (k / 13) * l + l * 0.12, l * 0.2)
          }
          x.restore()
        }
    },
  }),
  seeds: ({ pal }) => ({
    on: "dark",
    move: (x, b, t) => {
      const R = min(b.w, b.h) * 0.46,
        N = 260
      x.translate(b.w / 2, b.h / 2)
      x.rotate(t * 0.03)
      for (let i = 1; i < N; i++) {
        const a = i * 2.39996,
          q = R * sqrt(i / N),
          k = R * (0.012 + 0.026 * sqrt(i / N)) * (1 + 0.16 * sin(t * 0.5 - i * 0.05))
        disc(x, cos(a) * q, sin(a) * q, k, i % 13 === 0 ? pal.accent : pal.shell)
      }
    },
  }),
  furrows: ({ r }) => ({
    still: (x, b) => {
      const f = r() < 0.5,
        k = 7
      for (let i = -b.h; i < b.w + b.h; i += k) {
        x.beginPath()
        for (let v = 0; v <= b.h; v += 6) {
          const u = i + (f ? v : b.h - v) * 0.5 + 12 * sin(v * 0.035)
          v ? x.lineTo(u, v) : x.moveTo(u, v)
        }
        x.lineWidth = round(i / k) % 4 ? 1 : 2.6
        x.stroke()
      }
    },
  }),
  pods: ({ pal }) => ({
    on: "stone",
    still: (x, b) => {
      const s = clamp(min(b.w, b.h) / 2, 44, 74),
        N = max(1, round(b.w / s)),
        M = max(1, round(b.h / s)),
        px = b.w / N,
        py = b.h / M,
        q = min(px, py) * 0.42
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          x.save()
          x.translate((i + 0.5) * px, (j + 0.5) * py)
          x.rotate(((i + j) % 4) * (PI / 2))
          disc(x, 0, 0, q, pal.shell, 1.4)
          x.beginPath()
          x.arc(0, 0, q, 0, PI)
          x.closePath()
          x.fillStyle = pal.flat[(i + j * 2) % 3]
          x.fill()
          x.lineWidth = 1.4
          x.stroke()
          for (let k = 1; k < 7; k++) {
            x.lineWidth = 0.7
            x.beginPath()
            x.arc(0, 0, (q * k) / 7, 0, PI)
            x.stroke()
          }
          for (const k of [-0.55, 0, 0.55]) disc(x, k * q, -q * (k ? 0.3 : 0.45), q * 0.12, pal.ink)
          x.restore()
        }
    },
  }),
  /* facade */
  arches: ({ pal, r }) => ({
    on: "stone",
    still: (x, b) => {
      const N = max(2, round(b.w / 46)),
        M = max(1, round(b.h / 78)),
        px = b.w / N,
        py = b.h / M
      for (let j = 0; j < M; j++) {
        x.lineWidth = 1.6
        seg(x, 0, (j + 1) * py - 2, b.w, (j + 1) * py - 2)
        for (let i = 0; i < N; i++) {
          const u = (i + 0.5) * px,
            q = px * 0.3,
            top = j * py + py * 0.16 + q,
            lit = r() < 0.2
          for (const [e, fill, l] of [
            [1.28, pal.shell, 1],
            [1, lit ? pal.accent : pal.dark, 1.3],
          ]) {
            x.beginPath()
            x.moveTo(u - q * e, (j + 1) * py - 5)
            x.lineTo(u - q * e, top)
            x.arc(u, top, q * e, PI, TAU)
            x.lineTo(u + q * e, (j + 1) * py - 5)
            x.closePath()
            x.fillStyle = fill
            x.fill()
            x.lineWidth = l
            x.stroke()
          }
          x.strokeStyle = alpha(lit ? pal.ink : pal.shell, 0.6)
          x.lineWidth = 1
          seg(x, u, top - q, u, (j + 1) * py - 5)
          seg(x, u - q, top + q * 0.3, u + q, top + q * 0.3)
          x.strokeStyle = pal.ink
        }
      }
    },
  }),
  stairs: ({ pal, r }) => ({
    still: (x, b) => {
      const N = max(4, round(b.w / 24)),
        s = b.w / N,
        f = r() < 0.5,
        k = b.h / N,
        flip = (u) => (f ? u : b.w - u)
      x.beginPath()
      x.moveTo(flip(0), b.h)
      for (let i = 0; i < N; i++) {
        x.lineTo(flip(i * s), b.h - (i + 1) * k * 0.9)
        x.lineTo(flip((i + 1) * s), b.h - (i + 1) * k * 0.9)
      }
      x.lineTo(flip(b.w), b.h)
      x.closePath()
      x.fillStyle = pal.dark
      x.fill()
      x.save()
      x.clip()
      x.strokeStyle = pal.shell
      for (let i = 0; i < N; i++)
        for (let q = 0; q < 5; q++) {
          x.globalAlpha = 0.75 - q * 0.13
          x.lineWidth = 1.2
          seg(
            x,
            flip(i * s),
            b.h - (i + 1) * k * 0.9 + 3 + q * 3.4,
            flip((i + 1) * s),
            b.h - (i + 1) * k * 0.9 + 3 + q * 3.4,
          )
        }
      x.restore()
    },
  }),
  bricks: ({ pal, r, rule }) => ({
    still: (x, b) => {
      const bw = 34,
        bh = 14
      for (let j = 0; j * bh < b.h; j++)
        for (let i = -1; i * bw < b.w; i++) {
          const u = i * bw + (j % 2) * bw * 0.5,
            v = j * bh
          if (r() < 0.16) {
            x.fillStyle = r() < 0.4 ? pal.accent : alpha(pal.ink, 0.45)
            x.fillRect(u + 1.5, v + 1.5, bw - 3, bh - 3)
          }
          if (r() < 0.3)
            for (let k = 4; k < bw; k += 4) {
              x.lineWidth = 0.6
              seg(x, u + k, v + 2, u + k - 3, v + bh - 2)
            }
          rule(x, u, v, u, v + bh, 0.9)
        }
      for (let j = 0; j * bh < b.h; j++) rule(x, 0, j * bh, b.w, j * bh, 1)
    },
  }),
  blinds: ({ pal, seed }) => ({
    on: "dark",
    move: (x, b, t) => {
      const N = max(2, round(b.w / 34)),
        M = max(2, round(b.h / 38)),
        px = b.w / N,
        py = b.h / M
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          const z = sin(i * 12.9 + j * 78.2 + seed) * 43758.5,
            f = z - floor(z),
            on = smooth(0.35, 0.75, 0.5 + 0.5 * sin(t * 0.3 + f * TAU * 3))
          x.fillStyle = mix(
            pal.dark,
            f < 0.25 ? pal.accent : pal.shell,
            0.12 + 0.85 * on * (f < 0.72 ? 1 : 0.1),
          )
          x.fillRect((i + 0.18) * px, (j + 0.16) * py, px * 0.64, py * 0.68)
          x.strokeStyle = alpha(pal.dark, 0.7)
          x.lineWidth = 1
          for (let k = 1; k < 6; k++)
            seg(
              x,
              (i + 0.18) * px,
              (j + 0.16 + 0.113 * k) * py,
              (i + 0.82) * px,
              (j + 0.16 + 0.113 * k) * py,
            )
        }
    },
  }),
  /* harbour */
  sails: ({ pal, r }) => {
    const B = Array.from({ length: 9 }, () => [r() * 9, 0.7 + 0.3 * r()])
    return {
      on: "graph",
      move: (x, b, t) => {
        const N = clamp(round(b.w / 62), 1, 9),
          s = b.w / N,
          H = min(b.h * 0.8, s * 1.7),
          y0 = b.h * 0.9
        for (let i = 0; i < N; i++) {
          const [p, k] = B[i],
            L = s * 0.42,
            T = H * k
          x.save()
          x.translate((i + 0.5) * s, y0 + 1.6 * sin(t * 0.7 + p))
          x.rotate(0.05 * sin(t * 0.5 + p))
          x.lineWidth = 1.6
          seg(x, 0, -4, 0, -T)
          for (const [d, l, f] of [
            [1, 1, i % 3 ? pal.shell : pal.accent],
            [-1, 0.68, pal.flat[(i + 1) % 4]],
          ]) {
            x.beginPath()
            x.moveTo(d * 2, -T * (d > 0 ? 0.98 : 0.86))
            x.quadraticCurveTo(d * L * l * 0.85, -T * 0.5, d * L * l, -H * 0.13)
            x.lineTo(d * 2, -H * 0.13)
            x.closePath()
            x.fillStyle = f
            x.fill()
            x.lineWidth = 1.3
            x.stroke()
            x.save()
            x.clip()
            x.lineWidth = 0.6
            for (let v = 0.2; v < 1; v += 0.13) seg(x, 0, -T * v, d * L, 5 - T * v)
            x.restore()
          }
          x.beginPath()
          x.moveTo(-L * 0.9, -H * 0.06)
          x.lineTo(L * 1.05, -H * 0.08)
          x.quadraticCurveTo(L * 0.7, H * 0.06, -L * 0.6, H * 0.05)
          x.closePath()
          x.fillStyle = pal.dark
          x.fill()
          x.restore()
        }
        x.lineWidth = 1
        for (let k = 0; k < 4; k++) {
          x.beginPath()
          for (let u = 0; u <= b.w + 5; u += 5)
            x.lineTo(u, y0 + 4 + k * 4 + 1.6 * sin(u * 0.12 + k * 2 + t * 0.8))
          x.stroke()
        }
      },
    }
  },
  swell: ({ pal, seed }) => ({
    on: "dark",
    move: (x, b, t) => {
      const s = 7
      for (let j = 0; j * s < b.h + 20; j++) {
        const e = abs(sin(j * 0.4))
        x.strokeStyle = j % 8 === 3 ? pal.accent : pal.shell
        x.globalAlpha = 0.4 + 0.6 * e
        x.lineWidth = 0.9 + 1.6 * e
        x.beginPath()
        for (let u = -4; u <= b.w + 6; u += 6)
          x.lineTo(
            u,
            j * s -
              6 +
              7 *
                (0.35 + 0.65 * smooth(-1, 1, sin(u * 0.011 + seed + j * 0.1))) *
                sin(u * 0.045 + j * 0.55 + t * 0.5),
          )
        x.stroke()
      }
      x.globalAlpha = 1
    },
  }),
  /* bunting in the plain shapes signal flags use, in no real order */
  flags: ({ pal, r }) => ({
    on: "stone",
    still: (x, b) => {
      const s = clamp(min(b.w, b.h) / 2.2, 26, 48),
        H = s * 0.84,
        N = max(1, floor(b.w / (s * 1.2))),
        M = max(1, floor(b.h / (s * 1.24)))
      for (let j = 0; j < M; j++) {
        const y = ((j + 0.5) * b.h) / M - s * 0.42
        x.lineWidth = 1.1
        seg(x, 0, y - 3, b.w, y - 3)
        for (let i = 0; i < N; i++) {
          const p = floor(r() * 6),
            c = [pal.accent, pal.dark, pal.flat[0], pal.flat[3]][floor(r() * 4)]
          x.save()
          x.translate(((i + 0.5) * b.w) / N - s / 2, y)
          x.save()
          x.beginPath()
          x.rect(0, 0, s, H)
          x.fillStyle = pal.shell
          x.fill()
          x.clip()
          x.fillStyle = x.strokeStyle = c
          if (p === 0) x.fillRect(s * 0.33, 0, s * 0.34, H)
          else if (p === 1) {
            poly(x, [
              [0, 0],
              [s, H],
              [0, H],
            ])
            x.fill()
          } else if (p === 2) {
            x.fillRect(0, 0, s / 2, H / 2)
            x.fillRect(s / 2, H / 2, s / 2, H / 2)
          } else if (p === 3) {
            x.fillRect(0, 0, s, H)
            x.fillStyle = pal.shell
            x.fillRect(s * 0.28, H * 0.28, s * 0.44, H * 0.44)
          } else if (p === 4) for (let k = 0; k < 6; k += 2) x.fillRect((k * s) / 6, 0, s / 6, H)
          else {
            x.lineWidth = s * 0.2
            seg(x, 0, 0, s, H)
            seg(x, s, 0, 0, H)
          }
          x.restore()
          x.lineWidth = 1.2
          x.strokeRect(0, 0, s, H)
          x.lineWidth = 0.5
          for (let k = 1; k < 6; k++) seg(x, (k / 6) * s, H * 0.66, (k / 6) * s - 4, H)
          x.restore()
        }
      }
    },
  }),
  portholes: ({ pal, r }) => {
    const F = r() * 9
    return {
      move: (x, b, t) => {
        const s = clamp(min(b.w, b.h) * 0.8, 40, 84),
          q = s * 0.4,
          N = max(1, floor(b.w / s)),
          M = max(1, floor(b.h / s))
        for (let j = 0; j < M; j++)
          for (let i = 0; i < N; i++) {
            x.save()
            x.translate(((i + 0.5) / N) * b.w, ((j + 0.5) / M) * b.h)
            disc(x, 0, 0, q, pal.shell, 1.6)
            for (let k = 0; k < 8; k++)
              disc(
                x,
                cos((k / 8) * TAU + 0.4) * q * 0.86,
                sin((k / 8) * TAU + 0.4) * q * 0.86,
                q * 0.055,
                pal.ink,
              )
            disc(x, 0, 0, q * 0.72, pal.dark, 1.4)
            x.beginPath()
            x.arc(0, 0, q * 0.7, 0, TAU)
            x.clip()
            x.beginPath()
            x.moveTo(-q, q)
            for (let k = -1; k <= 1.01; k += 0.1)
              x.lineTo(k * q, q * (0.12 + 0.09 * sin(k * 5 + t * 0.6 + F + i + j)))
            x.lineTo(q, q)
            x.closePath()
            x.fillStyle = (i + j) % 3 === 1 ? pal.accent : pal.flat[0]
            x.fill()
            x.strokeStyle = pal.shell
            x.lineWidth = 1.4
            x.stroke()
            x.globalAlpha = 0.55
            for (let k = 0; k < 4; k++)
              seg(x, k * 5 - q * 0.5, -q * 0.05, k * 5 - q * 0.1, -q * 0.62)
            x.restore()
          }
      },
    }
  },
  /* circuit */
  traces: ({ pal, r }) => {
    const s = 11,
      set = [],
      go = [
        [1, 0],
        [1, 1],
        [0, 1],
        [-1, 1],
        [-1, 0],
        [-1, -1],
        [0, -1],
        [1, -1],
      ]
    return {
      on: "dark",
      still: (x, b) => {
        const N = ceil(b.w / s),
          M = ceil(b.h / s),
          full = new Set(),
          free = (i, j) => i >= 0 && j >= 0 && i <= N && j <= M && !full.has(i + j * 999)
        x.lineJoin = "round"
        for (let k = 0; k < (N * M) / 7; k++) {
          let i = floor(r() * (N + 1)),
            j = floor(r() * (M + 1)),
            d = floor(r() * 4) * 2
          if (!free(i, j)) continue
          const p = [[i * s, j * s]]
          full.add(i + j * 999)
          for (let q = 0; q < 26; q++) {
            if (r() < 0.2) d = (d + (r() < 0.5 ? 1 : 7)) % 8
            const a = i + go[d][0],
              c = j + go[d][1]
            if (!free(a, c)) break
            i = a
            j = c
            full.add(i + j * 999)
            p.push([i * s, j * s])
          }
          if (p.length < 3) continue
          poly(x, p, false)
          x.strokeStyle = set.length % 7 === 2 ? pal.accent : pal.shell
          x.lineWidth = 1.7
          x.stroke()
          for (const [u, v] of [p[0], p[p.length - 1]]) disc(x, u, v, 3.3, pal.dark, 1.7)
          set.push(p)
        }
      },
      move: (x, _b, t) =>
        set.forEach((p, i) => {
          if (i % 3) return
          const u = ((t * 0.11 + i * 0.37) % 1) * (p.length - 1),
            k = floor(u),
            [a, c] = [p[k], p[k + 1]]
          disc(x, a[0] + (c[0] - a[0]) * (u - k), a[1] + (c[1] - a[1]) * (u - k), 2.7, pal.accent)
        }),
    }
  },
  chip: ({ pal, r, rule }) => ({
    on: "stone",
    still: (x, b) => {
      const q = min(b.w, b.h) * 0.56,
        N = max(4, round(q / 13)),
        g = q / N,
        M = max(4, round(q / 15)),
        s = (q * 0.6) / M
      x.translate(b.w / 2, b.h / 2)
      for (let i = 0; i < N; i++)
        for (let k = 0; k < 4; k++) {
          const o = (i + 0.5) * g - q / 2
          x.save()
          x.rotate((k * PI) / 2)
          rule(x, o, q / 2 + 9, o * 1.25, q / 2 + max(b.w, b.h) * 0.5, 1.1)
          x.fillStyle = pal.shell
          x.lineWidth = 1
          x.fillRect(o - g * 0.24, q / 2, g * 0.48, 10)
          x.strokeRect(o - g * 0.24, q / 2, g * 0.48, 10)
          x.restore()
        }
      x.fillStyle = pal.dark
      x.fillRect(-q / 2, -q / 2, q, q)
      x.strokeStyle = pal.shell
      x.lineWidth = 0.8
      x.strokeRect(-q * 0.43, -q * 0.43, q * 0.86, q * 0.86)
      for (let j = 0; j < M; j++)
        for (let i = 0; i < M; i++) {
          x.fillStyle = r() < 0.15 ? pal.accent : r() < 0.55 ? pal.shell : pal.flat[i % 3]
          x.fillRect(i * s + 1 - q * 0.3, j * s + 1 - q * 0.3, s - 2, s - 2)
        }
      disc(x, -q * 0.37, -q * 0.37, 2.4, pal.shell)
    },
  }),
  rack: ({ pal, seed }) => ({
    on: "graph",
    move: (x, b, t) => {
      const M = max(2, round(b.h / 21)),
        s = b.h / M,
        H = s - 4
      for (let j = 0; j < M; j++) {
        const y = j * s + 2,
          f = (j * 0.618 + seed * 0.37) % 1,
          e = b.w * (0.35 + 0.35 * f)
        x.strokeStyle = pal.ink
        x.lineWidth = 1
        x.fillStyle = f < 0.2 ? pal.flat[1] : pal.dark
        x.fillRect(6, y, b.w - 12, H)
        x.strokeRect(6, y, b.w - 12, H)
        x.strokeStyle = f < 0.2 ? alpha(pal.ink, 0.6) : alpha(pal.shell, 0.6)
        x.lineWidth = 1.6
        for (let u = 14; u < e; u += 5) seg(x, u, y + H * 0.28, u, y + H * 0.72)
        for (let k = 0; e + 10 + k * 8 < b.w - 12; k++)
          disc(
            x,
            e + 10 + k * 8,
            y + H / 2,
            2.1,
            sin(t * (0.8 + ((k * 7 + j * 3) % 5) * 0.33) + k * 2.4 + j * 5.1) > 0.1
              ? (k + j) % 5
                ? pal.shell
                : pal.accent
              : alpha(pal.shell, 0.22),
          )
      }
    },
  }),
  pulse: ({ pal, seed }) => ({
    move: (x, b, t) => {
      const M = max(2, round(b.h / 34)),
        s = b.h / M
      for (let j = 0; j < M; j++) {
        const y = (j + 0.76) * s,
          g = 13 + (j % 3) * 7,
          o = t * 5 * (j % 2 ? 1 : -1),
          hot = j % 3 === 1
        let last = 0
        x.beginPath()
        for (let i = -1; i * g < b.w + g * 2; i++) {
          const k = i + floor(o / g),
            z = sin(k * 12.9 + j * 78.2 + seed) * 43758.5,
            up = z - floor(z) > 0.46 ? 1 : 0,
            u = i * g - (((o % g) + g) % g)
          x.lineTo(u, y - last * s * 0.5)
          x.lineTo(u, y - up * s * 0.5)
          last = up
        }
        x.strokeStyle = hot ? pal.accent : pal.ink
        x.lineWidth = hot ? 2.6 : 1.5
        x.stroke()
        x.strokeStyle = alpha(pal.ink, 0.35)
        x.lineWidth = 0.6
        seg(x, 0, y + 4, b.w, y + 4)
      }
    },
  }),
  /* library */
  spines: ({ pal, r }) => ({
    on: "dark",
    still: (x, b) => {
      const M = max(1, round(b.h / 92)),
        H = b.h / M
      for (let j = 0; j < M; j++) {
        const y = (j + 1) * H - 6
        for (let u = 4; u < b.w; ) {
          const l = 9 + r() * 17,
            k = (H - 12) * (0.66 + r() * 0.32),
            lean = r() < 0.09 ? 0.13 : 0,
            p = floor(r() * 4)
          x.save()
          x.translate(u, y)
          x.rotate(lean)
          x.fillStyle = r() < 0.16 ? pal.accent : r() < 0.2 ? pal.shell : pal.flat[floor(r() * 5)]
          x.fillRect(0, -k, l, k)
          x.lineWidth = 1.1
          x.strokeRect(0, -k, l, k)
          if (p < 2) for (const e of [0.12, 0.16, 0.84]) seg(x, 0, -k * e, l, -k * e)
          if (p === 1) {
            x.fillStyle = pal.ink
            x.fillRect(l * 0.28, -k * 0.7, l * 0.44, k * 0.34)
          }
          if (p === 2)
            for (let v = 0.24; v < 0.8; v += 0.055)
              seg(x, l * 0.32, -k * v, l * (0.55 + r() * 0.2), -k * v)
          if (p === 3) {
            disc(x, l / 2, -k * 0.74, l * 0.24, pal.shell, 1)
            seg(x, l / 2, -k * 0.6, l / 2, -k * 0.2)
          }
          x.restore()
          u += l + 1 + lean * k * 1.05
        }
        x.fillStyle = pal.stone
        x.fillRect(0, y, b.w, 6)
        x.lineWidth = 1
        seg(x, 0, y, b.w, y)
      }
    },
  }),
  pages: ({ pal, r, rule }) => ({
    on: "graph",
    still: (x, b) => {
      const N = max(1, round(b.w / 76)),
        W = min(84, (b.w / N) * 0.76),
        H = W * 1.32,
        k = W * 0.38,
        M = max(1, ceil(b.h / (H + 12)))
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          x.save()
          x.translate(((i + 0.5) * b.w) / N, ((j + 0.5) * b.h) / M)
          x.rotate((r() - 0.5) * 0.13)
          for (const o of [5, 2.5, 0]) {
            x.fillStyle = pal.shell
            x.lineWidth = 0.9
            x.fillRect(o - W / 2, o - H / 2, W, H)
            x.strokeRect(o - W / 2, o - H / 2, W, H)
          }
          const p = r()
          let v = -H * 0.4
          if (p < 0.45) {
            x.fillStyle = p < 0.2 ? pal.accent : pal.flat[floor(r() * 4)]
            x.fillRect(-k, v, k * 2, H * 0.3)
            v += H * 0.37
          } else {
            x.fillStyle = pal.ink
            x.fillRect(-k, v, k * 1.2, H * 0.045)
            v += H * 0.12
          }
          for (; v < H * 0.42; v += 5) rule(x, -k, v, k * (r() < 0.18 ? r() : 0.97), v, 1)
          x.restore()
        }
    },
  }),
  marbled: ({ pal, n, seed }) => ({
    on: "stone",
    still: (x, b) => {
      for (let j = -2; j * 11 < b.h + 20; j++) {
        x.beginPath()
        for (let u = -4; u <= b.w + 5; u += 5)
          x.lineTo(
            u,
            j * 11 +
              15 * n(u * 0.013 + (seed % 97), j * 0.16) +
              9 * abs(sin(u * 0.075 + 0.8 * n(j * 0.3, 5.5))),
          )
        x.strokeStyle = j % 5 === 0 ? pal.accent : j % 3 === 0 ? pal.dark : pal.flat[(j + 4) % 4]
        x.lineWidth = 2 + 4.5 * abs(sin(j * 1.7))
        x.stroke()
      }
    },
  }),
  /* an invented planet: land is wherever the noise is high */
  globe: ({ pal, n, seed }) => ({
    move: (x, b, t) => {
      const R = min(b.w, b.h) * 0.4,
        o = t * 0.12,
        s = seed % 97
      x.translate(b.w / 2, b.h * 0.48)
      x.lineWidth = 2.4
      x.beginPath()
      x.arc(0, 0, R * 1.13, -PI * 0.36, PI * 0.72)
      x.stroke()
      disc(x, 0, 0, R, pal.shell)
      x.save()
      x.beginPath()
      x.arc(0, 0, R, 0, TAU)
      x.clip()
      x.rotate(0.38)
      for (let j = -7; j < 8; j++)
        for (let i = 0; i < 44; i++) {
          const la = (j / 8) * 1.45,
            lo = (i / 44) * TAU,
            z = cos(la) * cos(lo + o)
          if (z > 0.05 && n(cos(lo) * 1.5 + s, sin(lo) * 1.5, la * 1.6) > 0.03)
            disc(
              x,
              cos(la) * sin(lo + o) * R,
              -sin(la) * R,
              R * 0.062 * (0.4 + 0.6 * z),
              (i + j) % 9 ? pal.ink : pal.accent,
            )
        }
      x.lineWidth = 0.7
      for (let i = 0; i < 6; i++) {
        x.beginPath()
        x.ellipse(0, 0, R * abs(cos(((i / 6) * PI + o) % PI)), R, 0, 0, TAU)
        x.stroke()
      }
      for (let j = -3; j < 4; j++) seg(x, -R, R * sin(j * 0.36), R, R * sin(j * 0.36))
      x.restore()
      disc(x, 0, 0, R, 0, 1.6)
    },
  }),
  /* railway */
  rails: ({ pal, r }) => {
    const S = [],
      f = r() < 0.5
    return {
      on: "dark",
      still: (x, b) => {
        const gap = clamp(min(b.w, b.h) * 0.2, 26, 46),
          g = gap * 0.24,
          N = ceil(b.h / gap) + 1,
          M = 60
        for (let k = 0; k < N; k++) {
          const from = (k + 0.4) * gap,
            to = clamp(floor(k + (r() - 0.5) * 3.4), 0, N - 1) * gap + 0.4 * gap,
            p = Array.from({ length: M + 1 }, (_, i) => {
              const u = i / M
              return [(f ? u : 1 - u) * (b.w + 20) - 10, from + (to - from) * smooth(0.25, 0.8, u)]
            })
          S.push(p)
        }
        const side = (p, i, o) => {
          const [a, c] = [p[max(0, i - 1)], p[min(p.length - 1, i + 1)]],
            l = hypot(c[0] - a[0], c[1] - a[1]) || 1
          return [p[i][0] - ((c[1] - a[1]) / l) * o, p[i][1] + ((c[0] - a[0]) / l) * o]
        }
        const step = max(1, round((9 * M) / b.w))
        S.forEach((p, k) => {
          x.strokeStyle = alpha(pal.flat[k % pal.flat.length], 0.85)
          x.lineWidth = 3
          for (let i = 0; i <= M; i += step)
            seg(x, ...side(p, i, -g * 1.75), ...side(p, i, g * 1.75))
        })
        x.strokeStyle = pal.shell
        x.lineWidth = 1.9
        for (const p of S)
          for (const o of [-g, g]) {
            poly(
              x,
              p.map((_, i) => side(p, i, o)),
              false,
            )
            x.stroke()
          }
      },
      move: (x, _b, t) => {
        const p = S[1] || S[0],
          M = p.length - 1,
          u = ((t * 0.05) % 1.4) * M
        x.lineCap = "butt"
        for (let c = 0; c < 4; c++) {
          const i = floor(u - c * M * 0.085),
            j = i - ceil(M * 0.07)
          if (j < 0 || i > M) continue
          poly(x, p.slice(j, i + 1), false)
          x.strokeStyle = c ? pal.shell : pal.accent
          x.lineWidth = 12
          x.stroke()
        }
      },
    }
  },
  /* a departure board: every flap holds a figure made of straight strokes, and a few turn over */
  flaps: ({ pal, seed }) => ({
    on: "stone",
    move: (x, b, t) => {
      const N = max(2, round(b.w / 34)),
        px = b.w / N,
        M = max(1, round(b.h / (px * 1.5))),
        py = b.h / M,
        D = [119, 36, 93, 109, 46, 107, 123, 37, 127, 111]
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          const z = sin(i * 45.3 + j * 91.7 + seed + b.x * 0.37 + b.y) * 9871.3,
            f = z - floor(z),
            turn = f < 0.3 ? floor(t * 0.5 + f * 40) : 0,
            k = D[(floor(f * 1000) + turn) % 10],
            hot = f > 0.9,
            m = px * 0.07,
            u = px - 2 * m,
            v = py - 2 * m
          x.save()
          x.translate(i * px + m, j * py + m)
          x.fillStyle = hot ? pal.accent : pal.dark
          x.beginPath()
          x.roundRect(0, 0, u, v, px * 0.1)
          x.fill()
          x.fillStyle = alpha(pal.shell, 0.09)
          x.fillRect(0, 0, u, v / 2)
          x.strokeStyle = pal.shell
          x.lineWidth = px * 0.095
          x.lineCap = "round"
          const [l, q, e, o, d] = [u * 0.28, u * 0.72, v * 0.2, v * 0.5, v * 0.8]
          const strokes = [
            [l, e, q, e],
            [l, e, l, o],
            [q, e, q, o],
            [l, o, q, o],
            [l, o, l, d],
            [q, o, q, d],
            [l, d, q, d],
          ]
          strokes.forEach((s, c) => {
            if (k & (1 << c)) seg(x, ...s)
          })
          x.strokeStyle = pal.ink
          x.lineWidth = 1.4
          seg(x, 0, v / 2, u, v / 2)
          x.restore()
        }
    },
  }),
  signals: ({ pal, seed }) => ({
    on: "graph",
    move: (x, b, t) => {
      const N = max(1, round(b.w / 74)),
        s = b.w / N
      for (let i = 0; i < N; i++) {
        const u = (i + 0.36) * s,
          H = b.h * (0.9 - 0.13 * ((i * 7 + seed) % 3)),
          y0 = b.h
        x.lineWidth = 5
        seg(x, u, y0, u, y0 - H)
        x.lineWidth = 1
        for (let k = 1; k * 13 < H; k++) seg(x, u - 6, y0 - k * 13, u + 6, y0 - k * 13)
        poly(x, [
          [u - 5, y0 - H],
          [u, y0 - H - 12],
          [u + 5, y0 - H],
        ])
        x.fillStyle = pal.accent
        x.fill()
        for (let k = 0; k < 2; k++) {
          const y = y0 - H * (0.93 - k * 0.4)
          if (k && H < 90) break
          const a = -0.62 * smooth(0.2, 0.6, 0.5 + 0.5 * sin(t * 0.25 + i * 2.1 + k * 3 + seed))
          x.save()
          x.translate(u, y)
          x.rotate(a)
          const l = s * 0.5,
            e = clamp(s * 0.1, 6, 11)
          x.fillStyle = k ? pal.flat[3] : pal.accent
          x.fillRect(0, -e, l, e * 2)
          x.fillStyle = pal.shell
          x.fillRect(l * 0.68, -e, l * 0.14, e * 2)
          x.lineWidth = 1.4
          x.strokeRect(0, -e, l, e * 2)
          for (const [c, q] of [
            [pal.flat[0], -l * 0.12],
            [pal.accent, -l * 0.34],
          ])
            disc(x, q, 0, e * 0.72, c, 1.4)
          x.restore()
        }
      }
    },
  }),
  wheels: ({ pal }) => ({
    on: "stone",
    move: (x, b, t) => {
      const R = min(b.h * 0.36, b.w * 0.24),
        N = max(1, floor(b.w / (R * 2.25))),
        s = b.w / N,
        y = b.h * 0.56,
        a = t * 0.5,
        k = R * 0.42
      x.lineWidth = 3
      seg(x, 0, y + R * 1.05, b.w, y + R * 1.05)
      x.lineWidth = 1
      for (let u = 0; u < b.w; u += 9) seg(x, u, y + R * 1.05, u - 5, y + R * 1.05 + 8)
      const at = Array.from({ length: N }, (_, i) => (i + 0.5) * s)
      for (const u of at) {
        x.save()
        x.translate(u, y)
        disc(x, 0, 0, R, pal.dark)
        x.strokeStyle = pal.shell
        disc(x, 0, 0, R * 0.9, 0, 1.4)
        disc(x, 0, 0, R * 0.78, pal.flat[0], 1.6)
        x.strokeStyle = pal.dark
        x.rotate(a)
        x.lineWidth = R * 0.07
        for (let i = 0; i < 12; i++) {
          const q = (i / 12) * TAU
          seg(x, cos(q) * R * 0.2, sin(q) * R * 0.2, cos(q) * R * 0.77, sin(q) * R * 0.77)
        }
        wedgeOf(x, R * 0.52, R * 0.78, PI * 0.68, PI * 1.32, pal.dark)
        disc(x, 0, 0, R * 0.2, pal.dark)
        disc(x, 0, 0, R * 0.08, pal.shell)
        x.restore()
      }
      const ends = [at[0] - (N > 1 ? 0 : s), at[N - 1] + (N > 1 ? 0 : s)]
      x.strokeStyle = pal.ink
      x.lineCap = "round"
      x.lineWidth = R * 0.2
      seg(x, ends[0] + cos(a) * k, y + sin(a) * k, ends[1] + cos(a) * k, y + sin(a) * k)
      x.strokeStyle = pal.accent
      x.lineWidth = R * 0.12
      seg(x, ends[0] + cos(a) * k, y + sin(a) * k, ends[1] + cos(a) * k, y + sin(a) * k)
      x.strokeStyle = pal.ink
      for (const u of at) disc(x, u + cos(a) * k, y + sin(a) * k, R * 0.1, pal.shell, 1.8)
    },
  }),
  /* music */
  keys: ({ pal, r }) => ({
    on: "shell",
    still: (x, b) => {
      const up = b.h > b.w * 1.25,
        W = up ? b.h : b.w,
        H = up ? b.w : b.h,
        N = max(5, round(W / 25)),
        s = W / N,
        o = floor(r() * 7),
        hot = floor(r() * N)
      if (up) {
        x.translate(0, b.h)
        x.rotate(-PI / 2)
      }
      x.fillStyle = pal.accent
      x.fillRect(hot * s, 0, s, H)
      for (let i = 0; i <= N; i++) {
        x.lineWidth = 1.6
        seg(x, i * s, 0, i * s, H)
        for (let k = 0; k < 4; k++) {
          x.lineWidth = 0.6
          seg(x, i * s + s - 3 - k * 2.2, H * (0.7 + k * 0.05), i * s + s - 3 - k * 2.2, H)
        }
      }
      for (let i = 0; i < N; i++)
        if (![2, 6].includes((i + o) % 7)) {
          x.fillStyle = pal.dark
          x.fillRect((i + 0.68) * s, 0, s * 0.64, H * 0.61)
          x.fillStyle = alpha(pal.shell, 0.28)
          x.fillRect((i + 0.77) * s, 0, s * 0.12, H * 0.55)
        }
    },
  }),
  stave: ({ pal, r, n, seed }) => ({
    on: "graph",
    still: (x, b) => {
      const M = max(1, round(b.h / 96)),
        H = b.h / M,
        g = H * 0.085,
        q = seed % 53
      for (let j = 0; j < M; j++) {
        const y = (u, l) => (j + 0.5) * H + l * g + g * 1.5 * n(u * 0.006 + q, j * 3)
        for (let l = -2; l < 3; l++) {
          x.lineWidth = 1.2
          x.beginPath()
          for (let u = 0; u <= b.w + 6; u += 6) x.lineTo(u, y(u, l))
          x.stroke()
        }
        let last = 0
        for (let u = g * 2; u < b.w - g; u += g * (2.7 + r() * 2.2)) {
          const l = floor(r() * 9) / 2 - 2,
            v = y(u, l),
            up = l > 0 ? -1 : 1,
            open = r() < 0.16
          x.save()
          x.translate(u, v)
          x.rotate(-0.35)
          x.beginPath()
          x.ellipse(0, 0, g * 0.72, g * 0.5, 0, 0, TAU)
          x.fillStyle = r() < 0.18 ? pal.accent : pal.dark
          if (open) {
            x.lineWidth = 2
            x.stroke()
          } else x.fill()
          x.restore()
          const sx = u - up * g * 0.62
          x.lineWidth = 1.8
          seg(x, sx, v, sx, v + up * g * 3.1)
          if (last && last[2] === up && r() < 0.55) {
            x.lineWidth = g * 0.42
            seg(x, last[0], last[1], sx, v + up * g * 3.1)
            last = 0
          } else last = [sx, v + up * g * 3.1, up]
        }
      }
    },
  }),
  cones: ({ pal, seed }) => ({
    on: "dark",
    move: (x, b, t) => {
      const M = max(1, round(b.h / max(70, b.w * 0.95))),
        H = b.h / M
      for (let j = 0; j < M; j++) {
        const R = min(b.w, H) * (j % 2 ? 0.36 : 0.44),
          beat = 0.03 * sin(t * 2.2 + j * 1.7 + seed)
        x.save()
        x.translate(b.w / 2, (j + 0.5) * H)
        x.strokeStyle = pal.shell
        disc(x, 0, 0, R, pal.flat[(j + 1) % 4], 2)
        disc(x, 0, 0, R * 0.86, pal.dark, 1.4)
        for (let k = 0; k < 13; k++) {
          x.globalAlpha = 0.3 + 0.05 * k
          disc(x, 0, 0, R * (0.82 - k * 0.043 + beat * (k / 13)), 0, 1.1)
        }
        x.globalAlpha = 1
        disc(x, 0, 0, R * (0.27 + beat), pal.accent, 1.6)
        disc(x, -R * 0.07, -R * 0.08, R * 0.06, alpha(pal.shell, 0.8))
        for (let k = 0; k < 8; k++)
          disc(x, cos((k * TAU) / 8) * R * 0.93, sin((k * TAU) / 8) * R * 0.93, R * 0.028, pal.dark)
        x.restore()
      }
    },
  }),
  strings: ({ pal, seed }) => ({
    move: (x, b, t) => {
      const up = b.h > b.w,
        L = up ? b.h : b.w,
        H = up ? b.w : b.h,
        N = max(4, round(H / 19))
      if (up) {
        x.translate(b.w, 0)
        x.rotate(PI / 2)
      }
      for (let i = 1, u = 0; u < L; i++) {
        x.lineWidth = 2.6
        seg(x, u, 0, u, H)
        if (i % 3 === 0) disc(x, u + L * 0.055, H / 2, min(8, H * 0.07), pal.shell, 1.4)
        u += L * 0.17 * 0.92 ** i
      }
      for (let i = 0; i < N; i++) {
        const y = ((i + 0.5) * H) / N,
          hot = (i + seed) % 3 === 0,
          m = 2 + ((i * 5 + seed) % 4),
          a = hot ? 5.5 * cos(t * 3 + i) : 0.6
        for (const s of hot ? [1, 0.45, -0.3, -0.9] : [1]) {
          x.beginPath()
          for (let k = 0; k <= 60; k++) x.lineTo((k / 60) * L, y + s * a * sin((k / 60) * PI * m))
          x.strokeStyle = hot ? pal.accent : pal.ink
          x.globalAlpha = s === 1 ? 1 : 0.45
          x.lineWidth = 1 + (i / N) * 2.4
          x.stroke()
        }
        x.globalAlpha = 1
      }
    },
  }),
}
export const collage = (plan, kinds) => (env) => {
  const { w, h, seed, pal } = env,
    r = rng(seed),
    n = noise(seed + 1),
    B = LAYOUT[plan](r, w, h),
    tools = { pal, r, n, seed, rule: ruled(r) },
    shift = floor(r() * kinds.length)
  /* the biggest blocks carry the drawings, the rest stay flat */
  const many = plan === "columns" ? kinds.length : ceil(B.length * 0.68)
  const size = B.map((b) => [b.w * b.h * (0.8 + r() * 0.4), b])
    .sort((a, b) => b[0] - a[0])
    .map((a) => a[1])
  size.forEach((b, i) => {
    b.k = i < many ? TILES[kinds[(i + shift) % kinds.length]](tools) : {}
  })
  /* at least one block moves */
  if (!B.some((b) => b.k.move)) size[0].k = kinds.map((k) => TILES[k](tools)).find((k) => k.move)
  let c = floor(r() * 9),
    last = ""
  for (const b of B) {
    b.c = b.k.on ? pal[b.k.on] : pal.flat[c++ % pal.flat.length]
    if (b.c === last && !b.k.on) b.c = pal.flat[c++ % pal.flat.length]
    last = b.c
    b.edge = floor(r() * 4)
    b.deep = 0.35 + r() * 0.5
  }
  const inside = (x, b, f) => {
    x.save()
    x.beginPath()
    x.rect(b.x, b.y, b.w, b.h)
    x.clip()
    x.translate(b.x, b.y)
    x.strokeStyle = x.fillStyle = pal.ink
    f()
    x.restore()
  }
  const base = layer(env, w, h, 2, (x) => {
    for (const b of B) {
      x.fillStyle = b.c
      x.fillRect(b.x, b.y, b.w + 0.6, b.h + 0.6)
      if (b.k.still) inside(x, b, () => b.k.still(x, b))
    }
  })
  /* every block is stippled towards one of its sides */
  const dust = film(env, (S, W, H, s) => {
    for (const b of B) {
      const x1 = min(W, ceil((b.x + b.w) / s)),
        y1 = min(H, ceil((b.y + b.h) / s))
      for (let y = max(0, floor(b.y / s)); y < y1; y++)
        for (let x = max(0, floor(b.x / s)); x < x1; x++) {
          const u = (x * s - b.x) / b.w,
            v = (y * s - b.y) / b.h,
            e = [u, v, 1 - u, 1 - v][b.edge]
          S[y * W + x] = b.deep * smooth(0.25, 1.05, e)
        }
    }
  })
  return (ctx, t) => {
    ctx.drawImage(base, 0, 0, w, h)
    for (const b of B) if (b.k.move) inside(ctx, b, () => b.k.move(ctx, b, t))
    dust(ctx)
  }
}
