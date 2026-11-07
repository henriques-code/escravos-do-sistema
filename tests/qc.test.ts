// Testes das funções puras do QC e das exportações (src/lib/qc-core.ts). Correr: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Scene } from "../src/remotion/scenes";
import {
  brasileirismos, classificarFala, construirSrt, lerLoudnorm, lerSilencios, semelhanca, silencioIntencional, veredito,
} from "../src/lib/qc-core";

test("semelhança ignora acentos, maiúsculas e pontuação", () => {
  assert.equal(semelhanca("Ó mãe! É ali a manifestação!", "o mae e ali a manifestacao"), 1);
});

test("semelhança baixa quando faltam ou mudam palavras", () => {
  const s = semelhanca("Calma, mulher! Trouxe tudo! Tenda, comida, cerveja", "Calma mulher trouxe a tenda");
  assert.ok(s < 0.85 && s > 0.3, `foi ${s}`);
  assert.equal(classificarFala(0.9), "passa");
  assert.equal(classificarFala(0.75), "aviso");
  assert.equal(classificarFala(0.5, "Tu não sabes sequer o que é especular"), "falha");
});

test("fala curta nunca chumba sozinha; fala revista pelo João passa; hífen não conta", () => {
  assert.equal(classificarFala(0, "Qual?"), "aviso");
  assert.equal(classificarFala(0.5, "Tu não sabes sequer o que é especular", true), "passa");
  assert.equal(semelhanca("cala-te", "calate"), 1);
});

test("brasileirismos: deteta 'você', gerúndio e vocabulário; aceita 'vocês' e PT-PT", () => {
  assert.equal(brasileirismos("Você está fazendo isso no celular?").length, 3);
  assert.deepEqual(brasileirismos("Vocês estão a fazer isso no telemóvel?"), []);
  assert.deepEqual(brasileirismos("Onde é que se vai à casa de banho?"), []);
});

test("lê o resumo do loudnorm e os silêncios do ffmpeg", () => {
  const ln = lerLoudnorm('[Parsed_loudnorm_0 @ 0x1]\n{\n\t"input_i" : "-14.32",\n\t"input_tp" : "-1.80",\n\t"input_lra" : "6.1"\n}');
  assert.deepEqual(ln, { lufs: -14.32, pico: -1.8 });
  const s = lerSilencios("[silencedetect @ 0x1] silence_start: 10.5\n[silencedetect @ 0x1] silence_end: 12.0 | silence_duration: 1.5\n");
  assert.deepEqual(s, [{ inicio: 10.5, fim: 12, duracao: 1.5 }]);
});

const cenas = [
  { id: "01-ze", start: 0, end: 4, speaker: "ze", text: "Ó Ginja! Já são onze da manhã." },
  { id: "02-tia", start: 4, end: 6, speaker: "tia", text: "Cala-te!", action: "canOpen" },
  { id: "03-none", start: 6, end: 9, speaker: "none", silence: 3 },
] as unknown as Scene[];

test("silêncio numa cena muda é intencional; a meio de uma fala não é", () => {
  assert.equal(silencioIntencional(cenas, { inicio: 6.5, fim: 8 }), true);
  assert.equal(silencioIntencional(cenas, { inicio: 1, fim: 2 }), false);
});

test("SRT: etiqueta do orador, tempos em ordem e fala só depois do efeito sonoro da lata", () => {
  const srt = construirSrt(cenas);
  assert.match(srt, /^1\n00:00:00,000 --> 00:00:02,000\nZÉ: Ó Ginja!/);
  assert.match(srt, /00:00:04,980 --> 00:00:06,000\nTIA ZÉ: Cala-te!/);
  assert.doesNotMatch(srt, /none/);
});

test("veredito: uma falha obrigatória chumba; avisos e verificações manuais não", () => {
  const base = { nome: "x", medido: "", criterio: "", obrigatoria: true };
  assert.equal(veredito([{ ...base, id: "a", resultado: "passa" }, { ...base, id: "b", resultado: "aviso" }, { ...base, id: "c", resultado: "manual" }]), "PASSA");
  assert.equal(veredito([{ ...base, id: "a", resultado: "falha" }]), "NÃO PASSA");
});
