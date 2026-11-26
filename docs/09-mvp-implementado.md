# 09 — MVP implementado (sin base de datos)

Este documento describe el prototipo funcional construido a partir de la documentación y qué falta para convertirlo en producción.

---

## 1. Qué se implementó

| Módulo | Estado | Detalle |
|---|---|---|
| Catálogo público | ✅ | Búsqueda, filtros por categoría y ambiente, tarjetas, sección de ambientes |
| Ficha pública por QR | ✅ | `/b/[token]`, solo campos públicos, QR descargable, 404 amigable |
| Generación de QR | ✅ | PNG en `/api/qr`, token aleatorio de 10 caracteres |
| Etiquetas imprimibles | ✅ | Hoja A4 a 3 columnas, QR + nombre + código + ambiente |
| Dashboard | ✅ | Indicadores, distribución por ambiente/categoría, actividad reciente |
| Inventario | ✅ | Alta, edición, búsqueda, filtros, selección múltiple, exportación CSV |
| Ambientes | ✅ | Alta, edición, visibilidad pública, bienes asociados |
| Historial | ✅ | Movimientos por bien (alta, traslado, cambio de estado, publicación, baja) |
| Baja lógica | ✅ | Con motivo obligatorio y conservación del historial |
| Roles | ✅ (demo) | Admin y técnico; solo admin publica y da de baja |
| Persistencia | ✅ (JSON) | `data/db.json`, escritura atómica |
| Personas e Instituciones (Ola 1) | ✅ | CRUD con validación DNI/RUC único, perfiles y entidades jurídicas |
| Catálogo de 172 Servicios (Ola 1) | ✅ | Tarifario 2026 completo en 5 matrices (Suelo, Foliar, Agua, Abonos, Enmiendas) |
| Cotizador y Órdenes (Ola 1) | ✅ | Tramos por volumen reactivos, extras transversales y congelamiento al confirmar |
| Muestras y Custodia (Ola 1) | ✅ | Recepción técnica, códigos correlativos `M-<MATRIZ>-2026-XXXX`, cadena inmutable |
| Etiquetas QR de Muestra (Ola 1) | ✅ | Formato imprimible oficial con QR interno y datos agronómicos |
| Tablero y Exportación CSV (Ola 1) | ✅ | Métricas operativas por estado/matriz y descarga CSV de clientes, órdenes y muestras |
| Planilla de Ensayos por Matriz (Ola 2) | ✅ | Captura de resultados analíticos con autocompletado según servicios contratados |
| Motor de Cálculos Agronómicos (Ola 2) | ✅ | 12 clases texturales USDA, CICE vs. CIC 7.0, %SB, %SAl (toxicidad), relaciones catiónicas |
| Control de Calidad QC y Jefatura (Ola 2) | ✅ | Duplicados con RPD ≤ 10%, semáforos y candado de aprobación ante rechazos (RN-LAB-19) |
| Informes Oficiales UNAS (Ola 2) | ✅ | Formato A4 imprimible/PDF (`INF-2026-XXXX`) con firmas, recomendaciones y QR |
| Verificación Pública de Autenticidad (Ola 2) | ✅ | Portal `/validar/[token]` con validación institucional y protección de datos (Ley 29733) |
| Caja, Pagos y Entrega (Ola 2) | ✅ | Registro de vouchers Banco de la Nación, amortización y bloqueo por saldo pendiente |
| Reactivos y Lotes con Semáforos (Ola 3) | ✅ | 433 reactivos mapeados, lotes con vigencias y semáforo tricolor, bloqueo vencidos (RN-LAB-26) |
| Kardex de Stock Append-Only (Ola 3) | ✅ | Libro mayor de inventario no negativo (RN-LAB-25) con trazabilidad de movimientos |
| Fiscalización SUNAT RCBF (Ola 3) | ✅ | Catálogo DS 268 / DL 1103 (RN-LAB-27), Libro Diario (RN-LAB-28), Balance mensual (RN-LAB-29), CSV y RCBF (RN-LAB-30) |
| Préstamos de Materiales (Ola 3) | ✅ | Salida con fecha pactada (RN-LAB-31), bloqueo morosos (RN-LAB-32), auditoría física roturas (RN-LAB-33), garantía S/ 300 (RN-LAB-34) |
| Servicios de Apoyo (Ola 3) | ✅ | Registro de agua destilada en litros (RN-LAB-35) y visitas guiadas institucionales `VIS-2026-XXXX` (RN-LAB-36) |
| Importación Excel | ❌ | Fase siguiente |
| Subida de fotos | ❌ | Se usa URL externa |
| PostgreSQL + Prisma (Ola 4) | ⏳ | Fase 4 (Infraestructura de producción) |

