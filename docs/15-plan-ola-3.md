# 15 — Plan de la Ola 3: Reactivos, Kardex de Stock, Fiscalización SUNAT, Préstamos y Servicios de Apoyo

> **Documento de diseño y planificación de la Ola 3** para el Laboratorio de Análisis de Suelos, Agua y Ecotoxicología de la **Universidad Nacional Agraria de la Selva (UNAS)**, Tingo María, Huánuco, Perú.  
> Complementa a [`docs/11-plan-ola-1.md`](11-plan-ola-1.md) (Recepción y Muestras) y [`docs/13-plan-ola-2.md`](13-plan-ola-2.md) (Ensayos, Cálculos, QC e Informes).

---

## 1. Por qué esta ola y contexto institucional

Tras haber implementado con éxito:
1. **Ola 1 (Plano Comercial y Recepción)**: Clientes con DNI/RUC, catálogo de 172 servicios en 5 matrices, cotizador con tramos por volumen, recepción de muestras, etiquetado QR y cadena de custodia.
2. **Ola 2 (Plano Técnico y Financiero)**: Planillas analíticas por matriz, motor de cálculos automáticos (12 clases USDA balance 100±2%, CICE vs. CIC 7.0, %SB, %SAl con alerta de toxicidad), control de calidad QC ($RPD \le 10\%$), informes oficiales UNAS A4/PDF (`INF-2026-XXXX`), portal QR de validación pública (Ley 29733) y caja con amortización Banco de la Nación.

La **Ola 3 ataca el plano logístico, la seguridad operativa y el mayor riesgo legal del laboratorio**:
- **Almacén de Reactivos y Vencimientos**: El archivo `SISTEMATIZACION 2022.xlsx` reveló **433 envases de reactivos químicos** (165 códigos únicos), con un **65% sin fecha de vencimiento** (283 envases con `NO INDICA`) y frascos vencidos desde 2017. Actualmente no existe un kardex real de entradas y salidas; solo hay un conteo estático de envases.
- **Fiscalización SUNAT (RCBF)**: El laboratorio maneja sustancias químicas estrictamente fiscalizadas bajo el **Decreto Supremo N° 268-2019-EF** (Ácido sulfúrico, ácido clorhídrico, ácido nítrico, permanganato de potasio, hidróxido de sodio, solventes) y el **Decreto Legislativo N° 1103** (Cianuro de sodio, cianuro de potasio, mercurio). El hallazgo crítico documental reveló que varias de estas sustancias **no estaban marcadas en el inventario actual**, exponiendo a la UNAS a la **suspensión del Registro para el Control de Bienes Fiscalizados (RCBF)** y multas graves por no llevar el registro diario de operaciones exigido por la Resolución de Superintendencia N° 255-2013/SUNAT.
- **Préstamos de Materiales e Instrumentos de Vidrio**: Tesistas y docentes solicitan probetas, matraces, balanzas y potenciómetros mediante el `FORMATO DE PRESTAMO DE MATERIALES E INSTRUMENTOS.xlsx`. Actualmente no existe registro formal de devolución, no se audita el estado del bien al retornar, no hay sanciones por demoras y el material roto no se descuenta.
- **Servicios de Apoyo (Agua Destilada y Visitas)**: Registro de litros de agua destilada abastecida y registro institucional de visitas guiadas de colegios e institutos.

---

## 2. Alcance Detallado de la Ola 3

### 2.1 Qué entra en la Ola 3

