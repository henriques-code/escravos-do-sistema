// UserPromptSubmit: deteta a área do pedido e injeta até 5 decisões relevantes de docs/decisions/decisoes.md.
// Não bloqueia nada. Se não houver nada relevante, não escreve nada.
import fs from "node:fs";
import path from "node:path";
import { ROOT, readInput } from "./lib.mjs";

const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// área do pedido → palavras-chave e áreas do registo de decisões
const AREAS = {
  vozes: { kw: ["voz", "vozes", "fala", "falas", "tts", "eco", "sotaque", "qwen", "chatterbox", "piper", "lip sync", "lipsync", "rhubarb"], tags: ["vozes", "audio", "lip sync"] },
  publicacao: { kw: ["publica", "youtube", "tiktok", "instagram", "facebook", "reels", "shorts", "buffer", "agend", "aprov", "approved"], tags: ["publicacao", "dados"] },
  episodios: { kw: ["episodio", "ep0", "guiao", "cena", "duracao", "acampad", "cozinha", "manifestacao", "render"], tags: ["episodios", "serie", "animacao"] },
  imagem: { kw: ["imagem", "personagem", "pose", "lata", "marca", "mao", "cenario"], tags: ["imagem", "animacao"] },
  musica: { kw: ["musica", "som", "risada"], tags: ["musica", "audio"] },
  git: { kw: ["commit", "push", "github", "git", "repositorio", "backup"], tags: ["git"] },
  notion: { kw: ["notion"], tags: ["notion"] },
  ferramentas: { kw: ["skill", "agente", "plugin", "conector", "mcp", "hook"], tags: ["skills", "agentes", "ferramentas"] },
};

try {
  const input = await readInput();
  const prompt = norm(String(input.prompt ?? ""));
  if (!prompt) process.exit(0);

  const areas = Object.entries(AREAS).filter(([, a]) => a.kw.some((k) => prompt.includes(k)));
  if (!areas.length) process.exit(0);
  const tags = new Set(areas.flatMap(([, a]) => a.tags));

  const file = path.join(ROOT, "docs", "decisions", "decisoes.md");
  const lines = fs.existsSync(file) ? fs.readFileSync(file, "utf8").replace(/\r/g, "").split("\n").filter((l) => l.startsWith("- D-")) : [];
  const hits = lines.filter((l) => {
    const area = norm(l.split("|")[2] ?? "").trim();
    return tags.has(area);
  });

  const out = [`Área(s) do pedido: ${areas.map(([n]) => n).join(", ")}.`];
  if (hits.length) out.push("Decisões em vigor (docs/decisions/decisoes.md):", ...hits.slice(-5).map((l) => l.slice(0, 400)));
  if (areas.some(([n]) => n === "publicacao")) {
    out.push("Lembrete: publicar exige o OK do João no chat para esse episódio e essa plataforma; não mudar aprovações sem esse OK.");
  }
  out.push("Se este pedido gerar uma decisão nova, acrescenta-a a docs/decisions/decisoes.md.");
  process.stdout.write(out.join("\n") + "\n");
} catch {
  // nunca bloquear o pedido
}
process.exit(0);
