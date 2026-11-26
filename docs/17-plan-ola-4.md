# 17 — Plan de Trabajo de la Ola 4: Infraestructura de Producción, PostgreSQL + Prisma, Seguridad RBAC y Analítica Ejecutiva

**LIMS — Laboratorio de Análisis de Suelos, Agua y Ecotoxicología**  
**Universidad Nacional Agraria de la Selva (UNAS) — Tingo María, Huánuco, Perú**  
**Fase:** Ola 4 (Cierre de Infraestructura, Seguridad, Persistencia y Despliegue)  
**Fecha:** Noviembre 2026  
**Documento Maestro:** Plan de Sprints S0 a S4

---

## 1. Visión y Objetivos de la Ola 4

Tras la culminación exitosa y cierre oficial de las tres primeras olas:
- **Ola 1 (Comercial y Recepción)**: Personas/Instituciones, Catálogo 2026 (172 servicios en 5 matrices), Cotizador dinámico por volumen, Recepción de Muestras correlativas anuales (`M-<MATRIZ>-2026-XXXX`), Etiquetas QR físicas y Cadena de Custodia.
- **Ola 2 (Ensayos, Cálculos, QC, Informes y Pagos)**: Planilla de captura por matriz, Motor de cálculos agronómicos (12 clases texturales USDA, acidez y CICE para $\text{pH} \le 5.5$, $\%SB$, $\%SAl$ con alerta de toxicidad), Control de Calidad QC ($RPD \le 10\%$), V°B° de Jefatura, Informes Oficiales UNAS A4/PDF (`INF-2026-XXXX`), Portal QR público (Ley 29733) y amortización de pagos Banco de la Nación con bloqueo por deuda.
- **Ola 3 (Logística, Reactivos, SUNAT, Préstamos y Apoyo)**: 433 reactivos y lotes con semáforo de vencimiento, Kardex no negativo (`RN-LAB-25`), candado de reactivo caduco (`RN-LAB-26`), fiscalización SUNAT RCBF (DS 268 / DL 1103) con libro diario, balance mensual de masa y exportación CSV (`RN-LAB-27` a `RN-LAB-30`), préstamos con bloqueo a morosos (`RN-LAB-32`) y garantía de S/ 300 (`RN-LAB-34`), agua destilada (`RN-LAB-35`) y visitas guiadas (`RN-LAB-36`).

La **Ola 4** es la fase de **consolidación institucional, seguridad perimetral y robustez técnica** necesaria para que el sistema opere en el centro de cómputo de la UNAS con disponibilidad 24/7, cumpliendo los más altos estándares de seguridad informática y respaldo de datos.

### Objetivos Clave:
1. **Transición de Persistencia**: Evolucionar del archivo JSON local (`data/db.json`) a **PostgreSQL 16 + Prisma ORM** con integridad referencial, transacciones ACID, llaves foráneas, índices de búsqueda y un script de migración idempotente de todos los datos históricos.
2. **Seguridad y Control de Acceso Basado en Roles (RBAC)**: Implementar autenticación criptográfica con `Argon2id` o `bcrypt`, sesiones seguras firmadas y matriz de permisos por rol (`ADMIN`, `JEFE_LABORATORIO`, `ANALISTA`, `TECNICO`, `CLIENTE`).
3. **Gestión Segura de Archivos y Evidencias**: Repositorio estructurado de adjuntos para vouchers del Banco de la Nación, Hojas de Seguridad MSDS (SUNAT), fotos de muestras y actas de devolución de material.
4. **Dashboard Ejecutivo y Pistas de Auditoría**: Métricas gerenciales para Jefatura y Decanato (tiempos de respuesta analítica, recaudación económica, alertas de stock crítico y log inmutable de auditoría `audit_log`).
5. **Despliegue Contenerizado (Docker)**: Configuración `docker-compose` con Next.js optimizado, PostgreSQL y rutina automatizada de copias de seguridad (`pg_dump`) para TI UNAS.

---

## 2. Cronograma de Sprints de la Ola 4

