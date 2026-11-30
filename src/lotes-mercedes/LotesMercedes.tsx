import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { evolvePath } from "@remotion/paths";
import { loadFont as loadSerif } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadSans } from "@remotion/google-fonts/Montserrat";

const { fontFamily: SERIF } = loadSerif("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});
const { fontFamily: SANS } = loadSans("normal", {
  weights: ["400", "600", "700"],
  subsets: ["latin"],
});

// Marca Luxury House
const GOLD = "#D4AF37";
const GOLD_SOFT = "#E9CF7A";
const BLACK = "#0B0B0B";
const PANEL = "rgba(11,11,11,0.82)";

// Zonas seguras 1080x1920
const SAFE_TOP = 250;
const SAFE_BOTTOM = 400;

// Imagen aérea (1086 x 1448)
const IMG_W = 1086;
const IMG_H = 1448;

// ---------- Datos (proporcionados por la asesora) ----------
type Lote = {
  nombre: string;
  etiqueta?: string;
  m2: number;
  precioM2: number;
  total: number;
  centro: [number, number];
  zoom: number;
  contorno: string; // en coordenadas de la imagen
};

const LOTES: Lote[] = [
  {
    nombre: "LOTE 1",
    etiqueta: "ESQUINA",
    m2: 484.85,
    precioM2: 7000,
    total: 3393950,
    centro: [535, 1192],
    zoom: 2.65,
    contorno: "M 333 1106 L 735 1106 L 735 1252 L 705 1282 L 333 1282 Z",
  },
  {
    nombre: "LOTE 4",
    m2: 443.85,
    precioM2: 6500,
    total: 2885025,
    centro: [566, 776],
    zoom: 2.55,
    contorno: "M 383 697 L 750 697 L 750 856 L 705 856 L 705 825 L 383 825 Z",
  },
  {
    nombre: "LOTE 6",
    m2: 443.77,
    precioM2: 6500,
    total: 2884505,
    centro: [591, 426],
    zoom: 2.45,
    contorno: "M 416 341 L 765 341 L 765 512 L 416 512 Z",
  },
];

// ---------- Línea de tiempo (en segundos) ----------
const T = {
  hook: 0,
  contexto: 3,
  lote1: 7,
  lote4: 11,
  lote6: 15,
  ventajas: 19,
  finMapa: 23,
};
const CTA_SEG = 4;
const FADE_FRAMES = 15;

const mxn = (n: number) =>
  "$" + Math.round(n).toLocaleString("es-MX", { maximumFractionDigits: 0 });
const m2fmt = (n: number) =>
  n.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ---------- Cámara sobre la foto aérea ----------
type Shot = { t: number; c: [number, number]; s: number; anchorY: number };

const SHOTS: Shot[] = [
  { t: T.hook, c: [543, 724], s: 1.33, anchorY: 960 },
  { t: T.contexto, c: [560, 640], s: 1.7, anchorY: 1000 },
  { t: T.lote1, c: LOTES[0].centro, s: LOTES[0].zoom, anchorY: 1250 },
  { t: T.lote4, c: LOTES[1].centro, s: LOTES[1].zoom, anchorY: 1090 },
  { t: T.lote6, c: LOTES[2].centro, s: LOTES[2].zoom, anchorY: 1020 },
  { t: T.ventajas, c: [560, 760], s: 1.5, anchorY: 1080 },
];

const useCamera = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (sec >= SHOTS[k].t) i = k;
  const cur = SHOTS[i];
  const prev = SHOTS[Math.max(0, i - 1)];
  const moveFrames = 0.9 * fps;
  const p = interpolate(frame - cur.t * fps, [0, moveFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.65, 0, 0.35, 1),
  });
  // deriva lenta dentro de cada toma (movimiento tipo dron)
  const end = (SHOTS[i + 1]?.t ?? T.finMapa) * fps;
  const drift = interpolate(frame, [cur.t * fps, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lerp = (a: number, b: number) => a + (b - a) * p;
  const s = lerp(prev.s, cur.s) * (1 + 0.05 * drift);
  return {
    cx: lerp(prev.c[0], cur.c[0]),
    cy: lerp(prev.c[1], cur.c[1]) - 12 * drift,
    s,
    anchorY: lerp(prev.anchorY, cur.anchorY),
  };
};

const Aereo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { cx, cy, s, anchorY } = useCamera();
  const left = 540 - cx * s;
  const top = anchorY - cy * s;
  return (
    <AbsoluteFill style={{ backgroundColor: BLACK, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left,
          top,
          width: IMG_W * s,
          height: IMG_H * s,
        }}
      >
        <Img
          src={staticFile("lotes-mercedes/lotes-video-base.jpg")}
          style={{ width: "100%", height: "100%" }}
        />
        <svg
          viewBox={`0 0 ${IMG_W} ${IMG_H}`}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        >
          {LOTES.map((l, idx) => {
            const start = [T.lote1, T.lote4, T.lote6][idx] * fps + 0.6 * fps;
            const prog = interpolate(frame, [start, start + 1.1 * fps], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.33, 1, 0.68, 1),
            });
            const visible = frame >= start && frame < start + 3.4 * fps;
            if (!visible) return null;
            const { strokeDasharray, strokeDashoffset } = evolvePath(prog, l.contorno);
            return (
              <path
                key={l.nombre}
                d={l.contorno}
                fill="none"
                stroke={GOLD_SOFT}
                strokeWidth={5 / s * 1.6}
                strokeLinejoin="round"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                style={{ filter: `drop-shadow(0 0 ${6 / s}px ${GOLD})` }}
              />
            );
          })}
        </svg>
      </div>
      {/* degradado para legibilidad del texto superior */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.62) 38%, rgba(0,0,0,0) 56%, rgba(0,0,0,0) 78%, rgba(0,0,0,0.55) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

