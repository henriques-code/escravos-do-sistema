// Teste de integração do estúdio, de ponta a ponta, com um episódio de teste curto (as 4 primeiras cenas do ep01):
// render Remotion → QC (com Whisper) → exportação → plano de publicação e guard → backup e verificação →
// hooks → testes unitários → typecheck → Git (segredos e sincronização).
// Não publica nada, não mexe na fila nem no ep01. Escreve relatorios/<data>-testes-integracao.md.
// Uso: npm run test:integracao   (demora alguns minutos: inclui um render real e o Whisper)
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { planear, type QueueItem } from "../src/lib/publish-plan";
import { assertPublishAllowed } from "../src/publishers/guard";
import { renderVideo } from "../src/render";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ID = "teste-integracao";
const dir = path.join(root, "out", ID);
const resultados: { passo: string; ok: boolean; detalhe: string; s: number }[] = [];

async function passo(nome: string, fn: () => Promise<string> | string) {
  const t = Date.now();
  try {
    const detalhe = await fn();
    resultados.push({ passo: nome, ok: true, detalhe, s: (Date.now() - t) / 1000 });
    console.log(`✅ ${nome}: ${detalhe}`);
  } catch (e) {
    const detalhe = e instanceof Error ? e.message : String(e);
    resultados.push({ passo: nome, ok: false, detalhe, s: (Date.now() - t) / 1000 });
    console.log(`❌ ${nome}: ${detalhe}`);
  }
}
// No Windows, npm e npx são ficheiros .cmd e precisam de shell.
const run = (cmd: string, args: string[], input?: string) =>
  spawnSync(cmd, args, { cwd: root, encoding: "utf8", input, shell: process.platform === "win32" && (cmd === "npx" || cmd === "npm"), maxBuffer: 64 * 1024 * 1024 });
const exigir = (cond: unknown, msg: string) => { if (!cond) throw new Error(msg); };

fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const fila = JSON.parse(fs.readFileSync(path.join(root, "content", "queue.json"), "utf8"));
const ep01 = fila.find((x: { id: string }) => x.id === "ep01-acampados-por-uma-casa");
const scenes = ep01.props.scenes.slice(0, 4);
const item: QueueItem = {
  id: ID, title: "Teste de integração", description: "Episódio de teste: as 4 primeiras cenas do ep01. Não publicar.",
  tags: ["teste"], platforms: ["youtube"], approvals: {},
  props: { ...ep01.props, scenes, music: undefined },
};
const itemFile = path.join(dir, "item.json");
fs.writeFileSync(itemFile, JSON.stringify(item, null, 2));
const fim = scenes.at(-1).end as number;

await passo("1. Render Remotion", async () => {
  const f = await renderVideo(item.props, ID);
  exigir(fs.existsSync(f), "o MP4 não foi criado");
  return `${path.relative(root, f)} (${(fs.statSync(f).size / 1e6).toFixed(1)} MB, cenas até ${fim.toFixed(2)} s)`;
});

let qc: { veredito: string; verificacoes: { id: string; resultado: string; medido: string }[] } | null = null;
await passo("2. QC automático (com Whisper)", () => {
  const r = run("npx", ["tsx", "tools/qc.ts", ID, "--item", path.relative(root, itemFile)]);
  const f = path.join(dir, "qc", "qc.json");
  exigir(fs.existsSync(f), `sem qc.json: ${r.stderr.slice(-300)}`);
  qc = JSON.parse(fs.readFileSync(f, "utf8"));
  const v = Object.fromEntries(qc!.verificacoes.map((x) => [x.id, x]));
  for (const k of ["formato", "duracao", "silencios", "ptpt", "metadados", "musica"]) exigir(v[k]?.resultado === "passa", `${k}: ${v[k]?.resultado} (${v[k]?.medido})`);
  exigir(v.fala && v.fala.resultado !== "falha", `fala: ${v.fala?.medido}`);
  exigir((r.status === 0) === (qc!.veredito === "PASSA"), "o código de saída não bate com o veredito");
  return `veredito ${qc!.veredito}; ${qc!.verificacoes.map((x) => `${x.id}=${x.resultado}`).join(", ")}`;
});

await passo("3. Exportação respeita o QC", () => {
  const r1 = run("npx", ["tsx", "tools/exporta.ts", ID, "--item", path.relative(root, itemFile)]);
  if (qc?.veredito === "PASSA") {
    exigir(r1.status === 0, `devia exportar: ${r1.stderr.slice(-200)}`);
  } else {
    exigir(r1.status === 1 && /recusada/.test(r1.stderr), "devia recusar sem QC a passar");
    const r2 = run("npx", ["tsx", "tools/exporta.ts", ID, "--item", path.relative(root, itemFile), "--forcar"]);
    exigir(r2.status === 0, `--forcar falhou: ${r2.stderr.slice(-200)}`);
  }
  const m = JSON.parse(fs.readFileSync(path.join(dir, "final", "manifesto.json"), "utf8"));
  for (const f of Object.keys(m.ficheiros)) exigir(fs.existsSync(path.join(dir, "final", f)), `falta ${f}`);
  const srt = fs.readFileSync(path.join(dir, "final", `${ID}.srt`), "utf8");
  exigir(/GINJA: /.test(srt) && /TIA ZÉ: /.test(srt), "SRT sem etiquetas dos oradores");
  return `${qc?.veredito === "PASSA" ? "exportou" : "recusou sem --forcar e exportou com --forcar (marcado no manifesto)"}; ${Object.keys(m.ficheiros).length} ficheiros, forcado=${m.forcado}`;
});

