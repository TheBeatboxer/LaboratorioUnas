# 12 — Guía Completa de la Ola 1: Implementación y Demostración

> **Módulo:** LIMS Fase 1 — Puerta de entrada del Laboratorio (Personas, Servicios, Órdenes, Muestras, Custodia y Etiquetas).  
> **Estado:** 100% Implementado, probado y verificado sin errores.  
> **Fecha de entrega:** Noviembre 2026.

---

## 1. Resumen Ejecutivo de la Ola 1

La **Ola 1** transforma el sistema de un simple inventario de bienes a un **sistema integral de gestión de laboratorio (LIMS)** centrado en el negocio real de la UNAS: la venta de análisis y el procesamiento de muestras agroforestales.

Abarcó 5 sprints técnicos (**S0 a S4**) desarrollados bajo una arquitectura limpia y sin deuda técnica:
* **S0 (Preparación):** Tipos en `src/lib/types.ts`, normalización idempotente en `src/lib/db.ts` y extracción de 172 servicios desde `PRECIOS DE SUELOS2026.xlsx`.
* **S1 (Personas e Instituciones):** Registro de clientes naturales (productores, tesistas) y jurídicos (empresas, cooperativas, IIAP) con validación de documentos.
* **S2 (Servicios y Cotizador):** Catálogo oficial de 172 servicios en 5 matrices, cotizador dinámico con cálculo de tramos por volumen y congelamiento de precios.
* **S3 (Muestras y Custodia):** Recepción técnica de muestras, código correlativo oficial (`M-<MATRIZ>-2026-XXXX`) y bitácora de custodia *append-only*.
* **S4 (Etiqueta QR, Tablero y Exportación):** Rótulo oficial imprimible con QR, tablero de control de muestras y exportación en 1 clic a CSV con UTF-8 BOM.

---

## 2. Mapa de Rutas y Componentes Implementados

### 2.1 Pantallas del Panel Administrativo

| Ruta | Nombre | Funcionalidad principal |
|---|---|---|
| `/admin` | Panel de Control | Indicadores de bienes, clientes registrados, órdenes y muestras activas en custodia. |
| `/admin/personas` | Clientes (Personas) | Tabla de personas con búsqueda reactiva por DNI/nombre y botón de exportación CSV. |
| `/admin/personas/nuevo` | Nueva Persona | Registro con selector de tipo de documento, validaciones, perfil y facultad. |
| `/admin/personas/[id]` | Ficha de Persona | Edición y detalle de la persona con institución asociada. |
| `/admin/instituciones` | Instituciones | Catálogo de empresas/entidades con RUC y formulario rápido desplegable. |
| `/admin/instituciones/[id]` | Ficha Institución | Edición de la entidad y listado de todas las personas de contacto vinculadas. |
| `/admin/servicios` | Tarifario 2026 | Catálogo de **172 servicios** organizado por pestañas (Suelo, Foliar, Agua, Abonos, Enmiendas). |
| `/admin/ordenes` | Órdenes de Servicio | Padrón de cotizaciones con estados (`BORRADOR`, `CONFIRMADA`, `EN_PROCESO`, `COMPLETADA`, `ANULADA`). |
| `/admin/ordenes/nueva` | Cotizador Interactivo | Cotizador en tiempo real: tramos por volumen, cálculo automático de saldo y extras transversales. |
| `/admin/ordenes/[id]` | Ficha de Orden | Detalle de liquidación comercial, desglose de líneas congeladas y transición de estados. |
| `/admin/muestras` | Muestras y Custodia | Tablero por estado de atención, filtro por matriz y búsqueda por código de campo/procedencia. |
| `/admin/muestras/nueva` | Recepción Física | Ingreso técnico de muestra, procedencia geográfica, datos de cultivo y cantidad recibida. |
| `/admin/muestras/[id]` | Detalle y Custodia | Ficha agronómica, máquina de estados (`Aceptar`/`Rechazar con motivo`) y línea de tiempo inmutable. |
| `/admin/muestras/[id]/etiqueta` | Etiqueta Imprimible | Rótulo oficial con código grande y código QR generado para impresión en ventanilla. |

### 2.2 Endpoints de API y Exportación

| Endpoint | Método | Salida |
|---|---|---|
| `/api/qr?d=<url>&s=<size>` | GET | Imagen PNG de código QR en alta resolución. |
| `/api/export/personas` | GET | Archivo CSV con el padrón completo de personas e instituciones. |
| `/api/export/ordenes` | GET | Archivo CSV con todas las órdenes, estados, totales y saldos. |
| `/api/export/muestras` | GET | Archivo CSV con todas las muestras, procedencias y estados de custodia. |

