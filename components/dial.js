// Miles "Range Dial": an odometer ring of ticks (each tick = a mile; lit ticks = charge) around an EV charging port.
import WORD from "./word.json";
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const easeInOut = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const easeBack = (t) =>
  1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);
const fract = (v) => v - Math.floor(v);
const r2 = (v) => Math.round(v * 100) / 100;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (c1, c2, t) => {
  const a = hex(c1),
    b = hex(c2);
  return (
    "#" +
    a
      .map((v, i) =>
        Math.round(lerp(v, b[i], t))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
};

export const BRAND = {
  violet: "#8B5CF6",
  blue: "#3B82F6",
  cyan: "#22D3EE",
  amber: "#FFC53D",
  navy: "#0A1128",
  cloud: "#F4F7FF",
};
export const N = 30,
  START = 220,
  SWEEP = 280;
export const ANGLE = (i) => START + (SWEEP * i) / (N - 1);
export const tickColor = (i) => {
  const u = i / (N - 1);
  return u < 0.5
    ? mix(BRAND.violet, BRAND.blue, u * 2)
    : mix(BRAND.blue, BRAND.cyan, (u - 0.5) * 2);
};
export const TICKS = Array.from({ length: N }, (_, i) => {
  const major = i % 5 === 0 || i === N - 1;
  return { a: ANGLE(i), len: major ? 33 : 24, w: major ? 10 : 8.2 };
});
export const headPos = (a) => {
  const r = 99,
    th = (a * Math.PI) / 180;
  return [100 + r * Math.sin(th), 100 - r * Math.cos(th)];
};
// charging-port face: pins as [x, y, r]
export const PINS = [
  [0, -28, 4.8],
  [-21, -16, 4.8],
  [21, -16, 4.8],
  [-29, 6, 4.8],
  [29, 6, 4.8],
  [-14, 26, 7.8],
  [14, 26, 7.8],
];
export const PORT_R = 47;

// word geometry in px: x-height 74 px
export const WK = 74 / WORD.xh;
export const WORDPX = { x: 232, baseline: 137, width: WORD.width * WK };
export const LOCKUP_W = Math.ceil(WORDPX.x + WORDPX.width + 12);

export const LOOP = 2.6;
export function frame(t, variant = "loader") {
  const f = {
    ticks: Array(N).fill(1),
    head: null,
    headOp: 0,
    flash: 0,
    port: 1,
    markX: 0,
    letters: WORD.letters.map(() => 1),
    iDot: 1,
    lockup: variant === "splash",
    portScale: 1,
  };
  const sweep = (p) => {
    // p 0..1 → ticks lit with a comet trail
    const hp = easeInOut(p) * (N - 1 + 6);
    f.ticks = TICKS.map((_, i) => {
      const d = hp - i;
      if (d < 0) return 0.14;
      const trail = Math.min(1, d / 7);
      return r2(lerp(1, 0.62, trail));
    });
    f.head = ANGLE(clamp(hp, 0, N - 1) * 1);
    f.headIdx = clamp(hp, 0, N - 1);
    f.head = START + (SWEEP * clamp(hp, 0, N - 1)) / (N - 1);
    f.headOp = r2(p <= 0 ? 0 : p >= 0.999 ? 1 : 1);
  };
  if (variant === "loader") {
    const ph = fract(t / LOOP);
    if (ph < 0.62) sweep(ph / 0.62);
    else {
      f.ticks = Array(N).fill(1);
      f.head = START + SWEEP;
      f.headOp = 1;
      const fp = (ph - 0.62) / 0.2;
      f.flash = r2(fp > 0 && fp < 1 ? Math.sin(Math.PI * fp) : 0);
      if (ph > 0.84) {
        const o = 1 - (ph - 0.84) / 0.16;
        f.ticks = f.ticks.map((v) => r2(lerp(0.14, v, o)));
        f.headOp = r2(o);
      }
    }
    f.port = r2(
      0.55 +
        0.45 *
          (ph < 0.62
            ? ph / 0.62
            : ph < 0.84
              ? 1
              : 1 - ((ph - 0.84) / 0.16) * 0.45),
    );
  } else {
    f.portScale = Math.max(0, easeBack(seg(t, 0.1, 0.6)));
    if (t < 1.7) sweep(seg(t, 0.5, 1.7));
    else {
      f.ticks = Array(N).fill(1);
      f.head = START + SWEEP;
      f.headOp = 1;
    }
    const fp = (t - 1.7) / 0.55;
    f.flash = r2(fp > 0 && fp < 1 ? Math.sin(Math.PI * fp) : 0);
    f.port = r2(0.55 + 0.45 * seg(t, 0.5, 1.7));
    f.markX = r2(lerp(220, 0, easeInOut(seg(t, 2.2, 2.95))));
    f.letters = WORD.letters.map((_, k) =>
      r2(easeOut(seg(t, 2.45 + 0.08 * k, 2.95 + 0.08 * k))),
    );
    f.iDot = Math.max(0, r2(easeBack(seg(t, 3.0, 3.35))));
  }
  return f;
}
export const STATIC = {
  ...frame(0, "loader"),
  ticks: Array(N).fill(1),
  head: START + SWEEP,
  headOp: 1,
  flash: 0,
  port: 1,
  markX: 0,
  letters: WORD.letters.map(() => 1),
  iDot: 1,
  lockup: false,
  portScale: 1,
};
export { WORD };
