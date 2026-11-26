# 13 — Plan de la Ola 2: Análisis, Resultados, QC, Informes Oficiales y Pagos

> **Documento de diseño y planificación de la Ola 2** para el Laboratorio de Análisis de Suelos, Agua y Ecotoxicología de la **Universidad Nacional Agraria de la Selva (UNAS)**, Tingo María, Huánuco, Perú.  
> Complementa a [`docs/11-plan-ola-1.md`](11-plan-ola-1.md) y [`docs/12-guia-completa-ola-1.md`](12-guia-completa-ola-1.md).

---

## 1. Por qué esta ola y no otra

La **Ola 1** resolvió con éxito la puerta de entrada: personas, instituciones, catálogo de 172 servicios, cotizador con tramos por volumen, recepción física de muestras, etiquetado QR oficial y cadena de custodia inmutable.

Sin embargo, el **negocio central y misional del laboratorio** no es solo recibir muestras: es **analizarlas, procesar los cálculos científicos, certificar la calidad y emitir el Informe de Ensayo oficial** que el agricultor, empresa o tesista necesita para tomar decisiones de fertilización o presentar a entidades reguladoras.

La **Ola 2** transforma las muestras en estado `EN_ANALISIS` en productos científicos validados (`RESULTADO_LISTO` y `ENTREGADA`), cerrando el ciclo comercial y técnico antes de ingresar al control de reactivos e insumos SUNAT (Ola 3).

---

## 2. Alcance de la Ola 2

### 2.1 Qué entra en la Ola 2

| Bloque | Módulo | Valor para el laboratorio |
|---|---|---|
| **Captura de Ensayos** | Planilla analítica de resultados | Registro estructurado de valores crudos por analista, método y muestra. |
| **Motor de Cálculos** | Cálculos químicos y texturales automáticos | Clasificación textural USDA, bifurcación de CIC según pH, CICE, suma de bases, saturación de Al y estimación de N. |
| **Control de Calidad (QC)** | Módulo de duplicados y blancos | Control del error relativo porcentual ($RPD \le 10\%$) por corrida analítica según manual UNAS 2015. |
| **Informe de Ensayo** | Vista oficial imprimible / PDF | Formato idéntico al emitido por la UNAS, con firmas, notas de interpretación (Bajo/Medio/Alto) y sello. |
| **Validación Pública QR** | Endpoint `/validar/[token]` | Cualquier cliente o entidad puede escanear el QR del informe y verificar autenticidad sin revelar datos privados. |
| **Gestión de Pagos** | Registro de voucher y saldos | Registro de abonos al Banco de la Nación, comprobante UNAS y bloqueo de entrega si existe saldo pendiente. |

### 2.2 Qué NO entra (se reserva para olas siguientes)

| Módulo | Ola | Motivo |
|---|---|---|
| Kardex de reactivos, vencimientos y control SUNAT | Ola 3 | Requiere auditoría estricta de almacén y reporte mensual normativo. |
| Préstamo de materiales e instrumentos, agua destilada y visitas | Ola 3 | Procesos complementarios que no detienen el análisis de muestras. |
| Migración a PostgreSQL + Prisma | Ola 4 | `repo.ts` y JSON local permiten iterar el MVP con cero fricción de infraestructura. |
| Pasarela de pago en línea (Visa/Mastercard) | Ola 4 | La UNAS opera formalmente mediante depósito/transferencia a la cuenta corriente del Banco de la Nación. |

---

## 3. Flujo Operativo y Máquina de Estados

### 3.1 Transiciones de Estado en la Ola 2

```mermaid
stateDiagram-v2
    direction LR
    [*] --> EN_ANALISIS: De Ola 1
    EN_ANALISIS --> CAPTURA_RESULTADOS: Técnico asigna parámetros
    CAPTURA_RESULTADOS --> CALCULO_AUTOMATICO: Computa CICE, USDA, etc.
    CALCULO_AUTOMATICO --> QC_VERIFICACION: Evaluación de duplicados/blancos
    QC_VERIFICACION --> REPETICION: RPD > 10% (Falla QC)
    REPETICION --> CAPTURA_RESULTADOS
    QC_VERIFICACION --> RESULTADO_LISTO: Aprobación Jefatura
    RESULTADO_LISTO --> INFORME_EMITIDO: Generación INF-2026-XXXX
    INFORME_EMITIDO --> ENTREGADA: Pago 100% verificado
    ENTREGADA --> [*]
```

