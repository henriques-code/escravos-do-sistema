// Movimento "orgânico" das personagens: nada de ciclos regulares que se notam à primeira.

/** Ruído suave entre -1 e 1: três ondas lentas com períodos que nunca se alinham. */
export const wobble = (frame: number, seed = 0): number =>
  (Math.sin(frame / 37 + seed) * 0.55 + Math.sin(frame / 23 + seed * 2.3) * 0.3 + Math.sin(frame / 61 + seed * 3.7) * 0.4) / 1.25;

/** Número pseudo-aleatório estável (0–1) a partir de dois inteiros. */
const hash = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const BLINK_WINDOW = 90; // 3 s: uma piscadela por janela, em sítios diferentes

/** Progresso de uma piscadela que começa em `start`: fecha em 2 frames, fica 1, abre em 3. */
const blinkShape = (d: number): number => {
  if (d < 0) return 0;
  if (d < 2) return (d + 1) / 3;
  if (d < 3) return 1;
  if (d < 6) return 1 - (d - 2) / 4;
  return 0;
};

/**
 * Quanto a pálpebra já desceu (0 aberta, 1 fechada). Um piscar por janela de 3 s,
 * em frames diferentes de personagem para personagem (`seed`), e às vezes um segundo logo a seguir.
 */
export const blinkAmount = (frame: number, seed = 0): number => {
  const k = Math.floor(frame / BLINK_WINDOW);
  let p = 0;
  for (const w of [k - 1, k]) {
    const start = w * BLINK_WINDOW + 18 + Math.floor(hash(w, seed) * 54);
    p = Math.max(p, blinkShape(frame - start));
    if (hash(w + 7, seed) > 0.78) p = Math.max(p, blinkShape(frame - start - 9)); // piscadela dupla
  }
  return p;
};
