// Testes do backup (.claude/scripts/backup.mjs) com pastas temporárias: não toca no backup real.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".claude", "scripts", "backup.mjs");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "estudio-backup-"));
const src = path.join(tmp, "origem");
const dest = path.join(tmp, "Backups", "EscravosDoSistema");
const env = { ...process.env, STUDIO_BACKUP_DIR: dest, STUDIO_BACKUP_SOURCES: JSON.stringify([{ nome: "proj", dir: src }]) };
const run = (...args) => {
  try {
    return { code: 0, out: execFileSync("node", [SCRIPT, ...args], { env, encoding: "utf8" }) };
  } catch (e) {
    return { code: e.status, out: String(e.stdout) };
  }
};
const put = (rel, txt) => {
  fs.mkdirSync(path.dirname(path.join(src, rel)), { recursive: true });
  fs.writeFileSync(path.join(src, rel), txt);
};

put("a.txt", "um");
put("audio/fala.wav", "som");
put(".env", "SEGREDO=1");
put("node_modules/x/y.js", "x");
put("notas.log", "log");

test("1.º backup copia tudo menos .env, node_modules e logs", () => {
  const r = run();
  assert.match(r.out, /2 ficheiros \(2 copiados/);
  assert.ok(fs.existsSync(path.join(dest, "atual", "proj", "a.txt")));
  assert.ok(fs.existsSync(path.join(dest, "atual", "proj", "audio", "fala.wav")));
  assert.ok(!fs.existsSync(path.join(dest, "atual", "proj", ".env")));
  assert.ok(!fs.existsSync(path.join(dest, "atual", "proj", "node_modules")));
  assert.ok(!fs.existsSync(path.join(dest, "atual", "proj", "notas.log")));
});

test("2.º backup sem mudanças não copia nada", () => {
  assert.match(run().out, /0 copiados, 0 versões antigas guardadas, 2 iguais/);
});

test("ficheiro alterado: a versão antiga vai para versoes/, nada se perde", () => {
  put("a.txt", "dois");
  assert.match(run().out, /1 copiados, 1 versões antigas guardadas/);
  assert.equal(fs.readFileSync(path.join(dest, "atual", "proj", "a.txt"), "utf8"), "dois");
  const v = fs.readdirSync(path.join(dest, "versoes"));
  assert.equal(fs.readFileSync(path.join(dest, "versoes", v[0], "proj", "a.txt"), "utf8"), "um");
});

test("ficheiro apagado na origem continua no backup", () => {
  fs.rmSync(path.join(src, "audio", "fala.wav"));
  run();
  assert.ok(fs.existsSync(path.join(dest, "atual", "proj", "audio", "fala.wav")));
  assert.match(run("verify").out, /OK: 2 ficheiros íntegros/);
});

test("verify deteta um ficheiro corrompido no backup", () => {
  fs.writeFileSync(path.join(dest, "atual", "proj", "a.txt"), "estragado");
  const r = run("verify");
  assert.equal(r.code, 1);
  assert.match(r.out, /diferente: proj\/a\.txt/);
  fs.writeFileSync(path.join(dest, "atual", "proj", "a.txt"), "dois");
});

test("restore copia para uma pasta nova e recusa escrever por cima", () => {
  const alvo = path.join(tmp, "restaurado", "audio");
  assert.match(run("restore", "proj/audio", alvo).out, /restaurado/);
  assert.equal(fs.readFileSync(path.join(alvo, "fala.wav"), "utf8"), "som");
  const r = run("restore", "proj/audio", alvo);
  assert.equal(r.code, 1);
  assert.match(r.out, /não se escreve por cima/);
});

test("pen: copia o backup para outra pasta e verifica lá; à 2.ª vez não copia nada", () => {
  const penDir = path.join(tmp, "PEN");
  fs.mkdirSync(penDir);
  assert.match(run("pen", penDir).out, /OK: \d+ ficheiro\(s\) copiados; 2 ficheiros íntegros na pen/);
  assert.match(run("pen", penDir).out, /OK: 0 ficheiro\(s\) copiados/);
  assert.equal(run("pen", path.join(tmp, "nao-existe")).code, 1);
});

test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
