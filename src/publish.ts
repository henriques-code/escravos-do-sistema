import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderVideo } from "./render";
import { publishToInstagram } from "./publishers/instagram";
import { publishToTikTok } from "./publishers/tiktok";
import { publishToYouTube } from "./publishers/youtube";
import type { PublishInput, PublishResult } from "./publishers/types";

type Platform = "youtube" | "tiktok" | "instagram";

interface QueueItem {
  id: string;
  title: string;
  description: string;
  tags?: string[];
  platforms: Platform[];
  props: Record<string, unknown>;
  /** Aprovação explícita do João para este episódio. Sem isto, nunca se publica. */
  approved?: boolean;
  published?: boolean;
}

const publishers: Record<Platform, (input: PublishInput) => Promise<PublishResult>> = {
  youtube: publishToYouTube,
  tiktok: publishToTikTok,
  instagram: publishToInstagram,
};

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const queueFile = path.join(root, "content", "queue.json");

export async function processQueue({ dryRun = false } = {}) {
  const queue: QueueItem[] = JSON.parse(fs.readFileSync(queueFile, "utf8"));

  for (const item of queue.filter((q) => !q.published)) {
    console.log(`\n▶ ${item.id}: ${item.title}`);
    const filePath = await renderVideo(item.props, item.id);
    if (dryRun) {
      console.log(`(dry-run) Não publicado. Ficheiro: ${filePath}`);
      continue;
    }
    if (item.approved !== true) {
      console.log(`Não publicado: falta a aprovação do João ("approved": true). Ficheiro: ${filePath}`);
      continue;
    }

    const input: PublishInput = {
      filePath,
      title: item.title,
      description: item.description,
      tags: item.tags,
      approved: item.approved,
    };
    for (const platform of item.platforms) {
      try {
        const result = await publishers[platform](input);
        console.log(`✔ ${platform}: ${result.url ?? result.id}`);
      } catch (err) {
        console.error(`✖ ${platform}:`, err instanceof Error ? err.message : err);
      }
    }
    item.published = true;
    fs.writeFileSync(queueFile, JSON.stringify(queue, null, 2));
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await processQueue({ dryRun: process.argv.includes("--dry-run") });
}