| Bloque | Módulo | Valor para la UNAS y el Laboratorio |
|---|---|---|
| **Catálogo de Reactivos** | Maestro de reactivos y lotes | 433 reactivos mapeados con `CODLAB`, fórmula química, grado analítico/técnico, ubicación en vitrina y stock mínimo. |
| **Kardex de Stock** | Kardex append-only por movimiento | Registro de entradas por compra, salidas por análisis de muestras, salidas por docencia y ajustes por merma. Saldo calculado e inmutable. |
| **Alertas de Vencimiento** | Semáforo de vigencia de lotes | Semáforo visual (Verde >90d, Amarillo 30-90d, Rojo <30d, Púrpura Vencido) y candado que impide usar reactivos vencidos en los ensayos. |
| **Fiscalización SUNAT** | Módulo normativo RCBF | Detección automática de sustancias controladas según DS 268-2019-EF y DL 1103 por fórmula/nombre, registro diario de operaciones y consolidado mensual exportable para SUNAT. |
| **Alerta RCBF** | Vigencia institucional del registro | Alerta de vencimiento del registro bienal (2 años) ante SUNAT para programar la renovación con 60 días de anticipación. |
| **Préstamos con Devolución** | Préstamo de material de vidrio y equipos | Registro de salida a tesistas con DNI/facultad, fecha pactada de retorno, garantía de tubos (S/ 300) y registro formal de devolución con inspección de condición (íntegro/roto). |
| **Agua Destilada** | Control de abastecimiento | Registro de consumo en litros por área, facultad o usuario externo con balance volumétrico. |
| **Visitas Guiadas** | Registro de delegaciones institucionales | Registro de colegios, institutos y universidades visitantes (cabecera de institución + lista de participantes). |
| **Reportes Logísticos** | Tablero y exportaciones CSV | Indicadores de stock crítico, consumo de químicos fiscalizados del mes y préstamos vencidos en mora. |

### 2.2 Qué NO entra en la Ola 3 (se reserva para la Ola 4)

| Módulo | Ola | Motivo |
|---|---|---|
| Migración a PostgreSQL + Prisma ORM | Ola 4 | La capa `repo.ts` y persistencia JSON permiten iterar rápido sin fricción de despliegue antes de consolidar la base de datos relacional definitiva. |
| Autenticación de producción con Argon2id | Ola 4 | El esquema RBAC demo cubre plenamente las validaciones funcionales; se reemplazará junto con Auth.js en producción. |
| Pasarela de pagos Visa/Mastercard | Ola 4 | La UNAS opera exclusivamente mediante depósito/transferencia a la cuenta corriente institucional del Banco de la Nación. |

---

## 3. Modelo de Datos Delta (Ola 3)

Se agregan las siguientes entidades a `src/lib/types.ts` y a la base consolidada `DB`:

