// REGRA CRÍTICA DE PUBLICAÇÃO (ver CLAUDE.md): nada sai público sem o OK explícito do João.
// O OK vale para UM episódio e UMA plataforma: approvals.<plataforma> = { ok: true, data, citacao } no content/queue.json.
// Sem essa aprovação, só se permite envio estritamente privado; o Instagram não tem modo privado,
// por isso sem aprovação não envia nada. O antigo "approved": true (sem plataforma) já não basta sozinho.

export type Platform = "youtube" | "tiktok" | "instagram";

/** Aprovação do João para uma plataforma: data (AAAA-MM-DD) e as palavras dele no chat. */
export interface Approval {
  ok: boolean;
  data: string;
  citacao: string;
}

const PRIVATE_MODES = {
  youtube: "private",
  tiktok: "SELF_ONLY",
} as const;

/** Só conta uma aprovação completa: ok === true, com data e citação do João. */
export function isApproved(approval: Approval | undefined): boolean {
  return approval?.ok === true && /^\d{4}-\d{2}-\d{2}$/.test(approval.data ?? "") && (approval.citacao ?? "").trim().length > 0;
}

export function assertPublishAllowed(platform: Platform, approval: Approval | undefined, privacy?: string): void {
  if (isApproved(approval)) return;
  if (platform === "instagram") {
    throw new Error("Bloqueado: o Instagram não tem modo privado e este vídeo não tem o OK do João para o Instagram.");
  }
  if (privacy !== PRIVATE_MODES[platform]) {
    throw new Error(
      `Bloqueado: ${platform} com privacidade "${privacy}" sem o OK do João para o ${platform}. Sem aprovação só é permitido "${PRIVATE_MODES[platform]}".`,
    );
  }
}
