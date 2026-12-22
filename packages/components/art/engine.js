/**
 * Seeded canvas art in four families: cells, dials, grain and collages. All of
 * it is maths (Voronoi cells, Perlin noise, spirals, engraving lines), so the
 * same seed, size and options always give the same picture.
 *
 * `create(options)` returns `{ frame(ctx, t) }`; live.ts runs it on a page.
 * No dependencies. The options are typed in engine.d.ts.
 */
const {
    PI,
    sin,
    cos,
    tan,
    atan2,
    min,
    max,
    abs,
    floor,
    ceil,
    round,
    hypot,
    sqrt,
  } = Math,
  TAU = PI * 2;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)),
  smooth = (a, b, v) => {
    v = clamp((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  };

/* ---------- seeded random, noise, colour ---------- */
const rng = (a) => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/* gradient noise in 3D, about -1 to 1; leave z out for 2D */
export function noise(seed) {
  const r = rng(seed * 7919 + 17),
    p = new Uint8Array(512),
    g = [];
  for (let i = 0; i < 256; i++) {
    p[i] = i;
    const z = r() * 2 - 1,
      a = r() * TAU,
      s = sqrt(1 - z * z);
    g.push(cos(a) * s, sin(a) * s, z);
  }
  for (let i = 255; i > 0; i--) {
    const j = floor(r() * (i + 1)),
      t = p[i];
    p[i] = p[j];
    p[j] = t;
  }
  for (let i = 0; i < 256; i++) p[i + 256] = p[i];
  const f = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  return (x, y, z = 0.37) => {
    const X = floor(x),
      Y = floor(y),
      Z = floor(z);
    x -= X;
    y -= Y;
    z -= Z;
    const u = f(x),
      v = f(y),
      w = f(z);
    let s = 0;
    for (let c = 0; c < 8; c++) {
      const i = c & 1,
        j = (c >> 1) & 1,
        k = c >> 2,
        h = p[p[p[(X + i) & 255] + ((Y + j) & 255)] + ((Z + k) & 255)] * 3;
      s +=
        (i ? u : 1 - u) *
        (j ? v : 1 - v) *
        (k ? w : 1 - w) *
        (g[h] * (x - i) + g[h + 1] * (y - j) + g[h + 2] * (z - k));
    }
    return s * 1.7;
  };
}
const fbm = (n, x, y, o = 3) => {
  let s = 0,
    a = 0.6;
  for (let i = 0; i < o; i++) {
    s += a * n(x, y);
    x = x * 2.03 + 11;
    y *= 2.03;
    a *= 0.5;
  }
  return s;
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => {
  const x = rgb(a),
    y = rgb(b);
  return (
    "#" +
    x
      .map((v, i) =>
        round(v + (y[i] - v) * clamp(t))
          .toString(16)
          .padStart(2, "0")
      )
      .join("")
  );
};
const ramp = (cs, t) => {
  t = clamp(t, 0, 0.9999) * (cs.length - 1);
  return mix(cs[floor(t)], cs[floor(t) + 1], t % 1);
};
const alpha = (h, a) => `rgba(${rgb(h)},${a})`;

/* ---------- shared drawing helpers ---------- */
const layer = (env, w, h, k, f) => {
  const c = env.canvas(max(1, ceil(w * k)), max(1, ceil(h * k))),
    x = c.getContext("2d");
  x.scale(k, k);
  f(x, c);
  return c;
};
const disc = (x, u, v, r, fill, line) => {
  x.beginPath();
  x.arc(u, v, max(0, r), 0, TAU);
  if (fill) {
    x.fillStyle = fill;
    x.fill();
  }
  if (line) {
    x.lineWidth = line;
    x.stroke();
  }
};
const poly = (x, p, close = true) => {
  x.beginPath();
  for (const [i, q] of p.entries()) {
    if (i) x.lineTo(q[0], q[1]);
    else x.moveTo(q[0], q[1]);
  }
  if (close) x.closePath();
};
const seg = (x, a, b, c, d) => {
  x.beginPath();
  x.moveTo(a, b);
  x.lineTo(c, d);
  x.stroke();
};
/* a smooth curve through the middle of each pair of points */
const soft = (x, p, close) => {
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    L = p.length;
  x.beginPath();
  if (close) {
    x.moveTo(...m(p[L - 1], p[0]));
    for (const [i, q] of p.entries()) {
      x.quadraticCurveTo(q[0], q[1], ...m(q, p[(i + 1) % L]));
    }
    x.closePath();
  } else {
    x.moveTo(...p[0]);
    for (let i = 1; i < L - 1; i++)
      x.quadraticCurveTo(...p[i], ...m(p[i], p[i + 1]));
    x.lineTo(...p[L - 1]);
  }
};

/* Film grain. Fine and clumped specks over everything, plus a stipple that shades: shade(S, W, H) fills S with 0..1, more = darker.
   Built once at one speck per CSS pixel and redrawn unsmoothed, so it stays crisp on dense screens. */
function film(env, shade, k = 1) {
  let built = -1,
    c;
  return (ctx) => {
    const G = env.grain;
    if (G <= 0) return;
    if (built !== G) {
      built = G;
      const s = max(1, sqrt((env.w * env.h) / 1.1e6)),
        W = ceil(env.w / s),
        H = ceil(env.h / s),
        r = rng(env.seed + 99),
        S = new Float32Array(W * H);
      shade?.(S, W, H, s);
      c ||= env.canvas(W, H);
      const x = c.getContext("2d"),
        d = x.createImageData(W, H),
        D = d.data,
        B = new Float32Array((W >> 1) + 2),
        [R, Q, U] = rgb(env.pal.speck || "#140d08");
      for (let j = 0, i = 0; j < H; j++) {
        if (!(j & 1)) for (let u = 0; u < B.length; u++) B[u] = r() - 0.5;
        for (let u = 0; u < W; u++, i++) {
          const v = (r() - 0.5) * 1.25 + (r() - 0.5) * 0.55 + B[u >> 1] * 0.75,
            o = i * 4,
            dark = v < 0;
          let a = abs(v) * G * 0.62 * k;
          if (S[i] > 0 && r() < S[i] * (0.35 + G * 0.5)) {
            a = 0.32 + G * 0.42;
            D[o] = R;
            D[o + 1] = Q;
            D[o + 2] = U;
          } else if (dark) {
            D[o] = R;
            D[o + 1] = Q;
            D[o + 2] = U;
          } else {
            D[o] = 255;
            D[o + 1] = 250;
            D[o + 2] = 238;
            if (v > 0.93) a = 0.25 + G * 0.5;
          }
          D[o + 3] = min(1, a) * 255;
        }
      }
      x.putImageData(d, 0, 0);
      c.s = s;
    }
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(c, 0, 0, c.width * c.s, c.height * c.s);
    ctx.restore();
  };
}
const vignette =
  (k, u = 0.5, v = 0.5) =>
  (S, W, H) => {
    const q = max(W, H) * 0.72;
    for (let j = 0, i = 0; j < H; j++)
      for (let x = 0; x < W; x++, i++)
        S[i] = k * smooth(0.35, 1.15, hypot(x - W * u, j - H * v) / q);
  };

/* ====================  CELLS  ==================== */
/* Voronoi cells by clipping against near neighbours, which stay the same while the points drift */
function mesh(P, reach) {
  const g = new Map(),
    key = (x, y) => floor(x / reach) * 4096 + floor(y / reach);
  P.forEach((p, i) => {
    const k = key(p[0], p[1]);
    g.has(k) ? g.get(k).push(i) : g.set(k, [i]);
  });
  const near = P.map((p, i) => {
    const l = [];
    for (let a = -1; a < 2; a++)
      for (let b = -1; b < 2; b++)
        for (const j of g.get(key(p[0] + a * reach, p[1] + b * reach)) || [])
          if (j !== i) l.push([hypot(P[j][0] - p[0], P[j][1] - p[1]), j]);
    return l.sort((a, b) => a[0] - b[0]).slice(0, 26);
  });
  return (Q, i) => {
    const [cx, cy] = Q[i];
    let c = [
      [cx - reach, cy - reach],
      [cx + reach, cy - reach],
      [cx + reach, cy + reach],
      [cx - reach, cy + reach],
    ];
    let seen = 0;
    for (const [d, j] of near[i]) {
      if (++seen % 4 === 0) {
        let m = 0;
        for (const q of c) m = max(m, hypot(q[0] - cx, q[1] - cy));
        if (d > 2 * m + 24) break;
      }
      const dx = Q[j][0] - cx,
        dy = Q[j][1] - cy,
        m = (dx * dx + dy * dy) / 2,
        out = [];
      let a = c[c.length - 1],
        da = (a[0] - cx) * dx + (a[1] - cy) * dy - m;
      for (const b of c) {
        const db = (b[0] - cx) * dx + (b[1] - cy) * dy - m;
        if (da * db < 0) {
          const t = da / (da - db);
          out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        }
        if (db <= 0) out.push(b);
        a = b;
        da = db;
      }
      if (out.length > 2) c = out;
    }
    return c;
  };
}
const scatter = (r, w, h, m, gap, tries) => {
  const P = [],
    G = 8,
    g = new Map();
  let big = 0;
  for (let i = 0; i < tries; i++) {
    const x = -m + r() * (w + 2 * m),
      y = -m + r() * (h + 2 * m),
      d = gap(x, y);
    big = max(big, d);
    const k = ceil(big / G / 4),
      X = floor(x / G / 4),
      Y = floor(y / G / 4);
    let ok = true;
    for (let a = -k; a <= k && ok; a++)
      for (let b = -k; b <= k && ok; b++)
        for (const p of g.get((X + a) * 4096 + Y + b) || [])
          if (hypot(p[0] - x, p[1] - y) < d) {
            ok = false;
            break;
          }
    if (ok) {
      P.push([x, y]);
      const q = X * 4096 + Y;
      g.has(q) ? g.get(q).push([x, y]) : g.set(q, [[x, y]]);
    }
  }
  return P;
};
const relax = (P, reach, n, k) => {
  for (; n--; ) {
    const cell = mesh(P, reach),
      M = P.map((_, i) => {
        const c = cell(P, i);
        return [
          c.reduce((s, q) => s + q[0], 0) / c.length,
          c.reduce((s, q) => s + q[1], 0) / c.length,
        ];
      });
    P.forEach((p, i) => {
      p[0] += (M[i][0] - p[0]) * k;
      p[1] += (M[i][1] - p[1]) * k;
    });
  }
  return P;
};
/* pull a cell in from its neighbours and round its corners */
const shrink = (c, cx, cy, gap) =>
  c.map(([x, y]) => {
    const d = hypot(x - cx, y - cy) || 1,
      k = max(0.2, 1 - gap / d);
    return [cx + (x - cx) * k, cy + (y - cy) * k];
  });
const rounded = (x, q, r) => {
  q = q.filter((a, j) => {
    const b = q[(j + 1) % q.length];
    return hypot(a[0] - b[0], a[1] - b[1]) > 2.5;
  });
  const L = q.length;
  if (L < 3) return false;
  const a = q[L - 1],
    b = q[0];
  x.beginPath();
  x.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  for (let j = 0; j < L; j++) {
    const o = q[j],
      e = q[(j + 1) % L];
    x.arcTo(
      o[0],
      o[1],
      (o[0] + e[0]) / 2,
      (o[1] + e[1]) / 2,
      min(r, hypot(o[0] - e[0], o[1] - e[1]) * 0.45)
    );
  }
  x.closePath();
  return true;
};
/* ragged dye: thresholded noise, darker where two stains overlap */
const dye = (env, n, k = 1) =>
  layer(env, env.w / 1.6, env.h / 1.6, 1, (x, c) => {
    const W = c.width,
      H = c.height,
      d = x.createImageData(W, H),
      [R, G, B] = rgb(env.pal.stain);
    for (let j = 0, o = 0; j < H; j++)
      for (let i = 0; i < W; i++, o += 4) {
        const u = i * 1.6,
          v = j * 1.6,
          e = n(u * 0.05, v * 0.05) * 0.06 + n(u * 0.14, v * 0.14) * 0.05,
          a = fbm(n, u * 0.0042 + 40, v * 0.0056, 2) + e,
          b = fbm(n, u * 0.005 - 70, v * 0.006, 2) + e;
        d.data[o] = R;
        d.data[o + 1] = G;
        d.data[o + 2] = B;
        d.data[o + 3] = ((a > 0.05 ? 96 : 0) + (b > 0.1 ? 78 : 0)) * k;
      }
    x.putImageData(d, 0, 0);
  });
const shadeNoise = (n, f, k) => (S, W, H, s) => {
  for (let j = 0, i = 0; j < H; j++)
    for (let x = 0; x < W; x++, i++) {
      if (i % 3 && x) {
        S[i] = S[i - 1];
        continue;
      }
      S[i] = k * smooth(-0.1, 0.6, n(x * s * f, j * s * f * 1.3, 5.5));
    }
};

function tissue(env) {
  const { w, h, seed, pal } = env,
    r = rng(seed),
    n = noise(seed + 1),
    size = clamp(24 + w * 0.024, 26, 50);
  const P = relax(
      scatter(
        r,
        w,
        h,
        60,
        (x, y) =>
          size * (0.5 + 0.8 * smooth(-0.6, 0.6, n(x * 0.006, y * 0.006))),
        (((w + 120) * (h + 120)) / (size * size)) * 2.6
      ),
      size * 2.6,
      2,
      0.42
    ),
    cell = mesh(P, size * 2.8),
    Q = P.map((p) => [...p]);
  const S = P.map((p) => {
    const t =
      fbm(n, p[0] * 0.005 + 9, p[1] * 0.007, 2) * 0.95 +
      0.54 +
      (r() - 0.5) * 0.24;
    return {
      fill: ramp(pal.tissue, t),
      lit: ramp(pal.tissue, t + 0.3),
      core: ramp(pal.tissue, t - 0.42),
      nuc: r() < 0.42 ? [r() - 0.5, r() - 0.5, r() * PI] : 0,
      spot: r() < 0.085,
      a: r() * 99,
    };
  });
  const stain = dye(env, n),
    dust = film(env, shadeNoise(n, 0.006, 0.26));
  return (ctx, t) => {
    ctx.fillStyle = pal.wall;
    ctx.fillRect(0, 0, w, h);
    P.forEach((p, i) => {
      Q[i][0] = p[0] + n(p[0] * 0.009, p[1] * 0.009, t * 0.1) * 11;
      Q[i][1] = p[1] + n(p[0] * 0.009 + 50, p[1] * 0.009, t * 0.1) * 11;
    });
    for (let i = 0; i < P.length; i++) {
      const s = S[i],
        [cx, cy] = Q[i],
        q = shrink(cell(Q, i), cx, cy, 1.7);
      if (!rounded(ctx, q, 7)) continue;
      ctx.fillStyle = s.fill;
      ctx.fill();
      ctx.strokeStyle = alpha(s.lit, 0.32);
      ctx.lineWidth = 2.6;
      ctx.stroke();
      if (s.spot) {
        const [ox, oy] = q[0],
          R = size * (0.95 + 0.12 * sin(t * 0.5 + s.a)),
          g = ctx.createRadialGradient(ox, oy, 0, ox, oy, R);
        g.addColorStop(0, alpha(pal.spot, 0.95));
        g.addColorStop(0.5, alpha(pal.spot, 0.72));
        g.addColorStop(1, alpha(pal.spot, 0));
        ctx.fillStyle = g;
        ctx.fill();
      }
      if (s.nuc) {
        ctx.beginPath();
        ctx.ellipse(
          cx + s.nuc[0] * 9,
          cy + s.nuc[1] * 9,
          size * 0.075,
          size * 0.045,
          s.nuc[2] + t * 0.04,
          0,
          TAU
        );
        ctx.fillStyle = alpha(s.core, 0.85);
        ctx.fill();
      }
    }
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(stain, 0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
    dust(ctx);
  };
}
/* leaf skin: jigsaw cells with breathing pores */
function leaf(env) {
  const { w, h, seed, pal } = env,
    r = rng(seed),
    n = noise(seed + 1),
    size = clamp(34 + w * 0.03, 42, 66);
  const P = relax(
      scatter(
        r,
        w,
        h,
        80,
        () => size * 0.86,
        (((w + 160) * (h + 160)) / (size * size)) * 7
      ),
      size * 2.6,
      2,
      0.5
    ),
    cell = mesh(P, size * 2.7),
    Q = P.map((p) => [...p]),
    amp = size * 0.155,
    f = 1 / (size * 0.36);
  const warp = ([x, y]) => [
    x + n(x * f, y * f, 1.5) * amp * 1.7,
    y + n(x * f + 31, y * f, 2.5) * amp * 1.7,
  ];
  const S = P.map((p) => {
    const t =
      0.42 + fbm(n, p[0] * 0.005, p[1] * 0.006, 2) * 0.8 + (r() - 0.5) * 0.34;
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
    };
  });
  const pores = [];
  for (const i of P.map((_, i) => i).sort((a, b) => S[a].a - S[b].a))
    if (
      pores.length < P.length * 0.13 &&
      pores.every((j) => hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) > size * 2)
    )
      pores.push(i);
  const dust = film(env, shadeNoise(n, 0.005, 0.5));
  return (ctx, t) => {
    ctx.fillStyle = pal.wall;
    ctx.fillRect(0, 0, w, h);
    ctx.lineJoin = "round";
    P.forEach((p, i) => {
      Q[i][0] = p[0] + n(p[0] * 0.007, p[1] * 0.007, t * 0.08) * 9;
      Q[i][1] = p[1] + n(p[0] * 0.007 + 50, p[1] * 0.007, t * 0.08) * 9;
    });
    for (let i = 0; i < P.length; i++) {
      const s = S[i],
        c = cell(Q, i),
        [cx, cy] = Q[i],
        q = [];
      c.forEach((a, j) => {
        const b = c[(j + 1) % c.length],
          k = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / 4));
        for (let e = 0; e < k; e++)
          q.push(
            warp([
              a[0] + ((b[0] - a[0]) * e) / k,
              a[1] + ((b[1] - a[1]) * e) / k,
            ])
          );
      });
      soft(ctx, q, true);
      ctx.fillStyle = s.fill;
      ctx.fill();
      ctx.strokeStyle = alpha(s.lit, 0.5);
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.strokeStyle = pal.wall;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.fillStyle = alpha(ramp(pal.tissue, s.t - 0.34), 0.7);
      for (const [u, v, k] of s.dots) {
        ctx.beginPath();
        ctx.arc(
          cx + u + sin(t * 0.3 + u) * 1.6,
          cy + v + cos(t * 0.26 + v) * 1.6,
          k,
          0,
          TAU
        );
        ctx.fill();
      }
    }
    for (const i of pores) {
      const s = S[i],
        R = size * 0.42,
        open = 0.16 + 0.07 * sin(t * 0.35 + s.a * 3);
      ctx.save();
      ctx.translate(...warp(Q[i]));
      ctx.rotate(s.a);
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 1.18, R * 0.86, 0, 0, TAU);
      ctx.fillStyle = ramp(pal.tissue, 0.92);
      ctx.fill();
      ctx.strokeStyle = pal.wall;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 0.86, R * 0.55, 0, 0, TAU);
      ctx.fillStyle = pal.spot;
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 0.74, R * open, 0, 0, TAU);
      ctx.fillStyle = pal.tissue[0];
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = pal.tissue[0];
      seg(ctx, -R * 1.18, 0, -R * 0.74, 0);
      seg(ctx, R * 0.74, 0, R * 1.18, 0);
      ctx.restore();
    }
    dust(ctx);
  };
}
/* a cut stem: rings of cells around a pith, with wide vessels in each year's band */
function stem(env) {
  const { w, h, seed, pal } = env,
    r = rng(seed),
    n = noise(seed + 1),
    z = clamp(sqrt(w * h) / 620, 0.62, 1.15),
    left = r() < 0.5,
    cx = w * (left ? 0.22 : 0.78) + (r() - 0.5) * w * 0.12,
    cy = h * (0.42 + r() * 0.5),
    far = hypot(max(cx, w - cx), max(cy, h - cy)) + 40;
  const P = [],
    K = [],
    year = (92 + r() * 40) * z;
  for (let R = 6 * z; R < far; ) {
    const u = (R % year) / year,
      pith = R < year * 0.55,
      s =
        (pith
          ? 25
          : u < 0.12
            ? 12
            : u < 0.42
              ? 32 - (u - 0.12) * 34
              : 20 - u * 6) * z,
      N = max(5, round((TAU * R) / s)),
      o = r() * TAU;
    for (let i = 0; i < N; i++) {
      const a = o + (i / N) * TAU + (r() - 0.5) * 0.24 * (s / R),
        q = R + (r() - 0.5) * s * 0.24,
        x = cx + cos(a) * q,
        y = cy + sin(a) * q;
      if (x < -40 || y < -40 || x > w + 40 || y > h + 40) continue;
      const ray = !pith && abs((((a / TAU) * 26 + 99) % 1) - 0.5) > 0.455;
      P.push([x, y]);
      K.push({ u, pith, ray, s, a, R, v: r() });
    }
    R += s * 0.92;
  }
  const cell = mesh(P, 62 * z),
    Q = P.map((p) => [...p]),
    S = K.map((k) => {
      const t = k.pith
        ? 0.72
        : k.ray
          ? 0.98
          : k.u < 0.12
            ? 0.1
            : 0.72 - k.u * 0.5;
      const f = t + (k.v - 0.5) * 0.24 + n(cos(k.a) * 2, sin(k.a) * 2) * 0.2;
      return {
        fill: ramp(pal.tissue, f),
        lit: ramp(pal.tissue, f + 0.25),
        spot: !k.pith && k.u > 0.14 && k.u < 0.4 && k.v > 0.93,
      };
    });
  const stain = dye(env, n, 0.5),
    dust = film(env, (A, W, H, s) => {
      for (let j = 0, i = 0; j < H; j++)
        for (let x = 0; x < W; x++, i++) {
          const q = (hypot(x * s - cx, j * s - cy) % year) / year;
          A[i] = 0.5 * smooth(0.55, 1, q);
        }
    });
  return (ctx, t) => {
    ctx.fillStyle = pal.wall;
    ctx.fillRect(0, 0, w, h);
    P.forEach((p, i) => {
      const k = 1 + 0.012 * sin(t * 0.32 - K[i].R * 0.012);
      Q[i][0] = cx + (p[0] - cx) * k;
      Q[i][1] = cy + (p[1] - cy) * k;
    });
    for (let i = 0; i < P.length; i++) {
      const s = S[i],
        k = K[i],
        [x, y] = Q[i];
      if (
        !rounded(
          ctx,
          shrink(cell(Q, i), x, y, k.u < 0.12 && !k.pith ? 1.2 : 2.3 * z),
          k.s * 0.42
        )
      )
        continue;
      ctx.fillStyle = s.fill;
      ctx.fill();
      if (k.s > 14 * z) {
        ctx.strokeStyle = alpha(s.lit, 0.5);
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
      if (s.spot) {
        ctx.fillStyle = alpha(pal.spot, 0.9);
        ctx.fill();
      }
    }
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(stain, 0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
    dust(ctx);
  };
}
/* muscle: long banded fibres that bend together */
function fibre(env) {
  const { w, h, seed, pal } = env,
    r = rng(seed),
    n = noise(seed + 1),
    L = 7.5,
    size = clamp(17 + w * 0.013, 20, 32),
    tilt = (r() - 0.5) * 0.5,
    D = hypot(w, h),
    ca = cos(tilt),
    sa = sin(tilt);
  const P = relax(
      scatter(
        r,
        D / L,
        D,
        40,
        () => size * 0.86,
        (((D / L + 80) * (D + 80)) / (size * size)) * 6
      ),
      size * 2.6,
      1,
      0.4
    ),
    cell = mesh(P, size * 2.8),
    ph = r() * 9;
  const place = (u, v, t) => {
    const x = u * L - D / 2,
      y =
        v -
        D / 2 +
        sin(x * 0.0062 + ph + t * 0.06) * 30 +
        n(x * 0.004, v * 0.004, t * 0.05) * 24;
    return [w / 2 + x * ca - y * sa, h / 2 + x * sa + y * ca];
  };
  const S = P.map((p) => {
      const t = 0.46 + n(p[0] * 0.05, p[1] * 0.02) * 0.5 + (r() - 0.5) * 0.5;
      return {
        t,
        fill: ramp(pal.tissue, t),
        dark: ramp(pal.tissue, t - 0.3),
        lit: ramp(pal.tissue, t + 0.28),
        o: r() * 9,
        nuc: r() < 0.75 ? r() * 0.5 - 0.25 : null,
        spot: r() < 0.045,
      };
    }),
    dust = film(env, shadeNoise(n, 0.006, 0.4));
  return (ctx, t) => {
    ctx.fillStyle = pal.wall;
    ctx.fillRect(0, 0, w, h);
    const E = 60;
    for (let i = 0; i < P.length; i++) {
      const s = S[i],
        [cu, cv] = P[i],
        mid = place(cu, cv, t);
      if (mid[0] < -260 || mid[0] > w + 260 || mid[1] < -E || mid[1] > h + E)
        continue;
      const c = cell(P, i);
      const v0 = c.reduce((m, q) => min(m, q[1]), 1e9),
        v1 = c.reduce((m, q) => max(m, q[1]), -1e9),
        u0 = c.reduce((m, q) => min(m, q[0]), 1e9),
        u1 = c.reduce((m, q) => max(m, q[0]), -1e9),
        hh = (v1 - v0) / 2 - 1.5,
        vm = (v0 + v1) / 2,
        du = u1 - u0;
      /* a spindle that follows the bend, sized from its cell */
      const wide = (e) => hh * 1.08 * max(0, 1 - abs(e) ** 2.6) ** 0.62,
        top = [],
        bot = [],
        N = 14;
      for (let k = 0; k <= N; k++) {
        const e = (k / N) * 2 - 1,
          u = (u0 + u1) / 2 + e * du * 0.6,
          y = wide(e);
        top.push(place(u, vm - y, t));
        bot.unshift(place(u, vm + y, t));
      }
      poly(ctx, top.concat(bot));
      ctx.fillStyle = s.spot ? pal.spot : s.fill;
      ctx.fill();
      ctx.strokeStyle = pal.wall;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      const T = 3.6 / L;
      for (
        let u = u0 - du * 0.08 + ((s.o + t * 0.12) % T);
        u < u1 + du * 0.08;
        u += T * 1.6
      ) {
        const y = wide((u - (u0 + u1) / 2) / (du * 0.6)) * 0.86;
        if (y < 2) continue;
        ctx.moveTo(...place(u, vm - y, t));
        ctx.lineTo(...place(u, vm + y, t));
      }
      ctx.strokeStyle = alpha(s.dark, 0.62);
      ctx.lineWidth = 1.7;
      ctx.stroke();
      poly(ctx, top.slice(1, -1), false);
      ctx.strokeStyle = alpha(s.lit, 0.75);
      ctx.lineWidth = 1.8;
      ctx.stroke();
      if (s.nuc !== null) {
        const a = place(cu + s.nuc * du, vm + hh * 0.5, t),
          b = place(cu + s.nuc * du + 1, vm + hh * 0.5, t);
        ctx.beginPath();
        ctx.ellipse(
          a[0],
          a[1],
          size * 0.38,
          size * 0.13,
          atan2(b[1] - a[1], b[0] - a[0]),
          0,
          TAU
        );
        ctx.fillStyle = pal.tissue[0];
        ctx.fill();
      }
    }
    dust(ctx);
  };
}
/* a culture dish: loose round cells, some dividing */
function culture(env) {
  const { w, h, seed, pal } = env,
    r = rng(seed),
    n = noise(seed + 1),
    z = clamp(sqrt(w * h) / 560, 0.6, 1.2),
    ground = mix(pal.tissue[1], pal.tissue[2], 0.35),
    C = [];
  for (let i = 0; i < 900 && C.length < 170; i++) {
    const R = (i < 60 ? 46 : i < 300 ? 27 : 13) * z * (0.7 + r() * 0.7),
      x = r() * (w + 80) - 40,
      y = r() * (h + 80) - 40;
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
        dots: Array.from({ length: 12 }, () => [
          r() * TAU,
          sqrt(r()) * 0.72,
          0.03 + r() * 0.05,
        ]),
      });
  }
  const stain = dye(env, n, 0.7),
    dust = film(env, vignette(0.75));
  return (ctx, t) => {
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(stain, 0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
    for (const c of C) {
      const x = c.x + n(c.ph, 1, t * 0.06) * 14,
        y = c.y + n(c.ph, 9, t * 0.06) * 14,
        sep = c.two ? 0.46 + 0.06 * sin(t * 0.3 + c.ph) : 0,
        col = c.spot ? pal.spot : ramp(pal.tissue, c.t);
      const edge = (k, o = 0) => {
        const p = [];
        for (let i = 0; i < 40; i++) {
          const a = (i / 40) * TAU,
            q =
              (c.two
                ? sep * abs(cos(a)) + sqrt(max(0, 0.52 - (sep * sin(a)) ** 2))
                : 1) *
              (1 + 0.035 * n(cos(a) * 1.6 + c.ph, sin(a) * 1.6, t * 0.12));
          p.push([cos(a) * q * c.R * k + o, sin(a) * q * c.R * k + o]);
        }
        soft(ctx, p, true);
      };
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(c.a + t * 0.012);
      edge(1.15);
      ctx.fillStyle = alpha(pal.wall, 0.3);
      ctx.fill();
      edge(1);
      ctx.fillStyle = pal.wall;
      ctx.fill();
      edge(0.93);
      const g = ctx.createRadialGradient(
        -c.R * 0.3,
        -c.R * 0.3,
        0,
        0,
        0,
        c.R * 1.1
      );
      g.addColorStop(0, mix(col, pal.wall, 0.45));
      g.addColorStop(0.6, col);
      g.addColorStop(1, mix(col, pal.tissue[1], 0.6));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.fillStyle = alpha(pal.tissue[1], 0.55);
      for (const [a, q, k] of c.dots)
        disc(
          ctx,
          cos(a) * q * c.R,
          sin(a) * q * c.R * (c.two ? 0.7 : 1),
          k * c.R,
          ctx.fillStyle
        );
      for (const s of c.two ? [-1, 1] : [0]) {
        disc(
          ctx,
          s * sep * c.R * 1.05,
          0,
          c.R * (c.two ? 0.24 : 0.33),
          pal.tissue[0]
        );
        disc(
          ctx,
          s * sep * c.R * 1.05 - c.R * 0.06,
          -c.R * 0.07,
          c.R * 0.09,
          ramp(pal.tissue, 0.55)
        );
      }
      ctx.restore();
    }
    dust(ctx);
  };
}

/* ====================  DIALS  ==================== */
/* an engraver's tools: lines of slightly uneven weight, drawn around the origin */
function graver(n, ink) {
  const cut = (x, x0, y0, x1, y1, lw) => {
    const k = max(2, ceil(hypot(x1 - x0, y1 - y0) / 9));
    for (let i = 0; i < k; i++) {
      const a = i / k,
        b = (i + 1.05) / k,
        v = n((x0 + (x1 - x0) * a) * 0.13, (y0 + (y1 - y0) * a) * 0.13);
      x.lineWidth = lw * (1 + v * 0.45);
      seg(
        x,
        x0 + (x1 - x0) * a,
        y0 + (y1 - y0) * a,
        x0 + (x1 - x0) * b,
        y0 + (y1 - y0) * b
      );
    }
  };
  const ring = (x, q, lw, a0 = 0, a1 = TAU) => {
    const k = ceil((q * (a1 - a0)) / 14) + 2,
      d = (a1 - a0) / k;
    for (let i = 0; i < k; i++) {
      const a = a0 + i * d;
      x.lineWidth = lw * (1 + n(cos(a) * 3 + q, sin(a) * 3) * 0.4);
      x.beginPath();
      x.arc(0, 0, q, a, a + d * 1.08);
      x.stroke();
    }
  };
  const spoke = (x, a, q0, q1, lw) =>
    cut(x, cos(a) * q0, sin(a) * q0, cos(a) * q1, sin(a) * q1, lw);
  const ticks = (x, q, a0, a1, N, big, l, lw = 0.8) => {
    for (let i = 0; i <= N; i++)
      spoke(
        x,
        a0 + ((a1 - a0) * i) / N,
        q,
        q + l * (i % big ? (i % (big / 2) ? 0.45 : 0.7) : 1),
        i % big ? lw : lw * 2
      );
  };
  const shaded = (x, q0, q1, gap, dark) => {
    for (let q = q0; q < q1; q += gap) {
      const k = ceil(q / 4) + 24;
      for (let i = 0; i < k; i++) {
        const a = (i / k) * TAU;
        x.lineWidth = 0.35 + gap * 0.5 * (0.5 + 0.5 * cos(a - dark));
        x.beginPath();
        x.arc(0, 0, q, a, a + (TAU / k) * 1.06);
        x.stroke();
      }
    }
  };
  /* a ball: lines curve round it and thicken on the dark side */
  const ball = (x, R, face, dark = 0.7) => {
    disc(x, 0, 0, R, face);
    x.save();
    x.beginPath();
    x.arc(0, 0, R, 0, TAU);
    x.clip();
    const N = ceil(R / 2.1);
    for (let i = 0; i < N; i++) {
      const e = (i / N) * 2 - 1,
        u = R * e;
      x.lineWidth = max(0.25, 1.75 * smooth(-0.55, 1, e));
      x.beginPath();
      x.ellipse(
        0,
        0,
        abs(u) + 0.1,
        R,
        0,
        u < 0 ? PI / 2 : -PI / 2,
        u < 0 ? PI * 1.5 : PI / 2
      );
      x.stroke();
    }
    for (let i = 0; i < N; i++) {
      const e = (i / N) * 2 - 1;
      if (e < 0.1) continue;
      x.lineWidth = 0.9 * dark;
      seg(
        x,
        R * (0.25 + (1 - e) * 0.5),
        R * e * 1.1 - R * 0.55,
        R,
        R * e * 1.1 - R * 0.9
      );
    }
    x.restore();
    x.lineWidth = 1.3;
    disc(x, 0, 0, R, 0, 1.3);
  };
  return { cut, ring, spoke, ticks, shaded, ball, ink };
}
const label = (x, s, a, q, px, env, up = PI / 2) => {
  x.save();
  x.rotate(a);
  x.translate(q, 0);
  x.rotate(up);
  x.fillStyle = env.pal.ink;
  x.font = `600 ${px}px ${env.font}`;
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText(s, 0, 0);
  x.restore();
};
/* sets up size, centre and layers, and hands each dial its tools */
function dialBase(env, o = {}) {
  const { w, h, seed, pal } = env,
    r = rng(seed),
    n = noise(seed + 1),
    R =
      (env.card ? max(w * 0.47, h * 0.62) : min(w * 0.5, h * 0.82)) *
      (o.size || 1);
  const cx = env.card ? w * 0.5 : w * ((o.x ?? 0.42) + r() * 0.16),
    cy = env.card ? h * 0.52 : h * ((o.y ?? 0.56) + r() * 0.14),
    g = graver(n, pal.ink),
    D = R * 2.6;
  const plate = (f, d = D) => {
    const c = layer(env, d, d, 1.5, (x) => {
      x.translate(d / 2, d / 2);
      x.strokeStyle = x.fillStyle = pal.ink;
      f(x);
    });
    return (ctx) => ctx.drawImage(c, -d / 2, -d / 2, d, d);
  };
  const dust = film(
    env,
    o.shade ||
      ((S, W, H, s) => {
        for (let j = 0, i = 0; j < H; j++)
          for (let x = 0; x < W; x++, i++) {
            const q = hypot(x * s - cx, j * s - cy) / R;
            S[i] =
              q > 1
                ? 0.5 * smooth(1.55, 1, q) * (q > 1.2 ? 1 : 0.25)
                : 0.24 * smooth(0.3, 1, q);
          }
      }),
    0.8
  );
  const at = (ctx, f) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = ctx.fillStyle = pal.ink;
    f();
    ctx.restore();
  };
  return { w, h, seed, pal, r, n, R, cx, cy, D, dust, plate, at, ...g };
}
const wedge = (x, q0, q1, a0, a1, fill) => {
  x.beginPath();
  x.arc(0, 0, q1, a0, a1);
  x.arc(0, 0, q0, a1, a0, true);
  x.closePath();
  x.fillStyle = fill;
  x.fill();
};

