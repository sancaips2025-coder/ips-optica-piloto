# Procedimiento: digitalizar una montura física (piloto, 1 SKU)

Objetivo: un GLB propio < 1,5 MB, a escala real, que sirva para el 360° y el probador.

## 1. Lo que necesito de la IPS por montura
- Foto de la etiqueta/patilla con la medida impresa (ej. `52□18-140`), marca, referencia y color.
- Precio de venta aprobado y si hay unidades en sede.
- 6 fotos de producto sobre fondo blanco: frente, 3/4 izquierda, perfil izquierdo, 3/4 derecha, superior, patillas abiertas.

## 2. Ficha dimensional (con regla o calibrador, en mm)
| Medida | Cómo |
|---|---|
| Calibre (ancho de lente) | Interior del aro, horizontal |
| Alto de lente | Interior del aro, vertical |
| Puente | Distancia mínima entre aros |
| Ancho total del frente | De bisagra a bisagra por fuera |
| Largo de patilla | De bisagra a la punta |
| Grosor del aro | En el punto más ancho |

## 3. Captura (celular, sin comprar nada)
- Para modelar: fotos de frente y perfil perfectamente ortogonales (celular sobre una superficie, a ~50 cm, zoom 2× para reducir distorsión), con regla visible en el mismo plano.
- Fotogrametría/escaneo de celular **no es fiable** con monturas finas, brillantes o transparentes; se puede intentar, pero el camino base es modelado.

## 4. Modelado en Blender (gratuito)
1. Cargar foto frontal como imagen de referencia, escalar con la regla a milímetros reales.
2. Trazar el contorno del aro con curva, darle grosor (bevel) y extruir → aro izquierdo; espejo para el derecho.
3. Puente y patillas con curvas siguiendo foto de perfil.
4. Materiales PBR simples: acetato (roughness 0,4), metal (metalness 0,9), lente transparente separado.
5. Convención obligatoria: 1 unidad = 1 metro, origen en el centro del puente, frente mirando +Z (en glTF), patillas hacia −Z. Nombres: `aro_izq`, `aro_der`, `puente`, `patilla_izq`, `patilla_der`, `lente_izq`, `lente_der`.
6. Exportar glTF binario (.glb), +Y arriba, con compresión Draco desactivada en el piloto.

## 5. Control de calidad
- Ancho total del GLB = ancho medido ± 1 mm.
- Peso < 1,5 MB; < 30.000 triángulos.
- Se ve correcto en el visor 360° y en el probador (patillas ocultas detrás de la cabeza).
- Revisión visual de optometría/ventas comparando con la montura real.

## 6. Costo y tiempo
Estimado de modelado manual: 2–4 h por montura para alguien que conoce Blender (estimación, no medida). Medir el tiempo real en la primera montura (puerta G2) antes de escalar a todo el inventario.
