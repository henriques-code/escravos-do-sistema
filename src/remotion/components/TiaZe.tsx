import { useCurrentFrame } from "remotion";
import { blinkScale, breathe, scaleAt, type CharacterProps } from "./anim";
import { Mouth, resolveMouth } from "./Mouth";

const SKIN = "#f2b996";
const SKIN_D = "#e3a07f";
const HAIR = "#2b1a12";

// Tia Zé: vestido de leopardo, avental roxo com folho rosa, lenço vermelho às bolinhas,
// argolas douradas, olhar cínico. Mão na anca; a outra mão gesticula (sem cigarro).
export const TiaZe: React.FC<CharacterProps> = ({ height, talking = false, mouth, frameOffset = 0, style }) => {
  const frame = useCurrentFrame() + frameOffset;
  const b = breathe(frame, 16, 3);
  const blink = blinkScale(frame, 113);
  const shape = resolveMouth(frame, talking, mouth);
  const arm = talking ? Math.sin(frame / 5) * 15 : Math.sin(frame / 20) * 5;
  const tilt = talking ? Math.sin(frame / 6) * 3 : 0;

  return (
    <svg viewBox="0 0 400 700" width={(height * 4) / 7} height={height} style={style}>
      <defs>
        <pattern id="tiaze-leopard" width={40} height={40} patternUnits="userSpaceOnUse">
          <rect width={40} height={40} fill="#c98a3f" />
          <ellipse cx={10} cy={10} rx={6} ry={5} fill="none" stroke="#3b2412" strokeWidth={3} />
          <ellipse cx={10} cy={10} rx={2.5} ry={2} fill="#7a4a1f" />
          <ellipse cx={30} cy={28} rx={6} ry={5} fill="none" stroke="#3b2412" strokeWidth={3} />
          <ellipse cx={30} cy={28} rx={2.5} ry={2} fill="#7a4a1f" />
          <circle cx={30} cy={8} r={2.2} fill="#3b2412" />
          <circle cx={8} cy={32} r={2.2} fill="#3b2412" />
        </pattern>
      </defs>

      {/* pernas e chinelos rosa */}
      {[155, 210].map((x) => (
        <g key={x}>
          <rect x={x} y={585} width={38} height={80} rx={16} fill={SKIN} />
          <rect x={x - 14} y={660} width={66} height={18} rx={9} fill="#d6489a" />
          <rect x={x - 6} y={650} width={50} height={13} rx={6} fill="#b8327e" />
        </g>
      ))}

      <g transform={`translate(0 ${b})`}>
        {/* ombros e vestido de leopardo */}
        <path d="M112 262 Q118 224 170 222 L230 222 Q282 224 288 262 Q200 300 112 262Z" fill={SKIN} />
        <path d="M118 250 L200 305 L282 250 Q300 420 322 600 Q200 622 78 600 Q100 420 118 250Z" fill="url(#tiaze-leopard)" />

        {/* avental roxo com folho rosa */}
        <path d="M125 405 L275 405 L292 585 Q200 602 108 585 Z" fill="#8e3a9e" />
        <path d="M125 405 L275 405 L292 585 Q200 602 108 585 Z" fill="none" stroke="#f4a6cc" strokeWidth={7} strokeDasharray="3 4" />
        <rect x={170} y={480} width={60} height={50} rx={6} fill="none" stroke="#6d2a7a" strokeWidth={3} />
        <rect x={115} y={394} width={170} height={14} rx={7} fill="#7b2d8b" />
        <path d="M282 402 l14 40 M282 402 l-2 44" stroke="#7b2d8b" strokeWidth={9} strokeLinecap="round" />

        {/* mão na anca */}
        <path d="M124 270 Q70 330 95 385 Q110 410 136 404" stroke={SKIN} strokeWidth={36} fill="none" strokeLinecap="round" />
        <path d="M100 300 m-8 0 a6 6 0 0 1 8 -4 a6 6 0 0 1 8 4 l-8 9 z" fill="#c62828" />

        {/* braço que gesticula */}
        <g transform={`rotate(${arm} 278 268)`}>
          <path d="M278 268 Q328 322 332 262" stroke={SKIN} strokeWidth={34} fill="none" strokeLinecap="round" />
          <circle cx={332} cy={250} r={21} fill={SKIN} />
          <path d="M320 236 l-3 -12 M332 232 l0 -13 M344 236 l3 -12" stroke={SKIN} strokeWidth={8} strokeLinecap="round" />
        </g>

        <rect x={178} y={212} width={44} height={30} fill={SKIN} />

        {/* cabeça */}
        <g transform={`translate(0 ${b * 0.6}) rotate(${tilt} 200 220)`}>
          {[[130, 122, 40], [270, 122, 40], [118, 178, 32], [282, 178, 32], [200, 88, 55], [158, 82, 38], [242, 82, 38], [200, 50, 38]].map(
            ([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={HAIR} />,
          )}
          <ellipse cx={200} cy={165} rx={78} ry={86} fill={SKIN} />
          <circle cx={152} cy={192} r={16} fill="#ec7d7d" opacity={0.45} />
          <circle cx={248} cy={192} r={16} fill="#ec7d7d" opacity={0.45} />

          {/* lenço vermelho às bolinhas com laço */}
          <path d="M126 122 Q200 70 274 122" stroke="#d32f2f" strokeWidth={18} fill="none" />
          {[145, 172, 200, 228, 255].map((x, i) => (
            <circle key={x} cx={x} cy={[108, 96, 92, 96, 108][i]} r={3} fill="#fff" />
          ))}
          <ellipse cx={218} cy={72} rx={22} ry={12} fill="#d32f2f" transform="rotate(-25 218 72)" />
          <ellipse cx={256} cy={72} rx={22} ry={12} fill="#d32f2f" transform="rotate(25 256 72)" />
          <circle cx={237} cy={80} r={8} fill="#b71c1c" />
          <circle cx={214} cy={70} r={2.5} fill="#fff" />
          <circle cx={259} cy={70} r={2.5} fill="#fff" />

          {/* olhos meio fechados, sobrancelhas arqueadas */}
          <path d="M148 136 Q166 124 186 133 M214 133 Q234 124 252 136" stroke={HAIR} strokeWidth={4} fill="none" strokeLinecap="round" />
          {[168, 232].map((cx) => (
            <g key={cx} transform={scaleAt(cx, 155, 1, blink)}>
              <ellipse cx={cx} cy={155} rx={14} ry={9} fill="#fff" />
              <circle cx={cx + 4} cy={156} r={7} fill="#5a3a22" />
              <circle cx={cx + 4} cy={156} r={3} fill="#111" />
              <path d={`M${cx - 15} 155 Q${cx} 143 ${cx + 15} 155 Z`} fill={SKIN_D} />
              <path d={`M${cx - 16} 155 Q${cx} 146 ${cx + 16} 155 l4 -4`} stroke="#1a1a1a" strokeWidth={3} fill="none" />
            </g>
          ))}

          <ellipse cx={200} cy={183} rx={12} ry={10} fill="#e7a082" />
          <Mouth x={200} y={212} width={38} shape={shape} lip="#c2185b" curve={5} lipWidth={7} />

          <circle cx={122} cy={206} r={13} fill="none" stroke="#e0b030" strokeWidth={4} />
          <circle cx={278} cy={206} r={13} fill="none" stroke="#e0b030" strokeWidth={4} />
        </g>
      </g>
    </svg>
  );
};
