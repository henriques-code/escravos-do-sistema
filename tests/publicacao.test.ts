// Testes da proteção de publicação (guard.ts) e do plano da fila (publish-plan.ts). Sem rede.
import assert from "node:assert/strict";
import { test } from "node:test";
import { planear, type Manifesto, type QueueItem } from "../src/lib/publish-plan";
import { assertPublishAllowed, isApproved } from "../src/publishers/guard";

const ok = { ok: true, data: "2026-11-08", citacao: "OK para o YouTube" };

test("guard: sem aprovação só deixa privado; Instagram nunca", () => {
  assert.doesNotThrow(() => assertPublishAllowed("youtube", undefined, "private"));
  assert.doesNotThrow(() => assertPublishAllowed("tiktok", undefined, "SELF_ONLY"));
  assert.throws(() => assertPublishAllowed("youtube", undefined, "public"), /Bloqueado/);
  assert.throws(() => assertPublishAllowed("tiktok", undefined, "PUBLIC_TO_EVERYONE"), /Bloqueado/);
  assert.throws(() => assertPublishAllowed("instagram", undefined), /Bloqueado/);
});

test("guard: aprovação incompleta (sem data ou sem citação) não conta", () => {
  assert.equal(isApproved({ ok: true, data: "", citacao: "OK" }), false);
  assert.equal(isApproved({ ok: true, data: "2026-11-08", citacao: "  " }), false);
  assert.equal(isApproved({ ok: false, data: "2026-11-08", citacao: "OK" }), false);
  assert.throws(() => assertPublishAllowed("youtube", { ok: true, data: "", citacao: "OK" }, "public"), /Bloqueado/);
  assert.doesNotThrow(() => assertPublishAllowed("youtube", ok, "public"));
});

const item = (extra: Partial<QueueItem> = {}): QueueItem => ({
  id: "ep", title: "T", description: "D", platforms: ["youtube", "tiktok"], props: {}, ...extra,
});
const bom: Manifesto = { qc: { veredito: "PASSA", atual: true }, forcado: false, plataformas: { youtube: { ficheiro: "f.mp4", cabe: true }, tiktok: { ficheiro: "f.mp4", cabe: true } } };

test("plano: o antigo approved: true já não publica nada", () => {
  assert.ok(planear(item({ approved: true }), bom).every((p) => p.acao === "saltar"));
});

test("plano: o OK do YouTube não vale para o TikTok", () => {
  const plano = planear(item({ approvals: { youtube: ok } }), bom);
  assert.equal(plano.find((p) => p.plataforma === "youtube")!.acao, "publicar");
  assert.equal(plano.find((p) => p.plataforma === "tiktok")!.acao, "saltar");
});

test("plano: sem exportação, com QC a falhar, forçada ou longa demais → não publica", () => {
  const a = item({ approvals: { youtube: ok }, platforms: ["youtube"] });
  assert.match(planear(a, null)[0].motivo, /exportar/);
  assert.match(planear(a, { ...bom, qc: { veredito: "NÃO PASSA", atual: true } })[0].motivo, /QC/);
  assert.match(planear(a, { ...bom, forcado: true })[0].motivo, /forçada/);
  assert.match(planear(a, { ...bom, plataformas: { youtube: { ficheiro: "f.mp4", cabe: false } } })[0].motivo, /limite/);
});

test("plano: o que já foi publicado não se publica outra vez", () => {
  const a = item({ approvals: { youtube: ok }, platforms: ["youtube"], publicado: { youtube: { id: "x", data: "2026-11-08" } } });
  assert.match(planear(a, bom)[0].motivo, /já publicado/);
});
