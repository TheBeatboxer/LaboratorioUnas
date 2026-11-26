# 10 — Documentación del cliente: lectura integral de los 37 documentos

> **Qué es este documento.** No es un resumen comercial ni una lista de deseos. Es el resultado de leer, página por página, los 37 archivos que el Laboratorio de Análisis de Suelos, Agua y Ecotoxicología de la UNAS entregó como contexto. Acá está lo que el laboratorio **realmente hace**, cómo lo hace, qué cobra, qué normas cumple, qué datos produce y qué le falta al MVP para dejar de ser un catálogo de bienes y convertirse en el sistema del laboratorio.
>
> **Cómo leerlo.** Si tenés 10 minutos: secciones 1 y 10. Si vas a diseñar la base de datos: 5 y 6. Si vas a implementar: 9, 10 y 12. Si vas a hablar con el cliente: 11 y 13-D.
>
> **Convención de citas.** `[archivo, p. N]` remite al PDF original y a su página impresa cuando el documento la trae; `[archivo, hoja X]` para Excel; `[archivo, §N]` para DOCX. Los textos extraídos están en `.analysis/text/` y las notas de lectura en `.analysis/notes/`.

---

## 0. Ficha del documento

| Campo | Valor |
|---|---|
| Título | Documentación integral del cliente y del dominio del laboratorio |
| Versión | 1.0 |
| Fecha | 2026-11-25 |
| Fuente primaria | 37 archivos entregados por el laboratorio (`documentosCliente/`) |
| Fuente secundaria | Documentación previa del proyecto (`docs/00` a `docs/09`) y MVP implementado (`src/`) |
| Volumen leído | 600 páginas PDF (41 recuperadas con OCR) + 9 libros Excel + 2 DOCX |
| Extensión textual | 178 222 palabras extraídas (132 416 de PDF, 44 351 de Excel y 1 455 de DOCX; sin contar OCR) |
| Nivel de lectura | Integral. No se muestreó: se leyeron todos los capítulos, tablas y anexos |
| Idioma | Español (Perú) |
| Audiencia | Equipo de desarrollo, jefatura del laboratorio, practicantes, TI de la UNAS |

---

## 1. Resumen ejecutivo

### 1.1 Qué hace realmente el laboratorio

El laboratorio no es solo un depósito de equipos. Es una **unidad prestadora de servicios analíticos** que opera, en la práctica, como un pequeño laboratorio comercial dentro de la universidad. Su cadena de valor completa es:

```
cliente pide análisis
   → recepción y codificación de muestra
   → preparación física
   → análisis fisicoquímico por matriz
   → control de calidad
   → interpretación y recomendación
   → informe
   → cobro y archivo
```

Alrededor de esa cadena existen **cinco procesos de apoyo** que hoy se registran en Excel y papel:

1. **Ingreso de personas al laboratorio** (control de acceso por DNI y facultad).
2. **Préstamo de materiales e instrumentos** (sin formato de devolución).
3. **Abastecimiento de agua destilada** (por litros).
4. **Abastecimiento de reactivos** (con implicancia SUNAT).
5. **Visitas guiadas** (colegios, institutos, universidades).

Y dos procesos institucionales:

6. **Convenio de cooperación CLEIBA/BIOLIFS – UNAS** (analítica de suelos para metabolómica, sin transferencia de dinero).
7. **Control de bienes fiscalizados** (RCBF de SUNAT, registro diario y reporte mensual).

El MVP actual cubre solo el **inventario físico y los ambientes**. Es decir, cubre el 15–20 % del dominio documentado. El resto está en este documento y en la sección 10 (brecha).

### 1.2 Los diez hallazgos que cambian el alcance

| # | Hallazgo | Evidencia | Consecuencia |
|---|---|---|---|
| 1 | El negocio principal es **vender análisis**, no administrar bienes | `PRECIOS DE SUELOS2026.xlsx` (172 servicios), etiqueta de recepción, 6 matrices | El sistema debe girar alrededor de muestra → servicio → resultado → informe |
| 2 | Hay **seis matrices analíticas** con parámetros, métodos y precios distintos | Suelo, foliar, agua, abonos, enmiendas/fertilizantes, roca/dolomita (agrupadas en 5 hojas de precios) | El catálogo no puede ser una lista plana; necesita matriz + parámetro + rango |
| 3 | El precio depende del **volumen de muestras** | Caracterización: 70 / 60 / 50 S/ según 1–50, 51–100, >100 | La cotización debe calcular tramos, no un precio fijo |
| 4 | El **muestreo es un servicio aparte** y no incluye viáticos | S/ 500 por muestra en todas las matrices | Hay que modelar servicio, viático y pasaje por separado |
| 5 | La **interpretación se reparte 10 % UNAS / 90 % especialista** (suelo y abonos) | Lista de precios, columna Observación | Es un acuerdo económico, no una nota; impacta liquidaciones |
| 6 | El laboratorio maneja **bienes fiscalizados SUNAT** | HCl, H₂SO₄, HNO₃, acetato de etilo, carbonatos, sulfatos, óxido de calcio, cloruro de amonio, cloruro de calcio, NaOH, KMnO₄, **cianuros y mercurio** | Sin registro diario/mensual hay riesgo de suspensión del RCBF |
| 7 | El **inventario real son tres inventarios paralelos** con llaves distintas | `SISTEMATIZACION 2022.xlsx`: material, reactivo, equipo | Un solo maestro con subtipos, no tres tablas |
| 8 | **No hay stock**: hay conteo de envases, sin entradas/salidas ni saldo | 433 envases, 165 códigos, peso bruto vacío | Se necesita kardex por movimiento, no un campo “cantidad” |
| 9 | **283 reactivos no tienen fecha de vencimiento** y hay vencidos desde 2017 | Hoja REACTIVO | Alerta y bloqueo por vencimiento son obligatorios |
| 10 | Hay **contradicciones técnicas** entre documentos (N por MO×0,05 vs. Kjeldahl; longitud de onda 660 vs. 670 nm) | `CARACTERIZACIÓN DE SUELO.pdf` vs. `UNAS 2015` | El sistema debe guardar método y versión, no solo el resultado |

### 1.3 Qué significa para el sistema

El sistema objetivo tiene **tres planos** que hoy están mezclados:

| Plano | Pregunta que responde | Módulos |
|---|---|---|
| **Comercial** | ¿Quién pide qué, cuánto cuesta, cómo se cobra? | Clientes, muestras, cotización, servicios, pagos |
| **Técnico** | ¿Qué se analizó, con qué método, qué salió, quién lo validó? | Análisis, resultados, QC, informes |
| **Logístico** | ¿Qué hay, dónde está, quién lo usa, cuánto queda? | Bienes, ambientes, stock, préstamos, reactivos, SUNAT |

El MVP actual solo tiene el tercer plano, y de forma parcial (sin stock ni préstamos). La recomendación no es reescribir: es **conservar el maestro de bienes** y agregar los planos comercial y técnico como módulos nuevos sobre el mismo modelo de datos.

---

## 2. Corpus documental y método

### 2.1 Composición

| Tipo | Archivos | Aporte principal |
|---|---|---|
| PDF técnicos y manuales | 18 | Métodos, muestreo, interpretación, seguridad |
| PDF de servicios y muestra | 2 | Catálogo de caracterización y etiqueta de recepción |
| PDF institucionales | 3 | Cuenta bancaria, EPP, mascarillas |
| PDF normativos | 3 | DS 268-2019-EF (2 copias), DL 1103 |
| Excel operativos | 5 | Formatos de ingreso, préstamo, agua, reactivos, visitas |
| Excel de inventario | 3 | Inventario actual e histórico (2 copias) |
| Excel de precios | 1 | Lista 2026, 5 hojas |
| DOCX | 2 | RCBF y convenio |

**Totales:** 37 archivos, 35 únicos por hash, 34 únicos por contenido (los anexos del DS 268 están duplicados con distinto nombre y distinto binario). 600 páginas PDF, 41 de ellas escaneadas y recuperadas con OCR.

### 2.2 Duplicados y calidad documental

| Duplicado | Observación |
|---|---|
| `METODOLOGIA.pdf` = `METODOLOGIA SUELOS.pdf` | Mismo hash. Uno es copia del otro |
| `SISTEMATIZACION 2022.xlsx` = `SISTEMATIZACION 2022 (1).xlsx` | Mismo hash. 20 095 palabras cada uno |
| `1430728-anexos-1-y-2-del-ds-268...pdf` ≈ `Anexos 1 y 2 del DS 268...pdf` | Mismo contenido, distinto binario |

Calidad:

- **6 PDF son solo imagen** o tienen páginas sin capa de texto: la guía MINAM (13 páginas), la guía de café (20), Metodología (1), EPP (1), Mascarillas (1), y varias figuras.
- **41 páginas** se rasterizaron y pasaron por OCR (macOS Vision + PyMuPDF). Calidad suficiente para tablas y texto corrido; no para fórmulas manuscritas.
- **2 DOCX** no tienen paginación; se citan por sección.
- **Los Excel no tienen diccionario de datos.** Los encabezados se interpretan por posición y por contenido; varios están desplazados.

### 2.3 Método de lectura

1. Extracción de texto con `pdftotext`/PyMuPDF y volcado de Excel a texto plano.
2. Detección de páginas vacías y OCR selectivo.
3. Lectura por lotes temáticos:

| Lote | Contenido | Nota |
|---|---|---|
| 1 | Formatos operativos, etiqueta, precios, RCBF, convenio, banco | `.analysis/notes/lote-1-nucleo-operativo.md` |
| 2 | Inventario histórico 2022 | `.analysis/notes/lote-2-sistematizacion-2022.md` |
| 3 | UNAS 2015 (fisicoquímica de suelos) | Lectura completa, 20 capítulos |
| 4 | Manual INIA 2024 (suelos y agua de riego) | Lectura completa |
| 5 | Bazán (procedimientos de suelos y agua) | Lectura completa |
| 6 | Guía MINAM de muestreo | Lectura completa |
| 7 | Protocolos específicos (compost, roca, dolomita, metales, micro, foliar, físicos, café, soluciones, EPP) | Lectura completa |
| 8 | DS 268, DL 1103 y modificatoria | Lectura completa |

4. Contraste cruzado: cada parámetro del catálogo se buscó en al menos un manual de método y en la lista de precios. Las discrepancias se registran en la sección 11.

### 2.4 Límites de la evidencia

- No hay **datos históricos de ventas** ni de muestras reales. Todo el volumen es inferido del catálogo y de los formatos.
- No hay **manual de calidad acreditado** ni certificado ISO 17025. Los protocolos son internos y citan normas, pero no hay evidencia de acreditación.
- No hay **contratos de personal** ni tarifario de horas. El reparto 10/90 es el único acuerdo económico documentado.
- El inventario está **desactualizado por diseño**: no hay fecha de corte ni responsable de la toma física.

---

## 3. Contexto institucional, actores y marco legal

### 3.1 Identidad

