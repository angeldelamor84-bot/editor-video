import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { EditorListo, EDITOR_LISTO_DURATION } from "./EditorListo";
import {
  LotesMercedes,
  LOTES_MERCEDES_DURATION,
  LOTES_MERCEDES_FPS,
} from "./lotes-mercedes/LotesMercedes";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="EditorListo"
        component={EditorListo}
        durationInFrames={EDITOR_LISTO_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="LotesMercedes"
        component={LotesMercedes}
        durationInFrames={LOTES_MERCEDES_DURATION}
        fps={LOTES_MERCEDES_FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
