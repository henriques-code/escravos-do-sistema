import { interpolate } from "remotion";

// Efeito da lata de cerveja a abrir: espuma a saltar e "TSHHH!" em estilo banda desenhada.
// `can` = posição da lata no ecrã; `textDx`/`textDy` = onde fica o texto em relação à lata.
export const CanOpen: React.FC<{
  frameInScene: number;
  can: { x: number; y: number };
  textDx?: number;
  textDy?: number;
}> = ({ frameInScene: f, can: CAN, textDx = 120, textDy = -120 }) => {
  if (f < 0 || f > 30) return null;
  const pop = interpolate(f, [0, 4, 24, 30], [0.4, 1.15, 1, 0], { extrapolateRight: "clamp" });
  const opacity = interpolate(f, [22, 30], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const bubbles = Array.from({ length: 12 }, (_, i) => {
    const angle = -Math.PI / 2 + (i / 11 - 0.5) * 1.6;
    const speed = 7 + (i % 4) * 2.5;
    const x = CAN.x + Math.cos(angle) * speed * f;
    const y = CAN.y + Math.sin(angle) * speed * f + 0.35 * f * f;
    return <circle key={i} cx={x} cy={y} r={6 + (i % 3) * 4} fill="#fffdf5" stroke="#e8dcc0" strokeWidth={2} />;
  });

  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity }}>
      {bubbles}
      <g transform={`translate(${CAN.x + textDx} ${CAN.y + textDy}) rotate(-10) scale(${pop})`}>
        <text
          textAnchor="middle"
          fontSize={92}
          fontWeight={900}
          fontFamily="Impact, Arial Black, sans-serif"
          fill="#ffd23f"
          stroke="#1a1a1a"
          strokeWidth={10}
          paintOrder="stroke"
        >
          TSHHH!
        </text>
      </g>
    </svg>
  );
};
