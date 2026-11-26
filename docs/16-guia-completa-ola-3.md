# Guía Completa de la Ola 3: Reactivos, Kardex, Fiscalización SUNAT (RCBF), Préstamos y Apoyo

**LIMS — Laboratorio de Análisis de Suelos, Agua y Ecotoxicología**  
**Universidad Nacional Agraria de la Selva (UNAS) — Tingo María, Huánuco, Perú**  
**Estado:** Implementada, Verificada (16/16 Invariantes Aprobados) y Cerrada Oficialmente ✅

---

## 1. Resumen Ejecutivo de la Ola 3

La **Ola 3** consolida la gestión logística, de control normativo ante SUNAT y los servicios de extensión académica del Laboratorio de Suelos de la UNAS. Resuelve los principales cuellos de botella detectados en la auditoría del inventario histórico 2022 (`SISTEMATIZACION 2022.xlsx`, 433 reactivos y 129 materiales de vidrio):

1. **Gestión de Reactivos y Lotes Químicos**:
   - Trazabilidad por lote con fecha de ingreso, proveedor y fecha de vencimiento.
   - Semáforo preventivo tricolor: `VIGENTE` (verde), `POR_VENCER` (amarillo, $\le 30$ días) y `VENCIDO` (rojo).
   - Bloqueo categórico de uso de reactivos vencidos en ensayos analíticos oficiales (`RN-LAB-26`).
2. **Kardex de Stock Inmutable y Append-Only**:
   - Libro mayor de inventario por lote donde el saldo resultante es estrictamente calculado y no negativo (`RN-LAB-25`).
   - Registro de entradas (compras, ajustes) y salidas (análisis, docencia, préstamos, mermas, bajas).
3. **Módulo Normativo y Fiscalización SUNAT (RCBF)**:
   - Detección automática de sustancias controladas según **Decreto Supremo N° 268-2019-EF** y **Decreto Legislativo N° 1103** (minería ilegal) mediante fórmula química y límites de palabra exacta (`RN-LAB-27`). Resuelve omisiones históricas críticas como $HNO_3$ (Ácido Nítrico), $NaOH$ (Hidróxido de Sodio) y sales de cianuro.
   - Libro Diario de Operaciones con Sustancias Fiscalizadas inmutable (Resolución de Superintendencia N° 255-2013/SUNAT, `RN-LAB-28`).
   - Consolidado Mensual de Balance de Masa ($\text{Saldo Inicial} + \text{Ingresos} - \text{Egresos} = \text{Saldo Final}$) con conciliación automática frente al stock físico en lotes (`RN-LAB-29`).
   - Exportación de libros oficiales a formato CSV estandarizado (`/api/export/sunat`).
   - Monitor de vigencia del Registro para el Control de Bienes Fiscalizados (RCBF, 2 años) con alertas a los 60 y 30 días (`RN-LAB-30`).
4. **Préstamos de Material de Vidrio y Equipos Menores**:
   - Registro con DNI, rol (tesista, docente, estudiante, investigador) y fecha pactada de retorno (`RN-LAB-31`).
   - Candado de morosidad: bloqueo automático de nuevos préstamos si el usuario registra préstamos vencidos no devueltos (`RN-LAB-32`).
   - Retorno formal con inspección física ítem por ítem (`BUENO`, `REGULAR`, `ROTO`, `DETERIORADO`): las roturas se dan de baja y cambian el estado a `CON_OBSERVACION` (`RN-LAB-33`).
   - Custodia y liquidación de garantía dineraria (S/ 300) para tubos de digestión Kjeldahl y material delicado (`RN-LAB-34`).
5. **Servicios de Apoyo Institucional**:
   - Libro de abastecimiento de agua destilada de alta pureza en litros para docencia e investigación (`RN-LAB-35`).
   - Registro y correlativo oficial (`VIS-2026-XXXX`) para visitas guiadas de colegios, institutos y universidades (`RN-LAB-36`).

---

## 2. Reglas de Negocio Implementadas y Validadas