const CODES = [
  "200",
  "401",
  "402",
  "403",
  "404",
  "408",
  "425",
  "429",
  "500",
  "502",
  "503",
  "504",
];
function compass(env) {
  const {
      w,
      h,
      seed,
      pal,
      r,
      R,
      cx,
      dust,
      plate,
      at,
      cut,
      ring,
      spoke,
      shaded,
      ticks,
    } = dialBase(env),
    hands = 12 + 4 * floor(r() * 2),
    turns = 5 + floor(r() * 4);
  const face = plate((x) => {
    for (const [q, l] of [
      [1, 1.6],
      [0.985, 0.7],
      [0.8, 1.4],
      [0.785, 0.6],
      [0.7, 0.8],
      [1.2, 0.8],
    ])
      ring(x, R * q, l);
    ticks(x, R, 0, TAU, 360, 30, R * 0.05, 0.7);
    for (let i = 0; i < 24; i++)
      if (i % 2)
        for (let j = 0; j < 26; j++)
          spoke(
            x,
            ((i + j / 26) / 24) * TAU,
            R * 0.8,
            R * 0.985,
            0.9 + (j / 26) * 1.5
          );
      else
        for (let q = 0; q < 5; q++)
          ring(
            x,
            R * (0.83 + q * 0.03),
            0.6,
            (i / 24) * TAU + 0.03,
            ((i + 1) / 24) * TAU - 0.03
          );
    for (const [i, c] of CODES.entries()) {
      label(x, c, (i / 12) * TAU - PI / 2, R * 1.125, R * 0.082, env);
    }
    shaded(x, R * 0.1, R * 0.69, R * 0.0125, 2.5);
  });
  const star = plate((x) => {
    const pt = (N, off, len, base) => {
      for (let i = 0; i < N; i++) {
        const a = ((i + off) / N) * TAU,
          b = PI / N,
          tip = [cos(a) * len, sin(a) * len],
          l = [cos(a - b) * base, sin(a - b) * base],
          q = [cos(a + b) * base, sin(a + b) * base];
        poly(x, [[0, 0], l, tip, q]);
        x.fillStyle = pal.face;
        x.fill();
        x.lineWidth = 1.2;
        x.stroke();
        cut(x, 0, 0, ...tip, 1);
        for (let j = 1; j < 26; j++) {
          const u = j / 26,
            m = [tip[0] * u, tip[1] * u];
          cut(
            x,
            ...m,
            q[0] + (tip[0] - q[0]) * u,
            q[1] + (tip[1] - q[1]) * u,
            1.35 * (1 - u * 0.5)
          );
          if (j % 5 === 0)
            cut(
              x,
              ...m,
              l[0] + (tip[0] - l[0]) * u,
              l[1] + (tip[1] - l[1]) * u,
              0.5
            );
        }
      }
    };
    pt(hands * 2, 0.5, R * 0.52, R * 0.2);
    pt(hands, 0.5, R * 0.6, R * 0.17);
    pt(4, 0, R * 0.76, R * 0.13);
    disc(x, 0, 0, R * 0.125, pal.face);
    ring(x, R * 0.125, 1.6);
    ring(x, R * 0.11, 0.7);
  });
  return (ctx, t) => {
    ctx.fillStyle = pal.left;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = pal.right;
    ctx.fillRect(cx, 0, w - cx, h);
    at(ctx, () => {
      face(ctx);
      const a = t * 0.05 + seed;
      wedge(
        ctx,
        R * 0.7,
        R * 0.785,
        a,
        a + 0.62 + 0.1 * sin(t * 0.4),
        pal.accent
      );
      ctx.save();
      ctx.rotate(t * 0.02 + sin(t * 0.25) * 0.05);
      star(ctx);
      ctx.restore();
      ctx.lineWidth = 0.6;
      for (let k = 0; k < 6; k++) {
        soft(
          ctx,
          Array.from({ length: 72 }, (_, i) => {
            const q = (i / 72) * TAU,
              d = R * (0.075 + 0.026 * sin(q * turns + k * 1.05 + t * 0.25));
            return [cos(q) * d, sin(q) * d];
          }),
          true
        );
        ctx.stroke();
      }
    });
    dust(ctx);
  };
}
/* astrolabe: the lines of a real plate (altitude and azimuth circles in stereographic projection) under a turning star net */
function astrolabe(env) {
  const { w, h, seed, pal, r, R, dust, plate, at, ring, ticks, spoke, cut } =
      dialBase(env, { size: 0.84, y: 0.44 }),
    lat = 0.6 + r() * 0.35,
    E = R * 0.5,
    L = R * 0.78,
    s = sin(lat),
    c = cos(lat),
    alt = (a) => [(-E * c) / (s + sin(a)), (E * cos(a)) / (s + sin(a))];
  const face = plate((x) => {
    disc(x, 0, 0, R * 1.02, pal.left);
    wedge(x, L, R * 0.985, 0, TAU, pal.face);
    disc(x, 0, 0, L, pal.left);
    for (const [q, l] of [
      [1.02, 1.8],
      [0.985, 0.8],
      [0.9, 0.8],
      [0.78, 2],
    ])
      ring(x, R * q, l);
    ticks(x, R * 0.9, 0, TAU, 360, 10, R * 0.075, 0.6);
    for (let i = 0; i < 24; i++)
      label(
        x,
        String(((i + 17) % 24) + 1),
        (i / 24) * TAU + TAU / 48,
        R * 0.84,
        R * 0.06,
        env
      );
    for (let i = 0; i < 24; i++) spoke(x, (i / 24) * TAU, L, R * 0.9, 0.9);
    x.save();
    x.beginPath();
    x.arc(0, 0, L, 0, TAU);
    x.clip();
    for (const q of [E, E * 0.655]) {
      x.lineWidth = 1;
      disc(x, 0, 0, q, 0, 1);
    }
    cut(x, 0, -L, 0, L, 1.1);
    cut(x, -L, 0, L, 0, 1.1);
    /* below the horizon: hatching */
    const H = alt(0);
    x.save();
    x.beginPath();
    x.rect(-L, -L, 2 * L, 2 * L);
    x.arc(0, H[0], H[1], 0, TAU, true);
    x.clip();
    for (let k = -L * 2; k < L * 2; k += R * 0.019) {
      x.lineWidth = 0.9;
      seg(x, k, L, k + L * 1.2, -L);
    }
    x.restore();
    disc(x, 0, H[0], H[1], 0, 2);
    x.beginPath();
    x.arc(0, H[0], H[1], 0, TAU);
    x.clip();
    for (let a = 5; a < 90; a += 5) {
      const [y, q] = alt((a * PI) / 180);
      disc(x, 0, y, q, 0, a % 10 ? 0.5 : 0.95);
    }
    const zy = E * tan(lat),
      zr = E / c;
    for (let a = -80; a < 90; a += 10) {
      const A = (a * PI) / 180;
      x.save();
      x.beginPath();
      x.rect(-L * 3, -L * 3, L * 6, L * 6);
      x.clip();
      disc(x, zr * tan(A), zy, zr / cos(A), 0, a % 30 ? 0.4 : 0.8);
      x.restore();
    }
    x.restore();
  });
  /* the star net: an off-centre zodiac ring, struts and flame pointers */
  const ob = 0.409,
    er = (E * (tan(PI / 4 + ob / 2) + tan(PI / 4 - ob / 2))) / 2,
    ey = er - E * tan(PI / 4 - ob / 2);
  const net = plate((x) => {
    const band = (y, q, t) => {
      x.beginPath();
      x.arc(0, y, q, 0, TAU);
      x.arc(0, y, q - t, 0, TAU, true);
      x.fillStyle = pal.accent;
      x.fill();
      x.lineWidth = 1.5;
      x.stroke();
    };
    x.lineWidth = R * 0.03;
    x.strokeStyle = pal.accent;
    for (const a of [0.1, PI - 0.1, PI / 2]) {
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(cos(a) * L * 0.98, sin(a) * L * 0.98);
      x.stroke();
    }
    x.strokeStyle = pal.ink;
    band(0, L * 0.99, R * 0.032);
    band(-ey, er, R * 0.062);
    x.save();
    x.translate(0, -ey);
    ticks(x, er - R * 0.06, 0, TAU, 72, 6, R * 0.055, 0.8);
    x.restore();
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * TAU + r() * 0.3,
        q = L * (0.36 + r() * 0.46),
        l = R * (0.13 + r() * 0.09),
        d = a + (r() < 0.5 ? 1 : -1) * 0.75;
      x.save();
      x.translate(cos(a) * q, sin(a) * q);
      x.rotate(d);
      x.beginPath();
      x.moveTo(0, -R * 0.022);
      x.bezierCurveTo(l * 0.4, -R * 0.075, l * 0.62, R * 0.045, l, 0);
      x.bezierCurveTo(l * 0.62, R * 0.085, l * 0.34, 0, 0, R * 0.022);
      x.closePath();
      x.fillStyle = pal.accent;
      x.fill();
      x.lineWidth = 1.1;
      x.stroke();
      disc(x, 0, 0, R * 0.026, pal.face, 1.1);
      x.restore();
    }
  });
  const rule = plate((x) => {
    const q = R * 0.032;
    poly(x, [
      [-R * 0.96, 0],
      [-R * 0.84, -q],
      [R * 0.84, -q],
      [R * 0.96, 0],
      [R * 0.84, 0],
      [-R * 0.84, 0],
    ]);
    x.fillStyle = pal.face;
    x.fill();
    x.lineWidth = 1.4;
    x.stroke();
    for (let i = -40; i <= 40; i++)
      if (abs(i) > 3)
        cut(x, i * R * 0.02, 0, i * R * 0.02, -q * (i % 5 ? 0.45 : 0.9), 0.7);
    disc(x, 0, 0, R * 0.055, pal.face, 1.6);
    disc(x, 0, 0, R * 0.03, pal.ink);
  });
  return (ctx, t) => {
    ctx.fillStyle = pal.right;
    ctx.fillRect(0, 0, w, h);
    at(ctx, () => {
      ctx.lineWidth = 0.7;
      for (let k = 0; k < 5; k++)
        disc(ctx, 0, 0, R * (1.08 + k * 0.045), 0, 0.7);
      face(ctx);
      ctx.save();
      ctx.rotate(seed + t * 0.03);
      net(ctx);
      ctx.restore();
      ctx.save();
      ctx.rotate(-0.5 - (seed % 5) * 0.2 + sin(t * 0.12) * 0.25);
      rule(ctx);
      ctx.restore();
    });
    dust(ctx);
  };
}
/* pressure gauge */
function gauge(env) {
  const {
      w,
      h,
      seed,
      pal,
      r,
      R,
      dust,
      plate,
      at,
      ring,
      ticks,
      spoke,
      cut,
      shaded,
      n,
    } = dialBase(env, { y: 0.46, size: 0.86 }),
    A0 = PI * 0.8,
    A1 = PI * 2.2,
    sp = A1 - A0,
    hot = 0.68 + r() * 0.1;
  const face = plate((x) => {
    disc(x, 0, 0, R * 1.08, pal.left);
    shaded(x, R * 0.99, R * 1.08, R * 0.011, 1.2);
    disc(x, 0, 0, R * 0.98, pal.face);
    ring(x, R * 1.08, 2.4);
    ring(x, R * 0.98, 2.2);
    ring(x, R * 0.955, 0.7);
    for (let i = 0; i < 8; i++) {
      x.save();
      x.rotate((i / 8) * TAU + 0.2);
      x.translate(R * 1.035, 0);
      disc(x, 0, 0, R * 0.028, pal.face, 1.3);
      x.rotate(i * 1.7);
      x.lineWidth = 2.2;
      seg(x, -R * 0.018, 0, R * 0.018, 0);
      x.restore();
    }
    wedge(x, R * 0.77, R * 0.84, A0, A0 + sp * 0.4, pal.right);
    wedge(x, R * 0.77, R * 0.84, A0 + sp * hot, A1, pal.accent);
    for (let i = 0; i < 60; i++)
      spoke(
        x,
        A0 + sp * (0.4 + ((hot - 0.4) * i) / 60),
        R * 0.77,
        R * 0.84,
        0.6 + i * 0.026
      );
    x.lineWidth = 1.2;
    for (const q of [0.77, 0.84]) ring(x, R * q, 1.3, A0, A1);
    ticks(x, R * 0.84, A0, A1, 100, 10, R * 0.075, 0.9);
    for (let i = 0; i <= 10; i++)
      label(x, String(i * 10), A0 + (sp * i) / 10, R * 0.665, R * 0.098, env);
    for (let q = 0.12; q < 0.56; q += 0.022)
      ring(x, R * q, 0.45 + 0.5 * smooth(0.2, 0.56, q), A0 + 0.05, A1 - 0.05);
    x.save();
    x.translate(0, R * 0.5);
    disc(x, 0, 0, R * 0.27, pal.right);
    shaded(x, R * 0.03, R * 0.2, R * 0.012, 2);
    ring(x, R * 0.27, 1.6);
    ring(x, R * 0.205, 0.8);
    ticks(x, R * 0.21, 0, TAU, 60, 5, R * 0.045, 0.7);
    x.restore();
  });
  const needle = plate((x) => {
    poly(x, [
      [-R * 0.24, -R * 0.03],
      [R * 0.2, -R * 0.03],
      [R * 0.86, 0],
      [R * 0.2, R * 0.03],
      [-R * 0.24, R * 0.03],
      [-R * 0.3, R * 0.06],
      [-R * 0.3, -R * 0.06],
    ]);
    x.fillStyle = pal.ink;
    x.fill();
    x.strokeStyle = pal.face;
    cut(x, -R * 0.2, 0, R * 0.8, 0, 1);
    x.strokeStyle = pal.ink;
    disc(x, 0, 0, R * 0.095, pal.face);
    shaded(x, R * 0.012, R * 0.09, R * 0.013, 0.7);
    ring(x, R * 0.095, 2);
  });
  return (ctx, t) => {
    ctx.fillStyle = pal.right;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = pal.left;
    ctx.fillRect(0, h * 0.62, w, h);
    at(ctx, () => {
      face(ctx);
      ctx.save();
      ctx.translate(0, R * 0.5);
      ctx.rotate(t * 0.22 + seed);
      poly(ctx, [
        [-R * 0.06, -R * 0.012],
        [R * 0.19, 0],
        [-R * 0.06, R * 0.012],
      ]);
      ctx.fillStyle = pal.accent;
      ctx.fill();
      disc(ctx, 0, 0, R * 0.024, pal.ink);
      ctx.restore();
      ctx.rotate(
        A0 +
          sp *
            clamp(
              0.52 + 0.3 * n(t * 0.05 + seed, 3) + 0.006 * sin(t * 3),
              0.02,
              0.98
            )
      );
      needle(ctx);
    });
    dust(ctx);
  };
}
/* orrery: hatched planets on ticked orbits */
function orrery(env) {
  const { w, h, pal, r, R, plate, at, ring, ticks, ball, dust } = dialBase(
      env,
      { size: 0.92, y: 0.44 }
    ),
    N = 6,
    O = Array.from({ length: N }, (_, i) => ({
      q: R * (0.27 + 0.155 * i + (r() - 0.5) * 0.02),
      s: R * [0.03, 0.046, 0.05, 0.036, 0.098, 0.074][i] * (0.9 + r() * 0.25),
      a: r() * TAU,
      v: 0.2 / (1 + i * 1.1),
      moon: i > 1 && r() < 0.8,
      belt: i === 5,
    }));
  const face = plate((x) => {
    disc(x, 0, 0, R * 1.18, pal.right);
    ring(x, R * 1.18, 1.8);
    ring(x, R * 1.165, 0.6);
    ticks(x, R * 1.115, 0, TAU, 360, 30, R * 0.05, 0.6);
    ring(x, R * 1.115, 0.8);
    O.forEach((o, i) => {
      ring(x, o.q, i % 2 ? 0.8 : 1.4);
      if (i % 2) ring(x, o.q + R * 0.012, 0.5);
      ticks(x, o.q, 0, TAU, 24 + i * 24, 6, R * 0.016, 0.5);
    });
    for (let i = 0; i < 260; i++) {
      const a = r() * TAU,
        q = (O[3].q + O[4].q) / 2 + (r() + r() - 1) * R * 0.04;
      disc(x, cos(a) * q, sin(a) * q, 0.6 + r() * 1.6, pal.ink);
    }
    const rays = 32;
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * TAU,
        l = R * (i % 2 ? 0.17 : 0.225),
        b = 0.085;
      poly(x, [
        [cos(a - b) * R * 0.11, sin(a - b) * R * 0.11],
        [cos(a) * l, sin(a) * l],
        [cos(a + b) * R * 0.11, sin(a + b) * R * 0.11],
      ]);
      x.fillStyle = i % 2 ? pal.face : pal.accent;
      x.fill();
      x.lineWidth = 1;
      x.stroke();
    }
    disc(x, 0, 0, R * 0.115, pal.accent, 1.6);
    for (let q = 0.02; q < 0.11; q += 0.012) ring(x, R * q, 0.5 + q * 6);
  });
  const balls = O.map((o, i) =>
      plate((x) => ball(x, o.s, i === 4 ? pal.accent : pal.face), o.s * 2.4)
    ),
    moon = plate((x) => ball(x, R * 0.015, pal.face), R * 0.05);
  return (ctx, t) => {
    ctx.fillStyle = pal.left;
    ctx.fillRect(0, 0, w, h);
    at(ctx, () => {
      face(ctx);
      O.forEach((o, i) => {
        const a = o.a + t * o.v;
        ctx.save();
        ctx.rotate(a);
        ctx.lineWidth = 1;
        seg(ctx, R * 0.115, 0, o.q - o.s, 0);
        ctx.translate(o.q, 0);
        if (o.moon) {
          disc(ctx, 0, 0, o.s * 1.75, 0, 0.7);
          ctx.save();
          ctx.rotate(t * 0.4 + i);
          ctx.translate(o.s * 1.75, 0);
          moon(ctx);
          ctx.restore();
        }
        balls[i](ctx);
        if (o.belt) {
          ctx.rotate(0.5);
          for (const k of [1.5, 1.66, 1.8]) {
            ctx.lineWidth = k === 1.66 ? 2.6 : 1.1;
            ctx.beginPath();
            ctx.ellipse(0, 0, o.s * k, o.s * k * 0.3, 0, -0.25, PI + 0.25);
            ctx.stroke();
          }
        }
        ctx.restore();
      });
    });
    dust(ctx);
  };
}
/* sun dial: hour lines at their true angles for the latitude, and a shadow that sweeps them */
function sundial(env) {
  const {
      w,
      h,
      seed,
      pal,
      r,
      R,
      cx,
      dust,
      at,
      plate,
      ring,
      cut,
      shaded,
      spoke,
    } = dialBase(env, { y: 0.22, size: 1.12 }),
    lat = 0.7 + r() * 0.25,
    K = R * 0.98,
    ang = (H) =>
      PI / 2 + atan2(sin(lat) * sin((H * PI) / 12), cos((H * PI) / 12)),
    dy = -h * (env.card ? 0.34 : 0);
  const NUM = [
      "VI",
      "VII",
      "VIII",
      "IX",
      "X",
      "XI",
      "XII",
      "I",
      "II",
      "III",
      "IV",
      "V",
      "VI",
    ],
    a0 = ang(-6),
    a1 = ang(6);
  const face = plate((x) => {
    wedge(x, 0, K * 1.02, a0, a1, pal.face);
    wedge(x, K * 0.78, K * 0.93, a0, a1, pal.left);
    for (let i = -6; i <= 6; i++) {
      cut(x, 0, 0, cos(ang(i)) * K * 0.93, sin(ang(i)) * K * 0.93, 1.5);
      label(x, NUM[i + 6], ang(i), K * 0.855, K * 0.075, env, -PI / 2);
    }
    for (let i = -24; i < 24; i++) {
      const a = ang(i / 4),
        b = ang((i + 1) / 4);
      if (i % 4) spoke(x, a, K * 0.42, K * 0.78, 0.6);
      if (i & 1)
        for (let j = 0; j < 7; j++)
          spoke(x, a + ((b - a) * j) / 7, K * 0.93, K * 1.0, 1.5);
    }
    for (let q = 0.2; q < 0.42; q += 0.02) ring(x, K * q, 0.5, a0, a1);
    for (const [q, l] of [
      [0.42, 1],
      [0.78, 1.2],
      [0.93, 1.2],
      [1.0, 0.8],
      [1.02, 2],
    ])
      ring(x, K * q, l, a0, a1);
    /* a sun above the plate */
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU,
        l = R * (i % 2 ? 0.215 : 0.27),
        b = 0.1,
        q = R * 0.135;
      x.beginPath();
      x.moveTo(cos(a - b) * q, sin(a - b) * q);
      if (i % 2) x.lineTo(cos(a) * l, sin(a) * l);
      else {
        x.quadraticCurveTo(
          cos(a - b * 1.6) * l * 0.8,
          sin(a - b * 1.6) * l * 0.8,
          cos(a) * l,
          sin(a) * l
        );
        x.quadraticCurveTo(
          cos(a) * l * 0.76,
          sin(a) * l * 0.76,
          cos(a + b) * q,
          sin(a + b) * q
        );
      }
      x.lineTo(cos(a + b) * q, sin(a + b) * q);
      x.closePath();
      x.fillStyle = i % 2 ? pal.face : pal.accent;
      x.fill();
      x.lineWidth = 1.1;
      x.stroke();
    }
    disc(x, 0, 0, R * 0.14, pal.face);
    shaded(x, R * 0.012, R * 0.135, R * 0.012, 1.2);
    ring(x, R * 0.14, 1.8);
  });
  const blade = plate((x) => {
    const l = K * 0.52,
      q = K * 0.03;
    poly(x, [
      [-q * 2.2, 0],
      [0, l],
      [q * 2.2, 0],
    ]);
    x.fillStyle = pal.accent;
    x.fill();
    x.lineWidth = 1.5;
    x.stroke();
    poly(x, [
      [0, 0],
      [0, l],
      [q * 2.2, 0],
    ]);
    x.save();
    x.clip();
    for (let i = 0; i < 60; i++) {
      x.lineWidth = 1.1;
      seg(x, 0, (i / 50) * l, q * 3, (i / 50) * l - q * 1.4);
    }
    x.restore();
    disc(x, 0, 0, K * 0.05, pal.face, 1.6);
    disc(x, 0, 0, K * 0.022, pal.ink);
  });
  return (ctx, t) => {
    ctx.fillStyle = pal.right;
    ctx.fillRect(0, 0, w, h);
    poly(ctx, [
      [0, 0],
      [cx + w * 0.16, 0],
      [cx - w * 0.16, h],
      [0, h],
    ]);
    ctx.fillStyle = pal.left;
    ctx.fill();
    at(ctx, () => {
      ctx.translate(0, dy);
      ctx.lineWidth = 0.8;
      for (let i = 0; i < 7; i++)
        disc(ctx, 0, 0, K * (1.07 + i * 0.05), 0, 0.8);
      face(ctx);
      const H = -5 + ((seed * 1.7 + t * 0.07) % 10),
        a = ang(H),
        b = 0.052;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, K * 0.93, a - b, a + b);
      ctx.closePath();
      ctx.globalAlpha = 0.78;
      ctx.fillStyle = "#140d08";
      ctx.fill();
      ctx.restore();
      blade(ctx);
    });
    dust(ctx);
  };
}
/* tide chart: a month of high and low water wrapped round the moon's phases */
function tide(env) {
  const { w, h, seed, pal, r, R, dust, at, plate, ring, ticks, ball, spoke } =
      dialBase(env, { y: 0.44, size: 0.8 }),
    days = 28,
    M = 720,
    o = r() * TAU;
  const sea = (a, t) => {
      const p = a - o;
      return (
        (0.5 + 0.34 * abs(cos(p))) * cos(a * days + t * 0.35) +
        0.16 * cos(a * days * 0.5 + 1)
      );
    },
    curve = (q, k, t) =>
      Array.from({ length: M }, (_, i) => {
        const a = (i / M) * TAU,
          d = q + sea(a, t) * k;
        return [cos(a) * d, sin(a) * d];
      });
  const phase = (x, q, p) => {
    disc(x, 0, 0, q, pal.ink);
    const c = cos(p * TAU);
    x.save();
    x.rotate(p > 0.5 ? PI : 0);
    x.beginPath();
    x.arc(0, 0, q, -PI / 2, PI / 2);
    x.ellipse(0, 0, abs(c) * q + 0.01, q, 0, PI / 2, -PI / 2, c > 0);
    x.closePath();
    x.fillStyle = pal.face;
    x.fill();
    x.restore();
    disc(x, 0, 0, q, 0, 1.2);
  };
  const face = plate((x) => {
    disc(x, 0, 0, R * 1.17, pal.left);
    wedge(x, R * 0.95, R * 1.17, 0, TAU, pal.face);
    for (const [q, l] of [
      [1.17, 2],
      [1.155, 0.6],
      [0.965, 0.6],
      [0.95, 1.6],
      [0.3, 1.2],
    ])
      ring(x, R * q, l);
    for (let i = 0; i < days; i++) {
      const a = o + (i / days) * TAU;
      if (i % 2) {
        spoke(x, a, R * 1.0, R * 1.12, 0.8);
        continue;
      }
      x.save();
      x.rotate(a);
      x.translate(R * 1.06, 0);
      x.rotate(PI / 2);
      phase(x, R * (i % 14 ? 0.046 : 0.07), (i / days) % 1);
      x.restore();
    }
    ticks(x, R * 0.92, 0, TAU, 336, 12, R * 0.03, 0.6);
    for (let q = 0.36; q < 0.92; q += 0.08) {
      x.setLineDash([2, 5]);
      x.lineWidth = 0.8;
      disc(x, 0, 0, R * q, 0, 0.8);
      x.setLineDash([]);
    }
  });
  const moon = plate((x) => {
    ball(x, R * 0.225, pal.face);
    x.globalAlpha = 0.85;
    for (let i = 0; i < 9; i++) {
      const a = r() * TAU,
        q = r() * R * 0.15,
        k = R * (0.012 + r() * 0.026);
      x.save();
      x.translate(cos(a) * q, sin(a) * q);
      disc(x, 0, 0, k, pal.face, 1.1);
      for (let j = -k; j < k; j += 2.4) {
        x.lineWidth = 0.8;
        seg(x, 0, j, sqrt(max(0, k * k - j * j)), j);
      }
      x.restore();
    }
  }, R * 0.6);
  return (ctx, t) => {
    ctx.fillStyle = pal.right;
    ctx.fillRect(0, 0, w, h);
    at(ctx, () => {
      face(ctx);
      poly(ctx, curve(R * 0.66, R * 0.2, t));
      ctx.fillStyle = pal.right;
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.stroke();
      for (let k = 1; k < 15; k++) {
        const e = k / 15;
        poly(ctx, curve(R * (0.66 - 0.35 * e), R * 0.2 * (1 - e) ** 1.4, t));
        ctx.lineWidth = 0.5 + 1.1 * (1 - e);
        ctx.stroke();
      }
      disc(ctx, 0, 0, R * 0.3, pal.left, 1.6);
      moon(ctx);
      ctx.save();
      ctx.rotate(o + t * 0.03);
      poly(ctx, [
        [R * 0.3, -R * 0.014],
        [R * 0.93, 0],
        [R * 0.3, R * 0.014],
      ]);
      ctx.fillStyle = pal.accent;
      ctx.fill();
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    });
    dust(ctx);
  };
}

