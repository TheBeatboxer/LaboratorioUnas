# 06 — Plan de trabajo, equipo y cronograma

## 1. Enfoque

- **Scrum liviano**: sprints de 2 semanas, backlog priorizado, demo al final de cada sprint con el responsable del laboratorio.
- **Entrega vertical**: cada sprint debe terminar con algo que se pueda ver y usar, no solo "código backend".
- **MVP primero**: 6 sprints (12 semanas) + 2–4 semanas de estabilización, capacitación y despliegue.
- **Documentación en paralelo**: no se deja para el final (riesgo de rotación de practicantes).

---

## 2. Equipo mínimo viable (5–6 personas)

| Rol | Cantidad | Responsabilidad | Perfil |
|---|---|---|---|
| **Líder técnico / Arquitecto** | 1 | Decisiones técnicas, revisión de código, despliegue, desbloquea al equipo | Egresado con experiencia en TS/Next.js o alguien con fuerte iniciativa |
| **Backend** | 1–2 | Modelo de datos, servicios, API, importación, QR/PDF | TypeScript, PostgreSQL, Prisma |
| **Frontend** | 1–2 | Panel admin, catálogo público, PWA, accesibilidad | React, Tailwind, diseño responsive |
| **Datos / QA** | 1 | Carga y limpieza del inventario, pruebas, documentación de casos | Excel avanzado, atención al detalle, pruebas manuales |
| **UX/UI + documentación** | 0.5–1 (puede ser compartido) | Wireframes, sistema visual, manuales de usuario | Figma/Penpot, redacción |
| **Enlace con el laboratorio (PO)** | 1 (no es practicante) | Prioriza, valida datos, aprueba publicaciones | Responsable del Laboratorio de Suelos |

> Con 5 personas es suficiente para el MVP. Con 3, el alcance debe reducirse a inventario + QR + ficha pública (sin importación masiva ni reportes avanzados en la primera entrega).

### Matriz RACI (resumen)

| Actividad | Líder técnico | Backend | Frontend | QA/Datos | PO Laboratorio |
|---|---|---|---|---|---|
| Definir alcance del sprint | A | C | C | I | R |
| Modelo de datos | A/R | R | I | C | C |
| Panel de inventario | A | R | R | C | I |
| Catálogo público y QR | A | R | R | C | C |
| Validación del inventario | I | C | I | R | A |
| Pruebas y aceptación | A | C | C | R | A |
| Despliegue | A/R | C | I | I | I |
| Capacitación | C | I | C | R | A |

`R` ejecuta, `A` aprueba, `C` consultado, `I` informado.

---

## 3. Cronograma (16 semanas)

| Fase | Semanas | Objetivo | Entregables |
|---|---|---|---|
| **F0. Descubrimiento** | 1–2 | Entender el laboratorio, validar alcance, montar el proyecto | Documento de requisitos firmado, wireframes, repo + CI, modelo de datos inicial, inventario de muestra |
| **F1. Base** | 3–4 | Autenticación, roles, catálogos, ambientes | Login funcional, CRUD de ambientes, catálogos maestros, layout del panel |
| **F2. Núcleo de inventario** | 5–6 | CRUD de bienes, fotos, búsqueda, movimientos | Registro de bienes completo, subida de imágenes, búsqueda y filtros, historial |
| **F3. QR y ficha pública** | 7–8 | Generación de QR, etiquetas PDF, ficha por token | QR individual y por lote, PDF de etiquetas, ficha pública SSR, página 404 amigable |
| **F4. Catálogo y reportes** | 9–10 | Catálogo público, reportes, exportaciones | Buscador público, filtros, panel resumen, exportación CSV/PDF |
| **F5. Carga e importación** | 11–12 | Importar inventario real, auditoría, ajustes | Importador con vista previa, inventario real cargado ≥ 95 %, auditoría visible |
| **F6. Estabilización** | 13–14 | Pruebas, accesibilidad, rendimiento, seguridad | Suite E2E verde, revisión de accesibilidad, corrección de bugs, pruebas de carga |
| **F7. Despliegue y transferencia** | 15–16 | Producción, capacitación, documentación final | Sistema en producción, respaldo probado, manuales, acta de entrega, capacitación grabada |

