# 11 — Plan de la Ola 1: personas, servicios y muestras

> **Insumo:** [`10 — Documentación del cliente`](10-documentacion-cliente.md) y [`10-trazabilidad.csv`](10-trazabilidad.csv).
> **Base técnica:** MVP actual (`Bien`, `Ambiente`, `Movimiento`, JSON en `data/db.json`, server actions).
> **Objetivo:** pasar de “inventario” a “recepción de muestras y cotización”, que es el proceso que realmente genera valor en el laboratorio.

---

## 1. Por qué esta ola y no otra

El MVP resuelve inventario y catálogo público. Pero el negocio del laboratorio empieza cuando **entra una muestra**: se identifica al cliente, se elige el servicio, se cotiza, se recibe la muestra, se etiqueta y se abre la cadena de custodia. Sin eso, el inventario es un módulo aislado.

La Ola 1 ataca la **puerta de entrada** del laboratorio y deja preparado el terreno para resultados e informes (Ola 2) y para reactivos/SUNAT (Ola 3).

**Regla de oro de la ola:** nada entra al laboratorio sin cliente identificado, procedencia y servicio cotizado.

---

## 2. Alcance

### 2.1 Entra en la Ola 1

| Bloque | Qué incluye | RF-LAB |
|---|---|---|
| Personas | Cliente natural con DNI/CE/pasaporte, contacto, tipo de usuario y facultad | 01 |
| Instituciones | Universidad, instituto, colegio, empresa u OG con RUC y razón social | 02 |
| Servicios | Catálogo de 172 servicios en 5 matrices, con método, unidad y precio | 10 |
| Precios | Tramos por volumen, servicios transversales y congelamiento de precio | 11, 13, 14 |
| Órdenes | Cotización, líneas, subtotal, total, adelanto y saldo | 12, 15 |
| Muestras | 15 tipos, procedencia, datos por matriz, cantidad y condición | 03, 06 |
| Códigos | Código único de muestra por año y matriz | 04 |
| Custodia | Eventos append-only: recepción, verificación, aceptación, análisis, entrega | 05 |
| Rechazo | Rechazo con motivo y trazabilidad | 07 |
| Búsqueda | Filtros por cliente, código, fecha, matriz y estado | 08 |
| Etiqueta | Etiqueta imprimible con QR y datos mínimos | 05 |
| Tablero | Conteo de muestras por estado y matriz | 70 |
| Exportación | CSV de personas, órdenes y muestras | 74 |

### 2.2 No entra (se posterga)

| Bloque | Ola | Motivo |
|---|---|---|
| Resultados, QC e informes PDF | Ola 2 | Depende de tener muestras y servicios estables |
| Reactivos, stock, vencimientos y SUNAT | Ola 3 | Es el módulo más normativo y riesgoso |
| Préstamos, agua destilada y visitas | Ola 3 | Son formatos operativos independientes |
| Prisma/PostgreSQL | Ola 4 | El JSON alcanza para el piloto; `repo.ts` ya aísla |
| Subida de fotos | Ola 2 | Se mantiene `fotoUrl` externa por ahora |
| Pago en línea | Ola 4 | Se registra pago manual y comprobante |

---

## 3. Flujo objetivo

```
Cliente llega
   │
   ├─ ¿Existe? ──no──► Registrar persona (+ institución si aplica)
   │
   ├─ Elegir servicios (matriz + parámetros)
   │        │
   │        └─► Cotizar (tramos por volumen + extras)
   │
   ├─ Recibir muestra(s)
   │        ├─ Verificar cantidad y condición
   │        ├─ Aceptar o rechazar con motivo
   │        ├─ Generar código + QR
   │        └─ Imprimir etiqueta
   │
   └─ Cadena de custodia (eventos)
            recepción → verificación → aceptación → análisis → resultado → entrega
```

**Diferencia clave con el AS-IS:** hoy el código de muestra no tiene regla, la ficha no tiene responsable de recepción ni peso, y no hay vínculo entre ficha, cotización y pago. La Ola 1 cierra esos tres huecos.

---

## 4. Modelo de datos delta