| Dato | Valor |
|---|---|
| Universidad | Universidad Nacional Agraria de la Selva (UNAS) |
| Facultad de origen | Facultad de Agronomía (según EPP y Mascarillas); el manual UNAS 2015 proviene de Recursos Naturales Renovables |
| Unidad | Laboratorio de Análisis de Suelos, Agua y Ecotoxicología |
| Ciudad | Tingo María, provincia de Leoncio Prado, región Huánuco |
| RUC institucional | 20172356720 |
| Cuenta recaudadora | Banco de la Nación, cuenta corriente y CCI institucionales (dato enmascarado en este documento) |
| Canal de atención | WhatsApp institucional publicado en la etiqueta |
| Lema | “Resultados confiables para una agricultura sostenible” |
| Jefatura | MSc. J. A. O. R. (nombre completo en el original; anonimizado acá) |

### 3.2 Actores y roles

| Actor | Qué hace | Datos que produce |
|---|---|---|
| **Cliente / productor** | Solicita análisis, entrega muestra, paga | Nombre/RUC/DNI, teléfono, correo, procedencia |
| **Jefe de laboratorio** | Autoriza, firma informes, representa al laboratorio en el convenio | Firma, responsabilidad técnica |
| **Analista / técnico** | Prepara muestra, ejecuta método, registra resultados | Resultados, observaciones, QC |
| **Supervisor de laboratorio** | Verifica aplicación de procedimientos | Visto bueno, no conformidades |
| **Practicante / tesista** | Usa equipos y materiales, recibe préstamos | DNI, facultad, curso, firma |
| **Especialista externo** | Interpreta y recomienda (90 % del honorario) | Informe de interpretación |
| **UNAS / administración** | Cobra, emite comprobante, recibe el 10 % | Pago, comprobante |
| **SUNAT** | Fiscaliza bienes químicos | RCBF, registro diario, reporte mensual |
| **CLEIBA / BIOLIFS (UNMSM)** | Socio científico del convenio | Muestras, resultados, publicaciones |
| **BIOCENTRO UNAS** | Co-ejecutor del convenio | Muestras, datos |

**Observación de diseño:** el DNI es la llave de persona en **todos** los formatos operativos. El RUC aparece solo en la etiqueta de muestra. Esto obliga a un modelo `Persona` con `tipoDocumento`, no a un campo “cliente” de texto libre.

### 3.3 Marco legal y normativo

| Norma | Qué regula | Impacto en el sistema |
|---|---|---|
| **DS 268-2019-EF** | Lista de insumos químicos y productos fiscalizados (Anexo 1: 34 sustancias; Anexo 2: 8 combustibles) | Marcar reactivos, llevar registro diario y reporte mensual |
| **DS 286-2025-EF** | Norma modificatoria del DS 268 | La lista puede cambiar; el catálogo debe ser versionado |
| **DL 1103** | Insumos químicos fiscalizados para minería/industria | Lista complementaria (mercurio, cianuros, etc.) |
| **RS 255-2013/SUNAT** | Forma de registrar y presentar operaciones | Define el formato del registro diario y del consolidado mensual |
| **RCBF** | Inscripción, vigencia 2 años, renovación, suspensión/baja | Alertas de vencimiento y checklist de renovación |
| **Guía MINAM de muestreo** | Plan, etiquetado, cadena de custodia, preservación | Campos obligatorios de muestra y custodia |
| **Manual INIA / UNAS 2015 / Bazán** | Métodos analíticos y unidades | Catálogo de métodos y validación de resultados |

**Reactivos del inventario que caen en alguna lista fiscalizada.** Verificado cruzando la hoja REACTIVO con el texto del DS 268 (Anexo 1) y del DL 1103:

| Reactivo | Fórmula | Norma | ¿Marcado en el inventario? |
|---|---|---|---|
| Acetato de etilo | C₄H₈O₂ | DS 268 | Sí |
| Ácido clorhídrico | HCl | DS 268 | Sí |
| Ácido nítrico | HNO₃ | DS 268 | **No** |
| Ácido sulfúrico | H₂SO₄ | DS 268 | Sí |
| Carbonato de sodio | Na₂CO₃ | DS 268 | Sí |
| Cloruro de amonio | NH₄Cl | DS 268 | **No** |
| Cloruro de calcio | CaCl₂ | DS 268 | **No** |
| Hidróxido de sodio | NaOH | DS 268 | **No** |
| Óxido de calcio | CaO | DS 268 | Sí |
| Permanganato de potasio | KMnO₄ | DS 268 | **No** |
| Sulfato de sodio (anhidro y decahidratado) | Na₂SO₄ | DS 268 | Sí (parcial) |
| Cianuro de sodio | NaCN | DL 1103 | **No** |
| Cianuro de potasio | KCN | DL 1103 | **No** |
| Mercurio (solución estándar, sulfato y óxido) | Hg / HgSO₄ / HgO | DL 1103 | **No** |

> **Ojo rojo:** el inventario tiene **cianuro de sodio, cianuro de potasio y mercurio** —los tres ítems del DL 1103— y ninguno está marcado como fiscalizado. Peor: hay **cinco sustancias del DS 268 sin marca** (ácido nítrico, cloruro de amonio, cloruro de calcio, hidróxido de sodio y permanganato de potasio). La marca “CONTROLADO/SUNAT” aparece de forma inconsistente: 8 filas con `RESTRICCIÓN = CONTROLADO`, 6 con `REFERENCIA = CONTROLADO SUNAT`, y el resto sin marca. El sistema no puede confiar en ese campo: debe tener un catálogo normativo propio y recalcular la marca por fórmula.
>
> **Nota:** el DS 268 también incluye acetona, amoníaco y tolueno, pero esos no aparecen en el inventario 2022. Si se compran, deben marcarse automáticamente.

### 3.4 Convenio CLEIBA / BIOLIFS – UNAS

| Elemento | Detalle |
|---|---|
| Partes | CLEIBA (UNMSM, Farmacia y Bioquímica) vía BIOLIFS; BIOCENTRO + Laboratorio de Suelos UNAS |
| Proyecto marco | UPLC acoplado a QTOF (UHPLC-HRMS-QTOF), contrato PE501085468-2023 Prociencia-BM |
| Objeto | Cooperación científica, capacitación, caracterización analítica, producción científica |
| Aporte UNMSM | Acceso al QTOF, soporte en metabolómica/proteómica |
| Aporte UNAS | Caracterización edafológica, muestreo, conservación de muestras |
| Dinero | **No hay transferencia de recursos económicos** |
| Propiedad intelectual | Según participación efectiva y normativa aplicable |
| Vigencia | 3 años, renovable por adenda |
| Salida anticipada | 30 días de aviso |
| Confidencialidad | Sí, sobre datos y resultados |

**Implicancia:** el sistema debe distinguir entre **servicio comercial** (con precio y pago) y **servicio de convenio** (sin precio, con compromiso de entregables y confidencialidad). Hoy no existe esa distinción en ningún formato.

---

## 4. Procesos AS-IS

### 4.1 Mapa general

```
┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│  RECEPCIÓN   │──▶│ PREPARACIÓN  │──▶│   ANÁLISIS   │──▶│   INFORME    │
│  muestra +   │   │ física y     │   │ por método   │   │ + interpret. │
│  etiqueta    │   │ química      │   │ + QC         │   │ + cobro      │
└──────────────┘   └──────────────┘   └──────────────┘   └──────────────┘
        │                                                        │
        └─────────────── cadena de custodia ────────────────────┘

Procesos de apoyo: ingreso de personas · préstamos · agua · reactivos · visitas
Procesos institucionales: convenio · RCBF/SUNAT · inventario
```

### 4.2 Recepción de muestras

**Entrada:** cliente con muestra física y datos.

**Formato:** `MODELO DE ETIQUETA DE RECEPCIÓN DE MUESTRAS.pdf` (3 páginas). No es una etiqueta pequeña: es una **ficha completa** que se pega o acompaña a la muestra.

**Bloques de la ficha:**

1. **Datos del cliente:** nombre o razón social, responsable, DNI/RUC, teléfono, correo, dirección.
2. **Procedencia:** departamento, provincia, distrito, sector/caserío/fundo, UTM Este/Norte (opcional), altitud msnm.
3. **Tipo de muestra (15 opciones):**

| Grupo | Tipos |
|---|---|
| Suelo y afines | suelo, sedimento |
| Vegetal | tejido vegetal |
| Agua | riego, superficial, subterránea, potable |
| Orgánicos | compost, bocashi, humus, guano, fertilizante orgánico, biol |
| Enmiendas | enmienda agrícola |
| Otro | otro |

4. **Información de la muestra:** código de campo/parcela, profundidad (0–20, 20–40, 40–60, otra), área representada (ha), fecha de muestreo, cultivo actual, cultivo anterior, edad del cultivo.
5. **Información específica por matriz:**
   - Suelo: textura aparente (arenoso/franco/arcilloso/desconocido); problema observado (bajo rendimiento, amarillamiento, marchitez, deficiencia, drenaje, salinidad, otro).
   - Tejido: especie, órgano (hoja, peciolo, fruto, raíz, tallo, flor, otro), estado fenológico (vegetativo, floración, fructificación, cosecha).
   - Agua: fuente (río, quebrada, pozo, reservorio, canal, manantial, potable, otro); uso (riego, consumo animal, consumo humano, acuicultura, industrial, ambiental).
   - Enmiendas/compost: tipo de material (compost, bocashi, humus, guano, cal agrícola, yeso agrícola, fertilizante orgánico, otro); tiempo de elaboración.
6. **Análisis solicitados (checklist):**
   - Suelos: fertilidad completa, caracterización física, textura, metales pesados, micronutrientes, carbono orgánico, azufre, silicio, otro.
   - Tejidos: nutricional completo, macronutrientes, micronutrientes, metales pesados, otro.
   - Agua: calidad para riego, fisicoquímica, metales pesados, CE, pH, otro.
7. **Recomendaciones de envío:**

| Matriz | Cantidad | Envase | Conservación |
|---|---|---|---|
| Suelo | 500 g – 1 kg | Bolsa hermética identificada | Evitar contaminación con fertilizantes |
| Tejido | 200 g – 500 g fresco | Bolsa de papel o ventilada | Identificar especie, órgano y estado |
| Agua | mínimo 1 L | Plástico limpio | 4 °C; para metales, envase lavado con ácido |
| Compost/enmienda | 500 g – 1 kg | Bolsa limpia rotulada | Homogéneo |

**Salida:** muestra codificada + ficha + (si aplica) cadena de custodia.

**Problemas del AS-IS:**

- El código de muestra no tiene regla visible de generación (no hay contador, no hay año, no hay matriz).
- La ficha no tiene campo de **responsable de recepción** ni **fecha/hora de ingreso**.
- No hay campo de **peso recibido** ni de **condición de la muestra** (aunque los protocolos lo exigen).
- No hay vínculo entre la ficha y la **cotización** o el **pago**.
- La cadena de custodia se menciona en la guía MINAM, pero no está integrada a la ficha.

### 4.3 Análisis

**Secuencia técnica observada:**

1. **Preparación física:** secado, molienda, tamizado (<2 mm), homogeneización, cuarteo.
2. **Preparación química:** soluciones extractantes, digestión, destilación, curvas de calibración.
3. **Lectura instrumental:** potenciómetro, conductímetro, espectrofotómetro UV-Vis, absorción atómica (EAA), balanza, mufla, estufa.
4. **Cálculo:** fórmulas con peso de muestra, volumen, dilución y pureza.
5. **Control de calidad:** blanco, duplicado, fortificado, material de referencia.
6. **Registro:** cuaderno o Excel; no se documenta un LIMS.