---

## 4. Modelo de Datos Delta (Ola 2)

### 4.1 Entidades Nuevas en `src/lib/types.ts`

```typescript
// Interpretación cualitativa estándar agronómica
export type NivelInterpretacion = "MUY_BAJO" | "BAJO" | "MEDIO" | "ALTO" | "MUY_ALTO" | "NORMAL";

// Resultado individual de un parámetro ensayado
export type ResultadoParametro = {
  codigoParametro: string;      // ej. "PH", "MO", "P_DISP", "K_DISP", "ARENA", "LIMO", "ARCILLA"
  nombreParametro: string;      // ej. "pH (1:2.5 en agua)"
  metodo: string;               // ej. "Potenciométrico", "Walkley-Black", "Olsen modificado"
  unidad: string;               // ej. "pH", "%", "ppm", "cmol(+)/kg"
  valorNumerico: number | null; // valor cuantitativo
  valorTexto: string;           // ej. "6.5" o "< 0.01" para límites de detección
  interpretacion?: NivelInterpretacion;
  rangoReferencial?: string;    // ej. "5.5 - 6.5 (Adecuado)"
};

// Resultados calculados automáticamente para suelos
export type CalculosSuelo = {
  // Textura USDA
  porcentajeArena: number | null;
  porcentajeLimo: number | null;
  porcentajeArcilla: number | null;
  claseTextural: string | null;         // ej. "Franco Arcillo Arenoso"
  
  // Complejo de Cambio
  sumaBases: number | null;             // Ca + Mg + K + Na (cmol(+)/kg)
  cice: number | null;                  // Suma de bases + Acidez cambiable (Al + H)
  cic: number | null;                   // CIC a pH 7.0 si pH > 5.5
  saturacionBases: number | null;       // (Suma de bases / CIC o CICE) * 100 (%)
  saturacionAluminio: number | null;    // (Al / CICE) * 100 (%)
  
  // Relaciones Catiónicas
  relacionCaMg: number | null;          // Ca / Mg
  relacionMgK: number | null;           // Mg / K
  relacionCaK: number | null;           // Ca / K
  relacionCaMgK: number | null;         // (Ca + Mg) / K
  
  // Materia Orgánica y Nitrógeno
  carbonoOrganico: number | null;       // MO / 1.724 (%)
  nitrogenoTotalEstimado: number | null;// MO * 0.05 (%)
};

// Registro de corrida analítica de una muestra
export type AnalisisEnsayo = {
  id: string;
  muestraId: string;
  ordenId: string;
  matriz: Matriz;
  analista: string;
  fechaInicio: string;
  fechaFin: string | null;
  estado: "BORRADOR" | "EN_PROCESO" | "COMPLETADO";
  resultados: ResultadoParametro[];
  calculos: CalculosSuelo | null;
  observacionesTecnicas: string;
  createdAt: string;
  updatedAt: string;
};

// Control de Calidad interno (duplicados y blancos)
export type EstadoQC = "APROBADO" | "OBSERVADO" | "RECHAZADO";

export type ControlCalidad = {
  id: string;
  analisisId: string;
  muestraId: string;
  tipo: "DUPLICADO" | "BLANCO" | "ESTANDAR";
  parametro: string;
  valorOriginal: number;
  valorControl: number;
  diferenciaPorcentual: number; // RPD: |V1-V2| / ((V1+V2)/2) * 100
  toleranciaMaxima: number;     // ej. 10.0 (%)
  estado: EstadoQC;
  analista: string;
  fecha: string;
  observaciones: string;
};

// Informe Oficial de Ensayo
export type EstadoInforme = "BORRADOR" | "EMITIDO" | "ANULADO";

export type InformeEnsayo = {
  id: string;
  codigo: string;               // ej. "INF-2026-0001"
  token: string;                // Token para verificación QR pública
  muestraId: string;
  ordenId: string;
  version: number;              // 1, 2, ...
  fechaEmision: string;
  jefeLaboratorio: string;
  analistaResponsable: string;
  estado: EstadoInforme;
  interpretacionGeneral: string;
  recomendaciones: string;
  observaciones: string;
  createdAt: string;
  updatedAt: string;
};

// Registro de pago y comprobante
export type MetodoPago = "BANCO_NACION" | "TRANSFERENCIA" | "EFECTIVO" | "CONVENIO";

export type PagoRegistro = {
  id: string;
  ordenId: string;
  metodo: MetodoPago;
  numeroOperacion: string;       // Nro de voucher o transacción
  banco: string;                 // "Banco de la Nación", "BCP", etc.
  monto: number;                 // S/.
  fechaPago: string;
  tipoComprobante: "BOLETA" | "FACTURA" | "RECIBO_UNAS";
  numeroComprobante: string;
  archivoComprobanteUrl: string;
  registradoPor: string;
  createdAt: string;
};
```

