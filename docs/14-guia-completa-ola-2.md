# 14 — Guía Completa de la Ola 2: Ensayos, Cálculos, Control de Calidad, Informes Oficiales UNAS y Pagos

Este documento describe la arquitectura, reglas de negocio, modelos de datos, rutas del sistema y el **guion de demostración paso a paso** de la **Ola 2** del LIMS para el **Laboratorio de Análisis de Suelos, Agua y Ecotoxicología** de la **Universidad Nacional Agraria de la Selva (UNAS)**, Tingo María, Huánuco, Perú.

---

## 1. Resumen Ejecutivo de la Ola 2

La **Ola 2** completa el núcleo técnico-analítico y financiero del laboratorio. Tras la recepción de muestras y cotización realizadas en la Ola 1, la Ola 2 permite:
1. **Captura técnica de resultados analíticos**: Planillas digitales por matriz con autocompletado inteligente de parámetros según los servicios contratados (ej. `SUE-01`, `SUE-04`).
2. **Motor automatizado de cálculos agronómicos**: Clasificación textural USDA con validación estricta de suma $100 \pm 2\%$, bifurcación de CIC/CICE según pH (suelos tropicales ácidos), suma de bases, saturación de bases y aluminio con alerta de fitotoxicidad, relaciones catiónicas e interpretación agroquímica automática.
3. **Control de Calidad (QC) y Supervisión**: Verificación de duplicados analíticos mediante Diferencia Porcentual Relativa ($RPD \le 10\%$ aprobado, $10-15\%$ observado, $> 15\%$ rechazado) y panel de aprobación con firma de Jefatura.
4. **Emisión de Informes Oficiales UNAS**: Formato institucional oficial A4 (`INF-2026-XXXX`) listo para imprimir o guardar en PDF, con interpretación agronómica, firmas digitales y código QR de validación pública (`/validar/[token]`) garantizando protección de datos personales (Ley N° 29733).
5. **Caja y Control de Entrega**: Registro de vouchers y boletas/recibos UNAS del Banco de la Nación, amortización automática del saldo de la orden y validación estricta de saldo cero antes de la entrega final de la muestra (`RN-LAB-20`).

---

## 2. Mapa de Rutas del Sistema (Ola 2)

| Ruta | Acceso | Descripción |
|---|---|---|
| `/admin/analisis` | Analista / Admin | Tablero general de ensayos con KPIs por estado, filtros de búsqueda y filtrado por matriz |
| `/admin/analisis/[id]` | Analista / Admin | Planilla técnica de resultados, recálculo agronómico interactivo y panel de duplicados QC |
| `/admin/informes` | Analista / Admin | Registro y búsqueda de informes oficiales emitidos y en borrador |
| `/admin/informes/[id]` | Analista / Admin | Vista oficial del Informe de Ensayo A4 (diseño UNAS con sellos, resultados, textura, recomendaciones y QR) |
| `/validar/[token]` | **Público** | Portal de autenticidad institucional vía escaneo de QR (muestra autenticidad sin revelar datos personales) |
| `/admin/ordenes/[id]` | Admin / Recepción | Registro de vouchers bancarios, amortización de saldo y trazabilidad de comprobantes |
| `/admin/muestras/[id]` | Admin / Analista | Custodia ampliada: botón directo a análisis, emisión de informe oficial y entrega condicionada a pago |

---

## 3. Arquitectura del Motor de Cálculos Químicos y Físicos (`src/lib/calculos.ts`)

### 3.1 Clasificación Textural USDA (`determinarClaseTexturalUSDA`)
El motor evalúa las fracciones granulométricas (Arena, Limo, Arcilla):
- **Consistencia física obligatoria (`RN-LAB-15`)**: $\% \text{Arena} + \% \text{Limo} + \% \text{Arcilla} = 100 \pm 2\%$. Si la suma se desvía, el motor alerta la inconsistencia y no emite clase errónea.
- **12 Clases Texturales USDA**:
  - Arcilloso (Clay)
  - Arcillo Arenoso (Sandy Clay)
  - Arcillo Limoso (Silty Clay)
  - Franco Arcilloso (Clay Loam)
  - Franco Arcillo Arenoso (Sandy Clay Loam)
  - Franco Arcillo Limoso (Silty Clay Loam)
  - Franco (Loam)
  - Franco Limoso (Silt Loam)
  - Limoso (Silt)
  - Franco Arenoso (Sandy Loam)
  - Areno Franco (Loamy Sand)
  - Arenoso (Sand)

