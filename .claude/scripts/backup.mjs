// Backup local do estúdio "Escravos do Sistema", incremental e sem nunca apagar nada.
//   node .claude/scripts/backup.mjs            faz o backup (só copia o que é novo ou mudou)
//   node .claude/scripts/backup.mjs verify     confirma a integridade (SHA-256) do último backup
//   node .claude/scripts/backup.mjs restore <caminho-no-backup> [pasta-destino]
//        copia do backup para uma pasta NOVA (por omissão Restauro-<data>); nunca escreve por cima dos originais
//
// Destino: C:\Users\Joaop\Backups\EscravosDoSistema (ou STUDIO_BACKUP_DIR)
//   atual/<origem>/...        cópia mais recente de cada ficheiro
//   versoes/<data>/<origem>/  versão anterior de cada ficheiro que mudou (nada se perde)
//   manifestos/<data>.json    lista de ficheiros com tamanho e SHA-256
// Nunca copia .env, credenciais, node_modules, .git nem logs.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = process.env.STUDIO_ROOT ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const DEST = process.env.STUDIO_BACKUP_DIR ?? "C:/Users/Joaop/Backups/EscravosDoSistema";
const HOME = "C:/Users/Joaop";

const EXCLUDE_DIRS = new Set(["node_modules", ".git", "__pycache__", "chatterbox-venv", "sopro-venv", "venv", ".venv", "out"]);
const EXCLUDE_FILE = (name) => name === ".env" || /^\.env\./.test(name) && name !== ".env.example" || /credentials/i.test(name) || /\.(log|tmp)$/i.test(name);

function queueIds() {
  const ids = new Set();
  for (const f of [path.join(ROOT, "content", "queue.json"), ...listDir(path.join(ROOT, "content", "arquivo"))]) {
    try {
      const j = JSON.parse(fs.readFileSync(f, "utf8"));
      for (const it of Array.isArray(j) ? j : [j]) if (it?.id) ids.add(it.id);
    } catch {}
  }
  return ids;
}
function listDir(d) {
  try {
    return fs.readdirSync(d).filter((n) => n.endsWith(".json")).map((n) => path.join(d, n));
  } catch {
    return [];
  }
}

/** Origens: { nome, dir, filtro(rel) }. Em testes: STUDIO_BACKUP_SOURCES='[{"nome":"x","dir":"..."}]'. */
function sources() {
  if (process.env.STUDIO_BACKUP_SOURCES) return JSON.parse(process.env.STUDIO_BACKUP_SOURCES).map((s) => ({ ...s, filtro: () => true }));
  const ids = queueIds();
  return [
    { nome: "projeto", dir: ROOT, filtro: () => true },
    // renders oficiais: out/<id>.mp4 dos episódios da fila e do arquivo (os previews refazem-se com npm run render)
    { nome: "renders", dir: path.join(ROOT, "out"), raiz: true, filtro: (rel) => !rel.includes("/") && rel.endsWith(".mp4") && ids.has(rel.slice(0, -4)) },
    { nome: "vozes-lab", dir: `${HOME}/CasaCriativa-Vozes/tts-lab`, filtro: (rel) => (!rel.includes("/") && /\.(py|md|txt|json)$/.test(rel)) || rel.startsWith("refs/") || rel.startsWith("saidas/") },
    { nome: "documentos", dir: `${HOME}/Documents/Casa Criativa animação`, filtro: () => true },
  ];
}

function* walk(dir, base = dir, raiz = false) {
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (raiz && dir === base) continue; // origem "raiz": só ficheiros do primeiro nível
      if (EXCLUDE_DIRS.has(e.name) && !(raiz && dir === base)) continue;
      yield* walk(full, base, raiz);
    } else if (e.isFile() && !EXCLUDE_FILE(e.name)) {
      yield path.relative(base, full).split(path.sep).join("/");
    }
  }
}

const sha256 = (file) => createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const stamp = () => new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);

function lastManifest() {
  const dir = path.join(DEST, "manifestos");
  if (!fs.existsSync(dir)) return null;
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  return files.length ? { nome: files.at(-1), ...JSON.parse(fs.readFileSync(path.join(dir, files.at(-1)), "utf8")) } : null;
}

function backup() {
  const ts = stamp();
  const prev = lastManifest()?.ficheiros ?? {};
  const manifest = { criado: new Date().toISOString(), ficheiros: {} };
  let copiados = 0, versoes = 0, iguais = 0;
  for (const src of sources()) {
    if (!fs.existsSync(src.dir)) {
      console.log(`aviso: origem ${src.nome} não existe (${src.dir})`);
      continue;
    }
    for (const rel of walk(src.dir, src.dir, src.raiz)) {
      if (!src.filtro(rel)) continue;
      const from = path.join(src.dir, rel);
      const key = `${src.nome}/${rel}`;
      const to = path.join(DEST, "atual", key);
      const st = fs.statSync(from);
      const hash = sha256(from);
      manifest.ficheiros[key] = { tamanho: st.size, sha256: hash };
      if (fs.existsSync(to) && prev[key]?.sha256 === hash) {
        iguais++;
        continue;
      }
      if (fs.existsSync(to)) {
        const old = path.join(DEST, "versoes", ts, key);
        fs.mkdirSync(path.dirname(old), { recursive: true });
        fs.renameSync(to, old);
        versoes++;
      }
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(from, to);
      copiados++;
    }
  }
  // ficheiros que já não existem na origem continuam no backup (nunca se apaga) e no manifesto
  for (const [k, v] of Object.entries(prev)) if (!manifest.ficheiros[k] && fs.existsSync(path.join(DEST, "atual", k))) manifest.ficheiros[k] = { ...v, removidoNaOrigem: true };
  fs.mkdirSync(path.join(DEST, "manifestos"), { recursive: true });
  fs.writeFileSync(path.join(DEST, "manifestos", `${ts}.json`), JSON.stringify(manifest, null, 1));
  const total = Object.keys(manifest.ficheiros).length;
  console.log(`backup ${ts}: ${total} ficheiros (${copiados} copiados, ${versoes} versões antigas guardadas, ${iguais} iguais) em ${DEST}`);
  return { ts, total, copiados, versoes, iguais };
}