### 4.2 Extensión de `DB` y `normalizar()`

El `DB` consolidado se amplía a:
```typescript
export type DB = {
  // Ola 0 (Inventario)
  bienes: Bien[];
  ambientes: Ambiente[];
  categorias: string[];
  unidades: string[];
  
  // Ola 1 (Clientes y Ventanilla)
  personas: Persona[];
  instituciones: Institucion[];
  servicios: Servicio[];
  ordenes: Orden[];
  muestras: Muestra[];
  eventos: EventoCustodia[];
  
  // Ola 2 (Análisis, QC, Informes, Pagos)
  analisis: AnalisisEnsayo[];
  controlesCalidad: ControlCalidad[];
  informes: InformeEnsayo[];
  pagos: PagoRegistro[];
};
```

---

## 5. Motor de Cálculos Químicos Automáticos (`src/lib/calculos.ts`)

### 5.1 Clasificación Textural USDA

A partir de los porcentajes de Arena ($A$), Limo ($L$) y Arcilla ($Ar$) donde $A + L + Ar = 100\%$, el motor calcula la clase dentro de las 12 categorías oficiales del triángulo textural USDA:

```typescript
export function determinarClaseTextural(arena: number, limo: number, arcilla: number): string {
  if (arcilla >= 40) {
    if (arena >= 45) return "Arcillo Arenoso";
    if (limo >= 40) return "Arcillo Limoso";
    return "Arcilloso";
  }
  if (arcilla >= 27 && arcilla < 40) {
    if (arena >= 20 && arena <= 45) return "Franco Arcilloso";
    if (arena > 45) return "Franco Arcillo Arenoso";
    return "Franco Arcillo Limoso";
  }
  if (limo >= 80 && arcilla < 12) return "Limoso";
  if (limo >= 50 && (arcilla >= 12 && arcilla < 27)) return "Franco Limoso";
  if (arena >= 85 && (limo + 1.5 * arcilla < 15)) return "Arenoso";
  if (arena >= 70 && (limo + 2 * arcilla < 30)) return "Areno Franco";
  if (arcilla >= 7 && arcilla < 27 && limo >= 28 && arena <= 52) return "Franco";
  return "Franco Arenoso";
}
```

### 5.2 Regla de Decisión de CIC según pH

* **Suelos con $\text{pH} > 5.5$:** Se determina la **CIC** por el método del Acetato de Amonio 1N a pH 7.0.
* **Suelos con $\text{pH} \le 5.5$ (Ácidos de Selva Tropical):** Se determina la **CICE (Capacidad de Intercambio Catiónico Efectiva)** mediante la suma de bases cambiables más acidez cambiable ($Al^{3+} + H^+$):
  $$\text{CICE} = Ca^{2+} + Mg^{2+} + K^+ + Na^+ + (Al^{3+} + H^+)$$

### 5.3 Saturación y Toxicidad de Aluminio

* $\% \text{Saturación de Bases} = \left(\frac{\text{Suma de Bases}}{\text{CICE o CIC}}\right) \times 100$
* $\% \text{Saturación de Aluminio} = \left(\frac{Al^{3+}}{\text{CICE}}\right) \times 100$
* **Alerta agronómica:** Si $\% SAl > 20\%$, el sistema genera automáticamente una advertencia de fitotoxicidad para cultivos sensibles como café o cacao.

### 5.4 Conversiones de Materia Orgánica y Nitrógeno

* $\% \text{Carbono Orgánico} = \frac{\% MO}{1.724}$ (Factor de Van Bemmelen)
* $\% \text{Nitrógeno Total Estimado} = \% MO \times 0.05$

