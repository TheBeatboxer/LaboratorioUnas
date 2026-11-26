# Sistema Web de Inventario y Gestión de Laboratorios — UNAS

Documentación de análisis, requisitos y propuesta técnica elaborada a partir del comunicado del **Laboratorio de Suelos de la Universidad Nacional Agraria de la Selva (UNAS)**.

> **Contacto de la convocatoria:** 954957179 (Laboratorio de Suelos).

---

## 📚 Índice de documentos

| Documento | Contenido | Para quién |
|---|---|---|
| [00 — Resumen ejecutivo](00-resumen-ejecutivo.md) | Una página con problema, solución, alcance, stack, costos y próximos pasos | Jefatura, laboratorio, postulantes |
| [01 — Análisis del comunicado](01-analisis-del-comunicado.md) | Qué piden realmente, problema, objetivos, alcance, stakeholders, supuestos, riesgos, glosario | Todo el equipo |
| [02 — Requisitos](02-requisitos.md) | 68 requisitos funcionales, 14 reglas de negocio, 34 no funcionales, 8 historias de usuario con criterios de aceptación | Equipo, PO |
| [03 — Arquitectura y tecnologías](03-arquitectura-y-tecnologias.md) | Stack justificado, diagramas, estructura del repo, despliegue, alternativas, ADRs, costos | Equipo técnico, TI UNAS |
| [04 — Modelo de datos](04-modelo-de-datos.md) | Diagrama ER, decisiones de modelado, DDL PostgreSQL, vistas, migraciones, privacidad | Backend, DBA |
| [05 — API](05-api.md) | Convenciones REST, endpoints por módulo, API pública, importación/exportación, permisos | Backend, frontend |
| [06 — Plan de trabajo](06-plan-de-trabajo.md) | Equipo, roles, RACI, cronograma de 16 semanas, backlog estimado, entregables, capacitación | Todo el equipo, laboratorio |
| [07 — Seguridad y operación](07-seguridad-operacion.md) | Amenazas, controles, auditoría, respaldos, monitoreo, cumplimiento legal, checklist | Backend, TI UNAS |
| [08 — Preguntas abiertas](08-preguntas-abiertas.md) | 29 preguntas para el laboratorio, guion de contacto y decisiones a cerrar antes del sprint 1 | Líder del equipo |
| [09 — MVP implementado](09-mvp-implementado.md) | Qué se construyó, cómo probarlo, decisiones del prototipo y brecha hacia producción | Todo el equipo |
| [10 — Documentación del cliente](10-documentacion-cliente.md) | Lectura integral de los 37 documentos: procesos, actores, precios, métodos, reglas, requisitos y brecha real frente al MVP | Todo el equipo, jefatura, TI UNAS |
| [10 — Matriz de trazabilidad](10-trazabilidad.csv) | Documento → hallazgo → requisito, en CSV | Equipo, PO |
| [11 — Plan de la Ola 1](11-plan-ola-1.md) | Personas, servicios/precios y muestras: modelo delta, reglas, rutas, sprints y criterios de aceptación | Equipo, PO |
| [12 — Guía de la Ola 1](12-guia-completa-ola-1.md) | Guía completa de lo implementado en la Ola 1: arquitectura, rutas, reglas y guion paso a paso de demostración | Todo el equipo, jefatura, clientes |
| [13 — Plan de la Ola 2](13-plan-ola-2.md) | Análisis, resultados, motor de cálculos químicos/texturales, QC, informes oficiales y pagos | Equipo, PO, laboratorio |
| [14 — Guía de la Ola 2](14-guia-completa-ola-2.md) | Guía completa de lo implementado en la Ola 2: ensayos, cálculos USDA/CICE, QC, informes y pagos | Todo el equipo, jefatura, clientes |
| [15 — Plan de la Ola 3](15-plan-ola-3.md) | Reactivos, kardex de stock, fiscalización SUNAT (RCBF), préstamos y servicios de apoyo | Equipo, PO, laboratorio |
| [16 — Guía de la Ola 3](16-guia-completa-ola-3.md) | Guía completa de la Ola 3: reactivos, kardex append-only, SUNAT DS 268/DL 1103, préstamos y apoyo | Todo el equipo, jefatura, auditoría SUNAT |
| [17 — Plan de la Ola 4](17-plan-ola-4.md) | PostgreSQL + Prisma, autenticación Argon2id/RBAC, gestión de archivos y despliegue | Equipo técnico, TI UNAS |

