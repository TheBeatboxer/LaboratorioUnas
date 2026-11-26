# 00 — Resumen ejecutivo (1 página)

**Proyecto:** Sistema web de inventario y gestión de ambientes y equipos del Laboratorio de Suelos — UNAS.
**Solicitante:** Laboratorio de Suelos, Universidad Nacional Agraria de la Selva.
**Ejecución propuesta:** equipo de 5–6 practicantes de la Facultad de Informática y Sistemas.
**Duración estimada:** 16 semanas (12 de desarrollo + 4 de estabilización, despliegue y transferencia).

---

## El problema

El laboratorio no cuenta con una fuente única y confiable de su inventario. La información está dispersa, no hay trazabilidad de movimientos y la comunidad universitaria depende de consultas presenciales para saber qué equipos existen.

## La solución

Una plataforma web con cuatro capacidades esenciales:

1. **Inventario centralizado** de equipos, materiales, accesorios y consumibles, con fotos, documentos, ubicación y estado.
2. **Gestión de ambientes** con la lista de bienes de cada uno.
3. **Códigos QR** únicos por bien, imprimibles, que abren una ficha informativa al escanearlos con cualquier celular.
4. **Catálogo público** de consulta para estudiantes, tesistas, egresados e investigadores, mostrando solo la información autorizada.

## Evolución a Sistema LIMS Integral (Olas 1, 2 y 3 Implementadas)

A partir del análisis de los 37 documentos del cliente (ver `docs/10-documentacion-cliente.md`), el alcance evolucionó de un inventario aislado a un **LIMS institucional completo**:
- **Ola 1 (Recepción y Comercial - Implementada ✅)**: Registro de personas/instituciones (DNI/RUC), catálogo de 172 servicios 2026 en 5 matrices, cotizador con tramos por volumen, recepción de muestras con código único anual `M-<MATRIZ>-2026-XXXX`, cadena de custodia inmutable, etiquetas QR oficiales y exportación CSV.
- **Ola 2 (Ensayos, Cálculos, QC, Informes y Pagos - Implementada ✅)**: Planilla técnica de resultados por muestra, motor agronómico (12 clases USDA, CICE para pH ≤ 5.5, %SB, %SAl con alerta de toxicidad), control de calidad QC (duplicados con RPD ≤ 10%), candado de aprobación de Jefatura, informes oficiales UNAS A4/PDF (`INF-2026-XXXX`), portal QR de autenticidad pública (Ley 29733) y registro de vouchers con saldo cero antes de entrega (`RN-LAB-20`).
- **Ola 3 (Reactivos, Kardex, SUNAT, Préstamos y Apoyo - Implementada ✅)**: Mapeo de 433 reactivos químicos, trazabilidad por lote con semáforos de vencimiento, kardex de stock append-only no negativo (`RN-LAB-25`), candado de uso de reactivo vencido en análisis (`RN-LAB-26`), módulo normativo SUNAT (RCBF) con detección automática por fórmula (DS 268-2019-EF y DL 1103, `RN-LAB-27`), libro diario inmutable (`RN-LAB-28`), balance mensual de masa con exportación CSV oficial (`RN-LAB-29`), monitor bienal del RCBF (`RN-LAB-30`), préstamos de material de vidrio con bloqueo a morosos (`RN-LAB-31`, `RN-LAB-32`), inspección de condición física con baja por rotura (`RN-LAB-33`), garantía dineraria de tubos Kjeldahl (S/ 300, `RN-LAB-34`), despacho de agua destilada (`RN-LAB-35`) y visitas guiadas (`RN-LAB-36`).
- **Ola 4 (Producción y Escalabilidad - Planificada ⏳)**: Migración final a PostgreSQL + Prisma, autenticación Argon2id, roles finales y analítica avanzada.

## Alcance del MVP

| Incluye (Fase 1) | No incluye (Fase 2) |
|---|---|
| Login y roles | Préstamos con devolución |
| CRUD de ambientes y bienes | Mantenimientos programados |
| Fotos y documentos | Mapa interactivo |
| Búsqueda y filtros | App móvil nativa |
| QR individual y por lote + PDF de etiquetas | Integración con patrimonio UNAS |
| Ficha pública y catálogo | Analítica avanzada |
| Historial y auditoría | Multi-laboratorio |
| Carga inicial desde Excel | |
| Reportes y exportaciones | |
| Despliegue y capacitación | |

## Stack propuesto

| Capa | Tecnología |
|---|---|
| Frontend + Backend | Next.js + React + TypeScript |
| Base de datos | PostgreSQL + Prisma |
| Estilos | Tailwind CSS + shadcn/ui |
| Autenticación | Auth.js + Argon2id (RBAC) |
| QR | `qrcode` (generación) + `@zxing/browser` (lectura) |
| Archivos | S3-compatible (Cloudflare R2 / MinIO) |
| Despliegue | Docker / Vercel + Neon, con opción on-premise UNAS |
| Calidad | Vitest, Playwright, ESLint, GitHub Actions |

## Beneficios esperados

- Reducción del tiempo de búsqueda de un bien de minutos/horas a **menos de 10 segundos**.
- **Trazabilidad completa**: quién movió, prestó o dio de baja cada equipo.
- **Difusión institucional**: el laboratorio se vuelve visible para estudiantes e investigadores 24/7.
- **Base para la transformación digital**: el modelo de datos permite agregar préstamos, mantenimiento y otros laboratorios.
- **Formación real** para los practicantes: producto en producción, trabajo en equipo, Git, QA y despliegue.

## Inversión

Cercana a **S/ 0–150 mensuales** durante el piloto (planes gratuitos) y **S/ 500–1 300** en insumos únicos (etiquetas e impresora opcional). La infraestructura definitiva puede alojarse en servidores de la UNAS.

## Riesgos principales y mitigación

| Riesgo | Mitigación |
|---|---|
| Rotación de practicantes | Documentación viva, pares por módulo, videos de traspaso |
| Inventario inicial incompleto | Carga por lotes + validación física por muestreo |
| Expectativas fuera de alcance | MVP aprobado por escrito; fase 2 listada, no comprometida |
| Falta de hosting/dominio | Piloto en nube y migración posterior a UNAS |
| Exposición de datos internos | Campos públicos explícitos + pruebas automatizadas |

## Próximos pasos

1. Reunión con el responsable del laboratorio para validar alcance y datos disponibles.
2. Confirmar infraestructura (dominio y hosting) con TI de la UNAS.
3. Conformar el equipo y firmar el alcance del MVP.
4. Iniciar Fase 0 (semana 1) con el repositorio, el modelo de datos y 10 bienes de muestra.

> Documentación completa: `docs/01` a `docs/08`.
