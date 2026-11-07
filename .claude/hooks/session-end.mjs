// SessionEnd: último checkpoint (só se houver alterações novas) e push seguro dos commits locais já feitos.
// Nunca faz `git add` nem commit; nunca `--force`. Só envia o ramo main.
// Ordem: typecheck → sem .env nem segredos no que vai sair → git push → confirmação real.
// STUDIO_DRY_PUSH=1 faz tudo menos o push (para testes).
import { SECRET_RE, aheadBehind, checkpoint, git, log, readInput, readJson, runTypecheck, stateFile, writeJson } from "./lib.mjs";

function record(resultado, extra = {}) {
  const st = readJson(stateFile(), {});
  writeJson(stateFile(), { ...st, ultimaSincronizacao: { ts: new Date().toISOString(), resultado, ...extra } });
  log(`fim de sessão: ${resultado}`);
}

try {
  const input = await readInput();
  checkpoint(input.session_id, "fim");

  const branch = git(["rev-parse", "--abbrev-ref", "HEAD"]);
  const { ahead } = aheadBehind();
  if (branch !== "main") {
    record(`ramo ${branch}: push automático só no main; nada enviado`);
  } else if (!ahead) {
    record("nada para enviar");
  } else {
    const files = git(["diff", "--name-only", "origin/main..HEAD"]).split("\n").filter(Boolean);
    const diff = git(["diff", "origin/main..HEAD"]);
    const tc = runTypecheck();
    if (files.some((f) => /(^|\/)\.env$/.test(f) || /credentials/i.test(f))) {
      record(`BLOQUEADO: .env ou ficheiro de credenciais nos commits por enviar (${ahead} commit(s) ficam locais)`);
    } else if (diff.split("\n").some((l) => l.startsWith("+") && SECRET_RE.test(l))) {
      record(`BLOQUEADO: possível segredo nos commits por enviar (${ahead} commit(s) ficam locais); rever antes de enviar`);
    } else if (!tc.ok) {
      record(`BLOQUEADO: typecheck falhou (${ahead} commit(s) ficam locais)`);
    } else if (process.env.STUDIO_DRY_PUSH === "1") {
      record(`ensaio: ${ahead} commit(s) prontos a enviar (push não feito)`);
    } else {
      try {
        git(["push", "origin", "main"], { throws: true, timeout: 60_000 });
        git(["fetch", "-q", "origin"], { timeout: 30_000 });
        const after = aheadBehind();
        const head = git(["rev-parse", "--short", "HEAD"]);
        record(after.ahead === 0 ? `enviado: ${ahead} commit(s), origin/main = ${head}` : `push sem confirmação: ainda ${after.ahead} commit(s) por enviar`, { commit: head });
      } catch (e) {
        record(`ERRO no push (${ahead} commit(s) ficam locais): ${String(e.stderr ?? e.message).split("\n")[0].slice(0, 200)}`);
      }
    }
  }
} catch (e) {
  try {
    log(`erro no hook SessionEnd: ${e.message}`);
  } catch {}
}
process.exit(0);