---

## 🎯 Resumen en 30 segundos

El proyecto inició para digitalizar el inventario y difundirlo mediante códigos QR y catálogo público. Tras la lectura y análisis integral de los 37 documentos del cliente (ver [10](10-documentacion-cliente.md)), el alcance evolucionó a un **LIMS Web completo** estructurado en cuatro olas:
- **Ola 1 (Cerrada ✅)**: Recepción técnica de muestras, personas/instituciones, catálogo de 172 servicios 2026, cotizador con tramos por volumen, etiquetas QR y cadena de custodia.
- **Ola 2 (Cerrada ✅)**: Planilla de ensayos analíticos, motor de cálculos agronómicos (12 clases USDA y fertilidad CICE), control de calidad QC ($RPD \le 10\%$), informes oficiales UNAS A4/PDF (`INF-2026-XXXX`), portal QR de autenticidad pública (Ley 29733) y caja con amortización de pagos Banco de la Nación.
- **Ola 3 (Cerrada ✅)**: Logística y reactivos químicos (433 reactivos mapeados), lotes con semáforo de vencimiento, kardex append-only no negativo (`RN-LAB-25`), candado de lote vencido (`RN-LAB-26`), fiscalización SUNAT RCBF (DS 268-2019-EF y DL 1103) con libro diario, balance mensual de masa y exportación CSV (`RN-LAB-27` a `RN-LAB-30`), préstamos con bloqueo a morosos y garantía de S/ 300 (`RN-LAB-31` a `RN-LAB-34`), y servicios de apoyo (agua destilada y visitas guiadas `RN-LAB-35`, `RN-LAB-36`).
- **Ola 4 (Infraestructura ⏳)**: Persistencia en PostgreSQL + Prisma, autenticación Argon2id y despliegue final.

---

## 🗂️ Estructura de la documentación

```
docs/
├── README.md                          ← este archivo (índice)
├── 00-resumen-ejecutivo.md
├── 01-analisis-del-comunicado.md
├── 02-requisitos.md
├── 03-arquitectura-y-tecnologias.md
├── 04-modelo-de-datos.md
├── 05-api.md
├── 06-plan-de-trabajo.md
├── 07-seguridad-operacion.md
├── 08-preguntas-abiertas.md
├── 09-mvp-implementado.md
├── 10-documentacion-cliente.md
├── 10-trazabilidad.csv
├── 11-plan-ola-1.md
├── 12-guia-completa-ola-1.md
└── 13-plan-ola-2.md
```

---

## ✅ Decisiones clave ya tomadas en la propuesta

1. **QR con URL HTTPS y token aleatorio**, no datos crudos: funciona con cualquier cámara y no hay que reimprimir etiquetas si cambia la información.
2. **Campos públicos explícitos por bien**: nada se publica por accidente.
3. **Monolito modular** en lugar de microservicios: adecuado para un equipo pequeño.
4. **PostgreSQL** en lugar de NoSQL: el inventario es relacional.
5. **PWA responsive** en lugar de app nativa: un solo desarrollo, suficiente para escanear y registrar en campo.
6. **MVP cerrado por escrito**: préstamos, mantenimiento y mapa quedan para fase 2.

---

## 🚀 Primeros pasos

1. Leer el [resumen ejecutivo](00-resumen-ejecutivo.md) y el [análisis](01-analisis-del-comunicado.md).
2. Usar [08 — Preguntas abiertas](08-preguntas-abiertas.md) en la reunión con el laboratorio.
3. Cerrar el alcance del MVP y firmarlo.
4. Seguir el checklist de la semana 1 del [plan de trabajo](06-plan-de-trabajo.md#11-qué-hacer-en-la-primera-semana-checklist-accionable).

---

## ⚠️ Nota

Esta documentación se basa en el comunicado recibido **y en la lectura integral de los 37 documentos del cliente** (ver [10 — Documentación del cliente](10-documentacion-cliente.md)). Los datos marcados como "inferidos" o "supuestos" deben confirmarse con el Laboratorio de Suelos antes de iniciar el desarrollo.
