import { interpolate } from "remotion";
import type { Scene, Speaker } from "./scenes";

/** Cena mais recente de um speaker que já começou (a decorrer ou acabada). */
const lastSceneOf = (scenes: Scene[] | undefined, who: Speaker, seconds: number) =>
  scenes?.filter((s) => s.speaker === who && s.start <= seconds).at(-1);

/**
 * Salto de raiva no início da fala: sobe, cai e encolhe ao aterrar.
 * Devolve o deslocamento vertical (px) e a escala (squash) para o transform.
 */
export const rageJump = (scenes: Scene[] | undefined, who: Speaker, frame: number, fps: number) => {
  const scene = lastSceneOf(scenes, who, frame / fps);
  if (!scene) return { y: 0, sx: 1, sy: 1 };
  const f = frame - Math.round(scene.start * fps);
  const y = f >= 0 && f < 16 ? -Math.sin((Math.PI * f) / 16) * 95 : 0;
  const squash = f >= 16 && f < 24 ? Math.sin((Math.PI * (f - 16)) / 8) : 0;
  return { y, sx: 1 + squash * 0.06, sy: 1 - squash * 0.09 };
};

const WALK_PERIOD = 4.2; // segundos para ir e voltar
const STEPS_PER_SECOND = 2.2;

/**
 * Andar de um lado para o outro enquanto fala: afasta-se até `distance` px e volta,
 * com balanço vertical dos passos. Depois da fala, regressa ao sítio em 0,7 s.
 */
export const pacing = (scenes: Scene[] | undefined, who: Speaker, seconds: number, distance: number) => {
  const scene = lastSceneOf(scenes, who, seconds);
  if (!scene) return { x: 0, y: 0, tilt: 0, turn: 0 };
  const offsetAt = (s: number) => (distance * (1 - Math.cos((2 * Math.PI * s) / WALK_PERIOD))) / 2;
  const s = seconds - scene.start;
  const duration = scene.end - scene.start;

  // Vira-se (rotateY) para o lado para onde anda: a velocidade é proporcional a sin(2πs/T).
  const turnAt = (t: number) => TURN_DEGREES * Math.sin((2 * Math.PI * t) / WALK_PERIOD);

  if (s < duration) {
    // Arranque suave para os passos não começarem bruscamente.
    const ease = interpolate(s, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });
    const step = Math.sin(Math.PI * s * STEPS_PER_SECOND);
    return { x: offsetAt(s), y: -Math.abs(step) * 16 * ease, tilt: step * 2.5 * ease, turn: turnAt(s) * ease };
  }

  const back = interpolate(s - duration, [0, 0.7], [offsetAt(duration), 0], { extrapolateRight: "clamp" });
  const walkingBack = s - duration < 0.7;
  const step = walkingBack ? Math.sin(Math.PI * s * STEPS_PER_SECOND) : 0;
  const turn = interpolate(s - duration, [0, 0.7], [turnAt(duration), 0], { extrapolateRight: "clamp" });
  return { x: back, y: -Math.abs(step) * 12, tilt: step * 2, turn };
};

const TURN_DEGREES = 14;

/**
 * Susto de quem ouve: quando outra personagem começa a falar, encolhe-se e inclina-se
 * para trás e volta ao sítio a oscilar (amortecido). `strength` ~ 1 para quem leva o berro.
 */
export const reaction = (scenes: Scene[] | undefined, who: Speaker, frame: number, fps: number, strength = 1) => {
  const none = { tilt: 0, y: 0 };
  const scene = scenes?.filter((s) => Math.round(s.start * fps) <= frame).at(-1);
  if (!scene || scene.speaker === who || scene.speaker === "none") return none;
  const t = (frame - Math.round(scene.start * fps)) / fps;
  if (t > 1.3) return none;
  const wave = Math.exp(-4 * t) * Math.cos(2 * Math.PI * 2.2 * t);
  return { tilt: -3.5 * strength * wave, y: -7 * strength * Math.max(0, wave) };
};

/** Tremor de câmara quando o Zé aterra do salto de raiva: forte ao início e a morrer em ~10 frames. */
export const landingShake = (scenes: Scene[] | undefined, who: Speaker, frame: number, fps: number) => {
  const scene = lastSceneOf(scenes, who, frame / fps);
  if (!scene) return 0;
  const f = frame - Math.round(scene.start * fps) - 16; // 16 = frame em que aterra (ver rageJump)
  if (f < 0 || f > 12) return 0;
  return Math.sin(f * 2.6) * 6 * (1 - f / 12);
};

/** Onde está a cara de cada personagem no ecrã da cozinha (para a câmara se aproximar de quem fala). */
const FOCUS: Record<Speaker, { x: number; y: number }> = {
  ze: { x: 300, y: 800 },
  tia: { x: 320, y: 1300 },
  ginja: { x: 860, y: 880 },
  birra: { x: 850, y: 1650 },
  none: { x: 540, y: 1000 },
};

const smooth = (x: number) => x * x * (3 - 2 * x);

/**
 * Câmara: aproxima-se devagar de quem fala (de 1,02 a 1,06) e, ao mudar de cena,
 * desliza o ponto de foco para a nova personagem em vez de saltar.
 */
export const camera = (
  scenes: Scene[] | undefined,
  frame: number,
  fps: number,
  /** Deslocamento horizontal de quem anda (a Tia Zé), para a câmara a acompanhar. */
  follow: Partial<Record<Speaker, number>> = {},
) => {
  const seconds = frame / fps;
  const started = scenes?.filter((s) => s.start <= seconds) ?? [];
  const scene = started.at(-1);
  if (!scenes || !scene) return { ox: FOCUS.none.x, oy: FOCUS.none.y, scale: 1.02 };

  const progress = Math.min(1, Math.max(0, (seconds - scene.start) / Math.max(0.1, scene.end - scene.start)));
  const scale = 1.02 + 0.04 * progress;
  const prev = (started.at(-2) ?? scene).speaker;
  const from = { x: FOCUS[prev].x + (follow[prev] ?? 0), y: FOCUS[prev].y };
  const to = { x: FOCUS[scene.speaker].x + (follow[scene.speaker] ?? 0), y: FOCUS[scene.speaker].y };
  const k = smooth(Math.min(1, (seconds - scene.start) / 0.4));
  return { ox: from.x + (to.x - from.x) * k, oy: from.y + (to.y - from.y) * k, scale };
};
