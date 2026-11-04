// Cozinha tradicional portuguesa rústica, desenhada em SVG (1080x1920).
// KitchenBackground fica atrás de todas as personagens; KitchenTable fica entre a fila de trás e a da frente.

const AZUL = "#1f4e9c";
const WALL_BOTTOM = 1300;

const Plate: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill="#fbfbf7" stroke={AZUL} strokeWidth={4} />
    <circle cx={cx} cy={cy} r={r * 0.72} fill="none" stroke={AZUL} strokeWidth={2} strokeDasharray="6 5" />
    <circle cx={cx} cy={cy} r={r * 0.3} fill={AZUL} opacity={0.85} />
  </g>
);

export const KitchenBackground: React.FC = () => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <pattern id="azulejo" width={120} height={120} patternUnits="userSpaceOnUse">
        <rect width={120} height={120} fill="#f6f4ee" />
        <rect x={1} y={1} width={118} height={118} fill="none" stroke="#d9d4c7" strokeWidth={2} />
        {/* cantos: quartos de círculo que formam rosáceas entre azulejos */}
        {[[0, 0], [120, 0], [0, 120], [120, 120]].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r={26} fill="none" stroke={AZUL} strokeWidth={7} />
        ))}
        {/* flor central */}
        {[0, 90, 180, 270].map((a) => (
          <ellipse key={a} cx={60} cy={38} rx={10} ry={20} fill={AZUL} transform={`rotate(${a} 60 60)`} />
        ))}
        {[45, 135, 225, 315].map((a) => (
          <ellipse key={a} cx={60} cy={42} rx={5} ry={12} fill="#5b86c9" transform={`rotate(${a} 60 60)`} />
        ))}
        <circle cx={60} cy={60} r={9} fill="#f6f4ee" stroke={AZUL} strokeWidth={4} />
      </pattern>
      <pattern id="tijoleira" width={180} height={90} patternUnits="userSpaceOnUse">
        <rect width={180} height={90} fill="#b8582f" />
        <rect x={2} y={2} width={86} height={86} fill="#c4643a" />
        <rect x={92} y={2} width={86} height={86} fill="#ad5129" />
      </pattern>
      <linearGradient id="sombra-chao" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000" stopOpacity={0.35} />
        <stop offset="1" stopColor="#000" stopOpacity={0} />
      </linearGradient>
    </defs>

    {/* reboco caiado e trave de madeira no topo */}
    <rect width={1080} height={260} fill="#efe7d6" />
    <rect y={60} width={1080} height={46} fill="#6b4226" />
    <rect y={100} width={1080} height={8} fill="#4e2f1a" />

    {/* parede de azulejos com friso azul */}
    <rect y={260} width={1080} height={WALL_BOTTOM - 260} fill="url(#azulejo)" />
    <rect y={256} width={1080} height={16} fill={AZUL} />
    <rect y={272} width={1080} height={4} fill="#5b86c9" />

    {/* prateleira com pratos de faiança */}
    <rect x={120} y={235} width={840} height={18} fill="#7a4b2a" />
    {[200, 330, 460, 620, 750, 880].map((cx, i) => (
      <Plate key={cx} cx={cx} cy={180} r={i % 2 ? 46 : 52} />
    ))}

    {/* chão de tijoleira */}
    <rect y={WALL_BOTTOM} width={1080} height={1920 - WALL_BOTTOM} fill="url(#tijoleira)" />
    <rect y={WALL_BOTTOM} width={1080} height={70} fill="url(#sombra-chao)" />
    <rect y={WALL_BOTTOM - 10} width={1080} height={12} fill="#8a5a3a" />

    {/* vinheta para destacar as personagens */}
    <rect width={1080} height={1920} fill="url(#sombra-chao)" opacity={0.15} />
  </svg>
);

/** Costas de uma cadeira de madeira, vistas por trás de quem está sentado. */
export const KitchenChair: React.FC<{ x: number; width?: number }> = ({ x, width = 400 }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {[x, x + width - 34].map((px) => (
      <rect key={px} x={px} y={830} width={34} height={330} rx={8} fill="#6b3f1f" />
    ))}
    <rect x={x - 10} y={815} width={width + 20} height={42} rx={14} fill="#7c4a26" />
    <rect x={x + 10} y={900} width={width - 20} height={22} rx={8} fill="#6b3f1f" />
  </svg>
);

/** `cloth`: toalha aos quadrados até perto do chão (esconde as pernas de quem está "sentado"). */
export const KitchenTable: React.FC<{ cloth?: boolean }> = ({ cloth = false }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="madeira" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#a8703f" />
        <stop offset="1" stopColor="#8a5530" />
      </linearGradient>
      <pattern id="quadrados" width={48} height={48} patternUnits="userSpaceOnUse">
        <rect width={48} height={48} fill="#fbf7ef" />
        <rect width={24} height={48} fill="#c62828" opacity={0.55} />
        <rect width={48} height={24} fill="#c62828" opacity={0.55} />
      </pattern>
      <linearGradient id="dobras" x1="0" y1="0" x2="1" y2="0">
        {Array.from({ length: 13 }, (_, i) => (
          <stop key={i} offset={i / 12} stopColor="#000" stopOpacity={i % 2 ? 0.12 : 0} />
        ))}
      </linearGradient>
    </defs>
    {/* pernas */}
    {[90, 960].map((x) => (
      <rect key={x} x={x} y={1225} width={36} height={290} fill="#6b3f1f" />
    ))}
    {/* tampo visto de cima e frente */}
    <path d="M70 1150 L1010 1150 L1050 1200 L30 1200 Z" fill="url(#madeira)" />
    {[1162, 1176, 1190].map((y, i) => (
      <path key={y} d={`M${60 - i * 12} ${y} L${1020 + i * 12} ${y}`} stroke="#7c4a26" strokeWidth={2} opacity={0.6} />
    ))}
    <rect x={30} y={1200} width={1020} height={36} fill="#734421" />
    <rect x={30} y={1236} width={1020} height={8} fill="#5a3418" />

    {cloth && (
      <g>
        <path d="M70 1146 L1010 1146 L1050 1198 L30 1198 Z" fill="url(#quadrados)" />
        <path
          d={`M30 1198 L1050 1198 L1050 1470 ${Array.from({ length: 17 }, (_, i) => {
            const x = 1050 - (i + 1) * 60;
            return `Q${x + 30} ${1490} ${x} ${1470}`;
          }).join(" ")} Z`}
          fill="url(#quadrados)"
        />
        <rect x={30} y={1198} width={1020} height={280} fill="url(#dobras)" />
        <rect x={30} y={1198} width={1020} height={14} fill="#000" opacity={0.12} />
      </g>
    )}

    {/* jarro de barro e pão em cima da mesa */}
    <path d="M800 1155 Q790 1100 815 1085 L815 1072 L845 1072 L845 1085 Q870 1100 860 1155 Z" fill="#b5532f" />
    <path d="M858 1100 Q885 1105 868 1135" stroke="#b5532f" strokeWidth={8} fill="none" />
    <ellipse cx={260} cy={1150} rx={75} ry={26} fill="#d9a35c" />
    <path d="M215 1142 l18 -10 M255 1140 l18 -10 M295 1142 l18 -10" stroke="#a8743a" strokeWidth={5} strokeLinecap="round" />
  </svg>
);