**Puntos críticos:**

- El **pH** define el camino analítico: si pH > 5,5 se reporta CIC por acetato de amonio; si pH < 5,5 se reporta CIC efectiva por KCl y acidez cambiable (Al + H). Un mismo suelo puede requerir ambos caminos.
- La **lectura en EAA** se cobra por hora (S/ 100) y el equipo requiere 15 min de calentamiento + 5 min por lámpara. Es un recurso con costo de oportunidad.
- Los **estándares** se preparan a mano; hay un documento entero de cálculos (`PREPARACION DE SOLUCIONES...NEIRA.pdf`).
- No hay trazabilidad entre la muestra y el **lote de reactivo** usado. Si un reactivo está vencido, no se sabe qué resultados están afectados.

### 4.4 Informe y recomendación

**Producto:** informe de ensayo con resultados por parámetro + interpretación + recomendación de fertilización.

**Lógica de interpretación (documentada en la guía de café y UNAS 2015):**

1. Comparar cada resultado con una tabla de rangos (pH, CE, MO, N, P, K, Ca, Mg, CIC, saturación de bases, saturación de Al).
2. Calcular relaciones catiónicas (Ca/Mg, Ca/K, Mg/K, K/Mg).
3. Convertir ppm a kg/ha usando el **peso de la capa arable** (ej. 2 025 t/ha para 15 cm de profundidad con Da 1,35).
4. Estimar el N disponible: MO × 5 % = N orgánico; N orgánico × tasa de mineralización (2–3 % en selva > 600 msnm); × 30–40 % de disponibilidad.
5. Estimar P y K disponibles con factores de disponibilidad (P 20–25 %, K 40–50 %).
6. Calcular la dosis a aplicar = extracción del cultivo − oferta del suelo; ajustar por eficiencia del fertilizante (N 60 %, P 25 %, K 70 %, enmienda cálcica 70 %).
7. Convertir a producto comercial (ej. urea, fosfato diamónico, KCl, cal).

**Implicancia:** el informe no es una tabla de números; es un **motor de cálculo**. El sistema puede empezar guardando resultados y rangos, y luego agregar el cálculo asistido. Pero el modelo debe preverlo desde el inicio (campos de unidad, base de expresión, factor de conversión).

### 4.5 Préstamo de materiales

**Formato:** `FORMATO DE PRESTAMO DE MATERIALES E INSTRUMENTOS DE LABORATORIO.xlsx`.

**Campos:** n°, fecha, apellido materno, apellido paterno, nombres, DNI, facultad o área, curso, cantidad solicitada, material o instrumento solicitado, firma.

**Problemas:**

- **No hay formato de devolución.** El control es de una sola vía.
- No hay stock previo ni saldo posterior.
- No hay estado del material al salir ni al volver.
- No hay sanción o recordatorio por no devolución.
- “Facultad o área” mezcla dos catálogos (facultades vs. áreas internas).

### 4.6 Agua destilada y reactivos

**Agua destilada:** n°, fecha, apellidos, nombres, DNI, facultad o área, curso, **cantidad en litros**, firma. No hay costo, saldo ni producción.

**Reactivos:** mismos datos + **reactivo solicitado** y cantidad. Acá sí hay implicancia SUNAT: si el reactivo es fiscalizado, la salida debe registrarse en el libro diario.

**Problemas comunes:**

- No se descuenta del inventario.
- No se registra lote ni vencimiento.
- No se vincula al curso ni al proyecto.
- No hay firma de quien entrega.

### 4.7 Visitas guiadas

**Formato:** n°, fecha, apellidos, nombres, DNI, **universidad/instituto/organización**, facultad, motivo, firma.

**Diferencia clave:** no es una visita individual; es un **grupo** con una institución. El modelo necesita `Visita` (cabecera) + `Visitante` (detalle), no una fila por persona.

### 4.8 Bienes fiscalizados (AS-IS)

1. Inscripción en RCBF (gratuita, vigencia 2 años).
2. Registro diario de operaciones por establecimiento.
3. Consolidado mensual a SUNAT.
4. Conservación de documentos y hojas de seguridad.
5. Renovación antes del vencimiento.

**Hoy:** no hay evidencia de que el registro diario se lleve en el laboratorio. El inventario marca algunos reactivos, pero no hay libro, ni reporte, ni alerta de vencimiento del RCBF. Es el **riesgo legal más alto** del proyecto.

### 4.9 Inventario (AS-IS)

**Dos archivos, tres familias de bienes.** El inventario no es uno solo: son tres conjuntos con llaves distintas, repartidos entre el archivo actual y el histórico.

| Archivo | Hoja | Filas de datos | Contenido |
|---|---|---|---|
| `Inventario.xlsx` | HOJA 1 | 39 | matraces Erlenmeyer y Kitasato |
| `Inventario.xlsx` | HOJA 1 (2) | 64 | probetas y matraces |
| `Inventario.xlsx` | HOJA 1 (3) | 9 | balanzas + material de vidrio mezclado |
| `Inventario.xlsx` | HOJA 1 (4) | 1 | floculadores (cantidad 6) |
| `SISTEMATIZACION 2022.xlsx` | MATERIAL | 77 | probetas y matraces, con más atributos |
| `SISTEMATIZACION 2022.xlsx` | REACTIVO | 433 | reactivos (único relevamiento de reactivos) |
| `SISTEMATIZACION 2022.xlsx` | EQUIPOS E INSTRUMENTOS | 16 | equipos (EAA + 15 numerados) |

| Familia | Llave | Registros | Problema |
|---|---|---|---|
| Material | nombre + modelo + capacidad | 77 filas (2022) | `ITEM` vacío; roto no se descuenta |
| Reactivo | `CODLAB` | 433 envases, 165 códigos | Sin stock; 283 sin vencimiento |
| Equipo | serie + patrimonio | 16 equipos | Todos “regular”; sin calibración |

> **Hallazgo fuerte:** el `Inventario.xlsx` actual **no tiene reactivos**. El único relevamiento de reactivos es el de 2022. Es decir, el stock de químicos no se ha vuelto a inventariar en al menos tres años, y encima ese archivo no tiene cantidades reales.

**Datos duros:**

- 433 envases de reactivo; 165 códigos únicos → un reactivo tiene varios envases.
- 283 envases con `FECHA VENC = NO INDICA` (65 %).
- Fechas de vencimiento desde 2017; los lotes más frecuentes vencen en 2022-12 (14), 2024-06 (12), 2022-04 (10) y 2023-06 (7).
- 14 filas marcadas como controladas SUNAT, pero de forma inconsistente; los cianuros, el mercurio y cinco sustancias del DS 268 (nítrico, cloruro de amonio, cloruro de calcio, NaOH y permanganato) no están marcados.
- `PESO BRUTO` y `CANTIDAD APROXIMADA` vacías en todas las filas → no hay stock real.
- 8 materiales rotos que siguen contando en la cantidad.
- Solo el EAA tiene serie (`EL05113732`) y código patrimonial.
- Equipos: 6 floculadores, 5 balanzas de mesa, 4 balanzas de precisión, 1 EAA Varian SpectrAA 55B.
- El EAA es el único equipo con trazabilidad patrimonial y es justamente el que se alquila por hora.

**Conclusión AS-IS:** el inventario no sirve para decidir compras, no sirve para auditar y no sirve para SUNAT. Sirve solo como lista de referencia.

---

## 5. Modelo de datos derivado

### 5.1 Vista conceptual

```
Persona ──< Muestra >── ServicioSolicitado ──> Servicio (catálogo)
   │            │                                   │
   │            ├──< Analisis >── Resultado         │
   │            │        │                          │
   │            │        └── ControlCalidad         │
   │            └── Informe                         │
   │
   └──< Prestamo >── Bien
   └──< Abastecimiento >── Bien
   └──< Visita >── Institucion

Bien ──< Movimiento >── Ambiente
  │
  ├── Material
  ├── Reactivo ──< LoteReactivo >── RestriccionSUNAT
  └── Equipo ──< Calibracion >
```

### 5.2 Entidades

| Entidad | Campos mínimos | Origen |
|---|---|---|
| **Persona** | tipoDoc (DNI/RUC), numero, nombres/razón social, teléfono, correo, dirección, tipoUsuario (pregrado, posgrado, tesista, practicante, visitante, productor, empresa), facultad, código de matrícula | Formatos + etiqueta |
| **Institucion** | nombre, tipo (universidad, instituto, colegio, empresa, OG), RUC | Visitas + convenio |
| **Muestra** | codigo, clienteId, matriz, tipoMuestra, procedencia (depto/prov/distrito/sector/UTM/altitud), profundidad, área, cultivoActual, cultivoAnterior, edadCultivo, fechaMuestreo, fechaIngreso, peso, condición, observaciones | Etiqueta |
| **Servicio** | codigo, matriz, nombre, parámetro, unidad, precioBase, tramoMin, tramoMax, incluyeMuestreo, incluyeInterpretacion, vigencia | Precios 2026 |
| **SolicitudServicio** | muestraId, servicioId, cantidad, precioAplicado, descuento, subtotal | Cotización |
| **Cotizacion** | numero, clienteId, fecha, estado, subtotal, IGV (si aplica), total, condiciones | Nuevo |
| **Analisis** | muestraId, servicioId, metodoId, fechaInicio, fechaFin, analistaId, estado, observaciones | Procesos |
| **Metodo** | codigo, nombre, norma, matriz, técnica, unidad, versión, rango, límite de detección | Manuales |
| **Resultado** | analisisId, valor, unidad, base (seca/húmeda), incertidumbre, interpretación, validadoPor | Informes |
| **ControlCalidad** | lote, tipo (blanco/duplicado/fortificado/CRM), resultado, criterio, cumple | Protocolos |
| **Informe** | numero, clienteId, muestraIds, fecha, firma, estado, archivo | Procesos |
| **Bien** | codigo, nombre, tipo (material/reactivo/equipo), marca, modelo, serie, capacidad, unidad, estado, situación, ubicacionId, responsable, valor, proveedor, fechaAdquisición | Inventario |
| **LoteReactivo** | bienId, codLab, lote, fechaVenc, cantidadInicial, cantidadActual, pureza, grado, fórmula, PM, restricción | Inventario |
| **Movimiento** | bienId, loteId, tipo (alta/entrada/salida/ajuste/baja/préstamo/devolución/traslado), cantidad, motivo, usuario, fecha | Kardex |
| **Prestamo** | personaId, bienId, cantidad, curso, fechaSalida, fechaDevoluciónPrevista, fechaDevoluciónReal, estado, garantía | Formato préstamo |
| **Abastecimiento** | personaId, bienId (agua/reactivo), cantidad, unidad, curso, fecha | Formatos |
| **Visita** | institucionId, fecha, motivo, responsable, nVisitantes | Formato visitas |
| **Convenio** | contraparte, objeto, vigenciaInicio, vigenciaFin, confidencialidad, entregables | Convenio |
| **RegistroSUNAT** | fecha, bienId, operación (ingreso/egreso), cantidad, saldo, documento | RCBF |
| **Usuario** | personaId, email, rol, estado, últimoAcceso | MVP actual |

### 5.3 Catálogos maestros