Se mantiene la persistencia JSON y el patrón de `repo.ts`. Los tipos nuevos van en `src/lib/types.ts` y el `DB` se extiende.

### 4.1 Tipos nuevos

```ts
export type TipoDocumento = "DNI" | "RUC" | "CE" | "PASAPORTE";

export type TipoPersona =
  | "PRODUCTOR"
  | "EMPRESA"
  | "ESTUDIANTE"
  | "INSTITUCION"
  | "OTRO";

export type Persona = {
  id: string;
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
  nombres: string;
  apellidos: string;
  telefono: string;
  email: string;
  direccion: string;
  tipo: TipoPersona;
  facultad: string;          // solo estudiantes/practicantes
  institucionId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Institucion = {
  id: string;
  ruc: string;
  razonSocial: string;
  tipo: "UNIVERSIDAD" | "INSTITUTO" | "COLEGIO" | "EMPRESA" | "OG" | "OTRO";
  direccion: string;
  telefono: string;
  email: string;
  createdAt: string;
};

export type Matriz = "SUELO" | "FOLIAR" | "AGUA" | "ABONO" | "ENMIENDA";

export type TramoPrecio = {
  desde: number;
  hasta: number | null;      // null = sin límite
  precio: number;
};

export type Servicio = {
  id: string;
  codigo: string;            // SUE-CAR-01
  nombre: string;
  matriz: Matriz;
  grupo: string;             // Paquetes, Básicos, Disponibles, Metales...
  metodo: string;
  unidad: string;            // muestra, hora, día
  precioBase: number;
  tramos: TramoPrecio[];     // vacío = precio único
  activo: boolean;
  notas: string;
};

export type TipoLinea =
  | "SERVICIO"
  | "MUESTREO"
  | "INTERPRETACION"
  | "ALQUILER"
  | "EAA"
  | "OTRO";

export type OrdenLinea = {
  id: string;
  tipo: TipoLinea;
  servicioId: string | null;
  descripcion: string;
  cantidad: number;
  precioUnitario: number;    // congelado al confirmar
  subtotal: number;
};

export type EstadoOrden =
  | "BORRADOR"
  | "CONFIRMADA"
  | "EN_PROCESO"
  | "COMPLETADA"
  | "ANULADA";

export type Orden = {
  id: string;
  codigo: string;            // OS-2026-0001
  personaId: string;
  institucionId: string | null;
  fecha: string;
  estado: EstadoOrden;
  lineas: OrdenLinea[];
  subtotal: number;
  total: number;
  adelanto: number;
  saldo: number;
  observaciones: string;
  createdAt: string;
  updatedAt: string;
};

export type EstadoMuestra =
  | "RECIBIDA"
  | "EN_VERIFICACION"
  | "ACEPTADA"
  | "RECHAZADA"
  | "EN_ANALISIS"
  | "RESULTADO_LISTO"
  | "ENTREGADA"
  | "ANULADA";

export type Procedencia = {
  departamento: string;
  provincia: string;
  distrito: string;
  sector: string;
  utmEste: string;
  utmNorte: string;
  altitud: number | null;
};

export type Muestra = {
  id: string;
  codigo: string;            // M-SUE-2026-0001
  token: string;             // QR interno
  ordenId: string;
  personaId: string;
  matriz: Matriz;
  tipoMuestra: string;       // uno de los 15 tipos
  procedencia: Procedencia;
  codigoCampo: string;
  profundidad: string;
  area: string;
  fechaMuestreo: string;
  cultivoActual: string;
  cultivoAnterior: string;
  edadCultivo: string;
  datosMatriz: Record<string, string>;
  servicios: string[];       // servicioIds solicitados
  cantidadRecibida: string;  // "800 g", "1 L"
  condicion: string;         // íntegra, húmeda, derramada...
  estado: EstadoMuestra;
  observaciones: string;
  createdAt: string;
  updatedAt: string;
};

export type EventoCustodia = {
  id: string;
  muestraId: string;
  tipo:
    | "RECEPCION"
    | "VERIFICACION"
    | "ACEPTACION"
    | "RECHAZO"
    | "ASIGNACION"
    | "ANALISIS"
    | "RESULTADO"
    | "ENTREGA"
    | "OBSERVACION";
  detalle: string;
  usuario: string;
  fecha: string;
};
```

