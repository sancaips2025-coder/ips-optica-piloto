// Geometría procedural ORIGINAL de monturas de prueba (no son monturas reales de la IPS).
// Convención de activos (la misma que deben seguir los GLB reales hechos en Blender):
//   unidades en metros · origen en el centro del puente · +X derecha del usuario
//   +Y arriba · +Z hacia la cámara (frente de la montura) · patillas hacia -Z.
import * as THREE from 'three';

function lensShape(kind, w, h) {
  const s = new THREE.Shape();
  const hw = w / 2, hh = h / 2;
  if (kind === 'redonda') {
    s.absellipse(0, 0, hw, hh, 0, Math.PI * 2, false, 0);
    return s;
  }
  if (kind === 'aviador') {
    s.moveTo(-hw, hh * 0.7);
    s.bezierCurveTo(-hw * 0.4, hh * 1.05, hw * 0.6, hh * 1.05, hw, hh * 0.75);
    s.bezierCurveTo(hw * 1.05, -hh * 0.2, hw * 0.4, -hh * 1.1, -hw * 0.05, -hh);
    s.bezierCurveTo(-hw * 0.7, -hh * 0.9, -hw * 1.05, -hh * 0.1, -hw, hh * 0.7);
    return s;
  }
  if (kind === 'gato') {
    s.moveTo(-hw, hh * 0.35);
    s.bezierCurveTo(-hw * 0.5, hh * 0.9, hw * 0.4, hh * 1.0, hw * 1.08, hh * 1.1);
    s.bezierCurveTo(hw * 1.0, -hh * 0.4, hw * 0.5, -hh, 0, -hh);
    s.bezierCurveTo(-hw * 0.7, -hh, -hw * 1.0, -hh * 0.4, -hw, hh * 0.35);
    return s;
  }
  // rectangular / cuadrada: rectángulo redondeado
  const r = kind === 'cuadrada' ? Math.min(hw, hh) * 0.35 : Math.min(hw, hh) * 0.5;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r); s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r); s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

/**
 * @param {object} p  {forma, lenteAncho_mm, lenteAlto_mm, puente_mm, patilla_mm, color, metal}
 */
export function buildFrame(p) {
  const mm = 0.001;
  const w = p.lenteAncho_mm * mm, h = p.lenteAlto_mm * mm, bridge = p.puente_mm * mm;
  const rim = (p.metal ? 0.9 : 1.6) * mm; // radio del aro
  const group = new THREE.Group();
  group.name = 'montura';

  const frameMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(p.color), metalness: p.metal ? 0.85 : 0.1,
    roughness: p.metal ? 0.3 : 0.45, name: 'aro',
  });
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0xdfe8f2, transparent: true, opacity: 0.18, roughness: 0.05,
    metalness: 0, name: 'lente', depthWrite: false,
  });

  const lensY = -0.004; // centros ópticos un poco por debajo del puente
  const cx = bridge / 2 + w / 2;
  for (const side of [-1, 1]) {
    const shape = lensShape(p.forma, w, h);
    const pts2 = shape.getSpacedPoints(96);
    const pts3 = pts2.map((v) => new THREE.Vector3(side * v.x + side * cx, v.y + lensY, 0));
    // espejo: la forma se define para el lente derecho; el izquierdo se refleja en X
    const curve = new THREE.CatmullRomCurve3(pts3, true);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, rim, 10, true), frameMat);
    tube.name = side < 0 ? 'aro_izq' : 'aro_der';
    group.add(tube);

    const lg = new THREE.ShapeGeometry(shape, 24);
    if (side < 0) { lg.scale(-1, 1, 1); }
    lg.translate(side * cx, lensY, -0.0005);
    const lens = new THREE.Mesh(lg, lensMat);
    lens.name = side < 0 ? 'lente_izq' : 'lente_der';
    lens.renderOrder = 2;
    group.add(lens);
  }

  // puente
  const bridgeCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-bridge / 2 - rim, lensY + h * 0.28, 0),
    new THREE.Vector3(0, lensY + h * 0.42, 0.002),
    new THREE.Vector3(bridge / 2 + rim, lensY + h * 0.28, 0));
  const br = new THREE.Mesh(new THREE.TubeGeometry(bridgeCurve, 24, rim * 0.9, 8, false), frameMat);
  br.name = 'puente';
  group.add(br);

  // bisagras y patillas
  const totalHalf = bridge / 2 + w;
  const temple = (p.patilla_mm ?? 140) * mm;
  for (const side of [-1, 1]) {
    const hingeX = side * (totalHalf + rim * 0.5);
    const hingeY = lensY + h * 0.3;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(hingeX, hingeY, 0),
      new THREE.Vector3(hingeX + side * 0.004, hingeY, -0.01),
      new THREE.Vector3(hingeX + side * 0.006, hingeY - 0.001, -temple * 0.75),
      new THREE.Vector3(hingeX + side * 0.003, hingeY - 0.02, -temple * 0.95),
    ]);
    const t = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, rim * 0.8, 8, false), frameMat);
    t.name = side < 0 ? 'patilla_izq' : 'patilla_der';
    group.add(t);
  }
  group.userData = { ...p, anchoTotal_m: 2 * totalHalf, convencion: 'metros; origen=puente; +Z frente' };
  return group;
}
