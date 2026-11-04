import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { CanOpen } from "./CanOpen";
import { Captions } from "./Captions";
import { Birra, Ginja, TiaZe, ZeManel } from "./characters";
import { lipsyncMouth, sceneAt, sceneSchema, speakerSchema, speechEnergy, type Scene } from "./scenes";
import { KitchenBackground, KitchenChair, KitchenTable } from "./scenery/Kitchen";
import { camera, landingShake, pacing, rageJump, reaction } from "./staging";

export const shortVideoSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  backgroundColor: z.string(),
  accentColor: z.string(),
  /** Quem fala durante o vídeo todo (sem guião). Com `scenes`, é ignorado. */
  speaker: speakerSchema.optional(),
  /** Guião: cada cena diz quem fala, quando, o texto da legenda e o ficheiro de voz. */
  scenes: z.array(sceneSchema).optional(),
  background: z.enum(["plain", "kitchen"]).optional(),
});

export type ShortVideoProps = z.infer<typeof shortVideoSchema>;

/** Com guião, o título fica pequeno no topo só nos primeiros segundos (o gancho é a 1.ª fala). */
const SMALL_TITLE_SECONDS = 4;

export const ShortVideo: React.FC<ShortVideoProps> = ({
  title,
  subtitle,
  backgroundColor,
  accentColor,
  speaker = "none",
  scenes,
  background = "plain",
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const seconds = frame / fps;

  const scene = sceneAt(scenes, seconds);
  const current = scenes ? (scene?.speaker ?? "none") : speaker;
  const barking = scene?.action === "bark2";
  const frameInScene = scene ? frame - Math.round(scene.start * fps) : 0;
  // Boca de quem fala, a partir do áudio; as outras personagens ficam em repouso.
  const mouthOf = (who: string) => (scene && scene.speaker === who ? lipsyncMouth(scene, frameInScene) : undefined);
  const energyOf = (who: string) => (scene && scene.speaker === who ? speechEnergy(scene, frameInScene) : undefined);

  const smallTitle = Boolean(scenes?.length);
  const titleEnd = smallTitle ? SMALL_TITLE_SECONDS * fps : durationInFrames;
  const titleScale = spring({ frame, fps, config: { damping: 12 } });
  const titleOpacity = interpolate(frame, [titleEnd - 10, titleEnd], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subtitleOpacity = interpolate(frame, smallTitle ? [0, 8] : [20, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Sem guião, cada personagem entra de baixo com um pequeno atraso.
  // Com guião, já estão todas em cena no frame 0 para o gancho resultar.
  const enter = (delay: number) =>
    smallTitle ? 0 : (1 - spring({ frame: frame - delay, fps, config: { damping: 14 } })) * 900;

  const kitchen = background === "kitchen";
  const zeJump = rageJump(scenes, "ze", frame, fps);
  const tiaWalk = pacing(scenes, "tia", seconds, 330);
  const zeReact = reaction(scenes, "ze", frame, fps, 0.7);
  const tiaReact = reaction(scenes, "tia", frame, fps, 0.6);
  const ginjaReact = reaction(scenes, "ginja", frame, fps, 1.2);
  const cam = kitchen ? camera(scenes, frame, fps, { tia: tiaWalk.x }) : { ox: 540, oy: 960, scale: 1 };
  const shake = kitchen ? landingShake(scenes, "ze", frame, fps) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor, opacity: fadeOut, fontFamily: "Inter, Arial, sans-serif" }}>
      {/* Câmara: tudo o que é cenário e personagens mexe junto; legendas e título ficam fixos. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateY(${shake}px) scale(${cam.scale})`,
          transformOrigin: `${cam.ox}px ${cam.oy}px`,
        }}
      >
      {kitchen ? (
        <KitchenBackground />
      ) : (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 560,
            background: "linear-gradient(#5b5f66, #3c3f44)",
          }}
        />
      )}

      {kitchen ? (
        <>
          {/* Zé Manel de pé atrás da mesa: salto de raiva quando começa a gritar */}
          <ZeManel
            height={700}
            talking={current === "ze"}
            mouth={mouthOf("ze")}
            energy={energyOf("ze")}
            style={{
              position: "absolute",
              left: -40,
              bottom: 560,
              transform: `translateY(${zeJump.y + zeReact.y}px) rotate(${zeReact.tilt}deg) scale(${zeJump.sx}, ${zeJump.sy})`,
              transformOrigin: "50% 100%",
            }}
          />

          {/* Ginja sentado à mesa, recostado na cadeira (a toalha esconde as pernas) */}
          <KitchenChair x={600} width={440} />
          <Ginja
            height={700}
            talking={current === "ginja"}
            mouth={mouthOf("ginja")}
            energy={energyOf("ginja")}
            frameOffset={41}
            style={{
              position: "absolute",
              left: 600,
              bottom: 479,
              transform: `translateY(${ginjaReact.y}px) rotate(${-3 + ginjaReact.tilt}deg)`,
              transformOrigin: "50% 100%",
            }}
          />
          <KitchenTable cloth />

          {/* Tia Zé à frente da mesa: anda de um lado para o outro quando fala */}
          <TiaZe
            height={780}
            talking={current === "tia"}
            mouth={mouthOf("tia")}
            energy={energyOf("tia")}
            frameOffset={23}
            style={{
              position: "absolute",
              left: 40,
              bottom: 30,
              transform: `translate(${tiaWalk.x}px, ${tiaWalk.y + tiaReact.y}px) perspective(1100px) rotateY(${tiaWalk.turn}deg) rotate(${tiaWalk.tilt + tiaReact.tilt}deg)`,
              transformOrigin: "50% 100%",
            }}
          />
          <Birra
            height={380}
            talking={current === "birra" && !barking}
            mouth={mouthOf("birra")}
            wiggle={barking}
            frameOffset={57}
            style={{ position: "absolute", left: 700, bottom: 40 }}
          />

          {scene?.action === "canOpen" && (
            <CanOpen frameInScene={frameInScene} can={{ x: 1000, y: 995 }} textDx={-170} textDy={-295} />
          )}
        </>
      ) : (
        <>
          {/* fila de trás: Zé Manel e Tia Zé */}
          <ZeManel
            height={700}
            talking={current === "ze"}
            mouth={mouthOf("ze")}
            style={{ position: "absolute", left: -20, bottom: 560, transform: `translateY(${enter(5)}px)` }}
          />
          <TiaZe
            height={760}
            talking={current === "tia"}
            mouth={mouthOf("tia")}
            frameOffset={23}
            style={{ position: "absolute", left: 550, bottom: 540, transform: `translateY(${enter(12)}px)` }}
          />

          {/* fila da frente: Ginja e Birra */}
          <Ginja
            height={700}
            talking={current === "ginja"}
            mouth={mouthOf("ginja")}
            frameOffset={41}
            style={{ position: "absolute", left: 80, bottom: 40, transform: `translateY(${enter(19)}px)` }}
          />
          <Birra
            height={430}
            talking={current === "birra" && !barking}
            mouth={mouthOf("birra")}
            wiggle={barking}
            frameOffset={57}
            style={{ position: "absolute", left: 600, bottom: 50, transform: `translateY(${enter(26)}px)` }}
          />

          {scene?.action === "canOpen" && <CanOpen frameInScene={frameInScene} can={{ x: 482, y: 1460 }} />}
        </>
      )}
      </div>

      {smallTitle && frame < titleEnd && (
        <div
          style={{
            position: "absolute",
            top: 70,
            left: 0,
            right: 0,
            textAlign: "center",
            opacity: titleOpacity * subtitleOpacity,
            color: "white",
            fontSize: 34,
            fontWeight: 700,
            letterSpacing: 3,
            textShadow: "0 2px 6px rgba(0,0,0,0.8)",
          }}
        >
          {title.toUpperCase()}
          <span style={{ fontWeight: 400, letterSpacing: 0, opacity: 0.85 }}> · {subtitle}</span>
        </div>
      )}

      {!smallTitle && (
        <div
          style={{
            position: "absolute",
            top: 300,
            left: 70,
            right: 70,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            opacity: titleOpacity,
            backgroundColor: kitchen ? "rgba(10, 12, 20, 0.8)" : undefined,
            borderRadius: 30,
            padding: "40px 20px",
          }}
        >
          <h1
            style={{
              color: "white",
              fontSize: 96,
              textAlign: "center",
              lineHeight: 1.1,
              transform: `scale(${titleScale})`,
              margin: 0,
            }}
          >
            {title}
          </h1>
          <div
            style={{
              width: 200,
              height: 12,
              borderRadius: 6,
              backgroundColor: accentColor,
              margin: "36px 0",
              transform: `scaleX(${titleScale})`,
            }}
          />
          <p style={{ color: "#d6e4ff", fontSize: 56, textAlign: "center", opacity: subtitleOpacity, margin: 0 }}>
            {subtitle}
          </p>
        </div>
      )}

      {scenes && <Captions scenes={scenes} />}

      {scenes?.map((s: Scene) =>
        s.audio ? (
          <Sequence key={s.id} from={Math.round(s.start * fps)} durationInFrames={Math.round((s.end - s.start) * fps)}>
            <Audio src={staticFile(s.audio)} />
          </Sequence>
        ) : null,
      )}
    </AbsoluteFill>
  );
};