### 4.2 `DB` extendido

```ts
export type DB = {
  bienes: Bien[];
  ambientes: Ambiente[];
  categorias: string[];
  unidades: string[];
  personas: Persona[];
  instituciones: Institucion[];
  servicios: Servicio[];
  ordenes: Orden[];
  muestras: Muestra[];
  eventos: EventoCustodia[];
};
```

### 4.3 Migración del `db.json` existente

El archivo actual no tiene las claves nuevas. `readDb()` debe normalizar sin romper:

```ts
function normalizar(db: Partial<DB>): DB {
  return {
    bienes: db.bienes ?? [],
    ambientes: db.ambientes ?? [],
    categorias: db.categorias ?? CATEGORIAS_BASE,
    unidades: db.unidades ?? UNIDADES_BASE,
    personas: db.personas ?? [],
    instituciones: db.instituciones ?? [],
    servicios: db.servicios ?? SERVICIOS_SEED,
    ordenes: db.ordenes ?? [],
    muestras: db.muestras ?? [],
    eventos: db.eventos ?? [],
  };
}
```

> **Decisión:** no se borra ni se reescribe el JSON a mano. La normalización es idempotente y corre en cada lectura.

---

## 5. Personas e instituciones

### 5.1 Por qué separadas

- Una **persona** se identifica con DNI y es quien firma, recibe y paga.
- Una **institución** se identifica con RUC y es la razón social que puede aparecer en la etiqueta y el comprobante.
- Un cliente empresa puede tener una persona de contacto. Un productor individual no tiene institución.

### 5.2 Validaciones

| Regla | Detalle |
|---|---|
| Documento obligatorio | DNI (8 dígitos), RUC (11 dígitos, empieza en 10/15/17/20), CE/pasaporte alfanumérico |
| Documento único | No se repite `tipoDocumento + numeroDocumento` entre personas activas |
| Nombre obligatorio | Nombres y apellidos, o razón social si es institución |
| Contacto mínimo | Al menos teléfono o correo |
| Privacidad | DNI/RUC/teléfono/correo nunca salen al catálogo público |
| Baja lógica | `activo` o `deletedAt`; no se borra si tiene órdenes |

### 5.3 Búsqueda

- Por documento, nombres, apellidos, razón social y teléfono.
- Tolerante a mayúsculas y acentos (misma lógica que bienes).

---

## 6. Catálogo de servicios y precios

### 6.1 Estructura del seed

Los 172 servicios se cargan una vez desde `PRECIOS DE SUELOS2026.xlsx` a un archivo estático `src/lib/servicios-seed.ts` (o JSON). **No se digitan a mano en la UI.**

| Hoja | Servicios | Código |
|---|---|---|
| SUELO | 52 | `SUE-*` |
| FOLIAR | 31 | `FOL-*` |
| AGUA | 30 | `AGU-*` |
| ABONOS | 36 | `ABO-*` |
| ENMIENDAS Y FERTILIZANTES | 23 | `ENM-*` |

### 6.2 Tramos de precio

Los tramos solo están documentados para **caracterización de suelo** y **abonos**. El resto usa precio único.

| Servicio | 1–50 | 51–100 | >100 |
|---|---|---|---|
| Caracterización de suelo | 70 S/ | 60 S/ | 50 S/ |

**Decisión:** el tramo se aplica por **cantidad total de muestras de la orden**, no por línea. Si una orden tiene 60 muestras de suelo, todas pagan 60 S/.

### 6.3 Cálculo de la cotización

```
precioUnitario(servicio, cantidadMuestras):
  si servicio.tramos está vacío → servicio.precioBase
  si no → tramo que contiene cantidadMuestras

subtotal = Σ (cantidad × precioUnitario)
total    = subtotal + muestreo + interpretación + alquiler + EAA + otros
saldo    = total − adelanto
```

**Extras transversales** (se agregan como líneas, no como servicios del catálogo):

