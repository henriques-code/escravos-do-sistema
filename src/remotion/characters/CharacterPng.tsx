import { Img, staticFile, useCurrentFrame } from "remotion";
import { resolveMouth, type MouthShape } from "../components/Mouth";
import { blinkAmount, wobble } from "./naturalMotion";
import type { Rig, RigLayer } from "./types";

export interface CharacterPngProps {
  /** Altura em píxeis no vídeo; a largura segue a proporção do recorte. */
  height: number;
  talking?: boolean;
  /** Força uma boca (para lip sync com o Rhubarb). */
  mouth?: MouthShape;
  /** Energia da fala (0–1) vinda do áudio: gestos e acenos seguem as sílabas fortes. */
  energy?: number;
  frameOffset?: number;
  /** Abana-se todo (ex.: o Birra contente). */
  wiggle?: boolean;
  /** Graus extra para cada braço solto (gesto de apontar), somados à gesticulação. */
  armBoost?: [number, number];
  /** Desenhado por trás do corpo, nas coordenadas do PNG, e mexe com ele (ex.: o pau de um cartaz). */
  behind?: React.ReactNode;
  /** Adereços presos a cada braço solto (ex.: telemóvel, saco), nas coordenadas do PNG e a rodar com o braço:
   *  `back` fica por trás do braço (o que a mão agarra), `front` por cima (o saco pendurado). */
  armProps?: ({ back?: React.ReactNode; front?: React.ReactNode } | undefined)[];
  style?: React.CSSProperties;
}

interface Motion {
  /** Graus de balanço lateral em repouso. */
  sway: number;
  /** Velocidade da respiração (frames por radiano). */
  breath: number;
  /** Boca entreaberta em repouso, 0–1 (o Birra arfa). */
  idleOpen?: (frame: number) => number;
  /** Faz o ruído e as piscadelas de cada personagem serem diferentes. */
  seed?: number;
  /** Pálpebras (olho fechado) que descem por cima dos olhos para piscar. */
  eyes?: RigLayer[];
}

const OPEN: Record<MouthShape, number> = { closed: 0, half: 0.5, open: 1 };

/**
 * Anima um recorte 3D em camadas, ao estilo 2.5D:
 * - corpo: respiração (estica/encolhe a partir dos pés) e balanço irregular (sem ciclo óbvio);
 * - a falar: saltinhos, inclinação e gestos dos braços que seguem a energia do áudio;
 * - olhos: piscadelas a intervalos irregulares (pálpebra que desce);
 * - boca: troca para a boca real meio aberta (`mouthHalf`) ou desce o maxilar
 *   recortado (`jaw`), mostrando o interior escuro da boca por trás.
 */
export const CharacterPng: React.FC<CharacterPngProps & { rig: Rig; motion: Motion }> = ({
  rig,
  motion,
  height,
  talking = false,
  mouth,
  energy,
  frameOffset = 0,
  wiggle = false,
  armBoost,
  behind,
  armProps,
  style,
}) => {
  const frame = useCurrentFrame() + frameOffset;
  const scale = height / rig.height;
  const seed = motion.seed ?? 0;

  // Sem lip sync (energy indefinida) a fala volta ao ritmo fixo de antes.
  const e = talking ? energy ?? Math.abs(Math.sin(frame / 4)) : 0;
  const breath = Math.sin(frame / motion.breath) + wobble(frame, seed + 5) * 0.3;
  const sway = wiggle ? Math.sin(frame / 2.2) * 3 : wobble(frame, seed) * motion.sway * 1.6;
  const shiftX = wobble(frame + 300, seed + 9) * 3; // o peso passa de um pé para o outro
  const talkBob = e * 7;
  const talkTilt = wobble(frame * 3, seed + 2) * 1.6 * e;
  const bodyTransform = [
    `translate(${shiftX}px, ${-talkBob}px)`,
    `rotate(${sway + talkTilt}deg)`,
    `scale(${1 - breath * 0.006}, ${1 + breath * 0.012})`,
  ].join(" ");

  const shape = resolveMouth(frame, talking, mouth);
  const open = talking || mouth ? OPEN[shape] : motion.idleOpen?.(frame) ?? 0;

  const layer = (l: { x: number; y: number; w: number; h: number }): React.CSSProperties => ({
    position: "absolute",
    left: l.x,
    top: l.y,
    width: l.w,
    height: l.h,
  });

  const jawDrop = rig.seam ? open * rig.seam.drop : 0;
  const blink = motion.eyes ? blinkAmount(frame, seed) : 0;

  return (
    <div style={{ width: rig.width * scale, height, ...style }}>
      <div style={{ width: rig.width, height: rig.height, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
        <div
          style={{
            position: "relative",
            width: rig.width,
            height: rig.height,
            transform: bodyTransform,
            transformOrigin: "50% 100%",
          }}
        >
          {behind}
          <Img src={staticFile(rig.base)} style={layer({ x: 0, y: 0, w: rig.width, h: rig.height })} />

          {/* Braços: a falar, abanam os punhos em alternância, com força nas sílabas fortes. */}
          {rig.arms?.map((arm, i) => {
            const wave = Math.sin(frame / 3.2 + i * Math.PI) * 0.7 + Math.sin(frame / 5.3 + i * 2) * 0.3;
            const angle = talking
              ? wave * (2 + 15 * e) * (i === 0 ? 1 : -1)
              : wobble(frame + i * 90, seed + i) * 2.5; // parados, os braços descaem e voltam devagar
            return (
              <div
                key={arm.src}
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: rig.width,
                  height: rig.height,
                  transform: `rotate(${angle + (armBoost?.[i] ?? 0)}deg)`,
                  transformOrigin: `${arm.px}px ${arm.py}px`,
                }}
              >
                {armProps?.[i]?.back}
                <Img src={staticFile(arm.src)} style={layer(arm)} />
                {armProps?.[i]?.front}
              </div>
            );
          })}

          {/* Piscar: a pálpebra desce de cima e volta a subir. */}
          {motion.eyes && blink > 0 &&
            motion.eyes.map((lid) => (
              <Img
                key={lid.src}
                src={staticFile(lid.src)}
                style={{ ...layer(lid), clipPath: `inset(0 0 ${(1 - blink) * 100}% 0)` }}
              />
            ))}

          {rig.mouthHalf && open > 0 && (
            <Img
              src={staticFile(rig.mouthHalf.src)}
              style={{
                ...layer(rig.mouthHalf),
                // "open" estica a boca meio aberta a partir do lábio de cima.
                transform: `scaleY(${open >= 1 ? 1.25 : 1})`,
                transformOrigin: "50% 35%",
              }}
            />
          )}

          {rig.jaw && rig.seam && (
            <>
              {jawDrop > 0.5 && (
                <div
                  style={{
                    position: "absolute",
                    left: rig.seam.x - rig.seam.rx,
                    top: rig.seam.y - 2,
                    width: rig.seam.rx * 2,
                    height: jawDrop + 6,
                    borderRadius: "50%",
                    background: "radial-gradient(ellipse at 50% 30%, #1e0505, #4a1414)",
                  }}
                />
              )}
              <Img
                src={staticFile(rig.jaw.src)}
                style={{ ...layer(rig.jaw), transform: `translateY(${jawDrop}px)` }}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};