/* ====================  GRAIN GRADIENTS  ==================== */
/* Each composition gives a tone from 0 (first colour) to 1 (paper) for every point. The tone is broken up with noise
   before it picks a colour, so shapes dissolve into specks. x runs 0..aspect, y runs 0..1. coarse = sample every 6th pixel. */
const FIELDS = {
  wave: {
    coarse: 6,
    make: (r, n, A) => {
      const a = (r() < 0.5 ? 0.6 : -0.6) + r() * 0.5,
        f = r() < 0.5,
        k = 1.5 + r();
      return (t) => (x, y) => {
        const u = (x - A / 2) * cos(a) + (y - 0.5) * sin(a),
          v = -(x - A / 2) * sin(a) + (y - 0.5) * cos(a);
        let e =
          v * 1.05 +
          0.24 * sin(u * k * 1.7 + t * 0.12) +
          0.17 * n(x * 1.1, y * 1.1, t * 0.05);
        if (f) e = -e;
        return 0.46 + e * 0.95;
      };
    },
  },
  eclipse: {
    make: (r, n, A) => {
      const cx = A * (0.3 + r() * 0.4),
        cy = 0.44 + r() * 0.2,
        R = 0.3 + r() * 0.07,
        b = r() * TAU;
      return (t) => {
        const lx = cos(b + t * 0.06),
          ly = sin(b + t * 0.06);
        return (x, y) => {
          const dx = x - cx,
            dy = y - cy,
            d = sqrt(dx * dx + dy * dy),
            s = (dx * lx + dy * ly) / (d + 1e-4);
          return d < R
            ? 0.03 + 0.42 * (d / R) ** 5 * (0.5 + 0.5 * s) + 0.12 * (1 - y)
            : 0.98 -
                0.86 *
                  Math.exp(-(d - R) * (4.6 - 2.6 * s)) *
                  (0.62 + 0.38 * s) -
                0.1 * y;
        };
      };
    },
  },
  dunes: {
    columns: true,
    make: (r, n, A) => {
      const K = 6,
        L = Array.from({ length: K }, (_, k) => ({
          y: 0.2 + k * 0.145 + r() * 0.05,
          a: 0.1 + r() * 0.07,
          f: 0.8 + r() * 0.9,
          o: r() * 40,
          s: r() < 0.5 ? 1 : -1,
        }));
      return (t) => (x) => {
        const e = L.map(
          (l) => l.y + l.a * n(x * l.f + l.o + t * 0.03 * l.s, l.o)
        );
        return (y) => {
          let k = K - 1;
          while (k >= 0 && y < e[k]) k--;
          if (k < 0) return 0.98 - 0.3 * smooth(-0.1, 0.36, y);
          const q = (y - e[k]) / 0.3;
          return clamp(
            0.02 +
              (1 - k / (K - 1)) * 0.3 +
              0.62 * Math.exp(-q * 3.2) * (0.62 + 0.38 * sin(x * 2.4 + k * 2)),
            0,
            1
          );
        };
      };
    },
  },
  curtain: {
    make: (r, n, A) => {
      const f = 2.5 + r() * 1.1,
        o = r() * 50,
        k = 0.05 + r() * 0.05,
        T = new Float32Array(2048);
      return (t) => {
        for (let i = 0; i < 2048; i++) {
          const x = (i / 2047) * (A + 0.6) - 0.3,
            a = n(x * f * 0.6 + o, 1.5, t * 0.05),
            b = n(x * f * 1.7 + o, 7.5, t * 0.06),
            v = (((x * f + a * 0.95 + b * 0.25) % 1) + 1) % 1;
          T[i] = v ** 1.6 * (0.8 + 0.3 * a);
        }
        return (x, y) =>
          0.03 +
          T[
            floor(
              ((x + 0.3 + k * sin(y * 2.6 + o + t * 0.07)) / (A + 0.6)) * 2047
            )
          ] *
            (0.3 + 0.85 * y);
      };
    },
  },
  strata: {
    columns: true,
    make: (r, n, A) => {
      const E = [0];
      while (E[E.length - 1] < 1.3) E.push(E[E.length - 1] + 0.09 + r() * 0.17);
      const o = r() * 40,
        T = E.map(() => [r() * 0.55, 0.35 + r() * 0.6, r() < 0.5]);
      return (t) => (x) => {
        const e = E.map(
          (q, i) =>
            q -
            0.1 +
            0.05 * n(x * 1.2 + o, i * 0.7, t * 0.05) +
            0.012 * n(x * 7, i)
        );
        return (y) => {
          let i = 1;
          while (i < e.length - 1 && y > e[i]) i++;
          const u = clamp((y - e[i - 1]) / (e[i] - e[i - 1])),
            [a, d, up] = T[i];
          return clamp(a + d * (up ? u : 1 - u) ** 1.6);
        };
      };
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
      }));
      return (t) => {
        const C = B.map((b) => [
          b.x + 0.1 * cos(t * 0.09 + b.p),
          b.y + 0.09 * sin(t * 0.11 + b.p),
          b.q * b.q,
          b.v,
        ]);
        return (x, y) => {
          let s = 0.52 + 0.1 * n(x * 1.6, y * 1.6, t * 0.04);
          for (const [u, v, q, k] of C)
            s +=
              k * 0.62 * Math.exp((-(x - u) * (x - u) - (y - v) * (y - v)) / q);
          return s;
        };
      };
    },
  },
};
const gradient = (kind) => (env) => {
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
    q = rng(seed + 5);
  for (let i = 0; i < G.length; i++) G[i] = q() + q() - 1;
  /* the first colour is the deepest; the last step runs out to paper */
  const stops = [...pal.colors, pal.back],
    lut = new Uint32Array(1024);
  for (let i = 0; i < 1024; i++) {
    const [a, b, e] = rgb(ramp(stops, i / 1023));
    lut[i] = (255 << 24) | (e << 16) | (b << 8) | a;
  }
  const dust = film(env, null, 0.9);
  return (ctx, t) => {
    const f = field(t),
      amp = env.grain * 0.36,
      z = F.coarse;
    if (F.columns)
      for (let i = 0; i < W; i++) {
        const col = f(((i + 0.5) / W) * A);
        for (let j = 0; j < H; j++) V[j * W + i] = col((j + 0.5) / H);
      }
    else if (z) {
      const M = ceil(W / z) + 2,
        N = ceil(H / z) + 2,
        C = new Float32Array(M * N);
      for (let j = 0; j < N; j++)
        for (let i = 0; i < M; i++)
          C[j * M + i] = f(((i * z) / W) * A, (j * z) / H);
      for (let j = 0, o = 0; j < H; j++) {
        const b = floor(j / z),
          v = (j % z) / z;
        for (let i = 0; i < W; i++, o++) {
          const a = b * M + floor(i / z),
            u = (i % z) / z;
          V[o] =
            (C[a] * (1 - u) + C[a + 1] * u) * (1 - v) +
            (C[a + M] * (1 - u) + C[a + M + 1] * u) * v;
        }
      }
    } else
      for (let j = 0, o = 0; j < H; j++)
        for (let i = 0; i < W; i++, o++)
          V[o] = f(((i + 0.5) / W) * A, (j + 0.5) / H);
    for (let i = 0; i < V.length; i++) {
      const e = (V[i] + G[i] * amp) * 1023;
      px[i] = lut[e < 0 ? 0 : e > 1023 ? 1023 : e | 0];
    }
    x.putImageData(d, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(c, 0, 0, w, h);
    ctx.restore();
    dust(ctx);
  };
};

/* ====================  COLLAGE  ==================== */
/* Layouts split the frame into blocks; each set brings its own drawings. A tile is { still(x, b), move(x, b, t) }, both optional. */
const LAYOUT = {
  columns: (r, w, h) => {
    const B = [],
      U = max(3, round(w / (h * 0.62)) + 1),
      v = Array.from({ length: U }, () => 0.6 + r() * 1.1),
      sum = v.reduce((a, b) => a + b);
    let x = 0;
    for (const q of v) {
      const cw = (q / sum) * w,
        k = r(),
        p = k < 0.3 ? [1] : [0.3 + r() * 0.42];
      if (p[0] < 1) p.push(1 - p[0]);
      let y = 0;
      for (const e of p) {
        B.push({ x, y, w: cw, h: e * h });
        y += e * h;
      }
      x += cw;
    }
    return B;
  },
  bands: (r, w, h) => {
    const B = [],
      N = max(3, round(h / 130)),
      v = Array.from({ length: N }, () => 0.7 + r() * 0.9),
      sum = v.reduce((a, b) => a + b);
    let y = 0;
    for (const q of v) {
      const bh = (q / sum) * h,
        k = max(2, round(w / bh / 2.3));
      let x = 0;
      const c = Array.from({ length: k }, () => 0.45 + r() * 1.5),
        s = c.reduce((a, b) => a + b);
      for (const e of c) {
        B.push({ x, y, w: (e / s) * w, h: bh });
        x += (e / s) * w;
      }
      y += bh;
    }
    return B;
  },
  squares: (r, w, h) => {
    const M = max(2, round(h / 150)),
      s = h / M,
      N = ceil(w / s),
      used = new Set(),
      B = [],
      sx = w / N;
    for (let j = 0; j < M; j++)
      for (let i = 0; i < N; i++) {
        if (used.has(i + j * 99)) continue;
        const big =
            r() < 0.3 && i + 1 < N && j + 1 < M && !used.has(i + 1 + j * 99),
          k = big ? 2 : 1;
        for (let a = 0; a < k; a++)
          for (let b = 0; b < k; b++) used.add(i + a + (j + b) * 99);
        B.push({ x: i * sx, y: j * s, w: sx * k, h: s * k });
      }
    return B;
  },
  split: (r, w, h) => {
    const B = [],
      cut = (x, y, W, H, d) => {
        if (d <= 0 || (W < 110 && H < 110)) return B.push({ x, y, w: W, h: H });
        const k = 0.34 + r() * 0.32;
        if (W > H * 1.05) {
          cut(x, y, W * k, H, d - 1);
          cut(x + W * k, y, W * (1 - k), H, d - 1);
        } else {
          cut(x, y, W, H * k, d - 1);
          cut(x, y + H * k, W, H * (1 - k), d - 1);
        }
      };
    cut(0, 0, w, h, w * h > 9e4 ? 3 : 2);
    return B;
  },
};
/* a hand-ruled line: two passes that bow a little */
const ruled = (r) => (x, a, b, c, d, lw) => {
  x.lineWidth = lw;
  const l = hypot(c - a, d - b) * 0.006 + 0.3,
    o = () => (r() - 0.5) * 2 * l;
  x.beginPath();
  x.moveTo(a + o() * 0.3, b + o() * 0.3);
  x.bezierCurveTo(
    a + (c - a) * 0.33 + o(),
    b + (d - b) * 0.33 + o(),
    a + (c - a) * 0.66 + o(),
    b + (d - b) * 0.66 + o(),
    c + o() * 0.3,
    d + o() * 0.3
  );
  x.stroke();
};
const TILES = {
  /* bench */
  rings: ({ pal }) => ({
    on: "dark",
    move: (x, b, t) => {
      const q = hypot(b.w, b.h),
        gap = 7.5;
      for (const [u, v, ph, a] of [
        [b.w * 0.26, b.h * 0.7, 0, 0.62],
        [b.w * 0.8, b.h * 0.24, 0.4, 0.5],
      ]) {
        x.strokeStyle = pal.shell;
        for (let k = 0; k * gap < q; k++) {
          const R = (k + ((t * 0.16 + ph) % 1)) * gap,
            f = 1 - R / (q * 0.86);
          if (f <= 0) break;
          x.globalAlpha = a * (0.18 + 0.82 * f);
          disc(x, u, v, R, 0, 0.6 + 2.6 * f * f);
        }
        x.globalAlpha = 1;
        disc(x, u, v, 4, pal.accent);
      }
    },
  }),
  plot: ({ pal, n, seed }) => ({
    on: "graph",
    still: (x, b) => {
      x.strokeStyle = alpha(pal.ink, 0.3);
      const s = 11;
      for (let i = 0; i * s < b.w; i++) {
        x.lineWidth = i % 5 ? 0.4 : 0.9;
        seg(x, i * s, 0, i * s, b.h);
      }
      for (let i = 0; i * s < b.h; i++) {
        x.lineWidth = i % 5 ? 0.4 : 0.9;
        seg(x, 0, b.h - i * s, b.w, b.h - i * s);
      }
    },
    move: (x, b, t) => {
      x.lineCap = "round";
      for (const [k, lw, c] of [
        [0, 3.2, pal.ink],
        [1, 2, pal.accent],
      ]) {
        x.strokeStyle = c;
        soft(
          x,
          Array.from({ length: 16 }, (_, i) => [
            (i / 15) * (b.w + 40) - 20,
            b.h *
              (0.5 +
                0.42 *
                  n(i * 0.31 + k * 7 + t * 0.06, k * 3 + (seed % 50) + 0.5)),
          ])
        );
        x.lineWidth = lw;
        x.stroke();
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
        at = (i, j) => [px * (i + 0.5), py * (j + 0.5)];
      for (let j = 1; j < M; j++)
        rule(x, 0, py * j, b.w, py * j, j % 2 ? 0.5 : 0.9);
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          const [u, v] = at(i, j);
          for (const [e, l] of [
            [1, 1],
            [0.8, 0.5],
            [0.45, 1],
          ])
            disc(x, u, v, q * e, 0, l);
          disc(x, u, v, q * 0.32, alpha(pal.ink, 0.45));
        }
      for (let k = 0; k < max(2, round(N * 0.6)); k++) {
        const [u, v] = at(floor(r() * N), floor(r() * M)),
          [a, c] = at(floor(r() * N), floor(r() * M)),
          sag = 24 + r() * b.h * 0.3;
        if (u === a) continue;
        for (const [col, l] of [
          [pal.stone, 7],
          [pal.ink, 5],
          [k % 2 ? pal.accent : pal.flat[2], 3],
        ]) {
          x.strokeStyle = col;
          x.lineCap = "round";
          x.beginPath();
          x.moveTo(u, v);
          x.bezierCurveTo(u, v + sag, a, c + sag, a, c);
          x.lineWidth = l;
          x.stroke();
          disc(x, u, v, l * 0.95, col);
          disc(x, a, c, l * 0.95, col);
        }
      }
    },
  }),
  rays: ({ rule }) => ({
    still: (x, b) => {
      const q = hypot(b.w, b.h) * 1.05;
      for (let i = 0; i <= 44; i++) {
        const a = (i / 44) * PI * 0.5,
          e = i % 2 ? 0.62 : 0.8;
        rule(
          x,
          cos(a) * q * 0.16,
          b.h - sin(a) * q * 0.16,
          cos(a) * q * e,
          b.h - sin(a) * q * e,
          i % 2 ? 0.6 : 0.9
        );
      }
      for (const e of [0.16, 0.12, 0.8, 0.83]) disc(x, 0, b.h, q * e, 0, 0.9);
    },
  }),
  /* loom */
  weave: ({ pal, r }) => ({
    on: "stone",
    still: (x, b) => {
      const s = 15,
        N = ceil(b.w / s),
        M = ceil(b.h / s),
        k = 1 + floor(r() * 3);
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          const over = (i + j * k) % 4 < 2,
            u = i * s,
            v = j * s;
          x.fillStyle = over
            ? floor(i / 4) % 3 === 1
              ? pal.accent
              : pal.ink
            : pal.shell;
          if (over) x.fillRect(u + 1.5, v, s - 3, s + 0.5);
          else x.fillRect(u, v + 1.5, s + 0.5, s - 3);
          x.strokeStyle = over ? alpha(pal.shell, 0.35) : alpha(pal.ink, 0.55);
          x.lineWidth = 0.7;
          for (const e of [0.35, 0.65])
            over
              ? seg(x, u + s * e, v, u + s * e, v + s)
              : seg(x, u, v + s * e, u + s, v + s * e);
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
        oy = (b.h - (M - 1) * s) / 2;
      for (let j = 0; j < M; j++) {
        if (j && j % 4 === 0)
          rule(x, 0, oy + (j - 0.5) * s, b.w, oy + (j - 0.5) * s, 0.8);
        for (let i = 0; i < N; i++)
          r() < 0.44
            ? disc(x, ox + i * s, oy + j * s, s * 0.3, pal.dark)
            : disc(x, ox + i * s, oy + j * s, 1.3, pal.ink);
      }
    },
  }),
  warp: ({ pal, seed }) => ({
    move: (x, b, t) => {
      const s = 6,
        N = ceil(b.w / s);
      for (let i = 0; i < N; i++) {
        const u = (i + 0.5) * s,
          up = i % 2 ? 1 : -1;
        x.strokeStyle = i % 9 === 4 ? pal.accent : pal.ink;
        x.beginPath();
        for (let k = 0; k <= 12; k++) {
          const v = (k / 12) * b.h,
            y =
              u + up * 2.6 * sin((k / 12) * PI * 3 + t * 0.4 + i * 0.09 + seed);
          k ? x.lineTo(y, v) : x.moveTo(y, v);
        }
        x.lineWidth = i % 9 === 4 ? 2.2 : 1.1;
        x.stroke();
      }
    },
  }),
  spool: ({ pal }) => ({
    on: "dark",
    move: (x, b, t) => {
      const R = min(b.w, b.h) * 0.43;
      x.translate(b.w / 2, b.h / 2);
      x.rotate(t * 0.06);
      x.strokeStyle = pal.shell;
      x.beginPath();
      for (let a = 0; a < TAU * 13; a += 0.12) {
        const q = R * (0.26 + (0.74 * a) / (TAU * 13));
        a ? x.lineTo(cos(a) * q, sin(a) * q) : x.moveTo(q, 0);
      }
      x.lineWidth = max(1.2, R * 0.03);
      x.stroke();
      disc(x, 0, 0, R * 0.2, pal.accent);
      disc(x, 0, 0, R * 0.07, pal.dark);
      for (let i = 0; i < 6; i++)
        disc(
          x,
          cos((i / 6) * TAU) * R * 0.135,
          sin((i / 6) * TAU) * R * 0.135,
          R * 0.022,
          pal.dark
        );
    },
  }),
  /* weather */
  isobars: ({ pal, n, seed }) => ({
    on: "graph",
    move: (x, b, t) => {
      const q = hypot(b.w, b.h) * 0.66;
      for (const [u, v, d, c] of [[0.36, 0.42, 3, pal.ink]])
        for (let k = 1; k < 15; k++) {
          const R = (k / 14) * q;
          soft(
            x,
            Array.from({ length: 44 }, (_, i) => {
              const a = (i / 44) * TAU,
                e =
                  R *
                  (1 +
                    0.36 *
                      n(
                        cos(a) * 1.1 + seed,
                        sin(a) * 1.1,
                        k * 0.09 + t * 0.05
                      ) *
                      min(1, k / 4));
              return [b.w * u + cos(a) * e * 1.15, b.h * v + sin(a) * e * 0.9];
            }),
            true
          );
          x.strokeStyle = k % 5 === 0 ? pal.accent : c;
          x.lineWidth = k % 5 === 0 ? 2.4 : 1;
          x.stroke();
        }
    },
  }),
  rain: ({ pal, r }) => {
    const D = Array.from({ length: 150 }, () => [r(), r(), 0.5 + r()]);
    return {
      on: "dark",
      move: (x, b, t) => {
        x.lineCap = "round";
        const N = min(150, (b.w * b.h) / 260);
        for (let i = 0; i < N; i++) {
          const [u, v, k] = D[i],
            y = ((v + t * 0.05 * k) % 1.1) * (b.h + 40) - 30,
            a = u * (b.w + 60) - y * 0.32 + 10;
          x.strokeStyle =
            i % 11 ? alpha(pal.shell, 0.35 + 0.4 * (k - 0.5)) : pal.accent;
          x.lineWidth = 1 + k;
          seg(x, a, y, a - 8 * k, y + 25 * k);
        }
      },
    };
  },
  halfsun: ({ pal, rule }) => ({
    still: (x, b) => {
      const R = min(b.w * 0.36, b.h * 0.5),
        u = b.w / 2,
        v = b.h;
      for (let i = 0; i <= 36; i++) {
        const a = PI + (i / 36) * PI;
        rule(
          x,
          u + cos(a) * R * 1.12,
          v + sin(a) * R * 1.12,
          u + cos(a) * R * (i % 2 ? 1.45 : 1.9),
          v + sin(a) * R * (i % 2 ? 1.45 : 1.9),
          i % 2 ? 0.8 : 1.3
        );
      }
      disc(x, u, v, R, pal.accent, 1.4);
      x.save();
      x.beginPath();
      x.arc(u, v, R, 0, TAU);
      x.clip();
      for (let k = 0; k < 16; k++)
        rule(
          x,
          u - R,
          v - R * (1 - (k / 16) ** 0.6),
          u + R,
          v - R * (1 - (k / 16) ** 0.6),
          0.6 + k * 0.09
        );
      x.restore();
    },
  }),
  clouds: ({ pal }) => ({
    on: "stone",
    still: (x, b) => {
      const s = clamp(b.w / 5, 34, 58);
      for (let j = -1; j < b.h / (s * 0.3) + 2; j++)
        for (let i = -1; i < b.w / s + 1; i++) {
          const u = (i + (j % 2 ? 0.5 : 0)) * s,
            v = j * s * 0.3;
          for (let k = 5; k > 0; k--) {
            x.strokeStyle = pal.ink;
            disc(
              x,
              u,
              v + s * 0.5,
              (s * 0.5 * k) / 5,
              k === 3 && (i * 7 + j * 5) % 11 === 0 ? pal.accent : pal.stone,
              k === 5 ? 1.4 : 0.8
            );
          }
        }
    },
  }),
  vanes: ({ pal, n, seed }) => ({
    move: (x, b, t) => {
      const s = 27,
        N = max(2, round(b.w / s)),
        M = max(2, round(b.h / s));
      x.lineCap = "round";
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          const a = n(i * 0.17 + seed, j * 0.17, t * 0.07) * 3.4;
          x.save();
          x.translate(((i + 0.5) / N) * b.w, ((j + 0.5) / M) * b.h);
          x.rotate(a);
          x.strokeStyle = pal.ink;
          x.lineWidth = 1.5;
          seg(x, -10, 0, 9, 0);
          seg(x, 9, 0, 4, -4);
          seg(x, 9, 0, 4, 4);
          disc(x, -10, 0, 2, (i + j) % 6 ? pal.ink : pal.accent);
          x.restore();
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
        st = (v) => [u0 + lean * sin(v * 2), b.h * (1.02 - v * 0.94)];
      soft(
        x,
        Array.from({ length: 12 }, (_, i) => st(i / 11))
      );
      x.lineWidth = 2.4;
      x.stroke();
      for (let i = 0; i < N; i++)
        for (const s of [-1, 1]) {
          const v = 0.1 + (i / N) * 0.82,
            [a, c] = st(v),
            l = L * (1.05 - v * 0.62);
          x.save();
          x.translate(a, c);
          x.rotate(s < 0 ? PI + 0.62 : -0.62);
          x.beginPath();
          x.moveTo(0, 0);
          x.quadraticCurveTo(l * 0.4, -l * 0.27, l, 0);
          x.quadraticCurveTo(l * 0.4, l * 0.27, 0, 0);
          x.fillStyle =
            (i + (s > 0)) % 4 ? pal.leaf || pal.flat[0] : pal.accent;
          x.fill();
          x.lineWidth = 1.2;
          x.stroke();
          x.clip();
          x.lineWidth = 0.7;
          seg(x, 0, 0, l, 0);
          for (let k = 1; k < 13; k++) {
            seg(x, (k / 13) * l, 0, (k / 13) * l + l * 0.12, -l * 0.2);
            seg(x, (k / 13) * l, 0, (k / 13) * l + l * 0.12, l * 0.2);
          }
          x.restore();
        }
    },
  }),
  seeds: ({ pal }) => ({
    on: "dark",
    move: (x, b, t) => {
      const R = min(b.w, b.h) * 0.46,
        N = 260;
      x.translate(b.w / 2, b.h / 2);
      x.rotate(t * 0.03);
      for (let i = 1; i < N; i++) {
        const a = i * 2.39996,
          q = R * sqrt(i / N),
          k =
            R *
            (0.012 + 0.026 * sqrt(i / N)) *
            (1 + 0.16 * sin(t * 0.5 - i * 0.05));
        disc(
          x,
          cos(a) * q,
          sin(a) * q,
          k,
          i % 13 === 0 ? pal.accent : pal.shell
        );
      }
    },
  }),
  furrows: ({ pal, r }) => ({
    still: (x, b) => {
      const f = r() < 0.5,
        k = 7;
      for (let i = -b.h; i < b.w + b.h; i += k) {
        x.beginPath();
        for (let v = 0; v <= b.h; v += 6) {
          const u = i + (f ? v : b.h - v) * 0.5 + 12 * sin(v * 0.035);
          v ? x.lineTo(u, v) : x.moveTo(u, v);
        }
        x.lineWidth = round(i / k) % 4 ? 1 : 2.6;
        x.stroke();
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
        q = min(px, py) * 0.42;
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          x.save();
          x.translate((i + 0.5) * px, (j + 0.5) * py);
          x.rotate(((i + j) % 4) * (PI / 2));
          disc(x, 0, 0, q, pal.shell, 1.4);
          x.beginPath();
          x.arc(0, 0, q, 0, PI);
          x.closePath();
          x.fillStyle = pal.flat[(i + j * 2) % 3];
          x.fill();
          x.lineWidth = 1.4;
          x.stroke();
          for (let k = 1; k < 7; k++) {
            x.lineWidth = 0.7;
            x.beginPath();
            x.arc(0, 0, (q * k) / 7, 0, PI);
            x.stroke();
          }
          for (const k of [-0.55, 0, 0.55])
            disc(x, k * q, -q * (k ? 0.3 : 0.45), q * 0.12, pal.ink);
          x.restore();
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
        py = b.h / M;
      for (let j = 0; j < M; j++) {
        x.lineWidth = 1.6;
        seg(x, 0, (j + 1) * py - 2, b.w, (j + 1) * py - 2);
        for (let i = 0; i < N; i++) {
          const u = (i + 0.5) * px,
            q = px * 0.3,
            top = j * py + py * 0.16 + q,
            lit = r() < 0.2;
          for (const [e, fill, l] of [
            [1.28, pal.shell, 1],
            [1, lit ? pal.accent : pal.dark, 1.3],
          ]) {
            x.beginPath();
            x.moveTo(u - q * e, (j + 1) * py - 5);
            x.lineTo(u - q * e, top);
            x.arc(u, top, q * e, PI, TAU);
            x.lineTo(u + q * e, (j + 1) * py - 5);
            x.closePath();
            x.fillStyle = fill;
            x.fill();
            x.lineWidth = l;
            x.stroke();
          }
          x.strokeStyle = alpha(lit ? pal.ink : pal.shell, 0.6);
          x.lineWidth = 1;
          seg(x, u, top - q, u, (j + 1) * py - 5);
          seg(x, u - q, top + q * 0.3, u + q, top + q * 0.3);
          x.strokeStyle = pal.ink;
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
        flip = (u) => (f ? u : b.w - u);
      x.beginPath();
      x.moveTo(flip(0), b.h);
      for (let i = 0; i < N; i++) {
        x.lineTo(flip(i * s), b.h - (i + 1) * k * 0.9);
        x.lineTo(flip((i + 1) * s), b.h - (i + 1) * k * 0.9);
      }
      x.lineTo(flip(b.w), b.h);
      x.closePath();
      x.fillStyle = pal.dark;
      x.fill();
      x.save();
      x.clip();
      x.strokeStyle = pal.shell;
      for (let i = 0; i < N; i++)
        for (let q = 0; q < 5; q++) {
          x.globalAlpha = 0.75 - q * 0.13;
          x.lineWidth = 1.2;
          seg(
            x,
            flip(i * s),
            b.h - (i + 1) * k * 0.9 + 3 + q * 3.4,
            flip((i + 1) * s),
            b.h - (i + 1) * k * 0.9 + 3 + q * 3.4
          );
        }
      x.restore();
    },
  }),
  bricks: ({ pal, r, rule }) => ({
    still: (x, b) => {
      const bw = 34,
        bh = 14;
      for (let j = 0; j * bh < b.h; j++)
        for (let i = -1; i * bw < b.w; i++) {
          const u = i * bw + (j % 2) * bw * 0.5,
            v = j * bh;
          if (r() < 0.16) {
            x.fillStyle = r() < 0.4 ? pal.accent : alpha(pal.ink, 0.45);
            x.fillRect(u + 1.5, v + 1.5, bw - 3, bh - 3);
          }
          if (r() < 0.3)
            for (let k = 4; k < bw; k += 4) {
              x.lineWidth = 0.6;
              seg(x, u + k, v + 2, u + k - 3, v + bh - 2);
            }
          rule(x, u, v, u, v + bh, 0.9);
        }
      for (let j = 0; j * bh < b.h; j++) rule(x, 0, j * bh, b.w, j * bh, 1);
    },
  }),
  blinds: ({ pal, seed }) => ({
    on: "dark",
    move: (x, b, t) => {
      const N = max(2, round(b.w / 34)),
        M = max(2, round(b.h / 38)),
        px = b.w / N,
        py = b.h / M;
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          const z = sin(i * 12.9 + j * 78.2 + seed) * 43758.5,
            f = z - floor(z),
            on = smooth(0.35, 0.75, 0.5 + 0.5 * sin(t * 0.3 + f * TAU * 3));
          x.fillStyle = mix(
            pal.dark,
            f < 0.25 ? pal.accent : pal.shell,
            0.12 + 0.85 * on * (f < 0.72 ? 1 : 0.1)
          );
          x.fillRect((i + 0.18) * px, (j + 0.16) * py, px * 0.64, py * 0.68);
          x.strokeStyle = alpha(pal.dark, 0.7);
          x.lineWidth = 1;
          for (let k = 1; k < 6; k++)
            seg(
              x,
              (i + 0.18) * px,
              (j + 0.16 + 0.113 * k) * py,
              (i + 0.82) * px,
              (j + 0.16 + 0.113 * k) * py
            );
        }
    },
  }),
};
const collage = (plan, kinds) => (env) => {
  const { w, h, seed, pal } = env,
    r = rng(seed),
    n = noise(seed + 1),
    B = LAYOUT[plan](r, w, h),
    tools = { pal, r, n, seed, rule: ruled(r) },
    shift = floor(r() * kinds.length);
  /* the biggest blocks carry the drawings, the rest stay flat */
  const many = plan === "columns" ? kinds.length : ceil(B.length * 0.68);
  const size = B.map((b) => [b.w * b.h * (0.8 + r() * 0.4), b])
    .sort((a, b) => b[0] - a[0])
    .map((a) => a[1]);
  size.forEach((b, i) => {
    b.k = i < many ? TILES[kinds[(i + shift) % kinds.length]](tools) : {};
  });
  /* at least one block moves */
  if (!B.some((b) => b.k.move))
    size[0].k = kinds.map((k) => TILES[k](tools)).find((k) => k.move);
  let c = floor(r() * 9),
    last = "";
  for (const b of B) {
    b.c = b.k.on ? pal[b.k.on] : pal.flat[c++ % pal.flat.length];
    if (b.c === last && !b.k.on) b.c = pal.flat[c++ % pal.flat.length];
    last = b.c;
    b.edge = floor(r() * 4);
    b.deep = 0.35 + r() * 0.5;
  }
  const inside = (x, b, f) => {
    x.save();
    x.beginPath();
    x.rect(b.x, b.y, b.w, b.h);
    x.clip();
    x.translate(b.x, b.y);
    x.strokeStyle = x.fillStyle = pal.ink;
    f();
    x.restore();
  };
  const base = layer(env, w, h, 2, (x) => {
    for (const b of B) {
      x.fillStyle = b.c;
      x.fillRect(b.x, b.y, b.w + 0.6, b.h + 0.6);
      if (b.k.still) inside(x, b, () => b.k.still(x, b));
    }
  });
  /* every block is stippled towards one of its sides */
  const dust = film(env, (S, W, H, s) => {
    for (const b of B) {
      const x1 = min(W, ceil((b.x + b.w) / s)),
        y1 = min(H, ceil((b.y + b.h) / s));
      for (let y = max(0, floor(b.y / s)); y < y1; y++)
        for (let x = max(0, floor(b.x / s)); x < x1; x++) {
          const u = (x * s - b.x) / b.w,
            v = (y * s - b.y) / b.h,
            e = [u, v, 1 - u, 1 - v][b.edge];
          S[y * W + x] = b.deep * smooth(0.25, 1.05, e);
        }
    }
  });
  return (ctx, t) => {
    ctx.drawImage(base, 0, 0, w, h);
    for (const b of B) if (b.k.move) inside(ctx, b, () => b.k.move(ctx, b, t));
    dust(ctx);
  };
};

/* ====================  THE LIST  ==================== */
export const PATTERNS = {
  cells: {
    name: "Cell",
    still: 4,
    variants: {
      tissue: {
        name: "Tissue",
        make: tissue,
        note: "Drifting cells under a ragged stain.",
      },
      leaf: {
        name: "Leaf skin",
        make: leaf,
        note: "Cells locked like a jigsaw, with pores that open and close.",
      },
      stem: {
        name: "Stem",
        make: stem,
        note: "A cut stem: a soft centre, then a ring of cells for each year.",
      },
      fibre: {
        name: "Muscle",
        make: fibre,
        note: "Long banded fibres that bend together.",
      },
      culture: {
        name: "Culture",
        make: culture,
        note: "Loose round cells in a dish, some of them dividing.",
      },
    },
    palettes: {
      Madder: {
        tissue: ["#3b0b12", "#6b1420", "#9c2430", "#c8493f", "#e58a6c"],
        wall: "#e3a48f",
        stain: "#4a0a1c",
        spot: "#c9b23a",
      },
      Kelp: {
        tissue: ["#0d2420", "#16423a", "#2a6654", "#5c9276", "#a6c49a"],
        wall: "#c3d8b4",
        stain: "#0c2f38",
        spot: "#e07a3a",
      },
      Iodine: {
        tissue: ["#3a1c06", "#6d380c", "#a45d17", "#d0903a", "#ecc67c"],
        wall: "#f6e3b6",
        stain: "#5a2408",
        spot: "#3f6f8f",
      },
      Ink: {
        tissue: ["#0e1830", "#1c2f55", "#34517f", "#6282ab", "#a9bdd3"],
        wall: "#d3deea",
        stain: "#111c46",
        spot: "#e8a13c",
      },
    },
  },
  dial: {
    name: "Dial",
    still: 9,
    variants: {
      compass: {
        name: "Compass",
        make: compass,
        note: "An engraved star. The numbers are HTTP status codes.",
      },
      astrolabe: {
        name: "Astrolabe",
        make: astrolabe,
        note: "Height and direction lines for one latitude, under a turning star net.",
      },
      gauge: {
        name: "Gauge",
        make: gauge,
        note: "A pressure gauge whose needle wanders.",
      },
      orrery: {
        name: "Orrery",
        make: orrery,
        note: "Hatched planets, each at its own speed.",
      },
      sundial: {
        name: "Sun dial",
        make: sundial,
        note: "Hour lines at their true angles, and a shadow that crosses them.",
      },
      tide: {
        name: "Tide chart",
        make: tide,
        note: "A month of high and low water, ringed by the moon's phases.",
      },
    },
    palettes: {
      Straw: {
        left: "#f7f4ea",
        right: "#ecd488",
        ink: "#1a1814",
        face: "#fbf8ee",
        accent: "#c4522b",
      },
      Rust: {
        left: "#e9ddcb",
        right: "#cf6a3f",
        ink: "#221510",
        face: "#f4eadb",
        accent: "#2f4d6e",
      },
      Slate: {
        left: "#e4e6e2",
        right: "#8ba6c0",
        ink: "#141c26",
        face: "#f2f3ee",
        accent: "#d98032",
      },
      Night: {
        left: "#1d211f",
        right: "#30453c",
        ink: "#e9e2cf",
        face: "#26302b",
        accent: "#b5552c",
      },
    },
  },
  grain: {
    name: "Grain",
    still: 9,
    variants: {
      wave: {
        name: "Wave",
        make: gradient("wave"),
        note: "One slow fold of colour that breaks up into paper.",
      },
      eclipse: {
        name: "Eclipse",
        make: gradient("eclipse"),
        note: "A dark disc, with light moving round its rim.",
      },
      dunes: {
        name: "Dunes",
        make: gradient("dunes"),
        note: "Ridges, each lit along its crest.",
      },
      curtain: {
        name: "Curtain",
        make: gradient("curtain"),
        note: "Upright folds that open and close.",
      },
      strata: {
        name: "Strata",
        make: gradient("strata"),
        note: "Uneven layers, each with its own fade.",
      },
      bloom: {
        name: "Bloom",
        make: gradient("bloom"),
        note: "Soft pools of light and dark that drift past each other.",
      },
    },
    palettes: {
      Ember: { back: "#fdf3ec", colors: ["#b8492a", "#c65a2f", "#e9a65a"] },
      Tide: { back: "#eef3f6", colors: ["#1f4b6e", "#4c86ad", "#a9cbd8"] },
      Fern: { back: "#f3f4e8", colors: ["#2f5a3c", "#7a9a52", "#d3cf86"] },
      Dusk: { back: "#f8ede9", colors: ["#5a3358", "#a9577a", "#eaa88c"] },
      Coal: { back: "#f0c987", colors: ["#1c1412", "#5b2116", "#c4522b"] },
      Lagoon: { back: "#f6e7c4", colors: ["#123c43", "#2f7f78", "#e38a4f"] },
    },
  },
  collage: {
    name: "Collage",
    still: 3,
    variants: {
      bench: {
        name: "Lab bench",
        make: collage("columns", ["rings", "plot", "board", "rays"]),
        note: "A switchboard, graph paper and two sets of ripples.",
      },
      loom: {
        name: "Loom",
        make: collage("bands", ["weave", "warp", "punch", "spool"]),
        note: "Woven cloth, threads, punched cards and spools.",
      },
      weather: {
        name: "Weather",
        make: collage("columns", [
          "isobars",
          "rain",
          "clouds",
          "halfsun",
          "vanes",
        ]),
        note: "Pressure lines, rain, cloud, a low sun and wind arrows.",
      },
      garden: {
        name: "Garden",
        make: collage("squares", ["frond", "seeds", "pods", "furrows"]),
        note: "Fronds, seed heads, pods and ploughed rows on a square grid.",
      },
      facade: {
        name: "Façade",
        make: collage("split", ["arches", "stairs", "blinds", "bricks"]),
        note: "Arches, stairs, brick and windows that light up in turn.",
      },
    },
    palettes: {
      Quarry: {
        flat: ["#6b9a63", "#b9cdc2", "#7393bd", "#c95f36", "#e2d3ae"],
        dark: "#211a17",
        graph: "#d9c7a0",
        stone: "#dcd6c8",
        shell: "#f2efe8",
        ink: "#26211c",
        accent: "#b5441f",
      },
      Harbour: {
        flat: ["#3f6f8f", "#d9cfb8", "#b8c7cf", "#e0a03c", "#7f9fb0"],
        dark: "#13202b",
        graph: "#e6ddc6",
        stone: "#c9d3d2",
        shell: "#e8f0f2",
        ink: "#16222c",
        accent: "#c4522b",
      },
      Orchard: {
        flat: ["#c4522b", "#e7c66b", "#9db08a", "#f0d9c0", "#b98a94"],
        dark: "#2a1a22",
        graph: "#efe2c2",
        stone: "#e3d2c2",
        shell: "#fbe9dc",
        ink: "#2b1b1a",
        accent: "#5f7d4c",
      },
      Graphite: {
        flat: ["#8d8a83", "#c9c5bb", "#a19d94", "#e0ddd4", "#c4522b"],
        dark: "#1a1a19",
        graph: "#d6d3c9",
        stone: "#e4e1d9",
        shell: "#f4f2ec",
        ink: "#1d1c1a",
        accent: "#c4522b",
      },
    },
  },
};

/* ====================  RUNNING IT  ==================== */
export function create({
  pattern = "cells",
  variant,
  palette,
  seed = 7,
  grain = 0.6,
  w,
  h,
  card = null,
  font = 'Georgia, "Times New Roman", serif',
  createCanvas,
}) {
  const P = PATTERNS[pattern];
  if (!P)
    throw new Error(
      `Unknown pattern "${pattern}". Use one of: ${Object.keys(PATTERNS).join(", ")}`
    );
  const V = P.variants[variant ?? Object.keys(P.variants)[0]];
  if (!V)
    throw new Error(
      `Unknown variant "${variant}". Use one of: ${Object.keys(P.variants).join(", ")}`
    );
  const pal =
    palette && typeof palette === "object"
      ? palette
      : P.palettes[palette ?? Object.keys(P.palettes)[0]];
  if (!pal)
    throw new Error(
      `Unknown palette "${palette}". Use one of: ${Object.keys(P.palettes).join(", ")}`
    );
  const canvas =
    createCanvas ||
    ((a, b) => {
      const c = document.createElement("canvas");
      c.width = a;
      c.height = b;
      return c;
    });
  const env = {
      w,
      h,
      seed: floor(seed),
      pal,
      card,
      font,
      canvas,
      grain: clamp(+grain),
    },
    paint = V.make(env);
  return {
    still: P.still,
    setGrain: (g) => {
      env.grain = clamp(+g);
    },
    frame: (ctx, t = P.still) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.clip();
      paint(ctx, t);
      ctx.restore();
    },
  };
}