| Línea | Precio | Condición |
|---|---|---|
| Muestreo | 500 S/ | + viáticos según destino |
| Interpretación suelo | 60 S/ | 10 % UNAS / 90 % especialista |
| Interpretación foliar | 100 S/ | |
| Interpretación abonos | 150 S/ | |
| Alquiler de tubos | 20 S//día | Garantía 300 S/ + DNI |
| Lectura EAA | 100 S//hora | |

### 6.4 Congelamiento de precio

Al pasar de `BORRADOR` a `CONFIRMADA`, cada `OrdenLinea` guarda su `precioUnitario`. Si mañana cambia la lista 2026, la orden histórica no se mueve. Esto cumple RF-LAB-14.

---

## 7. Órdenes, muestras y cadena de custodia

### 7.1 Orden

- Una orden agrupa **una o más muestras** de un mismo cliente.
- Puede estar en borrador sin muestras; para confirmar exige al menos una muestra.
- `total` se recalcula al agregar/quitar líneas; `adelanto` y `saldo` son manuales.
- Al confirmar, se congela el precio y se registra el evento `CONFIRMACION` (a nivel orden, no de muestra).

### 7.2 Máquina de estados de la muestra

```
RECIBIDA ──► EN_VERIFICACION ──► ACEPTADA ──► EN_ANALISIS ──► RESULTADO_LISTO ──► ENTREGADA
                   │
                   └──► RECHAZADA

Cualquier estado ──► ANULADA (solo ADMIN, con motivo)
```

| Transición | Quién | Exige |
|---|---|---|
| RECIBIDA → EN_VERIFICACION | Técnico | — |
| EN_VERIFICACION → ACEPTADA | Técnico | Cantidad y condición registradas |
| EN_VERIFICACION → RECHAZADA | Técnico | Motivo obligatorio |
| ACEPTADA → EN_ANALISIS | Técnico | Servicios asignados |
| EN_ANALISIS → RESULTADO_LISTO | Técnico | (Ola 2) |
| RESULTADO_LISTO → ENTREGADA | Técnico | (Ola 2) |
| Cualquiera → ANULADA | Admin | Motivo obligatorio |

### 7.3 Cadena de custodia

- Append-only: no se edita ni se borra un evento.
- Cada evento guarda `usuario`, `fecha` y `detalle`.
- La línea de tiempo se muestra en el detalle de la muestra.
- La etiqueta y la ficha imprimible incluyen el código y el QR, no los datos personales completos.

---

## 8. Etiqueta de muestra

### 8.1 Contenido mínimo

| Campo | Ejemplo |
|---|---|
| Logo / institución | Laboratorio de Suelos — UNAS |
| Código de muestra | `M-SUE-2026-0001` |
| QR | URL interna `/admin/muestras/<id>` o token |
| Cliente | Nombre o razón social (sin DNI completo) |
| Matriz y tipo | Suelo / suelo |
| Fecha de recepción | 2026-11-25 |
| Procedencia | Dpto / provincia / distrito |
| Análisis solicitados | Fertilidad completa |
| Cantidad recibida | 800 g |

### 8.2 Impresión

- Reutiliza el patrón de `/admin/etiquetas` (A4, 3 columnas, `PrintButton`).
- El QR se genera con `/api/qr?d=<url>&s=400`.
- Tamaño sugerido: 70 × 50 mm o 100 × 150 mm, configurable por CSS.

---

## 9. Reglas de negocio de la ola

| ID | Regla | Origen |
|---|---|---|
| RN-LAB-01 | No se registra una muestra sin persona identificada (DNI/RUC) | Etiqueta |
| RN-LAB-02 | No se registra una muestra sin procedencia mínima (departamento, provincia, distrito) | Etiqueta |
| RN-LAB-03 | Toda muestra tiene código único por año y matriz | Doc 10 §4.2 |
| RN-LAB-04 | Una muestra rechazada conserva su registro y motivo | Doc 10 §4.2 |
| RN-LAB-05 | El precio se congela al confirmar la orden | RF-LAB-14 |
| RN-LAB-06 | Los tramos se aplican por cantidad total de muestras de la orden | Doc 10 §7.2 |
| RN-LAB-07 | El muestreo, la interpretación, el alquiler y la EAA son líneas aparte | Doc 10 §7.7 |
| RN-LAB-08 | El 10/90 es honorarios, no descuento al cliente | Doc 10 §7.8 |
| RN-LAB-09 | La cadena de custodia es append-only | Doc 10 §4.2 |
| RN-LAB-10 | DNI, RUC, teléfono, correo y resultados nunca son públicos | Doc 10 §6.6 |
| RN-LAB-11 | Una orden confirmada no se edita: se anula y se crea otra | Diseño |
| RN-LAB-12 | El saldo no puede ser negativo | Diseño |

