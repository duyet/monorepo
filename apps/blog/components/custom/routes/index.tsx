import "./style.css";

/**
 * A drawing made by code: many routes come in, meet at one gateway, and a few
 * go out. The seed is fixed, so it is the same picture every time. Colours
 * come from the `--ar-*` variables of the post that shows it.
 */
const SEED = 2026;
const WIDTH = 1060;
const HEIGHT = 380;
const GATE = { x: 560, y: HEIGHT / 2, r: 58 };
const ROUTES = 58;

const TONES = ["ink", "ink", "ink", "sage", "sage", "pale", "clay"];
const EXITS = [
  { x: 836, y: 62, r: 25, tone: "pale" },
  { x: 948, y: 128, r: 36, tone: "sage" },
  { x: 822, y: 198, r: 19, tone: "clay" },
  { x: 962, y: 252, r: 27, tone: "hatch" },
  { x: 844, y: 318, r: 30, tone: "sage" },
];

/** mulberry32: small, seeded, and the same on every machine. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (n: number) => Math.round(n * 10) / 10;

function drawRoutes() {
  const random = seeded(SEED);
  return Array.from({ length: ROUTES }, (_, i) => {
    const t = (i + 0.5) / ROUTES;
    const x = round(24 + random() ** 1.4 * 330);
    const y = round(16 + t * (HEIGHT - 32) + (random() - 0.5) * 9);
    // Routes keep their order as they squeeze in, so they rarely cross.
    const angle = (t - 0.5) * Math.PI * 0.86;
    const endX = round(GATE.x - Math.cos(angle) * (GATE.r + 9));
    const endY = round(GATE.y + Math.sin(angle) * (GATE.r + 9));
    const bend = x + (endX - x) * (0.42 + random() * 0.2);
    const wave = (random() - 0.5) * 26;
    const pull = GATE.y + (endY - GATE.y) * 1.5;
    return {
      key: i,
      tone: TONES[Math.floor(random() * TONES.length)],
      heavy: random() > 0.8,
      x,
      y,
      r: round(2 + random() ** 3 * 5),
      d: `M${x} ${y}C${round(bend)} ${round(y + wave)} ${round(endX - 95)} ${round(pull)} ${endX} ${endY}`,
    };
  });
}

function drawExits() {
  return EXITS.map((exit, i) => {
    const angle = ((i - 2) / 2) * Math.PI * 0.3;
    const x = round(GATE.x + Math.cos(angle) * (GATE.r + 9));
    const y = round(GATE.y + Math.sin(angle) * (GATE.r + 9));
    const end = exit.x - exit.r - 7;
    return {
      ...exit,
      d: `M${x} ${y}C${x + 95} ${round(y + (y - GATE.y) * 0.7)} ${end - 90} ${exit.y} ${end} ${exit.y}`,
    };
  });
}

const routes = drawRoutes();
const exits = drawExits();

export default function Routes() {
  return (
    <svg
      className="routes-art"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Many thin routes meeting at one gateway, and a few going out"
    >
      <defs>
        <pattern
          id="routes-hatch"
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path className="is-hatch-line" d="M0 0V5" />
        </pattern>
      </defs>
      {routes.map((route) => (
        <g
          key={route.key}
          className={`is-${route.tone}${route.heavy ? " is-heavy" : ""}`}
        >
          <path className="is-line" d={route.d} />
          <circle cx={route.x} cy={route.y} r={route.r} />
        </g>
      ))}
      {exits.map((exit) => (
        <g key={exit.y} className={`is-${exit.tone}`}>
          <path className="is-line is-exit" d={exit.d} />
          <circle
            cx={exit.x}
            cy={exit.y}
            r={exit.r}
            style={
              exit.tone === "hatch" ? { fill: "url(#routes-hatch)" } : undefined
            }
          />
        </g>
      ))}
      <circle className="is-gate" cx={GATE.x} cy={GATE.y} r={GATE.r} />
      <circle
        className="is-gate-ring"
        cx={GATE.x}
        cy={GATE.y}
        r={GATE.r - 15}
      />
      <circle
        className="is-gate-core"
        cx={GATE.x}
        cy={GATE.y}
        r={GATE.r - 30}
      />
    </svg>
  );
}
