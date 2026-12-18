# ESTADO · 2026-12-18 · checkpoint ciclo 1

- **Fase / puerta:** G0 cumplida (diagnóstico + decisión reversible). G1 cumplida: iPhone 14 a 46–48 FPS y 2,3 s a la primera montura; Android funciona (cifras pendientes). Siguiente: G2, una montura real.
- **Repo / rama:** github.com/sancaips2025-coder/ips-optica-piloto, rama main. Prueba publicada: https://sancaips2025-coder.github.io/ips-optica-piloto/ (GitHub Actions → Pages).
- **Arranque:** `npm ci && npm run preparar && npm test && npm run dev`.
- **Funciona:** inicio con Servicios, tienda 5 SKU de prueba, 360°, probador (cámara/foto, local), cotizador con revisión.
- **Pendiente:** T04/T05 en dispositivos; spike A (MindAR) no ejecutado (ver ADR-001); montura real; tarifas reales.
- **Bloqueos humanos:** elección de hosting; fotos y medidas de 1 montura; tarifas aprobadas por optometría; decisión sobre alcance WhatsApp.
- **Roles:** ejecutados en secuencia por un solo agente (04_SUBAGENTES permite este modo); revisión no independiente, marcada así.
- **Siguientes tareas:** 1) desplegar en HTTPS y correr 08 en iPhone/Android; 2) digitalizar 1 montura (G2); 3) separar `Tracker`/`Renderer` según contrato de 02 y medir con 3 ejecuciones frío/caliente.