```mermaid
gantt
    title Cronograma de Ejecución — Ola 4 LIMS UNAS
    dateFormat  YYYY-MM-DD
    section S0: Modelo Prisma & Migrador
    Esquema Prisma 100% Entidades       :s0_1, 2026-11-27, 2d
    Adaptador Dual de Repositorio       :s0_2, after s0_1, 2d
    Script Migración JSON a Postgres    :s0_3, after s0_2, 1d
    section S1: Seguridad & RBAC
    Hashing Argon2id / Bcrypt          :s1_1, after s0_3, 2d
    Matriz de Permisos y Roles          :s1_2, after s1_1, 2d
    Protección de Rutas y Actions       :s1_3, after s1_2, 1d
    section S2: Gestión de Archivos
    Módulo de Subida y Validación       :s2_1, after s1_3, 2d
    Evidencias: Vouchers, MSDS, Fotos   :s2_2, after s2_1, 2d
    section S3: Dashboard & Auditoría
    Dashboard Gerencial de Jefatura     :s3_1, after s2_2, 2d
    Audit Log Inmutable (Trazabilidad)  :s3_2, after s3_1, 2d
    section S4: Despliegue & TI UNAS
    Docker Compose & Dockerfile Multi   :s4_1, after s3_2, 2d
    Rutinas de Backup Automático        :s4_2, after s4_1, 1d
    Manual de TI UNAS y Cierre Maestro  :s4_3, after s4_2, 2d
```

---

## 3. Desglose Detallado por Sprint

### Sprint S0: Arquitectura Relacional y Esquema Prisma Completo
- **Alcance**:
  - Creación del archivo `prisma/schema.prisma` que mapee con precisión absoluta las entidades de las 4 Olas:
    - *Núcleo Patrimonial:* `Ambiente`, `Bien`, `MovimientoBien`.
    - *Comercial y Clientes:* `Persona`, `Institucion`, `Servicio`, `Orden`, `OrdenLinea`.
    - *Técnico y Muestreo:* `Muestra`, `EventoCustodia`, `AnalisisEnsayo`, `ResultadoParametro`, `ControlCalidad`.
    - *Certificación Oficial:* `InformeEnsayo`, `PagoRegistro`.
    - *Almacén y SUNAT:* `Reactivo`, `LoteReactivo`, `MovimientoKardex`, `RegistroOperacionSUNAT`, `ConfiguracionRCBF`.
    - *Préstamos y Apoyo:* `PrestamoMaterial`, `ItemPrestamo`, `RegistroAguaDestilada`, `VisitaGuiada`.
  - Soporte de **Adaptador Dual**: Permitir que el sistema detecte dinámicamente si existe conexión a `DATABASE_URL` (PostgreSQL) o recurra de manera transparente al repositorio JSON (`db.json`), garantizando portabilidad sin romper ningún test existente.
  - Script de migración idempotente `scripts/migrar-json-a-postgres.ts`: Lee `data/db.json` e inserta los registros en PostgreSQL preservando IDs, códigos correlativos y marcas temporales.
- **Criterios de Aceptación**:
  - `prisma validate` y generación del cliente Prisma (`npx prisma generate`) sin errores.
  - El script de migración traslada el 100% de los datos sembrados (172 servicios, órdenes, muestras, reactivos y préstamos) sin pérdida de integridad referencial.

---

### Sprint S1: Autenticación Criptográfica (Argon2id) y Control de Acceso Granular (RBAC)
- **Alcance**:
  - Reemplazo del login demostrativo por autenticación criptográfica segura.
  - Implementación de hashing con `Argon2id` (estándar recomendado OWASP) o `bcrypt` (12 rounds) con salt único.
  - Definición formal de la matriz de Roles del Laboratorio:
    - `ADMIN`: Control total de usuarios, ambientes, bienes de patrimonio, configuración de sistema y auditoría.
    - `JEFE_LABORATORIO`: Aprobación técnica de ensayos (`RN-LAB-19`), emisión de informes oficiales A4/PDF, cierre mensual SUNAT (`RN-LAB-29`) y reportes gerenciales.
    - `ANALISTA`: Registro de resultados en planillas analíticas, corrida de controles de calidad QC (duplicados RPD) y consumo de reactivos.
    - `TECNICO`: Recepción técnica de muestras, generación de etiquetas QR, despacho de agua destilada, préstamos de material y movimientos de Kardex.
    - `CLIENTE`: Consulta de estado de sus muestras, descarga de cotizaciones e informes validados.
  - Creación de middleware y guards en Server Actions (`requireRole(["ADMIN", "JEFE_LABORATORIO"])`) que devuelvan redirecciones seguras o errores de autorización.
