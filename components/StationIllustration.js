// components/StationIllustration.js
// Photo-free hero artwork: a charging pedestal with two connector heads.
// Built only from the app's theme colours, so it works in light and dark mode.
import { Circle, Ellipse, G, Path, Rect, Svg } from "react-native-svg";

export default function StationIllustration({ colors, height = 168 }) {
  const stroke = colors.border;
  const panel = colors.surfaceElevated;
  const accent = colors.accent;

  return (
    <Svg
      width="100%"
      height={height}
      viewBox="0 0 320 180"
      preserveAspectRatio="xMidYMid meet"
    >
      {/* soft halo */}
      <Circle cx="160" cy="82" r="76" fill={accent} opacity={0.07} />
      <Circle
        cx="160"
        cy="82"
        r="104"
        fill="none"
        stroke={stroke}
        strokeWidth="1"
        opacity={0.7}
      />
      <Circle cx="56" cy="42" r="2.5" fill={accent} opacity={0.4} />
      <Circle cx="264" cy="36" r="2" fill={accent} opacity={0.35} />
      <Circle cx="284" cy="128" r="2.5" fill={accent} opacity={0.3} />
      <Circle cx="38" cy="118" r="2" fill={accent} opacity={0.3} />

      {/* ground */}
      <Ellipse cx="160" cy="152" rx="112" ry="10" fill={stroke} opacity={0.5} />
      <Path d="M28 152h264" stroke={stroke} strokeWidth="2" opacity={0.8} />

      {/* cables */}
      <Path
        d="M156 138C112 140 100 122 78 108"
        fill="none"
        stroke={colors.accentBorder}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <Path
        d="M164 138C208 140 222 122 244 108"
        fill="none"
        stroke={colors.accentBorder}
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* pedestal */}
      <Rect
        x="135"
        y="28"
        width="50"
        height="116"
        rx="15"
        fill={panel}
        stroke={stroke}
        strokeWidth="1.5"
      />
      <Rect
        x="143"
        y="40"
        width="34"
        height="32"
        rx="8"
        fill={colors.accentMuted}
        stroke={colors.accentBorder}
        strokeWidth="1"
      />
      <Path
        d="M162 44l-8 12h5.5l-2 9 8.5-12h-5.5z"
        fill={accent}
        opacity={0.95}
      />
      <Circle cx="160" cy="88" r="5" fill={accent} />
      <Rect x="148" y="102" width="24" height="3" rx="1.5" fill={stroke} />
      <Rect x="148" y="110" width="16" height="3" rx="1.5" fill={stroke} />
      <Rect
        x="128"
        y="142"
        width="64"
        height="8"
        rx="4"
        fill={colors.surfaceHighlight}
      />

      {/* CCS2-style head */}
      <G transform="translate(76 98) rotate(-12)">
        <Rect
          x="-21"
          y="-19"
          width="42"
          height="38"
          rx="13"
          fill={panel}
          stroke={colors.accentBorder}
          strokeWidth="1.5"
        />
        <Path d="M-21 -2h42" stroke={stroke} strokeWidth="1.2" />
        <Circle cx="-10" cy="9" r="5" fill={accent} opacity={0.85} />
        <Circle cx="10" cy="9" r="5" fill={accent} opacity={0.85} />
        <Circle cx="-9" cy="-10" r="2" fill={colors.textTertiary} />
        <Circle cx="9" cy="-10" r="2" fill={colors.textTertiary} />
      </G>

      {/* Type 2-style head */}
      <G transform="translate(244 98) rotate(12)">
        <Circle
          cx="0"
          cy="0"
          r="20"
          fill={panel}
          stroke={colors.accentBorder}
          strokeWidth="1.5"
        />
        <Circle cx="0" cy="0" r="6" fill={accent} opacity={0.75} />
        <Circle cx="-9" cy="-9" r="2" fill={colors.textTertiary} />
        <Circle cx="9" cy="-9" r="2" fill={colors.textTertiary} />
        <Circle cx="-12" cy="2" r="2" fill={accent} opacity={0.8} />
        <Circle cx="12" cy="2" r="2" fill={accent} opacity={0.8} />
        <Circle cx="-6" cy="12" r="2" fill={colors.textTertiary} />
        <Circle cx="6" cy="12" r="2" fill={colors.textTertiary} />
      </G>
    </Svg>
  );
}
