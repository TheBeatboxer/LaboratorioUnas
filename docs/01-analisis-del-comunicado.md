# 01 — Análisis del comunicado y definición del proyecto

**Fuente:** comunicado "Convocatoria de practicantes para el desarrollo de un sistema web de inventario y gestión de laboratorios", emitido por el Laboratorio de Suelos de la Universidad Nacional Agraria de la Selva (UNAS).
**Contacto indicado:** 954957179.
**Fecha de análisis:** noviembre 2026.

---

## 1. Qué están pidiendo realmente

El comunicado no describe un "trabajo pequeño": describe un **producto de software institucional completo** con cinco grandes frentes:

| Lo que dice el comunicado | Traducción técnica |
|---|---|
| "Gestión de inventarios: registro, organización y actualización de equipos, materiales, accesorios y demás bienes" | Un **CRUD** con modelo de datos jerárquico (ambiente → ubicación → bien → ejemplar/unidad), historial de cambios, control de cantidades para consumibles y control de unidades para equipos serializados. Es el núcleo del sistema. |
| "Visualización de ambientes: representación y consulta de ambientes ... con los equipos y recursos disponibles" | Un módulo de **ambientes/zonas** con vista de detalle, conteos, mapa o plano opcional y asignación de bienes a un ambiente. No es solo un campo de texto: es una entidad propia. |
| "Implementación de códigos QR individuales ... al escanearlos consultar su información" | **Identificadores públicos estables** (tokens no adivinables), generación de QR en lote, plantillas de etiqueta imprimibles y una **página pública de consulta** que resuelve el QR sin login. |
| "Plataforma web de consulta pública ... información autorizada" | Un **catálogo público** separado del panel administrativo, con **campos publicables y campos internos** (no todo el inventario debe ser público), buscador, filtros y ficha pública por bien. |
| "Interfaz intuitiva y adaptable" | **Diseño responsive** (móvil/tablet/escritorio), accesibilidad mínima WCAG 2.1 AA, idioma español, uso en campo desde el celular del técnico. |
| "Formando un equipo de desarrollo" | No buscan una persona que "haga la página": buscan **un equipo con roles** (backend, frontend, datos, UX/UI, QA, liderazgo técnico). La documentación debe contemplar trabajo colaborativo, Git, revisiones y entregas por fases. |

**Conclusión clave:** el 70 % del valor está en el **inventario bien modelado + el QR que resuelve a información confiable**. Todo lo demás (préstamos, mantenimientos, reportes avanzados) es fase 2. Si el equipo intenta construirlo todo desde el día uno, no termina.

---

## 2. Problema que se busca resolver (inferido)

El Laboratorio de Suelos probablemente hoy opera con:

- Hojas de cálculo aisladas (Excel), varias versiones, sin un responsable único del dato.
- Inventario físico sin trazabilidad: no se sabe quién movió, prestó o dio de baja un equipo.
- Consultas presenciales o por WhatsApp para saber "¿qué equipos tiene el laboratorio?".
- Dificultad para difundir los recursos a estudiantes, tesistas, egresados e investigadores.
- Riesgo de pérdida, duplicidad o desactualización de bienes patrimoniales.

**Dolores del usuario:**

| Actor | Dolor actual | Lo que espera del sistema |
|---|---|---|
| Responsable del laboratorio | No tiene una fuente única de verdad | Panel con todo el inventario, alertas y reportes exportables |
| Técnico / personal de laboratorio | Registrar y buscar bienes es lento y manual | Registrar desde el celular, buscar por código/nombre, imprimir QR |
| Estudiante / tesista | No sabe qué equipos existen ni cómo solicitarlos | Catálogo público claro, con requisitos de uso y contacto |
| Investigador / egresado | Depende de preguntar por teléfono | Consulta web 24/7 de equipos y disponibilidad referencial |
| Autoridades / auditoría | No hay evidencia de movimientos | Historial auditable, reportes y exportaciones |

---

## 3. Objetivos

### 3.1 Objetivo general
Implementar una plataforma web que centralice el inventario de bienes del Laboratorio de Suelos, permita gestionar sus ambientes y equipos, y difunda información autorizada al público mediante códigos QR y un catálogo web.

