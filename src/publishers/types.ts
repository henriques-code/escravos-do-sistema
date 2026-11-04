export interface PublishInput {
  filePath: string;
  title: string;
  description: string;
  tags?: string[];
  /** OK explícito do João para este episódio. Sem isto, só envios privados (ver guard.ts). */
  approved?: boolean;
}

export interface PublishResult {
  platform: "youtube" | "tiktok" | "instagram";
  id: string;
  url?: string;
}
