// components/ConnectorIcon.js
import { Circle, Path, Rect, Svg } from "react-native-svg";
import { connectorFamily } from "../utils/stationDisplay";

export default function ConnectorIcon({ type, size = 24, colors }) {
  const family = connectorFamily(type);
  const outline = colors?.accentDim || "#2BB673";
  const power = colors?.accentDim || "#2BB673";
  const body = colors?.surface || "#131316";
  const signal = colors?.textSecondary || "#A0A0AB";

  const shell = {
    fill: body,
    stroke: outline,
    strokeWidth: 2.2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };
  const ring = { ...shell, fill: "none", strokeWidth: 1.8 };

  if (family === "type2") {
    return (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Rect x="4.5" y="3" width="23" height="26" rx="11" {...shell} />
        <Circle cx="16" cy="13.5" r="4.6" {...ring} />
        <Circle cx="10.5" cy="7.6" r="1.6" fill={signal} />
        <Circle cx="21.5" cy="7.6" r="1.6" fill={signal} />
        <Circle cx="9.3" cy="18.5" r="1.9" fill={power} />
        <Circle cx="22.7" cy="18.5" r="1.9" fill={power} />
        <Circle cx="12.5" cy="23.8" r="1.9" fill={power} />
        <Circle cx="19.5" cy="23.8" r="1.9" fill={power} />
      </Svg>
    );
  }

  if (family === "ccs") {
    return (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Rect x="4" y="2.5" width="24" height="27" rx="9" {...shell} />
        <Path d="M4 15.5h24" {...ring} />
        <Circle cx="16" cy="9" r="3.9" {...ring} />
        <Circle cx="9.6" cy="9" r="1.4" fill={signal} />
        <Circle cx="22.4" cy="9" r="1.4" fill={signal} />
        <Circle cx="10.5" cy="22.3" r="3.6" fill={power} />
        <Circle cx="21.5" cy="22.3" r="3.6" fill={power} />
      </Svg>
    );
  }

  if (family === "chademo") {
    return (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Rect x="12" y="1.8" width="8" height="5.6" rx="2.2" {...shell} />
        <Circle cx="16" cy="18" r="11.5" {...shell} />
        <Circle cx="16" cy="18" r="3.8" {...ring} />
        <Circle cx="9.4" cy="12.5" r="2.1" fill={power} />
        <Circle cx="22.6" cy="12.5" r="2.1" fill={power} />
        <Circle cx="10" cy="23.4" r="2.1" fill={signal} />
        <Circle cx="22" cy="23.4" r="2.1" fill={signal} />
      </Svg>
    );
  }

  if (family === "type1" || family === "tesla") {
    return (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Rect x="6" y="5.5" width="20" height="23" rx="9" {...shell} />
        <Path d="M10.5 5.5V3h11v2.5" {...ring} />
        <Circle cx="11.5" cy="13" r="2.2" fill={power} />
        <Circle cx="20.5" cy="13" r="2.2" fill={power} />
        <Circle cx="11.5" cy="20.5" r="2.6" fill={signal} />
        <Circle cx="20.5" cy="20.5" r="2.6" fill={signal} />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Rect x="6.5" y="7" width="19" height="22" rx="6.5" {...shell} />
      <Path d="M11 7V4.5h10V7" {...ring} />
      <Path d="M17.6 11.2l-5.2 7.4h3.4l-1 5 5.4-7.6h-3.5z" fill={power} />
    </Svg>
  );
}