### 3.2 Cálculos del Complejo de Cambio y Acidez en Suelos Tropicales
- **Suma de Bases**:
  $$\text{Suma Bases} = \text{Ca}^{2+} + \text{Mg}^{2+} + \text{K}^{+} + \text{Na}^{+} \quad [\text{cmol}(+)/\text{kg}]$$
- **Bifurcación de Capacidad de Intercambio Catiónico (`RN-LAB-14`)**:
  - Si $\text{pH} \le 5.5$ (suelo fuertemente ácido amazónico): Se reporta **CICE** (Capacidad de Intercambio Catiónico Efectiva):
    $$\text{CICE} = \text{Suma Bases} + (\text{Al}^{3+} + \text{H}^{+})$$
  - Si $\text{pH} > 5.5$: Se reporta **CIC a pH 7.0** mediante extracción con Acetato de Amonio 1N.
- **Saturación de Bases ($\%SB$)**:
  $$\%SB = \left( \frac{\text{Suma Bases}}{\text{CICE}} \right) \times 100$$
- **Saturación de Aluminio ($\%SAl$) y Alerta de Toxicidad (`RN-LAB-17`)**:
  $$\%SAl = \left( \frac{\text{Al}^{3+} + \text{H}^{+}}{\text{CICE}} \right) \times 100$$
  - Si $\%SAl > 20\%$, se activa la **bandera de fitotoxicidad** que exige recomendación de encalado obligatoria en el informe final.
- **Relaciones Catiónicas**:
  - $\text{Ca} / \text{Mg}$ (Óptimo: $2.0 - 5.0$)
  - $\text{Mg} / \text{K}$ (Óptimo: $2.0 - 5.0$)
  - $\text{Ca} / \text{K}$ (Óptimo: $10.0 - 30.0$)
  - $(\text{Ca} + \text{Mg}) / \text{K}$ (Óptimo: $> 10.0$)
- **Materia Orgánica y Nitrógeno (`RN-LAB-18`)**:
  - Carbono Orgánico: $\text{CO} = \text{MO} / 1.724$ (Factor Van Bemmelen)
  - Nitrógeno Total Estimado: $\text{N} = \text{MO} \times 0.05$

---

## 4. Control de Calidad (QC) y Supervisión de Jefatura

### 4.1 Tolerancia en Duplicados Analíticos (`calcularRPD`)
El control se rige por la Diferencia Porcentual Relativa:
$$RPD = \frac{|V_1 - V_2|}{(V_1 + V_2) / 2} \times 100$$
- **$RPD \le 10.0\%$**: `APROBADO` (Cumple con los límites de repetibilidad del Manual UNAS 2015).
- **$10.0\% < RPD \le 15.0\%$**: `OBSERVADO` (Requiere revisión instrumental o verificación por triplicado).
- **$RPD > 15.0\%$**: `RECHAZADO` (Discrepancia analítica inadmisible; la serie debe ser repetida).

### 4.2 Candado de Aprobación de Jefatura (`RN-LAB-19`)
El sistema bloquea automáticamente el V°B° de Jefatura y la emisión del informe oficial si existe **al menos un control de calidad en estado `RECHAZADO`**.

---

## 5. Reglas de Negocio Implementadas (Ola 2)

