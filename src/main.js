import servicios from './data/servicios.json';
import catalogo from './data/monturas.json';
import tarifas from './data/tarifas.json';
import { calcularEstimado } from './cotizador.js';

const app = document.getElementById('app');
const WA = servicios.whatsapp;
const BASE = import.meta.env.BASE_URL;
export const glbUrl = (sku) => `${BASE}models/monturas/${sku}.glb`;
const cop = (n) => '$ ' + n.toLocaleString('es-CO');
const waLink = (texto) => `https://wa.me/${WA}?text=${encodeURIComponent(texto)}`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const porSku = (sku) => catalogo.monturas.find((m) => m.sku === sku);

let limpiar = null; // función de limpieza de la vista actual (p. ej. apagar cámara)
let mv = null;
const cargarVisor = () => (mv ??= import('@google/model-viewer'));

// Enlaces de WhatsApp declarativos
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-wa]');
  if (a) { a.href = waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; }
});
const menuBtn = document.querySelector('.menu-btn');
const nav = document.getElementById('nav');
menuBtn.addEventListener('click', () => {
  const abierto = nav.classList.toggle('abierto');
  menuBtn.setAttribute('aria-expanded', String(abierto));
});

const vistas = {
  inicio() {
    const s = servicios.servicios;
    return `
    <section class="hero">
      <span class="etiqueta">Optometría</span>
      <h1>Tu salud visual, con el corazón de siempre</h1>
      <p class="lead">Agenda tu valoración o mira nuestras monturas, pruébatelas desde el celular y recibe un estimado separado de montura y lentes.</p>
      <div class="eleccion">
        <a class="btn btn-primario btn-grande" data-wa="Hola, quiero agendar una valoración de optometría." href="#">Agendar valoración<small>Por WhatsApp</small></a>
        <a class="btn btn-secundario btn-grande" href="#/tienda">Explorar monturas<small>Pruébatelas y cotiza</small></a>
      </div>
    </section>
    <h2>Nuestros servicios</h2>
    <div class="grid">${s.map(tarjetaServicio).join('')}</div>`;
  },
  servicios() {
    return `<h1>Servicios</h1>
    <p class="lead">Atención integral en un solo lugar. Elige un servicio para saber qué ofrecemos y cómo agendar.</p>
    <div class="grid">${servicios.servicios.map(tarjetaServicio).join('')}</div>`;
  },
  servicio(id) {
    const s = servicios.servicios.find((x) => x.id === id);
    if (!s) return noEncontrado();
    return `<p><a href="#/servicios">← Servicios</a></p>
    <h1>${esc(s.nombre)}</h1>
    <p class="lead">${esc(s.resumen)}</p>
    <div class="aviso alerta">Texto provisional: falta que la IPS confirme alcance, profesionales y horarios de este servicio.</div>
    <h2>Cómo agendar</h2>
    <ol><li>Escríbenos por WhatsApp con el botón.</li><li>Te confirmamos disponibilidad y requisitos.</li><li>Asiste a tu cita en la sede o, si aplica, en casa (Medicasa).</li></ol>
    <div class="fila">
      <a class="btn btn-primario" data-wa="${esc(s.agenda)}" href="#">Agendar por WhatsApp</a>
      ${s.id === 'optometria' ? '<a class="btn btn-secundario" href="#/tienda">Ver monturas</a>' : ''}
    </div>`;
  },
  tienda() {
    cargarVisor();
    return `<h1>Tienda óptica</h1>
    <p class="lead">Mira las monturas en 360°, pruébatelas con la cámara y cotiza montura y lentes por separado.</p>
    <div class="aviso alerta">${esc(catalogo._aviso)}</div>
    <h2>Monturas</h2>
    <div class="grid">${catalogo.monturas.map((m) => `
      <article class="card">
        <div class="prod-img"><model-viewer src="${glbUrl(m.sku)}" alt="Montura ${esc(m.nombre)}" camera-orbit="25deg 80deg auto" interaction-prompt="none" disable-zoom loading="lazy" reveal="auto"></model-viewer></div>
        <span class="etiqueta">Prueba · ${esc(m.sku)}</span>
        <h3>${esc(m.nombre)}</h3>
        <p>${esc(m.material)} · ${esc(m.colorNombre)} · ${m.lenteAncho_mm}□${m.puente_mm}-${m.patilla_mm}</p>
        <p class="precio">${cop(m.precioMontura)} <small>(ficticio, solo montura)</small></p>
        <div class="acciones">
          <a class="btn btn-azul" href="#/montura/${m.sku}">Ver y probar</a>
        </div>
      </article>`).join('')}</div>`;
  },
  montura(sku) {
    const m = porSku(sku);
    if (!m) return noEncontrado();
    cargarVisor();
    return `<p><a href="#/tienda">← Tienda óptica</a></p>
    <div class="ficha">
      <div><model-viewer class="visor360" src="${glbUrl(m.sku)}" alt="Vista 360° de la montura ${esc(m.nombre)}" camera-controls auto-rotate auto-rotate-delay="800" rotation-per-second="25deg" camera-orbit="20deg 80deg auto" shadow-intensity="0.6" exposure="1.05" touch-action="pan-y"></model-viewer>
      <p style="text-align:center;color:var(--gris);font-size:.9rem">Arrastra para girar 360°.</p></div>
      <div class="pila">
        <span class="etiqueta">Montura de prueba · ${esc(m.sku)}</span>
        <h1>${esc(m.nombre)}</h1>
        <p class="precio">${cop(m.precioMontura)} <small>solo montura · precio ficticio</small></p>
        <dl class="medidas">
          <dt>Material</dt><dd>${esc(m.material)}</dd>
          <dt>Color</dt><dd>${esc(m.colorNombre)}</dd>
          <dt>Calibre (lente)</dt><dd>${m.lenteAncho_mm} mm</dd>
          <dt>Puente</dt><dd>${m.puente_mm} mm</dd>
          <dt>Patilla</dt><dd>${m.patilla_mm} mm</dd>
          <dt>Disponibilidad</dt><dd>Por confirmar en sede</dd>
        </dl>
        <a class="btn btn-primario" href="#/probador/${m.sku}">Probármela con la cámara</a>
        <a class="btn btn-secundario" href="#/cotizar/${m.sku}">Cotizar montura + lentes</a>
        <a class="btn btn-secundario" data-wa="Hola, quiero información de la montura ${esc(m.sku)} (${esc(m.nombre)})." href="#">Preguntar por WhatsApp</a>
      </div>
    </div>`;
  },
  probador(sku) {
    const m = porSku(sku) ?? catalogo.monturas[0];
    const debug = location.hash.includes('debug') || new URLSearchParams(location.search).has('debug');
    setTimeout(async () => {
      const { montarProbador } = await import('./tryon.js');
      limpiar = await montarProbador({ raiz: app, catalogo: catalogo.monturas, skuInicial: m.sku, glbUrl, debug, base: BASE });
    });
    return `<p><a href="#/montura/${m.sku}">← Volver a la montura</a></p>
    <h1>Probador virtual</h1>
    <div class="aviso"><strong>Privacidad:</strong> la imagen de tu cámara o tu foto se procesa solo en este dispositivo. No se sube, no se guarda y no pedimos micrófono. Es una simulación estética: no mide tu rostro ni reemplaza la toma de medidas en la óptica.</div>
    <div class="escenario" id="escenario">
      <video id="video" class="espejo" playsinline muted></video>
      <canvas id="foto" hidden></canvas>
      <canvas id="gl" class="espejo"></canvas>
      <div class="estado" id="estado">Para un mejor resultado, quítate gafas, audífonos o gorra y ponte de frente con buena luz.</div>
      ${debug ? '<div class="metricas" id="metricas"></div>' : ''}
    </div>
    <div class="pila" style="max-width:640px;margin:14px auto 0">
      <div class="fila">
        <button class="btn btn-primario" id="btnCam" type="button">Activar cámara</button>
        <label class="btn btn-secundario" for="archivo">Usar una foto</label>
        <input id="archivo" type="file" accept="image/*" hidden>
        <button class="btn btn-secundario" id="btnStop" type="button" hidden>Apagar cámara</button>
      </div>
      <div class="miniaturas" role="group" aria-label="Elegir montura">${catalogo.monturas.map((x) => `<button type="button" data-sku="${x.sku}" aria-pressed="${x.sku === m.sku}">${esc(x.nombre)}</button>`).join('')}</div>
      <details><summary>Ajustar cómo se ve</summary>
        <div class="ajustes" style="margin-top:8px">
          <label for="ajTam">Tamaño</label><input id="ajTam" type="range" min="0.8" max="1.25" step="0.01" value="1">
          <label for="ajAlt">Altura</label><input id="ajAlt" type="range" min="-0.012" max="0.012" step="0.001" value="0">
        </div>
      </details>
      <a class="btn btn-azul" id="btnCotizar" href="#/cotizar/${m.sku}">Cotizar esta montura</a>
    </div>`;
  },
  cotizar(sku) {
    const m = porSku(sku) ?? catalogo.monturas[0];
    setTimeout(() => montarCotizador(m));
    return `<p><a href="#/montura/${m.sku}">← Volver a la montura</a></p>
    <h1>Cotizador</h1>
    <div class="aviso alerta"><strong>Tarifas ficticias de prueba.</strong> El valor final depende de tu fórmula y lo confirma optometría.</div>
    <form id="cot" class="pila" style="max-width:720px">
      <fieldset><legend>1. Montura</legend>
        <select id="cotMontura" style="width:100%;min-height:44px;font-size:1rem">${catalogo.monturas.map((x) => `<option value="${x.sku}" ${x.sku === m.sku ? 'selected' : ''}>${esc(x.nombre)} · ${cop(x.precioMontura)}</option>`).join('')}</select>
      </fieldset>
      <fieldset><legend>2. ¿Tienes fórmula vigente?</legend>
        ${[['si', 'Sí, tengo fórmula vigente'], ['no', 'No, necesito valoración'], ['nose', 'No estoy seguro']].map(([v, t], i) => `<label class="opcion"><input type="radio" name="formula" value="${v}" ${i === 0 ? 'checked' : ''}>${t}</label>`).join('')}
      </fieldset>
      <fieldset><legend>3. Tipo de lente</legend>
        ${tarifas.tiposLente.map((t, i) => `<label class="opcion"><input type="radio" name="lente" value="${t.id}" ${i === 0 ? 'checked' : ''}><span>${esc(t.nombre)} · ${cop(t.precio)}<small>${esc(t.nota)}${t.requiereRevision ? ' Requiere revisión de optometría.' : ''}</small></span></label>`).join('')}
      </fieldset>
      <fieldset><legend>4. Tratamientos (opcional)</legend>
        ${tarifas.tratamientos.map((t) => `<label class="opcion"><input type="checkbox" name="trat" value="${t.id}">${esc(t.nombre)} · ${cop(t.precio)}</label>`).join('')}
      </fieldset>
    </form>
    <section style="max-width:720px" aria-live="polite">
      <h2>Tu estimado</h2>
      <div id="resultado"></div>
    </section>`;
  },
};

