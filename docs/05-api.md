# 05 — API y contratos

La API se implementa con **Route Handlers de Next.js** (`src/app/api/**`) o **Server Actions** para formularios internos. Convenciones REST para los endpoints que puedan reutilizarse (app móvil futura, integraciones UNAS).

---

## 1. Convenciones

| Aspecto | Regla |
|---|---|
| Base URL | `https://inventario.unas.edu.pe/api/v1` |
| Formato | JSON (`application/json`), UTF-8 |
| Autenticación | Cookie de sesión `HttpOnly` (panel) o `Authorization: Bearer <token>` (futuras integraciones) |
| IDs | UUID v4/ULID (nunca secuenciales en la API pública) |
| Fechas | ISO 8601 UTC (`2026-11-11T18:30:00Z`) |
| Paginación | `?page=1&pageSize=20` (máx. 100) |
| Orden | `?sort=nombre&order=asc` |
| Filtros | Query params documentados por endpoint |
| Errores | Formato uniforme (ver abajo) |
| Versionado | Prefijo `/v1`; cambios incompatibles → `/v2` |
| Idempotencia | `POST` de importación y generación de QR aceptan `Idempotency-Key` |

### Formato de error

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "El ambiente seleccionado no existe.",
    "details": [{ "field": "ambienteId", "issue": "not_found" }],
    "requestId": "req_01J8Z3K4"
  }
}
```

Códigos HTTP: `400` validación, `401` no autenticado, `403` sin permiso, `404` no encontrado, `409` conflicto (duplicado), `422` regla de negocio, `429` rate limit, `500` error interno.

---

## 2. Autenticación

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/login` | Inicia sesión (email + password) → cookie de sesión |
| POST | `/auth/logout` | Cierra sesión |
| GET | `/auth/me` | Usuario actual, rol y permisos |
| POST | `/auth/password/forgot` | Solicita recuperación (fase 2) |
| POST | `/auth/password/reset` | Restablece contraseña (fase 2) |

**Matriz de permisos resumida**

| Recurso | Admin | Responsable | Técnico | Consulta |
|---|---|---|---|---|
| Usuarios | CRUD | — | — | — |
| Ambientes | CRUD | CRUD | R | R |
| Bienes | CRUD | CRUD | CRUD (sin baja) | R |
| Publicar | ✅ | ✅ | — | — |
| Movimientos | R | CRUD | CRUD | R |
| Importar | ✅ | ✅ | — | — |
| Reportes | ✅ | ✅ | R | — |
| Auditoría | R | — | — | — |

---

## 3. Endpoints de inventario

### 3.1 Bienes

| Método | Ruta | Descripción | Rol |
|---|---|---|---|
| GET | `/bienes` | Lista paginada con filtros | Todos (autenticado) |
| POST | `/bienes` | Crea bien + QR + movimiento ALTA | Técnico+ |
| GET | `/bienes/{id}` | Detalle completo (interno) | Todos |
| PATCH | `/bienes/{id}` | Actualiza campos | Técnico+ |
| DELETE | `/bienes/{id}` | Baja lógica (requiere `motivo`) | Responsable+ |
| POST | `/bienes/{id}/trasladar` | Cambia de ambiente | Técnico+ |
| POST | `/bienes/{id}/publicar` | Publica/oculta | Responsable+ |
| GET | `/bienes/{id}/historial` | Movimientos y auditoría | Todos |
| POST | `/bienes/{id}/archivos` | Sube foto/documento (multipart) | Técnico+ |
| DELETE | `/bienes/{id}/archivos/{archivoId}` | Elimina adjunto | Responsable+ |

**Filtros de `GET /bienes`:** `q`, `categoriaId`, `ambienteId`, `estadoId`, `situacion`, `publicado`, `sinUbicacion`, `sinQr`, `page`, `pageSize`, `sort`, `order`.

**Ejemplo — crear bien**

```http
POST /api/v1/bienes
Content-Type: application/json
Cookie: session=...
```

```json
{
  "nombre": "Balanza analítica",
  "descripcion": "Balanza de precisión 0.1 mg, 220 g",
  "categoriaId": "cat_balanza",
  "marcaId": "marca_shimadzu",
  "modelo": "ATX224",
  "numeroSerie": "SN-2021-00457",
  "ambienteId": "amb_suelos_1",
  "estadoId": "est_bueno",
  "situacion": "DISPONIBLE",
  "cantidad": 1,
  "unidadId": "und_unidad",
  "fechaAdquisicion": "2021-06-15",
  "valorReferencial": 12500.00,
  "publicado": true,
  "observacionesPublicas": "Uso previa coordinación con el responsable del laboratorio."
}
```

**Respuesta `201`**

```json
{
  "data": {
    "id": "b7c1f0d2-...",
    "codigo": "LS-2026-000124",
    "nombre": "Balanza analítica",
    "qrUrl": "https://inventario.unas.edu.pe/bien/01J8Z3K4M2QX",
    "publicado": true,
    "createdAt": "2026-11-11T18:30:00Z"
  }
}
```

