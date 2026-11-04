import { z } from "zod";

export const speakerSchema = z.enum(["ze", "tia", "ginja", "birra", "none"]);
export type Speaker = z.infer<typeof speakerSchema>;

export const sceneSchema = z.object({
  id: z.string(),
  /** Segundos desde o início do vídeo. */
  start: z.number(),
  end: z.number(),
  speaker: speakerSchema,
  /** Indicação para o ator de voz (não aparece no vídeo). */
  direction: z.string().optional(),
  /** Fala; vai para a legenda. */
  text: z.string().optional(),
  /** Ficheiro em public/ com a voz desta cena. Se não existir, a cena fica em silêncio. */
  audio: z.string().optional(),
  /** Ações especiais: "bark2" = dois latidos; "canOpen" = abre uma lata (Tshhh!) antes de falar. */
  action: z.enum(["bark2", "canOpen"]).optional(),
  /** Abertura da boca frame a frame, gerada a partir do áudio (0 fechada, 1 meio, 2 aberta). */
  lipsync: z.string().optional(),
});
export type Scene = z.infer<typeof sceneSchema>;

/** Etiqueta e cor da legenda de cada personagem. */
export const SPEAKERS: Record<Exclude<Speaker, "none">, { label: string; color: string }> = {
  ze: { label: "ZÉ", color: "#ff5a4e" },
  tia: { label: "TIA ZÉ", color: "#ff7ac6" },
  ginja: { label: "GINJA", color: "#ffd23f" },
  birra: { label: "BIRRA", color: "#7fd1ff" },
};

/** Duração do som da lata no início das cenas "canOpen" (igual ao tools/voices.py). */
export const CAN_SFX_SECONDS = 0.98;

/** Quando começa a fala da cena (depois de efeitos sonoros iniciais). */
export const speechStart = (scene: Scene) =>
  scene.start + (scene.action === "canOpen" ? CAN_SFX_SECONDS : 0);

const LIPSYNC_SHAPES = ["closed", "half", "open"] as const;

/** Boca do frame atual segundo o lip sync gerado do áudio. */
export const lipsyncMouth = (scene: Scene, frameInScene: number) => {
  if (!scene.lipsync) return undefined;
  const code = Number(scene.lipsync[frameInScene] ?? "0");
  return LIPSYNC_SHAPES[code] ?? "closed";
};

/**
 * Energia da fala (0–1) neste frame, a partir do lip sync: média dos últimos frames,
 * para que gestos e acenos de cabeça sigam as sílabas fortes em vez de um ritmo fixo.
 */
export const speechEnergy = (scene: Scene, frameInScene: number) => {
  if (!scene.lipsync) return undefined;
  let sum = 0;
  for (let i = 0; i < 5; i++) sum += Number(scene.lipsync[Math.max(0, frameInScene - i)] ?? "0") / 2;
  return sum / 5;
};

export const sceneAt =(scenes: Scene[] | undefined, seconds: number) =>
  scenes?.find((s) => seconds >= s.start && seconds < s.end);

export const scenesDuration = (scenes: Scene[]) => Math.max(...scenes.map((s) => s.end));

/** Parte uma fala em blocos curtos (1–2 linhas) para legendas legíveis no telemóvel. */
export const captionChunks = (text: string, maxWords = 7): string[] => {
  // Primeiro por frase; frases longas são divididas em blocos de tamanho parecido.
  const sentences = text.match(/[^.!?…]+[.!?…]+|[^.!?…]+$/g) ?? [text];
  return sentences.flatMap((sentence) => {
    const words = sentence.trim().split(/\s+/).filter(Boolean);
    const parts = Math.ceil(words.length / maxWords);
    const size = Math.ceil(words.length / parts);
    return Array.from({ length: parts }, (_, i) => words.slice(i * size, (i + 1) * size).join(" "));
  });
};
