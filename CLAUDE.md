# Editor de video inmobiliario (Remotion)

## Habilidades (find-skills)

- Antes de cualquier proyecto o tarea nueva, usa find-skills: corre `npx skills find <palabras clave de la tarea>`.
- Si hay una habilidad relevante de fuente confiable (remotion-dev, anthropics, vercel-labs u otra con miles de instalaciones), instálala con `npx skills add <owner/repo@skill> -a claude-code -y` y haz la tarea con ella.
- Si la fuente es desconocida o tiene pocas instalaciones, dime cuál es y pregúntame antes de instalarla.
- Una vez por semana corre `npx skills check` y `npx skills update`.

## Antes de editar cualquier video, pregunta SIEMPRE

1. **Tipo:** PROPIEDAD/LUJO o EXPLICATIVO.
2. **Palabras clave** que van en grande.
3. **Estilo y colores** de marca.
4. **Música:** popular o instrumental. NUNCA corridos: es trabajo serio.
5. **CTA y número de WhatsApp.**

## Estilo por tipo

- **PROPIEDAD/LUJO:** elegante y cinematográfico. Nada de caricaturas, emojis animados ni nada poco profesional. Tipografías limpias, movimientos suaves (`spring`), color cálido.
- **EXPLICATIVO:** libertad para caricaturas 2D, íconos, flechas, contadores y gráficos animados.

## Reglas de producción

- Cada video cuenta una historia: usa la skill `storytelling-inmobiliario` y lleva B-roll.
- Para analizar videos de referencia usa la skill `video-a-experto`.
- Usa las skills de Remotion (`remotion-best-practices` y relacionadas) para el código.
- Renderiza a MP4 H.264, 1080x1920, 30 fps: `npx remotion render <Composición> out/<nombre>.mp4 --codec=h264`.
- Subtítulos: `npm run transcribe -- <audio-o-video>` → `public/captions/<nombre>.json` (palabra por palabra, español, modelo medium).
- Antes de entregar, renderiza 3 frames clave (hook, mitad, CTA) con `npx remotion still` y revísalos: texto legible, dentro de zonas seguras (nada importante en los 250 px de arriba ni en los 400 px de abajo), sin faltas de ortografía.

## Marca de la asesora (usar por defecto)

- **Asesora:** Gema Terán · **Luxury House Bienes Raíces**.
- **WhatsApp:** 444 308 9182 (enlace: wa.me/524443089182).
- **Colores:** dorado `#D4AF37` (acento `#E9CF7A`) y negro `#0B0B0B`. Nada de naranja.
- **Tipografías:** Playfair Display (títulos) + Montserrat (texto).
- **Logo:** `public/marca/logo-dorado.png`, `logo-blanco.png` (transparentes) y `logo-original.png`. Siempre como marca de agua en imágenes y videos, y grande en el cierre.
- **Música:** ella la agrega después; entregar los videos SIN música salvo que pida lo contrario.
- **Cierre de cada video:** logo + "Pide el plano / agenda tu visita" (o el CTA que aplique) + botón dorado con el WhatsApp + "Gema Terán · Luxury House".
- Plantilla de referencia: `src/lotes-mercedes/LotesMercedes.tsx` (cámara tipo dron sobre foto aérea, tarjetas por lote con contadores, ventajas y CTA).
