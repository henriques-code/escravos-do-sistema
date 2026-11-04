import { Composition } from "remotion";
import queue from "../../content/queue.json";
import { scenesDuration } from "./scenes";
import { ShortVideo, shortVideoSchema, type ShortVideoProps } from "./ShortVideo";

const FPS = 30;

// No Studio, pré-visualiza o primeiro episódio da fila, sem áudio
// (os ficheiros de voz podem ainda não existir; o render.ts trata disso no render).
const preview = shortVideoSchema.parse(queue[0].props);
const defaultProps: ShortVideoProps = {
  ...preview,
  scenes: preview.scenes?.map(({ audio: _audio, ...scene }) => scene),
};

// 1080x1920 (9:16) serve para TikTok, YouTube Shorts e Instagram Reels.
export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ShortVideo"
      component={ShortVideo}
      schema={shortVideoSchema}
      durationInFrames={FPS * 15}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={defaultProps}
      // Com guião, a duração vem da última cena.
      calculateMetadata={({ props }) =>
        props.scenes?.length ? { durationInFrames: Math.ceil(scenesDuration(props.scenes) * FPS) } : {}
      }
    />
  );
};