---

## 2. Cómo probar el flujo completo

1. `npm install && npm run dev`.
2. Entrar a `/login` con `admin@unas.edu.pe` / `admin123`.
3. Ir a **Bienes → Registrar bien**, completar y guardar.
4. En el detalle, activar **Publicar en el catálogo**.
5. Abrir **Imprimir etiqueta** y usar la vista de impresión del navegador.
6. Escanear el QR con el celular (misma red) o abrir la URL `/b/<token>`.
7. Verificar que la ficha pública **no** muestra valor, proveedor, serie ni observaciones internas.
8. En **Ambientes**, ocultar un ambiente y comprobar que sus bienes desaparecen del catálogo.
9. Exportar el inventario a CSV desde la tabla de bienes.
10. Dar de baja un bien y comprobar que sale del catálogo y conserva su historial.

---

## 3. Decisiones del prototipo

| Decisión | Motivo |
|---|---|
| JSON en lugar de PostgreSQL | Permite demostrar el producto sin infraestructura; `repo.ts` aísla la persistencia |
| Server Actions | Menos código que una API REST para el panel interno |
| Token aleatorio separado del código | Evita enumeración del inventario y permite ocultar/publicar sin reimprimir |
| Serialización explícita en la ficha pública | Garantiza que no se filtren campos internos |
| Sin subida de archivos | Reduce dependencias externas en la demo; la interfaz ya contempla el campo |
| Auth demo en cookie | Demuestra la separación de roles; se reemplaza por Auth.js + Argon2id |

---

## 4. Brecha hacia producción

| Área | Trabajo pendiente | Referencia |
|---|---|---|
| Persistencia | Migrar a PostgreSQL + Prisma + migraciones | `docs/04-modelo-de-datos.md` |
| Autenticación | Auth.js, Argon2id, sesiones firmadas, recuperación de contraseña | `docs/03`, `docs/07` |
| Archivos | Subida a S3/MinIO con compresión `sharp` | `docs/07` |
| Importación | Plantilla XLSX, vista previa, validación por fila | `docs/02` RF-59…RF-62 |
| Reportes | PDF de inventario, reportes por ambiente/estado | `docs/02` RF-56…RF-58 |
| Auditoría | Tabla `auditoria` inmutable | `docs/04` |
| Respaldos | `pg_dump` diario + prueba de restauración | `docs/07` |
| Pruebas | Vitest + Playwright de flujos críticos | `docs/03` |
| Despliegue | Docker Compose o Vercel + Neon con HTTPS | `docs/03` |
| Accesibilidad | Revisión axe/Lighthouse y navegación por teclado | `docs/02` RNF-22 |

---

## 5. Estimación de la siguiente iteración

| Iteración | Contenido | Duración estimada |
|---|---|---|
| I1 | PostgreSQL + Prisma + migración de datos JSON | 1.5 semanas |
| I2 | Autenticación real + auditoría | 1 semana |
| I3 | Subida de imágenes + importación Excel | 1.5 semanas |
| I4 | Reportes PDF + pruebas E2E + accesibilidad | 1.5 semanas |
| I5 | Despliegue, respaldos y capacitación | 1 semana |

**Total:** ~6.5 semanas con el mismo equipo para llegar a producción.

> **Reordenamiento de prioridad (ver [11 — Plan de la Ola 1](11-plan-ola-1.md)):** antes de migrar a PostgreSQL conviene agregar el flujo que genera valor —personas, servicios/precios y muestras— sobre el JSON actual. La migración a Prisma queda para la Ola 4, cuando el modelo de dominio ya esté validado con uso real.

---

## 6. Flujo de prueba de la Ola 1 (LIMS / Recepción y Cotización)

1. **Personas e Instituciones:**
   - Entrar a `/admin/personas`. Ver clientes semilla (Carlos Mendoza, Lucía Paredes, Juan Diego Pérez).
   - Crear una persona o una institución en `/admin/instituciones`. Comprobar validación de DNI (8 dígitos) y RUC (11 dígitos).
   - Exportar la base de personas con el botón **Exportar CSV** (`/api/export/personas`).

2. **Catálogo de 172 Servicios 2026:**
   - Entrar a `/admin/servicios`.
   - Navegar por las pestañas: Suelo (52), Foliar (31), Agua (30), Abonos (36), Enmiendas (23).
   - Probar el buscador por nombre de ensayo o parámetro químico.

