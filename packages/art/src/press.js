/* The press the "plate" family is printed on: hard-edged panels of different paper, one drawing in ink over all of them,
   and a last pass that prints it, so lines swell, break and bleed as an engraving does.

   A pixel is always a weighted mix of the palette's roles, and the weights never depend on the colours. So a finished
   plate can be stored as weights and coloured later without a canvas (scripts/build-post-art.ts). Keep it that way:
   no blend mode but source-over, no gradient and no choice that reads a colour. */
import {
  abs,
  ceil,
  clamp,
  cos,
  fbm,
  floor,
  hypot,
  max,
  min,
  noise,
  rgb,
  rng,
  sin,
  smooth,
  sqrt,
  TAU,
} from "./core.js"

/* paper: the card's own light ground. pale, tint, second, deep: the panels. ink prints on light panels, chalk on deep. */
export const ROLES = ["paper", "pale", "tint", "second", "deep", "ink", "chalk", "spot"]
const AT = Object.fromEntries(ROLES.map((name, i) => [name, i]))
/* weights a painted texture may also use, after the roles */
export const DARK = ROLES.length
export const LIGHT = ROLES.length + 1

/* ---------- outlines, in pixels ---------- */
export const arc = (u, v, r, a = 0, b = TAU, squash = 1) => {
  const n = max(6, ceil((abs(b - a) * r) / 5))
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = a + ((b - a) * i) / n
    return [u + cos(t) * r, v + sin(t) * r * squash]
  })
}
export const box = (x, y, w, h) => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
]
export const polar = (u, v, r, a) => [u + cos(a) * r, v + sin(a) * r]
/* a smooth line through every point */
export const through = (p, close = false) => {
  const at = (i) => (close ? p[(i + p.length) % p.length] : p[min(p.length - 1, max(0, i))]),
    out = []
  for (let i = 0; i < p.length - (close ? 0 : 1); i++) {
    const q = [at(i - 1), at(i), at(i + 1), at(i + 2)],
      steps = max(2, ceil(hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]) / 5))
    for (let j = 0; j < steps; j++) {
      const t = j / steps
      out.push(
        [0, 1].map(
          (d) =>
            0.5 *
            (2 * q[1][d] +
              (q[2][d] - q[0][d]) * t +
              (2 * q[0][d] - 5 * q[1][d] + 4 * q[2][d] - q[3][d]) * t * t +
              (3 * q[1][d] - q[0][d] - 3 * q[2][d] + q[3][d]) * t * t * t),
        ),
      )
    }
  }
  out.push(at(close ? 0 : p.length - 1))
  return out
}
const path = (x, p, close = true) => {
  x.beginPath()
  p.forEach((q, i) => {
    if (i) x.lineTo(q[0], q[1])
    else x.moveTo(q[0], q[1])
  })
  if (close) x.closePath()
}
/* points no further apart than `step` */
const dense = (p, step) => {
  const out = []
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b] = p[i],
      [c, d] = p[i + 1],
      n = max(1, ceil(hypot(c - a, d - b) / step))
    for (let j = 0; j < n; j++) out.push([a + ((c - a) * j) / n, b + ((d - b) * j) / n])
  }
  out.push(p[p.length - 1])
  return out
}
/* the side of a line at each point */
const normals = (q) =>
  q.map((_, i) => {
    const [a, b] = q[max(0, i - 1)],
      [c, d] = q[min(q.length - 1, i + 1)],
      len = hypot(c - a, d - b) || 1
    return [-(d - b) / len, (c - a) / len]
  })
export const beside = (p, off) => {
  const n = normals(p)
  return p.map(([u, v], i) => {
    const o = typeof off === "function" ? off(i / (p.length - 1)) : off
    return [u + n[i][0] * o, v + n[i][1] * o]
  })
}

/* a noise picture at one value per `cell` pixels, read smoothly: cheap enough for every pixel */
const cloth = (seed, W, H, cell) => {
  const r = rng(seed),
    w = ceil(W / cell) + 2,
    h = ceil(H / cell) + 2,
    g = Float32Array.from({ length: w * h }, () => r() * 2 - 1)
  return (x, y) => {
    const u = x / cell,
      v = y / cell,
      a = u - floor(u),
      b = v - floor(v),
      /* it repeats past its edges, so a stretched or shifted reading still finds noise */
      i = ((floor(u) % w) + w) % w,
      o = (((floor(v) % h) + h) % h) * w,
      j = (i + 1) % w,
      q = (o + w) % (w * h)
    return (g[o + i] * (1 - a) + g[o + j] * a) * (1 - b) + (g[q + i] * (1 - a) + g[q + j] * a) * b
  }
}

