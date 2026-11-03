// MilesDial.js
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import Svg, {
  Circle,
  Defs,
  G,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";
import {
  BRAND,
  frame,
  headPos,
  LOCKUP_W,
  mix,
  PINS,
  PORT_R,
  STATIC,
  tickColor,
  TICKS,
  WK,
  WORD,
  WORDPX,
} from "./dial";

export function MilesDial({
  variant = "loader",
  theme = "dark",
  lockup = false,
  size = 200,
  glow = true,
  title = "Miles",
  autoPlay = true,
}) {
  // If autoPlay is true, we drive `t` internally using requestAnimationFrame
  const [t, setT] = useState(0);
  const requestRef = useRef();

  useEffect(() => {
    if (!autoPlay) return;

    const startTime = performance.now();
    const animate = (time) => {
      const elapsed = (time - startTime) / 1000; // Convert ms to seconds
      setT(elapsed);
      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [autoPlay]);

  const f = autoPlay ? frame(t, variant) : STATIC;
  const dark = theme === "dark";
  const ink = dark ? BRAND.cloud : BRAND.navy;

  const showLockup = lockup || (autoPlay && variant === "splash");
  const W = showLockup ? LOCKUP_W : 200;
  const pad = 40;
  const [hx, hy] = f.head === null ? [0, 0] : headPos(f.head);

  // Calculate SVG dimensions to maintain aspect ratio
  const viewBoxWidth = W + pad * 2;
  const viewBoxHeight = 280;
  const svgWidth = size * (viewBoxWidth / viewBoxHeight);
  const svgHeight = size;

  return (
    <View style={{ width: svgWidth, height: svgHeight }}>
      <Svg
        viewBox={`${-pad} ${-pad} ${viewBoxWidth} ${viewBoxHeight}`}
        width={svgWidth}
        height={svgHeight}
      >
        <Defs>
          <RadialGradient
            id="mdGlow"
            cx="100"
            cy="100"
            r="125"
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset="0" stopColor={BRAND.blue} stopOpacity="0.6" />
            <Stop offset="1" stopColor={BRAND.blue} stopOpacity="0" />
          </RadialGradient>
        </Defs>

        <G transform={`translate(${f.markX}, 0)`}>
          {glow && (
            <Circle
              cx="100"
              cy="100"
              r="125"
              fill="url(#mdGlow)"
              opacity={f.flash * 0.85}
            />
          )}

          {/* Ticks */}
          {TICKS.map((k, i) => (
            <Rect
              key={i}
              x={100 - k.w / 2}
              y={100 - 94}
              width={k.w}
              height={k.len}
              rx={k.w / 2}
              fill={tickColor(i)}
              opacity={f.ticks[i]}
              transform={`rotate(${k.a} 100 100)`}
            />
          ))}

          {/* Head (Amber Dot) */}
          {f.head !== null && (
            <Circle
              cx={hx}
              cy={hy}
              r={6.6}
              fill={BRAND.amber}
              opacity={f.headOp}
            />
          )}

          {/* Port */}
          <G
            transform={`translate(100, 100) scale(${f.portScale}) translate(-100, -100)`}
            opacity={f.port}
          >
            <Circle
              cx="100"
              cy="100"
              r={PORT_R}
              fill="none"
              stroke={ink}
              strokeWidth="7"
            />
            {PINS.map(([x, y, r], i) => (
              <Circle
                key={i}
                cx={100 + x}
                cy={100 + y}
                r={r * (1 + 0.12 * f.flash)}
                fill={i >= 5 ? mix(ink, BRAND.cyan, f.flash) : ink}
              />
            ))}
          </G>
        </G>

        {/* Wordmark */}
        {showLockup && (
          <G
            transform={`translate(${WORDPX.x}, ${WORDPX.baseline}) scale(${WK}, ${-WK})`}
          >
            {WORD.letters.map((L, k) => (
              <Path
                key={k}
                d={L.d}
                fill={ink}
                // Combine the static X offset and the animated Y-drop offset into a single transform string
                transform={`translate(${L.x}, ${(1 - f.letters[k]) * -60})`}
                opacity={f.letters[k]}
              />
            ))}
            <Circle
              cx={WORD.dot.x}
              cy={WORD.dot.top - WORD.dot.r * 0.15}
              r={WORD.dot.r * 0.9 * f.iDot}
              fill={BRAND.amber}
            />
          </G>
        )}
      </Svg>
    </View>
  );
}

export default MilesDial;
