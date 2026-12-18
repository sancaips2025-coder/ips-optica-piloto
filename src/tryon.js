// Probador virtual: MediaPipe Face Landmarker (Apache-2.0) + Three.js (MIT).
// Todo el procesamiento ocurre en el navegador. No hay fetch/XHR con imágenes ni landmarks.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

const DIST_CANTOS_M = 0.09;   // distancia media aproximada entre cantos externos (escala estética, no clínica)
const L_PUENTE = 168, L_OJO_IZQ = 33, L_OJO_DER = 263;
let landmarkerPromesa = null;

async function crearLandmarker(base) {
  const fileset = await FilesetResolver.forVisionTasks(`${base}mediapipe`);
  const opts = (delegate) => ({
    baseOptions: { modelAssetPath: `${base}models/face_landmarker.task`, delegate },
    runningMode: 'VIDEO', numFaces: 1, outputFacialTransformationMatrixes: true, outputFaceBlendshapes: false,
  });
  try { return { lm: await FaceLandmarker.createFromOptions(fileset, opts('GPU')), delegate: 'GPU' }; }
  catch { return { lm: await FaceLandmarker.createFromOptions(fileset, opts('CPU')), delegate: 'CPU' }; }
}

export async function montarProbador({ raiz, catalogo, skuInicial, glbUrl, debug, base }) {
  const $ = (s) => raiz.querySelector(s);
  const video = $('#video'), glCanvas = $('#gl'), fotoCanvas = $('#foto'), estado = $('#estado'), metricas = $('#metricas');
  const btnCam = $('#btnCam'), btnStop = $('#btnStop'), archivo = $('#archivo'), btnCotizar = $('#btnCotizar');
  const escenario = $('#escenario');
  const ajTam = $('#ajTam'), ajAlt = $('#ajAlt');
  const decir = (t) => { estado.textContent = t; estado.hidden = !t; };

  // --- Three.js ---
  const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, alpha: true, antialias: true, preserveDrawingBuffer: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 0.6));
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -10000, 10000);
  const ancla = new THREE.Group(); ancla.visible = false; scene.add(ancla);
  const ajuste = new THREE.Group(); ancla.add(ajuste);
  // Oclusor: elipsoide de cabeza invisible que esconde las patillas detrás del rostro.
  const oclusor = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.MeshBasicMaterial({ colorWrite: false }));
  oclusor.scale.set(0.075, 0.1, 0.095); oclusor.position.set(0, -0.015, -0.1); oclusor.renderOrder = -1;
  ancla.add(oclusor);

  let W = 640, H = 480, modo = null, stream = null, raf = 0, ultimoT = -1, landmarker = null, delegate = '';
  const loader = new GLTFLoader();
  const cache = new Map();
  let montura = null, skuActual = skuInicial;
  async function ponerMontura(sku) {
    skuActual = sku;
    raiz.querySelectorAll('.miniaturas button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sku === sku)));
    btnCotizar.href = `#/cotizar/${sku}`;
    if (!cache.has(sku)) cache.set(sku, loader.loadAsync(glbUrl(sku)).then((g) => g.scene));
    const obj = await cache.get(sku);
    if (skuActual !== sku) return;
    if (montura) ajuste.remove(montura);
    montura = obj; ajuste.add(montura);
    if (modo === 'foto') render();
  }
  raiz.querySelector('.miniaturas').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-sku]'); if (b) ponerMontura(b.dataset.sku);
  });
  await ponerMontura(skuInicial);

  // --- estado y suavizado ---
  const pos = new THREE.Vector3(), quat = new THREE.Quaternion(); let escala = 0, tieneCara = false, sinCaraDesde = 0;
  const m4 = new THREE.Matrix4(), qObj = new THREE.Quaternion(), pObj = new THREE.Vector3(), sTmp = new THREE.Vector3();
  let tInicio = 0, tPrimera = 0, frames = 0, tFps = performance.now(), fps = 0, msDet = 0;

  function tamano(w, h) {
    W = w; H = h;
    escenario.style.aspectRatio = `${w} / ${h}`;
    renderer.setSize(w, h, false);
    cam.left = -w / 2; cam.right = w / 2; cam.top = h / 2; cam.bottom = -h / 2; cam.updateProjectionMatrix();
  }

  function aplicar(res, suavizar) {
    const lms = res.faceLandmarks?.[0];
    if (!lms) {
      if (tieneCara && performance.now() - sinCaraDesde > 400) { ancla.visible = false; tieneCara = false; }
      if (!sinCaraDesde) sinCaraDesde = performance.now();
      decir(modo === 'camara' ? 'Buscando tu rostro… ponte de frente con buena luz.' : 'No encontramos un rostro en la foto.');
      return;
    }
    sinCaraDesde = 0;
    const p = lms[L_PUENTE], a = lms[L_OJO_IZQ], b = lms[L_OJO_DER];
    const dx = (b.x - a.x) * W, dy = (b.y - a.y) * H, dz = (b.z - a.z) * W;
    const escObj = Math.hypot(dx, dy, dz) / DIST_CANTOS_M; // píxeles por metro
    pObj.set((p.x - 0.5) * W, (0.5 - p.y) * H, 0);
    const mat = res.facialTransformationMatrixes?.[0];
    if (mat) { m4.fromArray(mat.data); m4.decompose(sTmp, qObj, new THREE.Vector3()); }
    const k = suavizar && tieneCara ? 0.45 : 1; // filtro exponencial simple
    pos.lerp(pObj, k); if (k === 1) pos.copy(pObj);
    escala = k === 1 ? escObj : escala + (escObj - escala) * k;
    if (mat) { if (k === 1) quat.copy(qObj); else quat.slerp(qObj, k); }
    ancla.position.copy(pos); ancla.quaternion.copy(quat); ancla.scale.setScalar(escala);
    ajuste.scale.setScalar(Number(ajTam.value)); ajuste.position.set(0, Number(ajAlt.value) - 0.003, 0.008);
    ancla.visible = true;
    if (!tieneCara && !tPrimera && tInicio) tPrimera = performance.now() - tInicio;
    tieneCara = true;
    decir('');
  }
  const render = () => renderer.render(scene, cam);

  function bucle() {
    raf = requestAnimationFrame(bucle);
    if (video.readyState < 2 || video.currentTime === ultimoT) return;
    ultimoT = video.currentTime;
    const t0 = performance.now();
    const res = landmarker.detectForVideo(video, t0);
    msDet = msDet * 0.9 + (performance.now() - t0) * 0.1;
    aplicar(res, true);
    render();
    frames++;
    if (t0 - tFps > 1000) { fps = frames * 1000 / (t0 - tFps); frames = 0; tFps = t0; }
    if (metricas) metricas.textContent = `fps ${fps.toFixed(0)} · detección ${msDet.toFixed(1)} ms · ${delegate}\n1ª montura ${tPrimera ? (tPrimera / 1000).toFixed(2) + ' s' : '—'} · ${W}×${H}`;
  }

  async function asegurarLandmarker() {
    if (!landmarker) decir('Cargando el probador… la primera vez puede tardar unos segundos.');
    landmarkerPromesa ??= crearLandmarker(base);
    ({ lm: landmarker, delegate } = await landmarkerPromesa);
  }

  async function activarCamara() {
    detener();
    tInicio = performance.now(); tPrimera = 0;
    if (!navigator.mediaDevices?.getUserMedia) { decir('Este navegador no permite usar la cámara. Usa una foto.'); return; }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
    } catch (e) {
      decir(e.name === 'NotAllowedError' ? 'Permiso de cámara denegado. Puedes usar una foto en su lugar.' : 'No pudimos abrir la cámara. Usa una foto.');
      return;
    }
    video.srcObject = stream; video.hidden = false; fotoCanvas.hidden = true;
    glCanvas.classList.add('espejo');
    await video.play();
    tamano(video.videoWidth, video.videoHeight);
    await asegurarLandmarker();
    await landmarker.setOptions({ runningMode: 'VIDEO' });
    modo = 'camara'; btnStop.hidden = false; btnCam.hidden = true;
    decir('Buscando tu rostro…');
    bucle();
  }

  async function usarFoto(file) {
    detener();
    if (!file) return;
    const bmp = await createImageBitmap(file); // la foto nunca sale del dispositivo
    const max = 960, r = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * r), h = Math.round(bmp.height * r);
    fotoCanvas.width = w; fotoCanvas.height = h;
    fotoCanvas.getContext('2d').drawImage(bmp, 0, 0, w, h); bmp.close();
    video.hidden = true; fotoCanvas.hidden = false; glCanvas.classList.remove('espejo');
    tamano(w, h);
    await asegurarLandmarker();
    await landmarker.setOptions({ runningMode: 'IMAGE' });
    modo = 'foto'; tieneCara = false;
    aplicar(landmarker.detect(fotoCanvas), false);
    render();
    archivo.value = '';
  }

  function detener() {
    cancelAnimationFrame(raf); raf = 0;
    if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
    video.srcObject = null; ancla.visible = false; tieneCara = false; modo = null;
    btnStop.hidden = true; btnCam.hidden = false;
    render();
  }

  // Precarga del motor facial al abrir el probador (no usa la cámara): reduce la espera tras el permiso.
  landmarkerPromesa ??= crearLandmarker(base);
  landmarkerPromesa.catch(() => { landmarkerPromesa = null; });
  btnCam.addEventListener('click', activarCamara);
  btnStop.addEventListener('click', () => { detener(); decir('Cámara apagada.'); });
  archivo.addEventListener('change', () => usarFoto(archivo.files[0]));
  const reAjustar = () => { if (modo === 'foto' && tieneCara) { ajuste.scale.setScalar(Number(ajTam.value)); ajuste.position.set(0, Number(ajAlt.value) - 0.003, 0.008); render(); } };
  ajTam.addEventListener('input', reAjustar); ajAlt.addEventListener('input', reAjustar);
  const alOcultar = () => { if (document.hidden && modo === 'camara') { detener(); decir('Cámara apagada al salir de la página.'); } };
  document.addEventListener('visibilitychange', alOcultar);

  return () => { // limpieza al cambiar de vista
    detener();
    document.removeEventListener('visibilitychange', alOcultar);
    renderer.dispose(); pmrem.dispose();
  };
}
