// Controlo de qualidade automático de um episódio (skill video-quality-control). Só lê e mede: não altera o vídeo nem a fila.
// Uso: npx tsx tools/qc.ts <id-do-episódio> [--video out/x.mp4] [--sem-whisper] [--item ficheiro.json (episódio fora da fila, para testes)]
// Saída: out/<id>/qc/qc.json, out/<id>/qc/qc.md e fotogramas em out/<id>/qc/fotogramas/. Código de saída 1 se NÃO PASSA.
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Scene } from "../src/remotion/scenes";
import {
  ALVO_LUFS, LIMITES_PLATAFORMA, PICO_MAX_DBTP, TOLERANCIA_LUFS, brasileirismos, classificarFala, lerLoudnorm,
  lerSilencios, scenesDuration, semelhanca, silencioIntencional, veredito, type Verificacao,
} from "../src/lib/qc-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith("--"));
const opt = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
if (!id) {
  console.error("Uso: npx tsx tools/qc.ts <id-do-episódio> [--video out/x.mp4] [--sem-whisper]");
  process.exit(2);
}

function carregarItem(epId: string) {
  const itemFile = opt("--item");
  if (itemFile) return { item: JSON.parse(fs.readFileSync(path.resolve(root, itemFile), "utf8")), arquivado: false };
  const fila = JSON.parse(fs.readFileSync(path.join(root, "content", "queue.json"), "utf8"));
  const it = fila.find((x: { id: string }) => x.id === epId);
  if (it) return { item: it, arquivado: false };
  const arq = path.join(root, "content", "arquivo");
  for (const f of fs.existsSync(arq) ? fs.readdirSync(arq) : []) {
    const j = JSON.parse(fs.readFileSync(path.join(arq, f), "utf8"));
    if (j.id === epId) return { item: j, arquivado: true };
  }
  throw new Error(`Episódio ${epId} não está na fila nem no arquivo.`);
}

const { item, arquivado } = carregarItem(id);
const scenes: Scene[] = item.props.scenes;
const video = path.resolve(root, opt("--video") ?? `out/${id}.mp4`);
const outDir = path.join(root, "out", id, "qc");
fs.mkdirSync(path.join(outDir, "fotogramas"), { recursive: true });
const vs: Verificacao[] = [];
const add = (v: Verificacao) => { vs.push(v); console.log(`${icon(v.resultado)} ${v.nome}: ${v.medido}`); };
const icon = (r: string) => ({ passa: "✅", falha: "❌", aviso: "⚠️", manual: "👁" })[r] ?? "?";
const ffmpegStderr = (filtros: string[]) =>
  spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", video, ...filtros, "-f", "null", "-"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).stderr;