```typescript
// ==========================================
// Módulo de Reactivos y Kardex
// ==========================================

export type GradoReactivo = "ANALITICO_ACS" | "TECNICO" | "PURO" | "PATRON_PRIMARIO" | "OTRO";

export type Reactivo = {
  id: string;
  codLab: string;                 // ej. "REA-001" o código interno del laboratorio
  nombreQuimico: string;          // ej. "Ácido Sulfúrico"
  formulaQuimica: string;         // ej. "H2SO4"
  numeroCAS?: string;             // ej. "7664-93-9"
  grado: GradoReactivo;
  marcaFabricante: string;        // ej. "Merck", "Sigma-Aldrich", "Fermont"
  presentacion: string;           // ej. "Frasco x 1 L", "Frasco x 500 g"
  unidadMedida: string;           // "L", "mL", "kg", "g"
  ubicacionAlmacen: string;       // ej. "Vitrina de Ácidos - Estante 2"
  stockMinimoSeguridad: number;
  esFiscalizadoSUNAT: boolean;
  normaFiscalizacion?: "DS_268" | "DL_1103" | "NINGUNA";
  hojaSeguridadUrl?: string;      // MSDS / FDS
  observaciones?: string;
  createdAt: string;
  updatedAt: string;
};

export type EstadoLote = "VIGENTE" | "POR_VENCER" | "VENCIDO" | "AGOTADO";

export type LoteReactivo = {
  id: string;
  reactivoId: string;
  numeroLote: string;             // ej. "LT-2024-8841"
  fechaIngreso: string;
  fechaVencimiento: string | null;// Si es null, indica "NO INDICA" (observado)
  cantidadInicial: number;
  cantidadDisponible: number;
  unidadMedida: string;
  costoUnitario?: number;
  proveedor?: string;
  estado: EstadoLote;
  createdAt: string;
};

export type TipoMovimientoKardex =
  | "ENTRADA_COMPRA"
  | "ENTRADA_AJUSTE"
  | "SALIDA_ANALISIS"
  | "SALIDA_DOCENCIA"
  | "SALIDA_PRESTAMO"
  | "SALIDA_MERMA"
  | "BAJA_VENCIMIENTO";

export type MovimientoKardex = {
  id: string;
  reactivoId: string;
  loteId: string;
  tipo: TipoMovimientoKardex;
  cantidad: number;               // Positivo (la resta se deduce del tipo)
  saldoResultante: number;        // Saldo posterior al movimiento (inmutable)
  unidadMedida: string;
  motivo: string;
  muestraId?: string;             // Si la salida fue para un ensayo analítico
  analisisId?: string;
  prestamoId?: string;
  responsable: string;            // Analista o técnico que ejecuta
  fecha: string;
  createdAt: string;
};

// ==========================================
// Módulo de Fiscalización SUNAT (RCBF)
// ==========================================

export type TipoOperacionSUNAT = "INGRESO" | "CONSUMO_ANALISIS" | "CONSUMO_DOCENCIA" | "MERMA" | "DEVOLUCION";

export type RegistroOperacionSUNAT = {
  id: string;
  fechaOperacion: string;         // YYYY-MM-DD
  reactivoId: string;
  loteId: string;
  sustanciaNombre: string;        // Denominación oficial según DS 268 / DL 1103
  tipoOperacion: TipoOperacionSUNAT;
  cantidad: number;
  unidadMedida: "kg" | "L";
  referenciaDocumental: string;   // ej. "Guía Remisión 001-4421" o "Muestra M-SUE-2026-0001"
  usuarioResponsable: string;     // Técnico o analista con DNI
  declaradoMensual: boolean;
  mesDeclaracion?: string;        // ej. "2026-11"
  observaciones?: string;
  createdAt: string;
};

// ==========================================
// Módulo de Préstamos de Materiales y Equipos
// ==========================================

export type EstadoPrestamo = "ACTIVO" | "DEVUELTO" | "VENCIDO" | "CON_OBSERVACION";
export type CondicionBien = "BUENO" | "REGULAR" | "DETERIORADO" | "ROTO";

export type ItemPrestamo = {
  bienId?: string;
  nombreItem: string;             // ej. "Matraz Erlenmeyer 250 mL", "Balanza de precisión"
  cantidad: number;
  condicionSalida: CondicionBien;
  condicionRetorno?: CondicionBien;
  observaciones?: string;
};

export type PrestamoMaterial = {
  id: string;
  codigo: string;                 // ej. "PRES-2026-0001"
  solicitanteDni: string;
  solicitanteNombre: string;
  tipoUsuario: "ESTUDIANTE" | "TESISTA" | "DOCENTE" | "INVESTIGADOR";
  facultad: string;               // ej. "Agronomía", "Recursos Naturales Renovables"
  cursoOProyecto: string;         // ej. "Edafología Avanzada", "Tesis Cacao"
  items: ItemPrestamo[];
  fechaPrestamo: string;
  fechaDevolucionPactada: string;
  fechaDevolucionReal?: string;
  garantiaMonto?: number;         // ej. 300 S/ para tubos de ensayo
  garantiaDevuelta?: boolean;
  estado: EstadoPrestamo;
  entregadoPor: string;
  recibidoPor?: string;
  observacionesSalida?: string;
  observacionesRetorno?: string;
  createdAt: string;
  updatedAt: string;
};

// ==========================================
// Módulo de Servicios de Apoyo
// ==========================================

export type RegistroAguaDestilada = {
  id: string;
  fecha: string;
  solicitanteDni: string;
  solicitanteNombre: string;
  facultadOArea: string;
  cursoOProyecto: string;
  cantidadLitros: number;
  motivoUso: string;
  despachadoPor: string;
  createdAt: string;
};

export type ParticipanteVisita = {
  dni: string;
  nombresApellidos: string;
  correoOpcional?: string;
};

export type VisitaGuiada = {
  id: string;
  codigo: string;                 // ej. "VIS-2026-0001"
  institucionNombre: string;      // ej. "I.E. Gómez Arias Dávila", "UNPRG Lambayeque"
  tipoInstitucion: "COLEGIO" | "INSTITUTO" | "UNIVERSIDAD" | "ASOCIACION";
  fechaVisita: string;
  numeroVisitantes: number;
  motivo: string;                 // ej. "Orientación vocacional", "Pasantía académica"
  docenteOResponsableVisita: string;
  responsableLaboratorio: string;
  participantes?: ParticipanteVisita[];
  observaciones?: string;
  createdAt: string;
};
```

---

## 4. Reglas de Negocio de la Ola 3 (`RN-LAB-25` a `RN-LAB-36`)

