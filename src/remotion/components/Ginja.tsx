import { useCurrentFrame } from "remotion";
import { blinkScale, breathe, scaleAt, type CharacterProps } from "./anim";
import { Mouth, resolveMouth } from "./Mouth";

const SKIN = "#e6a47f";
const SKIN_D = "#d48f6c";
const DENIM = "#4f74a8";

// Ginja: baixo e gordo, crista punk vermelha, alargadores, colete de ganga com picos,
// t-shirt de caveira (sem marca), lata inventada BOCK MOR, punho no ar.
export const Ginja: React.FC<CharacterProps> = ({ height, talking = false, mouth, frameOffset = 0, style }) => {
  const frame = useCurrentFrame() + frameOffset;
  const b = breathe(frame, 13, 3);
  const blink = blinkScale(frame, 107);
  const shape = resolveMouth(frame, talking, mouth);
  const fist = talking ? -Math.abs(Math.sin(frame / 4)) * 18 : Math.sin(frame / 18) * 4;
  const tilt = talking ? Math.sin(frame / 5) * 3 : 0;
  const can = Math.sin(frame / 25) * 4;

  const chain = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8;
    const x = 112 + t * 75;
    const y = 448 + t * 60 + Math.sin(t * Math.PI) * 18;
    return <ellipse key={i} cx={x} cy={y} rx={7} ry={4.5} fill="none" stroke="#b0b4ba" strokeWidth={3.5} transform={`rotate(40 ${x} ${y})`} />;
  });

  return (
    <svg viewBox="0 0 400 700" width={(height * 4) / 7} height={height} style={style}>
      {/* pernas, peúgas às riscas e ténis de cano alto */}
      {[140, 215].map((x) => (
        <g key={x}>
          <rect x={x} y={555} width={45} height={45} rx={16} fill={SKIN} />
          <rect x={x - 4} y={585} width={53} height={45} rx={6} fill="#f5f5f5" />
          <rect x={x - 4} y={594} width={53} height={6} fill="#151515" />
          <rect x={x - 4} y={606} width={53} height={6} fill="#151515" />
          <rect x={x < 200 ? x - 30 : x - 10} y={622} width={88} height={52} rx={14} fill="#1b1b1b" />
          <rect x={x < 200 ? x - 30 : x - 10} y={666} width={88} height={12} rx={5} fill="#f2f2f2" />
          <path d={`M${x + 8} 632 l28 0 M${x + 8} 642 l28 0 M${x + 8} 652 l28 0`} stroke="#eee" strokeWidth={2.5} />
        </g>
      ))}

      <g transform={`translate(0 ${b})`}>
        {/* calções de ganga rasgados com corrente */}
        <path d="M95 425 L305 425 L318 565 L290 572 L270 560 L250 572 L215 562 L205 520 L195 562 L160 572 L135 560 L110 572 L82 565 Z" fill={DENIM} />
        <path d="M120 528 q12 -8 24 2 q-10 10 -24 -2Z M262 534 q14 -6 26 4 q-14 8 -26 -4Z" fill="#dfe7f0" />
        {chain}

        <ellipse cx={200} cy={405} rx={105} ry={45} fill={SKIN} />
        <ellipse cx={200} cy={420} rx={5} ry={3.5} fill={SKIN_D} />

        {/* t-shirt preta curta com caveira e raios */}
        <path d="M95 270 Q110 240 150 238 L250 238 Q290 240 305 270 L312 392 Q200 410 88 392 Z" fill="#151515" />
        <circle cx={200} cy={308} r={30} fill="#eee" />
        <rect x={183} y={325} width={34} height={22} rx={5} fill="#eee" />
        <circle cx={189} cy={306} r={8} fill="#151515" />
        <circle cx={211} cy={306} r={8} fill="#151515" />
        <path d="M200 316 l-4 8 h8z M190 336 v10 M200 336 v10 M210 336 v10" stroke="#151515" strokeWidth={2} fill="#151515" />
        <polygon points="158 280 146 308 158 308 148 336 172 300 160 300 168 280" fill="#eee" />
        <polygon points="242 280 254 308 242 308 252 336 228 300 240 300 232 280" fill="#eee" />

        {/* colete de ganga com picos e crachás genéricos */}
        <path d="M95 268 Q110 240 150 238 L168 250 L160 402 L92 400 Z" fill="#4a6c9b" stroke="#2e4a70" strokeWidth={3} />
        <path d="M305 268 Q290 240 250 238 L232 250 L240 402 L308 400 Z" fill="#4a6c9b" stroke="#2e4a70" strokeWidth={3} />
        {[100, 116, 132, 148, 252, 268, 284, 300].map((x) => (
          <polygon key={x} points={`${x - 6} 252 ${x} 230 ${x + 6} 252`} fill="#c9ccd1" stroke="#8a8f96" strokeWidth={1} />
        ))}
        <circle cx={128} cy={290} r={10} fill="#d32f2f" />
        <circle cx={130} cy={318} r={10} fill="#f2c230" />
        <path d="M124 312 l12 12 M136 312 l-12 12" stroke="#222" strokeWidth={2.5} />
        <circle cx={125} cy={346} r={9} fill="#fff" stroke="#222" strokeWidth={2} />
        <path d="M116 346 h9 v-9 a9 9 0 0 0 -9 9 M125 346 h9 v9 a9 9 0 0 1 -9 -9" fill="#222" />
        <circle cx={272} cy={300} r={9} fill="#7cb342" />

        {/* braço com a lata BOCK MOR */}
        <circle cx={300} cy={272} r={24} fill="#151515" />
        <path d="M296 270 Q326 330 304 372" stroke={SKIN} strokeWidth={32} fill="none" strokeLinecap="round" />
        <g transform={`translate(312 368) rotate(${can})`}>
          <rect x={-18} y={-38} width={36} height={68} rx={6} fill="#d4a52a" />
          <rect x={-18} y={-38} width={36} height={7} rx={3} fill="#b98f20" />
          <rect x={-18} y={-12} width={36} height={28} fill="#1e4d2b" />
          <ellipse cx={0} cy={2} rx={15} ry={12} fill="#fff" />
          <text y={0} textAnchor="middle" fontSize={7} fontWeight="bold" fontFamily="Arial" fill="#1e4d2b">BOCK</text>
          <text y={8} textAnchor="middle" fontSize={7} fontWeight="bold" fontFamily="Arial" fill="#1e4d2b">MOR</text>
        </g>
        <circle cx={300} cy={378} r={17} fill={SKIN} />

        {/* punho no ar com pulseira de picos */}
        <circle cx={100} cy={272} r={24} fill="#151515" />
        <g transform={`rotate(${fist} 108 268)`}>
          <path d="M108 268 Q66 232 94 180" stroke={SKIN} strokeWidth={32} fill="none" strokeLinecap="round" />
          <rect x={74} y={186} width={44} height={22} rx={6} fill="#151515" transform="rotate(-15 96 197)" />
          {[80, 92, 104].map((x) => <circle key={x} cx={x} cy={196 - (x - 80) / 4} r={3} fill="#c9ccd1" />)}
          <circle cx={96} cy={162} r={25} fill={SKIN} />
          <path d="M80 152 h30 M80 162 h32 M82 172 h28" stroke={SKIN_D} strokeWidth={2.5} />
        </g>

        {/* cabeça */}
        <g transform={`translate(0 ${b * 0.6}) rotate(${tilt} 200 230)`}>
          <ellipse cx={127} cy={170} rx={15} ry={22} fill={SKIN_D} />
          <ellipse cx={273} cy={170} rx={15} ry={22} fill={SKIN_D} />
          <circle cx={127} cy={184} r={9} fill="#111" stroke="#555" strokeWidth={3} />
          <circle cx={273} cy={184} r={9} fill="#111" stroke="#555" strokeWidth={3} />
          <path d="M118 142 l10 18 M282 142 l-10 18" stroke="#c9ccd1" strokeWidth={3} strokeLinecap="round" />

          <ellipse cx={200} cy={160} rx={75} ry={82} fill={SKIN} />
          <polygon points="176 96 166 44 186 82 192 26 200 78 210 24 214 80 234 40 224 96" fill="#e53935" stroke="#b71c1c" strokeWidth={2} />
          <circle cx={160} cy={188} r={14} fill="#e57373" opacity={0.35} />
          <circle cx={240} cy={188} r={14} fill="#e57373" opacity={0.35} />

          {/* olhar de desdém */}
          <path d="M148 134 L188 146 M252 134 L212 146" stroke="#2d1b12" strokeWidth={11} strokeLinecap="round" />
          {[170, 230].map((cx) => (
            <g key={cx} transform={scaleAt(cx, 158, 1, blink)}>
              <ellipse cx={cx} cy={158} rx={13} ry={8} fill="#fff" />
              <circle cx={cx} cy={160} r={6} fill="#4a2f1d" />
              <path d={`M${cx - 14} 159 Q${cx} 148 ${cx + 14} 159 L${cx + 14} 152 L${cx - 14} 152 Z`} fill={SKIN_D} />
            </g>
          ))}

          <ellipse cx={200} cy={180} rx={16} ry={13} fill="#e0675f" />
          <path d="M178 198 Q200 190 222 198" stroke="#3a2416" strokeWidth={3} fill="none" />
          <Mouth x={200} y={210} width={34} shape={shape} lip="#8a3a2c" curve={-5} />
        </g>
      </g>
    </svg>
  );
};
