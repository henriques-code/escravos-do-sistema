import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "public");

interface SceneLike {
  id: string;
  audio?: string;
}

/** Tira o áudio das cenas cujo ficheiro de voz ainda não existe em public/. */
function withAvailableAudio(inputProps: Record<string, unknown>): Record<string, unknown> {
  const scenes = inputProps.scenes as SceneLike[] | undefined;
  if (!scenes) return inputProps;
  return {
    ...inputProps,
    scenes: scenes.map((scene) => {
      if (!scene.audio || fs.existsSync(path.join(publicDir, scene.audio))) return scene;
      console.warn(`Sem voz para a cena ${scene.id} (falta public/${scene.audio}); fica em silêncio.`);
      const { audio: _audio, ...rest } = scene;
      return rest;
    }),
  };
}

export async function renderVideo(
  rawProps: Record<string, unknown>,
  outputName: string,
  compositionId = "ShortVideo",
): Promise<string> {
  const inputProps = withAvailableAudio(rawProps);
  const serveUrl = await bundle({
    entryPoint: path.join(root, "src/remotion/index.ts"),
    publicDir,
  });

  const composition = await selectComposition({
    serveUrl,
    id: compositionId,
    inputProps,
  });

  const outputLocation = path.join(root, "out", `${outputName}.mp4`);
  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    outputLocation,
    inputProps,
    onProgress: ({ progress }) => {
      process.stdout.write(`\rA renderizar: ${Math.round(progress * 100)}%`);
    },
  });
  process.stdout.write("\n");
  return outputLocation;
}

// Execução direta: npm run render -> renderiza o primeiro item da fila, sem publicar.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const queue = JSON.parse(fs.readFileSync(path.join(root, "content", "queue.json"), "utf8"));
  const file = await renderVideo(queue[0].props, queue[0].id);
  console.log(`Vídeo criado: ${file}`);
}
