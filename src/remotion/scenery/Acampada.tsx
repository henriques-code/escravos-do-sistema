// "Acampada" na Praça do Rossio: manifestação pelo direito à habitação.
// Tendas iglu espalhadas pela calçada portuguesa (ondas pretas e brancas do "mar largo"),
// com o Teatro D. Maria II ao fundo, a coluna de D. Pedro IV, um chafariz e os prédios pombalinos dos lados.
// Tudo desenhado em SVG com uma perspetiva única (o mesmo ponto de fuga para o chão, as tendas e os prédios).
import type React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { Ginja } from "../characters";
import type { MouthShape } from "../components/Mouth";

const W = 1080;
export const HORIZON = 990;
/** Distância focal × altura da câmara: o chão à profundidade z fica em y = HORIZON + F / z. */
export const F = 935;

/** Ponto do mundo (x lateral, h altura, z profundidade; unidades ≈ 1,7 m) para o ecrã. */
export const P = (x: number, h: number, z: number) => ({ x: W / 2 + (x * F) / z, y: HORIZON + ((1 - h) * F) / z });
export const pt = (x: number, h: number, z: number) => {
  const p = P(x, h, z);
  return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
};
/** Quadrilátero numa parede lateral (x fixo), entre as profundidades z1–z2 e as alturas h1–h2. */
const sideQuad = (x: number, z1: number, z2: number, h1: number, h2: number) =>
  `M${pt(x, h1, z1)} L${pt(x, h2, z1)} L${pt(x, h2, z2)} L${pt(x, h1, z2)} Z`;
/** Retângulo virado para a câmara, à profundidade z. */
const frontRect = (x1: number, x2: number, h1: number, h2: number, z: number) =>
  `M${pt(x1, h1, z)} L${pt(x1, h2, z)} L${pt(x2, h2, z)} L${pt(x2, h1, z)} Z`;

const FAR = 16.3;

/** Calçada "mar largo": faixas onduladas de basalto preto sobre calcário branco. */
const WAVES = (() => {
  const bands: string[] = [];
  const line = (z0: number) => {
    const pts: string[] = [];
    for (let x = -6; x <= 6.001; x += 0.08) {
      const z = z0 + 0.13 * Math.sin((2 * Math.PI * x) / 1.7);
      if (z > 0.3) pts.push(pt(x, 0, z));
    }
    return pts;
  };
  for (let z0 = 0.62; z0 < FAR; z0 += 0.5) {
    const a = line(z0);
    const b = line(z0 + 0.2).reverse();
    bands.push(`M${a.join(" L")} L${b.join(" L")} Z`);
  }
  return bands;
})();

/** Prédios pombalinos de cada lado, em fuga para o teatro. */
const FACADES: { z1: number; z2: number; color: string; top: number }[] = [
  { z1: 5, z2: 8.2, color: "#e9c46a", top: 8.4 },
  { z1: 8.2, z2: 11, color: "#e8a69a", top: 8 },
  { z1: 11, z2: 13.6, color: "#f1e2b8", top: 8.6 },
  { z1: 13.6, z2: FAR, color: "#9fc2c9", top: 8.2 },
];

const SideBuildings: React.FC<{ side: -1 | 1; night?: number }> = ({ side, night = 0 }) => {
  const x = 4.6 * side;
  return (
    <g>
      {FACADES.map((f, i) => {
        const color = side === 1 ? FACADES[(i + 2) % FACADES.length].color : f.color;
        const windows: React.ReactNode[] = [];
        for (let floor = 0; floor < 4; floor++) {
          const h1 = 1.6 + floor * 1.65;
          for (let z = f.z1 + 0.45; z + 0.5 < f.z2; z += 0.95) {
            windows.push(
              <g key={`${floor}-${z}`}>
                <path d={sideQuad(x, z - 0.06, z + 0.56, h1 - 0.08, h1 + 1.0)} fill="#f8f3e6" />
                <path d={sideQuad(x, z, z + 0.5, h1, h1 + 0.92)} fill={floor === 0 ? "#3d3328" : "#55657a"} />
                {floor > 0 && <path d={sideQuad(x, z, z + 0.5, h1 - 0.12, h1)} fill="#2f2f2f" opacity={0.55} />}
                {night > 0 && (floor * 7 + Math.round(z * 3) + (side > 0 ? 1 : 0)) % 3 !== 0 && (
                  <path d={sideQuad(x, z, z + 0.5, h1, h1 + 0.92)} fill="#ffd27a" opacity={night * 0.9} />
                )}
              </g>,
            );
          }
        }
        return (
          <g key={f.z1}>
            <path d={sideQuad(x, f.z1, f.z2, -0.2, f.top)} fill={color} />
            <path d={sideQuad(x, f.z1, f.z2, -0.2, 1.4)} fill="#d8cfbf" />
            {windows}
            {/* cornija e telhado de telha */}
            <path d={sideQuad(x, f.z1, f.z2, f.top - 0.15, f.top)} fill="#f7efdc" />
            <path d={sideQuad(x * 1.04, f.z1, f.z2, f.top, f.top + 0.8)} fill="#b5523b" />
            <path d={sideQuad(x, f.z1, f.z1 + 0.06, -0.2, f.top)} fill="#000" opacity={0.18} />
          </g>
        );
      })}
      {/* sombra suave do lado à sombra (o sol vem da esquerda) */}
      {side === 1 && <path d={sideQuad(x, 5, FAR, -0.2, 9.4)} fill="#1b2a4a" opacity={0.18} />}
    </g>
  );
};