---

## 6. Control de Calidad (QC) y Criterios de Aceptación

1. **Frecuencia:** 1 blanco y 1 duplicado cada 20 a 30 muestras ensayadas.
2. **Fórmula de Duplicados (RPD):**
   $$RPD = \frac{|V_1 - V_2|}{(V_1 + V_2) / 2} \times 100$$
3. **Criterio de Tolerancia:**
   * $RPD \le 10\%$: **APROBADO** (Luz verde).
   * $10\% < RPD \le 15\%$: **OBSERVADO** (Requiere justificación técnica del analista).
   * $RPD > 15\%$: **RECHAZADO** (Obliga a repetición del ensayo; bloquea la emisión del informe).

---

## 7. Reglas de Negocio de la Ola 2

| ID | Regla | Origen |
|---|---|---|
| **RN-LAB-13** | **Trazabilidad de Ensayo:** Ningún resultado se guarda sin muestra asociada, método analítico, analista responsable y fecha de ensayo. | RF-LAB-20 |
| **RN-LAB-14** | **Bifurcación de CIC:** Si pH > 5.5 se reporta CIC a pH 7.0; si pH $\le$ 5.5 se reporta CICE por acidez cambiable. | Documento 10 §4.3 |
| **RN-LAB-15** | **Consistencia Textural:** Arena + Limo + Arcilla debe sumar exactamente $100 \pm 1\%$ para calcular la clase textural USDA. | Manual UNAS 2015 |
| **RN-LAB-16** | **Cálculo de CICE:** $\text{CICE} = Ca + Mg + K + Na + (Al + H)$. | Manual UNAS 2015 |
| **RN-LAB-17** | **Alerta de Toxicidad:** Saturación de Al $> 20\%$ genera alerta agronómica obligatoria en el informe. | Guía de Suelos MINAM |
| **RN-LAB-18** | **Tolerancia QC:** Duplicados con RPD $> 10\%$ son observados; RPD $> 15\%$ son rechazados. | UNAS 2015 §QC |
| **RN-LAB-19** | **Bloqueo por QC:** No se puede emitir el informe oficial si el análisis tiene un QC en estado `RECHAZADO`. | RF-LAB-24 |
| **RN-LAB-20** | **Bloqueo por Pago:** No se puede entregar el informe oficial (`ENTREGADA`) si la orden tiene saldo pendiente $> 0$, salvo convenio. | RF-LAB-15 |
| **RN-LAB-21** | **Inmutabilidad de Informes:** Una vez emitido (`EMITIDO`), el informe se congela; toda corrección requiere una nueva versión (`v2`). | RF-LAB-26 |
| **RN-LAB-22** | **Validación Pública QR:** La URL `/validar/[token]` solo certifica validez oficial y metadatos públicos; no expone DNI ni datos privados. | RF-LAB-25 |
| **RN-LAB-23** | **Custodia de Resultados:** La aprobación de resultados registra automáticamente el evento en la cadena de custodia inmutable. | RN-LAB-09 |
| **RN-LAB-24** | **Código Oficial de Informe:** Formato correlativo anual único `INF-2026-XXXX`. | Estándar UNAS |

---

## 8. Historias de Usuario (Ola 2)

### US-09 — Captura de Resultados Analíticos
**Como** analista de laboratorio  
**Quiero** ingresar los resultados de los parámetros solicitados para una muestra  
**Para** que queden registrados con su método y trazabilidad.  
* **Criterio 1:** La planilla solo carga los parámetros correspondientes a los servicios contratados en la muestra.
* **Criterio 2:** Permite guardar en borrador (`EN_PROCESO`) y validar antes de finalizar.

### US-10 — Motor de Cálculos Químicos y Texturales
**Como** técnico de laboratorio  
**Quiero** que el sistema calcule automáticamente la clase textural, CICE, saturaciones y relaciones catiónicas  
**Para** no cometer errores de cálculo manual en calculadoras o Excel externos.  
* **Criterio 1:** Si se ingresan Arena, Limo y Arcilla, la clase textural USDA se calcula en tiempo real.
* **Criterio 2:** La CICE y la saturación de bases y aluminio se actualizan automáticamente al ingresar bases y acidez.