- **Criterios de Aceptación**:
  - Las contraseñas en base de datos quedan cifradas; ninguna contraseña se almacena en texto plano.
  - Un técnico o analista no puede emitir un informe oficial ni anular órdenes ni declarar libros SUNAT.
  - Validación de sesiones con tokens firmados y protección contra CSRF y ataques de fijación de sesión.

---

### Sprint S2: Gestión y Resguardo Seguro de Archivos Digitales
- **Alcance**:
  - Implementación del módulo de subida y almacenamiento de adjuntos:
    1. **Vouchers de Depósito / Recibos UNAS**: Respaldo del voucher de Banco de la Nación adjunto a cada registro de pago.
    2. **Hojas de Seguridad de Reactivos (MSDS / HDS)**: Archivo PDF obligatorio para sustancias fiscalizadas por SUNAT (`RN-LAB-27`).
    3. **Fotografías Técnicas**: Fotos de muestras atípicas recibidas (daño de envase, fermentación) y fotos de bienes patrimoniales.
    4. **Actas de Devolución**: Firma o comprobante escaneado de préstamos concluidos con rotura o garantía liquidada.
  - Validación rigurosa de archivos: lista blanca de extensiones (`.pdf`, `.jpg`, `.jpeg`, `.png`), verificación de magic bytes y tamaño máximo (10 MB).
  - Almacenamiento local estructurado en disco `/uploads/` con nombres UUID impredecibles y compatibilidad para almacenamiento S3/Cloudflare R2.
- **Criterios de Aceptación**:
  - Subida fluida desde los formularios de pagos, reactivos y muestras.
  - Descarga controlada mediante endpoint seguro que verifica la sesión antes de servir el archivo.

---

### Sprint S3: Dashboard Ejecutivo, Auditoría y Analítica Avanzada para Jefatura
- **Alcance**:
  - Construcción del **Dashboard Gerencial** (`/admin/dashboard-ejecutivo`):
    - *Indicador de Tiempo de Ciclo (TAT - Turnaround Time):* Días promedio transcurridos entre la recepción de la muestra y la emisión del informe oficial.
    - *Panel de Productividad Analítica:* Muestras procesadas por analista y porcentaje de cumplimiento mensual.
    - *Indicador Financiero:* Monto total facturado, ingresos efectivos recaudados en Banco de la Nación y cuentas pendientes por cobrar.
    - *Semáforo Logístico Global:* Reactivos en stock crítico ($< 15\%$), lotes con vencimiento a 30 días y volumen de agua destilada suministrada.
  - Módulo de **Pistas de Auditoría Inmutable (`AuditLog`)**:
    - Registro de cada acción crítica: modificación de resultados analíticos, anulación de órdenes, marcado de mes declarado ante SUNAT, baja de material por rotura.
    - Guarda: `usuarioId`, `accion`, `entidad`, `entidadId`, `datosPrevios (JSON)`, `datosNuevos (JSON)`, `ipAddress`, `timestamp`.
- **Criterios de Aceptación**:
  - Gráficos interactivos y tarjetas KPI con cálculos en tiempo real.
  - Todo cambio en un parámetro analítico o estado de orden genera un registro inmutable en la tabla de auditoría.

---

