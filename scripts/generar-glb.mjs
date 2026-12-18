// Genera los GLB de prueba a partir de src/data/monturas.json (uso: node scripts/generar-glb.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { buildFrame } from '../src/frameGeometry.js';

// FileReader mínimo para Node (GLTFExporter lo usa en modo binario)
globalThis.FileReader = class {
  readAsArrayBuffer(b) { b.arrayBuffer().then((r) => { this.result = r; this.onloadend?.(); }); }
  readAsDataURL(b) { b.arrayBuffer().then((r) => { this.result = 'data:' + (b.type || 'application/octet-stream') + ';base64,' + Buffer.from(r).toString('base64'); this.onloadend?.(); }); }
};

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'src/data/monturas.json'), 'utf8'));
const out = path.join(root, 'public/models/monturas');
fs.mkdirSync(out, { recursive: true });
const exporter = new GLTFExporter();
for (const m of data.monturas) {
  const g = buildFrame(m);
  const buf = await exporter.parseAsync(g, { binary: true });
  const file = path.join(out, `${m.sku}.glb`);
  fs.writeFileSync(file, Buffer.from(buf));
  console.log(m.sku, (buf.byteLength / 1024).toFixed(1) + ' KB', 'ancho total', (g.userData.anchoTotal_m * 1000).toFixed(1) + ' mm');
}
