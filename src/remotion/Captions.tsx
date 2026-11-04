import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { captionChunks, sceneAt, speechStart, SPEAKERS, type Scene } from "./scenes";

// Legendas queimadas com etiqueta do orador (uma cor por personagem).
export const Captions: React.FC<{ scenes: Scene[] }> = ({ scenes }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seconds = frame / fps;
  const scene = sceneAt(scenes, seconds);
  if (!scene?.text || scene.speaker === "none") return null;
  const start = speechStart(scene);
  if (seconds < start) return null;

  const chunks = captionChunks(scene.text);
  const progress = (seconds - start) / (scene.end - start);
  const index = Math.min(chunks.length - 1, Math.floor(progress * chunks.length));
  const chunkStart = start + (index / chunks.length) * (scene.end - start);
  const pop = interpolate(seconds - chunkStart, [0, 0.15], [0.9, 1], { extrapolateRight: "clamp" });
  const { label, color } = SPEAKERS[scene.speaker];

  return (
    <div
      style={{
        position: "absolute",
        top: 330,
        left: 70,
        right: 70,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
      }}
    >
      <div
        style={{
          backgroundColor: color,
          color: "#111",
          fontSize: 40,
          fontWeight: 900,
          padding: "6px 22px",
          borderRadius: 12,
          letterSpacing: 2,
        }}
      >
        {label}
      </div>
      <div
        style={{
          backgroundColor: "rgba(10, 12, 20, 0.78)",
          color: "white",
          fontSize: 62,
          fontWeight: 800,
          lineHeight: 1.2,
          textAlign: "center",
          padding: "18px 30px",
          borderRadius: 22,
          borderBottom: `6px solid ${color}`,
          transform: `scale(${pop})`,
        }}
      >
        {chunks[index]}
      </div>
    </div>
  );
};
