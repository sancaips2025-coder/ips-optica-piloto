// Prueba mínima de las reglas del cotizador (node --test). Usa los JSON de datos directamente.
import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs';
const tarifas = JSON.parse(fs.readFileSync('src/data/tarifas.json', 'utf8'));
const { monturas } = JSON.parse(fs.readFileSync('src/data/monturas.json', 'utf8'));
import { calcularEstimado } from '../src/cotizador.js';
const calcular = (x) => { const r = calcularEstimado(tarifas, x); return { ...r, pend: r.lentesPendientes }; };
test('separa montura y lentes', () => {
  const r = calcular({ montura: monturas[0], formula: 'si', lenteId: 'monofocal', tratIds: ['antirreflejo'] });
  assert.equal(r.montura, monturas[0].precioMontura);
  assert.equal(r.subLentes, 150000 + 70000);
  assert.equal(r.total, r.montura + r.subLentes);
  assert.equal(r.pend, false);
});
test('progresivo siempre pasa a revisión', () => {
  assert.equal(calcular({ montura: monturas[1], formula: 'si', lenteId: 'progresivo', tratIds: [] }).pend, true);
});
test('sin fórmula vigente deja lentes pendientes', () => {
  assert.equal(calcular({ montura: monturas[1], formula: 'no', lenteId: 'monofocal', tratIds: [] }).pend, true);
  assert.equal(calcular({ montura: monturas[1], formula: 'no', lenteId: 'sinformula', tratIds: [] }).pend, false);
});
test('las tarifas están marcadas como prueba', () => { assert.equal(tarifas.prueba, true); });
test('5 monturas con medidas completas', () => {
  assert.equal(monturas.length, 5);
  for (const m of monturas) for (const k of ['sku', 'lenteAncho_mm', 'puente_mm', 'patilla_mm', 'precioMontura']) assert.ok(m[k] != null, `${m.sku} sin ${k}`);
});