### Hitos de control
- **Semana 2:** alcance y requisitos aprobados por escrito (evita el "ya que están, agreguen…").
- **Semana 8:** demo del flujo completo: registrar bien → generar QR → escanear → ver ficha.
- **Semana 12:** inventario real cargado y validado por muestreo físico.
- **Semana 16:** entrega formal y transferencia a TI/UNAS.

---

## 4. Backlog inicial (épicas y estimación relativa)

| Épica | Historias | Puntos | Sprint |
|---|---|---|---|
| E1. Autenticación y roles | Login, logout, gestión de usuarios, guards | 13 | 1 |
| E2. Catálogos maestros | Categorías, marcas, estados, unidades | 8 | 1 |
| E3. Ambientes | CRUD, detalle con bienes, visibilidad pública | 13 | 2 |
| E4. Inventario | CRUD de bienes, fotos, validaciones, código automático | 34 | 2–3 |
| E5. Búsqueda y filtros | Búsqueda tolerante, filtros, paginación, URL state | 13 | 3 |
| E6. Movimientos | Traslado, cambio de estado, baja, historial | 21 | 3–4 |
| E7. QR | Token, generación PNG/SVG, PDF por lote, reimpresión | 21 | 4 |
| E8. Ficha pública | SSR por token, campos públicos, 404, SEO | 13 | 4 |
| E9. Catálogo público | Listado, filtros, buscador, ambientes públicos | 21 | 5 |
| E10. Reportes | Panel resumen, exportación CSV/PDF | 13 | 5 |
| E11. Importación | Plantilla, preview, validación, confirmación | 21 | 6 |
| E12. Auditoría | Registro automático, consulta filtrable | 8 | 6 |
| E13. Operación | Docker, CI/CD, backups, healthcheck, monitoreo | 13 | 6–7 |
| E14. Calidad | Tests, accesibilidad, rendimiento, seguridad | 21 | 7 |
| E15. Documentación | README, manual usuario, manual técnico, videos | 13 | 7–8 |

**Total:** ~256 puntos → 8 sprints de ~32 puntos con 5 personas. Es ajustado pero realista si se respeta el alcance.

> Si el equipo tiene menos de 15 h/semana por persona, planificar 10 sprints (20 semanas) o recortar E10, E11 y E12 del MVP.

---

## 5. Ceremonias y ritmo

| Ceremonia | Frecuencia | Duración | Salida |
|---|---|---|---|
| Daily (async por chat) | Diario | 5–10 min | Bloqueos visibles |
| Planning | Cada 2 semanas | 90 min | Sprint backlog comprometido |
| Revisión/Demo | Cada 2 semanas | 45 min | Feedback del PO, ajustes |
| Retrospectiva | Cada 2 semanas | 45 min | 1–2 acciones de mejora |
| Revisión de código | Continua | — | PR aprobado por 1 par |
| Reunión con el laboratorio | Semanal | 30 min | Dudas de datos y prioridades |

---

## 6. Definition of Ready / Definition of Done

**Ready (una historia puede entrar al sprint si):**
- Tiene criterios de aceptación claros.
- Tiene diseño o wireframe si es UI.
- Tiene definido el modelo de datos o contrato de API.
- Está estimada y cabe en el sprint.

**Done (una historia está terminada si):**
- Funciona en local y en staging.
- Pasa lint, typecheck y tests.
- Fue revisada por otra persona (PR aprobado).
- Funciona en móvil (360 px) y con teclado.
- No expone datos internos en endpoints públicos.
- Documentación/ejemplo actualizado.
- El PO la validó en la demo.

---

## 7. Gestión de la rotación de practicantes (riesgo R1)