| Código | Regla de Negocio | Criterio de Implementación |
|---|---|---|
| `RN-LAB-25` | **Kardex Inmutable y Saldo No Editable**: El saldo no se tipea a mano; se computa mediante la suma algebraica de movimientos. No se admiten saldos negativos. | En `registrarMovimientoKardex()`, si $\text{saldo} - \text{cantidad} < 0$, se rechaza la operación. |
| `RN-LAB-26` | **Semáforo y Bloqueo de Reactivos Vencidos**: Verde ($> 90$ días), Amarillo ($30-90$ días), Rojo ($< 30$ días), Púrpura (Vencido). Si un reactivo está vencido, se bloquea su asignación en ensayos analíticos. | `validarReactivoParaEnsayo()` verifica `fechaVencimiento >= hoy`. |
| `RN-LAB-27` | **Detección Automática de Insumos SUNAT**: Si la fórmula química o nombre coincide con la lista del DS 268-2019-EF o DL 1103, se marca automáticamente como `esFiscalizadoSUNAT = true`. | Función `detectarSustanciaFiscalizada(formula, nombre)` ejecutada al crear o editar reactivo. |
| `RN-LAB-28` | **Registro Diario Obligatorio SUNAT**: Toda entrada, consumo analítico o merma de un bien fiscalizado genera en la misma transacción un `RegistroOperacionSUNAT` con usuario y comprobante/muestra. | Hook automático en `registrarMovimientoKardex()` para bienes fiscalizados. |
| `RN-LAB-29` | **Consolidado Mensual SUNAT (RS 255-2013/SUNAT)**: El sistema consolida mensualmente: Saldo Inicial $+$ Ingresos $-$ Egresos $=$ Saldo Final, exportable en CSV normalizado. | Módulo `/admin/sunat/mensual` con exportador CSV. |
| `RN-LAB-30` | **Alerta Preventiva de Vigencia del RCBF**: La inscripción en el RCBF tiene vigencia legal de 2 años. El sistema emite alertas visuales a los 60 y 30 días previos a la expiración. | Widget en el dashboard con cálculo respecto a la fecha de renovación. |
| `RN-LAB-31` | **Trazabilidad de Préstamos Bidireccional**: No se puede registrar un préstamo sin fecha de devolución prevista. La devolución exige inspección física del estado del bien. | `registrarDevolucionPrestamoAction` con campo obligatorio `condicionRetorno`. |
| `RN-LAB-32` | **Bloqueo a Morosos de Préstamos**: Si un usuario tiene un préstamo en estado `VENCIDO` (fecha pactada superada sin devolver), el sistema bloquea nuevos préstamos a su DNI. | Validación previa en `crearPrestamoAction`. |
| `RN-LAB-33` | **Control de Material Roto**: Si un bien de vidrio prestado se devuelve como `ROTO`, el sistema descuenta automáticamente la cantidad del inventario de bienes y registra la baja. | Generación automática de baja por deterioro en `Bien.historial`. |
| `RN-LAB-34` | **Control de Garantía Económica (Tubos)**: Préstamos de tubos de ensayo exigen registrar monto de garantía (S/ 300) y confirmación de liberación solo tras devolver el 100% íntegro. | Campos `garantiaMonto` y `garantiaDevuelta`. |
| `RN-LAB-35` | **Registro de Abastecimiento de Agua Destilada**: Toda entrega de agua destilada descuenta del volumen acumulado producido por los destiladores del laboratorio. | Contador en `/admin/agua-destilada`. |
| `RN-LAB-36` | **Estructura Institucional de Visitas Guiadas**: Las visitas se registran como eventos colectivos con institución, número total de asistentes y responsable acreditado. | Modelo `VisitaGuiada` con código correlativo `VIS-2026-XXXX`. |

---

## 5. Plan de Sprints para la Ola 3

```mermaid
flowchart TD
    S0["Sprint S0: Modelos, Tipos, Catálogo SUNAT y Seed"] --> S1["Sprint S1: Reactivos, Lotes, Kardex y Vencimientos"]
    S1 --> S2["Sprint S2: Módulo Normativo y Fiscalización SUNAT"]
    S2 --> S3["Sprint S3: Préstamos con Devolución y Garantías"]
    S3 --> S4["Sprint S4: Agua Destilada, Visitas y Tablero Logístico"]
    S4 --> DOD["Cierre y Verificación Total (TSC + Build + Docs)"]
```

---

