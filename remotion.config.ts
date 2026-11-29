/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// Entorno en la nube: el host de descarga de Chrome de Remotion está bloqueado,
// así que usamos el Chromium preinstalado (confía en el certificado del proxy).
import fs from "node:fs";
const LOCAL_CHROMIUM = "/opt/pw-browsers/chromium";
if (fs.existsSync(LOCAL_CHROMIUM)) {
  Config.setBrowserExecutable(LOCAL_CHROMIUM);
  Config.setChromeMode("chrome-for-testing");
}
