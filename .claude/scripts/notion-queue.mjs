// Fila local de atualizações para o Notion (os hooks não chegam ao MCP do Notion; o Claude envia os itens).
// Uso:
//   node .claude/scripts/notion-queue.mjs list            itens pendentes (JSON)
//   node .claude/scripts/notion-queue.mjs done <id> [url] marca como enviado (só depois de o Notion confirmar)
//   node .claude/scripts/notion-queue.mjs fail <id> <msg> regista um erro e deixa pendente
//   node .claude/scripts/notion-queue.mjs add <id> <json> acrescenta/atualiza um item (idempotente pela chave id)
import { pendingQueue, queueFile, readJson, upsertQueue, writeJson } from "../hooks/lib.mjs";

const [cmd, id, extra] = process.argv.slice(2);
const q = readJson(queueFile(), { itens: {} });

switch (cmd) {
  case "list":
    console.log(JSON.stringify(pendingQueue(), null, 2));
    break;
  case "done":
  case "fail": {
    const item = q.itens[id];
    if (!item) {
      console.error(`Não existe o item ${id}`);
      process.exit(1);
    }
    if (cmd === "done") Object.assign(item, { estado: "feito", enviado: new Date().toISOString(), url: extra ?? item.url });
    else Object.assign(item, { ultimoErro: { ts: new Date().toISOString(), msg: extra ?? "" } });
    writeJson(queueFile(), q);
    console.log(`${id}: ${item.estado}`);
    break;
  }
  case "add":
    upsertQueue(id, JSON.parse(extra ?? "{}"));
    console.log(`${id}: pendente`);
    break;
  default:
    console.log("Uso: list | done <id> [url] | fail <id> <msg> | add <id> <json>");
}
