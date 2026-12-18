# Piloto óptica · Grupo IPS San Carlos (versión de prueba aislada)

Prototipo independiente de la web actual (Wix). No toca producción. Monturas y tarifas son **ficticias** y están marcadas.

## Qué incluye
- Inicio institucional con elección rápida en celular: **Agendar valoración** / **Explorar monturas**, y los 7 servicios visibles.
- Menú **Servicios** con ficha por servicio y botón de WhatsApp con mensaje prellenado (wa.me, funciona en celular).
- Tienda óptica: 5 monturas de prueba con visor 360° (`<model-viewer>`).
- Probador virtual: cámara frontal o foto, MediaPipe Face Landmarker + Three.js, todo en el dispositivo (sin subir ni guardar imágenes).
- Cotizador: separa montura y lentes; lentes ocupacionales/progresivos o sin fórmula vigente quedan "pendiente de revisión de optometría".

## Cómo correrlo (Node 20+)
```bash
npm ci
npm run preparar    # copia el runtime WASM de MediaPipe, descarga el modelo facial (3,7 MB) y genera los GLB de prueba
npm test            # reglas del cotizador
npm run dev         # http://localhost:5173  (en el PC la cámara funciona en localhost)
npm run build && npm run preview
```
Para probar la cámara en un celular hace falta **HTTPS** (los navegadores bloquean la cámara en http fuera de localhost).

Modo diagnóstico del probador: `#/probador/PRUEBA-001?debug` muestra FPS, ms de detección, GPU/CPU y tiempo hasta la primera montura.

## Estructura
- `src/main.js` rutas y vistas · `src/tryon.js` probador · `src/cotizador.js` cálculo puro · `src/frameGeometry.js` monturas procedurales
- `src/data/*.json` servicios, monturas y tarifas (reemplazar por datos reales aprobados)
- `scripts/` generación de GLB y preparación de activos · `docs/optica/` decisiones, arquitectura, digitalización, pruebas