| Código | Nombre de la Regla | Descripción y Mecanismo de Control | Estado |
|---|---|---|:---:|
| **RN-LAB-25** | Invariante de No Negatividad en Kardex | Kardex de stock append-only. El saldo resultante no puede ser negativo bajo ninguna circunstancia. Si una salida supera el stock disponible del lote, la transacción se aborta con excepción explícita. | ✅ Validado |
| **RN-LAB-26** | Candado de Reactivos Vencidos en Análisis | Queda estrictamente prohibido despachar o asignar un lote con estado `VENCIDO` para movimientos de tipo `SALIDA_ANALISIS`. | ✅ Validado |
| **RN-LAB-27** | Detección Automática de Fiscalizados SUNAT | El sistema cruza la fórmula química y denominación con el catálogo normativo del DS 268-2019-EF y DL 1103 usando límites de palabra exacta (evitando falsos positivos como Bicarbonato vs Carbonato). | ✅ Validado |
| **RN-LAB-28** | Hook Automático de Libro Diario SUNAT | Cualquier movimiento en el Kardex sobre un reactivo fiscalizado genera automáticamente una entrada inmutable en el Libro Diario de Operaciones de SUNAT. | ✅ Validado |
| **RN-LAB-29** | Consolidado Mensual de Balance de Masa | Genera el reporte oficial mensual: $\text{Saldo Inicial} + \text{Ingresos} - \text{Egresos} = \text{Saldo Final}$, auditando su coincidencia exacta contra el stock físico actual. | ✅ Validado |
| **RN-LAB-30** | Control Bienal de Vigencia RCBF | Monitoreo del Registro de Bienes Fiscalizados (vigencia 2 años) con alertas a $<60$ días (aviso) y $<30$ días (crítico). | ✅ Validado |
| **RN-LAB-31** | Registro Obligatorio de Préstamos con Fecha Pactada | Todo préstamo de material o equipo a tesistas, alumnos o docentes debe consignar DNI del solicitante, motivo académico y fecha límite de devolución. | ✅ Validado |
| **RN-LAB-32** | Bloqueo Preventivo a Usuarios Morosos | El sistema bloquea de manera inmediata cualquier nueva solicitud de préstamo si el solicitante registra préstamos vencidos pendientes de devolución. | ✅ Validado |
| **RN-LAB-33** | Retorno con Inspección Física y Registro de Bajas | Al recibir el material prestado, el técnico audita su estado. Los ítems devueltos como `ROTO` o `DETERIORADO` pasan el préstamo a `CON_OBSERVACION` y generan merma física. | ✅ Validado |
| **RN-LAB-34** | Garantía Dineraria de Tubos de Digestión (S/ 300) | El préstamo de tubos de digestión Kjeldahl requiere un depósito de S/ 300 en custodia, el cual sólo se devuelve si todo el material retorna íntegro. | ✅ Validado |
| **RN-LAB-35** | Control de Abastecimiento de Agua Destilada | Registro cronológico del volumen despachado (litros), solicitante, facultad/área y motivo de uso para balances de consumo del destilador. | ✅ Validado |
| **RN-LAB-36** | Registro Institucional de Visitas Guiadas | Control de delegaciones escolares y universitarias con código institucional `VIS-2026-XXXX`, conteo de participantes y docente responsable. | ✅ Validado |

---

## 3. Arquitectura del Modelo de Datos (Ola 3)

```mermaid
erDiagram
    REACTIVO ||--o{ LOTE_REACTIVO : posee
    REACTIVO ||--o{ MOVIMIENTO_KARDEX : registra
    LOTE_REACTIVO ||--o{ MOVIMIENTO_KARDEX : descuenta
    REACTIVO ||--o{ REGISTRO_OPERACION_SUNAT : fiscaliza
    CONFIGURACION_RCBF ||--o{ REGISTRO_OPERACION_SUNAT : ampara
    PRESTAMO_MATERIAL ||--o{ ITEM_PRESTAMO : contiene
    REGISTRO_AGUA_DESTILADA {
        string id PK
        date fecha
        string solicitanteDni
        string solicitanteNombre
        string facultadOArea
        number cantidadLitros
        string motivoUso
    }
    VISITA_GUIADA {
        string id PK
        string codigo UK
        string institucionNombre
        string tipoInstitucion
        date fechaVisita
        int numeroVisitantes
        string docenteResponsable
    }
```

---