// ---------- Utilidades de animación ----------
const useEntrada = (delay = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping: 200 } });
};

const Aparece: React.FC<{
  delay?: number;
  y?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay = 0, y = 40, children, style }) => {
  const e = useEntrada(delay);
  return (
    <div style={{ opacity: e, translate: `0px ${(1 - e) * y}px`, ...style }}>
      {children}
    </div>
  );
};

const Bloque: React.FC<{
  desde: number;
  hasta: number;
  children: React.ReactNode;
}> = ({ desde, hasta, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < desde * fps || frame >= hasta * fps) return null;
  const out = interpolate(frame, [hasta * fps - 8, hasta * fps], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <LocalFrame desde={desde}>{children}</LocalFrame>
    </AbsoluteFill>
  );
};

// Reinicia el conteo de frames para los hijos (como <Sequence>, sin montar/desmontar extra)
const LocalFrame: React.FC<{ desde: number; children: React.ReactNode }> = ({
  desde,
  children,
}) => {
  const { fps } = useVideoConfig();
  return (
    <Sequence from={Math.round(desde * fps)} layout="none">
      {children}
    </Sequence>
  );
};

const Zona: React.FC<{ children: React.ReactNode; justify?: string }> = ({
  children,
  justify = "flex-start",
}) => (
  <AbsoluteFill
    style={{
      top: SAFE_TOP + 30,
      bottom: SAFE_BOTTOM,
      height: "auto",
      padding: "0 70px",
      alignItems: "center",
      justifyContent: justify,
      textAlign: "center",
    }}
  >
    {children}
  </AbsoluteFill>
);

// ---------- Escenas de texto ----------
const Hook: React.FC = () => (
  <Zona>
    <Aparece>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 52, color: "#fff", letterSpacing: 1 }}>
        ¿Tu empresa necesita
      </div>
    </Aparece>
    <Aparece delay={8} y={60}>
      <div
        style={{
          fontFamily: SERIF,
          fontWeight: 700,
          fontSize: 128,
          lineHeight: 1.02,
          color: GOLD,
          marginTop: 10,
          textShadow: "0 6px 30px rgba(0,0,0,0.6)",
        }}
      >
        BODEGA
        <br />
        PROPIA?
      </div>
    </Aparece>
    <Aparece delay={30}>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, color: "#fff", marginTop: 26, letterSpacing: 4 }}>
        ZONA INDUSTRIAL · SLP
      </div>
    </Aparece>
  </Zona>
);

const Contexto: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = Math.round(
    interpolate(frame, [6, 6 + 0.8 * fps], [0, 3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  );
  return (
    <Zona>
      <Aparece>
        <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 150, color: GOLD, lineHeight: 1 }}>
          {n} TERRENOS
        </div>
      </Aparece>
      <Aparece delay={10}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 50, color: "#fff", marginTop: 18, letterSpacing: 6 }}>
          EN VENTA
        </div>
      </Aparece>
      <Aparece delay={22}>
        <div
          style={{
            marginTop: 28,
            padding: "14px 30px",
            border: `2px solid ${GOLD}`,
            borderRadius: 60,
            background: PANEL,
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: 36,
            color: "#fff",
          }}
        >
          Blvd. Las Mercedes · Villa de Pozos
        </div>
      </Aparece>
    </Zona>
  );
};

const TarjetaLote: React.FC<{ lote: Lote }> = ({ lote }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cuenta = (v: number, d: number) =>
    interpolate(frame, [d, d + 0.9 * fps], [0, v], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
  return (
    <Zona>
      <Aparece y={50}>
        <div
          style={{
            width: 860,
            background: PANEL,
            border: `2px solid ${GOLD}`,
            borderRadius: 28,
            padding: "30px 40px 34px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 70, color: GOLD }}>{lote.nombre}</div>
            {lote.etiqueta ? (
              <div
                style={{
                  fontFamily: SANS,
                  fontWeight: 700,
                  fontSize: 30,
                  color: BLACK,
                  background: GOLD,
                  borderRadius: 40,
                  padding: "8px 20px",
                  letterSpacing: 2,
                }}
              >
                {lote.etiqueta}
              </div>
            ) : null}
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 96, color: "#fff", lineHeight: 1.1, marginTop: 6 }}>
            {m2fmt(cuenta(lote.m2, 6))} m²
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 38, color: "#ddd", marginTop: 4 }}>
            {mxn(lote.precioM2)} por m²
          </div>
          <div style={{ height: 2, background: GOLD, opacity: 0.6, margin: "22px 60px 18px" }} />
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: GOLD_SOFT, letterSpacing: 6 }}>
            PRECIO TOTAL
          </div>
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 92, color: GOLD, lineHeight: 1.1 }}>
            {mxn(cuenta(lote.total, 18))}
          </div>
        </div>
      </Aparece>
    </Zona>
  );
};