Medidas concretas:
1. **Nadie es dueño único de un módulo**: cada módulo tiene un titular y un suplente.
2. **ADRs y README** actualizados en cada decisión relevante.
3. **Videos cortos** (5 min) explicando cada módulo, grabados por quien lo construyó.
4. **Onboarding reproducible**: `docker compose up` + seed + README en < 1 día.
5. **Traspaso formal** al cerrar cada ciclo académico: checklist de accesos, pendientes y estado del backlog.
6. **Credenciales institucionales** (no personales) para el repositorio y el hosting, custodiadas por el responsable del laboratorio/TI.

---

## 8. Entregables del proyecto

| # | Entregable | Formato |
|---|---|---|
| 1 | Documento de requisitos y alcance aprobado | Markdown/PDF |
| 2 | Wireframes y sistema visual | Figma/Penpot + capturas |
| 3 | Repositorio con código y historial | GitHub |
| 4 | Modelo de datos y migraciones | `schema.prisma` + SQL |
| 5 | API documentada | `openapi.yaml` + Swagger en staging |
| 6 | Sistema desplegado en producción | URL HTTPS |
| 7 | Inventario real cargado y validado | Base de datos + acta de validación |
| 8 | Etiquetas QR impresas y colocadas | Físico |
| 9 | Manual de usuario (con capturas y video) | PDF + MP4 |
| 10 | Manual técnico y de operación (despliegue, respaldos) | Markdown/PDF |
| 11 | Plan de respaldos y prueba de restauración | Documento + evidencia |
| 12 | Acta de entrega y transferencia | PDF firmado |

---

## 9. Presupuesto y recursos

| Rubro | Estimado | Observación |
|---|---|---|
| Hosting piloto | S/ 0 | Vercel + Neon free |
| Hosting producción on-premise | S/ 0–70/mes | Si la UNAS provee servidor; si no, VPS |
| Dominio | S/ 0–150/año | Preferir subdominio `.edu.pe` institucional |
| Impresora de etiquetas | S/ 400–900 | Opcional si se terceriza |
| Etiquetas adhesivas | S/ 60–120 | 100 hojas A4 |
| Capacitación y materiales | S/ 0–100 | Impresiones, refrigerios |
| **Total** | **≈ S/ 500–1 300 una vez + S/ 0–70/mes** | |

---

## 10. Plan de capacitación y transferencia

| Audiencia | Contenido | Duración |
|---|---|---|
| Responsables y técnicos | Registrar bien, buscar, cambiar estado, imprimir QR, publicar/ocultar, reportes | 2 sesiones de 90 min |
| Administrador | Usuarios, catálogos, importación, auditoría, respaldos | 1 sesión de 90 min |
| TI / UNAS | Despliegue, variables de entorno, respaldos, restauración, monitoreo | 1 sesión de 2 h + manual |
| Público | Cómo escanear un QR y usar el catálogo | Guía de 1 página |

**Criterio de aceptación de la capacitación:** el responsable del laboratorio registra un bien, genera su QR y lo publica **sin ayuda** al final de la sesión.

---

## 11. Qué hacer en la primera semana (checklist accionable)

- [ ] Reunión con el responsable del laboratorio (presencial o virtual).
- [ ] Confirmar el inventario existente: formato, cantidad aproximada de bienes y ambientes.
- [ ] Definir el alcance MVP por escrito y obtener aprobación.
- [ ] Confirmar hosting/dominio con TI de la UNAS (o decidir piloto en nube).
- [ ] Crear repositorio, proyecto en GitHub Projects y canal de comunicación.
- [ ] Crear el proyecto Next.js con TypeScript, Tailwind y Prisma; `docker-compose` local.
- [ ] Definir el formato de código interno (`LS-{año}-{secuencial}`) y el tamaño de etiqueta.
- [ ] Recolectar 10 bienes reales de muestra (con fotos) para desarrollar contra datos reales.
- [ ] Acordar horario de reuniones y disponibilidad semanal del equipo.
