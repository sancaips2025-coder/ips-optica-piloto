# Pruebas

## Ejecutadas el 18 dic 2026 (resultados reales)
| Prueba | Resultado |
|---|---|
| `npm test` (5 pruebas del cotizador) | 5/5 pasan |
| `vite build` | OK, sin errores |
| Navegador automatizado (Chrome, perfil Pixel 7): inicio, servicios, tienda, ficha 360°, cotizador | Cargan sin errores de página; 7 servicios visibles; desglose montura/lentes correcto; progresivo → "pendiente de revisión" |
| Enlace "Agendar valoración" | `https://wa.me/573015105986?text=Hola%2C%20quiero%20agendar…` |
| Probador con cámara simulada | Carga MediaPipe (GPU), llega a "Buscando tu rostro"; al apagar, la cámara se libera |
| Privacidad: peticiones de red durante el probador | Solo archivos propios (GLB, WASM, modelo). 0 POST. 0 dominios externos |

## No probado todavía (requiere dispositivo real)
- Ajuste de la montura sobre un rostro real (la cámara simulada no tiene rostro).
- FPS y arranque en iPhone (Safari) y Android (Chrome).

## Lista para iPhone y Android
1. Abrir el enlace HTTPS → inicio → botones grandes visibles sin desplazar.
2. Servicios → cada servicio abre WhatsApp con el mensaje correcto.
3. Tienda → girar una montura en 360° con el dedo sin que la página se desplace.
4. Probador → Activar cámara → aceptar permiso → la montura aparece < 5 s, sigue el giro de cabeza, patillas no se ven sobre la cara.
5. Cambiar de montura sin cortar la cámara. Usar "Ajustar" tamaño/altura.
6. Denegar permiso → mensaje claro y opción "Usar una foto".
7. Salir de la página → la luz de cámara se apaga.
8. Cotizador → cambiar opciones, total se actualiza, "Enviar a un asesor" abre WhatsApp con el resumen.
9. Anotar modelo de teléfono, navegador, FPS (`?debug`) y fallos.

## Registro con IDs de 08_PRUEBAS
| test_id | fecha | dispositivo/navegador | observado | estado |
|---|---|---|---|---|
| T01 | 2026-12-18 | Linux, Node 22, Vite 8.4.4 | build OK, 5/5 tests | PASS |
| T02 | 2026-12-18 | Chrome headless, cámara simulada | inicia solo con clic, audio:false; denegado/no disponible no probados | PASS parcial |
| T03 | 2026-12-18 | Chrome headless | al apagar, srcObject=null; salir de la página apaga la cámara (código) | PASS parcial |
| T04 | 2026-12-18 | iPhone 14, Safari (Santiago) | montura bien ubicada, sigue giros de cabeza sin perder seguimiento; arranque lento; se veían a la vez «Activar» y «Apagar cámara» (corregido) | PASS (sin FPS medidos) |
| T05 | — | — | varios rostros, gafas, luz | NOT_RUN |
| T06 | 2026-12-18 | Chrome headless Pixel 7 | 360° carga y renderiza | PASS |
| T08/T09 | 2026-12-18 | node --test | suma de líneas correcta; progresivo/sin fórmula → revisión | PASS |
| T10, T15 | — | sin backend | — | NOT_RUN |
| T11 | — | web actual no modificada | — | NOT_RUN |
| T12 | 2026-12-18 | Chrome headless | 0 POST, 0 dominios externos en el probador | PASS |
| T13, T14 | — | — | — | NOT_RUN |

### Rendimiento iPhone 14 · Safari · 2026-12-18 (modo ?debug, capturas de Santiago)
| Métrica | Medido | Presupuesto 08 | Estado |
|---|---|---|---|
| FPS render | 46–48 | ≥24 mediana | PASS |
| Detección por cuadro | 15–22 ms (GPU) | — | — |
| Clic «Activar cámara» → primera montura | 2,29 s (incluye aceptar permiso) | ≤8 s tras permiso | PASS |
| Android (modelo no registrado) | funciona y sigue el rostro; sin cifras | — | PASS parcial |
Observación: con audífonos puestos, las puntas de las patillas se ven por fuera de la cabeza. Decisión de Santiago (18-dic): no se corrige; el probador pide quitarse gafas, audífonos y gorra antes de empezar.