| Catálogo | Valores |
|---|---|
| Matriz | suelo, tejido vegetal, agua, abono orgánico, enmienda/fertilizante, roca/dolomita |
| Tipo de muestra | 15 valores de la etiqueta |
| Profundidad | 0–20, 20–40, 40–60, otra |
| Tipo de usuario | pregrado, posgrado, tesista, practicante, visitante, productor, empresa |
| Estado de bien | bueno, regular, malo, fuera de servicio |
| Situación | disponible, en uso, en mantenimiento, prestado, baja |
| Estado de muestra | recibida, en preparación, en análisis, validada, informada, rechazada |
| Estado de análisis | pendiente, en proceso, completado, validado, observado |
| Restricción SUNAT | ninguna, controlado, precursor, explosivo |
| Rol | ADMIN, TECNICO, ANALISTA, RECEPCION, CLIENTE (futuro) |

### 5.4 Reglas de integridad

- `Muestra.codigo` único y legible (año + matriz + secuencia).
- `Bien.codigo` único (hoy `LS-YYYY-####`).
- `LoteReactivo.codLab` no único: un código puede tener varios envases.
- `Movimiento` inmutable; el saldo se calcula, no se edita.
- `Resultado` no se borra: se versiona o se anula con motivo.
- `Persona` con DNI/RUC validado; no se permite muestra sin cliente identificado.
- `Servicio.precio` con vigencia; una cotización guarda el precio aplicado, no el actual.
- `Ambiente.publico = false` implica que sus bienes no salen en catálogo.

---

## 6. Reglas de negocio y control de calidad

### 6.1 Recepción

| Código | Regla | Fuente |
|---|---|---|
| RN-01 | No se recibe muestra sin cliente identificado (DNI/RUC) y procedencia | Etiqueta |
| RN-02 | No se recibe muestra sin tipo de matriz y análisis solicitados | Etiqueta |
| RN-03 | La cantidad mínima es 500 g (suelo/compost), 200 g (tejido), 1 L (agua) | Etiqueta |
| RN-04 | Muestra de agua para metales requiere envase lavado con ácido y 4 °C | Etiqueta |
| RN-05 | Toda muestra que cruce laboratorio externo requiere cadena de custodia | Guía MINAM §3.4 |
| RN-06 | Muestra con sello violado no se analiza | Guía MINAM §3.5 |
| RN-07 | El código de muestra se asigna al ingreso y es único | Propuesta |

### 6.2 Análisis

| Código | Regla | Fuente |
|---|---|---|
| RN-10 | pH > 5,5 → CIC por acetato de amonio; pH < 5,5 → CICE por KCl + acidez cambiable | UNAS 2015 cap. 13–15 |
| RN-11 | El resultado se expresa en la unidad del método (%, ppm, meq/100 g, dS/m, mg/kg) | Manuales |
| RN-12 | La base es explícita: seca al aire (TFSA), seca a 105 °C o húmeda | Protocolos |
| RN-13 | Toda curva de calibración requiere ≥5 estándares y R² ≥ 0,995 | Roca fosfórica; compost |
| RN-14 | El blanco, duplicado y CRM se registran por lote analítico | Protocolos |
| RN-15 | Un resultado fuera de control no se reporta; se repite | Protocolos |
| RN-16 | El método y su versión quedan asociados al resultado | Propuesta |

### 6.3 Control de calidad

| Matriz / protocolo | Frecuencia | Criterio |
|---|---|---|
| UNAS 2015 (suelos) | 2 repeticiones + 1 blanco cada 30 muestras | ±10 % |
| Compost/estiércol | 1 blanco + 1 duplicado cada 20 + 1 fortificado + 1 CRM por lote | Recuperación 90–110 %; duplicados <10 % |
| Roca fosfórica (P) | Blanco + duplicado cada 20 + ≥5 estándares | R² ≥ 0,995; recuperación 95–105 % |
| Roca fosfórica (Ca) | Blanco instrumental + estándar cada 10 + duplicado cada 20 + CRM | Recuperación 90–110 %; lantano obligatorio |
| Dolomita (Ca/Mg) | Blanco + duplicado cada 20 + CRM | Diferencia entre duplicados ≤5 %; CaO+MgO 40–55 % |
| Foliar | Según protocolo de digestión | Duplicados y CRM |

**Observación:** el criterio de duplicados es **<10 %** en compost y **≤5 %** en dolomita. No hay un criterio único; el sistema debe guardar el criterio por método, no global.

### 6.4 Comerciales

| Código | Regla | Fuente |
|---|---|---|
| RN-20 | Caracterización de suelos: 70 S/ (1–50), 60 S/ (51–100), 50 S/ (>100) | Precios 2026 |
| RN-21 | Fertilidad de suelos: 40 S/ (pH, MO, N, C, P, K) | Precios 2026 |
| RN-22 | Muestreo: 500 S/ por muestra, no incluye viáticos ni pasajes | Precios 2026 |
| RN-23 | Interpretación: 60 S/ suelo, 100 S/ foliar, 150 S/ abonos; el reparto 10 % UNAS / 90 % especialista está documentado para suelo y abonos | Precios 2026 |
| RN-24 | Alquiler de tubos: 20 S/ día + garantía 300 S/ + DNI vigente | Precios 2026 |
| RN-25 | Lectura EAA: 100 S/ hora (15 min calentamiento + 5 min por lámpara) | Precios 2026 |
| RN-26 | El precio aplicado se congela al momento de la cotización | Propuesta |
| RN-27 | Servicio de convenio no genera cobro, pero sí entregable | Convenio |

### 6.5 Legales

| Código | Regla | Fuente |
|---|---|---|
| RN-30 | Todo reactivo del DS 268/DL 1103 se marca automáticamente por fórmula | DS 268 |
| RN-31 | Todo movimiento de fiscalizado se registra el mismo día | RCBF |
| RN-32 | El consolidado mensual se genera antes del cierre del mes | RS 255-2013 |
| RN-33 | RCBF se renueva antes de 2 años; alerta a 90/60/30 días | RCBF |
| RN-34 | Reactivo vencido no se usa y se bloquea en el sistema | Protocolos |
| RN-35 | Se conserva hoja técnica y MSDS de cada fiscalizado | RCBF |

### 6.6 Publicación y privacidad

| Código | Regla | Fuente |
|---|---|---|
| RN-40 | El catálogo público solo muestra campos de la lista blanca | MVP `docs/09` |
| RN-41 | Nunca se publican DNI, RUC, teléfono, correo, dirección, coordenadas ni resultados | Etiqueta + privacidad |
| RN-42 | Un ambiente oculto oculta sus bienes | MVP |
| RN-43 | El QR abre la ficha por token, no por código secuencial | MVP |
| RN-44 | Los datos de muestras y resultados son confidenciales por defecto | Convenio |

---

## 7. Catálogo de servicios y precios 2026

### 7.1 Estructura

`PRECIOS DE SUELOS2026.xlsx` tiene **5 hojas** y **172 servicios**:

| Hoja | Servicios | Rango de precios |
|---|---|---|
| SUELO | 52 | 20–500 S/ |
| FOLIAR | 31 | 20–500 S/ |
| AGUA | 30 | 10–500 S/ |
| ABONOS | 36 | 20–500 S/ |
| ENMIENDAS Y FERTILIZANTES | 23 | 20–500 S/ |

Cada fila tiene: n°, tipo de servicio, tipo de muestra, cantidad, precio, observación. **No hay columna de unidad de medida, duración, costo directo ni margen.** El precio es por muestra, salvo muestreo (por muestra), alquiler (por día) y EAA (por hora).

### 7.2 Suelo (52 ítems)

**Paquetes:**

| Servicio | Precio | Incluye |
|---|---|---|
| Caracterización 1–50 muestras | 70 S/ | 21 parámetros listados (CIC o CICE según pH): pH, MO, N total, C, arena, limo, arcilla, clase textural, P disponible, K disponible, CIC, Ca/Mg/K/Na cambiables, CICE, Al y H cambiables, % base cambiable, % acidez cambiable, % saturación de Al |
| Caracterización 51–100 | 60 S/ | Mismo paquete |
| Caracterización >100 | 50 S/ | Mismo paquete |
| Fertilidad | 40 S/ | pH, MO, N total, C, P disponible, K disponible |

**Parámetros individuales:**

| Grupo | Precio | Ítems |
|---|---|---|
| Básicos | 20 S/ | pH, CE, carbonatos, % humedad, color |
| Disponibles | 30 S/ | Cd, Pb, Zn, Mn, Fe, Cu |
| B, S, Si | 50 S/ | B, S, Si disponibles |
| CIC / CICE | 40 S/ | CIC, CICE |
| Cambiables | 30 S/ | Ca, Mg, K, Na, Al, H |
| Cálculos | 60 S/ | % base cambiable, % acidez cambiable, % saturación de Al |
| Físicos | 30 S/ | clase textural, punto de marchitez, capacidad de campo, Da, Dr, porosidad |
| Totales | 60 S/ | Cd, Pb, Fe, Zn, Mn, Cu totales |
| Totales peligrosos | 100 S/ | As, Cr, Hg, Mo totales |
| MO/N/C | 30 S/ | MO, N, C |

**Servicios especiales:**

| Servicio | Precio | Condición |
|---|---|---|
| Muestreo por muestra | 500 S/ | No incluye viáticos ni pasajes |
| Alquiler de tubos/día | 20 S/ | Garantía 300 S/ + DNI vigente |
| Interpretación y recomendación | 60 S/ | 10 % UNAS / 90 % especialista |
| Lectura EAA/hora | 100 S/ | 15 min calentamiento + 5 min por lámpara |

### 7.3 Foliar (31 ítems)

| Servicio | Precio |
|---|---|
| Análisis especial foliar (humedad, materia seca, MO, ceniza, N, P, K) | 100 S/ |
| Humedad, materia seca, MO húmeda/seca, ceniza húmeda/seca | 20 S/ |
| N, P₂O₅, Ca, Mg, K, Na, Cu, Zn, Mn, Fe, Cd, Pb, S, B | 60 S/ |
| Cl, As, Hg, Cr, Mo | 100 S/ |
| Color | 30 S/ |
| Peso seco | 30 S/ |
| Interpretación | 100 S/ |
| Muestreo | 500 S/ |
| Lectura EAA/hora | 100 S/ |

### 7.4 Agua (30 ítems)

| Grupo | Precio | Ítems |
|---|---|---|
| Básicos | 10–20 S/ | temperatura (10), pH (20), CE (20) |
| Cationes y metales | 60 S/ | Ca, Mg, Na, K, Fe, Mn, Cu, Zn, Cd, Pb |
| Aniones y especiales | 100 S/ | alcalinidad, carbonatos, bicarbonatos, cloruros, sulfatos, boro, nitratos, As, Hg, Cr, turbidez |
| Sólidos | 50 S/ | sólidos disueltos totales |
| Físicos | 30 S/ | potencial redox, salinidad, gravedad específica |
| Muestreo | 500 S/ | No incluye viáticos |
| Lectura EAA/hora | 100 S/ | |

### 7.5 Abonos (36 ítems)

