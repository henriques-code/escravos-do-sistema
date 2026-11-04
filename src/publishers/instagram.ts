import fs from "node:fs";
import axios from "axios";
import { optionalEnv, requireEnv } from "../lib/config";
import { assertPublishAllowed } from "./guard";
import type { PublishInput, PublishResult } from "./types";

// Instagram Graph API (conta Business/Creator ligada a uma Página do Facebook).
// Usa upload resumível, por isso o vídeo não precisa de estar num URL público.
export async function publishToInstagram(input: PublishInput): Promise<PublishResult> {
  assertPublishAllowed("instagram", input.approved);

  const token = requireEnv("INSTAGRAM_ACCESS_TOKEN");
  const userId = requireEnv("INSTAGRAM_USER_ID");
  const version = optionalEnv("META_GRAPH_VERSION", "v23.0");
  const graph = `https://graph.facebook.com/${version}`;

  const caption = [input.title, input.description, ...(input.tags ?? []).map((t) => `#${t}`)].join("\n");

  // 1. Criar o contentor do Reel
  const container = await axios.post(`${graph}/${userId}/media`, null, {
    params: { media_type: "REELS", upload_type: "resumable", caption, access_token: token },
  });
  const containerId: string = container.data.id;

  // 2. Enviar o ficheiro
  const file = fs.readFileSync(input.filePath);
  await axios.post(`https://rupload.facebook.com/ig-api-upload/${version}/${containerId}`, file, {
    headers: { Authorization: `OAuth ${token}`, offset: "0", file_size: String(file.length) },
    maxBodyLength: Infinity,
  });

  // 3. Esperar que o Instagram processe o vídeo
  for (let attempt = 0; attempt < 60; attempt++) {
    const status = await axios.get(`${graph}/${containerId}`, {
      params: { fields: "status_code", access_token: token },
    });
    if (status.data.status_code === "FINISHED") break;
    if (status.data.status_code === "ERROR") throw new Error(`Instagram rejeitou o vídeo (${containerId})`);
    await new Promise((r) => setTimeout(r, 5000));
  }

  // 4. Publicar
  const published = await axios.post(`${graph}/${userId}/media_publish`, null, {
    params: { creation_id: containerId, access_token: token },
  });
  return { platform: "instagram", id: published.data.id };
}
