// components/StationIllustration.js
// Hero artwork: a charging pedestal with two connector heads.
// Visibility fixes vs. the first version:
//  - outlines use textTertiary (was `border`, almost the same as the background)
//  - stronger halo + dashed ring so the focal point reads
//  - dark display screen with a big bolt, glowing status LED
//  - cables drawn as a dark sheath with an accent core
//  - heads use solid accent outlines and bigger pins
// Render it inside a card with colors.background so it has contrast
// (see `heroArt` in StationDetailScreen).
import { Circle, Ellipse, G, Path, Rect, Svg } from "react-native-svg";

export default function StationIllustration({ colors, height = 168 }) {
  const edge = colors.textTertiary;
  const panel = colors.surfaceElevated;
  const accent = colors.accent;
  const accentDim = colors.accentDim || accent;
  const signal = colors.textSecondary;

  return (
    <Svg
      width="100%"
      height={height}
      viewBox="0 0 320 180"
      preserveAspectRatio="xMidYMid meet"
    >
      {/* glow */}
      <Circle cx="160" cy="84" r="88" fill={accent} opacity={0.1} />
      <Circle cx="160" cy="84" r="58" fill={accent} opacity={0.12} />
      <Circle
        cx="160"
        cy="84"
        r="108"
        fill="none"
        stroke={colors.accentBorder}
        strokeWidth="1.5"
        strokeDasharray="3 6"
      />
      <Circle cx="52" cy="40" r="3" fill={accent} opacity={0.7} />
      <Circle cx="268" cy="34" r="2.5" fill={accent} opacity={0.6} />
      <Circle cx="286" cy="126" r="3" fill={accent} opacity={0.5} />
      <Circle cx="36" cy="116" r="2.5" fill={accent} opacity={0.5} />

      {/* ground */}
      <Ellipse cx="160" cy="153" rx="116" ry="9" fill={edge} opacity={0.22} />
      <Path
        d="M24 152h272"
        stroke={edge}
        strokeWidth="2"
        strokeLinecap="round"
        opacity={0.6}
      />

      {/* cables: dark sheath + accent core */}
      <Path
        d="M154 138C112 142 100 124 80 110"
        fill="none"
        stroke={edge}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <Path
        d="M154 138C112 142 100 124 80 110"
        fill="none"
        stroke={accent}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <Path
        d="M166 138C208 142 220 124 240 110"
        fill="none"
        stroke={edge}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <Path
        d="M166 138C208 142 220 124 240 110"
        fill="none"
        stroke={accent}
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* pedestal */}
      <Rect
        x="132"
        y="26"
        width="56"
        height="120"
        rx="16"
        fill={panel}
        stroke={edge}
        strokeWidth="2"
      />
      {/* screen */}
      <Rect
        x="141"
        y="38"
        width="38"
        height="38"
        rx="9"
        fill={colors.background}
        stroke={accent}
        strokeWidth="1.8"
      />
      <Path d="M161 42.5l-10 15h7l-2.5 11.5 11-16h-7z" fill={accent} />
      {/* status LED */}
      <Circle cx="160" cy="90" r="9" fill={accent} opacity={0.25} />
      <Circle cx="160" cy="90" r="5" fill={accent} />
      {/* card reader + vents */}
      <Rect x="146" y="104" width="28" height="4" rx="2" fill={edge} />
      <Rect
        x="146"
        y="113"
        width="18"
        height="4"
        rx="2"
        fill={edge}
        opacity={0.7}
      />
      <Rect
        x="146"
        y="122"
        width="22"
        height="4"
        rx="2"
        fill={edge}
        opacity={0.45}
      />
      {/* base */}
      <Rect
        x="124"
        y="142"
        width="72"
        height="9"
        rx="4.5"
        fill={colors.surfaceHighlight}
        stroke={edge}
        strokeWidth="1.5"
      />

      {/* CCS-style head */}
      <G transform="translate(74 98) rotate(-12)">
        <Rect
          x="-22"
          y="-20"
          width="44"
          height="40"
          rx="14"
          fill={panel}
          stroke={accentDim}
          strokeWidth="2.2"
        />
        <Path d="M-22 -2h44" stroke={accentDim} strokeWidth="1.6" />
        <Circle cx="-10.5" cy="9.5" r="6" fill={accent} />
        <Circle cx="10.5" cy="9.5" r="6" fill={accent} />
        <Circle cx="-9.5" cy="-11" r="2.6" fill={signal} />
        <Circle cx="9.5" cy="-11" r="2.6" fill={signal} />
      </G>

      {/* Type 2-style head */}
      <G transform="translate(246 98) rotate(12)">
        <Circle
          cx="0"
          cy="0"
          r="21"
          fill={panel}
          stroke={accentDim}
          strokeWidth="2.2"
        />
        <Circle cx="0" cy="0" r="6.5" fill={accent} />
        <Circle cx="-9.5" cy="-9.5" r="2.4" fill={signal} />
        <Circle cx="9.5" cy="-9.5" r="2.4" fill={signal} />
        <Circle cx="-12.5" cy="2.5" r="2.4" fill={accent} />
        <Circle cx="12.5" cy="2.5" r="2.4" fill={accent} />
        <Circle cx="-6.5" cy="12.5" r="2.4" fill={accent} />
        <Circle cx="6.5" cy="12.5" r="2.4" fill={accent} />
      </G>
    </Svg>
  );
}
