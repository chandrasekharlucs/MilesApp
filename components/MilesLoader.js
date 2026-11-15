// components/MilesLoader.jsx
// Logo-reveal loader built from the traced Miles logo (constants/logoPaths.js).
// 1) bolt dot assembles from 3 pills, settles at the full stop
// 2) M-i-l-e-s are "written" stroke by stroke (directional pen wipes)
// 3) i-dot drops in, bubble pops from the bolt, cursive "ev" is written
// 4) everything un-writes and the loop restarts.
//
// PERFORMANCE: ONE Animated.Value drives plain Views via interpolation. Only
// transform + opacity, all on the native driver. Nothing animates inside <Svg>,
// so the JS thread stays idle (important while the app is booting).
// LAYOUT: centres itself in its parent (fills it, centres the logo).
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from "react-native-svg";
import { LOGO } from "../constants/logoPaths";
import { useTheme } from "../hooks/useTheme";

const TOTAL = 8200; // ms per loop
const E = {
  out: Easing.bezier(0.2, 0.8, 0.2, 1),
  io: Easing.bezier(0.65, 0, 0.25, 1),
  wr: Easing.bezier(0.45, 0.05, 0.25, 1), // smooth, pen-like
  in: Easing.bezier(0.5, 0, 0.9, 0.4),
  pop: Easing.bezier(0.34, 1.25, 0.64, 1), // gentle, no cartoon overshoot
  expo: Easing.bezier(0.16, 1, 0.3, 1), // classic smooth ease-out for the letter rise
  sink: Easing.bezier(0.7, 0, 0.84, 0),
};
function track(frames) {
  const inp = [],
    out = [];
  frames.forEach(([t, v, e], i) => {
    const n = frames[i + 1];
    if (!n || !e) {
      inp.push(t / TOTAL);
      out.push(v);
      return;
    }
    for (let k = 0; k < 10; k++) {
      const u = k / 10;
      inp.push((t + (n[0] - t) * u) / TOTAL);
      out.push(v + (n[1] - v) * E[e](u));
    }
  });
  if (inp[0] > 0) {
    inp.unshift(0);
    out.unshift(out[0]);
  }
  if (inp[inp.length - 1] < 1) {
    inp.push(1);
    out.push(out[out.length - 1]);
  }
  return { inputRange: inp, outputRange: out, extrapolate: "clamp" };
}
const mix = (hex, to, a) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [r, g, b] = p(hex).map((c, i) => Math.round(c + (p(to)[i] - c) * a));
  return `rgb(${r},${g},${b})`;
};

const { frame: F, letters, idot, ev, dot } = LOGO;
const [DX, DY] = dot.c;
const R = dot.r;
const order = ["M", "i", "l", "e", "s"];

