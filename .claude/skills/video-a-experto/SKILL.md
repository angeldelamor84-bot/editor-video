---
name: video-a-experto
description: Analiza un video (YouTube, Reel, TikTok o archivo) y extrae la metodología o la fórmula creativa lista para replicar. Úsala cuando el asesor comparta un video de referencia y quiera aprender de él o copiar su estructura.
---

# Video a experto

## Paso 1 — Elegir modo

- **CONOCIMIENTO**: el video enseña algo → entregable: el método en pasos.
- **FÓRMULA**: es contenido a replicar → entregable: receta plano por plano.

Pregunta solo si no es obvio.

## Paso 2 — Obtener el contenido

- Si hay conector de **Higgsfield**, usa `video_analysis_create` y luego `video_analysis_status` hasta que termine.
- Si no, pide el archivo o la transcripción (si hay archivo local, puedes transcribirlo con `npm run transcribe -- <archivo>`).
- **El texto literal manda sobre lo visual.**
- Si el link es privado o está bloqueado, dilo y pide el archivo. **No rodees la plataforma.**

## Entregable — modo CONOCIMIENTO

1. Tesis en una frase.
2. Método numerado.
3. Números concretos (sin inventar).
4. Frases copiables.
5. Qué NO aplica al mercado local.
6. 3 acciones para esta semana.

## Entregable — modo FÓRMULA

1. Hook de los primeros 3 s: imagen + texto + audio.
2. Bloques con su duración.
3. Planos y movimientos de cámara o dron.
4. Texto en pantalla y ritmo de cortes.
5. Música y beat.
6. CTA y en qué segundo aparece.
7. Guion adaptado a una propiedad real del asesor (pregunta cuál) — aplica la skill `storytelling-inmobiliario`.

## Reglas

- No inventar datos.
- Marcar lo inferido como **(inferido)**.
- El asesor debe poder ejecutarlo mañana sin volver a ver el video.
