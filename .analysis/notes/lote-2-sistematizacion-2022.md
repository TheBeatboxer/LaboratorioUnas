# Nota Lote 2 — SISTEMATIZACION 2022.xlsx (inventario histórico)

Archivo con 3 hojas y estructura **heterogénea**: cada hoja describe una familia distinta de bienes
con su propio encabezado. Es el antecedente directo del `Inventario.xlsx` y confirma que el
laboratorio ya intentó normalizar su inventario y falló por falta de catálogos.

## Hoja MATERIAL (204 filas, 78 con datos)

Encabezado real (fila 1):
`ITEM | NOMBRE | MODELO | TIPO | CAPACIDAD ml | DIAMETRO mm | MARCA | PROCEDENCIA | COLOR | CERTIFICACION | REFERENCIA | ESTADO | RESTRICCIÓN | CANTIDAD`

- Solo 2 nombres: **probeta (39)** y **matraz (38)**.
- Modelos: graduadas (37), erlenmeyer (35), kitasato (3), bouyoucos (2).
- Tipo: vidrio (75), polietileno (2).
- Capacidad: 13 valores (1000 ml el más frecuente, 18 registros).
- Marcas: 22 valores, con `SIN MARCA` (6), `NORMAX` (9), `KIMAX` (8), `PYREX` (7).
- Procedencia: 5 países (Alemania 13, Portugal 8, México 7, China 6, Italia 3); 40 filas sin dato.
- Estado: **bueno 69 / roto 8**; el ítem roto igual conserva cantidad (no se descuenta).
- `ITEM` está **vacío en todas las filas**.
- `RESTRICCIÓN` y `CERTIFICACION` vacías: no se distingue material certificado.
- `DIAMETRO` y `COLOR` completamente vacíos.

## Hoja REACTIVO (434 filas, 433 con datos)

Encabezado:
`ITEM | CODLAB | NOMBRE INGLES | NOMBRE ESPAÑOL | PUREZA | GRADO | PM | FORMULA | # ENV | CAP ENV |
TIPO ENV | COLOR ENV | COLOR TAPA | MARCA | PROCEDENCIA | FECHA VENC | REFERENCIA | APLICACIÓN |
RESTRICCIÓN | TIPO RESTRICCION | peso bruto | cantidad aproximada`

Datos clave:
- **165 códigos de laboratorio (`CODLAB`) para 433 envases** → un reactivo puede tener varios envases.
- `ITEM` usa SI/NO (219 NO / 214 SI): parece indicar si el reactivo está o no en uso, pero no está documentado.
- Reactivos más repetidos: ácido acético anhidro (26 envases), ácido perclórico (17), yoduro de sodio (13),
  bicarbonato de sodio (12), dicromato de potasio (10), acetato de amonio (10).
- Pureza: 36 valores distintos (`99`, `99.5`, `98`, rangos `70-72`, etc.).
- Grado: para análisis (308), indicador (33), estándar (32), para síntesis (18), USP, técnico.
- Envase: plástico 299, vidrio 126, bolsa 4, metal 3.
- **Vencimiento:** 283 envases dicen `NO INDICA`; hay fechas desde 2017 y varias ya vencidas
  (2022: 14, 2024: 12, 2023: 7). No existe alerta ni bloqueo por vencimiento.
- **Restricción SUNAT:** 14 filas con `CONTROLADO` / `SUNAT`; además 8 con `REFERENCIA = CONTROLADO SUNAT`.
  Reactivos fiscalizados identificados: ácido clorhídrico, ácido sulfúrico, acetato de etilo,
  carbonato de sodio anhidro, sulfato de sodio anhidro y decahidratado, óxido de calcio.
- `PESO BRUTO` y `CANTIDAD APROXIMADA` están **vacías en todas las filas** → no se controla stock real.
- `APLICACIÓN` solo tiene 3 descripciones largas (ATA, azida de sodio, cianuro de sodio): es texto libre
  copiado de fichas de seguridad, no un catálogo.

## Hoja EQUIPOS E INSTRUMENTOS (52 filas, 16 con datos)

Encabezado:
`ITEM | NOMBRE | TIPO | MARCA | MODELO | SERIE | CONT PATRI | PROCEDENCIA | ESTADO | CERTIFICACION | REFERENCIA`

- Solo 4 tipos de equipo: floculador (6), balanza de mesa (5), balanza de precisión (4),
  espectrofotómetro de absorción atómica (1).
- **Solo el EAA tiene serie** (`EL05113732`) y código patrimonial (`.002239530012-07`).
- EAA Varian SpectrAA 55B, Austria, estado **regular**, certificado, "alta gama".
- Balanzas OPALUX ACS-40 (40 kg / 1 g), Digital Precision DP500-2C (510 g / 0.01 g),
  DP3000-1 (3000 g / 0.1 g), Ferrawyy YY50.
- Floculadores EFE Clave EC-11 de **11 posiciones**.
- Estado: **todos "regular"**, incluso el EAA: no hay escala de estados ni fecha de calibración.
- Filas 17–50 existen pero están vacías: la plantilla reserva espacio para 50 equipos.

## Lectura de negocio

1. El laboratorio **no tiene un inventario único**: tiene tres inventarios paralelos con llaves distintas
   (material por nombre/modelo/capacidad, reactivo por CODLAB, equipo por serie/patrimonio).
2. No hay **stock real**: hay conteo de envases y cantidades, pero sin entradas/salidas ni saldo.
3. No hay **ubicación** (ambiente, estante, armario) en ninguna hoja.
4. No hay **responsable** ni fecha de adquisición.
5. El estado `roto` no genera baja ni reposición.
6. El vencimiento de reactivos no se controla, pese a que hay productos vencidos desde 2022.
7. Los bienes fiscalizados SUNAT están marcados de forma inconsistente (a veces en `RESTRICCIÓN`,
   a veces en `REFERENCIA`) → riesgo normativo.
8. El EAA es el único equipo con trazabilidad patrimonial, y es justamente el que se alquila por hora
   (S/ 100/h en la lista de precios).

## Requisitos candidatos derivados (Lote 2)

- RF-13 Un solo maestro de bienes con tipo (material, reactivo, equipo), código interno y atributos por tipo.
- RF-14 Reactivos: código, nombre EN/ES, fórmula, PM, pureza, grado, envase, capacidad, marca, procedencia, vencimiento, restricción SUNAT.
- RF-15 Stock por movimientos (entrada, salida, ajuste, baja) con saldo calculado.
- RF-16 Alertas de vencimiento y bloqueo de reactivos vencidos.
- RF-17 Registro obligatorio de movimientos de bienes fiscalizados (diario) y reporte mensual SUNAT.
- RF-18 Equipos: serie, código patrimonial, calibración, certificación y estado.
- RF-19 Ubicación física por ambiente/estante.
- RF-20 Baja de material roto con motivo y reposición.
- RF-21 Importación desde Excel con mapeo de columnas y detección de duplicados (CODLAB).
