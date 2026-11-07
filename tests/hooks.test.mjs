// Testes dos hooks do estúdio. Correm num repositório Git temporário com um remoto local:
// não mexem no projeto, na memória real (.claude/memory) nem no GitHub.
// Correr: npm test
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const HOOKS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".claude", "hooks");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "estudio-hooks-"));
const remote = path.join(tmp, "remoto.git");
const repo = path.join(tmp, "repo");
const mem = path.join(tmp, "memoria");
const gitEnv = { ...process.env, GIT_AUTHOR_NAME: "teste", GIT_AUTHOR_EMAIL: "teste@example.com", GIT_COMMITTER_NAME: "teste", GIT_COMMITTER_EMAIL: "teste@example.com" };
const g = (...args) => execFileSync("git", args, { cwd: repo, env: gitEnv, encoding: "utf8" }).trim();

execFileSync("git", ["init", "-q", "--bare", "-b", "main", remote]);
execFileSync("git", ["clone", "-q", remote, repo]);
g("checkout", "-q", "-b", "main");
fs.writeFileSync(path.join(repo, "README.md"), "teste\n");
fs.writeFileSync(path.join(repo, "PROJECT_STATUS.md"), "# Estado\n\n## Agora\n- Ep01 em teste\n\n## Pendentes do João\n- Decidir a duração\n\n## Outra\nx\n");
g("add", ".");
g("commit", "-q", "-m", "inicial");
g("push", "-q", "-u", "origin", "main");

function run(hook, input = {}, extraEnv = {}) {
  return execFileSync("node", [path.join(HOOKS, hook)], {
    input: JSON.stringify(input),
    env: { ...gitEnv, STUDIO_ROOT: repo, STUDIO_MEMORY_DIR: mem, STUDIO_BACKUP_DIR: path.join(tmp, "sem-backup"), ...extraEnv },
    encoding: "utf8",
  });
}
const checkpoints = () => {
  const dir = path.join(mem, "sessoes");
  if (!fs.existsSync(dir)) return 0;
  return fs.readdirSync(dir).reduce((n, f) => n + fs.readFileSync(path.join(dir, f), "utf8").split("\n").filter(Boolean).length, 0);
};
const queue = () => JSON.parse(fs.readFileSync(path.join(mem, "notion-queue.json"), "utf8")).itens;
const state = () => JSON.parse(fs.readFileSync(path.join(mem, "estado.json"), "utf8"));

test("Stop: regista um checkpoint e a 2.ª execução sem mudanças não acrescenta nada", () => {
  run("stop.mjs", { session_id: "s1" });
  assert.equal(checkpoints(), 1);
  run("stop.mjs", { session_id: "s1" });
  assert.equal(checkpoints(), 1);
  assert.equal(Object.keys(queue()).length, 1);
});

test("Stop: com uma alteração nova regista outro checkpoint, mas a fila do Notion continua com 1 item por sessão", () => {
  fs.writeFileSync(path.join(repo, "novo.txt"), "olá\n");
  run("stop.mjs", { session_id: "s1" });
  assert.equal(checkpoints(), 2);
  const q = queue();
  assert.equal(Object.keys(q).length, 1);
  assert.ok(q["sessao:s1"].dados.alterados.includes("novo.txt"));
});

test("Stop: o nome de um ficheiro modificado (não novo) aparece inteiro", () => {
  fs.appendFileSync(path.join(repo, "README.md"), "mais\n");
  run("stop.mjs", { session_id: "s1" });
  assert.ok(queue()["sessao:s1"].dados.alterados.includes("README.md"));
  g("checkout", "-q", "--", "README.md");
  run("stop.mjs", { session_id: "s1" });
});

test("SessionStart: mostra o estado, as alterações por commitar e a fila do Notion", () => {
  const out = run("session-start.mjs", { source: "startup" });
  assert.match(out, /Ep01 em teste/);
  assert.match(out, /Decidir a duração/);
  assert.doesNotMatch(out, /## Outra/);
  assert.match(out, /1 ficheiro\(s\) por commitar/);
  assert.match(out, /1 atualização\(ões\) por enviar/);
  assert.match(out, /Ainda não há backup local/);
});

test("UserPromptSubmit: pedido de publicação traz o lembrete; pedido neutro não escreve nada", () => {
  assert.match(run("user-prompt.mjs", { prompt: "Podes publicar no YouTube?" }), /OK do João/);
  assert.equal(run("user-prompt.mjs", { prompt: "olá, bom dia" }), "");
});

test("SessionEnd: sem commits por enviar não faz nada", () => {
  run("session-end.mjs", { session_id: "s1" });
  assert.match(state().ultimaSincronizacao.resultado, /nada para enviar/);
});

test("SessionEnd: bloqueia o push se houver um segredo nos commits por enviar", () => {
  fs.writeFileSync(path.join(repo, "config.txt"), "api_key = abcdefghijklmnop1234\n");
  g("add", "config.txt");
  g("commit", "-q", "-m", "com segredo");
  run("session-end.mjs", { session_id: "s1" });
  assert.match(state().ultimaSincronizacao.resultado, /BLOQUEADO: possível segredo/);
  assert.equal(g("rev-list", "--count", "origin/main..HEAD"), "1");
  g("reset", "-q", "--soft", "HEAD~1");
  g("restore", "--staged", "config.txt");
  fs.rmSync(path.join(repo, "config.txt"));
});

test("SessionEnd: bloqueia o push se o .env estiver nos commits", () => {
  fs.writeFileSync(path.join(repo, ".env"), "X=1\n");
  g("add", "-f", ".env");
  g("commit", "-q", "-m", "com env");
  run("session-end.mjs", { session_id: "s1" });
  assert.match(state().ultimaSincronizacao.resultado, /BLOQUEADO: \.env/);
  g("reset", "-q", "--soft", "HEAD~1");
  g("restore", "--staged", ".env");
  fs.rmSync(path.join(repo, ".env"));
});

test("SessionEnd: em ensaio não envia; a sério envia e confirma no remoto, sem fazer git add", () => {
  g("add", "novo.txt");
  g("commit", "-q", "-m", "commit normal");
  fs.writeFileSync(path.join(repo, "por-commitar.txt"), "não deve ir\n");
  run("session-end.mjs", { session_id: "s1" }, { STUDIO_DRY_PUSH: "1" });
  assert.match(state().ultimaSincronizacao.resultado, /ensaio: 1 commit/);
  assert.equal(g("rev-list", "--count", "origin/main..HEAD"), "1");
  run("session-end.mjs", { session_id: "s1" });
  assert.match(state().ultimaSincronizacao.resultado, /enviado: 1 commit/);
  const remoteHead = execFileSync("git", ["--git-dir", remote, "rev-parse", "main"], { encoding: "utf8" }).trim();
  assert.equal(remoteHead, g("rev-parse", "HEAD"));
  assert.match(g("status", "--porcelain"), /\?\? por-commitar\.txt/);
});

test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
