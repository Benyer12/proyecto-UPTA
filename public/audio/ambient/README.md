# Audio Ambiental — Planeta Naturae (Bosque Cósmico)

Coloca aquí el archivo de sonido ambiental de naturaleza para el tablero de **Naturae** (100% local/offline según RNF-01).

## Archivo esperado
- `bosque-naturae.mp3`

## Especificaciones recomendadas
- **Formato:** `.mp3` (96–128 kbps) o `.ogg` para mantener el proyecto ligero.
- **Duración:** 20 a 60 segundos en bucle suave (*seamless loop*), sin cortes bruscos.
- **Contenido sugerido:** Brisa entre hojas, arroyo/cascada suave y cantos lejanos del bosque.
- **Fuentes libres de derechos (CC0):** Pixabay Sound Effects o Freesound (filtrando por licencia CC0).

> **Nota:** Mientras `bosque-naturae.mp3` no esté presente en esta carpeta, el motor `lib/ambient-audio.ts` activa automáticamente un paisaje sonoro ambiental de respaldo generado localmente con Web Audio API (brisa y agua suaves) para que puedas probar la experiencia sin errores.