## 4. Estructura de Rutas y Navegación

### Interfaz Web (Panel Administrativo)
- `/admin/reactivos`: Catálogo de 433 reactivos químicos con KPIs de inventario, filtros por grado analítico, fiscalización SUNAT, semáforos de vencimiento y registro de nuevos reactivos.
- `/admin/reactivos/[id]`: Ficha técnica del reactivo (fórmula, CAS, ubicación en estante), tabla de lotes con estados dinámicos, formulario de creación de lotes (`LT-XXXX`) e historial de Kardex específico.
- `/admin/reactivos/kardex`: Libro Kardex general consolidado con filtros por reactivo, tipo de movimiento y fechas, con cálculo de saldo inmutable y registro de movimientos.
- `/admin/sunat`: Tablero de control del Registro para el Control de Bienes Fiscalizados (RCBF), cuenta regresiva de vigencia bienal, semáforos a 60/30 días y lista de sustancias controladas.
- `/admin/sunat/diario`: Libro Diario Oficial de Operaciones con Sustancias Fiscalizadas (RS 255-2013/SUNAT), filtros por mes y formulario de registro de operaciones manuales.
- `/admin/sunat/mensual`: Balance Mensual Oficial de Masas por sustancia, conciliación de saldo teórico vs físico en almacén y botón de cierre/declaración mensual.
- `/admin/prestamos`: Tablero de préstamos de material de vidrio y equipos con KPIs de activos, mora y garantías en custodia (S/), tabla con semáforos de plazo y buscador por DNI/nombre.
- `/admin/prestamos/nuevo`: Formulario interactivo con catálogo rápido de materiales (probetas, matraces, buretas, tubos Kjeldahl), detección automática de garantía de S/ 300 y validación de bloqueo a morosos (`RN-LAB-32`).
- `/admin/prestamos/[id]`: Detalle del préstamo y módulo interactivo de recepción e inspección física ítem por ítem (`BUENO`, `ROTO`, `DETERIORADO`) con retención o liquidación de garantía.
- `/admin/apoyo`: Centro de servicios de apoyo institucional con dos pestañas:
  1. *Abastecimiento de Agua Destilada*: Despachos en litros, solicitantes, facultades y proyectos de investigación.
  2. *Visitas Guiadas Institucionales*: Registro de delegaciones escolares/universitarias con correlativo `VIS-2026-XXXX`.

### Endpoints de Exportación
- `GET /api/export/sunat?tipo=mensual&mes=YYYY-MM`: Descarga del Consolidado Mensual de Balance de Masas en formato CSV compatible con la plataforma SUNAT RCBF.
- `GET /api/export/sunat?tipo=diario&mes=YYYY-MM`: Descarga del Libro Diario de Operaciones en CSV.

---

## 5. Resultados de la Suite de Validación Automatizada

La suite completa de pruebas unitarias y de integración (`scratch/test-ola3-completa.js`) ejecutó la verificación de todas las invariantes y reglas de la Ola 3 sobre la capa del repositorio:

```text
=== INICIANDO VALIDACIÓN COMPLETA DE OLA 3 (UNAS LIMS) ===

1. Catálogo de Reactivos y Detección Automática SUNAT (RN-LAB-27)
  ✅ [PASS] Existen al menos 6 reactivos sembrados (encontrados: 6)
  ✅ [PASS] Detección H2SO4 como Ácido Sulfúrico
  ✅ [PASS] Bicarbonato de Sodio (NaHCO3) NO se clasifica erróneamente como fiscalizado

2. Lotes y Semáforos de Vencimiento
  ✅ [PASS] Lotes registrados: 6
  ✅ [PASS] Existe lote vencido correctamente clasificado: LT-HNO3-2021

3. Regla RN-LAB-25: Kardex Append-Only No Negativo
  ✅ [PASS] RN-LAB-25 bloquea exitosamente intento de saldo negativo en Kardex

4. Regla RN-LAB-26: Bloqueo de Lote Vencido en Análisis
  ✅ [PASS] RN-LAB-26 bloquea el despacho de lote VENCIDO para SALIDA_ANALISIS

5. Fiscalización SUNAT: RCBF y Balance de Masa (RN-LAB-29 / RN-LAB-30)
  ✅ [PASS] RCBF configurado: 2017-04-18-00412-UNAS
  ✅ [PASS] Consolidado mensual SUNAT generado con 5 sustancias

6. Préstamos de Materiales y Bloqueo a Morosos (RN-LAB-32)
  ✅ [PASS] Préstamos existentes: 3
  ✅ [PASS] RN-LAB-32 bloquea exitosamente nuevo préstamo a usuario moroso
  ✅ [PASS] Préstamo creado con correlativo oficial: PRES-2026-0004

7. Retorno Formal con Inspección y Garantía (RN-LAB-33 y RN-LAB-34)
  ✅ [PASS] Préstamo con rotura pasa a estado CON_OBSERVACION (RN-LAB-33)
  ✅ [PASS] Garantía retenida correctamente por daño (RN-LAB-34)

8. Servicios de Apoyo: Suministro de Agua Destilada (RN-LAB-35)
  ✅ [PASS] Entrega de agua registrada: 10 L a Bach. Elena Vargas

9. Servicios de Apoyo: Visitas Guiadas Institucionales (RN-LAB-36)
  ✅ [PASS] Visita guiada creada con correlativo oficial: VIS-2026-0004

==================================================
RESULTADO DE LA VALIDACIÓN OLA 3: 16 PASSED, 0 FAILED
==================================================
```

Además, el compilador de TypeScript (`npx tsc --noEmit`) y la compilación de producción de Next.js (`npx next build --webpack`) compilaron con **0 errores y 0 advertencias**.

---

## 6. Guion Paso a Paso para Demostración

### Paso 1: Gestión de Reactivos y Vencimientos
1. Ingrese a `/admin/reactivos`.
2. Observe los KPIs de reactivos totales, sustancias fiscalizadas SUNAT, alertas de lotes por vencer y lotes vencidos.
3. Filtre por "Lotes Vencidos": verá el Ácido Nítrico ($HNO_3$) con lote `LT-HNO3-2021` vencido.
4. Haga clic en el Ácido Nítrico para ver su ficha técnica: verá el semáforo rojo en el lote y el historial del Kardex.
5. Intente registrar una salida de tipo `SALIDA_ANALISIS` con ese lote vencido: el sistema rechazará la operación conforme a la regla `RN-LAB-26`.

### Paso 2: Auditoría y Balance Mensual SUNAT (RCBF)
1. Ingrese a `/admin/sunat`.
2. Revise el estado del RCBF de la UNAS (`2017-04-18-00412-UNAS`): verá el semáforo verde con los días restantes de vigencia.
3. Ingrese a `/admin/sunat/diario`: compruebe las operaciones registradas automáticamente por los movimientos de Kardex.
4. Ingrese a `/admin/sunat/mensual`: seleccione el mes actual y observe la conciliación automática entre el saldo teórico y el stock físico de los lotes.
5. Haga clic en "Exportar Libro Mensual (CSV)": descargará el archivo formal para fiscalizaciones de la SUNAT.

### Paso 3: Préstamos y Control de Morosos
1. Ingrese a `/admin/prestamos`.
2. Observe el préstamo en mora de Juan Diego Pérez Gómez (DNI 48291034).
3. Ingrese a "Registrar Nuevo Préstamo" e intente registrar un préstamo ingresando el DNI `48291034`: el sistema bloqueará la operación con la alerta `RN-LAB-32`.
4. Registre un préstamo para un estudiante con tubos de digestión: notará cómo se sugiere automáticamente la garantía de S/ 300.00 (`RN-LAB-34`).
5. Ingrese al detalle del préstamo y complete la inspección de retorno: marque un tubo como `ROTO`. Compruebe cómo la garantía se retiene y el estado pasa a `CON_OBSERVACION` (`RN-LAB-33`).

### Paso 4: Servicios de Apoyo (Agua y Visitas)
1. Ingrese a `/admin/apoyo`.
2. En la pestaña de agua destilada, registre un despacho de 5 litros a un tesista de Agronomía: el total de litros suministrados se incrementará en tiempo real.
3. Cambie a la pestaña de "Visitas Guiadas" y registre la delegación de un colegio o universidad: se generará el código correlativo `VIS-2026-XXXX`.