await passo("4. Plano de publicação e guard", () => {
  const m = JSON.parse(fs.readFileSync(path.join(dir, "final", "manifesto.json"), "utf8"));
  exigir(planear(item, m)[0].acao === "saltar", "publicaria sem OK");
  const comOk = { ...item, approvals: { youtube: { ok: true, data: "2026-11-07", citacao: "teste" } } };
  const p = planear(comOk, m)[0];
  exigir(m.forcado ? p.acao === "saltar" : p.acao === "publicar", `com OK: ${p.acao} (${p.motivo})`);
  exigir((() => { try { assertPublishAllowed("youtube", undefined, "public"); return false; } catch { return true; } })(), "o guard deixou passar público sem OK");
  exigir((() => { try { assertPublishAllowed("instagram", undefined); return false; } catch { return true; } })(), "o guard deixou passar Instagram sem OK");
  return `sem OK: saltar; com OK: ${p.acao} (${p.motivo}); guard bloqueia público e Instagram sem OK. Nada foi enviado.`;
});

await passo("5. Backup e verificação de integridade", () => {
  const b = run("node", [".claude/scripts/backup.mjs"]);
  exigir(b.status === 0, b.stderr);
  const v = run("node", [".claude/scripts/backup.mjs", "verify"]);
  exigir(v.status === 0, v.stdout);
  return `${b.stdout.trim().split("\n").at(-1)} · ${v.stdout.trim()}`;
});

await passo("6. Hooks (arranque e pedido) no projeto real", () => {
  const s = run("node", [".claude/hooks/session-start.mjs"], "{}");
  exigir(/## Agora/.test(s.stdout) && /## Git/.test(s.stdout), "arranque sem o estado");
  const u = run("node", [".claude/hooks/user-prompt.mjs"], JSON.stringify({ prompt: "publicar no youtube" }));
  exigir(/OK do João/.test(u.stdout), "pedido de publicação sem o lembrete");
  return "o arranque mostra Agora e Git; o pedido de publicação traz as decisões e o lembrete";
});

await passo("7. Testes unitários", () => {
  const r = run("npm", ["test", "--silent"]);
  const pass = r.stdout.match(/ℹ pass (\d+)/)?.[1];
  const fail = r.stdout.match(/ℹ fail (\d+)/)?.[1];
  exigir(r.status === 0 && fail === "0", `falharam ${fail}`);
  return `${pass} a passar, ${fail} a falhar`;
});

await passo("8. Typecheck", () => {
  const r = run("npx", ["tsc"]);
  exigir(r.status === 0, r.stdout.slice(0, 300));
  return "sem erros";
});

await passo("9. Git: segredos e sincronização", () => {
  const env = run("git", ["ls-files"]).stdout.split("\n").filter((f) => /(^|\/)\.env$/.test(f) || /credentials/i.test(f));
  exigir(!env.length, `ficheiros sensíveis no Git: ${env.join(", ")}`);
  const g = run("git", ["grep", "-nIE", "hf_[A-Za-z0-9]{30,}|sk-[A-Za-z0-9]{30,}|ntn_[A-Za-z0-9]{30,}|ghp_[A-Za-z0-9]{30,}"]);
  exigir(!g.stdout.trim(), `possível segredo: ${g.stdout.split("\n")[0]}`);
  const ab = run("git", ["rev-list", "--left-right", "--count", "HEAD...origin/main"]).stdout.trim();
  const st = run("git", ["status", "--porcelain"]).stdout.trim().split("\n").filter(Boolean);
  return `sem .env nem tokens no Git; por enviar/receber: ${ab.replace(/\s+/, "/")}; ${st.length} ficheiro(s) por commitar`;
});

fs.rmSync(path.join(root, "out", `${ID}.mp4`), { force: true });
fs.rmSync(dir, { recursive: true, force: true });

const ok = resultados.every((r) => r.ok);
const data = new Date().toISOString().slice(0, 10);
const md = `# Testes de integração — ${data}\n\nEpisódio de teste: as 4 primeiras cenas do ep01 (sem música), renderizado de raiz. Nada foi publicado; os ficheiros de teste foram apagados no fim.\n\n**Resultado: ${ok ? "TUDO PASSA" : "HÁ FALHAS"}** (${resultados.filter((r) => r.ok).length}/${resultados.length})\n\n| Passo | Resultado | Tempo | Detalhe |\n|---|---|---|---|\n${resultados.map((r) => `| ${r.passo} | ${r.ok ? "✅" : "❌"} | ${r.s.toFixed(0)} s | ${r.detalhe.replace(/\|/g, "/").replace(/\n/g, " ")} |`).join("\n")}\n\nComando: \`npm run test:integracao\`.\n`;
fs.writeFileSync(path.join(root, "relatorios", `${data}-testes-integracao.md`), md);
console.log(`\n${ok ? "TUDO PASSA" : "HÁ FALHAS"} → relatorios/${data}-testes-integracao.md`);
process.exit(ok ? 0 : 1);