const VENTAJAS = [
  "Frente a bulevar",
  "Cerca de la Zona Industrial",
  "Vialidades principales",
  "Bodegas en operación",
];

const Ventajas: React.FC = () => (
  <Zona>
    <Aparece>
      <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 92, color: GOLD, lineHeight: 1.05 }}>
        UBICACIÓN
        <br />
        ESTRATÉGICA
      </div>
    </Aparece>
    <div
      style={{
        marginTop: 34,
        width: 820,
        background: PANEL,
        border: `2px solid ${GOLD}`,
        borderRadius: 28,
        padding: "26px 40px",
        textAlign: "left",
      }}
    >
      {VENTAJAS.map((v, i) => (
        <Aparece key={v} delay={12 + i * 9} y={24}>
          <div style={{ display: "flex", alignItems: "center", gap: 22, margin: "12px 0" }}>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 23,
                background: GOLD,
                color: BLACK,
                fontFamily: SANS,
                fontWeight: 700,
                fontSize: 30,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              ✓
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 44, color: "#fff" }}>{v}</div>
          </div>
        </Aparece>
      ))}
    </div>
    <Aparece delay={55}>
      <div style={{ fontFamily: SANS, fontSize: 26, color: "#ccc", marginTop: 20 }}>
        Sujeto a compatibilidad de uso de suelo.
      </div>
    </Aparece>
  </Zona>
);

const MarcaDeAgua: React.FC = () => (
  <Img
    src={staticFile("marca/logo-dorado.png")}
    style={{ position: "absolute", top: 120, right: 50, width: 170, opacity: 0.9 }}
  />
);

const Mapa: React.FC = () => (
  <AbsoluteFill>
    <Aereo />
    <Bloque desde={T.hook} hasta={T.contexto}>
      <Hook />
    </Bloque>
    <Bloque desde={T.contexto} hasta={T.lote1}>
      <Contexto />
    </Bloque>
    <Bloque desde={T.lote1} hasta={T.lote4}>
      <TarjetaLote lote={LOTES[0]} />
    </Bloque>
    <Bloque desde={T.lote4} hasta={T.lote6}>
      <TarjetaLote lote={LOTES[1]} />
    </Bloque>
    <Bloque desde={T.lote6} hasta={T.ventajas}>
      <TarjetaLote lote={LOTES[2]} />
    </Bloque>
    <Bloque desde={T.ventajas} hasta={T.finMapa + 1}>
      <Ventajas />
    </Bloque>
    <MarcaDeAgua />
  </AbsoluteFill>
);

// ---------- Cierre / CTA ----------
const CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const brillo = interpolate(frame, [0, CTA_SEG * fps], [0.35, 0.6]);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 38%, rgba(212,175,55,${brillo * 0.35}) 0%, ${BLACK} 62%)`,
      }}
    >
      <Zona justify="center">
        <Aparece y={30}>
          <Img src={staticFile("marca/logo-dorado.png")} style={{ width: 440 }} />
        </Aparece>
        <Aparece delay={10}>
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 96, color: GOLD, marginTop: 50, lineHeight: 1.05 }}>
            Pide el plano
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 44, color: "#fff", marginTop: 10 }}>
            y agenda tu visita
          </div>
        </Aparece>
        <Aparece delay={20}>
          <div
            style={{
              marginTop: 44,
              background: GOLD,
              color: BLACK,
              borderRadius: 70,
              padding: "22px 50px",
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 58,
              letterSpacing: 1,
            }}
          >
            WhatsApp 444 308 9182
          </div>
        </Aparece>
        <Aparece delay={30}>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 38, color: "#fff", marginTop: 34, letterSpacing: 2 }}>
            Gema Terán · Luxury House
          </div>
        </Aparece>
      </Zona>
    </AbsoluteFill>
  );
};

export const LOTES_MERCEDES_FPS = 30;
export const LOTES_MERCEDES_DURATION =
  (T.finMapa + CTA_SEG) * LOTES_MERCEDES_FPS - FADE_FRAMES;

export const LotesMercedes: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: BLACK }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={T.finMapa * fps}>
          <Mapa />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: FADE_FRAMES })}
        />
        <TransitionSeries.Sequence durationInFrames={CTA_SEG * fps}>
          <CTA />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