---

## 10. Requisitos y criterios de aceptación

### US-01 — Registrar persona cliente

**Como** técnico de recepción, **quiero** registrar a un cliente con su documento y contacto, **para** asociarle órdenes y muestras.

- **Dado** un DNI de 8 dígitos no registrado, **cuando** guardo, **entonces** se crea la persona y aparece en la búsqueda.
- **Dado** un DNI ya registrado, **cuando** intento guardar, **entonces** el sistema muestra el cliente existente y no duplica.
- **Dado** un DNI con letras, **cuando** guardo, **entonces** se rechaza con mensaje claro.

### US-02 — Registrar institución

- **Dado** un RUC de 11 dígitos válido, **cuando** guardo, **entonces** se crea la institución.
- **Dado** una persona de tipo `EMPRESA`, **cuando** la creo, **entonces** puedo asociarle una institución.

### US-03 — Consultar servicios y precios

- **Dado** el catálogo cargado, **cuando** filtro por matriz `SUELO`, **entonces** veo los 52 servicios con precio y método.
- **Dado** un servicio con tramos, **cuando** veo el detalle, **entonces** se muestran los tres tramos.

### US-04 — Cotizar una orden

- **Dado** un cliente y 60 muestras de suelo con caracterización, **cuando** cotizo, **entonces** el precio unitario es 60 S/ y el subtotal es 3 600 S/.
- **Dado** una orden con muestreo e interpretación, **cuando** cotizo, **entonces** se suman como líneas aparte.
- **Dado** una orden confirmada, **cuando** cambio la lista de precios, **entonces** la orden mantiene su precio.

### US-05 — Recibir una muestra

- **Dado** una orden confirmada, **cuando** registro una muestra con los 15 campos de la ficha, **entonces** se genera `M-<MATRIZ>-<AÑO>-<SECUENCIAL>`.
- **Dado** una muestra sin procedencia, **cuando** intento aceptarla, **entonces** el sistema lo impide.
- **Dado** una muestra derramada, **cuando** la rechazo con motivo, **entonces** queda `RECHAZADA` y el motivo en custodia.

### US-06 — Imprimir etiqueta

- **Dado** una muestra aceptada, **cuando** abro su etiqueta, **entonces** veo código, QR, cliente, matriz, fecha y análisis.
- **Dado** que imprimo, **entonces** el QR abre la ficha interna de la muestra.

### US-07 — Cadena de custodia

- **Dado** una muestra, **cuando** registro un evento, **entonces** aparece en la línea de tiempo con usuario y fecha.
- **Dado** un evento registrado, **cuando** intento editarlo, **entonces** el sistema no lo permite.

### US-08 — Tablero y búsqueda

- **Dado** el panel, **cuando** entro, **entonces** veo muestras por estado y por matriz.
- **Dado** un filtro por cliente y fecha, **cuando** aplico, **entonces** la lista se actualiza y el filtro queda en la URL.

---

## 11. Rutas y componentes

### 11.1 Rutas nuevas

| Ruta | Pantalla |
|---|---|
| `/admin/personas` | Lista y búsqueda de personas |
| `/admin/personas/nuevo` | Alta de persona |
| `/admin/personas/[id]` | Detalle, edición e historial de órdenes |
| `/admin/instituciones` | Lista de instituciones |
| `/admin/instituciones/nuevo` | Alta de institución |
| `/admin/servicios` | Catálogo por matriz |
| `/admin/servicios/[id]` | Detalle y edición de precio |
| `/admin/ordenes` | Lista de órdenes |
| `/admin/ordenes/nueva` | Cotizador |
| `/admin/ordenes/[id]` | Detalle, líneas y muestras |
| `/admin/muestras` | Lista y filtros |
| `/admin/muestras/[id]` | Ficha, estado y custodia |
| `/admin/muestras/[id]/etiqueta` | Etiqueta imprimible |