---

## 3. Reglas de Negocio Implementadas y Validadas

| ID | Regla | Dónde se cumple |
|---|---|---|
| **RN-LAB-01** | Ninguna muestra entra al laboratorio sin cliente identificado (DNI/RUC). | Validación en `crearMuestraAction` y selector requerido en formulario. |
| **RN-LAB-02** | Toda muestra debe registrar procedencia geográfica mínima (departamento, provincia, distrito). | Validado en `repo.ts` y formulario de muestra. |
| **RN-LAB-03** | Código correlativo anual único por matriz: `M-<MATRIZ>-<AÑO>-<SECUENCIAL>` (ej. `M-SUE-2026-0001`). | Generador `siguienteCodigoMuestra()` en `repo.ts`. |
| **RN-LAB-04** | Una muestra rechazada conserva su registro y motivo obligatorio en la custodia. | Botón "Rechazar con motivo" en `/admin/muestras/[id]`. |
| **RN-LAB-05** | Precios congelados al confirmar la cotización. Si cambia el tarifario 2026, la orden histórica no varía. | Copia de `precioUnitario` inmutable en cada `OrdenLinea`. |
| **RN-LAB-06** | Tramos de precio aplicados por volumen de muestras: 1–50 a S/ 70, 51–100 a S/ 60, >100 a S/ 50. | Función `calcularPrecioUnitario()` reactiva en el cotizador. |
| **RN-LAB-07** | Muestreo en campo (S/ 500), interpretación (S/ 60 a 150), alquiler y EAA son líneas aparte. | Botones rápidos en el componente `cotizador.tsx`. |
| **RN-LAB-08** | El reparto 10% UNAS / 90% especialista es acuerdo de honorarios interno, no descuento al cliente. | Detalle documentado en la orden. |
| **RN-LAB-09** | La cadena de custodia es *append-only* (no permite editar ni eliminar eventos históricos). | Colección inmutable en `src/lib/repo.ts` con usuario y fecha. |
| **RN-LAB-10** | DNI, RUC, teléfono y correo nunca se publican en el catálogo público externo. | Serialización explícita en `/b/[token]`. |
| **RN-LAB-11** | Una orden confirmada no se edita directamente; si se cancela, se anula con motivo. | Formulario de anulación en `/admin/ordenes/[id]`. |
| **RN-LAB-12** | El saldo pendiente no puede ser negativo (`saldo = Math.max(0, total - adelanto)`). | Validación matemática en el cotizador y en `crearOrden()`. |

---

## 4. Guion Paso a Paso para la Presentación / Demo

Sigue este guion de 5 minutos durante la presentación del prototipo:

```mermaid
flowchart LR
    A["1. Clientes<br>(DNI / RUC)"] --> B["2. Tarifario<br>(172 Servicios)"]
    B --> C["3. Cotizador<br>(Tramos y Descuento)"]
    C --> D["4. Recepción Muestra<br>(Código M-SUE-...)"]
    D --> E["5. Custodia<br>(Bitácora Inmutable)"]
    D --> F["6. Etiqueta QR<br>(Impresión Rótulo)"]
```

### Paso 1: Gestión de Clientes e Instituciones
1. Inicia sesión en `/login` con `admin@unas.edu.pe` / `admin123`.
2. En el menú lateral, abre **👥 Personas**.
3. Destaca que ya figuran los clientes semilla:
   * **Carlos Alberto Mendoza Ruiz:** Productor agrícola individual.
   * **Ing. Lucía Paredes Silva:** Representante de la Cooperativa La Divisoria Ltda.
   * **Juan Diego Pérez Torres:** Estudiante de la Facultad de Agronomía de la UNAS.
4. Muestra la búsqueda en vivo y presiona **📥 Exportar CSV** para enseñar la descarga inmediata.

### Paso 2: El Tarifario 2026 (172 Servicios)
1. Haz clic en **🧪 Servicios 2026**.
2. Muestra las 5 pestañas:
   * **Suelo (52 servicios):** Desde caracterización completa hasta metales pesados.
   * **Foliar (31 servicios):** Tejidos vegetales, macro y micronutrientes.
   * **Agua (30 servicios):** Riego, salinidad, metales y aniones.
   * **Abonos (36 servicios):** Compost, biol, estiércol, paquetes A, B y C.
   * **Enmiendas (23 servicios):** Caliza, roca fosfórica, dolomita.
