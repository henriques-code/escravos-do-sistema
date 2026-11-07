// Funções puras do controlo de qualidade e das exportações (testadas em tests/qc.test.ts).
import { captionChunks, scenesDuration, speechStart, SPEAKERS, type Scene } from "../remotion/scenes";

export type Resultado = "passa" | "falha" | "aviso" | "manual";
export interface Verificacao {
  id: string;
  nome: string;
  resultado: Resultado;
  medido: string;
  criterio: string;
  obrigatoria: boolean;
  nota?: string;
}

/** Limites de duração por plataforma em segundos (a confirmar nas regras atuais antes de publicar). */
export const LIMITES_PLATAFORMA: Record<string, number> = {
  youtube: 180,
  instagram: 180,
  facebook: 180,
  tiktok: 600,
};

export const ALVO_LUFS = -14;
export const TOLERANCIA_LUFS = 1;
export const PICO_MAX_DBTP = -1;

export function normalizar(texto: string): string[] {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/-/g, "") // "cala-te" = "calate" (o Whisper escreve muitas vezes sem hífen)
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/** Semelhança entre o texto esperado e o transcrito (0–1), por palavras: 2·LCS / (n + m). */
export function semelhanca(esperado: string, ouvido: string): number {
  const a = normalizar(esperado);
  const b = normalizar(ouvido);
  if (!a.length && !b.length) return 1;
  if (!a.length || !b.length) return 0;
  const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return (2 * dp[a.length][b.length]) / (a.length + b.length);
}

/**
 * Classificação da fala: ≥ 0,85 passa; 0,70–0,85 aviso (rever a ouvir); < 0,70 falha.
 * Falas de 1–2 palavras (ex.: "Qual?", "Ó Zéééé!") nunca chumbam sozinhas: o Whisper erra muito nelas → aviso.
 * Uma fala que o João ouviu e confirmou (content/episodios/<id>.qc-revisto.json) passa, e isso fica registado.
 */
export function classificarFala(sim: number, esperado = "", revisto = false): Resultado {
  const r: Resultado = sim >= 0.85 ? "passa" : sim >= 0.7 ? "aviso" : "falha";
  if (r !== "passa" && revisto) return "passa";
  if (r === "falha" && normalizar(esperado).length <= 2) return "aviso";
  return r;
}

// Palavra inteira com acentos: o \b do JavaScript não trata "ê", "ô"… como letras.
const palavra = (p: string) => new RegExp(`(?<!\\p{L})(?:${p})(?!\\p{L})`, "iu");
// "vocês" (plural) é normal em PT-PT; só o "você" singular soa a PT-BR no registo da série.
const BRASILEIRISMOS: [RegExp, string][] = [
  [palavra("você"), '"você" (em PT-PT de bairro usa-se "tu" ou o nome)'],
  [palavra("(?:estou|estás|está|estamos|estão|estava|estavam)\\s+\\p{L}+ndo"), 'gerúndio ("estou fazendo" → "estou a fazer")'],
  [palavra("legal"), '"legal" (→ "fixe")'],
  [palavra("ônibus|onibus"), '"ônibus" (→ "autocarro")'],
  [palavra("celular"), '"celular" (→ "telemóvel")'],
  [palavra("banheiro"), '"banheiro" (→ "casa de banho")'],
  [palavra("geladeira"), '"geladeira" (→ "frigorífico")'],
  [palavra("café da manhã"), '"café da manhã" (→ "pequeno-almoço")'],
  [palavra("garoto"), '"garoto" (→ "miúdo")'],
];

export function brasileirismos(texto: string): string[] {
  return BRASILEIRISMOS.filter(([re]) => re.test(texto)).map(([, nota]) => nota);
}

/** Lê o resumo JSON do filtro loudnorm do ffmpeg (stderr). */
export function lerLoudnorm(stderr: string): { lufs: number; pico: number } | null {
  const m = stderr.match(/\{[^{}]*"input_i"[^{}]*\}/s);
  if (!m) return null;
  const j = JSON.parse(m[0]);
  return { lufs: Number(j.input_i), pico: Number(j.input_tp) };
}

/** Lê os silêncios do filtro silencedetect do ffmpeg (stderr). */
export function lerSilencios(stderr: string): { inicio: number; fim: number; duracao: number }[] {
  const out: { inicio: number; fim: number; duracao: number }[] = [];
  let inicio: number | null = null;
  for (const linha of stderr.split(/\r?\n/)) {
    const s = linha.match(/silence_start:\s*(-?[\d.]+)/);
    if (s) inicio = Number(s[1]);
    const e = linha.match(/silence_end:\s*([\d.]+)\s*\|\s*silence_duration:\s*([\d.]+)/);
    if (e && inicio !== null) {
      out.push({ inicio, fim: Number(e[1]), duracao: Number(e[2]) });
      inicio = null;
    }
  }
  return out;
}

/** Um silêncio é intencional se cair numa cena sem fala (pausa cómica, cena muda ou cartão final). */
export function silencioIntencional(scenes: Scene[], s: { inicio: number; fim: number }): boolean {
  const meio = (s.inicio + s.fim) / 2;
  const cena = scenes.find((c) => meio >= c.start && meio < c.end);
  return !!cena && (cena.speaker === "none" || cena.silence != null || !cena.text);
}

const tempoSrt = (t: number) => {
  const ms = Math.max(0, Math.round(t * 1000));
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  const r = ms % 1000;
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${p(h)}:${p(m)}:${p(s)},${p(r, 3)}`;
};

/** Legendas SRT com os mesmos blocos e tempos que as legendas queimadas (Captions.tsx). */
export function construirSrt(scenes: Scene[]): string {
  const blocos: string[] = [];
  let n = 1;
  for (const cena of scenes) {
    if (!cena.text || cena.speaker === "none") continue;
    const inicio = speechStart(cena);
    const chunks = captionChunks(cena.text);
    const passo = (cena.end - inicio) / chunks.length;
    chunks.forEach((txt, i) => {
      const etiqueta = i === 0 ? `${SPEAKERS[cena.speaker as keyof typeof SPEAKERS].label}: ` : "";
      blocos.push(`${n++}\n${tempoSrt(inicio + i * passo)} --> ${tempoSrt(inicio + (i + 1) * passo)}\n${etiqueta}${txt}\n`);
    });
  }
  return blocos.join("\n");
}

export function veredito(vs: Verificacao[]): "PASSA" | "NÃO PASSA" {
  return vs.some((v) => v.obrigatoria && v.resultado === "falha") ? "NÃO PASSA" : "PASSA";
}

export { scenesDuration };