### 3.2 Objetivos específicos
1. **OE1.** Digitalizar el inventario en una base de datos única, con codificación interna consistente y carga inicial masiva desde Excel.
2. **OE2.** Modelar los ambientes del laboratorio y su relación con los bienes (ubicación, responsable, capacidad).
3. **OE3.** Generar códigos QR únicos e imprimibles que resuelvan a la ficha pública del bien.
4. **OE4.** Publicar un catálogo web de consulta para la comunidad universitaria y el público.
5. **OE5.** Garantizar trazabilidad: quién creó, modificó, trasladó o dio de baja cada bien, y cuándo.
6. **OE6.** Entregar una solución mantenible por el propio equipo y documentada, con roles y permisos claros.

### 3.3 Criterios de éxito (KPI del proyecto)

| Indicador | Meta al cierre del piloto |
|---|---|
| Bienes registrados vs. inventario físico | ≥ 95 % |
| Fichas con QR impreso y verificado | 100 % de equipos serializados |
| Tiempo de búsqueda de un bien | < 10 s (antes: minutos u horas) |
| Fichas públicas con información completa | ≥ 90 % |
| Disponibilidad del servicio en horario laboral | ≥ 99 % |
| Usuarios capacitados | 3–5 (responsable, técnicos, administrador) |
| Documentación entregada | Manual de usuario + manual técnico + respaldo probado |

---

## 4. Alcance

### 4.1 Dentro del alcance (MVP — Fase 1)
- Autenticación con roles (administrador, responsable de laboratorio, técnico/registrador, consulta).
- CRUD de **ambientes** y **bienes** (equipos, materiales, accesorios, consumibles, reactivos si aplica).
- Categorías, marcas, modelos, series, estado de conservación y situación (operativo, en mantenimiento, baja).
- Búsqueda y filtros (por nombre, código, categoría, ambiente, estado, marca).
- **Generación de QR** individual y por lote, con plantilla de etiqueta imprimible.
- **Página pública** por QR y **catálogo público** con buscador.
- Control de **campos públicos vs. internos** por bien.
- **Historial de movimientos y auditoría** básica.
- Carga inicial desde Excel/CSV.
- Reportes/exportación CSV y PDF del inventario.
- Gestión de usuarios y permisos.

### 4.2 Fase 2 (post-MVP, no comprometer en la primera entrega)
- Préstamos y devoluciones con responsable, fechas y firma/constancia.
- Mantenimientos preventivos/correctivos con recordatorios.
- Alertas por vencimiento de calibración o garantía.
- Mapa/plano interactivo de ambientes.
- Aplicación móvil nativa (el MVP ya es PWA responsive).
- Integración con el sistema patrimonial de la UNAS.
- Analítica de uso del catálogo público.
- Multi-laboratorio (si el piloto se replica en otras facultades).

### 4.3 Fuera del alcance
- Facturación, compras o logística institucional.
- Gestión de reactivos con control de stock químico avanzado y hojas de seguridad (posible fase 3).
- Firma digital certificada.
- Integración con SUNAT u otros sistemas externos.

---

## 5. Interesados (stakeholders)

| Stakeholder | Rol en el proyecto | Influencia | Interés |
|---|---|---|---|
| Jefatura del Laboratorio de Suelos | Sponsor / dueño del producto | Alta | Alta |
| Responsable del laboratorio | Product Owner funcional | Alta | Alta |
| Técnicos de laboratorio | Usuarios clave / validadores | Media | Alta |
| Facultad de Informática y Sistemas | Origen del equipo, supervisión académica | Media | Media |
| Practicantes / equipo de desarrollo | Ejecutores | Media | Alta |
| Oficina de TI de la UNAS | Infraestructura, dominio, hosting, seguridad | Alta | Media |
| Estudiantes, tesistas, egresados, investigadores | Usuarios del catálogo público | Baja | Alta |
| Oficina de Patrimonio / Administración | Consistencia con bienes patrimoniales | Media | Media |

---

## 6. Perfiles de usuario

| Perfil | Necesita | Permisos |
|---|---|---|
| **Administrador del sistema** | Configurar catálogos, usuarios, respaldos | Todo |
| **Responsable de laboratorio** | Aprobar publicaciones, ver reportes, dar de baja | CRUD total sobre su laboratorio, publicación, reportes |
| **Técnico / registrador** | Registrar bienes, mover, actualizar estado, imprimir QR | CRUD de bienes y movimientos, sin gestión de usuarios |
| **Consulta interna** | Ver todo el inventario, incluidos campos internos | Solo lectura autenticada |
| **Público general** | Ver fichas y catálogo autorizado | Solo lectura pública, sin login |

