// Biblioteca comum dos hooks do estúdio "Escravos do Sistema".
// Regras: nunca fazer `git add`, nunca `--force`, nunca mostrar segredos, nunca falhar a sessão (os hooks saem sempre com 0).
import { execFileSync, execSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = process.env.STUDIO_ROOT ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const MEM = process.env.STUDIO_MEMORY_DIR ?? path.join(ROOT, ".claude", "memory");

export const SECRET_RE = /hf_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,}|(token|secret|api[_-]?key|password)\s*[=:]\s*["']?[A-Za-z0-9_\-]{12,}/i;

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export async function readInput() {
  if (process.stdin.isTTY) return {};
  let raw = "";
  for await (const chunk of process.stdin) raw += chunk;
  try {
    return raw.trim() ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function git(args, opts = {}) {
  try {
    // trimEnd e não trim: o `git status --porcelain` começa linhas com espaço (" M ficheiro")
    return execFileSync("git", args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 * 1024 * 1024, ...opts }).trimEnd();
  } catch (e) {
    if (opts.throws) throw e;
    return "";
  }
}

function ensureDir(d) {
  fs.mkdirSync(d, { recursive: true });
}

export function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

export function writeJson(file, data) {
  ensureDir(path.dirname(file));
  const tmp = file + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + "\n");
  fs.renameSync(tmp, file);
}

export const stateFile = () => path.join(MEM, "estado.json");
export const queueFile = () => path.join(MEM, "notion-queue.json");

export function log(msg) {
  const dir = path.join(MEM, "logs");
  ensureDir(dir);
  fs.appendFileSync(path.join(dir, `${today()}.log`), `${new Date().toISOString()} ${msg}\n`);
}

/** Alterações por commitar (caminhos). */
export function changedFiles() {
  return git(["status", "--porcelain=v1", "--untracked-files=normal"])
    .split("\n")
    .filter(Boolean)
    .map((l) => l.slice(3));
}

/** Impressão digital do estado do repositório: HEAD + alterações por commitar. */
export function fingerprint() {
  const head = git(["rev-parse", "HEAD"]);
  const status = git(["status", "--porcelain=v1", "--untracked-files=all"]);
  const diff = git(["diff", "HEAD"]);
  return { head, hash: createHash("sha1").update(head + "\n" + status + "\n" + diff).digest("hex").slice(0, 16) };
}

/** Insere ou atualiza um item da fila do Notion pela chave `id` (idempotente). */
export function upsertQueue(id, dados) {
  const q = readJson(queueFile(), { itens: {} });
  const antes = q.itens[id];
  q.itens[id] = { id, estado: "pendente", criado: antes?.criado ?? new Date().toISOString(), atualizado: new Date().toISOString(), dados };
  writeJson(queueFile(), q);
}

export function pendingQueue() {
  const q = readJson(queueFile(), { itens: {} });
  return Object.values(q.itens).filter((i) => i.estado === "pendente");
}

/**
 * Regista um checkpoint só se o repositório mudou desde o último (idempotente).
 * Devolve true se registou.
 */
export function checkpoint(sessionId, origem) {
  const st = readJson(stateFile(), {});
  const fp = fingerprint();
  if (!fp.head) return false;
  if (st.ultimaImpressao === fp.hash) return false;
  const entry = {
    ts: new Date().toISOString(),
    sessao: sessionId ?? "desconhecida",
    origem,
    head: fp.head.slice(0, 7),
    ultimoCommit: git(["log", "-1", "--format=%s"]),
    alterados: changedFiles().slice(0, 50),
  };
  const dir = path.join(MEM, "sessoes");
  ensureDir(dir);
  fs.appendFileSync(path.join(dir, `${today()}.jsonl`), JSON.stringify(entry) + "\n");
  upsertQueue(`sessao:${entry.sessao}`, { tipo: "sessao", ...entry });
  writeJson(stateFile(), { ...st, ultimaImpressao: fp.hash, ultimoCheckpoint: entry.ts });
  return true;
}

export function aheadBehind() {
  const out = git(["rev-list", "--left-right", "--count", "HEAD...origin/main"]);
  const [ahead, behind] = out.split(/\s+/).map(Number);
  return { ahead: ahead || 0, behind: behind || 0 };
}

export function runTypecheck() {
  if (!fs.existsSync(path.join(ROOT, "tsconfig.json"))) return { ok: true, semTsconfig: true };
  try {
    execSync("npx tsc", { cwd: ROOT, stdio: "pipe", timeout: 90_000 });
    return { ok: true };
  } catch (e) {
    return { ok: false, out: String(e.stdout ?? e.message).slice(0, 500) };
  }
}