### 🚀 Sprint S0 — Modelos de Datos, Tipos TypeScript, Catálogo Normativo y Normalización
- **Objetivo**: Establecer los tipos TypeScript y catálogos normativos oficiales de reactivos, sustancias fiscalizadas SUNAT, préstamos y servicios de apoyo, con migración idempotente de la base JSON.
- **Tareas**:
  1. Extender `src/lib/types.ts` con `Reactivo`, `LoteReactivo`, `MovimientoKardex`, `RegistroOperacionSUNAT`, `PrestamoMaterial`, `RegistroAguaDestilada`, `VisitaGuiada` y sus constantes asociadas.
  2. Crear en `src/lib/sunat-catalogo.ts` el catálogo normativo oficial del **DS 268-2019-EF** (34 sustancias químicas) y **DL 1103** (Cianuros y Mercurio) con sinónimos, fórmulas químicas y reglas de detección automática.
  3. Actualizar `src/lib/db.ts` para normalizar las nuevas colecciones (`reactivos`, `lotesReactivos`, `kardex`, `operacionesSUNAT`, `prestamos`, `aguaDestilada`, `visitasGuiadas`).
  4. Extender `src/lib/seed.ts` con datos representativos del Excel `SISTEMATIZACION 2022.xlsx`:
     - Ácido Sulfúrico ($H_2SO_4$) con lote vigente y fiscalizado SUNAT.
     - Ácido Nítrico ($HNO_3$) detectado automáticamente como fiscalizado.
     - Cianuro de Sodio ($NaCN$) detectado bajo DL 1103.
     - Reactivo con vencimiento histórico (2022) para verificar el semáforo y bloqueo.
  5. Extender `src/lib/repo.ts` con las operaciones CRUD y validaciones de invariantes de negocio.
- **Entregable**: Modelos completos, seed cargado y `npx tsc --noEmit` en 0 errores.

---

### 🧪 Sprint S1 — Catálogo de Reactivos, Lotes, Kardex de Stock y Alertas de Vencimiento
- **Objetivo**: Implementar la gestión completa de reactivos químicos, frascos/lotes, control de vencimiento preventivo y kardex de movimientos.
- **Tareas**:
  1. Desarrollar la vista maestra `/admin/reactivos`:
     - Tarjetas KPI: Reactivos Totales, Lotes Activos, Reactivos Vencidos / Por Vencer, Fiscalizados SUNAT.
     - Filtros por grado, ubicación (vitrina de ácidos, estantes), estado de vencimiento y buscador por nombre o fórmula.
  2. Desarrollar la ficha del reactivo `/admin/reactivos/[id]`:
     - Datos técnicos, fórmula, peso molecular, CAS, hoja de seguridad MSDS y ubicación física.
     - Lista de lotes con fechas de vencimiento y semáforo visual.
     - Historial de movimientos de kardex asociados al reactivo.
  3. Desarrollar el formulario de registro de movimiento de kardex `/admin/reactivos/kardex`:
     - Modal o página para registrar entradas (compras/donaciones) y salidas (análisis, docencia, merma o baja por vencimiento).
     - Validación estricta que impide saldo negativo (`RN-LAB-25`).
  4. Implementar el candado de reactivo vencido (`RN-LAB-26`): alerta y bloqueo si se intenta seleccionar un lote vencido.
- **Entregable**: Interfaz interactiva de reactivos, kardex operativo y alertas de vencimiento funcionales.

---

### ⚖️ Sprint S2 — Módulo Normativo y Fiscalización SUNAT (RCBF)
- **Objetivo**: Implementar el cumplimiento estricto del Registro para el Control de Bienes Fiscalizados (RCBF), registro diario de operaciones y reporte consolidado mensual para SUNAT.
- **Tareas**:
  1. Desarrollar el panel de fiscalización `/admin/sunat`:
     - Resumen del estado legal del RCBF (fecha de vencimiento institucional, cuenta regresiva y semáforo de renovación).
     - Lista de sustancias fiscalizadas en posesión del laboratorio con stock actual en kg/L.
  2. Implementar el **Libro Diario de Operaciones SUNAT** (`/admin/sunat/diario`):
     - Registro cronológico inmutable de entradas y salidas de químicos fiscalizados.
     - Generación automática de operaciones SUNAT al registrar consumos analíticos en ensayos de muestras (`RN-LAB-28`).
     - Formulario para registrar ingresos por compra institucional (con factura y guía de remisión) o mermas justificadas.
  3. Desarrollar el **Consolidado Mensual Oficial** (`/admin/sunat/mensual`):
     - Cálculo de saldo inicial, ingresos del mes, egresos del mes y saldo final por sustancia.
     - Botón de descarga en formato CSV normalizado para declaración en el portal SUNAT (`RN-LAB-29`).