| Código | Regla de Negocio | Implementación en Código |
|---|---|---|
| `RN-LAB-13` | Trazabilidad del ensayo analítico (muestra, analista, método y fecha obligatorios). | `AnalisisForm` y `guardarResultadosAnalisisAction` |
| `RN-LAB-14` | Bifurcación técnica de CIC estándar vs. CICE según acidez ($\text{pH} \le 5.5$). | `calcularSueloCompleto()` en `calculos.ts` |
| `RN-LAB-15` | Validación de balance de masa textural ($\text{Arena} + \text{Limo} + \text{Arcilla} = 100 \pm 2\%$). | `determinarClaseTexturalUSDA()` en `calculos.ts` |
| `RN-LAB-17` | Alerta obligatoria de toxicidad de aluminio cuando $\%SAl > 20\%$. | `alertaToxicidadAluminio` en `calculos.ts` y reporte |
| `RN-LAB-18` | Aceptación de duplicados con tolerancia $RPD \le 10\%$. | `calcularRPD()` en `calculos.ts` |
| `RN-LAB-19` | Bloqueo de aprobación de jefatura e informe si hay QC rechazados. | `validarAnalisisJefaturaAction` y `crearInformeAction` |
| `RN-LAB-20` | Bloqueo de entrega de muestra e informe si la orden tiene saldo pendiente ($\text{saldo} > 0$). | `entregarMuestraAction` en `actions.ts` |
| `RN-LAB-21` | Numeración correlativa institucional anual (`INF-2026-XXXX`). | `crearInformeAction` en `actions.ts` |
| `RN-LAB-22` | Protección de datos personales (Ley N° 29733) en verificación QR pública. | `/validar/[token]` no expone DNI, teléfonos ni saldos |
| `RN-LAB-23` | Inmutabilidad de informes emitidos: no se editan directamente; requieren nueva versión. | `crearInformeAction` versión incremental |
| `RN-LAB-24` | Deducción automática de saldo de orden tras cada pago registrado. | `crearPagoAction` y `crearPago()` en `repo.ts` |

---

## 6. Guion Rápido para la Demostración / Demo

Sigue estos 7 pasos para demostrar el flujo analítico completo:

### Paso 1: Ingresar al módulo de Análisis
1. En el panel administrativo (`/admin`), haz clic en la pestaña lateral **"🔬 Análisis y Ensayos"** (`/admin/analisis`).
2. Observa las tarjetas KPI superiores (Ensayos Totales, En Proceso, Completados, Control Calidad OK).
3. En la tabla, localiza el ensayo de la muestra de Tingo María **`M-SUE-2026-0001`** (Código de orden `OS-2026-0001`). Haz clic en **"Abrir Planilla"**.

### Paso 2: Explorar la Planilla Técnica y Recálculo Automático
1. En `/admin/analisis/ans-1`, revisa la sección **"Parámetros de Ensayo"**:
   - Observa que los parámetros ya vienen preconfigurados con sus métodos normalizados (Walkley & Black, Bouyoucos, Olsen modificado).
   - Verifica el valor de pH ingresado: `4.85` (reacción fuertemente ácida).
   - Verifica las lecturas texturales: Arena `48%`, Limo `24%`, Arcilla `28%`.
2. Observa el panel lateral **"Cálculos Automáticos del Suelo"**:
   - Clase Textural USDA: **Franco Arcillo Arenoso**.
   - Suma de Bases: **5.44 cmol(+)/kg**.
   - CICE: **7.24 cmol(+)/kg** (calculada automáticamente debido a que $\text{pH} \le 5.5$).
   - Saturación de Aluminio: **20.03%** con insignia de advertencia: **"⚠️ Alerta: Toxicidad de Aluminio (> 20%)"**.

### Paso 3: Control de Calidad (QC) y Verificación de Duplicados
1. Desplázate hacia abajo hasta la sección **"Control de Calidad Analítico (QC)"**.
2. Observa los dos controles aprobados precargados:
   - Duplicado de pH: Original `4.85`, Control `4.88` $\rightarrow$ $RPD = 0.62\%$ (**APROBADO**).
   - Duplicado de Fósforo: Original `7.50`, Control `7.80` $\rightarrow$ $RPD = 3.92\%$ (**APROBADO**).
