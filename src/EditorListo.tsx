import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { createTikTokStyleCaptions, type Caption } from "@remotion/captions";
import { loadFont } from "@remotion/google-fonts/Montserrat";

const { fontFamily } = loadFont("normal", {
  weights: ["600", "800"],
  subsets: ["latin"],
});

const BG = "#0f0d0b";
const WARM = "#e8c39e";

// Zonas seguras 1080x1920: nada importante en los 250 px de arriba ni en los 400 px de abajo.
const SAFE_TOP = 250;
const SAFE_BOTTOM = 400;

const SCENE = 100;
const TRANSITION = 20;
export const EDITOR_LISTO_DURATION = SCENE * 2 - TRANSITION; // 180 frames = 6 s

const captions: Caption[] = [
  { text: "Tu", startMs: 3400, endMs: 3700, timestampMs: 3550, confidence: 1 },
  { text: " editor", startMs: 3700, endMs: 4200, timestampMs: 3950, confidence: 1 },
  { text: " está", startMs: 4200, endMs: 4600, timestampMs: 4400, confidence: 1 },
  { text: " listo", startMs: 4600, endMs: 5800, timestampMs: 5200, confidence: 1 },
];

const BigTitle: React.FC<{ words: string[]; color?: string }> = ({
  words,
  color = "#fff",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{
        top: SAFE_TOP,
        bottom: SAFE_BOTTOM,
        height: "auto",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        gap: 10,
      }}
    >
      {words.map((w, i) => {
        const s = spring({
          frame: frame - i * 8,
          fps,
          config: { damping: 200 },
        });
        return (
          <div
            key={w}
            style={{
              fontFamily,
              fontWeight: 800,
              fontSize: 150,
              letterSpacing: 6,
              color: i === words.length - 1 ? WARM : color,
              opacity: s,
              transform: `translateY(${interpolate(s, [0, 1], [80, 0])}px) scale(${interpolate(s, [0, 1], [0.9, 1])})`,
            }}
          >
            {w}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Scene1: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: BG }}>
    <BigTitle words={["EDITOR", "LISTO"]} />
  </AbsoluteFill>
);

const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const line = spring({ frame: frame - 10, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 40%, #2a2118 0%, ${BG} 70%)`,
      }}
    >
      <AbsoluteFill
        style={{
          top: SAFE_TOP,
          bottom: SAFE_BOTTOM,
          height: "auto",
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          gap: 30,
        }}
      >
        <div style={{ fontFamily, fontWeight: 600, fontSize: 64, color: "#fff", letterSpacing: 4 }}>
          1080 × 1920 · 30 fps
        </div>
        <div style={{ height: 6, width: 500 * line, backgroundColor: WARM, borderRadius: 3 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const { pages } = createTikTokStyleCaptions({
    captions,
    combineTokensWithinMilliseconds: 1200,
  });
  const page = pages.find(
    (p) => ms >= p.startMs && ms < p.startMs + p.durationMs,
  );
  if (!page) return null;
  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        // Justo por encima de la zona segura inferior
        paddingBottom: SAFE_BOTTOM + 40,
      }}
    >
      <div
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 72,
          whiteSpace: "pre",
          textAlign: "center",
          textShadow: "0 4px 18px rgba(0,0,0,0.7)",
        }}
      >
        {page.tokens.map((t) => {
          const active = ms >= t.fromMs && ms < t.toMs;
          return (
            <span key={t.fromMs} style={{ color: active ? WARM : "#fff" }}>
              {t.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const EditorListo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: BG }}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={SCENE}>
        <Scene1 />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: TRANSITION })}
      />
      <TransitionSeries.Sequence durationInFrames={SCENE}>
        <Scene2 />
      </TransitionSeries.Sequence>
    </TransitionSeries>
    <Subtitles />
  </AbsoluteFill>
);