/* compose(k) draws with the tools in k; all lengths are pixels, and k.S (about the size of the plate) scales them */
export const plate = (compose) => (env) => {
  let done, grain
  return (ctx) => {
    if (grain !== env.grain) done = print(env, compose)
    grain = env.grain
    ctx.drawImage(done, 0, 0, env.w, env.h)
  }
}

function print(env, compose) {
  const W = ceil(env.w * env.scale),
    H = ceil(env.h * env.scale),
    S = sqrt(W * H),
    r = rng(env.seed * 31 + 7),
    n = noise(env.seed + 5),
    colours = [...ROLES.map((name) => rgb(env.pal[name])), [0, 0, 0], [255, 255, 255]],
    css = (role) => env.pal[role],
    layer = () => env.canvas(W, H).getContext("2d"),
    /* flat colour, the ruling of the paper, ink, and the accent: printed together at the end */
    U = layer(),
    F = layer(),
    M = layer(),
    P = layer()
  for (const x of [F, M, P]) x.fillStyle = "#000"
  let panels = [{ from: 0, to: W, ground: "pale", ink: "ink" }],
    id = 0

  const stroke = (x, p, width, { wander = 1, taper = 0.4, swell = 1 } = {}) => {
    const key = ++id * 3.71,
      q = dense(p, max(2.4, S * 0.008)),
      side = normals(q),
      L = [],
      R = []
    q.forEach(([u, v], i) => {
      const t = (i * 5) / S,
        end = taper + (1 - taper) * min(1, min(i, q.length - 1 - i) / 4),
        off = n(t * 5, key) * S * 0.0016 * wander,
        half =
          width *
          0.5 *
          end *
          max(0.4, 1 + (n(t * 9, key + 20) * 0.5 + n(t * 50, key) * 0.3) * swell),
        [nx, ny] = side[i]
      L.push([u + nx * (off + half), v + ny * (off + half)])
      R.push([u + nx * (off - half), v + ny * (off - half)])
    })
    path(x, [...L, ...R.reverse()])
    x.fill()
  }
  const within = (x, outline, f) => {
    x.save()
    path(x, outline)
    x.clip()
    f()
    x.restore()
  }
  /* an image made one pixel at a time over a box, laid on a sheet */
  const pixels = (x, [x0, y0, x1, y1], f) => {
    x0 = max(0, floor(x0))
    y0 = max(0, floor(y0))
    const w = min(W, ceil(x1)) - x0,
      h = min(H, ceil(y1)) - y0
    if (w < 1 || h < 1) return
    const c = env.canvas(w, h),
      y = c.getContext("2d"),
      d = y.createImageData(w, h)
    for (let j = 0, i = 0; j < h; j++)
      for (let k = 0; k < w; k++, i += 4) f(k + x0, j + y0, d.data, i)
    y.putImageData(d, 0, 0)
    x.drawImage(c, x0, y0)
  }
  const hair = S * 0.0021,
    pen = (o) => (o?.spot ? P : o?.faint ? F : M)
  const k = {
    W,
    H,
    S,
    wide: W > H * 1.15,
    r,
    n,
    seed: env.seed,
    facts: env.facts ?? {},
    hair,
    /* hard-edged panels, left to right. `to` is a share of the width; `on` is what is ruled on the paper */
    panels(list) {
      let from = 0
      panels = list.map((p) => {
        const to = p.to === undefined || p.to >= 1 ? W : Math.round(p.to * W),
          at = { ink: p.ground === "deep" ? "chalk" : "ink", ...p, from, to }
        from = to
        U.fillStyle = css(p.ground)
        U.fillRect(at.from, 0, at.to - at.from, H)
        rule(at)
        return at
      })
      return panels
    },
    /* one stroke of the pen: `spot` in the accent, `faint` as light as the ruling of the paper */
    line: (p, width = hair, o) => stroke(pen(o), p, width, o),
    ring: (u, v, radius, width = hair, o) => {
      const a = r() * TAU
      stroke(pen(o), arc(u, v, radius, a, a + TAU + 0.05), width, { taper: 1, ...o })
    },
    dashes(p, width, on, off, o) {
      const q = dense(p, 2)
      let run = 0,
        part = []
      for (let i = 1; i < q.length; i++) {
        run += hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])
        const at = run % (on + off)
        if (at < on) part.push(q[i])
        if ((at >= on || i === q.length - 1) && part.length) {
          if (part.length > 1) stroke(pen(o), part, width, { taper: 0.8, ...o })
          part = []
        }
      }
    },
    fill(p, o) {
      path(pen(o), p)
      pen(o).fill()
    },
    dot(u, v, radius, o) {
      path(pen(o), arc(u, v, radius * (0.9 + r() * 0.2)))
      pen(o).fill()
    },
    /* takes the ink off: what is drawn next stands in front */
    clear(p) {
      for (const x of [M, F, P]) {
        x.globalCompositeOperation = "destination-out"
        path(x, p)
        x.fill()
        x.globalCompositeOperation = "source-over"
      }
    },
    /* straight hatching inside an outline */
    hatch(p, angle, gap, width = hair * 0.8, o) {
      const us = p.map((q) => q[0]),
        vs = p.map((q) => q[1]),
        u = (min(...us) + max(...us)) / 2,
        v = (min(...vs) + max(...vs)) / 2,
        far = hypot(max(...us) - min(...us), max(...vs) - min(...vs)) / 2 + gap,
        c = cos(angle),
        s = sin(angle)
      within(pen(o), p, () => {
        for (let t = -far; t < far; t += gap) {
          const at = t + (r() - 0.5) * gap * 0.35
          stroke(
            pen(o),
            [
              [u - s * at - c * far, v + c * at - s * far],
              [u - s * at + c * far, v + c * at + s * far],
            ],
            width,
            { taper: 1, ...o },
          )
        }
      })
    },
    /* f(x, y) is how much ink a pixel takes, 0 to 1 */
    engrave: (area, f, o) =>
      pixels(pen(o), area, (x, y, d, i) => {
        d[i + 3] = clamp(f(x, y)) * 255
      }),
    /* flat colour under the ink */
    wash(p, role, alpha = 1, only) {
      const put = () => {
        U.globalAlpha = alpha
        U.fillStyle = css(role)
        path(U, p)
        U.fill()
        U.globalAlpha = 1
      }
      if (only) within(U, box(only.from, 0, only.to - only.from, H), put)
      else put()
    },
    /* f(x, y, w) sets a weight per role (ROLES, then DARK and LIGHT); they are scaled to add up to one */
    paint(area, f) {
      const w = new Float32Array(colours.length)
      pixels(U, area, (x, y, d, i) => {
        w.fill(0)
        f(x, y, w)
        let sum = 0
        for (const v of w) sum += v
        for (let c = 0; c < 3; c++) {
          let v = 0
          for (let q = 0; q < w.length; q++) v += w[q] * colours[q][c]
          d[i + c] = v / sum
        }
        d[i + 3] = 255
      })
    },
    /* small lettering. `angle` turns it; it stands on (u, v), centred */
    letter(s, u, v, size, { angle = 0, spot, align = "center" } = {}) {
      const x = pen({ spot })
      x.save()
      x.translate(u, v)
      x.rotate(angle)
      x.font = `italic ${size}px ${env.font}`
      x.textAlign = align
      x.textBaseline = "alphabetic"
      x.fillText(s, 0, 0)
      x.restore()
    },
    /* a line or two of handwriting nobody can read */
    note(u, v, length, { angle = 0, size = S * 0.012, lines = 1 } = {}) {
      const c = cos(angle),
        s = sin(angle)
      for (let row = 0; row < lines; row++) {
        const most = length * (row === lines - 1 && lines > 1 ? 0.55 : 0.9 + r() * 0.1)
        let at = 0
        while (at < most) {
          const word = min(most - at, size * (1.2 + r() * 3.4)),
            p = []
          for (let t = 0; t <= word; t += size * 0.24) {
            const tall = r() < 0.16 ? 1.25 : 0.42,
              a = at + t + r() * size * 0.12,
              b = row * size * 1.75 + (p.length % 2 ? -tall * size * (0.6 + r() * 0.5) : 0)
            p.push([u + a * c - b * s, v + a * s + b * c])
          }
          if (p.length > 2) stroke(M, through(p), hair * 0.72, { wander: 0, taper: 0.7 })
          at += word + size * 0.6
        }
      }
    },
    /* a measured length: a line with a cross-stroke at both ends and a note beside it */
    measure([u0, v0], [u1, v1], { ticks = [], note = 0.5 } = {}) {
      const len = hypot(u1 - u0, v1 - v0),
        c = (u1 - u0) / len,
        s = (v1 - v0) / len,
        t = S * 0.012
      k.dashes(
        [
          [u0, v0],
          [u1, v1],
        ],
        hair * 0.75,
        S * 0.013,
        S * 0.007,
        { wander: 0.3 },
      )
      for (const at of [0, ...ticks, 1]) {
        const [a, b] = [u0 + (u1 - u0) * at, v0 + (v1 - v0) * at]
        k.line(
          [
            [a - s * t + c * t * 0.4, b + c * t + s * t * 0.4],
            [a + s * t - c * t * 0.4, b - c * t - s * t * 0.4],
          ],
          hair,
        )
      }
      if (note)
        k.note(
          u0 + (u1 - u0) * (0.5 - note / 2) + s * t * 2.2,
          v0 + (v1 - v0) * (0.5 - note / 2) - c * t * 2.2 * (abs(s) > 0.5 ? 1 : 0.6),
          len * note,
          { angle: Math.atan2(s, c) },
        )
    },
    /* a ball: rings of latitude that swell toward the shade */
    ball(u, v, radius, { light = -2.3, gap = S * 0.0085, tilt = 0.5, dark = 1 } = {}) {
      const o = arc(u, v, radius),
        [lx, ly] = [cos(light) * 0.62, sin(light) * 0.62]
      k.clear(o)
      k.engrave([u - radius, v - radius, u + radius, v + radius], (x, y) => {
        const a = (x - u) / radius,
          b = (y - v) / radius,
          d = a * a + b * b
        if (d >= 1) return 0
        const z = sqrt(1 - d),
          lat = (b * cos(tilt) + a * sin(tilt)) * 0.86 + z * 0.5,
          shade = clamp(0.62 - (a * lx + b * ly + z * 0.6) * 0.86) * dark
        return lines((lat * radius) / gap, 0.06 + shade * 1.05, gap)
      })
      k.ring(u, v, radius, hair * 1.15, { wander: 0.4 })
    },
    /* a twisted cord along a path: an outline, and strands across it */
    cord(p, width, { gap = width * 0.42, lean = 0.75, shade = 0.5 } = {}) {
      const q = dense(p, 3),
        side = normals(q),
        h = width / 2,
        edge = (d) => q.map(([u, v], i) => [u + side[i][0] * d, v + side[i][1] * d])
      k.clear([...edge(h + hair * 1.6), ...edge(-h - hair * 1.6).reverse()])
      let run = 0,
        next = gap * r()
      for (let i = 1; i < q.length; i++) {
        run += hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])
        if (run < next) continue
        next += gap
        const [nx, ny] = side[i],
          [tx, ty] = [ny, -nx],
          at = (d, along) => [
            q[i][0] + nx * d * h + tx * along * width * lean,
            q[i][1] + ny * d * h + ty * along * width * lean,
          ],
          strand = [at(-1, -0.5), at(-0.55, -0.42), at(0, 0), at(0.55, 0.42), at(1, 0.5)]
        k.line(through(strand), hair * 1.05, { wander: 0, taper: 0.7 })
        /* the side away from the light */
        if (shade)
          for (const more of [0.16, 0.3])
            k.line(
              [at(0.3, 0.24 + more), at(0.62, 0.45 + more * 0.8), at(0.98, 0.5 + more)],
              hair * 0.8,
              {
                wander: 0,
                taper: 0.3,
              },
            )
      }
      k.line(edge(h), hair * 1.5, { wander: 0.25, taper: 1 })
      k.line(edge(-h), hair * 1.05, { wander: 0.25, taper: 1 })
    },
    cloth: (cell, salt = 0) => cloth(env.seed * 13 + salt, W, H, cell),
    fbm: (x, y, o) => fbm(n, x, y, o),
  }

  /* what was printed on the paper before anyone drew on it */
  function rule({ from, to, on }) {
    const cell = S * 0.052,
      upright = (u, w) =>
        stroke(
          F,
          [
            [u, -4],
            [u, H + 4],
          ],
          w,
          { taper: 1, wander: 0.35, swell: 0.5 },
        ),
      level = (v, w) =>
        stroke(
          F,
          [
            [from, v],
            [to, v],
          ],
          w,
          { taper: 1, wander: 0.35, swell: 0.5 },
        )
    F.save()
    path(F, box(from, 0, to - from, H))
    F.clip()
    if (on === "dots")
      for (let u = from + cell * 0.6; u < to; u += cell)
        for (let v = cell * 0.4; v < H; v += cell) {
          path(F, arc(u + r(), v + r(), hair * 0.85))
          F.fill()
        }
    if (on === "graph") {
      const fine = cell * 0.62
      let i = 0
      for (let u = from + fine * 0.5; u < to; u += fine) upright(u, hair * (++i % 5 ? 0.62 : 1.25))
      i = 2
      for (let v = fine * 0.4; v < H; v += fine) level(v, hair * (++i % 5 ? 0.62 : 1.25))
    }
    if (on === "ruled") for (let v = cell * 0.7; v < H; v += cell * 0.8) level(v, hair * 0.62)
    F.restore()
  }

  compose(k)

  /* ---------- the print ---------- */
  const out = env.canvas(W, H),
    O = out.getContext("2d"),
    read = (x) => x.getImageData(0, 0, W, H).data,
    base = U.getImageData(0, 0, W, H),
    D = base.data,
    [f, m, p] = [read(F), read(M), read(P)],
    G = env.grain,
    fine = cloth(env.seed + 41, W, H, 1.35),
    tooth = cloth(env.seed + 42, W, H, 4.2),
    blot = cloth(env.seed + 43, W, H, S * 0.09),
    pulp = cloth(env.seed + 44, W, H, S * 0.022),
    speck = rng(env.seed + 45)
  let at = 0
  for (let y = 0, i = 0; y < H; y++)
    for (let x = 0; x < W; x++, i += 4) {
      if (x === 0) at = 0
      while (x >= panels[at].to) at++
      const q = panels[at],
        ink = colours[AT[q.ink]],
        dark = q.ink === "chalk",
        a0 = fine(x, y),
        a1 = tooth(x, y),
        a2 = blot(x, y),
        /* paper: a fine tooth, soft clouds and now and then a fibre or a fleck */
        g = (a0 * 0.036 + pulp(x, y) * 0.018 + a2 * 0.03) * G * (dark ? 1.5 : 1),
        s = speck(),
        fleck = s < 0.0006 ? (dark ? 0.42 : 0.3) * (s / 0.0006) : 0,
        /* ink: a pixel prints when it beats an uneven threshold, so hairlines break and blacks keep pinholes */
        worn = 0.41 + (a0 * 0.26 + a1 * 0.14 + a2 * 0.12) * G,
        printed = (v) => (v ? smooth(worn - 0.24, worn + 0.24, v / 255) : 0),
        one = printed(m[i + 3]) * (0.9 + a2 * 0.06 + a1 * 0.04),
        two = printed(p[i + 3]) * 0.94,
        rule = (f[i + 3] / 255) * (0.42 + a1 * 0.12)
      for (let c = 0; c < 3; c++) {
        let v = D[i + c]
        v += ((g < 0 ? 0 : 255) - v) * abs(g)
        v += (ink[c] - v) * max(rule, fleck)
        v += (ink[c] - v) * one
        v += (colours[7][c] - v) * two
        D[i + c] = v
      }
      D[i + 3] = 255
    }
  O.putImageData(base, 0, 0)
  return out
}

