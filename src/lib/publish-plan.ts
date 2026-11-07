// Decide, sem efeitos, o que a fila pode publicar em cada plataforma (testado em tests/publicacao.test.ts).
import { isApproved, type Approval, type Platform } from "../publishers/guard";

export interface QueueItem {
  id: string;
  title: string;
  description: string;
  tags?: string[];
  platforms: Platform[];
  props: Record<string, unknown>;
  /** OK do João por plataforma, registado só depois de ele o dar no chat. */
  approvals?: Partial<Record<Platform, Approval>>;
  /** Publicações feitas com sucesso (por plataforma). */
  publicado?: Partial<Record<Platform, { id: string; url?: string; data: string }>>;
  /** Campo antigo (um só OK para tudo): já não autoriza nada sozinho. */
  approved?: boolean;
  published?: boolean;
}

/** Resumo do manifesto da exportação (out/<id>/final/manifesto.json). */
export interface Manifesto {
  qc: { veredito: string; atual: boolean } | null;
  forcado: boolean;
  plataformas: Record<string, { ficheiro: string; cabe: boolean }>;
}

export interface Passo {
  plataforma: Platform;
  acao: "publicar" | "saltar";
  motivo: string;
}

export function planear(item: QueueItem, manifesto: Manifesto | null): Passo[] {
  return item.platforms.map((p): Passo => {
    const saltar = (motivo: string): Passo => ({ plataforma: p, acao: "saltar", motivo });
    if (item.publicado?.[p]) return saltar(`já publicado (${item.publicado[p]!.url ?? item.publicado[p]!.id})`);
    if (!isApproved(item.approvals?.[p])) return saltar(`falta o OK do João para ${p} (approvals.${p} com ok, data e citação)`);
    if (!manifesto) return saltar("falta exportar (npm run exporta -- <id>)");
    if (manifesto.forcado) return saltar("a exportação foi forçada sem QC: exportar de novo depois de o QC passar");
    if (manifesto.qc?.veredito !== "PASSA" || !manifesto.qc.atual) return saltar("o QC não passa ou é anterior ao render");
    if (manifesto.plataformas[p] && !manifesto.plataformas[p].cabe) return saltar(`o vídeo é mais longo do que o limite de ${p}`);
    return { plataforma: p, acao: "publicar", motivo: "aprovado, exportado e com QC a passar" };
  });
}
