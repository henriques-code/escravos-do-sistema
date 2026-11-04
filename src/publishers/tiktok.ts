import fs from "node:fs";
import axios from "axios";
import { optionalEnv, requireEnv } from "../lib/config";
import { assertPublishAllowed } from "./guard";
import type { PublishInput, PublishResult } from "./types";

const API = "https://open.tiktokapis.com/v2";
const MAX_SINGLE_CHUNK = 64 * 1024 * 1024;
const CHUNK_SIZE = 10 * 1024 * 1024;

// TikTok Content Posting API (Direct Post). Apps não auditadas só podem publicar como SELF_ONLY.
export async function publishToTikTok(input: PublishInput): Promise<PublishResult> {
  const privacyLevel = optionalEnv("TIKTOK_PRIVACY", "SELF_ONLY");
  assertPublishAllowed("tiktok", input.approved, privacyLevel);

  const token = requireEnv("TIKTOK_ACCESS_TOKEN");
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json; charset=UTF-8" };

  const videoSize = fs.statSync(input.filePath).size;
  const chunkSize = videoSize <= MAX_SINGLE_CHUNK ? videoSize : CHUNK_SIZE;
  // O último bloco absorve o resto, por isso arredonda-se para baixo.
  const totalChunks = Math.max(1, Math.floor(videoSize / chunkSize));

  const init = await axios.post(
    `${API}/post/publish/video/init/`,
    {
      post_info: {
        title: `${input.title}\n${input.description}`.slice(0, 2200),
        privacy_level: privacyLevel,
        disable_comment: false,
        disable_duet: false,
        disable_stitch: false,
      },
      source_info: {
        source: "FILE_UPLOAD",
        video_size: videoSize,
        chunk_size: chunkSize,
        total_chunk_count: totalChunks,
      },
    },
    { headers },
  );
  const { publish_id, upload_url } = init.data.data;

  const fd = fs.openSync(input.filePath, "r");
  try {
    for (let i = 0; i < totalChunks; i++) {
      const start = i * chunkSize;
      const end = i === totalChunks - 1 ? videoSize - 1 : start + chunkSize - 1;
      const buffer = Buffer.alloc(end - start + 1);
      fs.readSync(fd, buffer, 0, buffer.length, start);
      await axios.put(upload_url, buffer, {
        headers: {
          "Content-Type": "video/mp4",
          "Content-Length": buffer.length,
          "Content-Range": `bytes ${start}-${end}/${videoSize}`,
        },
        maxBodyLength: Infinity,
      });
    }
  } finally {
    fs.closeSync(fd);
  }

  return { platform: "tiktok", id: publish_id };
}

export async function getTikTokStatus(publishId: string) {
  const res = await axios.post(
    `${API}/post/publish/status/fetch/`,
    { publish_id: publishId },
    { headers: { Authorization: `Bearer ${requireEnv("TIKTOK_ACCESS_TOKEN")}` } },
  );
  return res.data.data;
}