if (!fs.existsSync(video)) {
  add({ id: "ficheiro", nome: "Ficheiro do vídeo", resultado: "falha", medido: `não existe: ${path.relative(root, video)}`, criterio: "MP4 renderizado", obrigatoria: true });
} else {
  // 1–2. Formato e duração
  const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate:format=duration", "-of", "json", video], { encoding: "utf8" }));
  const v = probe.streams.find((s: { codec_type: string }) => s.codec_type === "video");
  const a = probe.streams.find((s: { codec_type: string }) => s.codec_type === "audio");
  const [num, den] = String(v?.r_frame_rate ?? "0/1").split("/").map(Number);
  const fps = den ? num / den : 0;
  const okFormato = v?.codec_name === "h264" && a?.codec_name === "aac" && v.width === 1080 && v.height === 1920 && Math.abs(fps - 30) < 0.01;
  add({ id: "formato", nome: "Formato", resultado: okFormato ? "passa" : "falha", medido: `${v?.codec_name}/${a?.codec_name ?? "sem áudio"}, ${v?.width}×${v?.height}, ${fps} fps`, criterio: "H.264 + AAC, 1080×1920, 30 fps", obrigatoria: true });

  const dur = Number(probe.format.duration);
  const esperado = scenesDuration(scenes);
  add({ id: "duracao", nome: "Duração", resultado: Math.abs(dur - esperado) <= 0.2 ? "passa" : "falha", medido: `${dur.toFixed(2)} s (cenas: ${esperado.toFixed(2)} s)`, criterio: "igual ao fim da última cena ±0,2 s", obrigatoria: true });
  const plataformas = Object.entries(LIMITES_PLATAFORMA).map(([p, lim]) => `${p} ${dur <= lim ? "cabe" : "NÃO cabe"} (≤ ${lim} s)`);
  const naFila = (item.platforms as string[]).filter((p) => dur > (LIMITES_PLATAFORMA[p] ?? Infinity));
  add({ id: "plataformas", nome: "Limite das plataformas", resultado: naFila.length ? "falha" : "passa", medido: plataformas.join("; "), criterio: "cabe nas plataformas da fila (limites a confirmar antes de publicar)", obrigatoria: true });

  // 3. Volume
  const ln = lerLoudnorm(ffmpegStderr(["-vn", "-af", "loudnorm=print_format=json"]));
  const okVol = !!ln && Math.abs(ln.lufs - ALVO_LUFS) <= TOLERANCIA_LUFS && ln.pico <= PICO_MAX_DBTP;
  add({ id: "volume", nome: "Volume", resultado: ln ? (okVol ? "passa" : "falha") : "falha", medido: ln ? `${ln.lufs.toFixed(1)} LUFS, pico ${ln.pico.toFixed(1)} dBTP` : "não medido", criterio: `${ALVO_LUFS} LUFS ±${TOLERANCIA_LUFS}; pico ≤ ${PICO_MAX_DBTP} dBTP`, obrigatoria: true });

  // 4. Silêncios
  const sil = lerSilencios(ffmpegStderr(["-vn", "-af", "silencedetect=n=-45dB:d=0.7"]));
  const indevidos = sil.filter((s) => !silencioIntencional(scenes, s));
  add({ id: "silencios", nome: "Silêncios > 0,7 s", resultado: indevidos.length ? "falha" : "passa", medido: indevidos.length ? indevidos.map((s) => `${s.inicio.toFixed(1)}–${s.fim.toFixed(1)} s`).join(", ") : `nenhum fora das pausas previstas (${sil.length} intencional(is))`, criterio: "só nas pausas cómicas, cenas mudas ou cartão final", obrigatoria: true });

  // 8–9. Fotogramas para revisão visual (marcas, marcas d'água, gancho)
  for (const f of fs.readdirSync(path.join(outDir, "fotogramas"))) fs.rmSync(path.join(outDir, "fotogramas", f));
  spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", video, "-vf", "fps=1/5,scale=540:-2", path.join(outDir, "fotogramas", "f%03d.jpg")]);
  for (const t of [0.5, 1.5, 2.5]) spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-ss", String(t), "-i", video, "-frames:v", "1", "-vf", "scale=540:-2", path.join(outDir, "fotogramas", `gancho-${t}s.jpg`)]);
  const nf = fs.readdirSync(path.join(outDir, "fotogramas")).length;
  add({ id: "visual", nome: "Marcas, marcas d'água, cigarros, continuidade", resultado: "manual", medido: `${nf} fotogramas em out/${id}/qc/fotogramas/`, criterio: "sem logótipos, marcas d'água nem cigarros; personagens iguais às oficiais", obrigatoria: true, nota: "rever com a skill animation-continuity" });
  add({ id: "gancho", nome: "Gancho nos 3 s", resultado: "manual", medido: "gancho-0.5s/1.5s/2.5s.jpg", criterio: "conflito ou ação logo no início", obrigatoria: false });
}

// 5. Fala = legenda (Whisper sobre a voz limpa de cada cena)
const falas = scenes.filter((c) => c.text && c.audio && c.speaker !== "none" && c.speaker !== "birra");
if (args.includes("--sem-whisper")) {
  add({ id: "fala", nome: "Legendas = fala", resultado: "aviso", medido: "não verificado (--sem-whisper)", criterio: "Whisper ≈ texto", obrigatoria: true });
} else {
  const ficheiros = falas.map((c) => path.join(root, "public", c.audio!)).filter((f) => fs.existsSync(f));
  const jsonOut = path.join(outDir, "transcricao.json");
  const r = spawnSync("python", [path.join(root, "tools", "transcreve.py"), jsonOut, ...ficheiros], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, env: { ...process.env, PYTHONUTF8: "1" } });
  if (r.status !== 0 || !fs.existsSync(jsonOut)) {
    add({ id: "fala", nome: "Legendas = fala", resultado: "falha", medido: `transcrição falhou: ${(r.stderr || "").split("\n").slice(-2).join(" ")}`, criterio: "Whisper ≈ texto", obrigatoria: true });
  } else {
    const ouvido: Record<string, string> = JSON.parse(fs.readFileSync(jsonOut, "utf8"));
    // Falas que o João ouviu e confirmou: {"revistas": {"08-tia": "07/11: ouvi, está bem"}}
    const revFile = path.join(root, "content", "episodios", `${id}.qc-revisto.json`);
    const revistas: Record<string, string> = fs.existsSync(revFile) ? JSON.parse(fs.readFileSync(revFile, "utf8")).revistas ?? {} : {};
    const linhas = falas.map((c) => {
      const f = path.join(root, "public", c.audio!);
      const txt = ouvido[f];
      if (txt === undefined) return { id: c.id, sim: 0, r: "falha" as const, ouvido: "(ficheiro em falta)", texto: c.text!, revisto: undefined };
      const sim = semelhanca(c.text!, txt);
      return { id: c.id, sim, r: classificarFala(sim, c.text!, c.id in revistas), ouvido: txt, texto: c.text!, revisto: revistas[c.id] };
    });
    fs.writeFileSync(path.join(outDir, "falas.json"), JSON.stringify(linhas, null, 1));
    const falhas = linhas.filter((l) => l.r === "falha");
    const avisos = linhas.filter((l) => l.r === "aviso");
    const media = linhas.reduce((s, l) => s + l.sim, 0) / Math.max(1, linhas.length);
    add({
      id: "fala", nome: "Legendas = fala", resultado: falhas.length ? "falha" : avisos.length ? "aviso" : "passa",
      medido: `${linhas.length} falas, semelhança média ${(media * 100).toFixed(0)}%; ${falhas.length} falha(s), ${avisos.length} aviso(s) para ouvir`,
      criterio: "cada fala ≥ 85% igual ao texto da legenda (Whisper small, local)", obrigatoria: true,
      nota: [
        ...[...falhas, ...avisos].map((l) => `${l.id} (${(l.sim * 100).toFixed(0)}%${l.r === "aviso" && l.sim < 0.7 ? ", fala curta" : ""}): texto «${l.texto}» / ouvido «${l.ouvido}»`),
        ...linhas.filter((l) => l.revisto).map((l) => `${l.id} revista pelo João: ${l.revisto}`),
      ].join(" · ") || undefined,
    });
  }
}

