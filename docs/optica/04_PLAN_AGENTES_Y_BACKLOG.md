# Plan de trabajo, agentes y backlog

## Cómo se ejecutó este ciclo
04_SUBAGENTES.md no estaba disponible en esta sesión (solo en C:\Claude IPS). Los roles se ejecutaron **en secuencia por un solo agente**: revisión web → probador → cotizador → integración. Las instrucciones del proyecto permiten dividir en tres subagentes (revisión web, probador, cotizador); se hará en el siguiente ciclo cuando haya trabajo paralelo real (p. ej. pruebas en dispositivo + integración Wix).

## Diferencia a decidir
Las instrucciones del proyecto dejan **el chatbot de WhatsApp fuera** por ahora (solo enlaces desde la web). El mensaje de arranque pide "integración progresiva con WhatsApp". Este prototipo solo usa enlaces wa.me con mensaje prellenado. Integrar API de WhatsApp queda pendiente de tu decisión.

## Backlog priorizado
| P | Tarea | Depende de | Puerta |
|---|---|---|---|
| 1 | Hosting HTTPS de prueba para probar cámara en iPhone y Android | Decisión de Santiago | G1 |
| 2 | Prueba en dispositivos reales (ver 05_PRUEBAS) y ajuste de posición/escala | 1 | G1 |
| 3 | Digitalizar 1 montura real con el procedimiento 03 | Fotos y medidas | G2 |
| 4 | Reemplazar 5 monturas de prueba por reales (datos en monturas.json) | 3 | G2 |
| 5 | Tarifas reales de lentes y tratamientos, reglas de revisión | Optometría | G3 |
| 6 | Menú "Servicios" y páginas por servicio en Wix (staging, no publicar) | Aprobación de textos | G3 |
| 7 | Leer en Wix Stores V3 las monturas (precio/stock) en vez de JSON | 4 | G3 |
| 8 | Privacidad, accesibilidad, rendimiento; validación optometría | 2–7 | G4 |