/** Teatro Nacional D. Maria II ao fundo, simplificado: pórtico de seis colunas e frontão. */
const Theatre: React.FC = () => {
  const z = FAR;
  const cols = [-1.5, -0.9, -0.3, 0.3, 0.9, 1.5];
  return (
    <g>
      {/* prédios encostados ao teatro, a fechar a praça */}
      <path d={frontRect(-4.6, -3.4, -0.2, 8.2, z + 0.3)} fill="#e7d3a1" />
      <path d={frontRect(3.4, 4.6, -0.2, 8.4, z + 0.3)} fill="#d9a7a0" />
      {[-4.3, -3.85, 3.7, 4.15].flatMap((x) =>
        [2, 3.7, 5.4].map((h) => <path key={`${x}-${h}`} d={frontRect(x, x + 0.3, h, h + 0.95, z + 0.3)} fill="#55657a" />),
      )}
      {/* corpo do teatro */}
      <path d={frontRect(-3.4, 3.4, -0.2, 6.2, z)} fill="#efe6d2" />
      <path d={frontRect(-3.4, 3.4, 6.2, 6.55, z)} fill="#e2d6bc" />
      {[-3.0, -2.45, 2.15, 2.7].flatMap((x) =>
        [1.6, 3.6].map((h) => <path key={`${x}-${h}`} d={frontRect(x, x + 0.32, h, h + 1.25, z)} fill="#6d6a63" />),
      )}
      {/* escadaria */}
      {[0, 1, 2].map((s) => (
        <path key={s} d={frontRect(-2.3 + s * 0.12, 2.3 - s * 0.12, -0.2 + s * 0.22, s * 0.22 + 0.02, z - 0.6 + s * 0.2)} fill={s % 2 ? "#ddd2bb" : "#e9e0cb"} />
      ))}
      {/* portas por trás das colunas */}
      <path d={frontRect(-1.85, 1.85, 0.5, 4.3, z - 0.02)} fill="#857a68" />
      {cols.map((x) => (
        <path key={x} d={frontRect(x - 0.22, x + 0.42, 1.6, 3.4, z - 0.03)} fill="#4a3b2c" />
      ))}
      {/* colunas */}
      {[-2.1, ...cols.map((c) => c + 0.15), 2.4].slice(1, -1).map((x) => (
        <g key={x}>
          <path d={frontRect(x - 0.17, x + 0.17, 0.45, 4.6, z - 0.4)} fill="#f8f2e4" />
          <path d={frontRect(x + 0.05, x + 0.17, 0.45, 4.6, z - 0.4)} fill="#d8ccb2" />
        </g>
      ))}
      {/* entablamento e frontão */}
      <path d={frontRect(-2.1, 2.4, 4.6, 5.25, z - 0.4)} fill="#efe5cf" />
      <path d={`M${pt(-2.3, 5.25, z - 0.4)} L${pt(0.15, 7.15, z - 0.4)} L${pt(2.6, 5.25, z - 0.4)} Z`} fill="#f4ecd9" stroke="#cbbd9c" strokeWidth={3} />
      <path d={`M${pt(-1.7, 5.45, z - 0.4)} L${pt(0.15, 6.8, z - 0.4)} L${pt(2.0, 5.45, z - 0.4)} Z`} fill="#e3d6ba" />
      {/* estátua no topo do frontão */}
      <path d={frontRect(0.02, 0.28, 7.15, 7.5, z - 0.4)} fill="#cdbf9f" />
      <ellipse cx={P(0.15, 8.15, z - 0.4).x} cy={P(0.15, 8.15, z - 0.4).y} rx={5} ry={6} fill="#bfb293" />
      <path d={frontRect(0.06, 0.24, 7.5, 8.0, z - 0.4)} fill="#bfb293" />
    </g>
  );
};