| Servicio | Precio | Incluye |
|---|---|---|
| PAQUETE A | 40 S/ | humedad, materia seca, MO, ceniza |
| PAQUETE B | 120 S/ | Fe, Mn, Zn, Cu |
| PAQUETE C | 120 S/ | Ca, Mg, Na, K |
| Parámetros individuales | 20–100 S/ | N, P₂O₅, Ca, Mg, K, Na, Cu, Zn, Mn, Fe, pH, CE, C/N, Cd, Pb, S, B, Cl, Co, As, Hg, Cr, Mo, Si |
| Interpretación | 150 S/ | 10 % UNAS / 90 % especialista |
| Muestreo | 500 S/ | |

**Matrices cubiertas:** abonos orgánicos e inorgánicos, sustratos sólidos y líquidos, bioles, gallinaza, cuyasa, pollasa, bocashi, estiércol de vacuno, de ovino y otros.

### 7.6 Enmiendas y fertilizantes (23 ítems)

**Matrices:** caliza, dolomita, roca fosfórica, calcita, magnetita, rocas, minerales, fertilizantes sólidos y líquidos, extractos, alimentos.

| Grupo | Precio |
|---|---|
| Humedad, materia seca, pH, CE | 20 S/ |
| N, P₂O₅, Ca, Mg, K, Na, Cu, Zn, Mn, Fe, Cd, Pb | 60 S/ |
| S, B, Cl, Si, Co | 100 S/ |
| Muestreo | 500 S/ |

### 7.7 Servicios transversales

| Servicio | Precio | Nota |
|---|---|---|
| Muestreo (todas las matrices) | 500 S/ | No incluye viáticos ni pasajes |
| Interpretación | 60 / 100 / 150 S/ | Suelo / foliar / abonos |
| Lectura EAA | 100 S/ hora | Recurso compartido |
| Alquiler de tubos | 20 S/ día | Garantía 300 S/ + DNI |
| Análisis especial foliar | 100 S/ | Paquete |

### 7.8 Observaciones comerciales

- **No hay IGV explícito.** La UNAS es entidad pública; hay que confirmar si los precios incluyen o no impuesto.
- **No hay descuento por convenio** ni por volumen fuera de los tramos de caracterización.
- **No hay precio de “reanálisis”** ni de “muestra adicional”.
- **No hay precio de “informe duplicado”** ni de “envío”.
- **No hay costo de viáticos** definido: depende del destino.
- **El reparto 10/90** es un acuerdo de honorarios, no un descuento al cliente.
- **Hay errores de tipeo** en la lista: “PLOMO DISPOBIBLE”, “ESTIECOL”, “MAGNETITA” (probablemente magnesita), “CANT” siempre 1.
- **La lista no tiene fecha de aprobación ni firma:** solo el año “2026” en el título.

---

## 8. Métodos analíticos por matriz

### 8.1 Suelo — fisicoquímico (UNAS 2015)

| Parámetro | Método | Unidad | Referencia |
|---|---|---|---|
| Textura | Bouyoucos (hidrómetro) | % arena/limo/arcilla | Cap. 3, p. 27 |
| Densidad aparente | Probeta / cilindro | g/cm³ | Cap. 4, p. 39 |
| Densidad real | Picnómetro | g/cm³ | Cap. 4 |
| Porosidad | Cálculo (1 − Da/Dr) | % | Cap. 4 |
| Agua en el suelo | Gravimetría 105 °C | % | Cap. 5, p. 51 |
| Infiltración | Velocidad de infiltración | cm/h o mm/h | Cap. 6, p. 63 |
| pH | Potenciómetro, relación 1:1 | adimensional | Cap. 7, p. 71 |
| CE | Conductímetro, extracto acuoso | dS/m | Cap. 7 |
| Carbonato de calcio | Calcimetría / neutralización ácida | % | Cap. 8, p. 77 |
| Carbono orgánico | Walkley & Black | % | Cap. 9, p. 83 |
| Materia orgánica | CO × 1,724 | % | Cap. 9 |
| Nitrógeno total | Micro-Kjeldahl (digestión, destilación, titulación) | % | Cap. 10, p. 93 |
| Fósforo disponible | Olsen modificado (NaHCO₃ 0,5 M, pH 8,5) | ppm | Cap. 11, p. 101 |
| Potasio disponible | Acetato de amonio 1 N, pH 7,0 | ppm / kg K₂O/ha | Cap. 12, p. 110 |
| CIC | Acetato de amonio 1 N, pH 7,0 | meq/100 g | Cap. 13, p. 121 |
| Bases cambiables | Extracto de amonio + EAA | meq/100 g | Cap. 14, p. 127 |
| Acidez cambiable (Al + H) | KCl 1 N + método de Yuan | meq/100 g | Cap. 15, p. 141 |
| Interpretación | Tablas de rangos | — | Cap. 18, p. 168 |

**Detalle del método de N:** 1 g de suelo + 1 g de mezcla catalizadora (K₂SO₄ + CuSO₄ + Se) + 3 mL H₂SO₄ concentrado; digestión hasta líquido claro; destilación con NaOH; recepción en H₃BO₃ 2 %; titulación con HCl 0,2 N. **El texto tiene un error de copia:** el paso 10.7.2 se titula “Determinación de Fósforo” dentro del capítulo de N.

**Detalle del método de P:** 2 g de suelo + carbón activado + 20 mL NaHCO₃ 0,5 M pH 8,5; agitación 30 min; filtración; 3 mL de extracto + 10 mL de molibdato + reductor; lectura a 660 nm. **El texto dice 670 nm en la lista de equipos y 660 nm en el procedimiento.**

### 8.2 Suelo — físicos

| Parámetro | Método | Unidad | Precio |
|---|---|---|---|
| Densidad aparente | Cilindro de volumen conocido | g/cm³ | 30 S/ |
| Densidad real | Picnómetro | g/cm³ | 30 S/ |
| Porosidad total | Cálculo Da/Dr | % | 30 S/ |
| Capacidad de campo | Saturación y drenaje libre | % | 30 S/ |
| Punto de marchitez | Pedotransferencia | % | 30 S/ |
| Agua disponible | CC − PMP | % | 30 S/ |
| Humedad | Gravimetría 105 °C | % | 20 S/ |

### 8.3 Foliar

Dos vías documentadas:

| Vía | Extracto | Métodos |
|---|---|---|
| **Húmeda** | Digestión ácida HNO₃ + HClO₄ | Ca/Mg/K/Na por EAA; P por metavanadato; Fe/Mn/Zn/Cu por EAA; S por turbidimetría; B por azometina-H; Cd/Pb por EAA; N por Kjeldahl; carbonatos por neutralización ácida |
| **Seca** | Digestión ácida HCl | Mismos elementos, con espectrofotometría de absorción atómica |

**Equipos citados:** estufa 105 °C (Memert), mufla 660 °C (Therm Concept), espectro UV-Vis (Thermo Scientific), EAA Varian, Kjeldahl Buchi.

**Parámetros del catálogo:** humedad, materia seca, MO húmeda/seca, ceniza húmeda/seca, N, P₂O₅, Ca, Mg, K, Na, Cu, Zn, Mn, Fe, Cd, Pb, S, B, Cl, As, Hg, Cr, Mo, color, peso seco.

### 8.4 Agua

**Manual INIA (2024)** y **Bazán** cubren:

| Grupo | Parámetros |
|---|---|
| Físicos | pH, CE, temperatura, turbidez, sólidos disueltos, salinidad, gravedad específica, potencial redox |
| Cationes | Ca, Mg, Na, K |
| Aniones | carbonatos, bicarbonatos, cloruros, sulfatos, nitratos |
| Metales | Fe, Mn, Cu, Zn, Cd, Pb, As, Hg, Cr |
| Especiales | boro, alcalinidad |

**Interpretación:** clases C1–C4 (salinidad) y S1–S4 (sodio), gráfico de Olías; normas de Richards citadas por Acosta y Salvadori.

**Preservación:** 4 °C; para metales, envase lavado con ácido; mínimo 1 L.

### 8.5 Abonos y enmiendas

| Matriz | Métodos |
|---|---|
| Estiércol vacuno / gallinaza | Humedad 105 °C; ceniza 550 °C; pH 1:10; CE dS/m a 25 °C; N Kjeldahl; P molibdovanadato; K/Na/Ca/Mg/Cu/Fe/Zn/Mn por EAA; digestión húmeda HNO₃-HClO₄ |
| Roca fosfórica | Ca por EAA; P por metavanadato (420 nm); digestión ácida |
| Dolomita / caliza | Ca y Mg por complexometría EDTA (negro de eriocromo T y murexida); Mg por diferencia |
| Compost / bocashi / humus | Humedad, ceniza, MO, pH, CE, N, P, K, Ca, Mg, Na, microelementos |
| Fertilizantes | Humedad, materia seca, N, P₂O₅, K₂O, Ca, Mg, Na, micro, metales |

**Rangos de referencia (estiércol vacuno / gallinaza):**

| Parámetro | Vacuno | Gallinaza |
|---|---|---|
| N (%) | 1,5–3,0 | 2,0–5,0 |
| P₂O₅ (%) | 0,5–2,0 | 1,5–4,0 |
| K₂O (%) | 1,0–3,0 | 1,5–3,5 |
| Ca (%) | 0,5–2,5 | 2,0–10,0 |
| Mg (%) | 0,2–1,0 | 0,3–1,5 |
| pH | 7,0–8,5 | 7,5–9,0 |
| CE (dS/m) | 3–12 | 8–25 |

**Rangos de roca fosfórica de Bayóvar:** P₂O₅ 28–32 %, CaO 35–45 %, CaO/P₂O₅ 1,2–1,6.

**Dolomita comercial:** CaO + MgO 40–55 %.

### 8.6 Metales pesados

| Parámetro | Método | Precio |
|---|---|---|
| Cd total | USEPA 3050 + EAA | 60 S/ |
| Cd soluble | Lectura directa EAA | 30 S/ |
| Cd disponible | EDTA + EAA | 30 S/ |
| Pb disponible | EDTA + EAA | 30 S/ |
| Pb total | USEPA 3050B + EAA | 60 S/ |
| As total | USEPA 3050B + ICP-OES/EAA-HG | 100 S/ |
| Hg total | Digestión + vapor frío | 100 S/ |
| Cr total | USEPA 3050B + ICP-OES/EAA | 100 S/ |
| Mo total | USEPA 3050B + ICP-OES/EAA | 100 S/ |

**Unidad:** mg/kg (ppm).

### 8.7 Micronutrientes

| Parámetro | Método | Precio |
|---|---|---|
| Fe, Cu, Zn, Mn disponibles | Mehlich III + EAA | 30 S/ |
| B disponible | Azometina-H | 50 S/ |
| S disponible | Fosfato monocálcico + turbidimetría (SO₄²⁻) | 50 S/ |
| Si disponible | Acetato de calcio 0,5 M pH 4,0 + molibdato azul | 50 S/ |
| Fe, Cu, Zn, Mn totales | USEPA 3050B + EAA/ICP-OES | 60 S/ |

### 8.8 Unidades y expresión

| Magnitud | Unidad | Dónde |
|---|---|---|
| Concentración de nutrientes | % (N, P, K, Ca, Mg, MO, ceniza) | Suelo, foliar, abonos |
| Disponible | ppm o mg/kg | Suelo, foliar |
| Cambiable | meq/100 g o cmol(+)/kg | Suelo |
| CIC | meq/100 g | Suelo |
| CE | dS/m o mS/cm | Suelo, agua, abonos |
| Densidad | g/cm³ | Suelo |
| Humedad | % | Todas |
| Óxidos | P₂O₅, K₂O, CaO, MgO | Foliar, abonos, enmiendas |

