import cron from "node-cron";
import { optionalEnv } from "./lib/config";
import { processQueue } from "./publish";

// Corre a fila de publicação num horário fixo (por omissão todos os dias às 18:00).
const schedule = optionalEnv("PUBLISH_CRON", "0 18 * * *");
console.log(`Agendador ativo: "${schedule}"`);

cron.schedule(schedule, () => {
  processQueue().catch((err) => console.error("Erro ao processar a fila:", err));
});
