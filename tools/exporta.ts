// Exportações finais de um episódio, a partir do render (out/<id>.mp4). Não publica nada.
// Uso: npx tsx tools/exporta.ts <id-do-episódio> [--forcar] [--item ficheiro.json (episódio fora da fila, para testes)]
// Cria out/<id>/final/: <id>-final.mp4 (cópia sem recodificar, com faststart), <id>-telemovel.mp4 (540 px, leve),
// <id>.srt (legendas iguais às queimadas), <id>-capa.jpg e manifesto.json (plataformas, SHA-256, último QC).
// Sem QC a passar, recusa exportar (a não ser com --forcar, que fica registado no manifesto).
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Scene } from "../src/remotion/scenes";
import { LIMITES_PLATAFORMA, construirSrt } from "../src/lib/qc-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const id = process.argv[2];
const forcar = process.argv.includes("--forcar");
if (!id) {
  console.error("Uso: npx tsx tools/exporta.ts <id-do-episódio> [--forcar]");
  process.exit(2);
}
const itemArg = process.argv.indexOf("--item");
const fila = JSON.parse(fs.readFileSync(path.join(root, "content", "queue.json"), "utf8"));
const item = itemArg > 0 ? JSON.parse(fs.readFileSync(path.resolve(root, process.argv[itemArg + 1]), "utf8")) : fila.find((x: { id: string }) => x.id === id);
if (!item) throw new Error(`Episódio ${id} não está na fila ativa.`);
const scenes: Scene[] = item.props.scenes;
const src = path.join(root, "out", `${id}.mp4`);
if (!fs.existsSync(src)) throw new Error(`Falta o render: out/${id}.mp4 (npm run render)`);

const qcFile = path.join(root, "out", id, "qc", "qc.json");
const qc = fs.existsSync(qcFile) ? JSON.parse(fs.readFileSync(qcFile, "utf8")) : null;
const qcAtual = qc && fs.statSync(qcFile).mtimeMs >= fs.statSync(src).mtimeMs;
if (!qc || !qcAtual || qc.veredito !== "PASSA") {
  const motivo = !qc ? "não há QC" : !qcAtual ? "o QC é anterior ao render" : `o QC deu ${qc.veredito}`;
  if (!forcar) {
    console.error(`Exportação recusada: ${motivo}. Correr primeiro: npm run qc -- ${id}`);
    process.exit(1);
  }
  console.warn(`AVISO: a exportar sem QC válido (${motivo}), por --forcar.`);
}

const dir = path.join(root, "out", id, "final");
fs.mkdirSync(dir, { recursive: true });
const ff = (...a: string[]) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const sha = (f: string) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");

const final = path.join(dir, `${id}-final.mp4`);
ff("-i", src, "-c", "copy", "-movflags", "+faststart", final);
const tel = path.join(dir, `${id}-telemovel.mp4`);
ff("-i", src, "-vf", "scale=540:-2", "-c:v", "libx264", "-crf", "28", "-preset", "veryfast", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", tel);
const srt = path.join(dir, `${id}.srt`);
fs.writeFileSync(srt, construirSrt(scenes), "utf8");
const capa = path.join(dir, `${id}-capa.jpg`);
const capaCanal = path.join(root, "content", "canal", "capa-escravos-do-sistema-ep1.png");
if (id === "ep01-acampados-por-uma-casa" && fs.existsSync(capaCanal)) ff("-i", capaCanal, "-q:v", "2", capa);
else ff("-ss", "1", "-i", src, "-frames:v", "1", "-q:v", "2", capa);

const dur = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", final], { encoding: "utf8" }));
const manifesto = {
  episodio: id,
  criado: new Date().toISOString(),
  aprovacoes: Object.fromEntries(Object.entries(item.approvals ?? {}).map(([p, a]) => [p, (a as { ok?: boolean }).ok === true])),
  aviso: "Exportar não é publicar: publicar exige o OK do João no chat para este episódio e esta plataforma.",
  qc: qc ? { veredito: qc.veredito, data: qc.data, atual: qcAtual } : null,
  forcado: forcar && (!qc || !qcAtual || qc.veredito !== "PASSA"),
  duracao: Number(dur.toFixed(2)),
  plataformas: Object.fromEntries(
    Object.entries(LIMITES_PLATAFORMA).map(([p, lim]) => [p, { ficheiro: path.basename(final), cabe: dur <= lim, limite: lim, naFila: item.platforms.includes(p) }]),
  ),
  ficheiros: Object.fromEntries([final, tel, srt, capa].map((f) => [path.basename(f), { tamanho: fs.statSync(f).size, sha256: sha(f) }])),
};
fs.writeFileSync(path.join(dir, "manifesto.json"), JSON.stringify(manifesto, null, 1));
for (const [n, f] of Object.entries(manifesto.ficheiros)) console.log(`${n}: ${(f.tamanho / 1e6).toFixed(2)} MB`);
console.log(`Exportado para out/${id}/final/ (aprovações: ${JSON.stringify(manifesto.aprovacoes)})`);
