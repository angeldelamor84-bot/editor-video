import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { EditorListo, EDITOR_LISTO_DURATION } from "./EditorListo";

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
    </>
  );
};