3. Resalta la columna **Condición / Tramos** donde se señalan los tramos por volumen de Caracterización de suelo.

### Paso 3: Cotizador Interactivo y Descuento por Volumen
1. Entra a **📋 Órdenes / Cotizaciones** y presiona **+ Nueva cotización**.
2. Selecciona a **Lucía Paredes Silva (Cooperativa La Divisoria)**: verás que la tarjeta de cliente muestra automáticamente los datos de la cooperativa y su RUC.
3. En el selector de servicios, elige `SUE-01 CARACTERIZACION DE SUELOS` y haz clic en **+ Agregar a cotización**.
4. Cambia la cantidad de muestras a **60**:
   * *Demuestra cómo el precio unitario baja automáticamente de S/ 70 a S/ 60.*
   * *El subtotal se recalcula en vivo a S/ 3,600.00.*
5. Haz clic en los botones de extras:
   * `+ Muestreo en campo (S/ 500)`
   * `+ Interpretación Suelo (S/ 60)`
6. En el resumen de liquidación:
   * Total: S/ 4,160.00.
   * Ingresa en **Adelanto recibido**: `2000`.
   * El saldo pendiente muestra automáticamente `S/ 2,160.00`.
7. Haz clic en **Confirmar orden**: se genera la orden `OS-2026-XXXX` con precios congelados.

### Paso 4: Recepción Física de la Muestra
1. En el menú, ve a **🌾 Muestras y Custodia** y presiona **+ Recepcionar muestra**.
2. Elige a **Lucía Paredes** y vincula la orden confirmada recién creada.
3. Elige matriz **SUELO** y tipo **suelo agrícola**.
4. En procedencia, escribe el sector: `Sector Supte San Jorge - Parcela El Mirador`.
5. En datos agronómicos, indica:
   * Código de campo: `Lote Cacao 1`.
   * Cultivo actual: `Cacao CCN-51 (4 años)`.
   * Cantidad: `1 kg`.
6. Presiona **✓ Recepcionar muestra y generar código**.

### Paso 5: Cadena de Custodia Inmutable
1. Entrarás a la ficha técnica de la muestra con su código oficial `M-SUE-2026-0002`.
2. Muestra la sección inferior **Cadena de Custodia Oficial (Append-Only)**:
   * Ya figura el evento inicial `RECEPCION` con fecha, hora y usuario.
3. Presiona el botón superior **🔍 Pasar a verificación**: se actualiza el estado y se agrega el evento `VERIFICACION`.
4. Presiona **✓ Aceptar muestra**: se actualiza a `ACEPTADA`.
5. En el formulario de anotaciones de la custodia, escribe *"Muestra enviada a secado a 60°C"* y presiona **+ Registrar en custodia**: verás cómo se anexa la observación sin alterar el historial.

### Paso 6: Etiqueta Oficial Imprimible con QR
1. En la parte superior de la muestra, haz clic en **🏷️ Imprimir etiqueta QR**.
2. Muestra el rótulo oficial del laboratorio:
   * Logotipos y membrete oficial UNAS.
   * Código grande y visible.
   * Código QR nítido.
   * Procedencia, cultivo, cliente y análisis contratados.
3. Presiona **🖨️ Imprimir etiqueta** para mostrar la vista previa del navegador en formato etiqueta.

---

## 5. Verificación de Calidad y Cero Errores

| Verificación | Herramienta | Resultado |
|---|---|---|
| Tipado estricto TypeScript | `npx tsc --noEmit` | **0 errores** en todo el proyecto. |
| Normalización de base de datos | `src/lib/db.ts` | Idempotente; tolera esquemas anteriores sin perder datos. |
| Separación de persistencia | `src/lib/repo.ts` | 100% aislada; lista para migrar a PostgreSQL en la Ola 4. |
| Rendimiento de carga | Next.js App Router | Componentes de servidor (`RSC`) con carga instantánea. |
| Compatibilidad de exportación | Endpoints CSV | UTF-8 BOM incorporado; acentos y caracteres se abren limpios en Excel. |

---

## 6. Próximo Paso: Ola 2 (Resultados, QC e Informes PDF)

Con la puerta de entrada 100% validada, el proyecto queda en posición óptima para iniciar la **Ola 2**:
* Ingreso de resultados analíticos por parámetro.
* Fórmulas de cálculo automático (ej. CICE, saturación de bases, clase textural triangular).
* Control de calidad interno (duplicados, blancos de calibración).
* Generación del **Informe de Ensayo oficial en PDF** con firma digital y validación QR externa.