function verify() {
  const m = lastManifest();
  if (!m) {
    console.log("Ainda não há backups.");
    process.exitCode = 1;
    return;
  }
  const problemas = [];
  for (const [k, v] of Object.entries(m.ficheiros)) {
    const f = path.join(DEST, "atual", k);
    if (!fs.existsSync(f)) problemas.push(`em falta: ${k}`);
    else if (sha256(f) !== v.sha256) problemas.push(`diferente: ${k}`);
  }
  const n = Object.keys(m.ficheiros).length;
  if (problemas.length) {
    console.log(`FALHOU: ${problemas.length} de ${n} ficheiros com problemas (manifesto ${m.nome})\n` + problemas.slice(0, 30).join("\n"));
    process.exitCode = 1;
  } else console.log(`OK: ${n} ficheiros íntegros (manifesto ${m.nome})`);
}

function restore(rel, target) {
  if (!rel) {
    console.log("Uso: restore <origem/caminho> [pasta-destino]   ex.: restore projeto/public/audio");
    process.exitCode = 1;
    return;
  }
  const from = path.join(DEST, "atual", rel);
  if (!fs.existsSync(from)) {
    console.log(`Não existe no backup: ${rel}`);
    process.exitCode = 1;
    return;
  }
  const to = target ?? path.join(path.dirname(DEST), `Restauro-${stamp()}`, rel);
  if (fs.existsSync(to)) {
    console.log(`O destino já existe e não se escreve por cima: ${to}`);
    process.exitCode = 1;
    return;
  }
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.cpSync(from, to, { recursive: true, errorOnExist: true, force: false });
  console.log(`restaurado para ${to}`);
}

/**
 * Cópia do backup para fora do PC (pen ou disco externo): copia atual/, versoes/ e manifestos/ para
 * <unidade>/EscravosDoSistema-backup, só o que falta ou mudou, e depois verifica o SHA-256 de tudo NA PEN.
 * Nunca apaga nada na pen.
 */
function pen(unidade) {
  if (!unidade) {
    console.log("Uso: pen <unidade>   ex.: pen E:");
    process.exitCode = 1;
    return;
  }
  const raiz = /^[A-Za-z]:?$/.test(unidade) ? `${unidade.replace(":", "")}:/` : unidade;
  if (!fs.existsSync(raiz)) {
    console.log(`A unidade ${unidade} não existe. A pen está ligada?`);
    process.exitCode = 1;
    return;
  }
  const m = lastManifest();
  if (!m) {
    console.log("Ainda não há backup local: correr primeiro npm run backup.");
    process.exitCode = 1;
    return;
  }
  const alvo = path.join(raiz, "EscravosDoSistema-backup");
  let copiados = 0;
  const copiar = (rel) => {
    const de = path.join(DEST, rel);
    const para = path.join(alvo, rel);
    if (fs.existsSync(para) && fs.statSync(para).size === fs.statSync(de).size && sha256(para) === sha256(de)) return;
    fs.mkdirSync(path.dirname(para), { recursive: true });
    fs.copyFileSync(de, para);
    copiados++;
  };
  const percorrer = (sub) => {
    const base = path.join(DEST, sub);
    if (!fs.existsSync(base)) return;
    for (const rel of walk(base, base)) copiar(path.join(sub, rel));
  };
  percorrer("atual");
  percorrer("versoes");
  percorrer("manifestos");
  const problemas = Object.entries(m.ficheiros).filter(([k, v]) => {
    const f = path.join(alvo, "atual", k);
    return !fs.existsSync(f) || sha256(f) !== v.sha256;
  });
  if (problemas.length) {
    console.log(`FALHOU na pen: ${problemas.length} ficheiro(s) em falta ou diferentes, por exemplo ${problemas[0][0]}`);
    process.exitCode = 1;
  } else console.log(`OK: ${copiados} ficheiro(s) copiados; ${Object.keys(m.ficheiros).length} ficheiros íntegros na pen (${alvo}, manifesto ${m.nome})`);
}

const [cmd, a, b] = process.argv.slice(2);
if (!cmd) backup();
else if (cmd === "verify") verify();
else if (cmd === "restore") restore(a, b);
else if (cmd === "pen") pen(a);
else console.log("Uso: (sem argumentos) | verify | restore <origem/caminho> [destino] | pen <unidade>");