- **Entregable**: Módulo SUNAT operativo, registro diario automatizado y exportador mensual funcional.

---

### 🤝 Sprint S3 — Préstamos de Materiales e Instrumentos de Vidrio
- **Objetivo**: Digitalizar el flujo de préstamos a tesistas, estudiantes y docentes con control bidireccional, garantías y penalización por mora.
- **Tareas**:
  1. Desarrollar el tablero de préstamos `/admin/prestamos`:
     - Métricas: Préstamos Activos, Préstamos Vencidos (en mora), Materiales Prestados, Garantías en Custodia.
     - Pestañas por estado: Activos, Vencidos, Devueltos.
  2. Desarrollar el formulario de nuevo préstamo `/admin/prestamos/nuevo`:
     - Selección de solicitante (por DNI), facultad, escuela y curso/tesis.
     - Selector múltiple de bienes o materiales con cantidad y estado de salida (`BUENO`, `REGULAR`).
     - Registro de garantía económica (ej. S/ 300 para tubos) si aplica.
     - Fecha prevista de retorno obligatoria.
     - Validación preventiva: bloqueo si el solicitante ya tiene un préstamo vencido (`RN-LAB-32`).
  3. Desarrollar la ficha y retorno del préstamo `/admin/prestamos/[id]`:
     - Registro formal de devolución con inspección de condición (`BUENO`, `REGULAR`, `DETERIORADO`, `ROTO`).
     - Si el material se reporta como `ROTO`, descuento automático del inventario de bienes (`RN-LAB-33`).
     - Confirmación de devolución de garantía económica (`RN-LAB-34`).
- **Entregable**: Módulo de préstamos con control de salida, retorno, garantías y auditoría de roturas.

---

### 💧 Sprint S4 — Agua Destilada, Visitas Guiadas y Tablero Logístico Integral
- **Objetivo**: Incorporar los registros operativos de agua destilada y visitas institucionales, culminando con la integración del tablero de mandos logístico y exportaciones generales.
- **Tareas**:
  1. Desarrollar `/admin/agua-destilada`:
     - Registro de despachos en litros (fecha, solicitante, facultad, volumen y uso).
     - Indicador acumulado de litros suministrados por mes.
  2. Desarrollar `/admin/visitas`:
     - Registro de visitas institucionales guiadas (`VIS-2026-XXXX`).
     - Institución de origen, número de asistentes, docente responsable y lista de participantes.
  3. Integrar el menú general de navegación (`src/components/admin-nav.tsx`) con los enlaces a Reactivos, SUNAT, Préstamos y Servicios de Apoyo.
  4. Habilitar exportaciones CSV para Kardex, Declaración SUNAT, Préstamos y Visitas.
  5. Ejecutar batería de pruebas integrales:
     - `npx tsc --noEmit` (0 errores).
     - `next build --webpack` (todas las rutas compiladas con éxito).
     - Documentar la guía completa de la Ola 3 en `docs/16-guia-completa-ola-3.md`.
- **Entregable**: Ola 3 completa, probada, sin errores y documentada para demostración.

---

## 6. Criterios de Aceptación Globales (DoD - Definition of Done)

1. **Cumplimiento Normativo SUNAT**: El sistema detecta automáticamente las sustancias fiscalizadas según DS 268-2019-EF y DL 1103; genera el libro diario de operaciones y exporta el consolidado mensual sin requerir cálculos manuales en Excel.
2. **Kardex Inviolable**: Toda salida o ingreso de reactivos altera el saldo de forma atómica e inmutable, impidiendo saldos negativos.
3. **Control de Vencimientos**: El semáforo visual advierte a tiempo sobre lotes próximos a expirar e impide terminantemente el uso de reactivos vencidos en los análisis.
4. **Cierre de Ciclo en Préstamos**: Ningún préstamo queda "en el aire"; existe registro de devolución con verificación de estado del bien, descuento automático si se rompe y liberación de garantía.
5. **Calidad de Software**: Cero errores de compilación TypeScript (`tsc`), compilación Next.js limpia (`next build`) y persistencia sincronizada con `data/db.json`.