/** Coluna de D. Pedro IV: pedestal, fuste alto e estátua de bronze no topo. */
const Column: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <g>
    <path d={frontRect(x - 0.75, x + 0.75, -0.2, 0.45, z)} fill="#d9d2c3" />
    <path d={frontRect(x - 0.55, x + 0.55, 0.45, 2.4, z)} fill="#ece6d8" />
    <path d={frontRect(x + 0.3, x + 0.55, 0.45, 2.4, z)} fill="#c9c0ad" />
    <path d={frontRect(x - 0.65, x + 0.65, 2.4, 2.7, z)} fill="#e0d9c9" />
    <path d={frontRect(x - 0.2, x + 0.2, 2.7, 10.4, z)} fill="#f3eee2" />
    <path d={frontRect(x + 0.07, x + 0.2, 2.7, 10.4, z)} fill="#cfc6b2" />
    <path d={frontRect(x - 0.32, x + 0.32, 10.4, 10.8, z)} fill="#e6dfcf" />
    {/* estátua de bronze */}
    <path d={frontRect(x - 0.13, x + 0.13, 10.8, 11.55, z)} fill="#5c6b4d" />
    <ellipse cx={P(x, 11.68, z).x} cy={P(x, 11.68, z).y} rx={6} ry={7} fill="#5c6b4d" />
    <path d={`M${pt(x + 0.1, 11.4, z)} L${pt(x + 0.42, 11.9, z)}`} stroke="#5c6b4d" strokeWidth={5} strokeLinecap="round" />
  </g>
);

/** Chafariz de bronze com repuxo. */
const Fountain: React.FC<{ x: number; z: number }> = ({ x, z }) => {
  const s = F / z;
  const base = P(x, 0, z);
  return (
    <g>
      <ellipse cx={base.x} cy={base.y} rx={0.95 * s} ry={0.16 * s} fill="#6b5a3e" />
      <ellipse cx={base.x} cy={base.y - 0.32 * s} rx={0.95 * s} ry={0.16 * s} fill="#8a7550" />
      <rect x={base.x - 0.95 * s} y={base.y - 0.32 * s} width={1.9 * s} height={0.32 * s} fill="#7a6545" />
      <ellipse cx={base.x} cy={base.y - 0.32 * s} rx={0.82 * s} ry={0.11 * s} fill="#8fc3d6" />
      <rect x={base.x - 0.09 * s} y={base.y - 1.15 * s} width={0.18 * s} height={0.85 * s} fill="#5e4e36" />
      <ellipse cx={base.x} cy={base.y - 1.15 * s} rx={0.42 * s} ry={0.09 * s} fill="#6e5c3f" />
      <path d={`M${base.x - 0.42 * s} ${base.y - 1.15 * s} Q${base.x} ${base.y - 0.95 * s} ${base.x + 0.42 * s} ${base.y - 1.15 * s}`} fill="#5e4e36" />
      {/* repuxo e água a cair */}
      <path d={`M${base.x} ${base.y - 1.2 * s} L${base.x} ${base.y - 1.75 * s}`} stroke="#d6eef7" strokeWidth={0.06 * s} strokeLinecap="round" />
      {[-1, 1].map((d) => (
        <path
          key={d}
          d={`M${base.x} ${base.y - 1.7 * s} Q${base.x + d * 0.35 * s} ${base.y - 1.9 * s} ${base.x + d * 0.4 * s} ${base.y - 1.15 * s}`}
          stroke="#d6eef7"
          strokeWidth={0.035 * s}
          fill="none"
          opacity={0.9}
        />
      ))}
    </g>
  );
};

const TENT_COLORS = [
  { body: "#f08a24", dark: "#b85a10", fly: "#4a4f57" },
  { body: "#2f7fd8", dark: "#1d5299", fly: "#e9eef5" },
  { body: "#3aa65b", dark: "#23703a", fly: "#f2f2e8" },
  { body: "#f2c230", dark: "#b88a12", fly: "#3b3b3b" },
  { body: "#d9453b", dark: "#9a2a23", fly: "#e9e3d6" },
  { body: "#7a55c9", dark: "#523490", fly: "#ecebf2" },
  { body: "#1fa3a3", dark: "#127070", fly: "#efe9dc" },
];

