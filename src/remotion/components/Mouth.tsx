// As três bocas dos documentos do projeto (fechada / meio aberta / aberta).
export type MouthShape = "closed" | "half" | "open";

const TALK: MouthShape[] = ["half", "open", "half", "closed", "open", "open", "half", "closed"];

export const resolveMouth = (
  frame: number,
  talking: boolean,
  mouth?: MouthShape,
): MouthShape => {
  if (mouth) return mouth;
  return talking ? TALK[Math.floor(frame / 3) % TALK.length] : "closed";
};

interface MouthProps {
  x: number;
  y: number;
  width: number;
  shape: MouthShape;
  lip?: string;
  /** Curvatura da boca fechada: negativo = carrancudo, positivo = sorriso. */
  curve?: number;
  lipWidth?: number;
}

export const Mouth: React.FC<MouthProps> = ({
  x,
  y,
  width,
  shape,
  lip = "#6b2a20",
  curve = -6,
  lipWidth = width * 0.1,
}) => {
  const h = width / 2;
  if (shape === "closed") {
    return (
      <path
        d={`M${x - h} ${y} Q${x} ${y + curve} ${x + h} ${y}`}
        stroke={lip}
        strokeWidth={lipWidth}
        fill="none"
        strokeLinecap="round"
      />
    );
  }
  const ry = shape === "half" ? width * 0.16 : width * 0.32;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={h * 0.9} ry={ry} fill="#3a0f0f" stroke={lip} strokeWidth={lipWidth * 0.8} />
      <rect x={x - h * 0.55} y={y - ry + 1} width={h * 1.1} height={ry * 0.35} rx={2} fill="#f4efe6" />
      {shape === "open" && <ellipse cx={x} cy={y + ry * 0.5} rx={h * 0.5} ry={ry * 0.4} fill="#e06b7a" />}
    </g>
  );
};