function tarjetaServicio(s) {
  return `<article class="card ${s.destacado ? 'destacado' : ''}">
    <h3>${esc(s.nombre)}</h3><p>${esc(s.resumen)}</p>
    <div class="acciones">
      <a class="btn btn-primario" data-wa="${esc(s.agenda)}" href="#">Agendar</a>
      <a class="btn btn-secundario" href="#/servicio/${s.id}">Ver más</a>
    </div></article>`;
}
function noEncontrado() { return '<h1>No encontramos esta página</h1><p><a href="#/">Volver al inicio</a></p>'; }

function montarCotizador(mInicial) {
  const form = document.getElementById('cot');
  const out = document.getElementById('resultado');
  if (!form) return;
  const pintar = () => {
    const fd = new FormData(form);
    const m = porSku(form.querySelector('#cotMontura').value) ?? mInicial;
    const r = calcularEstimado(tarifas, { montura: m, formula: fd.get('formula'), lenteId: fd.get('lente'), tratIds: fd.getAll('trat') });
    const lineasTrat = r.trats.map((t) => `<tr><td>${esc(t.nombre)}</td><td>${cop(t.precio)}</td></tr>`).join('');
    const msg = [
      'Hola, quiero revisar esta cotización de la tienda óptica (prueba):',
      `Montura: ${m.sku} ${m.nombre}`,
      `Lente: ${r.lente.nombre}`,
      r.trats.length ? `Tratamientos: ${r.trats.map((t) => t.nombre).join(', ')}` : 'Sin tratamientos',
      `Fórmula vigente: ${{ si: 'sí', no: 'no', nose: 'no sé' }[fd.get('formula')]}`,
    ].join('\n');
    out.innerHTML = `<table class="desglose">
      <tr><td>Montura ${esc(m.nombre)} <small>(${esc(m.sku)})</small></td><td>${cop(r.montura)}</td></tr>
      <tr><td>Lentes: ${esc(r.lente.nombre)}</td><td>${cop(r.lente.precio)}</td></tr>
      ${lineasTrat}
      <tr><td>Subtotal lentes</td><td class="${r.lentesPendientes ? 'pendiente' : ''}">${cop(r.subLentes)}${r.lentesPendientes ? ' *' : ''}</td></tr>
      <tr class="total"><td>Total estimado</td><td>${cop(r.total)}</td></tr>
    </table>
    ${r.lentesPendientes ? `<div class="aviso alerta" style="margin-top:10px">* Valor de lentes <strong>pendiente de revisión de optometría</strong>:<ul>${r.motivos.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
    <p style="color:var(--gris);font-size:.88rem">Estimado no vinculante con tarifas ficticias de prueba. No incluye examen visual.</p>
    <div class="fila">
      <a class="btn btn-primario" href="${waLink(msg)}" target="_blank" rel="noopener">Enviar a un asesor por WhatsApp</a>
      <a class="btn btn-secundario" data-wa="Hola, quiero agendar una valoración de optometría." href="#">Agendar valoración</a>
    </div>`;
  };
  form.addEventListener('change', pintar);
  pintar();
}

function router() {
  if (limpiar) { try { limpiar(); } catch {} limpiar = null; }
  const [, ruta = '', param] = location.hash.replace(/\?.*/, '').split('/');
  const vista = { '': 'inicio', servicios: 'servicios', servicio: 'servicio', tienda: 'tienda', montura: 'montura', probador: 'probador', cotizar: 'cotizar' }[ruta];
  app.innerHTML = vista ? vistas[vista](param && decodeURIComponent(param)) : noEncontrado();
  nav.classList.remove('abierto'); menuBtn.setAttribute('aria-expanded', 'false');
  nav.querySelectorAll('a[href^="#/"]').forEach((a) => {
    const activo = (a.getAttribute('href') === '#/' && ruta === '') || (ruta && a.getAttribute('href').startsWith('#/' + ruta.replace(/^(servicio|montura|probador|cotizar)$/, (x) => (x === 'servicio' ? 'servicios' : 'tienda'))));
    activo ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
}
window.addEventListener('hashchange', router);
router();
