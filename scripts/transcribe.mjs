// Transcribe un audio o video a subtítulos (Caption[] de @remotion/captions)
// con timestamps por palabra, usando whisper.cpp local.
//
// Uso:
//   npm run transcribe -- <archivo-audio-o-video> [modelo]
//   (o: NODE_USE_ENV_PROXY=1 node scripts/transcribe.mjs <archivo> [modelo])
//   modelo por defecto: medium (multilingüe, idioma forzado a español)
//
// Resultado: public/captions/<nombre>.json

import path from "node:path";
import fs from "node:fs";
import os from "node:os";
import { execSync } from "node:child_process";
import {
  downloadWhisperModel,
  installWhisperCpp,
  transcribe,
  toCaptions,
} from "@remotion/install-whisper-cpp";

const WHISPER_VERSION = "1.7.4";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const WHISPER_PATH = path.join(ROOT, "whisper.cpp");
const OUT_DIR = path.join(ROOT, "public", "captions");

const input = process.argv[2];
const model = process.argv[3] ?? "medium";
if (!input) {
  console.error("Uso: node scripts/transcribe.mjs <archivo> [modelo]");
  process.exit(1);
}
const inputPath = path.resolve(input);
if (!fs.existsSync(inputPath)) {
  console.error(`No existe el archivo: ${inputPath}`);
  process.exit(1);
}

// 1) Instalar whisper.cpp y descargar el modelo (se saltan si ya existen)
await installWhisperCpp({ to: WHISPER_PATH, version: WHISPER_VERSION });
await downloadWhisperModel({ model, folder: WHISPER_PATH });

// 2) whisper.cpp necesita WAV 16 kHz mono: convertir con FFmpeg
const tmpWav = path.join(os.tmpdir(), `transcribe-${Date.now()}.wav`);
execSync(
  `ffmpeg -y -loglevel error -i "${inputPath}" -ar 16000 -ac 1 -c:a pcm_s16le "${tmpWav}"`,
  { stdio: "inherit" },
);

try {
  // 3) Transcribir con timestamps por token (palabra)
  const whisperCppOutput = await transcribe({
    inputPath: tmpWav,
    whisperPath: WHISPER_PATH,
    whisperCppVersion: WHISPER_VERSION,
    model,
    language: "es",
    tokenLevelTimestamps: true,
    splitOnWord: true,
    printOutput: false,
  });

  // 4) Convertir a Caption[] (formato de @remotion/captions)
  const { captions } = toCaptions({ whisperCppOutput });

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const outFile = path.join(
    OUT_DIR,
    `${path.basename(inputPath, path.extname(inputPath))}.json`,
  );
  fs.writeFileSync(outFile, JSON.stringify(captions, null, 2));
  console.log(`✔ ${captions.length} palabras → ${path.relative(ROOT, outFile)}`);
} finally {
  fs.rmSync(tmpWav, { force: true });
}