3. **Cotizador y Órdenes:**
   - Ir a `/admin/ordenes/nueva`.
   - Seleccionar a un cliente.
   - Agregar el servicio `SUE-01 CARACTERIZACION DE SUELOS`.
   - Modificar la cantidad a `60`: comprobar que el precio unitario cambia automáticamente de S/ 70 a S/ 60 (tramo 51-100) y el total a S/ 3,600.
   - Agregar extras con un clic: `+ Muestreo en campo (S/ 500)` y `+ Interpretación Suelo (S/ 60)`.
   - Ingresar un adelanto de S/ 2,000: verificar que el saldo pendiente se recalcula a S/ 2,160.
   - Hacer clic en **Confirmar orden**: verificar que se genera `OS-2026-XXXX` y se congelan los precios.
   - Exportar órdenes a CSV (`/api/export/ordenes`).

4. **Recepción Física y Cadena de Custodia:**
   - Ir a `/admin/muestras/nueva`.
   - Seleccionar el cliente y la orden confirmada.
   - Completar procedencia y datos de cultivo (ej. Huánuco, Leoncio Prado, Rupa-Rupa; Cacao CCN-51).
   - Guardar: verificar que se genera código correlativo `M-SUE-2026-XXXX` y se abre el primer evento de recepción en la custodia.
   - En la ficha de la muestra, avanzar por la máquina de estados: `Pasar a verificación` → `Aceptar muestra` (o `Rechazar con motivo`).
   - Agregar observaciones manuales a la línea de tiempo inmutable.

5. **Etiqueta Imprimible con QR:**
   - En la ficha de la muestra, hacer clic en **🏷️ Imprimir etiqueta QR** (`/admin/muestras/[id]/etiqueta`).
   - Comprobar rótulo institucional con código, matriz, cliente, procedencia y QR legible.
   - Probar impresión con el botón o `Ctrl+P`/`Cmd+P`.

6. **Tablero y Exportación:**
   - Ver el tablero operativo de muestras en `/admin/muestras` con conteo de muestras por estado (ventanilla, en análisis, listas, rechazadas).
   - Descargar el padrón completo con **Exportar CSV** (`/api/export/muestras`).

---

## 7. Flujo de prueba de la Ola 2 (Ensayos, Cálculos, QC, Informes Oficiales y Pagos)

1. **Planilla Técnica de Ensayos:**
   - Entrar a `/admin/analisis` para ver el tablero analítico con métricas por matriz y estado.
   - Abrir el ensayo de la muestra `M-SUE-2026-0001` (`/admin/analisis/ans-1`).
   - Comprobar que los parámetros se pre-cargan según los servicios contratados (ej. `SUE-01` o `SUE-04`).
   - Verificar la captura de valores cuantitativos y métodos normalizados UNAS 2015.

2. **Motor de Cálculos Químicos y Texturales:**
   - En la planilla técnica, ingresar fracciones granulométricas (Arena 48%, Limo 24%, Arcilla 28%): verificar cálculo instantáneo de la clase textural USDA **Franco Arcillo Arenoso** con validación de balance $100 \pm 2\%$ (`RN-LAB-15`).
   - Para un suelo con pH 4.85 ($\le 5.5$), verificar bifurcación automática a **CICE** (`7.24 cmol(+)/kg`) y alerta de fitotoxicidad por saturación de aluminio de **20.03%** (`RN-LAB-17`).

3. **Control de Calidad (QC) y Supervisión:**
   - Registrar duplicados analíticos con cálculo en vivo de Diferencia Porcentual Relativa ($RPD \le 10\%$ APROBADO, $10-15\%$ OBSERVADO, $> 15\%$ RECHAZADO).
   - Comprobar que si hay algún control rechazado, el V°B° de Jefatura y la emisión del informe quedan bloqueados (`RN-LAB-19`).
   - Validar la aprobación formal con firma de Jefatura.

4. **Emisión de Informes Oficiales UNAS:**
   - En `/admin/muestras/mue-1`, hacer clic en **Emitir Informe Oficial** o consultar `/admin/informes/inf-1`.
   - Comprobar la vista institucional A4 lista para impresión/PDF con membrete UNAS, cuadros de resultados, complejo de cambio, recomendaciones agronómicas y firmas.

5. **Portal de Autenticidad QR Pública:**
   - Abrir `/validar/inf9x2k4m1` (simulando escaneo de QR externo).
   - Verificar certificación institucional y cumplimiento de la Ley N° 29733 de Protección de Datos Personales (`RN-LAB-22`).

6. **Caja, Pagos y Entrega Final:**
   - En la orden `/admin/ordenes/ord-1`, registrar el voucher del Banco de la Nación para amortizar el saldo pendiente.
   - Verificar que la entrega de la muestra en `/admin/muestras/mue-1` está estrictamente bloqueada mientras exista saldo pendiente (`RN-LAB-20`), y se autoriza automáticamente al quedar en saldo S/ 0.00.
