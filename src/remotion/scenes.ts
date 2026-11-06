import { z } from "zod";

export const speakerSchema = z.enum(["ze", "tia", "ginja", "birra", "none"]);
export type Speaker = z.infer<typeof speakerSchema>;

/** Deslocação de uma personagem (posições): anda até `x`,`y` px a partir do seu lugar de origem. */
export const moveSchema = z.object({
  who: speakerSchema,
  x: z.number(),
  y: z.number().optional(),
  /** Segundos desde o início da cena. */
  at: z.number().optional(),
  /** Quanto tempo leva a chegar (s). */
  duration: z.number().optional(),
});
export type Move = z.infer<typeof moveSchema>;

/**
 * Gestos de corpo inteiro:
 * stomp = bate o pé (duas pancadas com a câmara a tremer); slump = afunda-se na cadeira;
 * shrug = encolhe os ombros; leanBack = recosta-se; leanIn = inclina-se para a frente;
 * point = aponta com o braço (só quem tem braços soltos: Zé); headShake = abana a cabeça em "não".
 */
export const gestureSchema = z.object({
  who: speakerSchema,
  type: z.enum(["stomp", "slump", "shrug", "leanBack", "leanIn", "point", "headShake"]),
  at: z.number().optional(),
  duration: z.number().optional(),
  /** Para onde: 1 = direita, -1 = esquerda (leanIn, point). */
  dir: z.number().optional(),
});
export type Gesture = z.infer<typeof gestureSchema>;

/**
 * Corte para outro sítio durante parte de uma cena (a voz continua por cima).
 * acampada = o Ginja com o cartaz na Acampada do Rossio (manifestação pelo direito à habitação).
 */
export const cutawaySchema = z.object({
  /** acampada = flash do Ginja com cartaz; telemovel = grande plano do ecrã do Zé; cartao = texto final em fundo preto. */
  place: z.enum(["acampada", "telemovel", "cartao"]),
  /** telemovel: mensagens no ecrã (de = quem enviou). Sem mensagens, mostra a notificação a vibrar. */
  messages: z.array(z.object({ from: z.enum(["senhorio", "ze"]), text: z.string() })).optional(),
  /** cartao: texto do cartão final. */
  text: z.string().optional(),
  /** Segundos desde o início da cena (por omissão, logo no início). */
  from: z.number().optional(),
  /** Segundos desde o início da cena (por omissão, até ao fim da cena). */
  to: z.number().optional(),
});
export type Cutaway = z.infer<typeof cutawaySchema>;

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
  /**
   * Ações especiais: "bark2" = dois latidos; "canOpen" = abre uma lata (Tshhh!) antes de falar;
   * "tentPop" = a tenda abre de repente (fuuu!) antes de falar.
   */
  action: z.enum(["bark2", "canOpen", "tentPop"]).optional(),
  /** Cena sem fala: dura estes segundos (reações, ações mudas, cartão final). */
  silence: z.number().optional(),
  /** Plano: geral (todos), medio (quem fala, da cintura para cima), grande (cara de quem fala). */
  shot: z.enum(["geral", "medio", "grande"]).optional(),
  /** Para quem a câmara olha (por omissão, quem fala). */
  focus: speakerSchema.optional(),
  /** Acontecimentos da acampada que mudam o cenário a partir desta cena. */
  act: z
    .enum(["arrive", "ginjaSign", "tentPlaque", "birraTent", "tiaSign", "night", "plaqueFall"])
    .optional(),
  /** Abertura da boca frame a frame, gerada a partir do áudio (0 fechada, 1 meio, 2 aberta). */
  lipsync: z.string().optional(),
  /** Posições: quem anda para onde durante esta cena (fica lá até à próxima deslocação). */
  moves: z.array(moveSchema).optional(),
  /** Gestos de corpo durante esta cena. */
  gestures: z.array(gestureSchema).optional(),
  /** Corte para outro cenário durante parte da cena. */
  cutaway: cutawaySchema.optional(),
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
/** Duração do som da tenda a abrir no início das cenas "tentPop" (igual ao tools/voices.py). */
export const TENT_SFX_SECONDS = 0.8;

/** Quando começa a fala da cena (depois de efeitos sonoros iniciais). */
export const speechStart = (scene: Scene) =>
  scene.start +
  (scene.action === "canOpen" ? CAN_SFX_SECONDS : scene.action === "tentPop" ? TENT_SFX_SECONDS : 0);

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

/** Corte ativo neste instante, com o início e o fim em segundos do vídeo. */
export const cutawayAt = (scene: Scene | undefined, seconds: number) => {
  const cut = scene?.cutaway;
  if (!scene || !cut) return undefined;
  const start = scene.start + (cut.from ?? 0);
  const end = cut.to != null ? scene.start + cut.to : scene.end;
  return seconds >= start && seconds < end ? { ...cut, start, end } : undefined;
};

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
