export interface RigLayer {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Braço recortado que roda à volta do ombro (px, py). */
export interface RigArm extends RigLayer {
  px: number;
  py: number;
}

/** Coordenadas em píxeis do PNG base recortado. */
export interface Rig {
  width: number;
  height: number;
  base: string;
  /** Braços soltos (Zé Manel): gesticulam quando fala. */
  arms?: RigArm[];
  /** Boca meio aberta real, sobreposta ao corpo (Zé Manel). */
  mouthHalf?: RigLayer;
  /** Maxilar recortado que desce para abrir a boca. */
  jaw?: RigLayer;
  /** Linha dos lábios: onde aparece o interior escuro da boca quando o maxilar desce. */
  seam?: { x: number; y: number; rx: number; drop: number };
}