### US-11 — Registro y Validación de Control de Calidad (QC)
**Como** responsable técnico  
**Quiero** registrar duplicados analíticos y evaluar su error relativo porcentual (RPD)  
**Para** garantizar la precisión de los ensayos.  
* **Criterio 1:** El sistema calcula automáticamente el % RPD entre muestra original y duplicado.
* **Criterio 2:** Si $RPD > 10\%$, el estado pasa a `OBSERVADO` o `RECHAZADO` impidiendo la emisión directa.

### US-12 — Generación de Informe de Ensayo Oficial (Imprimible / PDF)
**Como** jefe de laboratorio  
**Quiero** emitir el Informe de Ensayo oficial con membrete de la UNAS, tablas estructuradas, firmas y QR  
**Para** entregar un documento formal y con validez institucional al cliente.  
* **Criterio 1:** Estilo visual idéntico al formato oficial del laboratorio de la UNAS.
* **Criterio 2:** Incluye tabla de resultados, interpretación cualitativa (Bajo/Medio/Alto) y botón de impresión limpia en PDF.

### US-13 — Verificación Pública de Autenticidad vía QR
**Como** tercero o entidad externa (ej. banco, cooperativa, certificadora)  
**Quiero** escanear el QR del informe físico  
**Para** certificar que el informe fue emitido oficialmente por la UNAS y no ha sido adulterado.  
* **Criterio 1:** Resuelve en `/validar/[token]`.
* **Criterio 2:** Muestra confirmación de validez, código de informe, muestra, fecha y laboratorio emisor, sin revelar datos personales sensibles.

### US-14 — Registro de Pago y Control de Entrega
**Como** personal de ventanilla  
**Quiero** registrar el voucher de depósito del Banco de la Nación y el comprobante institucional  
**Para** saldar la cuenta y autorizar la entrega de resultados al cliente.  
* **Criterio 1:** Registra banco, nro de operación, monto y comprobante.
* **Criterio 2:** Si el saldo restante es cero, habilita el botón de entrega física/digital de la muestra e informe.

---

## 9. Plan de Sprints para la Ola 2

| Sprint | Enfoque | Entregables Principales | Verificación |
|---|---|---|---|
| **S0** | **Tipos, Modelo Delta y Normalización** | Extensión de `src/lib/types.ts` con `AnalisisEnsayo`, `CalculosSuelo`, `ControlCalidad`, `InformeEnsayo`, `PagoRegistro`. `normalizar()` en `db.ts`. Catálogo base de parámetros. | `npx tsc --noEmit` verde. |
| **S1** | **Planilla de Captura de Resultados** | Vista `/admin/analisis`, formulario `/admin/analisis/[muestraId]`, pre-llenado de servicios, guardado de borrador y finalización. | Captura exitosa en `db.json`. |
| **S2** | **Motor de Cálculos Automáticos** | `src/lib/calculos.ts` con Triángulo USDA, CICE, saturación de bases/aluminio, relaciones catiónicas y rangos agronómicos. Integración en UI. | Pruebas de cálculo con casos reales. |
| **S3** | **Control de Calidad (QC) y Supervisión** | Registro de duplicados y blancos, semáforo de tolerancia RPD ($\le 10\%$), validación de jefatura y cambio a `RESULTADO_LISTO`. | Bloqueo de emisión en fallas de QC. |
| **S4** | **Informe Oficial (PDF), QR y Pagos** | Vista de informe `/admin/informes/[id]` (estilo UNAS/Celia Cruz), ruta `/validar/[token]`, registro de voucher en `/admin/ordenes/[id]`, entrega y QA final. | Flujo de ensayo a informe verificado. |

---

## 10. Definition of Done (DoD) de la Ola 2

1. **Tipado Estricto:** Cero errores en `npx tsc --noEmit`.
2. **Idempotencia:** `db.json` se normaliza automáticamente sin pérdida de datos anteriores.
3. **Fórmulas Validadas:** Textura USDA y CICE calculadas con exactitud matemática comprobada contra casos de prueba.
4. **Impresión Profesional:** El informe se imprime en papel A4 o PDF respetando márgenes institucionales y corte de página limpio.
5. **Cadena de Custodia:** Cada avance de estado (análisis, validación QC, emisión de informe, entrega) deja un rastro histórico inmutable.