/** Tenda iglu vista de frente, com a porta de fecho meio aberta, varetas, espias e sombra. */
export const Tent: React.FC<{ cx: number; by: number; w: number; color: number; door?: number; sign?: string }> = ({
  cx,
  by,
  w,
  color,
  door = 0,
  sign,
}) => {
  const c = TENT_COLORS[color % TENT_COLORS.length];
  const h = w * 0.6;
  const L = cx - w / 2;
  const R = cx + w / 2;
  const k = (4 / 3) * h;
  const id = `tenda-${Math.round(cx)}-${Math.round(by)}`;
  const dw = w * 0.34;
  const dh = h * 0.68;
  const dx = cx + door * w * 0.12;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor={c.body} />
          <stop offset="0.55" stopColor={c.body} />
          <stop offset="1" stopColor={c.dark} />
        </linearGradient>
      </defs>
      {/* sombra para a direita */}
      <ellipse cx={cx + w * 0.12} cy={by + w * 0.02} rx={w * 0.62} ry={w * 0.07} fill="#000" opacity={0.22} />
      {/* espias */}
      <path d={`M${L + w * 0.06} ${by - h * 0.45} L${L - w * 0.12} ${by + w * 0.02}`} stroke="#ddd" strokeWidth={Math.max(1, w * 0.006)} />
      <path d={`M${R - w * 0.06} ${by - h * 0.45} L${R + w * 0.12} ${by + w * 0.02}`} stroke="#ddd" strokeWidth={Math.max(1, w * 0.006)} />
      {/* cúpula */}
      <path d={`M${L} ${by} C${L} ${by - k} ${R} ${by - k} ${R} ${by} Z`} fill={`url(#${id})`} />
      {/* varetas cruzadas */}
      <path
        d={`M${L + w * 0.03} ${by} C${L + w * 0.1} ${by - k * 0.95} ${R - w * 0.3} ${by - k * 0.98} ${R - w * 0.22} ${by - h * 0.02}`}
        stroke={c.dark}
        strokeWidth={Math.max(1.5, w * 0.012)}
        fill="none"
        opacity={0.8}
      />
      <path
        d={`M${R - w * 0.03} ${by} C${R - w * 0.1} ${by - k * 0.95} ${L + w * 0.3} ${by - k * 0.98} ${L + w * 0.22} ${by - h * 0.02}`}
        stroke={c.dark}
        strokeWidth={Math.max(1.5, w * 0.012)}
        fill="none"
        opacity={0.8}
      />
      {/* faixa de baixo (chão impermeável) */}
      <path d={`M${L} ${by} C${L} ${by - h * 0.1} ${R} ${by - h * 0.1} ${R} ${by} Z`} fill={c.fly} opacity={0.9} />
      {/* porta em arco: interior escuro e pano enrolado em cima */}
      <path d={`M${dx - dw / 2} ${by - h * 0.05} C${dx - dw / 2} ${by - dh * 1.3} ${dx + dw / 2} ${by - dh * 1.3} ${dx + dw / 2} ${by - h * 0.05} Z`} fill={c.dark} />
      <path
        d={`M${dx - dw * 0.4} ${by - h * 0.05} C${dx - dw * 0.4} ${by - dh * 0.95} ${dx + dw * 0.4} ${by - dh * 0.95} ${dx + dw * 0.4} ${by - h * 0.05} Z`}
        fill="#231d1a"
      />
      <ellipse cx={dx} cy={by - dh * 0.78} rx={dw * 0.38} ry={dh * 0.08} fill={c.body} stroke={c.dark} strokeWidth={Math.max(1, w * 0.006)} />
      {/* brilho do sol na cúpula */}
      <path d={`M${L + w * 0.12} ${by - h * 0.5} C${L + w * 0.18} ${by - h * 0.85} ${cx - w * 0.12} ${by - h * 0.98} ${cx} ${by - h * 0.99}`} stroke="#fff" strokeWidth={Math.max(1.5, w * 0.018)} fill="none" opacity={0.28} strokeLinecap="round" />
      {sign && <CardboardSign cx={L + w * 0.05} by={by + w * 0.01} w={w * 0.5} text={sign} tilt={-6} />}
    </g>
  );
};

/** Cartão escrito à mão encostado a uma tenda. */
const CardboardSign: React.FC<{ cx: number; by: number; w: number; text: string; tilt: number }> = ({ cx, by, w, text, tilt }) => {
  const h = w * 0.55;
  const lines = text.split("|");
  return (
    <g transform={`rotate(${tilt} ${cx} ${by})`}>
      <rect x={cx - w / 2} y={by - h} width={w} height={h} rx={w * 0.02} fill="#d6a463" stroke="#a87739" strokeWidth={Math.max(1, w * 0.012)} />
      {lines.map((l, i) => (
        <text
          key={l}
          x={cx}
          y={by - h + (h * (i + 1)) / (lines.length + 0.4)}
          textAnchor="middle"
          fontFamily='"Segoe Print", "Comic Sans MS", cursive'
          fontWeight={900}
          fontSize={(w / Math.max(...lines.map((s) => s.length))) * 1.45}
          fill={i === lines.length - 1 ? "#b3261e" : "#1b1b1b"}
        >
          {l}
        </text>
      ))}
    </g>
  );
};