### 11.2 Componentes

| Componente | Reutiliza |
|---|---|
| `persona-form.tsx` | Patrón de `bien-form.tsx` |
| `institucion-form.tsx` | Patrón de `ambiente-form.tsx` |
| `servicios-table.tsx` | Patrón de `bienes-table.tsx` |
| `cotizador.tsx` | Nuevo: líneas, tramos, totales |
| `muestra-form.tsx` | Nuevo: formulario por matriz |
| `custodia-timeline.tsx` | Nuevo |
| `etiqueta-muestra.tsx` | Patrón de `admin/etiquetas` |

### 11.3 Navegación

Agregar al `admin-nav.tsx`:

```
Panel · Personas · Servicios · Órdenes · Muestras · Bienes · Ambientes · Etiquetas · Catálogo
```

---

## 12. Plan de sprints

> Estimación para **1 desarrollador full-time**. Con 2 desarrolladores en paralelo, comprimir a ~3 semanas.

| Sprint | Duración | Entregable | Tareas |
|---|---|---|---|
| **S0 — Preparación** | 2–3 días | Tipos, DB extendido y seed de servicios | Extender `types.ts`; `normalizar()` en `db.ts`; script `scripts/importar-servicios.mjs`; `servicios-seed.ts`; seed de 3 personas y 2 instituciones |
| **S1 — Personas** | 4–5 días | CRUD de personas e instituciones | `repo` + `actions`; rutas; formularios; validación DNI/RUC; búsqueda; tests manuales |
| **S2 — Servicios y cotizador** | 5 días | Catálogo y cálculo de orden | Tabla de servicios; detalle; `precioUnitario()`; `cotizador.tsx`; líneas extra; totales; congelamiento |
| **S3 — Muestras y custodia** | 7–8 días | Recepción completa | `muestra-form` por matriz; códigos; máquina de estados; eventos; rechazo; línea de tiempo |
| **S4 — Etiqueta, tablero y cierre** | 5 días | Etiqueta, panel, export y QA | Etiqueta con QR; tablero; filtros; CSV; build; guion de prueba; correcciones |

**Total:** ~24–27 días hábiles (≈ 5 semanas con 1 dev, ≈ 3 con 2).

### 12.1 Orden de implementación recomendado

1. Tipos + normalización (sin UI) → build verde.
2. Personas → institución → servicios (datos).
3. Cotizador → orden.
4. Muestra → custodia → etiqueta.
5. Tablero → export → QA.

No empezar por la UI de muestras: sin servicios ni personas, el formulario no tiene a qué apuntar.

---

## 13. Definition of Done

- [ ] `npm run build` pasa sin errores de TypeScript.
- [ ] El `db.json` viejo se lee sin romper y se normaliza.
- [ ] Seed con 3 personas, 2 instituciones, los 172 servicios y 2 órdenes de ejemplo.
- [ ] Se puede crear persona, institución, orden y muestra desde la UI.
- [ ] El código de muestra es único y legible (`M-SUE-2026-0001`).
- [ ] La etiqueta imprime y el QR abre la ficha interna.
- [ ] La custodia no permite editar ni borrar eventos.
- [ ] El catálogo público sigue funcionando igual.
- [ ] DNI/RUC/teléfono/correo no aparecen en ninguna ruta pública.
- [ ] Export CSV de personas, órdenes y muestras.
- [ ] Guion de prueba manual documentado en `docs/09-mvp-implementado.md` (sección nueva).

---

## 14. Riesgos y supuestos

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Cargar 172 servicios a mano | Alto | Script de importación desde Excel + revisión por matriz |
| Ambigüedad de tramos (por orden vs. por muestra) | Medio | Se decide por orden y se documenta en la UI |
| 15 tipos vs. 5 matrices | Medio | Tabla de mapeo en el anexo A |
| `db.json` viejo sin claves nuevas | Alto | `normalizar()` idempotente |
| Scope creep hacia resultados | Alto | Resultados son Ola 2; la Ola 1 termina en custodia |
| Datos personales en logs o export | Alto | Serialización explícita y revisión de campos |
| Sin confirmación de IGV | Medio | Se muestra “precio referencial, sin IGV” hasta confirmar |
| Sin confirmación de vigencia de precios | Medio | Se etiqueta la lista como “2026, sujeta a confirmación” |