/* how much ink a pixel takes from ruled lines: `phase` counts lines, `tone` 0 to 1 is how wide they are, `gap` in pixels */
export const lines = (phase, tone, gap) => {
  const d = abs(phase - floor(phase) - 0.5) * 2
  return clamp((tone - d) * gap * 0.5 + 0.5) * min(1, tone * gap)
}
/* distance to the nearest and second nearest of scattered points, and which one is nearest; `cell` in pixels */
export const scatter = (seed, cell, loose = 0.86) => {
  const at = (i, j, s) => {
    let h = Math.imul(i * 374761393 + j * 668265263 + s * 1442695040 + seed * 69069, 1274126177)
    h = Math.imul(h ^ (h >>> 13), 1103515245)
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296
  }
  return (x, y) => {
    const u = x / cell,
      v = y / cell,
      i = floor(u),
      j = floor(v)
    let a = 9,
      b = 9,
      which = 0,
      pu = 0,
      pv = 0
    for (let dj = -1; dj <= 1; dj++)
      for (let di = -1; di <= 1; di++) {
        const cu = i + di + 0.5 + (at(i + di, j + dj, 1) - 0.5) * loose,
          cv = j + dj + 0.5 + (at(i + di, j + dj, 2) - 0.5) * loose,
          d = hypot(cu - u, cv - v)
        if (d < a) {
          b = a
          a = d
          which = at(i + di, j + dj, 3)
          pu = cu
          pv = cv
        } else if (d < b) b = d
      }
    return [a, b, which, pu * cell, pv * cell]
  }
}
/* one bare panel, for the type of a card: the same paper and print as the plate beside it */
export const sheetOf = (ground) => plate((k) => k.panels([{ to: 1, ground }]))
