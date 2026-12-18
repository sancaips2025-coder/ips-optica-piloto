# Arquitectura inicial y comparación AR

## Decisión (reversible): web estática + Wix como backend comercial
```
Wix (ipssancarlos.com) ──menú/rutas──► páginas de servicios (Wix) + WhatsApp wa.me
        │
        └─ Tienda óptica ─► App propia (Vite, JS sin framework)
                              ├─ Catálogo ◄─ JSON hoy → Wix Stores V3 API después
                              ├─ Visor 360° (model-viewer) ◄─ GLB versionados por SKU
                              ├─ Probador (MediaPipe Face Landmarker + Three.js), 100 % en el dispositivo
                              └─ Cotizador (función pura) → resumen a WhatsApp / agenda
```
- Mismo GLB para 360° y probador (convención: metros, origen en el puente, +Z frente, patillas hacia −Z).
- Hosting de la app: estático con HTTPS (pendiente de decisión de Santiago). Integración con Wix vía enlace o elemento embebido cuando pase G3.
- Cálculo autoritativo del precio en servidor cuando haya backend (Velo/Wix o función serverless).

## Comparación de motores AR (datos verificados en npm el 18 dic 2026)
| Criterio | A: MindAR + Three.js | B: Face Landmarker + Three.js |
|---|---|---|
| Versión / última publicación | mind-ar 1.2.5, sin cambios desde ene 2024 | @mediapipe/tasks-vision 1.4.0, actualizado dic 2026 |
| Licencia | MIT | Apache-2.0 |
| Dependencias | Incluye tasks-vision ^0.10.9 **y** @tensorflow/tfjs, canvas, mathjs | Ninguna adicional |
| Control de pose | Ancla de cara simplificada | Matriz de transformación facial 4×4 + 478 puntos |
| Mantenimiento | Proyecto sin actividad ~3 años | Mantenido por Google |

**Elegido: B.** MindAR es en la práctica un envoltorio de una versión vieja del mismo MediaPipe más TensorFlow.js; aporta peso y riesgo de abandono sin ventaja verificable. Decisión revisable si las pruebas en dispositivos de B fallan.

### Medido en este ciclo (entorno de servidor sin GPU real, **no representativo de un celular**)
- Arranque del probador con cámara simulada: 7,4 s hasta "buscando rostro" (incluye descargar WASM y modelo). Detección 75–100 ms/cuadro, 10–16 FPS por render por software.
- Peso: runtime WASM 14,7 MB (4,2 MB comprimido gzip), modelo 3,7 MB, JS del probador 162 KB, three+loader 630 KB, model-viewer 400 KB, cada GLB ~210 KB.
- **Sin medir:** ajuste real sobre un rostro, FPS en iPhone/Android. Requiere pruebas en dispositivo.

## Riesgos
- El WASM pesa: optimizar con compresión brotli en el hosting y precarga al entrar a la ficha.
- iOS Safari: getUserMedia exige HTTPS y `playsinline` (incluido). WebGL GPU puede caer a CPU.
- Escala estética basada en distancia media entre cantos (9 cm): no es medida clínica; se indica al usuario.
