// Fila de publicação. REGRA CRÍTICA (CLAUDE.md): só publica numa plataforma com approvals.<plataforma> do João,
// a partir do ficheiro exportado (out/<id>/final/) com QC a passar. Nunca re-renderiza antes de publicar.
// --dry-run: renderiza para out/ e mostra o plano, sem publicar nada.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { planear, type Manifesto, type QueueItem } from "./lib/publish-plan";
import type { Platform } from "./publishers/guard";
import { publishToInstagram } from "./publishers/instagram";
import { publishToTikTok } from "./publishers/tiktok";
import type { PublishInput, PublishResult } from "./publishers/types";
import { publishToYouTube } from "./publishers/youtube";
import { renderVideo } from "./render";

const publishers: Record<Platform, (input: PublishInput) => Promise<PublishResult>> = {
  youtube: publishToYouTube,
  tiktok: publishToTikTok,
  instagram: publishToInstagram,
};

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const queueFile = path.join(root, "content", "queue.json");

function lerManifesto(id: string): Manifesto | null {
  const f = path.join(root, "out", id, "final", "manifesto.json");
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null;
}

export async function processQueue({ dryRun = false } = {}) {
  const queue: QueueItem[] = JSON.parse(fs.readFileSync(queueFile, "utf8"));

  for (const item of queue) {
    console.log(`\n▶ ${item.id}: ${item.title}`);
    if (dryRun) {
      const filePath = await renderVideo(item.props, item.id);
      console.log(`(dry-run) Render em ${filePath}. Nada publicado.`);
    }
    const passos = planear(item, lerManifesto(item.id));
    for (const passo of passos) {
      if (passo.acao === "saltar" || dryRun) {
        console.log(`${dryRun ? "(dry-run) " : ""}${passo.plataforma}: ${passo.acao === "saltar" ? "não publicado — " : "seria publicado — "}${passo.motivo}`);
        continue;
      }
      const manifesto = lerManifesto(item.id)!;
      const input: PublishInput = {
        filePath: path.join(root, "out", item.id, "final", manifesto.plataformas[passo.plataforma].ficheiro),
        title: item.title,
        description: item.description,
        tags: item.tags,
        approval: item.approvals?.[passo.plataforma],
      };
      try {
        const result = await publishers[passo.plataforma](input);
        item.publicado = { ...item.publicado, [passo.plataforma]: { id: result.id, url: result.url, data: new Date().toISOString() } };
        fs.writeFileSync(queueFile, JSON.stringify(queue, null, 2) + "\n");
        console.log(`✔ ${passo.plataforma}: ${result.url ?? result.id}`);
      } catch (err) {
        console.error(`✖ ${passo.plataforma} (fica por publicar):`, err instanceof Error ? err.message : err);
      }
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await processQueue({ dryRun: process.argv.includes("--dry-run") });
}
