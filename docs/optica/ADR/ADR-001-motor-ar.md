# ADR-001 · Motor de seguimiento facial (provisional)

- **Fecha:** 2026-12-18 · **Estado:** propuesto, pendiente de validación en dispositivos · **Aprobador:** Santiago (pendiente)
- **Contexto:** 02_ARQUITECTURA pide spikes A (MindAR+Three) y B (Face Landmarker+Three) comparables.
- **Evidencia (npm, 18-dic-2026):** mind-ar 1.2.5, sin publicaciones desde ene-2024, depende de @mediapipe/tasks-vision ^0.10.9, @tensorflow/tfjs ^4.16 y `canvas` (nativo). @mediapipe/tasks-vision 1.4.0 actualizado dic-2026, Apache-2.0, sin dependencias.
- **Decisión:** construir B primero. A no se ejecutó en este ciclo: usa internamente una versión antigua del mismo MediaPipe más TF.js, así que su ventaja esperada (arranque rápido) no compensa peso y riesgo de abandono.
- **Desviación registrada:** la matriz ponderada de 02 no se puntuó porque falta medición en dispositivo. Si B no alcanza el presupuesto de 08 (≥24 FPS gama media, ≤8 s a primera montura), ejecutar spike A con el mismo GLB antes de cambiar.
- **Reversión:** el probador está aislado en `src/tryon.js`; cambiar de motor no afecta catálogo, 360° ni cotizador.
