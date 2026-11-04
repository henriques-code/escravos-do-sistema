// REGRA CRÍTICA DE PUBLICAÇÃO (ver CLAUDE.md): nada sai público sem o OK explícito do João.
// Sem aprovação, só se permite envio estritamente privado; o Instagram não tem modo privado,
// por isso sem aprovação não envia nada.

const PRIVATE_MODES = {
  youtube: "private",
  tiktok: "SELF_ONLY",
} as const;

export function assertPublishAllowed(
  platform: "youtube" | "tiktok" | "instagram",
  approved: boolean | undefined,
  privacy?: string,
): void {
  if (approved === true) return;
  if (platform === "instagram") {
    throw new Error("Bloqueado: o Instagram não tem modo privado e este vídeo não tem o OK do João.");
  }
  if (privacy !== PRIVATE_MODES[platform]) {
    throw new Error(
      `Bloqueado: ${platform} com privacidade "${privacy}" sem o OK do João. Sem aprovação só é permitido "${PRIVATE_MODES[platform]}".`,
    );
  }
}
