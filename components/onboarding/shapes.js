// Flat-illustration building blocks (react-native-svg). Style: bold colour blocks + navy outlines, inspired by
// handlebar-POV, low-poly city and outlined-vehicle illustrations. Everything is vector, so it is crisp on any screen.
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  Polygon,
  Rect,
  Stop,
  Text as SvgText,
} from "react-native-svg";
export {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  Polygon,
  Rect,
  Stop,
  Svg,
  SvgText,
};

export const P = {
  ink: "#1D2B3C",
  cream: "#FDF1DA",
  peach: "#FBD9A6",
  sand: "#F6C48A",
  orange: "#F58A3C",
  orangeD: "#DD6F25",
  yellow: "#FFC83D",
  teal: "#3FA99A",
  tealD: "#2B7F73",
  tealDD: "#1F5F57",
  sky: "#7CC8FF",
  skyL: "#CDEBFF",
  sage: "#BCD6C9",
  sageD: "#9FC2B3",
  green: "#3DDC84",
  greenD: "#1FA85F",
  mint: "#D5F5E3",
  coral: "#F26B5B",
  blue: "#4D8DF0",
  purple: "#9B73FF",
  white: "#FFFFFF",
  glass: "#BFE3F2",
  night: "#0F2A35",
  nightL: "#17414E",
  skin: "#F2B88C",
  tyre: "#2C3440",
  rim: "#8E99A6",
};
export const S = (w = 3) => ({
  stroke: P.ink,
  strokeWidth: w,
  strokeLinejoin: "round",
  strokeLinecap: "round",
});
export const pts = (a) => a.map((p) => p.join(",")).join(" ");

export function Cloud({ x, y, s = 1, fill = "#fff", o = 1 }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <Circle cx="0" cy="0" r="16" fill={fill} />
      <Circle cx="24" cy="-10" r="22" fill={fill} />
      <Circle cx="52" cy="0" r="15" fill={fill} />
      <Rect x="-16" y="-2" width="84" height="18" rx="9" fill={fill} />
    </G>
  );
}
/** A deterministic row of buildings with lit windows. */
export function Skyline({
  x0 = -110,
  x1 = 500,
  base,
  fill,
  win,
  seed = 1,
  minH = 40,
  maxH = 150,
  winOp = 0.6,
  tone,
}) {
  const out = [];
  let x = x0,
    k = seed * 9301 + 11;
  const rnd = () => {
    k = (k * 9301 + 49297) % 233280;
    return k / 233280;
  };
  while (x < x1) {
    const w = 26 + Math.floor(rnd() * 34),
      h = minH + Math.floor(rnd() * (maxH - minH));
    out.push(
      <Rect
        key={`b${x}`}
        x={x}
        y={base - h}
        width={w}
        height={h + 2}
        fill={tone && rnd() > 0.6 ? tone : fill}
      />,
    );
    if (win)
      for (let wy = base - h + 10; wy < base - 14; wy += 18)
        for (let wx = x + 6; wx < x + w - 10; wx += 12)
          out.push(
            <Rect
              key={`w${x}-${wy}-${wx}`}
              x={wx}
              y={wy}
              width="5"
              height="8"
              fill={win}
              opacity={winOp}
            />,
          );
    if (rnd() > 0.72)
      out.push(
        <Rect
          key={`a${x}`}
          x={x + w / 2 - 1}
          y={base - h - 18}
          width="2.5"
          height="18"
          fill={fill}
        />,
      );
    x += w + Math.floor(rnd() * 5);
  }
  return <G>{out}</G>;
}
export function Tree({ x, y, s = 1, fill = P.greenD }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Rect x="-3" y="-8" width="6" height="22" fill="#7A4B2A" />
      <Circle cx="0" cy="-20" r="20" fill={fill} />
      <Circle cx="-12" cy="-10" r="13" fill={fill} />
      <Circle cx="12" cy="-10" r="13" fill={fill} />
    </G>
  );
}
export function Bolt({ x, y, s = 1, fill = P.ink }) {
  return (
    <Polygon
      transform={`translate(${x} ${y}) scale(${s})`}
      points="3,-12 -6,1 -1,1 -3,12 6,-3 1,-3"
      fill={fill}
    />
  );
}
export function Pin({
  x,
  y,
  s = 1,
  fill = P.green,
  ring = "#fff",
  bolt = P.ink,
}) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Path
        d="M0 -24 C-13 -24 -22 -14 -22 -3 C-22 13 0 32 0 32 C0 32 22 13 22 -3 C22 -14 13 -24 0 -24Z"
        fill={fill}
        stroke={ring}
        strokeWidth="3"
      />
      <Circle cx="0" cy="-3" r="12" fill={ring} />
      <Bolt x={0} y={-3} s={0.9} fill={bolt} />
    </G>
  );
}
const Wheel = ({ cx, cy, r = 16 }) => (
  <G>
    <Circle cx={cx} cy={cy} r={r} fill={P.tyre} {...S(2.5)} />
    <Circle cx={cx} cy={cy} r={r * 0.55} fill={P.rim} />
    <Circle cx={cx} cy={cy} r={r * 0.2} fill={P.ink} />
  </G>
);
const Shadow = ({ cx, cy, rx }) => (
  <Ellipse cx={cx} cy={cy} rx={rx} ry="6" fill="#000" opacity="0.16" />
);

