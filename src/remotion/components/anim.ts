import type React from "react";
import type { MouthShape } from "./Mouth";

export interface CharacterProps {
  /** Altura em píxeis; a largura segue a proporção do desenho. */
  height: number;
  /** Anima a boca como se estivesse a falar. */
  talking?: boolean;
  /** Força uma boca específica (para lip sync com o Rhubarb). */
  mouth?: MouthShape;
  /** Desfasa as animações para as personagens não piscarem todas ao mesmo tempo. */
  frameOffset?: number;
  style?: React.CSSProperties;
}

export const breathe = (frame: number, speed = 12, amp = 4) =>
  Math.sin(frame / speed) * amp;

/** Escala vertical dos olhos: fecha durante ~4 frames a cada `period`. */
export const blinkScale = (frame: number, period = 96) => {
  const t = frame % period;
  return t < 2 ? 0.1 : t < 4 ? 0.5 : 1;
};

export const scaleAt = (cx: number, cy: number, sx: number, sy: number) =>
  `translate(${cx} ${cy}) scale(${sx} ${sy}) translate(${-cx} ${-cy})`;