---

## 15. Después de la Ola 1

| Ola | Contenido | Depende de |
|---|---|---|
| Ola 2 | Resultados, QC, informes PDF, versionado | Muestras y servicios |
| Ola 3 | Reactivos, stock, vencimientos, SUNAT, préstamos, agua, visitas | Personas y catálogo |
| Ola 4 | Prisma/PostgreSQL, Auth.js, auditoría, archivos, despliegue | Todo lo anterior |

---

## Anexo A — Los 15 tipos de muestra

| Grupo | Tipos | Matriz |
|---|---|---|
| Suelo y afines | suelo, sedimento | SUELO |
| Vegetal | tejido vegetal | FOLIAR |
| Agua | riego, superficial, subterránea, potable | AGUA |
| Orgánicos | compost, bocashi, humus, guano, fertilizante orgánico, biol | ABONO |
| Enmiendas | enmienda agrícola | ENMIENDA |
| Otro | otro | según caso |

## Anexo B — Ejemplo de seed de servicios

```json
[
  {
    "codigo": "SUE-CAR-01",
    "nombre": "Caracterización de suelo",
    "matriz": "SUELO",
    "grupo": "Paquetes",
    "metodo": "Paquete de 21 parámetros",
    "unidad": "muestra",
    "precioBase": 70,
    "tramos": [
      { "desde": 1, "hasta": 50, "precio": 70 },
      { "desde": 51, "hasta": 100, "precio": 60 },
      { "desde": 101, "hasta": null, "precio": 50 }
    ],
    "activo": true,
    "notas": "CIC o CICE según pH"
  },
  {
    "codigo": "SUE-FER-01",
    "nombre": "Fertilidad de suelo",
    "matriz": "SUELO",
    "grupo": "Paquetes",
    "metodo": "pH, MO, N total, C, P y K disponibles",
    "unidad": "muestra",
    "precioBase": 40,
    "tramos": [],
    "activo": true,
    "notas": ""
  }
]
```

## Anexo C — Nomenclatura de códigos

| Entidad | Formato | Ejemplo |
|---|---|---|
| Persona | `PER-<año>-<secuencial>` | `PER-2026-0001` |
| Institución | `INS-<año>-<secuencial>` | `INS-2026-0001` |
| Orden | `OS-<año>-<secuencial>` | `OS-2026-0001` |
| Muestra | `M-<MATRIZ>-<año>-<secuencial>` | `M-SUE-2026-0001` |
| Servicio | `<MATRIZ>-<GRUPO>-<secuencial>` | `SUE-CAR-01` |

Matrices: `SUE`, `FOL`, `AGU`, `ABO`, `ENM`.

---

## Anexo D — Mapeo a Prisma (para la Ola 4)

No se implementa ahora, pero el modelo debe poder migrarse sin rediseño:

```prisma
model Persona {
  id              String   @id @default(uuid())
  tipoDocumento   String
  numeroDocumento String
  nombres         String
  apellidos       String
  telefono        String
  email           String
  direccion       String
  tipo            String
  facultad        String?
  institucionId   String?
  institucion     Institucion? @relation(fields: [institucionId], references: [id])
  ordenes         Orden[]
  muestras        Muestra[]
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@unique([tipoDocumento, numeroDocumento])
}

model Muestra {
  id          String   @id @default(uuid())
  codigo      String   @unique
  token       String   @unique
  ordenId     String
  personaId   String
  matriz      String
  tipoMuestra String
  estado      String
  orden       Orden    @relation(fields: [ordenId], references: [id])
  persona     Persona  @relation(fields: [personaId], references: [id])
  eventos     EventoCustodia[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

> El detalle completo (DDL, índices, vistas) se actualiza en [`04 — Modelo de datos`](04-modelo-de-datos.md) cuando se decida migrar.
