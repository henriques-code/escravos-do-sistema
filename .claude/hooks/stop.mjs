// Stop (fim de cada turno): regista um checkpoint local só se o repositório mudou desde o último.
// Não faz commit, push, testes nem chamadas de rede. Idempotente.
import { checkpoint, log, readInput } from "./lib.mjs";

try {
  const input = await readInput();
  if (checkpoint(input.session_id, "turno")) log(`checkpoint (turno) sessão ${input.session_id ?? "?"}`);
} catch (e) {
  try {
    log(`erro no hook Stop: ${e.message}`);
  } catch {}
}
process.exit(0);