export default function MilesLoader({ width }) {
  // default: 50% of screen width, max 200 (compact, professional)
  const { colors } = useTheme();
  const win = useWindowDimensions();
  const W = width ?? Math.min(win.width * 0.5, 200);
  const [reduce, setReduce] = useState(false);
  const t = useRef(new Animated.Value(0)).current;
  const k = W / F.w;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce);
  }, []);
  useEffect(() => {
    if (reduce) return;
    t.setValue(0);
    const loop = Animated.loop(
      Animated.timing(t, {
        toValue: 1,
        duration: TOTAL,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [reduce, t]);

  const A = (frames, fin) => (reduce ? fin : t.interpolate(track(frames)));
  const X = (x) => (x - F.ox) * k;
  const Y = (y) => (y - F.oy) * k;
  const S = useMemo(
    () => [
      mix(colors.accent, "#FFFFFF", 0.45),
      colors.accent,
      colors.accentDim,
    ],
    [colors],
  );

  // ---- bolt dot -------------------------------------------------------------
  const SA = 3.4,
    CXc = F.ox + F.w / 2,
    CYc = F.oy + F.h / 2;
  const dotG = {
    transform: [
      {
        translateX: A(
          [
            [0, (CXc - DX) * k],
            [1750, (CXc - DX) * k, "io"],
            [2400, 0],
          ],
          0,
        ),
      },
      {
        translateY: A(
          [
            [0, (CYc - DY) * k],
            [1750, (CYc - DY) * k, "io"],
            [2400, 0],
          ],
          0,
        ),
      },
      {
        scale: A(
          [
            [0, SA],
            [1750, SA, "io"],
            [2400, 1],
            [6900, 1, "in"],
            [8200, 0],
          ],
          1,
        ),
      },
    ],
  };
  const dxs = [-3.8 * R * k, 0, 3.8 * R * k],
    dys = [-0.4 * R * k, 0, 0.4 * R * k];
  const slice = (i) => ({
    opacity: A(
      [
        [200, 0],
        [201, 1],
        [7800, 1],
      ],
      1,
    ),
    transform: [
      {
        translateX: A(
          [
            [0, dxs[i]],
            [1000, dxs[i], "io"],
            [1450, 0],
          ],
          0,
        ),
      },
      {
        translateY: A(
          [
            [0, dys[i]],
            [1000, dys[i], "io"],
            [1450, 0],
          ],
          0,
        ),
      },
      {
        scaleX: A(
          [
            [200, 0.1],
            [450, 0.35, "out"],
            [850, 1.5, "io"],
            [1000, 1.5, "io"],
            [1450, 1],
          ],
          1,
        ),
      },
      {
        scaleY: A(
          [
            [200, 0.1],
            [450, 0.35, "out"],
            [850, 1, "io"],
            [1450, 1],
          ],
          1,
        ),
      },
    ],
  });
  const bolt = {
    opacity: A(
      [
        [1450, 0],
        [1451, 1],
        [7800, 1],
      ],
      1,
    ),
    transform: [
      {
        scale: A(
          [
            [1450, 0.05],
            [1750, 1, "pop"],
            [7800, 1],
          ],
          1,
        ),
      },
    ],
  };

  // ---- letters rise from below the baseline mask: smooth expo-out, soft fade ----
  const riseLetter = (key, i) => {
    const [x0, y0, x1, y1] = letters[key].box;
    const hide = (F.base - y0 + 30) * k;
    const a = 1900 + i * 70,
      b = 6300 + (4 - i) * 60;
    return (
      <Animated.View
        key={key}
        style={[
          box(x0, y0, x1, y1),
          {
            opacity: A(
              [
                [a, 0],
                [a + 380, 1],
                [b + 120, 1],
                [b + 450, 0],
              ],
              1,
            ),
            transform: [
              {
                translateY: A(
                  [
                    [0, hide],
                    [a, hide, "expo"],
                    [a + 800, 0],
                    [b, 0, "sink"],
                    [b + 480, hide],
                  ],
                  0,
                ),
              },
            ],
          },
        ]}
      >
        <Svg
          width="100%"
          height="100%"
          viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`}
        >
          <Path
            d={letters[key].d}
            fill={colors.textPrimary}
            fillRule="evenodd"
          />
        </Svg>
      </Animated.View>
    );
  };

  const dropH = 420 * k;
  const iDotStyle = {
    opacity: A(
      [
        [0, 0],
        [2900, 0],
        [2901, 1],
        [6699, 1],
        [6700, 0],
      ],
      1,
    ),
    transform: [
      {
        translateY: A(
          [
            [0, -dropH],
            [2900, -dropH, "in"],
            [3160, 0, "expo"],
            [3300, -26 * k, "out"],
            [3440, 0, "in"],
            [3500, 0],
            [6300, 0, "sink"],
            [6700, -dropH],
          ],
          0,
        ),
      },
    ],
  };

  // ---- bubble + cursive "ev" ------------------------------------------------
  const [ex0, ey0, ex1, ey1] = ev.box;
  const evW = (ex1 - ex0 + 24) * k,
    evH = (ey1 - ey0 + 24) * k;
  const tx = (ex0 + ex1) / 2 - DX,
    ty = (ey0 + ey1) / 2 - DY;
  const bs = 50 * k;
  const bubble = {
    opacity: A(
      [
        [3950, 0],
        [4050, 1],
        [4550, 0.9],
        [4670, 0],
      ],
      0,
    ),
    transform: [
      {
        translateX: A(
          [
            [3950, 0],
            [4050, 0, "out"],
            [4300, 160 * k, "io"],
            [4550, tx * k, "out"],
            [4670, tx * k],
          ],
          0,
        ),
      },
      {
        translateY: A(
          [
            [3950, 0],
            [4050, 0, "out"],
            [4300, (ty / 2) * k, "io"],
            [4550, ty * k, "out"],
            [4670, ty * k],
          ],
          0,
        ),
      },
      {
        scale: A(
          [
            [3950, 0.3],
            [4050, 0.7, "out"],
            [4300, 1.8, "io"],
            [4550, 2.8, "out"],
            [4670, 4.6],
          ],
          0,
        ),
      },
    ],
  };
  const d = A(
    [
      [4600, 0],
      [5700, evW, "wr"],
      [8200, evW],
    ],
    evW,
  );
  const evOuter = {
    opacity: A(
      [
        [0, 0],
        [4601, 1],
        [6600, 1, "in"],
        [6950, 0],
      ],
      1,
    ),
    transform: [{ translateX: reduce ? 0 : Animated.subtract(d, evW) }],
  };
  const evInner = {
    transform: [{ translateX: reduce ? 0 : Animated.subtract(evW, d) }],
  };
  const tipPts = ev.tip,
    N = tipPts.length - 1,
    tipSize = 22 * k;
  const tipFrames = (idx) =>
    tipPts.map((p, j) => [
      4600 + (1100 * j) / N,
      (p[idx] - (idx ? ey0 - 12 : ex0 - 12)) * k - tipSize / 2,
    ]);
  const tip = {
    opacity: A(
      [
        [4599, 0],
        [4600, 1],
        [5700, 1],
        [5900, 0],
      ],
      0,
    ),
    transform: [
      { translateX: A(tipFrames(0), 0) },
      { translateY: A(tipFrames(1), 0) },
    ],
  };

  const box = (x0, y0, x1, y1) => ({
    position: "absolute",
    left: X(x0),
    top: Y(y0),
    width: (x1 - x0) * k,
    height: (y1 - y0) * k,
  });
  const c = idot.c;

  return (
    <View
      pointerEvents="none"
      accessibilityRole="progressbar"
      accessibilityLabel="Loading Miles"
      style={[
        StyleSheet.absoluteFill,
        { alignItems: "center", justifyContent: "center" },
      ]}
    >
      <View style={{ width: W, height: F.h * k }}>
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: W,
            height: Y(F.base + 2),
            overflow: "hidden",
          }}
        >
          {order.map((key, i) => riseLetter(key, i))}
        </View>

        <Animated.View
          style={[
            box(c[0] - c[2], c[1] - c[2], c[0] + c[2], c[1] + c[2]),
            iDotStyle,
          ]}
        >
          <Svg
            width="100%"
            height="100%"
            viewBox={`${c[0] - c[2]} ${c[1] - c[2]} ${2 * c[2]} ${2 * c[2]}`}
          >
            <Circle cx={c[0]} cy={c[1]} r={c[2]} fill={colors.textPrimary} />
          </Svg>
        </Animated.View>

        <Animated.View style={[box(DX - R, DY - R, DX + R, DY + R), dotG]}>
          {[0, 1, 2].map((i) => (
            <Animated.View key={i} style={[StyleSheet.absoluteFill, slice(i)]}>
              <Svg
                width="100%"
                height="100%"
                viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`}
              >
                <Defs>
                  <ClipPath id={`s${i}`}>
                    <Rect
                      x={-R - 1}
                      y={i === 0 ? -R - 1 : i === 1 ? -R / 3 : R / 3}
                      width={2 * R + 2}
                      height={i === 1 ? (2 * R) / 3 : (2 * R) / 3 + 1}
                    />
                  </ClipPath>
                </Defs>
                <G clipPath={`url(#s${i})`}>
                  <Circle r={R} fill={S[i]} />
                </G>
              </Svg>
            </Animated.View>
          ))}
          <Animated.View style={[StyleSheet.absoluteFill, bolt]}>
            <Svg
              width="100%"
              height="100%"
              viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`}
            >
              <G transform={`translate(${-DX} ${-DY})`}>
                <Path
                  d={dot.bolt}
                  fill={colors.background}
                  fillRule="evenodd"
                />
              </G>
            </Svg>
          </Animated.View>
        </Animated.View>

        <Animated.View
          style={[
            {
              position: "absolute",
              left: X(DX) - bs / 2,
              top: Y(DY) - bs / 2,
              width: bs,
              height: bs,
              borderRadius: bs / 2,
              borderWidth: 1.5,
              borderColor: colors.accent,
              backgroundColor: colors.accentMuted,
            },
            bubble,
          ]}
        />

        <Animated.View
          style={[
            {
              position: "absolute",
              left: X(ex0 - 12),
              top: Y(ey0 - 12),
              width: evW,
              height: evH,
              overflow: "hidden",
            },
            evOuter,
          ]}
        >
          <Animated.View style={[StyleSheet.absoluteFill, evInner]}>
            <Svg
              width="100%"
              height="100%"
              viewBox={`${ex0 - 12} ${ey0 - 12} ${ex1 - ex0 + 24} ${ey1 - ey0 + 24}`}
            >
              <Path d={ev.d} fill={colors.accent} fillRule="evenodd" />
            </Svg>
            <Animated.View
              style={[
                {
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: tipSize,
                  height: tipSize,
                  borderRadius: tipSize / 2,
                  backgroundColor: colors.accent,
                  shadowColor: colors.accent,
                  shadowOpacity: 0.9,
                  shadowRadius: tipSize / 2,
                  shadowOffset: { width: 0, height: 0 },
                },
                tip,
              ]}
            />
          </Animated.View>
        </Animated.View>
      </View>
    </View>
  );
}