**Regla:** el mismo nutriente puede expresarse como elemento o como óxido. El sistema debe guardar **ambos** o guardar la base y la conversión. Ejemplo: P × 2,291 = P₂O₅; K × 1,205 = K₂O; Ca × 1,399 = CaO; Mg × 1,658 = MgO.

### 8.9 Interpretación

**Tablas UNAS 2015 (cap. 18):**

| Parámetro | Bajo | Medio | Alto |
|---|---|---|---|
| MO (%) | <2 | 2–4 | >4 |
| N total (%) | <0,1 | 0,1–0,2 | >0,2 |
| P disponible (ppm) | <7 | 7–14 | >14 |
| K disponible (ppm) | <100 | 100–240 | >240 |
| K disponible (kg K₂O/ha) | <300 | 300–600 | >600 |
| % saturación de bases | <35 | 35–80 | >80 |
| Aluminio cambiable (%) | <50 | 50–70 | >70 |

**Salinidad (CE, dS/m):** 0–2 no salino; 2–4 muy ligeramente; 4–8 ligeramente; 8–16 moderadamente; >16 fuertemente.

**Carbonatos (%):** <1 bajo; 1–5 medio; 5–15 alto; >15 muy alto.

**Relaciones catiónicas ideales:** Ca/Mg 5–8; Ca/K 14–16; Mg/K 1,8–2,5; K/Na >1,5.

**Manual INIA (tabla 20):** pH de extremadamente ácido (3,6–4,4) a muy fuertemente alcalino (>9,0); CE 0–3,9 sin peligro, 4–8 peligro, >8 fuertemente salino; microelementos por rangos de deficiencia a exceso.

**Guía de café (documento de interpretación):** rangos ideales para café (pH 4,5–6,5; MO >4 %; CICE >12 meq/100 g; saturación de bases 60–80 %; P >10 ppm; saturación de Al 10–30 %), tasas de mineralización por zona (selva >600 msnm: 2–3 %), disponibilidad (N 30–40 %, P 20–25 %, K 40–50 %) y eficiencia de fertilizantes (N 60 %, P 25 %, K 70 %, cal 70 %).

**Contradicción importante:** `CARACTERIZACIÓN DE SUELO.pdf` estima N total como **MO × 0,05** (es decir, asume 5 % de N en la MO). UNAS 2015 determina N por **micro-Kjeldahl**. Son dos cosas distintas: una es una estimación rápida; la otra es una medición. El sistema no debe mezclarlas silenciosamente.

---

## 9. Requisitos derivados

> Los códigos `RF-01` a `RF-62` ya existen en `docs/02-requisitos.md` para el MVP de inventario. Acá se usa la serie `RF-LAB-*` para no colisionar.

### 9.1 Funcionales

#### A. Clientes y muestras

| Código | Requisito | Prioridad |
|---|---|---|
| RF-LAB-01 | Registrar personas con tipo y número de documento, tipo de usuario, facultad y contacto | Ahora |
| RF-LAB-02 | Registrar instituciones (universidad, instituto, colegio, empresa, OG) con RUC | Ahora |
| RF-LAB-03 | Registrar muestra con los 15 tipos, procedencia, profundidad, área, cultivos y datos por matriz | Ahora |
| RF-LAB-04 | Generar código único de muestra por año y matriz | Ahora |
| RF-LAB-05 | Adjuntar cadena de custodia y foto de la muestra | Siguiente |
| RF-LAB-06 | Registrar condición y peso de la muestra al ingreso | Ahora |
| RF-LAB-07 | Rechazar muestra incompleta con motivo | Ahora |
| RF-LAB-08 | Buscar muestras por cliente, código, fecha, matriz y estado | Ahora |

#### B. Servicios y cotización

| Código | Requisito | Prioridad |
|---|---|---|
| RF-LAB-10 | Mantener catálogo de servicios por matriz, parámetro, unidad y precio | Ahora |
| RF-LAB-11 | Aplicar tramos de precio por volumen (1–50, 51–100, >100) | Ahora |
| RF-LAB-12 | Cotizar seleccionando muestra + servicios y calcular subtotal/total | Ahora |
| RF-LAB-13 | Agregar muestreo, interpretación, alquiler y EAA como líneas aparte | Ahora |
| RF-LAB-14 | Congelar el precio aplicado en la cotización | Ahora |
| RF-LAB-15 | Registrar pago, comprobante y saldo | Siguiente |
| RF-LAB-16 | Distinguir servicio comercial de servicio de convenio | Siguiente |

#### C. Análisis, resultados e informes

| Código | Requisito | Prioridad |
|---|---|---|
| RF-LAB-20 | Registrar análisis por muestra, método, analista y fechas | Ahora |
| RF-LAB-21 | Guardar resultado con valor, unidad, base y método | Ahora |
| RF-LAB-22 | Validar resultado contra rango del método | Siguiente |
| RF-LAB-23 | Registrar QC por lote (blanco, duplicado, fortificado, CRM) | Siguiente |
| RF-LAB-24 | Bloquear informe si el QC no cumple | Siguiente |
| RF-LAB-25 | Generar informe PDF con resultados, interpretación y firma | Siguiente |
| RF-LAB-26 | Versionar resultados y auditoría de cambios | Siguiente |
| RF-LAB-27 | Calcular conversiones elemento ↔ óxido y ppm ↔ kg/ha | Fase 2 |
| RF-LAB-28 | Asistir la recomendación de fertilización con factores de eficiencia | Fase 2 |

#### D. Inventario y reactivos

| Código | Requisito | Prioridad |
|---|---|---|
| RF-LAB-30 | Maestro único de bienes con subtipo material/reactivo/equipo | Ahora |
| RF-LAB-31 | Lote de reactivo con CODLAB, vencimiento, pureza, grado y fórmula | Ahora |
| RF-LAB-32 | Kardex por movimiento (entrada, salida, ajuste, baja, préstamo, devolución) | Ahora |
| RF-LAB-33 | Saldo calculado, no editable | Ahora |
| RF-LAB-34 | Alerta de vencimiento a 90/60/30 días y bloqueo | Ahora |
| RF-LAB-35 | Baja de material roto con motivo y reposición | Siguiente |
| RF-LAB-36 | Equipos con serie, patrimonio, calibración y certificación | Siguiente |
| RF-LAB-37 | Importación Excel con mapeo y detección de duplicados | Siguiente |

#### E. Préstamos e insumos

| Código | Requisito | Prioridad |
|---|---|---|
| RF-LAB-40 | Préstamo con solicitante, curso, cantidad y fecha de devolución | Ahora |
| RF-LAB-41 | Devolución con estado del bien y sanción/recordatorio | Ahora |
| RF-LAB-42 | Abastecimiento de agua destilada por litros | Ahora |
| RF-LAB-43 | Abastecimiento de reactivo con descuento de stock | Ahora |
| RF-LAB-44 | Garantía de tubos (300 S/ + DNI) y devolución | Siguiente |

#### F. Visitas y convenios

| Código | Requisito | Prioridad |
|---|---|---|
| RF-LAB-50 | Visita guiada con institución, motivo y grupo de visitantes | Siguiente |
| RF-LAB-51 | Convenio con vigencia, entregables y confidencialidad | Fase 2 |
| RF-LAB-52 | Registro de publicaciones y productos del convenio | Fase 2 |

#### G. SUNAT y cumplimiento

| Código | Requisito | Prioridad |
|---|---|---|
| RF-LAB-60 | Catálogo normativo DS 268 / DL 1103 versionado | Ahora |
| RF-LAB-61 | Marcar reactivo fiscalizado automáticamente por fórmula | Ahora |
| RF-LAB-62 | Registro diario de operaciones por establecimiento | Ahora |
| RF-LAB-63 | Consolidado mensual exportable | Ahora |
| RF-LAB-64 | Alerta de vencimiento del RCBF (2 años) | Ahora |
| RF-LAB-65 | Adjuntar hoja técnica y MSDS | Siguiente |

#### H. Reportes y tablero

| Código | Requisito | Prioridad |
|---|---|---|
| RF-LAB-70 | Tablero de muestras por estado, matriz y cliente | Ahora |
| RF-LAB-71 | Reporte de ingresos por servicio y por mes | Siguiente |
| RF-LAB-72 | Reporte de stock crítico y vencimientos | Ahora |
| RF-LAB-73 | Reporte de préstamos vencidos | Ahora |
| RF-LAB-74 | Exportación CSV/Excel de cada módulo | Ahora |

### 9.2 No funcionales

| Código | Requisito | Criterio |
|---|---|---|
| RNF-LAB-01 | Privacidad por defecto | DNI, RUC, contacto, coordenadas y resultados nunca públicos |
| RNF-LAB-02 | Auditoría inmutable | Toda escritura deja usuario, fecha y valor anterior |
| RNF-LAB-03 | Integridad transaccional | Un movimiento de stock no puede dejar saldo negativo |
| RNF-LAB-04 | Disponibilidad | 99 % en horario laboral; modo lectura si falla la nube |
| RNF-LAB-05 | Usabilidad | Recepción de muestra en <3 minutos |
| RNF-LAB-06 | Rendimiento | Búsqueda de muestra <1 s con 50 000 registros |
| RNF-LAB-07 | Accesibilidad | WCAG 2.1 AA |
| RNF-LAB-08 | Respaldo | Diario, con prueba de restauración mensual |
| RNF-LAB-09 | Exportación | Todos los datos exportables sin dependencia del proveedor |
| RNF-LAB-10 | Multiestablecimiento | Preparado para más de un laboratorio/RCBF |

### 9.3 Priorización

| Ola | Contenido | Valor |
|---|---|---|
| **Ola 1 (MVP+)** | Clientes, muestras, catálogo, cotización, kardex, vencimientos, préstamos, SUNAT diario | Cierra el 70 % del dolor operativo |
| **Ola 2** | Análisis, resultados, QC, informes, pagos, visitas | Cierra el negocio principal |
| **Ola 3** | Interpretación asistida, convenio, multi-laboratorio, analítica | Escala y diferenciación |

---

## 10. Brecha frente al MVP

### 10.1 Lo que ya existe

| Módulo | Estado | Archivo |
|---|---|---|
| Catálogo público | ✅ | `src/app/page.tsx` |
| Ficha por QR | ✅ | `src/app/b/[token]` |
| Generación de QR | ✅ | `src/app/api/qr` |
| Etiquetas imprimibles | ✅ | `src/app/admin/etiquetas` |
| Dashboard | ✅ | `src/app/admin` |
| Inventario (alta/edición/baja) | ✅ | `src/lib/actions.ts` |
| Ambientes | ✅ | `src/lib/repo.ts` |
| Historial de movimientos | ✅ | `Bien.historial` |
| Roles demo | ✅ | cookie `unas_session` (sesión demo) |
| Persistencia JSON | ✅ | `data/db.json` |
| Importación Excel | ❌ | — |
| Subida de fotos | ❌ | — |
| Préstamos | ❌ | — |
| Stock/kardex | ❌ | — |
| Muestras/análisis | ❌ | — |

### 10.2 Matriz de brecha

