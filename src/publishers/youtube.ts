import fs from "node:fs";
import { google } from "googleapis";
import { optionalEnv, requireEnv } from "../lib/config";
import { assertPublishAllowed } from "./guard";
import type { PublishInput, PublishResult } from "./types";

// YouTube Data API v3. Um vídeo vertical com menos de 3 minutos é tratado como Short.
export async function publishToYouTube(input: PublishInput): Promise<PublishResult> {
  const privacyStatus = optionalEnv("YOUTUBE_PRIVACY", "private");
  assertPublishAllowed("youtube", input.approval, privacyStatus);

  const auth = new google.auth.OAuth2(
    requireEnv("YOUTUBE_CLIENT_ID"),
    requireEnv("YOUTUBE_CLIENT_SECRET"),
  );
  auth.setCredentials({ refresh_token: requireEnv("YOUTUBE_REFRESH_TOKEN") });

  const youtube = google.youtube({ version: "v3", auth });
  const res = await youtube.videos.insert({
    part: ["snippet", "status"],
    requestBody: {
      snippet: {
        title: input.title.includes("#Shorts") ? input.title : `${input.title} #Shorts`,
        description: input.description,
        tags: input.tags,
      },
      status: {
        privacyStatus,
        selfDeclaredMadeForKids: false,
      },
    },
    media: { body: fs.createReadStream(input.filePath) },
  });

  const id = res.data.id!;
  return { platform: "youtube", id, url: `https://youtube.com/shorts/${id}` };
}