### 3.2 Ambientes

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/ambientes` | Lista con conteo de bienes |
| POST | `/ambientes` | Crea ambiente |
| GET | `/ambientes/{id}` | Detalle + bienes |
| PATCH | `/ambientes/{id}` | Actualiza |
| DELETE | `/ambientes/{id}` | Baja lógica (falla si tiene bienes activos, `409`) |

### 3.3 Catálogos maestros

| Método | Ruta |
|---|---|
| GET/POST | `/categorias` |
| PATCH/DELETE | `/categorias/{id}` |
| GET/POST | `/marcas` |
| GET | `/estados`, `/unidades` |
| GET/POST | `/usuarios` (solo Admin) |

### 3.4 Movimientos

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/movimientos` | Lista filtrable por bien, tipo, usuario y fecha |
| GET | `/movimientos/{id}` | Detalle |

> Los movimientos se crean implícitamente desde las acciones del bien (alta, traslado, baja). No se exponen endpoints para editarlos: son inmutables.

---

## 4. QR y etiquetas

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/qr/{bienId}` | Devuelve PNG/SVG del QR |
| POST | `/qr/lote` | Genera PDF de etiquetas para una lista de IDs |
| POST | `/qr/rotar/{bienId}` | Rota el token (solo Admin, invalida etiquetas viejas) |

**Ejemplo — lote**

```json
{
  "bienIds": ["b7c1f0d2-...", "c8d2e1f3-..."],
  "formato": "A4",
  "columnas": 3,
  "incluirLogo": true,
  "incluirCodigo": true
}
```

Respuesta: `202 Accepted` con `{ "jobId": "..." }` si son más de 100 etiquetas; `200` con el PDF en streaming si son pocas.

---

## 5. API pública (sin autenticación)

Prefijo: `/api/public`. **Solo lectura** y **solo campos autorizados**.

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/public/bienes` | Catálogo paginado con `q`, `categoria`, `ambiente` |
| GET | `/public/bienes/{token}` | Ficha pública por token de QR |
| GET | `/public/ambientes` | Ambientes públicos con conteo |
| GET | `/public/categorias` | Categorías con bienes públicos |
| GET | `/public/estadisticas` | Totales agregados (opcional) |

**Respuesta de ficha pública**

```json
{
  "data": {
    "codigo": "LS-2026-000124",
    "nombre": "Balanza analítica",
    "categoria": "Equipos de medición",
    "marca": "Shimadzu",
    "modelo": "ATX224",
    "ambiente": "Laboratorio de Suelos — Sala 1",
    "estado": "Bueno",
    "descripcion": "Balanza de precisión 0.1 mg, capacidad 220 g.",
    "foto": "https://cdn.unas.edu.pe/bienes/01J8...webp",
    "contacto": {
      "area": "Laboratorio de Suelos",
      "correo": "laboratorio.suelos@unas.edu.pe"
    },
    "actualizadoEn": "2026-11-11T18:30:00Z"
  }
}
```

> **Nunca** incluir en esta respuesta: `valorReferencial`, `proveedor`, `numeroSerie`, `observacionesInternas`, datos del responsable, IDs internos.

### Seguridad de la API pública
- Rate limit: 60 req/min por IP.
- Sin enumeración: token de ≥ 128 bits; respuesta `404` genérica.
- Caché `s-maxage=300, stale-while-revalidate=3600` en la ficha.
- CORS restringido a `inventario.unas.edu.pe`.
- No exponer stack traces ni versiones.

---

## 6. Importación y exportación

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/importar/plantilla` | Descarga XLSX con columnas y validaciones |
| POST | `/importar/preview` | Sube archivo, devuelve filas válidas/erróneas (no guarda) |
| POST | `/importar/confirmar` | Importa las filas válidas en transacción |
| GET | `/exportar/bienes.csv` | CSV según filtros |
| GET | `/exportar/bienes.pdf` | PDF de inventario |
| GET | `/exportar/respaldo.json` | Respaldo completo (Admin) |

**Columnas de la plantilla**

```
codigo | nombre* | descripcion | categoria* | subcategoria | marca | modelo |
numero_serie | ambiente* | estado* | situacion | cantidad | unidad |
fecha_adquisicion | valor_referencial | proveedor | observaciones_internas |
observaciones_publicas | publicado
```

`*` obligatorias. El `codigo` vacío se genera automáticamente.

---

## 7. Endpoints de operación

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/health` | Estado de app y base de datos (público, sin detalles sensibles) |
| GET | `/admin/auditoria` | Consulta de auditoría filtrable (Admin) |
| GET | `/admin/backups` | Último respaldo y estado (Admin) |

---

## 8. OpenAPI y documentación

- Mantener un `openapi.yaml` (OpenAPI 3.1) generado o escrito a mano para los endpoints `/api/v1`.
- Publicar Swagger UI solo en staging o detrás de auth en producción.
- Cada PR que agregue un endpoint debe actualizar el contrato y un ejemplo.
- Alternativa: usar `zod-openapi` para derivar el contrato de los esquemas Zod y evitar documentación desactualizada.

---

## 9. Ejemplo de flujo completo (E2E)

```
1. POST /auth/login                        → cookie de sesión (rol TÉCNICO)
2. POST /bienes                            → 201 + codigo + qrUrl
3. POST /bienes/{id}/archivos              → foto subida y comprimida
4. POST /qr/lote { bienIds: [id] }         → PDF de etiqueta
5. (sin sesión) GET /public/bienes/{token} → ficha pública con datos autorizados
6. GET /bienes/{id}/historial              → [ALTA, ...]
```
