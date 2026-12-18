# G0 · Diagnóstico (18 dic 2026)

## Infraestructura verificada
| Elemento | Estado verificado | Fuente |
|---|---|---|
| Sitio | Wix "Grupo Ips San Carlos", ipssancarlos.com, plan Premium, editor clásico, Velo habilitado, idioma es, moneda COP | Conector Wix (GetSiteContext) |
| Apps Wix | Stores (catálogo V3), Bookings, Payments, Invoices V1, Members, Pricing Plans, Blog, SEO | Conector Wix |
| Repositorios GitHub | Ninguno accesible desde esta sesión | list_repos vacío |
| Carpeta «Claude IPS» (C:\Claude IPS) | No leída en este ciclo: no tenía acceso de carpeta en esta sesión | — |
| Documentos leídos | 00_README, 03_MEGAPROMPT, 01_INVESTIGACION_VYSE | /mnt/project-files |
| Documentos NO leídos | 02, 04 (subagentes), 05–11 | Están solo en la carpeta local |

## Web actual (portada pública, revisada hoy)
- Menú: solo "Contáctenos", que apunta a la misma portada. No hay menú "Servicios".
- Servicios listados: toma de muestras/laboratorio, odontología, psicología, medicina general, optometría, ginecología, cosmetología. Medicasa no aparece en la portada actual (sí en el sitio antiguo, según el hilo).
- Botones "Agendate" (×7) usan `api.whatsapp.com/send` sin texto; los del equipo usan `web.whatsapp.com`, que falla en celular.
- **El horario visible en la portada sigue diciendo 8:00 am** aunque la configuración del negocio ya se cambió a 7:30 am; es texto fijo del editor.
- Tienda: 8 lentes de contacto de color a $55.000 (no hay monturas).
- Metadatos: "Servicos" en el título de Twitter.

## Qué se reutiliza
- Dominio, plan Premium, Wix Stores V3 (catálogo, inventario, pagos) y Bookings: candidatos para la administración de precios/inventario y agenda.
- Velo habilitado: permite incrustar el probador como componente propio (iframe/elemento personalizado) en una fase posterior.
- Número de WhatsApp, dirección, identidad fucsia/azul y lema.

## Qué hay que construir
Probador AR, visor 360°, pipeline de activos GLB, cotizador con reglas, catálogo de monturas con medidas, menú y páginas de servicios.