// 6. PT-PT
const textos = [item.title, item.description, ...scenes.flatMap((c) => [c.text ?? "", c.cutaway?.text ?? "", ...(c.cutaway?.messages ?? []).map((m) => m.text)])];
const ptbr = textos.flatMap((t) => brasileirismos(t ?? "").map((n) => `${n} em «${(t ?? "").slice(0, 60)}»`));
add({ id: "ptpt", nome: "PT-PT", resultado: ptbr.length ? "aviso" : "passa", medido: ptbr.length ? ptbr.join(" · ") : "sem brasileirismos da lista", criterio: "sem brasileirismos (lista em src/lib/qc-core.ts; ler também a olho)", obrigatoria: true });

// 7. Música
const md = path.join(root, "content", "episodios", `${id}.md`);
const mdTxt = fs.existsSync(md) ? fs.readFileSync(md, "utf8") : "";
const musica = item.props.music as string | undefined;
const okMusica = !musica || (fs.existsSync(path.join(root, "public", musica)) && /musica\.py|licen/i.test(mdTxt));
add({ id: "musica", nome: "Música com direitos", resultado: okMusica ? "passa" : "falha", medido: musica ? `${musica} (${/musica\.py/.test(mdTxt) ? "original, tools/musica.py" : "origem não registada"})` : "sem música", criterio: "original ou com licença registada no .md do episódio", obrigatoria: true });

// 10. Metadados
const faltam = ["title", "description"].filter((k) => !item[k]?.trim()).concat(item.tags?.length ? [] : ["tags"], item.platforms?.length ? [] : ["platforms"]);
add({ id: "metadados", nome: "Metadados", resultado: faltam.length ? "falha" : "passa", medido: faltam.length ? `em falta: ${faltam.join(", ")}` : `título, descrição, ${item.tags.length} tags, plataformas: ${item.platforms.join(", ")}`, criterio: "preenchidos no queue.json", obrigatoria: true });

const final = veredito(vs);
const manuais = vs.filter((v) => v.resultado === "manual").length;
const rel = {
  episodio: id, arquivado, video: path.relative(root, video), data: new Date().toISOString(), veredito: final,
  nota: manuais ? `${manuais} verificação(ões) visual(is) por fazer a olho; o veredito automático não as cobre.` : undefined, verificacoes: vs,
};
fs.writeFileSync(path.join(outDir, "qc.json"), JSON.stringify(rel, null, 1));
const tabela = vs.map((v) => `| ${icon(v.resultado)} | ${v.nome} | ${v.medido.replace(/\|/g, "/")} | ${v.criterio} |${v.nota ? `\n|  | ↳ nota | ${v.nota.replace(/\|/g, "/")} | |` : ""}`).join("\n");
fs.writeFileSync(path.join(outDir, "qc.md"), `# QC — ${id}\n\n${rel.data.slice(0, 16).replace("T", " ")} · vídeo \`${rel.video}\`${arquivado ? " · **episódio arquivado**" : ""}\n\n**Veredito automático: ${final}**${rel.nota ? `\n\n${rel.nota}` : ""}\n\n| | Verificação | Medido | Critério |\n|---|---|---|---|\n${tabela}\n\n✅ passa · ❌ falha · ⚠️ aviso (rever) · 👁 verificação a olho\n`);
console.log(`\nVeredito automático: ${final}  →  out/${id}/qc/qc.md`);
process.exit(final === "PASSA" ? 0 : 1);
