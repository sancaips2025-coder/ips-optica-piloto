// Copia el runtime WASM de MediaPipe y descarga el modelo Face Landmarker (Apache-2.0) a public/.
// Uso: npm run preparar   (una sola vez tras npm ci)
import fs from 'node:fs';
const wasm = 'node_modules/@mediapipe/tasks-vision/wasm';
fs.mkdirSync('public/mediapipe', { recursive: true });
for (const f of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) fs.copyFileSync(`${wasm}/${f}`, `public/mediapipe/${f}`);
const destino = 'public/models/face_landmarker.task';
if (!fs.existsSync(destino)) {
  const url = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
  const r = await fetch(url); if (!r.ok) throw new Error('Descarga fallida ' + r.status);
  fs.writeFileSync(destino, Buffer.from(await r.arrayBuffer()));
}
console.log('Listo: runtime MediaPipe y modelo en public/');