3. Prueba registrar un nuevo duplicado con el formulario rápido:
   - Parámetro: `Potasio disponible (K)`.
   - Valor Original: `140`.
   - Valor Repetición: `145`.
   - Clic en **"Registrar Control QC"**. El sistema calcula instantáneamente $RPD = 3.51\%$ y lo marca como **APROBADO**.

### Paso 4: Visto Bueno de Jefatura
1. En la parte inferior, localiza el cuadro **"Validación y Visto Bueno de Jefatura"**.
2. Como todos los controles QC están aprobados, el botón verde **"Aprobar y Finalizar Análisis"** está activo.
3. Al aprobar, el análisis pasa a estado `COMPLETADO` y la muestra actualiza su estado a `RESULTADO_LISTO`.

### Paso 5: Emisión y Vista del Informe Oficial UNAS
1. Ve a la muestra en `/admin/muestras/mue-1` o ingresa a **"📑 Informes Oficiales"** (`/admin/informes`).
2. Abre el informe emitido **`INF-2026-0001`** (`/admin/informes/inf-1`).
3. Aprecia el diseño institucional oficial de la UNAS:
   - Encabezado con heráldica universitaria, nombre de la Facultad y Laboratorio.
   - Datos del cliente, orden, procedencia (Rupa-Rupa, Tingo María) y cultivo de Cacao.
   - Cuadro comparativo de resultados con unidades, métodos normalizados y niveles de interpretación cualitativa.
   - Cuadro resumen del complejo de cambio: CICE, $\%$ Saturación de Bases y $\%$ Saturación de Aluminio.
   - Dictamen técnico e interpretación agronómica con recomendaciones de encalado para reducir el aluminio fitotóxico.
   - Código QR de autenticidad y firmas del Analista y Jefe de Laboratorio.
   - Botón superior **"Imprimir / Guardar PDF"** (formato A4 preconfigurado).

### Paso 6: Validación de Autenticidad vía QR Público
1. Haz clic en el enlace del QR o visita directamente `/validar/inf9x2k4m1`.
2. Observa la pantalla pública de certificación de autenticidad:
   - Sello institucional verde de verificación válida.
   - Código oficial de informe, fecha de emisión y estado.
   - Matriz, procedencia distrital y resumen de parámetros clave.
   - **Cumplimiento de la Ley N° 29733 (`RN-LAB-22`)**: No se revelan DNI, teléfonos, montos de facturación ni domicilios particulares del cliente.

### Paso 7: Registro de Pago y Entrega Final de la Muestra
1. Dirígete a la orden de servicio `/admin/ordenes/ord-1`.
2. En la sección de pagos, observa que la orden tenía un costo de `S/. 4,160.00` con un adelanto registrado de `S/. 2,000.00`, restando un saldo de `S/. 2,160.00`.
3. Intenta entregar la muestra directamente en `/admin/muestras/mue-1`: el sistema bloquea la entrega indicando que existe saldo pendiente (`RN-LAB-20`).
4. En la orden, registra el voucher de cancelación en el formulario de pagos:
   - Método: `BANCO_NACION`.
   - N° Operación: `09941258`.
   - Monto: `2160.00`.
   - Comprobante: `RECIBO_UNAS` - `REC-2026-00589`.
   - Clic en **"Registrar Pago"**. El saldo queda en **S/. 0.00 (Cancelado)**.
5. Vuelve a la muestra `/admin/muestras/mue-1` y haz clic en **"Entregar Muestra al Cliente"**: el sistema autoriza la entrega y registra el evento final de custodia.

---

## 7. Verificación de Calidad y Compilación
- **Compilación TypeScript**: `npx tsc --noEmit` $\rightarrow$ **0 errores**.
- **Test Unitario Textural USDA**: 12/12 clases texturales verificadas con éxito.
- **Test de Cálculos Agronómicos**: CICE, $\%SB$, $\%SAl$, relaciones catiónicas y CO/N verificados matemáticamente.
- **Test de Tolerancia QC**: $RPD \le 10\%$ y semáforos validados sin fallas.
