// Six onboarding scenes. Each returns three depth layers (back / mid / front) drawn on the same 610 x 470 canvas
// (viewBox -110 0 610 470; the story lives in x 0..390, the sides are spare room for parallax).
import { fonts } from "../../constants/colors";
import {
  Bolt,
  Car,
  Charger,
  Circle,
  Cloud,
  Cycle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  P,
  Path,
  Phone,
  Pin,
  Polygon,
  Rect,
  S,
  Scooter,
  Skyline,
  Stop,
  SvgText,
  Tile,
  Tree,
  Truck,
} from "./shapes";

export const VIEWBOX = "-110 0 610 470";
const Sky = ({ id, a, b }) => (
  <G>
    <Defs>
      <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor={a} />
        <Stop offset="1" stopColor={b} />
      </LinearGradient>
    </Defs>
    <Rect x="-110" y="0" width="610" height="470" fill={`url(#${id})`} />
  </G>
);
const Txt = ({
  x,
  y,
  size = 12,
  fill = P.ink,
  anchor = "middle",
  weight = "bodySemiBold",
  children,
}) => (
  <SvgText
    x={x}
    y={y}
    fontSize={size}
    fill={fill}
    textAnchor={anchor}
    fontFamily={fonts[weight]}
  >
    {children}
  </SvgText>
);
const Block = ({
  x,
  y,
  w,
  h,
  c,
  shade = "#00000022",
  lite = "#ffffff44",
  win,
}) => (
  <G>
    <Rect x={x} y={y} width={w} height={h} fill={c} />
    <Polygon
      points={`${x + w},${y} ${x + w + 12},${y - 8} ${x + w + 12},${y + h - 8} ${x + w},${y + h}`}
      fill={shade}
    />
    <Polygon
      points={`${x},${y} ${x + 12},${y - 8} ${x + w + 12},${y - 8} ${x + w},${y}`}
      fill={lite}
    />
    {win &&
      [0, 1, 2, 3, 4].map((r) =>
        [0, 1].map((q) => (
          <Rect
            key={`${r}${q}`}
            x={x + 8 + q * (w / 2 - 4)}
            y={y + 14 + r * 26}
            width={w / 2 - 14}
            height="12"
            fill={win}
            opacity="0.85"
          />
        )),
      )}
  </G>
);
const Check = ({ x, y, s = 1, fill = "#fff" }) => (
  <Path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M-10 0 L-3 8 L11 -8"
    fill="none"
    stroke={fill}
    strokeWidth="5"
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

// 1 ─ the idea: many apps become one
export function scene1() {
  const tiles = [
    [10, 58, P.blue],
    [92, 20, P.orange],
    [262, 30, P.purple],
    [336, 84, P.coral],
  ];
  const hub = [198, 142];
  return {
    back: (
      <G>
        <Sky id="g1" a="#FDDDB0" b="#FFF3DC" />
        <Circle cx="305" cy="150" r="70" fill="#FFC987" opacity="0.7" />
        <Circle cx="305" cy="150" r="46" fill="#FFB868" opacity="0.85" />
        <Cloud x={20} y={104} s={1.1} o={0.95} />
        <Cloud x={330} y={62} s={0.8} o={0.9} />
        <Cloud x={-80} y={178} s={0.9} o={0.9} />
        <Cloud x={420} y={190} s={0.8} o={0.8} />
        <Skyline
          base={322}
          fill="#CFE0D6"
          win="#F4FAF6"
          seed={3}
          minH={70}
          maxH={190}
          winOp={0.85}
        />
      </G>
    ),
    mid: (
      <G>
        <Skyline
          base={354}
          fill="#A9C7BB"
          win="#E4F1EA"
          seed={8}
          minH={40}
          maxH={125}
          winOp={0.8}
        />
        <Tree x={-30} y={356} s={0.9} />
        <Tree x={40} y={356} s={0.7} />
        <Tree x={352} y={356} s={0.8} />
        <Tree x={430} y={356} s={0.95} />
        <Rect x="-110" y="352" width="610" height="22" fill="#F0C58B" />
        <Rect x="-110" y="374" width="610" height="96" fill="#86A39D" />
        {Array.from({ length: 11 }, (_, i) => (
          <Rect
            key={i}
            x={-100 + i * 60}
            y="440"
            width="32"
            height="6"
            rx="3"
            fill={P.cream}
            opacity="0.9"
          />
        ))}
      </G>
    ),
    front: (
      <G>
        {tiles.map(([x, y, c], i) => {
          const cx = x + 20,
            cy = y + 20,
            mx = (cx + hub[0]) / 2,
            my = (cy + hub[1]) / 2 - 26;
          return (
            <Path
              key={i}
              d={`M${cx} ${cy} Q${mx} ${my} ${hub[0]} ${hub[1]}`}
              fill="none"
              stroke={P.ink}
              strokeWidth="3"
              strokeDasharray="1 8"
              strokeLinecap="round"
              opacity="0.55"
            />
          );
        })}
        {tiles.map(([x, y, c], i) => (
          <Tile key={i} x={x} y={y} fill={c}>
            <Circle cx="20" cy="17" r="7" fill="#fff" />
            <Rect
              x="9"
              y="27"
              width="22"
              height="5"
              rx="2.5"
              fill="#fff"
              opacity="0.85"
            />
          </Tile>
        ))}
        <Circle cx={hub[0]} cy={hub[1]} r="46" fill="#fff" opacity="0.55" />
        <Tile x={hub[0] - 29} y={hub[1] - 29} size={58} r={17} fill={P.green}>
          <Bolt x={29} y={29} s={2.1} fill={P.ink} />
        </Tile>
        <Car x={46} y={326} s={1.06} body={P.orange} />
        <Charger x={296} y={332} s={1} flip />
        <Path d="M296 396 C282 410 284 380 262 378" fill="none" {...S(3.2)} />
        <Rect x="254" y="372" width="12" height="12" rx="3" fill={P.ink} />
        <G>
          <Circle cx="252" cy="372" r="14" fill={P.green} opacity="0.35" />
          <Circle cx="252" cy="372" r="8" fill={P.green} opacity="0.5" />
        </G>
      </G>
    ),
  };
}

// 2 ─ discover: the rider's view, phone mounted on the bars
export function scene2() {
  const roads = [-48, -22, 4, 30, 56, 82, 108, 134, 160, 186, 212];
  return {
    back: (
      <G>
        <Sky id="g2" a="#FFE3BB" b="#FFF5E2" />
        <Circle cx="195" cy="250" r="120" fill="#FFD9A0" opacity="0.5" />
        <Cloud x={30} y={70} s={1} o={0.9} />
        <Cloud x={300} y={92} s={0.85} o={0.9} />
        <Cloud x={-70} y={150} s={0.8} o={0.8} />
        <Skyline
          base={300}
          fill="#CFE0D6"
          win="#F4FAF6"
          seed={11}
          minH={50}
          maxH={170}
          winOp={0.85}
        />
        <Polygon points="-110,470 178,296 212,296 500,470" fill="#D4E6D9" />
        <Line
          x1="-34"
          y1="470"
          x2="186"
          y2="296"
          stroke="#fff"
          strokeWidth="5"
          opacity="0.8"
        />
        <Line
          x1="424"
          y1="470"
          x2="204"
          y2="296"
          stroke="#fff"
          strokeWidth="5"
          opacity="0.8"
        />
      </G>
    ),
    mid: (
      <G>
        <Skyline
          x0={-110}
          x1={96}
          base={330}
          fill="#B2CFC1"
          win="#EAF5EE"
          seed={5}
          minH={70}
          maxH={190}
          winOp={0.85}
        />
        <Skyline
          x0={296}
          x1={500}
          base={330}
          fill="#B2CFC1"
          win="#EAF5EE"
          seed={9}
          minH={70}
          maxH={200}
          winOp={0.85}
        />
        {[0, 1, 2, 3].map((i) => (
          <Rect
            key={i}
            x="193"
            y={318 + i * 38}
            width="4"
            height="16"
            rx="2"
            fill="#fff"
            opacity="0.85"
          />
        ))}
      </G>
    ),
    front: (
      <G>
        <Path
          d="M-10 290 L108 274 C146 268 164 254 195 264 C226 254 244 268 282 274 L400 290"
          fill="none"
          stroke={P.ink}
          strokeWidth="16"
          strokeLinecap="round"
        />
        <Rect x="-34" y="268" width="104" height="40" rx="16" fill={P.ink} />
        <Rect x="320" y="268" width="104" height="40" rx="16" fill={P.ink} />
        <Rect x="-30" y="274" width="90" height="6" rx="3" fill="#35506B" />
        <Rect x="330" y="274" width="90" height="6" rx="3" fill="#35506B" />
        <Path
          d="M70 304 L8 322 M320 304 L382 322"
          fill="none"
          stroke={P.ink}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <Path
          d="M98 270 C92 222 76 172 64 142"
          fill="none"
          stroke={P.ink}
          strokeWidth="8"
          strokeLinecap="round"
        />
        <Path
          d="M292 270 C298 222 314 172 326 142"
          fill="none"
          stroke={P.ink}
          strokeWidth="8"
          strokeLinecap="round"
        />
        <Circle
          cx="52"
          cy="112"
          r="40"
          fill={P.orange}
          stroke={P.ink}
          strokeWidth="7"
        />
        <Circle
          cx="338"
          cy="112"
          r="40"
          fill={P.orange}
          stroke={P.ink}
          strokeWidth="7"
        />
        <Path
          d="M30 96 C36 82 48 74 62 72"
          fill="none"
          stroke="#fff"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.5"
        />
        <Path
          d="M316 96 C322 82 334 74 348 72"
          fill="none"
          stroke="#fff"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.5"
        />
        <Rect x="104" y="252" width="40" height="40" rx="9" fill="#2E4256" />
        <Circle cx="116" cy="264" r="4" fill="#9FB4C8" />
        <Circle cx="132" cy="264" r="4" fill="#9FB4C8" />
        <Circle cx="124" cy="280" r="4" fill={P.green} />
        <Path d="M166 262 L224 262 L236 346 L154 346 Z" fill="#233447" />
        <Rect x="112" y="150" width="12" height="50" rx="5" fill={P.ink} />
        <Rect x="266" y="150" width="12" height="50" rx="5" fill={P.ink} />
        <Rect x="168" y="280" width="54" height="18" rx="6" fill={P.ink} />
        <Phone x={118} y={28} w={154} h={262} screen="#FFE6BE">
          {roads.map((o, i) => (
            <Line
              key={`a${i}`}
              x1={o - 40}
              y1={0}
              x2={o + 120}
              y2={250}
              stroke="#FFF7E8"
              strokeWidth="9"
            />
          ))}
          {[40, 94, 148, 202].map((o, i) => (
            <Line
              key={`b${i}`}
              x1={-10}
              y1={o - 20}
              x2={150}
              y2={o + 40}
              stroke="#FFF7E8"
              strokeWidth="9"
            />
          ))}
          <Rect x="14" y="120" width="30" height="22" rx="6" fill="#CFE9C8" />
          <Rect x="96" y="58" width="32" height="24" rx="6" fill="#CFE0F2" />
          <Path
            d="M98 222 C58 206 112 178 70 152 C32 130 98 104 74 72"
            fill="none"
            stroke={P.orange}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <Circle
            cx="98"
            cy="226"
            r="9"
            fill="#fff"
            stroke={P.orange}
            strokeWidth="5"
          />
          <Pin x={74} y={58} s={1.35} />
          <Pin x={116} y={132} s={0.8} />
          <Pin x={22} y={176} s={0.7} />
          <Rect
            x="8"
            y="196"
            width="126"
            height="40"
            rx="12"
            fill="#fff"
            stroke={P.ink}
            strokeWidth="2.5"
          />
          <Circle cx="28" cy="216" r="10" fill={P.green} />
          <Bolt x={28} y={216} s={0.75} />
          <Rect
            x="46"
            y="208"
            width="58"
            height="6"
            rx="3"
            fill={P.ink}
            opacity="0.8"
          />
          <Rect
            x="46"
            y="220"
            width="40"
            height="5"
            rx="2.5"
            fill={P.ink}
            opacity="0.35"
          />
        </Phone>
        <Path
          d="M68 470 C74 420 138 394 195 394 C252 394 316 420 322 470 Z"
          fill={P.orange}
        />
        <Path
          d="M68 470 C74 440 100 420 126 410 C100 440 102 456 108 470Z"
          fill="#fff"
          opacity="0.22"
        />
        <Path
          d="M118 470 C122 432 160 410 195 410 C230 410 268 432 272 470"
          fill="none"
          stroke={P.green}
          strokeWidth="9"
          strokeLinecap="round"
        />
        <Circle
          cx="195"
          cy="358"
          r="36"
          fill="#233447"
          stroke={P.ink}
          strokeWidth="5"
        />
        <Circle cx="195" cy="358" r="29" fill={P.cream} />
        <Path
          d="M195 358 L207 343"
          stroke={P.coral}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <Circle cx="195" cy="358" r="4" fill={P.ink} />
        <Path
          d="M172 372 A26 26 0 0 0 218 372"
          fill="none"
          stroke={P.green}
          strokeWidth="4"
          strokeLinecap="round"
        />
      </G>
    ),
  };
}

// 3 ─ plan: a trip with charging stops
export function scene3() {
  const road = "M-60 450 C80 452 150 404 230 366 S340 322 420 308";
  return {
    back: (
      <G>
        <Sky id="g3" a="#4DB9A8" b="#3A9F90" />
        {[
          [10, 50, 36],
          [70, 88, 22],
          [150, 40, 40],
          [250, 70, 26],
          [320, 36, 34],
          [-60, 110, 30],
          [380, 120, 24],
          [200, 130, 18],
        ].map(([x, y, w], i) => (
          <Rect
            key={i}
            x={x}
            y={y}
            width={w}
            height="4"
            rx="2"
            fill="#fff"
            opacity="0.65"
          />
        ))}
        <Skyline
          x0={-110}
          x1={196}
          base={306}
          fill="#2B7F73"
          seed={4}
          minH={30}
          maxH={110}
          winOp={0}
        />
        <Skyline
          x0={392}
          x1={500}
          base={306}
          fill="#2B7F73"
          seed={6}
          minH={30}
          maxH={120}
          winOp={0}
        />
        <Rect x="196" y="226" width="30" height="80" fill="#1F5F57" />
        <Path
          d="M232 306 L232 156 L242 156 L242 120 L250 120 L250 156 L258 156 L258 306 Z"
          fill={P.yellow}
          stroke={P.ink}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <Rect x="238" y="170" width="14" height="10" fill={P.orange} />
        <Rect x="238" y="200" width="14" height="10" fill={P.orange} />
        <Rect x="238" y="230" width="14" height="10" fill={P.orange} />
        <Rect
          x="264"
          y="206"
          width="28"
          height="100"
          fill={P.orange}
          stroke={P.ink}
          strokeWidth="3"
        />
        <Rect
          x="296"
          y="180"
          width="22"
          height="126"
          fill={P.yellow}
          stroke={P.ink}
          strokeWidth="3"
        />
        <Path
          d="M326 306 L326 176 C366 196 380 252 372 306 Z"
          fill={P.orange}
          stroke={P.ink}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <Path
          d="M338 200 C358 226 360 262 356 306 M348 196 C366 220 368 260 366 306"
          fill="none"
          stroke="#fff"
          strokeWidth="2.5"
          opacity="0.6"
        />
        <Rect x="-110" y="306" width="610" height="164" fill="#359A8C" />
      </G>
    ),
    mid: (
      <G>
        <Path
          d={road}
          fill="none"
          stroke="#2F4247"
          strokeWidth="70"
          strokeLinecap="round"
        />
        <Path
          d={road}
          fill="none"
          stroke="#3B5257"
          strokeWidth="62"
          strokeLinecap="round"
        />
        <Path
          d={road}
          fill="none"
          stroke={P.cream}
          strokeWidth="4"
          strokeDasharray="18 16"
          strokeLinecap="round"
        />
        <Tree x={-40} y={330} s={0.8} fill="#2B7F73" />
        <Tree x={420} y={350} s={0.9} fill="#2B7F73" />
        <Tree x={150} y={340} s={0.6} fill="#2B7F73" />
      </G>
    ),
    front: (
      <G>
        <Pin x={108} y={394} s={1} />
        <G transform="translate(124 380)">
          <Rect
            width="56"
            height="22"
            rx="11"
            fill="#fff"
            stroke={P.ink}
            strokeWidth="2.5"
          />
          <Txt x={28} y={15.5} size={11}>
            18 min
          </Txt>
        </G>
        <Pin x={322} y={296} s={0.95} />
        <G transform="translate(336 280)">
          <Rect
            width="56"
            height="22"
            rx="11"
            fill="#fff"
            stroke={P.ink}
            strokeWidth="2.5"
          />
          <Txt x={28} y={15.5} size={11}>
            25 min
          </Txt>
        </G>
        <G transform="translate(-10 0)">
          <Line
            x1="38"
            y1="390"
            x2="-14"
            y2="390"
            stroke="#fff"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.75"
          />
          <Line
            x1="30"
            y1="408"
            x2="-30"
            y2="408"
            stroke="#fff"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.6"
          />
          <Line
            x1="42"
            y1="426"
            x2="4"
            y2="426"
            stroke="#fff"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.5"
          />
        </G>
        <Car x={26} y={360} s={0.94} body={P.orange} driver />
        <G transform="translate(14 24)">
          <Rect
            x="2"
            y="4"
            width="148"
            height="50"
            rx="16"
            fill="#000"
            opacity="0.15"
          />
          <Rect
            width="148"
            height="50"
            rx="16"
            fill="#fff"
            stroke={P.ink}
            strokeWidth="3"
          />
          <Rect
            x="14"
            y="15"
            width="40"
            height="22"
            rx="5"
            fill="none"
            stroke={P.ink}
            strokeWidth="3"
          />
          <Rect x="54" y="21" width="5" height="10" rx="2" fill={P.ink} />
          <Rect x="18" y="19" width="26" height="14" rx="2.5" fill={P.green} />
          <Txt
            x={106}
            y={34}
            size={21}
            anchor="middle"
            weight="headlineSemiBold"
          >
            82%
          </Txt>
        </G>
        <G transform="translate(14 84)">
          <Rect
            x="2"
            y="4"
            width="170"
            height="40"
            rx="14"
            fill="#000"
            opacity="0.15"
          />
          <Rect
            width="170"
            height="40"
            rx="14"
            fill="#fff"
            stroke={P.ink}
            strokeWidth="3"
          />
          <Txt x={85} y={26} size={14}>
            6h 10m · 2 charging stops
          </Txt>
        </G>
      </G>
    ),
  };
}

// 4 ─ vehicles
export function scene4() {
  const base = 396;
  const lab = (x, t, on) => (
    <G transform={`translate(${x - 31} ${base + 14})`}>
      <Rect
        width="62"
        height="24"
        rx="12"
        fill={on ? P.green : "#fff"}
        stroke={P.ink}
        strokeWidth="2.5"
      />
      <Txt x={31} y={16.5} size={11.5}>
        {t}
      </Txt>
    </G>
  );
  return {
    back: (
      <G>
        <Sky id="g4" a="#6FC3FF" b="#D8F0FF" />
        <Cloud x={36} y={96} s={1.2} o={0.95} />
        <Cloud x={300} y={64} s={0.9} o={0.95} />
        <Cloud x={-90} y={180} s={1} o={0.9} />
        <Cloud x={430} y={170} s={1} o={0.9} />
        <Polygon
          points="40,140 90,112 150,120 190,146 130,160"
          fill="#fff"
          opacity="0.75"
        />
        <Polygon
          points="240,120 290,100 340,110 360,134 290,142"
          fill="#fff"
          opacity="0.6"
        />
        <Block x={-100} y={170} w={64} h={160} c={P.orange} win="#8A4A1E" />
        <Block x={-26} y={210} w={52} h={120} c={P.yellow} win="#A87500" />
        <Block x={34} y={150} w={48} h={180} c={P.blue} win="#1F4F9A" />
        <Block x={296} y={196} w={56} h={134} c={P.coral} win="#8F2F25" />
        <Block x={364} y={150} w={62} h={180} c={P.orange} win="#8A4A1E" />
        <Block x={440} y={206} w={56} h={124} c={P.yellow} win="#A87500" />
      </G>
    ),
    mid: (
      <G>
        <Rect x="-110" y="330" width="610" height="140" fill="#F6F3EC" />
        <Polygon points="-110,372 500,356 500,380 -110,396" fill="#E7E2D6" />
        <Polygon points="40,330 130,330 90,372 -20,372" fill="#EFEADF" />
        <Polygon points="260,330 350,330 330,372 240,372" fill="#EFEADF" />
      </G>
    ),
    front: (
      <G>
        <Ellipse
          cx="150"
          cy={base + 2}
          rx="62"
          ry="12"
          fill="none"
          stroke={P.green}
          strokeWidth="4"
          strokeDasharray="5 6"
        />
        <Truck x={4} y={base - 95 * 0.45} s={0.45} body={P.blue} />
        <Car x={102} y={base - 93 * 0.5} s={0.5} body={P.orange} driver />
        <Scooter x={206} y={base - 109 * 0.62} s={0.62} body={P.green} />
        <Cycle x={298} y={base - 96 * 0.68} s={0.68} frame={P.coral} />
        {lab(47, "Truck", false)}
        {lab(150, "Car", true)}
        {lab(252, "Bike", false)}
        {lab(343, "Cycle", false)}
        <G transform="translate(96 250)">
          <Rect
            x="2"
            y="4"
            width="108"
            height="36"
            rx="10"
            fill="#000"
            opacity="0.15"
          />
          <Rect
            width="108"
            height="36"
            rx="10"
            fill="#fff"
            stroke={P.ink}
            strokeWidth="3"
          />
          <Rect x="4" y="4" width="14" height="28" rx="5" fill={P.blue} />
          <Txt x={64} y={24} size={12.5}>
            KA 01 EV 2481
          </Txt>
        </G>
        <G transform="translate(196 252)">
          <Circle
            cx="14"
            cy="16"
            r="15"
            fill={P.green}
            stroke={P.ink}
            strokeWidth="3"
          />
          <Check x={14} y={16} s={0.9} fill={P.ink} />
        </G>
        <Path
          d="M150 288 L150 322"
          stroke={P.ink}
          strokeWidth="3"
          strokeDasharray="1 7"
          strokeLinecap="round"
          fill="none"
        />
        <G transform="translate(12 252)">
          <Rect
            x="2"
            y="4"
            width="64"
            height="30"
            rx="10"
            fill="#000"
            opacity="0.15"
          />
          <Rect
            width="64"
            height="30"
            rx="10"
            fill="#fff"
            stroke={P.ink}
            strokeWidth="2.5"
          />
          <Txt x={32} y={20} size={11}>
            CCS2
          </Txt>
        </G>
        <G transform="translate(314 252)">
          <Rect
            x="2"
            y="4"
            width="64"
            height="30"
            rx="10"
            fill="#000"
            opacity="0.15"
          />
          <Rect
            width="64"
            height="30"
            rx="10"
            fill="#fff"
            stroke={P.ink}
            strokeWidth="2.5"
          />
          <Txt x={32} y={20} size={11}>
            Type 2
          </Txt>
        </G>
      </G>
    ),
  };
}

// 5 ─ one wallet, paid at the charger
export function scene5() {
  return {
    back: (
      <G>
        <Sky id="g5" a="#C9F1DD" b="#F2FCF6" />
        <Circle cx="90" cy="110" r="64" fill="#fff" opacity="0.5" />
        <Cloud x={300} y={70} s={1} o={0.95} />
        <Cloud x={-60} y={200} s={0.9} o={0.9} />
        <Skyline
          base={336}
          fill="#B4E0C8"
          win="#EAFBF1"
          seed={14}
          minH={50}
          maxH={170}
          winOp={0.9}
        />
      </G>
    ),
    mid: (
      <G>
        <Rect x="-110" y="334" width="610" height="136" fill="#DDF1E6" />
        <Polygon
          points="250,236 500,236 500,262 236,262"
          fill={P.yellow}
          stroke={P.ink}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <Rect
          x="262"
          y="262"
          width="10"
          height="100"
          fill={P.ink}
          opacity="0.85"
        />
        <Rect
          x="440"
          y="262"
          width="10"
          height="100"
          fill={P.ink}
          opacity="0.85"
        />
        <Rect x="-110" y="362" width="610" height="8" fill="#C9E6D6" />
      </G>
    ),
    front: (
      <G>
        <Car x={266} y={304} s={0.62} body={P.blue} flip />
        <Charger x={430} y={296} s={0.78} />
        <Path d="M428 350 C410 366 408 340 388 346" fill="none" {...S(2.8)} />
        <Phone x={52} y={46} w={206} h={392} rot={-4} screen="#FFFFFF">
          <Rect x="0" y="0" width="194" height="128" rx="26" fill={P.green} />
          <Txt x={18} y={40} size={13} anchor="start">
            Miles Wallet
          </Txt>
          <Txt x={18} y={92} size={34} anchor="start" weight="headlineSemiBold">
            ₹ 2,450
          </Txt>
          <Rect x="124" y="54" width="58" height="26" rx="13" fill={P.ink} />
          <Txt x={153} y={71} size={11} fill="#fff">
            + Add
          </Txt>
          <Txt x={14} y={158} size={11.5} anchor="start" fill="#5B6B7C">
            Pay with
          </Txt>
          <Rect
            x="10"
            y="168"
            width="174"
            height="46"
            rx="14"
            fill="#F2FBF6"
            stroke={P.green}
            strokeWidth="2.5"
          />
          <Circle cx="34" cy="191" r="13" fill={P.green} />
          <Check x={34} y={191} s={0.6} fill={P.ink} />
          <Txt x={56} y={196} size={13} anchor="start">
            UPI
          </Txt>
          <Txt x={174} y={196} size={11} anchor="end" fill="#5B6B7C">
            Unified
          </Txt>
          <Txt x={14} y={246} size={11.5} anchor="start" fill="#5B6B7C">
            Recent charges
          </Txt>
          {[
            ["Network A", "−₹480", P.blue],
            ["Network B", "−₹252", P.orange],
            ["Network C", "−₹360", P.purple],
          ].map(([n, v, c], i) => (
            <G key={n} transform={`translate(10 ${258 + i * 38})`}>
              <Circle cx="14" cy="14" r="12" fill={c} opacity="0.2" />
              <Circle cx="14" cy="14" r="5" fill={c} />
              <Txt x={36} y={19} size={12.5} anchor="start">
                {n}
              </Txt>
              <Txt x={174} y={19} size={12.5} anchor="end">
                {v}
              </Txt>
            </G>
          ))}
        </Phone>
        <G transform="translate(220 150)">
          <Circle
            cx="0"
            cy="0"
            r="36"
            fill={P.green}
            stroke={P.ink}
            strokeWidth="4"
          />
          <Check x={0} y={2} s={1.5} fill="#fff" />
        </G>
        <G transform="translate(196 196)">
          <Rect
            x="2"
            y="4"
            width="92"
            height="28"
            rx="14"
            fill="#000"
            opacity="0.15"
          />
          <Rect
            width="92"
            height="28"
            rx="14"
            fill="#fff"
            stroke={P.ink}
            strokeWidth="3"
          />
          <Txt x={46} y={19} size={12}>
            Paid ₹480
          </Txt>
        </G>
        {[
          [24, 78, 1],
          [290, 262, 0.8],
          [330, 120, 0.7],
        ].map(([x, y, s], i) => (
          <G key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <Circle r="20" fill={P.yellow} stroke={P.ink} strokeWidth="3" />
            <Txt x={0} y={7} size={20} weight="headlineSemiBold">
              ₹
            </Txt>
          </G>
        ))}
      </G>
    ),
  };
}

// 6 ─ the ecosystem, at night
export function scene6() {
  const nodes = [
    {
      x: 195,
      y: 62,
      label: "Charging operators",
      icon: "op",
      lx: 195,
      ly: 118,
      a: "middle",
    },
    {
      x: 60,
      y: 214,
      label: "EV drivers",
      icon: "drv",
      lx: 60,
      ly: 270,
      a: "middle",
    },
    {
      x: 330,
      y: 214,
      label: "Payment services",
      icon: "pay",
      lx: 330,
      ly: 270,
      a: "middle",
    },
  ];
  const hub = [195, 176];
  const icon = (k) =>
    k === "drv" ? (
      <G>
        <Circle r="16" fill="none" stroke={P.ink} strokeWidth="3.5" />
        <Path d="M-16 0 H16 M0 0 V16" stroke={P.ink} strokeWidth="3.5" />
        <Circle r="4" fill={P.ink} />
      </G>
    ) : k === "op" ? (
      <G>
        <Rect x="-10" y="-16" width="20" height="32" rx="6" fill={P.ink} />
        <Bolt x={0} y={-2} s={1.1} fill={P.green} />
      </G>
    ) : (
      <G>
        <Rect x="-16" y="-10" width="32" height="22" rx="6" fill={P.ink} />
        <Rect x="4" y="-3" width="12" height="9" rx="4" fill={P.green} />
      </G>
    );
  return {
    back: (
      <G>
        <Sky id="g6" a="#0B2230" b="#17414E" />
        {Array.from({ length: 34 }, (_, i) => {
          const a = (i * 9301 + 49297) % 233280;
          return (
            <Circle
              key={i}
              cx={-100 + (a % 600)}
              cy={(a * 7) % 260}
              r={1 + (a % 3) * 0.6}
              fill="#fff"
              opacity={0.35 + (a % 5) * 0.12}
            />
          );
        })}
        <Circle cx="330" cy="58" r="26" fill={P.cream} />
        <Circle cx="342" cy="50" r="23" fill="#0F2C3A" />
      </G>
    ),
    mid: (
      <G>
        <Skyline
          base={470}
          fill="#163845"
          win={P.yellow}
          seed={21}
          minH={110}
          maxH={210}
          winOp={0.85}
          tone="#1D4A5B"
        />
        <Block x={30} y={340} w={58} h={130} c="#E9843A" win="#FFD98A" />
        <Block x={150} y={316} w={64} h={154} c="#4D8DF0" win="#FFE9A8" />
        <Block x={268} y={352} w={54} h={118} c="#F26B5B" win="#FFD98A" />
        <Rect x="-110" y="440" width="610" height="30" fill="#0E2430" />
      </G>
    ),
    front: (
      <G>
        <Circle
          cx={hub[0]}
          cy={hub[1]}
          r="104"
          fill="none"
          stroke={P.green}
          strokeWidth="2"
          strokeDasharray="3 9"
          strokeLinecap="round"
          opacity="0.5"
        />
        <Circle
          cx={hub[0]}
          cy={hub[1]}
          r="78"
          fill="none"
          stroke={P.green}
          strokeWidth="3"
          opacity="0.25"
        />
        {nodes.map((n) => (
          <Line
            key={n.label}
            x1={hub[0]}
            y1={hub[1]}
            x2={n.x}
            y2={n.y}
            stroke={P.green}
            strokeWidth="3.5"
            strokeDasharray="7 8"
            strokeLinecap="round"
          />
        ))}
        <Circle
          cx={hub[0]}
          cy={hub[1]}
          r="56"
          fill={P.green}
          stroke="#fff"
          strokeWidth="5"
        />
        <Bolt x={hub[0]} y={hub[1] - 8} s={2.6} fill={P.ink} />
        <Txt x={hub[0]} y={hub[1] + 34} size={16} weight="headlineSemiBold">
          miles
        </Txt>
        {nodes.map((n) => (
          <G key={n.label}>
            <Circle
              cx={n.x}
              cy={n.y}
              r="34"
              fill="#fff"
              stroke={P.ink}
              strokeWidth="3.5"
            />
            <G transform={`translate(${n.x} ${n.y})`}>{icon(n.icon)}</G>
            <G transform={`translate(${n.lx - 62} ${n.ly - 14})`}>
              <Rect
                width="124"
                height="26"
                rx="13"
                fill="#fff"
                opacity="0.95"
              />
              <Txt x={62} y={18} size={11.5}>
                {n.label}
              </Txt>
            </G>
          </G>
        ))}
      </G>
    ),
  };
}
export const SCENES = [scene1, scene2, scene3, scene4, scene5, scene6];
