// Renderiza fotogramas soltos do 1.º episódio da fila para rever (só cria PNG em out/fotogramas/).
// Uso: npx tsx tools/stills.ts 30 120 411 ...
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const queue = JSON.parse(fs.readFileSync(path.join(root, "content", "queue.json"), "utf8"));
const inputProps = queue[0].props;
const frames = process.argv.slice(2).map(Number);
const outDir = path.join(root, "out", "fotogramas");
fs.mkdirSync(outDir, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.join(root, "src/remotion/index.ts"), publicDir: path.join(root, "public") });
const composition = await selectComposition({ serveUrl, id: "ShortVideo", inputProps });
for (const frame of frames) {
  const output = path.join(outDir, `f${String(frame).padStart(4, "0")}.png`);
  await renderStill({ composition, serveUrl, frame, output, inputProps, scale: 0.5 });
  console.log(output);
}