/** Pombo do Rossio (tinham de estar). */
const Pigeon: React.FC<{ x: number; z: number; flip?: boolean }> = ({ x, z, flip }) => {
  const s = F / z;
  const p = P(x, 0, z);
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${(flip ? -1 : 1) * s * 0.0025} ${s * 0.0025})`}>
      <ellipse cx={0} cy={-38} rx={46} ry={26} fill="#8b8f99" />
      <path d="M-40 -42 Q-80 -30 -86 -20 Q-60 -26 -38 -28 Z" fill="#5d616b" />
      <ellipse cx={38} cy={-62} rx={17} ry={16} fill="#7d8290" />
      <ellipse cx={30} cy={-48} rx={14} ry={10} fill="#5f9c8c" />
      <circle cx={44} cy={-66} r={3} fill="#e45d25" />
      <path d="M54 -62 L66 -58 L54 -56 Z" fill="#c9a28a" />
      <path d="M-4 -14 L-6 0 M8 -14 L10 0" stroke="#d2645a" strokeWidth={5} />
      <ellipse cx={0} cy={-2} rx={40} ry={7} fill="#000" opacity={0.15} />
    </g>
  );
};

/** Tendas da acampada: [x, z, cor, porta, cartaz]. A tenda principal (ao lado do Ginja) é a última. */
const TENTS: [number, number, number, number, string?][] = [
  [-3.3, 12.4, 4, 0],
  [-1.2, 13.0, 2, 1],
  [0.9, 12.2, 5, -1],
  [3.2, 12.8, 6, 0],
  [-2.4, 10.4, 1, 1],
  [1.6, 10.0, 3, 0],
  [-3.6, 8.3, 0, -1],
  [-0.6, 8.6, 6, 1],
  [3.5, 7.4, 2, 0],
  [-2.2, 6.2, 3, 1, "HABITAÇÃO|JÁ!"],
  [1.4, 6.6, 4, -1],
  [3.3, 5.1, 1, 0, "CASA É UM|DIREITO"],
  [-3.4, 4.6, 5, 1],
  [-0.7, 4.9, 2, 0],
  [2.3, 3.4, 6, -1],
  [-2.1, 3.0, 4, 1],
];
const MAIN_TENT: [number, number, number, number] = [0.8, 2.05, 0, -1];

/**
 * Outros manifestantes (figurantes desenhados, sempre longe da câmara: as personagens oficiais são só as quatro).
 * [x, z, roupa, cabelo, pose, cartaz]. pose: "cartaz" (cartaz num pau), "punho" (punho no ar), "conversa".
 */
type Pose = "cartaz" | "punho" | "conversa";
const PEOPLE: [number, number, number, number, Pose, string?][] = [
  [-3.1, 7.1, 0, 0, "cartaz", "RENDAS|JUSTAS"],
  [-2.55, 7.4, 3, 2, "conversa"],
  [-1.5, 7.9, 1, 1, "punho"],
  [0.35, 8.3, 4, 3, "cartaz", "CASAS PARA|VIVER"],
  [1.05, 8.0, 2, 0, "conversa"],
  [2.35, 9.0, 5, 1, "cartaz", "NÃO AOS|DESPEJOS"],
  [3.0, 6.1, 6, 2, "punho"],
  [-0.4, 10.9, 1, 3, "cartaz", "HABITAÇÃO|DIGNA"],
  [-2.6, 11.2, 2, 1, "conversa"],
  [1.7, 11.6, 0, 0, "punho"],
  [-3.7, 5.3, 4, 2, "conversa"],
  [3.7, 4.2, 3, 0, "cartaz", "CASA SIM,|LUXO NÃO"],
];
const CLOTHES = ["#3d6fb6", "#c0392b", "#2e8b57", "#7d5ba6", "#e0a020", "#5a6470", "#d35f8d"];
const PANTS = ["#2b3445", "#4a4036", "#1f2a3a", "#5b5f66"];
const SKIN = ["#e8b896", "#c68b62", "#8d5a3b", "#f1cfb2"];
const HAIR = ["#2a1d14", "#6b4a2b", "#b8b8b8", "#d9b45a"];

const Protester: React.FC<{ x: number; z: number; shirt: number; hair: number; pose: Pose; sign?: string; frame: number }> = ({
  x, z, shirt, hair, pose, sign, frame,
}) => {
  const foot = P(x, 0, z);
  const s = (1.65 * F) / z / 170; // figura desenhada com 170 px de altura
  const phase = x * 3.1 + z;
  const bob = Math.sin(frame * 0.11 + phase) * 2.2;
  const wave = Math.sin(frame * 0.07 + phase) * (pose === "cartaz" ? 5 : 9);
  const skin = SKIN[(shirt + hair) % SKIN.length];
  return (
    <g transform={`translate(${foot.x} ${foot.y}) scale(${s})`} filter="url(#figurante-longe)" opacity={0.92}>
      <ellipse cx={0} cy={0} rx={30} ry={6} fill="#000" opacity={0.15} />
      <g transform={`translate(0 ${bob - 2})`}>
        <rect x={-15} y={-82} width={13} height={80} rx={5} fill={PANTS[shirt % PANTS.length]} />
        <rect x={2} y={-82} width={13} height={80} rx={5} fill={PANTS[shirt % PANTS.length]} />
        <ellipse cx={-9} cy={-2} rx={11} ry={5} fill="#222" />
        <ellipse cx={9} cy={-2} rx={11} ry={5} fill="#222" />
        <rect x={-23} y={-140} width={46} height={66} rx={14} fill={CLOTHES[shirt % CLOTHES.length]} />
        {/* braço esquerdo, sempre em baixo */}
        <path d="M-20 -132 Q-30 -105 -27 -84" stroke={CLOTHES[shirt % CLOTHES.length]} strokeWidth={11} strokeLinecap="round" fill="none" />
        <circle cx={-27} cy={-82} r={6} fill={skin} />
        {pose === "conversa" && (
          <>
            <path d={`M20 -132 Q34 -112 ${24 + wave * 0.6} -98`} stroke={CLOTHES[shirt % CLOTHES.length]} strokeWidth={11} strokeLinecap="round" fill="none" />
            <circle cx={24 + wave * 0.6} cy={-96} r={6} fill={skin} />
          </>
        )}
        {pose === "punho" && (
          <g transform={`rotate(${wave} 20 -132)`}>
            <path d="M20 -132 Q30 -160 26 -190" stroke={CLOTHES[shirt % CLOTHES.length]} strokeWidth={11} strokeLinecap="round" fill="none" />
            <circle cx={26} cy={-194} r={8} fill={skin} />
          </g>
        )}
        <circle cx={0} cy={-156} r={16} fill={skin} />
        <path d="M-16 -158 Q-15 -176 0 -176 Q15 -176 16 -158 Q8 -168 -16 -158 Z" fill={HAIR[hair]} />
      </g>
      {pose === "cartaz" && sign && (
        <g transform={`translate(0 ${bob - 2}) rotate(${wave} 20 -120)`}>
          <path d="M20 -132 Q30 -128 24 -118" stroke={CLOTHES[shirt % CLOTHES.length]} strokeWidth={11} strokeLinecap="round" fill="none" />
          <rect x={18} y={-235} width={5} height={120} fill="#8a5a33" />
          <circle cx={22} cy={-118} r={7} fill={skin} />
          <CardboardSign cx={20} by={-205} w={92} text={sign} tilt={0} />
        </g>
      )}
    </g>
  );
};

const personAt = (frame: number) => ([x, z, shirt, hair, pose, sign]: (typeof PEOPLE)[number]) => (
  <Protester key={`p${x}-${z}`} x={x} z={z} shirt={shirt} hair={hair} pose={pose} sign={sign} frame={frame} />
);


const tentAt = ([x, z, color, door, sign]: [number, number, number, number, string?]) => {
  const p = P(x, 0, z);
  return <Tent key={`${x}-${z}`} cx={p.x} by={p.y} w={(1.3 * F) / z} color={color} door={door} sign={sign} />;
};

/** Faixa de pano pendurada entre dois paus. */
const Banner: React.FC = () => {
  const z = 5.6;
  const a = P(-0.35, 0, z);
  const b = P(2.75, 0, z);
  const top = P(0, 2.15, z).y;
  const bottom = P(0, 1.45, z).y;
  const sag = 10;
  return (
    <g>
      <rect x={a.x - 5} y={top - 20} width={10} height={a.y - top + 20} fill="#8a5a33" />
      <rect x={b.x - 5} y={top - 20} width={10} height={b.y - top + 20} fill="#8a5a33" />
      <path
        d={`M${a.x} ${top} Q${(a.x + b.x) / 2} ${top + sag} ${b.x} ${top} L${b.x} ${bottom} Q${(a.x + b.x) / 2} ${bottom + sag} ${a.x} ${bottom} Z`}
        fill="#fbf8f1"
        stroke="#d8d0c0"
        strokeWidth={3}
      />
      <text
        x={(a.x + b.x) / 2}
        y={(top + bottom) / 2 + sag / 2 + 20}
        textAnchor="middle"
        fontFamily='"Segoe Print", "Comic Sans MS", cursive'
        fontWeight={900}
        fontSize={56}
        fill="#c62828"
        letterSpacing={4}
      >
        ACAMPADA
      </text>
    </g>
  );
};

const Clouds: React.FC = () => (
  <g fill="#fff" opacity={0.9}>
    {[
      [180, 170, 1],
      [760, 120, 1.3],
      [930, 330, 0.8],
      [420, 420, 0.7],
    ].map(([x, y, s]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
        <ellipse cx={0} cy={0} rx={90} ry={34} />
        <ellipse cx={-50} cy={8} rx={60} ry={26} />
        <ellipse cx={55} cy={6} rx={70} ry={28} />
        <ellipse cx={10} cy={-22} rx={52} ry={30} />
      </g>
    ))}
  </g>
);

/** Céu de noite: azul-escuro, estrelas e lua (por cima do céu de dia, com opacidade `night`). */
const NightSky: React.FC<{ night: number }> = ({ night }) => (
  <g opacity={night}>
    <rect width={W} height={HORIZON + 80} fill="url(#ceu-noite)" />
    {Array.from({ length: 40 }, (_, i) => (
      <circle key={i} cx={(i * 263) % W} cy={(i * 137) % 760} r={i % 5 === 0 ? 2.6 : 1.5} fill="#fff" opacity={0.5 + (i % 3) * 0.2} />
    ))}
    <circle cx={820} cy={210} r={46} fill="#f6f1d8" />
    <circle cx={840} cy={198} r={42} fill="#16234a" opacity={0.25} />
  </g>
);

/**
 * Fundo da acampada: céu, prédios, teatro, coluna, chafariz, calçada e as tendas de trás.
 * `mainTent` = tenda laranja grande da frente (o flash do Ginja); `night` 0–1 = anoitecer.
 */
export const AcampadaBackground: React.FC<{ mainTent?: boolean; night?: number; frame?: number }> = ({
  mainTent = true,
  night = 0,
  frame = 0,
}) => {
  // tendas e figurantes juntos, desenhados do mais longe para o mais perto
  const layer = (min: number, max: number) =>
    [
      ...TENTS.filter(([, z]) => z >= min && z < max).map((t) => ({ z: t[1], el: tentAt(t) })),
      ...PEOPLE.filter(([, z]) => z >= min && z < max).map((p) => ({ z: p[1], el: personAt(frame)(p) })),
    ]
      .sort((a, b) => b.z - a.z)
      .map((d) => d.el);
  const far = layer(9, 99);
  const mid = layer(5.6, 9);
  const near = layer(0, 5.6);
  return (
    <svg viewBox={`0 0 ${W} 1920`} width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="ceu-rossio" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5fb2ea" />
          <stop offset="1" stopColor="#cfe9f7" />
        </linearGradient>
        <linearGradient id="ceu-noite" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a1430" />
          <stop offset="1" stopColor="#2b3f73" />
        </linearGradient>
        <filter id="figurante-longe" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.6" />
          <feColorMatrix type="saturate" values="0.7" />
        </filter>
        <linearGradient id="neblina-rossio" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9eef2" stopOpacity={0.75} />
          <stop offset="0.25" stopColor="#e9eef2" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect width={W} height={1920} fill="url(#ceu-rossio)" />
      <Clouds />
      {night > 0 && <NightSky night={night} />}
      {/* chão: calcário branco com ondas de basalto */}
      <rect x={0} y={HORIZON} width={W} height={1920 - HORIZON} fill="#ece8de" />
      <g fill="#34353a">
        {WAVES.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <rect x={0} y={P(0, 0, FAR).y} width={W} height={260} fill="url(#neblina-rossio)" />
      <Theatre />
      <SideBuildings side={-1} night={night} />
      <SideBuildings side={1} night={night} />
      {far}
      <Column x={-1.9} z={11.6} />
      <Fountain x={2.7} z={9.2} />
      {mid}
      <Banner />
      {near}
      {night < 0.5 && (
        <>
          <Pigeon x={-0.3} z={2.6} />
          <Pigeon x={0.15} z={2.9} flip />
          <Pigeon x={-1.0} z={3.6} flip />
        </>
      )}
      {mainTent && tentAt(MAIN_TENT)}
    </svg>
  );
};

export interface SignLine {
  text: string;
  size: number;
  color?: string;
}

/**
 * Cartaz de cartão num pau, nas coordenadas do PNG de quem o segura (vai na prop `behind`,
 * para balançar com o corpo). `hand` = onde a mão agarra o pau; o cartão fica `lift` px acima da mão,
 * inclinado `tilt` graus. `pop` 0–1 faz o cartaz aparecer a crescer.
 */
export const HeldSign: React.FC<{
  hand: { x: number; y: number };
  lines: SignLine[];
  width: number;
  lift: number;
  tilt?: number;
  lean?: number;
  pop?: number;
  /** 0–1: parte do texto já escrita (o cartaz a ser feito à mão, letra a letra). */
  reveal?: number;
}> = ({ hand, lines, width, lift, tilt = -5, lean = 0, pop = 1, reveal = 1 }) => {
  const totalChars = lines.reduce((n, l) => n + l.text.length, 0);
  let budget = Math.round(totalChars * Math.min(1, Math.max(0, reveal)));
  const shown = lines.map((l) => {
    const k = Math.min(l.text.length, budget);
    budget -= k;
    return l.text.slice(0, k);
  });
  const height = lines.reduce((h, l) => h + l.size * 1.12, 0) + 46;
  const top = hand.y - lift - height;
  return (
    <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <g transform={`rotate(${lean} ${hand.x} ${hand.y}) translate(${hand.x} ${hand.y}) scale(${pop}) translate(${-hand.x} ${-hand.y})`}>
        {/* pau (por trás da mão) */}
        <rect x={hand.x - 7} y={top + height - 30} width={15} height={lift + 50} rx={5} fill="#b07a45" />
        <rect x={hand.x + 3} y={top + height - 30} width={5} height={lift + 50} fill="#8a5a33" />
        <g transform={`rotate(${tilt} ${hand.x} ${top + height})`}>
          <path
            d={`M${hand.x - width / 2} ${top + 6} L${hand.x + width / 2 - 4} ${top - 4} L${hand.x + width / 2 + 4} ${top + height - 8}
                L${hand.x + width * 0.2} ${top + height} L${hand.x + width * 0.16} ${top + height + 12} L${hand.x + width * 0.11} ${top + height - 2}
                L${hand.x - width / 2 + 6} ${top + height + 4} Z`}
            fill="#d9a865"
            stroke="#9c6b31"
            strokeWidth={4}
          />
          <path d={`M${hand.x - width / 2 + 14} ${top + 20} L${hand.x + width / 2 - 14} ${top + 12}`} stroke="#c4904e" strokeWidth={3} opacity={0.6} />
          <rect x={hand.x - 24} y={top + height - 44} width={48} height={20} fill="#f3edd6" opacity={0.85} transform={`rotate(8 ${hand.x} ${top + height - 34})`} />
          {lines.map((l, i) => {
            const y = top + 26 + lines.slice(0, i + 1).reduce((h, x) => h + x.size * 1.12, 0) - l.size * 0.25;
            return (
              <text
                key={i}
                x={hand.x}
                y={y}
                textAnchor="middle"
                fontFamily='"Segoe Print", "Comic Sans MS", cursive'
                fontWeight={900}
                fontSize={l.size}
                fill={l.color ?? "#1b1b1b"}
              >
                {shown[i]}
              </text>
            );
          })}
        </g>
      </g>
    </svg>
  );
};

/** Punho do Ginja no PNG (472x719): o pau passa por x≈80, a mão fecha em y≈130–180. */
export const GINJA_FIST = { x: 80, y: 170 };

/** Cartaz do flash: "QUERO UMA CASA AGORA!". */
export const GinjaSign: React.FC = () => (
  <HeldSign
    hand={GINJA_FIST}
    width={372}
    lift={60}
    lines={[
      { text: "QUERO UMA", size: 50 },
      { text: "CASA", size: 70 },
      { text: "AGORA!", size: 60, color: "#c62828" },
    ]}
  />
);

/**
 * Plano da acampada: o Ginja de pé ao lado da tenda, de cartaz no ar, a falar por cima.
 * Entra com um flash branco e a câmara aproxima-se devagar dele.
 */
export const AcampadaShot: React.FC<{
  frame: number;
  talking: boolean;
  mouth?: MouthShape;
  energy?: number;
}> = ({ frame, talking, mouth, energy }) => {
  const push = interpolate(frame, [0, 160], [1, 1.07], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const pop = interpolate(frame, [0, 7], [1.06, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const flash = interpolate(frame, [0, 5], [0.9, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push * pop})`, transformOrigin: "360px 900px" }}>
        <AcampadaBackground />
        <svg viewBox={`0 0 ${W} 1920`} width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
          <ellipse cx={420} cy={1688} rx={230} ry={26} fill="#000" opacity={0.25} />
        </svg>
        <Ginja
          height={760}
          talking={talking}
          mouth={mouth}
          energy={energy}
          frameOffset={41}
          behind={<GinjaSign />}
          style={{ position: "absolute", left: 160, bottom: 230 }}
        />
      </div>
      <AbsoluteFill style={{ backgroundColor: "white", opacity: flash }} />
    </AbsoluteFill>
  );
};