/** Side-view EV car, facing right (flip to face left). 198 x 94 units. */
export function Car({
  x = 0,
  y = 0,
  s = 1,
  body = P.orange,
  flip = false,
  driver = false,
  bolt = true,
}) {
  const tf = flip
    ? `translate(${x + 198 * s} ${y}) scale(${-s} ${s})`
    : `translate(${x} ${y}) scale(${s})`;
  return (
    <G transform={tf}>
      <Shadow cx="100" cy="92" rx="98" />
      <Path
        d="M6 62 C6 50 14 45 26 43 L52 39 C62 23 76 13 98 13 L134 13 C150 13 160 25 168 39 L186 43 C194 45 198 52 198 62 L198 70 C198 74 194 77 190 77 L10 77 C6 77 6 73 6 70 Z"
        fill={body}
        {...S(3)}
      />
      <Path
        d="M6 62 L198 62 L198 70 C198 74 194 77 190 77 L10 77 C6 77 6 73 6 70 Z"
        fill="#000"
        opacity="0.13"
      />
      <Path
        d="M60 39 C68 26 80 19 98 19 L108 19 L108 39 Z"
        fill={P.glass}
        {...S(2.5)}
      />
      <Path
        d="M116 19 L132 19 C142 19 150 27 156 39 L116 39 Z"
        fill={P.glass}
        {...S(2.5)}
      />
      {driver && (
        <G>
          <Circle cx="130" cy="31" r="8" fill={P.skin} {...S(2)} />
          <Path
            d="M122 28 C124 20 136 20 138 28 C134 25 126 25 122 28Z"
            fill={P.ink}
          />
        </G>
      )}
      <Path d="M112 42 V68" fill="none" {...S(2.5)} />
      <Rect x="118" y="50" width="12" height="4" rx="2" fill={P.ink} />
      <Rect
        x="186"
        y="48"
        width="9"
        height="10"
        rx="3"
        fill={P.yellow}
        {...S(2)}
      />
      <Rect
        x="7"
        y="48"
        width="6"
        height="10"
        rx="2"
        fill={P.coral}
        {...S(2)}
      />
      {bolt && (
        <G>
          <Circle cx="76" cy="55" r="9" fill={P.green} {...S(2)} />
          <Bolt x={76} y={55} s={0.6} fill={P.ink} />
        </G>
      )}
      <Circle cx="48" cy="77" r="21" fill={P.ink} />
      <Circle cx="152" cy="77" r="21" fill={P.ink} />
      <Wheel cx={48} cy={77} r={16} />
      <Wheel cx={152} cy={77} r={16} />
    </G>
  );
}
/** Electric scooter / motorbike, facing right. 150 x 110 units. */
export function Scooter({ x = 0, y = 0, s = 1, body = P.green, flip = false }) {
  const tf = flip
    ? `translate(${x + 150 * s} ${y}) scale(${-s} ${s})`
    : `translate(${x} ${y}) scale(${s})`;
  return (
    <G transform={tf}>
      <Shadow cx="75" cy="108" rx="72" />
      <Path
        d="M10 66 C10 52 24 46 42 46 L80 46 C86 46 90 50 92 56 L98 74 L24 74 C16 74 10 72 10 66 Z"
        fill={body}
        {...S(3)}
      />
      <Path d="M22 40 L76 40 C82 40 84 44 82 47 L22 47 Z" fill={P.ink} />
      <Rect x="62" y="72" width="52" height="8" rx="3" fill={P.ink} />
      <Path d="M106 80 L113 34 L128 34 L126 80 Z" fill={body} {...S(3)} />
      <Path
        d="M115 34 L111 20 L134 20"
        fill="none"
        stroke={P.ink}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="136" cy="30" r="6" fill={P.yellow} {...S(2)} />
      <Rect x="6" y="52" width="6" height="9" rx="2" fill={P.coral} {...S(2)} />
      <Path d="M122 40 L128 92" fill="none" {...S(3.5)} />
      <Wheel cx={28} cy={92} r={17} />
      <Wheel cx={128} cy={92} r={17} />
      <Circle cx="52" cy="58" r="8" fill="#fff" {...S(2)} />
      <Bolt x={52} y={58} s={0.55} fill={P.greenD} />
    </G>
  );
}
/** E-cycle, facing right. 130 x 100 units. */
export function Cycle({ x = 0, y = 0, s = 1, frame = P.orange, flip = false }) {
  const tf = flip
    ? `translate(${x + 130 * s} ${y}) scale(${-s} ${s})`
    : `translate(${x} ${y}) scale(${s})`;
  const wheel = (cx) => (
    <G>
      <Circle
        cx={cx}
        cy="70"
        r="24"
        fill="none"
        stroke={P.tyre}
        strokeWidth="5"
      />
      <Circle
        cx={cx}
        cy="70"
        r="20"
        fill="none"
        stroke={P.rim}
        strokeWidth="1.5"
      />
      <Circle cx={cx} cy="70" r="3" fill={P.ink} />
    </G>
  );
  return (
    <G transform={tf}>
      <Shadow cx="65" cy="96" rx="62" />
      {wheel(24)}
      {wheel(106)}
      <Path
        d="M24 70 L58 70 L50 38 M24 70 L50 38 M50 38 L98 36 M58 70 L98 36 M98 36 L106 70"
        fill="none"
        stroke={frame}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M98 36 L92 26 L104 26"
        fill="none"
        stroke={P.ink}
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Rect x="40" y="30" width="22" height="7" rx="3" fill={P.ink} />
      <Rect
        x="60"
        y="48"
        width="26"
        height="10"
        rx="4"
        fill={P.green}
        {...S(2.5)}
        transform="rotate(-24 73 53)"
      />
      <Circle cx="58" cy="70" r="5" fill={P.ink} />
    </G>
  );
}
/** Small electric cargo truck, facing right. 190 x 100 units. */
export function Truck({ x = 0, y = 0, s = 1, body = P.blue, flip = false }) {
  const tf = flip
    ? `translate(${x + 190 * s} ${y}) scale(${-s} ${s})`
    : `translate(${x} ${y}) scale(${s})`;
  return (
    <G transform={tf}>
      <Shadow cx="95" cy="96" rx="92" />
      <Rect
        x="2"
        y="10"
        width="118"
        height="66"
        rx="6"
        fill={P.white}
        {...S(3)}
      />
      <Rect x="2" y="48" width="118" height="12" fill={body} opacity="0.9" />
      <Circle cx="60" cy="30" r="14" fill={P.green} {...S(2.5)} />
      <Bolt x={60} y={30} s={1.05} fill={P.ink} />
      <Path
        d="M122 26 L160 26 L180 50 L186 76 L122 76 Z"
        fill={body}
        {...S(3)}
      />
      <Path d="M130 32 L155 32 L168 50 L130 50 Z" fill={P.glass} {...S(2.5)} />
      <Rect
        x="178"
        y="56"
        width="8"
        height="10"
        rx="3"
        fill={P.yellow}
        {...S(2)}
      />
      <Wheel cx={38} cy={78} r={17} />
      <Wheel cx={152} cy={78} r={17} />
    </G>
  );
}
/** Public charger post. 34 x 93 units; `flip` puts the holster on the left. */
export function Charger({
  x = 0,
  y = 0,
  s = 1,
  accent = P.green,
  flip = false,
}) {
  const tf = flip
    ? `translate(${x + 34 * s} ${y}) scale(${-s} ${s})`
    : `translate(${x} ${y}) scale(${s})`;
  return (
    <G transform={tf}>
      <Rect
        x="0"
        y="0"
        width="34"
        height="86"
        rx="10"
        fill={P.white}
        {...S(3)}
      />
      <Rect x="1.5" y="1.5" width="31" height="26" rx="9" fill={accent} />
      <Rect x="1.5" y="16" width="31" height="12" fill={accent} />
      <Path d="M1.5 28 H32.5" stroke={P.ink} strokeWidth="2.5" />
      <Rect x="7" y="36" width="20" height="16" rx="3" fill={P.ink} />
      <Bolt x={17} y={44} s={0.75} fill={accent} />
      <Rect x="27" y="58" width="10" height="16" rx="3" fill={P.ink} />
      <Rect x="-5" y="86" width="44" height="7" rx="3" fill={P.ink} />
    </G>
  );
}
export function Phone({ x, y, w, h, rot = 0, screen = P.cream, children }) {
  return (
    <G transform={`translate(${x} ${y}) rotate(${rot} ${w / 2} ${h / 2})`}>
      <Rect width={w} height={h} rx={w * 0.16} fill={P.ink} />
      <Rect
        x="6"
        y="6"
        width={w - 12}
        height={h - 12}
        rx={w * 0.12}
        fill={screen}
      />
      <G transform="translate(6 6)">{children}</G>
      <Rect x={w / 2 - 18} y="10" width="36" height="8" rx="4" fill={P.ink} />
    </G>
  );
}
export function Tile({ x, y, size = 40, fill, children, r = 11 }) {
  return (
    <G transform={`translate(${x} ${y})`}>
      <Rect
        x="2"
        y="4"
        width={size}
        height={size}
        rx={r}
        fill="#000"
        opacity="0.14"
      />
      <Rect width={size} height={size} rx={r} fill={fill} {...S(2.5)} />
      {children}
    </G>
  );
}
