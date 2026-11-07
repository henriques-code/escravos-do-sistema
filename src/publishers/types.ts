import type { Approval, Platform } from "./guard";

export interface PublishInput {
  filePath: string;
  title: string;
  description: string;
  tags?: string[];
  /** OK explícito do João para ESTE episódio e ESTA plataforma. Sem isto, só envios privados (ver guard.ts). */
  approval?: Approval;
}

export interface PublishResult {
  platform: Platform;
  id: string;
  url?: string;
}