### Sprint S4: Contenerización (Docker), Hardening, Documentación de TI y Cierre Maestro
- **Alcance**:
  - Creación de `Dockerfile` multi-stage optimizado para Next.js en producción (reducción de tamaño de imagen a $< 150\text{ MB}$).
  - Archivo `docker-compose.yml` orquestando:
    - Contenedor web Next.js (`lims-web`).
    - Contenedor PostgreSQL 16 con volumen persistente (`lims-db`).
    - Contenedor de copias de seguridad automáticas (`lims-backup`) con script `pg_dump` programado diariamente vía cron.
  - Endpoints de salud: `/api/health` para balanceadores de carga y monitoreo de uptime.
  - Manual para TI UNAS: [docs/19-manual-despliegue-ti-unas.md](file:///Users/efertello/Documents/Default%20Project/docs/19-manual-despliegue-ti-unas.md) con guía de variables de entorno (`.env.production`), puertos, migración de base de datos y políticas de recuperación ante desastres (DRP).
  - Guía Completa de la Ola 4: [docs/18-guia-completa-ola-4.md](file:///Users/efertello/Documents/Default%20Project/docs/18-guia-completa-ola-4.md).
- **Criterios de Aceptación**:
  - `docker compose up -d` levanta el sistema completo desde cero y corre las migraciones automáticamente.
  - Cero vulnerabilidades críticas en el escaneo de dependencias.
  - Compilación final con 0 errores y suite de pruebas integral aprobada al 100%.

---

## 4. Matriz de Entidades Relacionales para PostgreSQL (Prisma)

```mermaid
erDiagram
    USUARIO ||--o{ MOVIMIENTO_BIEN : registra
    USUARIO ||--o{ AUDIT_LOG : genera
    USUARIO ||--o{ ORDEN : crea
    USUARIO ||--o{ INFORME_ENSAYO : firma
    
    PERSONA ||--o{ ORDEN : solicita
    PERSONA ||--o{ MUESTRA : entrega
    PERSONA ||--o{ PRESTAMO_MATERIAL : solicita
    INSTITUCION ||--o{ PERSONA : agrupa
    INSTITUCION ||--o{ ORDEN : factura
    
    ORDEN ||--o{ ORDEN_LINEA : contiene
    ORDEN ||--o{ MUESTRA : ampara
    ORDEN ||--o{ PAGO_REGISTRO : amortiza
    SERVICIO ||--o{ ORDEN_LINEA : tarifa
    
    MUESTRA ||--o{ EVENTO_CUSTODIA : traza
    MUESTRA ||--o{ ANALISIS_ENSAYO : ejecuta
    MUESTRA ||--o{ INFORME_ENSAYO : emite
    
    ANALISIS_ENSAYO ||--o{ RESULTADO_PARAMETRO : contiene
    ANALISIS_ENSAYO ||--o{ CONTROL_CALIDAD : verifica
    
    REACTIVO ||--o{ LOTE_REACTIVO : posee
    REACTIVO ||--o{ MOVIMIENTO_KARDEX : registra
    LOTE_REACTIVO ||--o{ MOVIMIENTO_KARDEX : descuenta
    REACTIVO ||--o{ REGISTRO_OPERACION_SUNAT : fiscaliza
    
    PRESTAMO_MATERIAL ||--o{ ITEM_PRESTAMO : lista
```

---

## 5. Reglas de Negocio de Infraestructura y Seguridad (Ola 4)

| Código | Regla | Descripción y Mecanismo |
|---|---|---|
| **RN-LAB-37** | Integridad Transaccional Relacional | Todas las operaciones que afecten múltiples tablas (ej. Orden + Líneas + Custodia; o Kardex + Lote + SUNAT) se ejecutan dentro de una transacción ACID (`prisma.$transaction`). Si un paso falla, se hace rollback total. |
| **RN-LAB-38** | Hashing Irreversible de Credenciales | Ninguna credencial de acceso se almacena en texto plano. Se exige `Argon2id` o `bcrypt` (costo $\ge 12$). |
| **RN-LAB-39** | Segregación Estricta de Funciones (SoD) | Ningún usuario puede validar o aprobar sus propios ensayos analíticos si tiene rol exclusivo de Analista; el V°B° de Jefatura requiere rol `JEFE_LABORATORIO` o `ADMIN`. |
| **RN-LAB-40** | Trazabilidad Total en Pista de Auditoría | Modificaciones a resultados aprobados, eliminación de cotizaciones o bajas de inventario generan un evento imborrable en `audit_log`. |
| **RN-LAB-41** | Validación Estricta de Archivos Adjuntos | Los archivos subidos se verifican por cabecera binaria (magic numbers). Se prohíben ejecutables (`.exe`, `.sh`, `.js`, etc.) y se aíslan fuera del web root público. |
| **RN-LAB-42** | Respaldo Diario Automatizado | El sistema ejecuta un snapshot de base de datos (`pg_dump`) cada 24 horas y conserva un histórico rotativo de 30 días. |

---

## 6. Próximo Paso Inmediato

Iniciar la ejecución técnica del **Sprint S0**:
1. Instalar dependencias de Prisma y cliente (`prisma`, `@prisma/client`).
2. Diseñar y redactar el archivo maestro `prisma/schema.prisma` consolidando los modelos de datos de las 4 olas.
3. Crear el script de migración y validación relacional `scripts/migrar-json-a-postgres.ts`.
4. Verificar con `npx tsc --noEmit` y confirmar el paso a S1.
