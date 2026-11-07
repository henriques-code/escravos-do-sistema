// SessionStart: injeta um resumo curto do estado do estúdio no contexto. Só lê (sem rede, sem escrita).
import fs from "node:fs";
import path from "node:path";
import { ROOT, aheadBehind, changedFiles, git, pendingQueue, readInput, readJson, stateFile } from "./lib.mjs";

function section(md, title) {
  const m = md.match(new RegExp(`^## ${title}\\s*\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, "m"));
  return m ? m[1].trim() : "";
}

try {
  await readInput();
  const out = ["# Estúdio Escravos do Sistema: estado no arranque", "Usa a skill `escravos-do-sistema-studio`. A regra de publicação do CLAUDE.md tem prioridade máxima."];

  const statusFile = path.join(ROOT, "PROJECT_STATUS.md");
  if (fs.existsSync(statusFile)) {
    const md = fs.readFileSync(statusFile, "utf8").replace(/\r/g, "");
    const agora = section(md, "Agora");
    const pend = section(md, "Pendentes do João");
    if (agora) out.push("\n## Agora (PROJECT_STATUS.md)", agora);
    if (pend) out.push("\n## Pendentes do João", pend);
  } else {
    out.push("\n(PROJECT_STATUS.md não existe.)");
  }

  const branch = git(["rev-parse", "--abbrev-ref", "HEAD"]);
  const { ahead, behind } = aheadBehind();
  const changed = changedFiles();
  out.push(
    "\n## Git",
    `Ramo ${branch}; ${ahead} commit(s) por enviar e ${behind} por receber (segundo a última sincronização com o origin, sem fetch).`,
    changed.length
      ? `${changed.length} ficheiro(s) por commitar (podem ser do João ou de sessões anteriores, não os atribuas a ti): ${changed.slice(0, 8).join(", ")}${changed.length > 8 ? ", …" : ""}`
      : "Sem alterações por commitar.",
  );

  const pend = pendingQueue();
  if (pend.length) {
    out.push(
      "\n## Notion",
      `${pend.length} atualização(ões) por enviar na fila local (\`node .claude/scripts/notion-queue.mjs list\`). Envia-as pela ligação do Notion e marca cada uma com \`done <id>\` só depois de o Notion confirmar.`,
    );
  }

  // backup: avisar se nunca foi feito ou se tem mais de 3 dias
  const bdir = path.join(process.env.STUDIO_BACKUP_DIR ?? "C:/Users/Joaop/Backups/EscravosDoSistema", "manifestos");
  const manifests = fs.existsSync(bdir) ? fs.readdirSync(bdir).filter((f) => f.endsWith(".json")).sort() : [];
  if (!manifests.length) out.push("\n## Backup", "Ainda não há backup local. Fazer: `npm run backup`.");
  else {
    const last = manifests.at(-1).slice(0, 10);
    const days = Math.floor((Date.now() - Date.parse(last)) / 86_400_000);
    if (days > 3) out.push("\n## Backup", `Último backup a ${last} (há ${days} dias). Fazer: \`npm run backup\` e \`npm run backup:verify\`.`);
  }

  const st = readJson(stateFile(), {});
  if (st.ultimaSincronizacao) {
    const s = st.ultimaSincronizacao;
    out.push(`\nÚltima sincronização no fim de sessão: ${s.ts.slice(0, 16).replace("T", " ")}: ${s.resultado}.`);
  }

  process.stdout.write(out.join("\n") + "\n");
} catch (e) {
  process.stdout.write(`(hook de arranque do estúdio falhou: ${e.message})\n`);
}
process.exit(0);
