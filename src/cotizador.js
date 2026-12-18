/** Cálculo del estimado: función pura, sin DOM (se prueba con node --test).
 *  En producción el cálculo autoritativo debe repetirse en el servidor con tarifas aprobadas. */
export function calcularEstimado(tarifas, { montura, formula, lenteId, tratIds }) {
  const lente = tarifas.tiposLente.find((t) => t.id === lenteId);
  if (!lente) throw new Error(`Tipo de lente desconocido: ${lenteId}`);
  const trats = tarifas.tratamientos.filter((t) => tratIds.includes(t.id));
  const motivos = [];
  if (lente.requiereRevision) motivos.push(`El lente ${lente.nombre.toLowerCase()} requiere revisión de optometría.`);
  if (lente.id !== 'sinformula' && formula !== 'si') motivos.push('Sin fórmula vigente: el valor de los lentes se confirma tras la valoración.');
  const subLentes = lente.precio + trats.reduce((a, t) => a + t.precio, 0);
  return {
    montura: montura.precioMontura, lente, trats, subLentes, lentesPendientes: motivos.length > 0, motivos,
    total: montura.precioMontura + subLentes, prueba: tarifas.prueba === true,
  };
}