---

## 7. Supuestos

1. El laboratorio puede designar un **responsable funcional** que valide datos y prioridades cada semana.
2. Existe un inventario previo (Excel, papel o sistema patrimonial) que se usará para la carga inicial.
3. La UNAS puede proveer **dominio** (idealmente `*.edu.pe`), **hosting** o autorización para desplegar en un servidor/VPS, y **certificado HTTPS**.
4. El laboratorio cuenta con al menos un **celular/tablet con cámara** para probar el escaneo de QR.
5. Se dispone de una **impresora de etiquetas** o se terceriza la impresión de los QR.
6. El equipo de practicantes tiene dedicación parcial (10–20 h/semana) y al menos 4–6 meses de continuidad.
7. Los datos personales de responsables y contactos se publican solo con consentimiento (Ley N.° 29733).

---

## 8. Restricciones

| Tipo | Restricción |
|---|---|
| Equipo | Practicantes con disponibilidad parcial, rotación por ciclo académico |
| Presupuesto | Cercano a cero: priorizar software libre, planes gratuitos o infraestructura institucional |
| Infraestructura | Sujeta a lo que TI de la UNAS autorice (red, puertos, dominio, servidor) |
| Legal | Protección de datos personales (Ley 29733), no exponer información sensible de bienes |
| Operativo | El sistema debe convivir con el inventario físico y la normativa patrimonial vigente |
| Idioma | Español (Perú), zona horaria `America/Lima` |
| Accesibilidad | Uso en campo, pantallas pequeñas, conexión inestable → PWA y diseño mobile-first |

---

## 9. Riesgos iniciales del proyecto

| ID | Riesgo | Prob. | Impacto | Mitigación |
|---|---|---|---|---|
| R1 | Rotación de practicantes / pérdida de conocimiento | Alta | Alta | Documentación desde el día 1, código revisado por pares, mínimo 2 personas por módulo, definición de "bus factor" |
| R2 | Inventario inicial incompleto o inconsistente | Alta | Alta | Validación física por muestreo, proceso de carga por lotes, responsable del laboratorio firma el cierre |
| R3 | Expectativas infladas ("que haga todo") | Media | Alta | Alcance MVP cerrado por escrito y firmado; fase 2 listada pero no comprometida |
| R4 | Falta de hosting/dominio institucional | Media | Alta | Pilotar en Vercel + Neon (gratuito) y migrar a infraestructura UNAS al final |
| R5 | Datos sensibles expuestos por error | Media | Alta | Campos públicos por defecto vacíos, revisión antes de publicar, pruebas de permisos |
| R6 | QR impresos con URL equivocada | Baja | Alta | URL corta estable, ambiente de producción definido antes de imprimir, prueba de 10 etiquetas |
| R7 | Baja adopción por el personal | Media | Alta | Capacitación, manual con capturas, registrar en ≤3 clics, acompañamiento las 2 primeras semanas |
| R8 | Sin presupuesto para mantenimiento post-proyecto | Alta | Media | Transferir operación a TI/UNAS con manual y respaldos automatizados |

---

## 10. Glosario

- **Bien:** cualquier equipo, material, accesorio o consumible del laboratorio.
- **Equipo serializado:** bien con número de serie único (ej. balanza, espectrofotómetro). Se registra unidad por unidad.
- **Consumible:** bien con cantidad (ej. guantes, filtros). Se controla por stock, no por serie.
- **Ambiente:** espacio físico del laboratorio (sala, área, almacén) donde se ubican los bienes.
- **QR token:** identificador público, aleatorio y estable que se codifica en el QR y resuelve a la ficha pública.
- **Ficha pública:** página web con la información autorizada de un bien, accesible sin autenticación.
- **Soft delete:** baja lógica (el registro no se elimina físicamente, se marca como inactivo).
- **MVP:** producto mínimo viable; primera versión usable y desplegable.
- **RPO / RTO:** pérdida máxima de datos aceptable / tiempo máximo de recuperación.