| Capacidad documentada | ¿MVP? | Brecha | Ola |
|---|---|---|---|
| Registro de personas por DNI | ❌ | Entidad `Persona` + formulario | 1 |
| Recepción de muestras | ❌ | Entidad `Muestra` + código + ficha | 1 |
| Catálogo de 172 servicios | ❌ | Entidad `Servicio` + precios + tramos | 1 |
| Cotización | ❌ | Entidad `Cotizacion` + cálculo | 1 |
| Préstamo con devolución | ❌ | Entidad `Prestamo` + estado | 1 |
| Agua destilada por litros | ❌ | Entidad `Abastecimiento` | 1 |
| Reactivos con lote/vencimiento | Parcial | `Bien` no tiene lote, vencimiento ni fórmula | 1 |
| Kardex / stock | ❌ | `Movimiento` con cantidad y saldo | 1 |
| Registro SUNAT diario/mensual | ❌ | Entidad `RegistroSUNAT` + export | 1 |
| Alerta RCBF | ❌ | Configuración + recordatorio | 1 |
| Análisis y resultados | ❌ | `Analisis`, `Resultado`, `Metodo` | 2 |
| Control de calidad | ❌ | `ControlCalidad` + criterios | 2 |
| Informe PDF | ❌ | Generador + firma | 2 |
| Interpretación y recomendación | ❌ | Motor de rangos + conversiones | 3 |
| Visitas guiadas | ❌ | `Visita` + `Visitante` | 2 |
| Convenio | ❌ | `Convenio` + entregables | 3 |
| Pagos y comprobantes | ❌ | `Pago` + integración | 2 |
| Importación Excel | ❌ | Mapeo + validación | 2 |
| Fotos de bienes | ❌ | Subida S3/MinIO | 2 |

### 10.3 Ruta de evolución

```
MVP actual (bienes + ambientes + QR)
   │
   ├─ Ola 1: Persona · Muestra · Servicio · Cotización · Kardex · Préstamo · SUNAT
   │         (4–6 semanas)
   │
   ├─ Ola 2: Análisis · Resultado · QC · Informe · Pago · Visita · Fotos · Importación
   │         (6–8 semanas)
   │
   └─ Ola 3: Interpretación · Convenio · Multi-laboratorio · Analítica
             (6–10 semanas)
```

**Decisión clave:** no migrar a PostgreSQL en la Ola 1 si el volumen sigue siendo bajo. Pero **sí** aislar `repo.ts` y definir el esquema Prisma ahora, para que la migración sea un cambio de capa, no una reescritura.

---

## 11. Riesgos, contradicciones y preguntas abiertas

### 11.1 Contradicciones documentales

| # | Contradicción | Documentos | Impacto | Resolución propuesta |
|---|---|---|---|---|
| C-01 | N total por MO × 0,05 vs. micro-Kjeldahl | `CARACTERIZACIÓN DE SUELO.pdf` vs. `UNAS 2015` | Dos resultados distintos para el mismo parámetro | Guardar `metodoId`; no calcular N desde MO salvo que el cliente lo pida como estimación |
| C-02 | P leído a 660 vs. 670 nm | `UNAS 2015` cap. 11 | Curva y resultado dependen de la longitud de onda | Estandarizar 660 nm y corregir el manual |
| C-03 | Paso de N titulado “Determinación de Fósforo” | `UNAS 2015` cap. 10 | Error de copia que confunde al analista | Corregir manual; el sistema no depende del título |
| C-04 | “Aluminio cambiable (%)” con rangos <50/50–70/>70 | `UNAS 2015` cap. 18 | Es saturación de Al, no Al cambiable (meq/100 g) | Separar `Al cambiable` de `% saturación de Al` |
| C-05 | Umbral de pH 5,5 (lista de precios) vs. 5,6 (UNAS 2015 cap. 13–15) | `PRECIOS 2026` vs. `UNAS 2015` | El camino CIC/CICE cambia según el umbral | Usar 5,5 como umbral y documentarlo |
| C-06 | Duplicados <10 % vs. ≤5 % | Compost vs. dolomita | Criterio distinto por método | Guardar criterio por método |
| C-07 | “Unidad” en inventario contiene cantidad | `Inventario.xlsx` | Confusión cantidad/unidad | Separar `cantidad` y `unidadMedida` |
| C-08 | Estado “roto” sigue sumando cantidad | `SISTEMATIZACION 2022.xlsx` | Stock inflado | Baja automática o estado `BAJA` |
| C-09 | Restricción SUNAT en dos columnas distintas | Hoja REACTIVO | Marca incompleta | Catálogo normativo por fórmula |
| C-10 | Precios sin IGV ni vigencia | `PRECIOS 2026` | Ambigüedad legal/comercial | Confirmar con administración |
| C-11 | “Magnetita” en enmiendas | `PRECIOS 2026` | Probable magnesita | Confirmar con el cliente |
| C-12 | No hay formato de devolución de préstamo | Formatos | Pérdida de materiales | Implementar devolución obligatoria |

### 11.2 Riesgos operativos

| Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|
| Suspensión del RCBF por no llevar registro diario | Media | Alto | Módulo SUNAT en Ola 1 |
| Uso de reactivo vencido | Alta | Alto | Bloqueo por vencimiento y alerta |
| Pérdida de muestras por falta de cadena de custodia | Media | Alto | Ficha + custodia digital |
| Duplicidad de códigos de muestra | Alta | Medio | Secuencia única por año/matriz |
| Stock irreal | Alta | Medio | Kardex y toma física inicial |
| Dependencia de una sola persona | Alta | Alto | Documentación y roles |
| Rotación de practicantes | Alta | Medio | Documentación viva y pares |

### 11.3 Riesgos de datos y privacidad

| Riesgo | Mitigación |
|---|---|
| DNI/RUC expuestos en catálogo público | Lista blanca de campos y pruebas automatizadas |
| Resultados de clientes visibles por URL | Token aleatorio + autorización por rol |
| Coordenadas UTM que revelan ubicación de fundos | No publicar; acceso interno |
| Datos del convenio bajo confidencialidad | Marcar expediente como confidencial |
| Pérdida de datos por JSON | Respaldo diario y migración a PostgreSQL |

### 11.4 Preguntas para el cliente

1. ¿Los precios incluyen IGV? ¿La UNAS emite factura o recibo?
2. ¿El laboratorio está acreditado por INACAL? ¿Qué alcance?
3. ¿Quién es el responsable del RCBF y dónde está el libro diario?
4. ¿Cuántas muestras se procesan por mes y por matriz?
5. ¿Cuántos clientes activos hay y qué porcentaje son productores, estudiantes y empresas?
6. ¿Se cobra el muestreo por muestra o por visita?
7. ¿Los viáticos se cobran aparte o se incluyen en el S/ 500?
8. ¿El 10/90 de interpretación se liquida cómo y con qué documento?
9. ¿Qué pasa si el cliente no recoge la muestra o no paga?
10. ¿Se conservan las muestras? ¿Por cuánto tiempo?
11. ¿Quién firma los informes y con qué potestad?
12. ¿El convenio CLEIBA genera muestras que también pasan por el laboratorio?
13. ¿Se quiere integrar con el sistema de patrimonio de la UNAS?
14. ¿El catálogo público debe mostrar precios?
15. ¿Se necesita facturación electrónica o basta un registro interno?

---

## 12. Matriz de trazabilidad

### 12.1 Cómo se usa

Cada fila conecta **un documento** con **un hallazgo** y **un requisito**. Sirve para tres cosas:

1. Justificar por qué existe cada requisito.
2. Saber qué documento revisar si un requisito cambia.
3. Detectar requisitos sin fuente (inventados) o fuentes sin requisito (huecos).

La versión CSV está en `docs/10-trazabilidad.csv` para filtrar en Excel.

### 12.2 Matriz

| Documento | Hallazgo | Requisito |
|---|---|---|
| `MODELO DE ETIQUETA DE RECEPCIÓN DE MUESTRAS.pdf` | 15 tipos de muestra, datos por matriz, análisis solicitados, cantidades mínimas | RF-LAB-03, RF-LAB-06, RF-LAB-07 |
| `FORMATO DE INGRESO AL LABORATORIO.xlsx` | Control de acceso por DNI, tipo de usuario y facultad | RF-LAB-01 |
| `FORMATO DE PRESTAMO DE MATERIALES...xlsx` | Préstamo sin devolución ni stock | RF-LAB-40, RF-LAB-41 |
| `FORMATO DE ABASTECIMIENTO DE AGUA DESTILADA.xlsx` | Consumo por litros sin saldo | RF-LAB-42 |
| `FORMATO DE ABASTECIMIENTO DE REACTIVOS.xlsx` | Consumo de reactivo con implicancia SUNAT | RF-LAB-43, RF-LAB-61 |
| `FORMATO DE VISITAS GUIADAS...xlsx` | Visita grupal por institución | RF-LAB-50 |
| `PRECIOS DE SUELOS2026.xlsx` | 172 servicios, 5 matrices, tramos, muestreo, interpretación, EAA, tubos | RF-LAB-10 a RF-LAB-14 |
| `Registro para el Control de los Bienes Fiscalizado.docx` | RCBF, registro diario, consolidado mensual, 2 años | RF-LAB-60 a RF-LAB-65 |
| `Convenio_Colaboracion_CLEIBA_UNAS...docx` | Convenio sin dinero, 3 años, confidencialidad | RF-LAB-16, RF-LAB-51, RF-LAB-52 |
| `Cuenta Corriente del Banco de la Nación.pdf` | Cuenta recaudadora institucional | RF-LAB-15 |
| `Inventario.xlsx` | 4 hojas inconsistentes, “unidad” = cantidad, sin ubicación | RF-LAB-30, RF-LAB-37 |
| `SISTEMATIZACION 2022.xlsx` | 433 envases, 165 códigos, 283 sin vencimiento, 14 SUNAT, 8 fiscalizados sin marca | RF-LAB-31 a RF-LAB-36 |
| `ANALISIS FISICO-QUIMICO DE SUELOS UNAS 2015.pdf` | 20 capítulos, métodos, QC cada 30 muestras, tablas de interpretación | RF-LAB-20 a RF-LAB-22, RF-LAB-27 |
| `Manual para el análisis de suelos agrícolas y agua para riego.pdf` | Muestreo, métodos, tabla 20, calidad de agua | RF-LAB-03, RF-LAB-21 |
| `BAZAN.pdf` | Seguridad, SI, métodos, agua de riego | RF-LAB-21, RNF-LAB-02 |
| `07_guia-para-el-muestreo-de-suelos-final.pdf` | Plan, profundidades, etiquetado, custodia, preservación | RF-LAB-03, RF-LAB-05, RF-LAB-06 |
| `Analisis de suelo - [autor].pdf` (guía de café) | Interpretación café, mineralización, disponibilidad, eficiencia | RF-LAB-27, RF-LAB-28 |
| `PROTOCOLO ANALÍTICO INTEGRAL PARA ESTIÉRCOL...pdf` | Humedad, ceniza, pH, CE, N, P, K, micro, QC, rangos | RF-LAB-20, RF-LAB-23 |
| `protocolo roca.pdf` | Ca por EAA, P por metavanadato, QC, rangos Bayóvar | RF-LAB-20, RF-LAB-23 |
| `PROTOCOLO.pdf` | Dolomita por EDTA, QC ≤5 %, CaO+MgO 40–55 % | RF-LAB-20, RF-LAB-23 |
| `METALES PESADOS.pdf` | Cd, Pb, As, Hg, Cr, Mo, precios y métodos | RF-LAB-10, RF-LAB-21 |
| `MICRONUTRIENTES DE SUELO.pdf` | Fe, Cu, Zn, Mn, B, S, Si, precios y métodos | RF-LAB-10, RF-LAB-21 |
| `ANALISIS FISICO DE SUELOS.pdf` | Da, Dr, porosidad, CC, PMP, humedad | RF-LAB-10, RF-LAB-21 |
| `CARACTERIZACIÓN DE SUELO.pdf` | Paquete 70 S/, 21 parámetros, N por MO×0,05 | RF-LAB-10, C-01 |
| `METODOLOGIA.pdf` | Lista de 16 métodos analíticos | RF-LAB-21 |
| `METODOS ANALÍTICOS Foliar_VIA HUMEDA.pdf` | Digestión HNO₃-HClO₄, EAA, metavanadato | RF-LAB-21 |
| `METODOS ANALÍTICOS Foliar_VIA SECA.pdf` | Digestión HCl, EAA | RF-LAB-21 |
| `Muestreo de hojas y raíces de café en vivero.pdf` | 20–30 plantas, 50–100 hojas, 100–200 g raíces, ficha | RF-LAB-03, RF-LAB-05 |
| `PREPARACION DE SOLUCIONES...NEIRA.pdf` | Cálculo de patrones, pureza, capacidad de campo | RF-LAB-21 |
| `EPP.pdf` / `MASCARILLAS.pdf` | EPP y mascarillas (imágenes) | RNF-LAB-02 (seguridad) |
| `Decreto Legislativo N 1103.pdf` | Lista complementaria de fiscalizados | RF-LAB-60 |
| `Anexos 1 y 2 del DS 268-2019-EF...pdf` | 34 sustancias + 8 combustibles | RF-LAB-60, RF-LAB-61 |
| `Metodos_analisis_P_fertilizantes_VistosoAntilen2018.pdf` | Métodos de P en fertilizantes | RF-LAB-21 |
| `docs/09-mvp-implementado.md` | Lo ya construido y sus límites | Sección 10 |

