// Cozinha portuguesa ilustrada (frigorífico retro, azulejos, galo de Barcelos, janela para a rua).
// O fundo é a imagem public/cenarios/cozinha.png (1080x1920), preparada por tools/cozinha_limpa.py
// a partir da referência do João, sem marcas nem emblemas reais.
// KitchenBackground fica atrás de todas as personagens; KitchenTable fica entre o Ginja e a fila da frente.
import { Img, staticFile } from "remotion";

/** Linha do tampo da mesa da direita, no fundo (onde o Ginja está sentado). */
export const TABLE_TOP = 1150;
const TABLE_LEFT = 590;

export const KitchenBackground: React.FC = () => (
  <Img
    src={staticFile("cenarios/cozinha.png")}
    style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}
  />
);

/** Costas de uma cadeira retro de metal e napa creme (como as do fundo), vistas por trás de quem está sentado. */
export const KitchenChair: React.FC<{ x: number; width?: number }> = ({ x, width = 400 }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {[x + 30, x + width - 46].map((px) => (
      <rect key={px} x={px} y={760} width={16} height={340} rx={8} fill="#9a9a94" />
    ))}
    <rect x={x} y={730} width={width} height={120} rx={36} fill="#e9dfc2" stroke="#b9ab86" strokeWidth={6} />
    <rect x={x + 16} y={746} width={width - 32} height={20} rx={10} fill="#fff8e6" opacity={0.6} />
  </svg>
);

/**
 * Mesa da direita com toalha aos quadrados até perto do chão: tapa a mesa do fundo e
 * as pernas de quem está "sentado". Sai pela direita do ecrã.
 */
export const KitchenTable: React.FC = () => {
  const top = TABLE_TOP;
  const bottom = top + 330;
  const left = TABLE_LEFT;
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="quadrados" width={48} height={48} patternUnits="userSpaceOnUse">
          <rect width={48} height={48} fill="#fbf7ef" />
          <rect width={24} height={48} fill="#c62828" opacity={0.55} />
          <rect width={48} height={24} fill="#c62828" opacity={0.55} />
        </pattern>
        <linearGradient id="dobras" x1="0" y1="0" x2="1" y2="0">
          {Array.from({ length: 9 }, (_, i) => (
            <stop key={i} offset={i / 8} stopColor="#000" stopOpacity={i % 2 ? 0.12 : 0} />
          ))}
        </linearGradient>
        <linearGradient id="luz-janela" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity={0.25} />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* tampo visto de cima */}
      <path d={`M${left + 40} ${top - 50} L1080 ${top - 50} L1080 ${top} L${left} ${top} Z`} fill="url(#quadrados)" />
      {/* aba da toalha com bainha ondulada */}
      <path
        d={`M${left} ${top} L1080 ${top} L1080 ${bottom} ${Array.from({ length: 9 }, (_, i) => {
          const x = 1080 - (i + 1) * ((1080 - left) / 9);
          return `Q${x + (1080 - left) / 18} ${bottom + 22} ${x} ${bottom}`;
        }).join(" ")} Z`}
        fill="url(#quadrados)"
      />
      <rect x={left} y={top} width={1080 - left} height={bottom - top + 10} fill="url(#dobras)" />
      <rect x={left} y={top} width={1080 - left} height={14} fill="#000" opacity={0.12} />
      <rect x={left} y={top - 50} width={1080 - left} height={bottom - top + 60} fill="url(#luz-janela)" />
      {/* taça de azeitonas em cima da mesa */}
      <ellipse cx={left + 130} cy={top - 22} rx={58} ry={16} fill="#f3efe4" stroke="#3a5f9a" strokeWidth={4} />
      {[-24, -6, 12, 28].map((dx, i) => (
        <ellipse key={dx} cx={left + 130 + dx} cy={top - 30 - (i % 2) * 6} rx={11} ry={9} fill="#7a8a2a" />
      ))}
    </svg>
  );
};
