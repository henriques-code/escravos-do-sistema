import { useCurrentFrame } from "remotion";
import { blinkScale, breathe, scaleAt, type CharacterProps } from "./anim";
import { Mouth, resolveMouth } from "./Mouth";

const SKIN = "#e2a47c";
const SKIN_D = "#c98a63";
const HAIR = "#5a3a28";

// Zé Manel: baixo, careca, zangado, olhos esbugalhados com veias, fio de ouro,
// braços cruzados, calções azuis, peúgas berrantes. Ténis lisos (sem riscas de marca).
export const ZeManel: React.FC<CharacterProps> = ({ height, talking = false, mouth, frameOffset = 0, style }) => {
  const frame = useCurrentFrame() + frameOffset;
  const b = breathe(frame, 14, 3);
  const blink = blinkScale(frame, 101);
  const shape = resolveMouth(frame, talking, mouth);
  const shake = talking ? Math.sin(frame / 2.5) * 3 : 0;
  const pupil = talking ? Math.sin(frame / 3) * 2 : 0;

  const chain = Array.from({ length: 12 }, (_, i) => {
    const t = i / 11;
    const x = 140 + t * 120;
    const y = 252 + Math.sin(t * Math.PI) * 45;
    return (
      <ellipse key={i} cx={x} cy={y} rx={8} ry={5} transform={`rotate(${(t - 0.5) * 70} ${x} ${y})`}
        fill="none" stroke="#d4a017" strokeWidth={4} />
    );
  });

  return (
    <svg viewBox="0 0 400 700" width={(height * 4) / 7} height={height} style={style}>
      {/* pernas, peúgas e ténis */}
      {[125, 225].map((x) => (
        <g key={x}>
          <rect x={x} y={530} width={50} height={80} rx={20} fill={SKIN} />
          <rect x={x - 3} y={590} width={56} height={58} rx={8} fill="#f5f5f5" />
          <rect x={x - 3} y={600} width={56} height={6} fill="#2346c8" />
          <rect x={x - 3} y={611} width={56} height={6} fill="#d32f2f" />
          <rect x={x < 200 ? x - 30 : x - 12} y={638} width={95} height={36} rx={16} fill="#1f3fa8" />
          <rect x={x < 200 ? x - 30 : x - 12} y={666} width={95} height={11} rx={5} fill="#fafafa" />
        </g>
      ))}

      <g transform={`translate(0 ${b})`}>
        {/* calções */}
        <path d="M75 440 L325 440 L335 560 L210 560 L200 520 L190 560 L65 560 Z" fill="#2346c8" />
        <path d="M80 452 L72 552 M320 452 L328 552" stroke="#fff" strokeWidth={6} />
        <path d="M193 450 l-6 30 M207 450 l6 30" stroke="#fff" strokeWidth={3} />

        {/* barriga peluda */}
        <ellipse cx={200} cy={415} rx={140} ry={85} fill={SKIN} />
        {[[150, 420], [180, 440], [230, 445], [255, 415], [200, 460], [130, 450], [275, 455]].map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x} ${y} q3 -6 6 0`} stroke={HAIR} strokeWidth={1.6} fill="none" />
        ))}
        <ellipse cx={200} cy={432} rx={6} ry={4} fill={SKIN_D} />

        {/* t-shirt preta curta */}
        <path d="M65 300 Q75 245 140 240 L260 240 Q325 245 335 300 L345 385 Q200 405 55 385 Z" fill="#1d1d1d" />
        <circle cx={85} cy={295} r={48} fill="#1d1d1d" />
        <circle cx={315} cy={295} r={48} fill="#1d1d1d" />

        {/* braços cruzados */}
        <rect x={72} y={322} width={250} height={52} rx={26} fill={SKIN_D} />
        <rect x={80} y={298} width={245} height={50} rx={25} fill={SKIN} />
        <circle cx={322} cy={346} r={22} fill={SKIN_D} />
        <circle cx={82} cy={322} r={24} fill={SKIN} />
        {[120, 160, 200, 240, 280].map((x) => (
          <path key={x} d={`M${x} 315 q4 -5 8 0`} stroke={HAIR} strokeWidth={1.5} fill="none" />
        ))}

        {chain}

        {/* cabeça */}
        <g transform={`translate(${shake} ${b * 0.5})`}>
          <ellipse cx={98} cy={175} rx={18} ry={26} fill={SKIN_D} />
          <ellipse cx={302} cy={175} rx={18} ry={26} fill={SKIN_D} />
          <ellipse cx={200} cy={165} rx={105} ry={112} fill={SKIN} />
          <path d="M110 200 Q200 300 290 200 Q290 262 200 280 Q110 262 110 200Z" fill="#7a4b33" opacity={0.22} />
          <ellipse cx={168} cy={88} rx={32} ry={13} fill="#fff" opacity={0.25} />

          {/* olhos esbugalhados com veias vermelhas */}
          {[158, 242].map((cx) => (
            <g key={cx} transform={scaleAt(cx, 140, 1, blink)}>
              <circle cx={cx} cy={140} r={36} fill="#fff7f2" stroke="#d65c5c" strokeWidth={3} />
              <path d={`M${cx - 33} 132 q10 5 17 0 M${cx + 18} 120 q6 8 14 6 M${cx - 10} 170 q6 -6 14 -4`}
                stroke="#d33" strokeWidth={1.6} fill="none" />
              <circle cx={cx + pupil} cy={142} r={13} fill="#b3261e" />
              <circle cx={cx + pupil} cy={142} r={6} fill="#111" />
              <circle cx={cx + pupil + 4} cy={138} r={3} fill="#fff" />
            </g>
          ))}
          <path d="M118 98 L186 122 M282 98 L214 122" stroke="#3a2416" strokeWidth={13} strokeLinecap="round" />

          <ellipse cx={200} cy={190} rx={25} ry={20} fill="#d98466" />
          <Mouth x={200} y={236} width={62} shape={shape} lip="#7a3b2a" curve={-12} />
        </g>
      </g>
    </svg>
  );
};
