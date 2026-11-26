# 02 — Especificación de requisitos

Convenciones: **RF** = requisito funcional, **RNF** = requisito no funcional, **RN** = regla de negocio, **HU** = historia de usuario. Prioridad MoSCoW: **M** (Must), **S** (Should), **C** (Could), **W** (Won't, esta fase).

---

## 1. Mapa de módulos

```
M1. Autenticación y usuarios
M2. Catálogos maestros (categorías, marcas, estados, unidades)
M3. Ambientes
M4. Inventario de bienes
M5. Movimientos y trazabilidad
M6. Códigos QR y etiquetado
M7. Catálogo y ficha pública
M8. Búsqueda, reportes y exportaciones
M9. Importación de datos
M10. Configuración, auditoría y respaldos
```

---

## 2. Requisitos funcionales

### M1 — Autenticación y usuarios

| ID | Requisito | Prioridad |
|---|---|---|
| RF-01 | El sistema debe permitir iniciar sesión con correo institucional y contraseña. | M |
| RF-02 | El sistema debe manejar roles: Administrador, Responsable, Técnico, Consulta interna. | M |
| RF-03 | El sistema debe permitir crear, editar, desactivar y restablecer contraseñas de usuarios (solo Administrador). | M |
| RF-04 | El sistema debe cerrar sesión por inactividad (15–30 min configurable). | S |
| RF-05 | El sistema debe permitir recuperación de contraseña por correo. | C |
| RF-06 | El sistema debe registrar el último acceso y el usuario que realizó cada acción. | M |
| RF-07 | El sistema debe impedir el acceso al panel administrativo a usuarios sin rol habilitado. | M |

### M2 — Catálogos maestros

| ID | Requisito | Prioridad |
|---|---|---|
| RF-08 | El sistema debe permitir administrar categorías y subcategorías de bienes (ej. Equipo de medición → Balanza). | M |
| RF-09 | El sistema debe permitir administrar marcas y modelos. | S |
| RF-10 | El sistema debe permitir administrar estados de conservación (bueno, regular, malo, fuera de servicio). | M |
| RF-11 | El sistema debe permitir administrar unidades de medida (unidad, caja, litro, kg, juego). | M |
| RF-12 | El sistema debe permitir administrar tipos de movimiento (alta, traslado, préstamo, devolución, mantenimiento, baja). | M |
| RF-13 | El sistema debe impedir eliminar catálogos en uso (integridad referencial). | M |

### M3 — Ambientes

| ID | Requisito | Prioridad |
|---|---|---|
| RF-14 | El sistema debe permitir crear, editar y desactivar ambientes con: código, nombre, tipo, piso/ubicación, capacidad, responsable y descripción. | M |
| RF-15 | El sistema debe mostrar la lista de ambientes con el conteo de bienes asociados. | M |
| RF-16 | El sistema debe mostrar el detalle de un ambiente con todos sus bienes y su estado. | M |
| RF-17 | El sistema debe permitir asignar y reasignar bienes a un ambiente. | M |
| RF-18 | El sistema debe permitir adjuntar una foto del ambiente. | S |
| RF-19 | El sistema debe permitir marcar un ambiente como "visible al público" u "oculto". | M |
| RF-20 | El sistema debe mostrar un plano o mapa de ambientes (imagen con puntos). | C |

### M4 — Inventario de bienes

| ID | Requisito | Prioridad |
|---|---|---|
| RF-21 | El sistema debe registrar un bien con: código interno, nombre, descripción, categoría, marca, modelo, número de serie, ambiente, estado, situación, fecha de adquisición, valor referencial (campo interno), proveedor, observaciones. | M |
| RF-22 | El sistema debe generar automáticamente un código interno único e inmutable (formato configurable, ej. `LS-2026-000123`). | M |
| RF-23 | El sistema debe distinguir entre bien serializado (un registro por unidad) y consumible (cantidad/stock). | M |
| RF-24 | El sistema debe permitir adjuntar múltiples fotos y documentos (ficha técnica, manual, certificado de calibración) por bien. | M |
| RF-25 | El sistema debe permitir definir, por bien, qué campos son públicos y cuáles internos. | M |
| RF-26 | El sistema debe permitir cambiar el estado/situación de un bien dejando registro del cambio. | M |
| RF-27 | El sistema debe permitir dar de baja un bien (baja lógica) con motivo y fecha, sin borrar su historial. | M |
| RF-28 | El sistema debe validar que el número de serie no se duplique dentro de la misma categoría (si aplica). | S |
| RF-29 | El sistema debe permitir registrar bienes sin número de serie (materiales y accesorios). | M |
| RF-30 | El sistema debe mostrar alertas de bienes incompletos (sin foto, sin ubicación, sin responsable). | S |
| RF-31 | El sistema debe permitir duplicar un bien como plantilla para registro rápido. | C |

### M5 — Movimientos y trazabilidad

| ID | Requisito | Prioridad |
|---|---|---|
| RF-32 | El sistema debe registrar todo movimiento (alta, traslado, cambio de estado, baja) con fecha, usuario, origen, destino y observación. | M |
| RF-33 | El sistema debe mostrar la línea de tiempo (historial) de cada bien. | M |
| RF-34 | El sistema debe registrar préstamos con solicitante, fecha de salida, fecha comprometida de devolución y estado. | C (fase 2) |
| RF-35 | El sistema debe registrar mantenimientos con tipo, fecha, proveedor, costo y resultado. | C (fase 2) |
| RF-36 | El sistema debe generar una constancia/acta PDF de baja o de entrega. | S |
| RF-37 | El sistema debe impedir mover un bien dado de baja. | M |

### M6 — Códigos QR y etiquetado

| ID | Requisito | Prioridad |
|---|---|---|
| RF-38 | El sistema debe generar un token público único, aleatorio y no secuencial por bien. | M |
| RF-39 | El sistema debe generar la imagen QR (PNG/SVG) de un bien individual. | M |
| RF-40 | El sistema debe permitir seleccionar varios bienes y generar un PDF con etiquetas imprimibles (tamaño configurable). | M |
| RF-41 | La etiqueta debe incluir: QR, código interno, nombre corto y, opcionalmente, logo de la UNAS. | M |
| RF-42 | El QR debe codificar una URL HTTPS estable (no datos crudos) para que cualquier cámara lo abra. | M |
| RF-43 | El sistema debe permitir reimprimir una etiqueta sin cambiar el token. | M |
| RF-44 | El sistema debe incluir un lector de QR dentro de la app (cámara del celular) que abra la ficha o el registro interno según el rol. | S |
| RF-45 | El sistema debe invalidar el token si el bien se elimina definitivamente (caso excepcional) y mostrar "no encontrado" en la ficha pública. | M |

### M7 — Catálogo y ficha pública

| ID | Requisito | Prioridad |
|---|---|---|
| RF-46 | El sistema debe ofrecer un catálogo público sin login, con buscador y filtros por categoría, ambiente y disponibilidad referencial. | M |
| RF-47 | El sistema debe mostrar una ficha pública por bien con: nombre, categoría, marca/modelo, descripción, ambiente, estado, foto y datos de contacto/uso autorizados. | M |
| RF-48 | La ficha pública no debe mostrar datos internos (valor, proveedor, número de serie completo, observaciones internas, datos personales). | M |
| RF-49 | El sistema debe permitir ocultar del catálogo público un bien o un ambiente completo. | M |
| RF-50 | El sistema debe mostrar un mensaje claro cuando el QR no existe o el bien está dado de baja. | M |
| RF-51 | El catálogo debe ser indexable por buscadores (SEO básico) y compartible por enlace. | S |
| RF-52 | El sistema debe permitir registrar solicitudes de información o contacto desde la ficha pública. | C |

### M8 — Búsqueda, reportes y exportaciones

| ID | Requisito | Prioridad |
|---|---|---|
| RF-53 | El sistema debe buscar por nombre, código, serie, marca, categoría, ambiente y responsable. | M |
| RF-54 | La búsqueda debe tolerar errores de tipeo y mayúsculas/acentos. | S |
| RF-55 | El sistema debe filtrar y ordenar resultados y conservar los filtros en la URL. | M |
| RF-56 | El sistema debe exportar el inventario filtrado a CSV y PDF. | M |
| RF-57 | El sistema debe generar reportes: inventario por ambiente, por categoría, por estado, bienes dados de baja y bienes sin QR. | S |
| RF-58 | El sistema debe mostrar un panel resumen (total de bienes, por estado, por ambiente, altas del mes). | S |

### M9 — Importación de datos

| ID | Requisito | Prioridad |
|---|---|---|
| RF-59 | El sistema debe importar bienes desde Excel/CSV con plantilla descargable. | M |
| RF-60 | La importación debe validar filas, reportar errores por fila y permitir corregirlos antes de confirmar. | M |
| RF-61 | La importación no debe duplicar bienes ya existentes (validación por código o serie). | M |
| RF-62 | El sistema debe permitir una "vista previa" de la importación antes de confirmar. | S |

### M10 — Configuración, auditoría y respaldos

| ID | Requisito | Prioridad |
|---|---|---|
| RF-63 | El sistema debe permitir configurar nombre del laboratorio, logo, datos de contacto, URL base y formato de código. | M |
| RF-64 | El sistema debe registrar en auditoría: usuario, acción, entidad, valores anteriores y nuevos, IP y fecha. | M |
| RF-65 | El sistema debe permitir consultar y filtrar la auditoría (solo Administrador). | S |
| RF-66 | El sistema debe ejecutar respaldos automáticos diarios de la base de datos y conservar 30 días. | M |
| RF-67 | El sistema debe permitir exportar un respaldo completo del inventario (JSON/CSV + imágenes referenciadas). | S |
| RF-68 | El sistema debe mostrar el estado de salud del servicio (healthcheck) para monitoreo. | S |

---

## 3. Reglas de negocio

| ID | Regla |
|---|---|
| RN-01 | Un bien pertenece a un solo ambiente a la vez. |
| RN-02 | El código interno es único, inmutable y nunca se reutiliza. |
| RN-03 | El token público es único, aleatorio (≥ 128 bits de entropía) y estable durante toda la vida del bien. |
| RN-04 | Un bien dado de baja no puede reasignarse ni prestarse; su historial se conserva. |
| RN-05 | Los consumibles se controlan por cantidad; los equipos serializados, por unidad. |
| RN-06 | Ningún dato marcado como interno puede aparecer en la API pública. |
| RN-07 | Solo el rol Responsable o Administrador puede publicar/ocultar un bien en el catálogo público. |
| RN-08 | Toda modificación de un bien genera un registro de auditoría. |
| RN-09 | No se puede eliminar un ambiente con bienes activos asociados. |
| RN-10 | La fecha y hora se almacenan en UTC y se muestran en `America/Lima`. |
| RN-11 | El número de serie, si existe, no puede repetirse en la misma categoría. |
| RN-12 | La baja de un bien requiere motivo obligatorio y confirmación explícita. |
| RN-13 | Los reportes y exportaciones respetan los filtros aplicados y los permisos del usuario. |
| RN-14 | Los datos personales (teléfono, correo personal) solo se publican con consentimiento registrado. |

---

## 4. Requisitos no funcionales

### 4.1 Rendimiento y capacidad

| ID | Requisito | Métrica |
|---|---|---|
| RNF-01 | Carga inicial de la ficha pública | LCP < 2.0 s en 4G |
| RNF-02 | Respuesta de búsqueda en inventario de hasta 10 000 bienes | < 800 ms p95 |
| RNF-03 | Generación de PDF de 200 etiquetas QR | < 60 s |
| RNF-04 | Soporte de usuarios concurrentes en el piloto | ≥ 50 simultáneos |
| RNF-05 | Imágenes optimizadas y servidas en formatos modernos | WebP/AVIF, < 300 KB por imagen de ficha |

### 4.2 Seguridad

| ID | Requisito |
|---|---|
| RNF-06 | Todo el tráfico por HTTPS/TLS 1.2+. |
| RNF-07 | Contraseñas con hash Argon2id (o bcrypt costo ≥ 12). Nunca en texto plano. |
| RNF-08 | Autorización verificada en el servidor en cada endpoint (no solo en la UI). |
| RNF-09 | Protección contra inyección SQL, XSS, CSRF y fuerza bruta (rate limiting). |
| RNF-10 | Validación y sanitización de entradas en cliente y servidor. |
| RNF-11 | Sesiones con expiración y revocación; cookies `HttpOnly`, `Secure`, `SameSite=Lax`. |
| RNF-12 | Secretos en variables de entorno, nunca en el repositorio. |
| RNF-13 | Principio de mínimo privilegio en roles y en la base de datos. |
| RNF-14 | Registro de auditoría inmutable para acciones críticas. |
| RNF-15 | Dependencias auditadas (`npm audit`) y actualizadas mensualmente. |

### 4.3 Disponibilidad, respaldo y continuidad

| ID | Requisito |
|---|---|
| RNF-16 | Disponibilidad objetivo 99 % en horario laboral (lun–sáb, 07:00–19:00). |
| RNF-17 | Respaldo diario automatizado; RPO ≤ 24 h, RTO ≤ 4 h. |
| RNF-18 | Prueba de restauración documentada al menos una vez antes de la entrega. |
| RNF-19 | Healthcheck y alertas básicas (correo/Telegram) ante caída. |

### 4.4 Usabilidad y accesibilidad

| ID | Requisito |
|---|---|
| RNF-20 | Diseño responsive: 360 px (móvil) a 1440 px+ (escritorio). |
| RNF-21 | Registro de un bien en ≤ 3 pasos y ≤ 2 minutos. |
| RNF-22 | Accesibilidad WCAG 2.1 nivel AA: contraste, foco visible, etiquetas en formularios, navegación por teclado. |
| RNF-23 | Interfaz 100 % en español (Perú), mensajes de error claros y accionables. |
| RNF-24 | Funcionamiento aceptable en conexiones lentas (imágenes diferidas, PWA con caché de catálogo). |
| RNF-25 | No depender de JavaScript para la ficha pública (renderizado en servidor). |

### 4.5 Mantenibilidad y calidad

| ID | Requisito |
|---|---|
| RNF-26 | Código en TypeScript con tipado estricto y linting obligatorio en CI. |
| RNF-27 | Cobertura de pruebas ≥ 60 % en lógica de negocio crítica (permisos, inventario, QR). |
| RNF-28 | Pruebas E2E de los flujos: login, alta de bien, generación de QR, ficha pública. |
| RNF-29 | Documentación técnica viva: README, modelo de datos, API y manuales. |
| RNF-30 | Arquitectura modular que permita agregar préstamos/mantenimientos sin reescribir. |
| RNF-31 | Un integrante nuevo debe poder levantar el proyecto en < 1 día siguiendo el README. |

### 4.6 Compatibilidad e idioma

| ID | Requisito |
|---|---|
| RNF-32 | Navegadores: Chrome/Edge/Firefox/Safari últimas 2 versiones; Android 9+; iOS 15+. |
| RNF-33 | Zona horaria `America/Lima`, moneda PEN, formato de fecha `dd/mm/aaaa`. |
| RNF-34 | Dominio institucional (preferentemente `.edu.pe`) con certificado válido. |

---

## 5. Historias de usuario principales (con criterios de aceptación)

### HU-01 — Registrar un bien (Técnico) — M
> Como técnico del laboratorio quiero registrar un equipo con sus datos, fotos y ubicación para tenerlo controlado en el inventario.

**Criterios de aceptación**
- Dado que ingreso al formulario, cuando completo los campos obligatorios (nombre, categoría, ambiente, estado) y guardo, entonces el sistema crea el bien con un código interno único y muestra la confirmación.
- Dado que dejo vacío un campo obligatorio, cuando guardo, entonces veo el error junto al campo y no se crea el registro.
- Dado que adjunto una foto mayor a 5 MB, cuando la subo, entonces el sistema la comprime o rechaza con un mensaje claro.
- Dado que registro un bien, cuando consulto el historial, entonces aparece el movimiento "alta" con mi usuario y la fecha.

### HU-02 — Imprimir etiquetas QR por lote (Técnico) — M
> Como técnico quiero seleccionar varios equipos y descargar un PDF de etiquetas para pegarlas en los bienes.

**Criterios de aceptación**
- Dado que selecciono N bienes, cuando genero el PDF, entonces obtengo N etiquetas con QR, código y nombre.
- Dado que un bien ya tenía QR, cuando reimprimo, entonces el token y la URL no cambian.
- Dado que escaneo una etiqueta con la cámara del celular, entonces se abre la ficha pública del bien.

### HU-03 — Consultar ficha pública por QR (Público) — M
> Como estudiante quiero escanear el QR de un equipo y ver su información autorizada sin crear una cuenta.

**Criterios de aceptación**
- Dado un QR válido, cuando lo escaneo, entonces veo la ficha con nombre, categoría, marca/modelo, ambiente, estado y foto.
- Dado un bien marcado como interno, cuando abro su ficha, entonces no veo valor, proveedor, serie completa ni observaciones internas.
- Dado un token inexistente, cuando abro la URL, entonces veo una página 404 amigable con enlace al catálogo.

### HU-04 — Buscar en el catálogo público (Público) — M
> Como investigador quiero filtrar los equipos por categoría y ambiente para saber qué recursos puede ofrecer el laboratorio.

**Criterios de aceptación**
- Dado que escribo "balanza" en el buscador, cuando presiono buscar, entonces veo resultados que coinciden en nombre, marca o categoría, ignorando acentos y mayúsculas.
- Dado que aplico filtros, cuando comparto la URL, entonces el otro usuario ve los mismos resultados.

### HU-05 — Gestionar ambientes (Responsable) — M
> Como responsable quiero crear ambientes y ver qué bienes contiene cada uno.

**Criterios de aceptación**
- Dado que creo un ambiente con código y nombre, cuando guardo, entonces aparece en el listado con 0 bienes.
- Dado un ambiente con bienes, cuando intento eliminarlo, entonces el sistema lo impide y sugiere reasignarlos.
- Dado un ambiente, cuando abro su detalle, entonces veo el listado de bienes con su estado.

### HU-06 — Dar de baja un bien (Responsable) — M
> Como responsable quiero dar de baja un equipo obsoleto dejando constancia del motivo.

**Criterios de aceptación**
- Dado un bien activo, cuando registro la baja con motivo, entonces cambia a "dado de baja", desaparece del catálogo público y se registra en auditoría.
- Dado un bien dado de baja, cuando intento trasladarlo, entonces el sistema lo impide.

### HU-07 — Importar inventario inicial (Administrador) — M
> Como administrador quiero subir un Excel con el inventario existente para no registrar cientos de bienes a mano.

**Criterios de aceptación**
- Dado un archivo con la plantilla correcta, cuando lo subo, entonces veo una vista previa con filas válidas y errores.
- Dado un archivo con filas inválidas, cuando confirmo solo las válidas, entonces se importan esas y se descarga un reporte de errores.
- Dado un código ya existente, cuando importo, entonces el sistema no duplica y lo informa.

### HU-08 — Panel de resumen (Responsable) — S
> Como responsable quiero ver de un vistazo cuántos bienes hay, en qué estado y en qué ambientes.

**Criterios de aceptación**
- Dado que ingreso al panel, entonces veo tarjetas con total de bienes, operativos, en mantenimiento, dados de baja y sin ubicación.
- Dado que hago clic en una tarjeta, entonces voy al listado filtrado correspondiente.

---

## 6. Matriz de trazabilidad (resumen)

| Objetivo | Requisitos asociados |
|---|---|
| OE1 Inventario digital | RF-08…RF-31, RF-53…RF-62, RNF-26…RNF-31 |
| OE2 Ambientes | RF-14…RF-20 |
| OE3 QR | RF-38…RF-45, RNF-03 |
| OE4 Catálogo público | RF-46…RF-52, RNF-01, RNF-21…RNF-25 |
| OE5 Trazabilidad | RF-32…RF-37, RF-64…RF-65, RNF-14 |
| OE6 Sostenibilidad | RF-63…RF-68, RNF-16…RNF-19, RNF-26…RNF-31 |

---

## 7. Priorización del MVP (qué se construye primero)

**Sprint 1–2 (base):** autenticación, roles, catálogos, ambientes, modelo de bienes.
**Sprint 3–4 (núcleo):** CRUD de bienes, fotos, búsqueda, movimientos.
**Sprint 5 (diferenciador):** QR, etiquetas PDF, ficha pública.
**Sprint 6 (cierre):** catálogo público, reportes, importación, auditoría, despliegue y capacitación.

> **Regla de oro:** si el tiempo aprieta, se recorta fase 2 (préstamos, mantenimiento, mapa), **nunca** el inventario, el QR ni la ficha pública.
