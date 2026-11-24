// components/ConnectorIcon.js
// Small vector plug glyphs. No images: these stay crisp in both themes and
// make each connector standard recognisable at a glance.
import { Circle, Path, Rect, Svg } from "react-native-svg";
import { connectorFamily } from "../utils/stationDisplay";

export default function ConnectorIcon({ type, size = 24, colors }) {
  const family = connectorFamily(type);
  const accent = colors?.accent || "#3DDC84";
  const muted = colors?.textTertiary || "#65656F";
  const line = colors?.accentBorder || accent;
  const common = {
    fill: "none",
    stroke: line,
    strokeWidth: 1.6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  if (family === "type2") {
    return (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Rect x="6" y="3.5" width="20" height="25" rx="9.5" {...common} />
        <Circle cx="16" cy="13" r="4.3" {...common} />
        <Circle cx="11" cy="7.8" r="1.25" fill={muted} />
        <Circle cx="21" cy="7.8" r="1.25" fill={muted} />
        <Circle cx="9.9" cy="18" r="1.25" fill={accent} />
        <Circle cx="22.1" cy="18" r="1.25" fill={accent} />
        <Circle cx="12.7" cy="23" r="1.25" fill={muted} />
        <Circle cx="19.3" cy="23" r="1.25" fill={muted} />
      </Svg>
    );
  }

  if (family === "ccs") {
    return (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Rect x="5" y="2.5" width="22" height="27" rx="8" {...common} />
        <Path d="M5 15.5h22" {...common} opacity={0.65} />
        <Circle cx="16" cy="9" r="3.7" {...common} />
        <Circle cx="10.3" cy="9" r="1.1" fill={muted} />
        <Circle cx="21.7" cy="9" r="1.1" fill={muted} />
        <Circle cx="10.8" cy="22" r="3.3" fill={accent} opacity={0.9} />
        <Circle cx="21.2" cy="22" r="3.3" fill={accent} opacity={0.9} />
      </Svg>
    );
  }

  if (family === "chademo") {
    return (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Rect x="12.5" y="2" width="7" height="5" rx="2" {...common} />
        <Circle cx="16" cy="18" r="11" {...common} />
        <Circle cx="16" cy="18" r="3.6" {...common} />
        <Circle cx="9.4" cy="12.5" r="1.7" fill={accent} />
        <Circle cx="22.6" cy="12.5" r="1.7" fill={accent} />
        <Circle cx="10" cy="23" r="1.7" fill={muted} />
        <Circle cx="22" cy="23" r="1.7" fill={muted} />
      </Svg>
    );
  }

  if (family === "type1" || family === "tesla") {
    return (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Rect x="7" y="5" width="18" height="23" rx="8" {...common} />
        <Path d="M11 5V3.5h10V5" {...common} />
        <Circle cx="12" cy="13" r="1.8" fill={accent} />
        <Circle cx="20" cy="13" r="1.8" fill={accent} />
        <Circle cx="12" cy="20" r="2.4" fill={muted} />
        <Circle cx="20" cy="20" r="2.4" fill={muted} />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Rect x="7.5" y="7" width="17" height="21" rx="5.5" {...common} />
      <Path d="M11.5 7V5.2h9V7" {...common} />
      <Path
        d="M17.4 11.2l-4.9 7h3.2l-1 4.8 5.1-7.3h-3.3z"
        fill={accent}
        opacity={0.9}
      />
    </Svg>
  );
}