---

## 13. Anexos

### A. Índice de fuentes

| # | Archivo | Tipo | Páginas / hojas | Palabras | Uso |
|---|---|---|---|---|---|
| 1 | `07_guia-para-el-muestreo-de-suelos-final.pdf` | PDF | 72 | 19 680 | Muestreo y custodia |
| 2 | `1430728-anexos-1-y-2-del-ds-268-2019-ef-y-norma-modificatoria.pdf` | PDF | 4 | 897 | SUNAT |
| 3 | `ANALISIS FISICO DE SUELOS.pdf` | PDF | 2 | 518 | Físicos |
| 4 | `ANALISIS FISICO-QUIMICO DE SUELOS UNAS 2015.pdf` | PDF | 192 | 24 589 | Métodos de suelo |
| 5 | `Analisis de suelo - [autor].pdf` (guía de café) | PDF | 20 | 40 + OCR | Interpretación café |
| 6 | `Anexos 1 y 2 del DS 268-2019-EF y Norma Modificatoria.pdf` | PDF | 4 | 897 | SUNAT |
| 7 | `BAZAN.pdf` | PDF | 92 | 32 731 | Métodos y seguridad |
| 8 | `CARACTERIZACIÓN DE SUELO.pdf` | PDF | 4 | 1 451 | Paquete y precios |
| 9 | `Convenio_Colaboracion_CLEIBA_UNAS_Laboratorio_Suelos (1).docx` | DOCX | — | 965 | Convenio |
| 10 | `Cuenta Corriente del Banco de la Nación.pdf` | PDF | 1 | 30 | Cobro |
| 11 | `Decreto Legislativo N 1103.pdf.pdf` | PDF | 1 | 21 | SUNAT |
| 12 | `EPP.pdf` | PDF | 1 | 43 | Seguridad |
| 13 | `FORMATO DE ABASTECIMIENTO DE AGUA DESTILADA.xlsx` | XLSX | 1 | 51 | Agua |
| 14 | `FORMATO DE ABASTECIMIENTO DE REACTIVOS.xlsx` | XLSX | 1 | 51 | Reactivos |
| 15 | `FORMATO DE INGRESO AL LABORATORIO.xlsx` | XLSX | 1 | 59 | Acceso |
| 16 | `FORMATO DE PRESTAMO DE MATERIALES E INSTRUMENTOS DE LABORATORIO .xlsx` | XLSX | 1 | 57 | Préstamos |
| 17 | `FORMATO DE VISITAS GUIADAS AL LABORATORIO.xlsx` | XLSX | 1 | 47 | Visitas |
| 18 | `Inventario.xlsx` | XLSX | 4 | 1 445 | Inventario actual |
| 19 | `MASCARILLAS.pdf` | PDF | 1 | 107 | Seguridad |
| 20 | `METALES PESADOS.pdf` | PDF | 2 | 562 | Metales |
| 21 | `METODOLOGIA SUELOS.pdf` | PDF | 1 | 2 | Métodos |
| 22 | `METODOLOGIA.pdf` | PDF | 1 | 2 | Métodos (duplicado) |
| 23 | `METODOS ANALÍTICOS Foliar_VIA HUMEDA.pdf` | PDF | 1 | 134 | Foliar |
| 24 | `METODOS ANALÍTICOS Foliar_VIA SECA.pdf` | PDF | 2 | 151 | Foliar |
| 25 | `MICRONUTRIENTES DE SUELO.pdf` | PDF | 3 | 862 | Micro |
| 26 | `MODELO DE ETIQUETA DE RECEPCIÓN DE MUESTRAS.pdf` | PDF | 3 | 407 | Recepción |
| 27 | `Manual para el análisis de suelos agrícolas y agua para riego (1).pdf` | PDF | 75 | 35 050 | Métodos |
| 28 | `Metodos_analisis_P_fertilizantes_VistosoAntilen2018.pdf` | PDF | 70 | 10 509 | P en fertilizantes |
| 29 | `Muestreo de hojas y raíces de café en vivero.pdf` | PDF | 7 | 761 | Muestreo café |
| 30 | `PRECIOS DE SUELOS2026.xlsx` | XLSX | 5 | 2 451 | Catálogo |
| 31 | `PREPARACION DE SOLUCIONES APLICADO A SUELOS (NEIRA).pdf` | PDF | 6 | 378 | Soluciones |
| 32 | `PROTOCOLO ANALÍTICO INTEGRAL PARA ESTIÉRCOL DE VACUNO Y GALLINAZA.pdf` | PDF | 12 | 888 | Compost |
| 33 | `PROTOCOLO.pdf` | PDF | 10 | 756 | Dolomita |
| 34 | `Registro para el Control de los Bienes Fiscalizado.docx` | DOCX | — | 490 | RCBF |
| 35 | `SISTEMATIZACION 2022 (1).xlsx` | XLSX | 3 | 20 095 | Inventario histórico |
| 36 | `SISTEMATIZACION 2022.xlsx` | XLSX | 3 | 20 095 | Inventario histórico (duplicado) |
| 37 | `protocolo roca.pdf` | PDF | 13 | 950 | Roca fosfórica |

**Totales:** 600 páginas PDF, 178 222 palabras extraídas (incluye Excel y DOCX), 41 páginas OCR.

### B. Glosario

| Término | Definición |
|---|---|
| **AS-IS** | Proceso tal como ocurre hoy, sin mejoras |
| **CIC** | Capacidad de intercambio catiónico |
| **CICE** | Capacidad de intercambio catiónico efectiva |
| **CRM** | Material de referencia certificado |
| **EAA** | Espectrofotometría de absorción atómica |
| **RCBF** | Registro para el Control de los Bienes Fiscalizados (SUNAT) |
| **TFSA** | Tierra fina seca al aire |
| **MO** | Materia orgánica |
| **PMP** | Punto de marchitez permanente |
| **CC** | Capacidad de campo |
| **Da / Dr** | Densidad aparente / densidad real |
| **ICP-OES** | Espectrometría de emisión óptica por plasma acoplado |
| **LIMS** | Laboratory Information Management System |

### C. Datos sensibles y anonimización

Este documento **no reproduce** nombres completos de personas, DNI, teléfonos personales, correos personales ni números de cuenta completos. Se mantienen:

- Nombre de la institución (UNAS) y del laboratorio.
- RUC institucional (dato público).
- Cargo de la jefatura, sin nombre.
- Referencias a documentos por nombre de archivo. Cuando el nombre del archivo contiene datos personales (por ejemplo, el análisis de suelo de un cliente), se reemplaza por una etiqueta temática con `[autor]`.

En el sistema, la anonimización debe ser **por defecto en lo público** y **por rol en lo interno**:

| Dato | Público | Técnico | Admin |
|---|---|---|---|
| Nombre del bien | Sí | Sí | Sí |
| Código y QR | Sí | Sí | Sí |
| Ambiente | Sí (si es público) | Sí | Sí |
| Valor, proveedor, serie | No | Sí | Sí |
| DNI/RUC de cliente | No | No | Sí |
| Resultados de muestra | No | Sí | Sí |
| Coordenadas UTM | No | Sí | Sí |

### D. Checklist de validación con el cliente

Antes de cerrar la Ola 1, confirmar por escrito:

- [ ] ¿Los 172 servicios y precios están vigentes?
- [ ] ¿Se agrega IGV? ¿Cómo se emite el comprobante?
- [ ] ¿Quién es el responsable del RCBF y qué establecimientos están inscritos?
- [ ] ¿Cuántas muestras/mes y por matriz?
- [ ] ¿Se conservan muestras? ¿Cuánto tiempo y dónde?
- [ ] ¿Quién firma los informes?
- [ ] ¿El 10/90 se liquida con recibo de honorarios?
- [ ] ¿El catálogo público muestra precios?
- [ ] ¿Se integra con patrimonio UNAS?
- [ ] ¿Se requiere facturación electrónica?
- [ ] ¿Qué datos de cliente son obligatorios y cuáles opcionales?
- [ ] ¿Se aceptan muestras de terceros o solo de la comunidad UNAS?

---

## Cierre

El laboratorio ya tiene el **qué** (172 servicios, 6 matrices, 20 capítulos de métodos) y el **cómo** (protocolos, QC, interpretación). Lo que no tiene es un **sistema que lo conecte**. El MVP actual es una pieza válida —el maestro de bienes y el catálogo público— pero está lejos de ser el sistema del laboratorio.

La recomendación es clara:

1. **No tirar el MVP.** Conservar `Bien`, `Ambiente`, `Movimiento`, QR y catálogo.
2. **Agregar el plano comercial primero** (cliente → muestra → servicio → cotización). Es lo que genera ingresos y lo que hoy está en papel.
3. **Agregar el plano logístico real** (kardex, vencimientos, préstamos, SUNAT). Es lo que evita pérdidas y sanciones.
4. **Dejar el plano técnico para después** (análisis, resultados, QC, informes). Es el más costoso y el que más depende de la operación diaria.
5. **Migrar a PostgreSQL cuando el volumen lo justifique**, no antes.

Si se hace en ese orden, el laboratorio pasa de “tener un catálogo” a “tener un sistema” sin romper lo que ya funciona.
