import { useCurrentFrame } from "remotion";
import { blinkScale, scaleAt, type CharacterProps } from "./anim";
import { resolveMouth } from "./Mouth";

const BROWN = "#b5651d";
const BROWN_D = "#8f4c14";
const WHITE = "#f5efe6";

// Birra: buldogue sentado, língua de fora, coleira preta com medalha dourada em forma de osso.
// `talking` faz o Birra ladrar (abre mais a boca).
export const Birra: React.FC<CharacterProps> = ({ height, talking = false, mouth, frameOffset = 0, style }) => {
  const frame = useCurrentFrame() + frameOffset;
  const pant = Math.sin(frame / 3);
  const blink = blinkScale(frame, 89);
  const shape = resolveMouth(frame, talking, mouth);
  const open = talking || mouth ? { closed: 0, half: 0.5, open: 1 }[shape] : 0.6;
  const head = talking ? Math.sin(frame / 3) * 4 : Math.sin(frame / 30) * 2;
  const ear = Math.sin(frame / 7) * 4;
  const mouthBottom = 205 + open * 30;

  return (
    <svg viewBox="0 0 400 400" width={height} height={height} style={style}>
      {/* cauda a abanar */}
      <path d="M300 330 Q332 312 336 288" stroke={BROWN} strokeWidth={14} fill="none" strokeLinecap="round"
        transform={`rotate(${Math.sin(frame / 2) * 20} 300 330)`} />

      <ellipse cx={105} cy={345} rx={45} ry={35} fill={BROWN} />
      <ellipse cx={295} cy={345} rx={45} ry={35} fill={BROWN} />
      <g transform={scaleAt(200, 385, 1, 1 + pant * 0.015)}>
        <ellipse cx={200} cy={290} rx={105} ry={95} fill={BROWN} />
        <ellipse cx={200} cy={295} rx={58} ry={80} fill={WHITE} />
      </g>
      {[150, 212].map((x) => (
        <g key={x}>
          <rect x={x} y={300} width={38} height={80} rx={16} fill={WHITE} />
          <ellipse cx={x + 19} cy={380} rx={26} ry={12} fill={WHITE} stroke="#d9cfc2" strokeWidth={2} />
        </g>
      ))}

      {/* coleira e medalha */}
      <path d="M118 215 Q200 258 282 215" stroke="#1a1a1a" strokeWidth={20} fill="none" />
      {[140, 170, 230, 260].map((x) => (
        <circle key={x} cx={x} cy={x < 200 ? 226 + (x - 140) / 6 : 236 - (x - 230) / 3} r={3} fill="#9e9e9e" />
      ))}
      <g transform="translate(200 254)">
        <rect x={-26} y={-9} width={52} height={18} rx={6} fill="#e2b33c" />
        {[[-26, -8], [-26, 8], [26, -8], [26, 8]].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r={8} fill="#e2b33c" />
        ))}
        <text y={4} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#6b4b10" fontFamily="Arial">BIRRA</text>
      </g>

      {/* cabeça */}
      <g transform={`rotate(${head} 200 200)`}>
        <ellipse cx={108} cy={112} rx={30} ry={48} fill={BROWN_D} transform={`rotate(${30 + ear} 120 80)`} />
        <ellipse cx={292} cy={112} rx={30} ry={48} fill={BROWN_D} transform={`rotate(${-30 - ear} 280 80)`} />
        <ellipse cx={200} cy={140} rx={100} ry={82} fill={BROWN} />
        <path d="M185 70 Q200 60 215 70 L228 150 L172 150 Z" fill={WHITE} />
        <ellipse cx={200} cy={180} rx={68} ry={42} fill={WHITE} />

        {[158, 242].map((cx) => (
          <g key={cx} transform={scaleAt(cx, 125, 1, blink)}>
            <circle cx={cx} cy={125} r={23} fill="#fff" stroke={BROWN_D} strokeWidth={2} />
            <circle cx={cx} cy={127} r={13} fill="#8a4b16" />
            <circle cx={cx} cy={127} r={7} fill="#111" />
            <circle cx={cx + 4} cy={122} r={3.5} fill="#fff" />
          </g>
        ))}

        <path d={`M148 182 Q200 ${mouthBottom + 20} 252 182 Q200 196 148 182Z`} fill="#4a1414" />
        <rect x={172} y={185} width={56} height={6} rx={3} fill="#fff" />
        <ellipse cx={200} cy={mouthBottom + pant * 4} rx={18} ry={22} fill="#e8707e" />
        <path d={`M200 ${mouthBottom - 12 + pant * 4} v18`} stroke="#c4505e" strokeWidth={2} />
        <ellipse cx={200} cy={160} rx={24} ry={15} fill="#1a1a1a" />
        <ellipse cx={193} cy={155} rx={7} ry={3} fill="#555" />
      </g>
    </svg>
  );
};
