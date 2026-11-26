# 04 — Modelo de datos

Motor: **PostgreSQL 16/17**. ORM: **Prisma**. Convención: `snake_case` en base de datos, `camelCase` en TypeScript.

---

## 1. Diagrama entidad-relación

```mermaid
erDiagram
    USUARIO ||--o{ MOVIMIENTO : registra
    USUARIO ||--o{ AUDITORIA : genera
    USUARIO }o--|| ROL : tiene
    AMBIENTE ||--o{ BIEN : contiene
    CATEGORIA ||--o{ BIEN : clasifica
    CATEGORIA ||--o{ CATEGORIA : subcategoria
    MARCA ||--o{ BIEN : fabrica
    BIEN ||--o{ BIEN_ARCHIVO : adjunta
    BIEN ||--o{ MOVIMIENTO : historial
    BIEN ||--o{ MANTENIMIENTO : recibe
    BIEN ||--o{ PRESTAMO : presta
    BIEN }o--|| ESTADO_BIEN : estado
    BIEN }o--|| UNIDAD_MEDIDA : unidad
    BIEN ||--|| QR_TOKEN : identifica

    USUARIO {
        uuid id PK
        string nombre
        string email UK
        string password_hash
        uuid rol_id FK
        boolean activo
        timestamp ultimo_acceso
    }
    ROL {
        uuid id PK
        string nombre UK
        jsonb permisos
    }
    AMBIENTE {
        uuid id PK
        string codigo UK
        string nombre
        string tipo
        string piso
        string descripcion
        boolean publico
        uuid responsable_id FK
    }
    CATEGORIA {
        uuid id PK
        string nombre
        uuid padre_id FK
        boolean serializado
    }
    BIEN {
        uuid id PK
        string codigo UK
        string nombre
        string descripcion
        uuid categoria_id FK
        uuid marca_id FK
        string modelo
        string numero_serie
        uuid ambiente_id FK
        uuid estado_id FK
        string situacion
        int cantidad
        uuid unidad_id FK
        date fecha_adquisicion
        numeric valor_referencial
        string proveedor
        boolean publicado
        text observaciones_internas
        text observaciones_publicas
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    QR_TOKEN {
        uuid id PK
        uuid bien_id FK
        string token UK
        timestamp creado_en
        timestamp revocado_en
    }
    MOVIMIENTO {
        uuid id PK
        uuid bien_id FK
        string tipo
        uuid ambiente_origen_id FK
        uuid ambiente_destino_id FK
        string estado_anterior
        string estado_nuevo
        text observacion
        uuid usuario_id FK
        timestamp fecha
    }
    BIEN_ARCHIVO {
        uuid id PK
        uuid bien_id FK
        string tipo
        string url
        string nombre_original
        int tamano_bytes
        boolean publico
    }
    PRESTAMO {
        uuid id PK
        uuid bien_id FK
        string solicitante
        string documento
        string contacto
        timestamp fecha_salida
        timestamp fecha_devolucion_prevista
        timestamp fecha_devolucion_real
        string estado
        uuid autorizado_por FK
    }
    MANTENIMIENTO {
        uuid id PK
        uuid bien_id FK
        string tipo
        date fecha
        string proveedor
        numeric costo
        text resultado
        date proxima_fecha
    }
    AUDITORIA {
        uuid id PK
        uuid usuario_id FK
        string accion
        string entidad
        uuid entidad_id
        jsonb datos_anteriores
        jsonb datos_nuevos
        string ip
        timestamp fecha
    }
```

---

## 2. Decisiones de modelado

### 2.1 Serializado vs. consumible
- **Serializado** (`categoria.serializado = true`): cada unidad física es un registro `BIEN` con su propio `numero_serie` y su propio QR. Ej.: balanza, pH-metro, microscopio.
- **Consumible/no serializado** (`serializado = false`): un registro `BIEN` con `cantidad` y `unidad_id`. Ej.: guantes (caja), papel filtro (paquete). El QR identifica al **lote**, no a la unidad.
- No crear una tabla separada de "stock" en el MVP; una columna `cantidad` + movimientos de entrada/salida es suficiente. Si fase 2 requiere kardex, se agrega `MOVIMIENTO.cantidad`.

### 2.2 Código interno vs. token público
| Campo | Uso | Visible al público |
|---|---|---|
| `bien.codigo` (`LS-2026-000123`) | Etiqueta, inventario físico, reportes | Sí (es útil) |
| `qr_token.token` (ULID/UUID aleatorio) | URL del QR | Sí (es la URL) |
| `bien.numero_serie` | Control patrimonial/técnico | Configurable; por defecto **no** |

El token **no** debe ser el código interno: si alguien enumera códigos, no debe poder recorrer el inventario interno ni inferir cuántos bienes existen.

### 2.3 Publicación selectiva
- `bien.publicado` (boolean) controla la aparición en el catálogo.
- `ambiente.publico` permite ocultar un ambiente completo (ej. almacén con bienes sensibles).
- `bien_archivo.publico` decide si una foto/documento se muestra en la ficha.
- Campos sensibles con nombres explícitos `*_internas` y una capa de serialización (`toPublicBien()`) que **nunca** devuelve el objeto Prisma completo.

### 2.4 Soft delete y auditoría
- `deleted_at` en `bien`, `ambiente`, `usuario`: baja lógica.
- Los `MOVIMIENTO` y `AUDITORIA` son **append-only** (sin updates ni deletes desde la aplicación).
- Al dar de baja: `situacion = 'BAJA'`, `publicado = false`, se crea movimiento con motivo.

### 2.5 Estados
Separar dos conceptos que suelen confundirse:
- **Estado de conservación:** BUENO, REGULAR, MALO, FUERA_DE_SERVICIO.
- **Situación operativa:** DISPONIBLE, EN_USO, EN_MANTENIMIENTO, PRESTADO, BAJA.

---

## 3. DDL de referencia (extracto PostgreSQL)

```sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "unaccent";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

CREATE TABLE rol (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre          TEXT NOT NULL UNIQUE,
  permisos        JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE usuario (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre          TEXT NOT NULL,
  email           TEXT NOT NULL UNIQUE,
  password_hash   TEXT NOT NULL,
  rol_id          UUID NOT NULL REFERENCES rol(id),
  activo          BOOLEAN NOT NULL DEFAULT TRUE,
  ultimo_acceso   TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ
);

CREATE TABLE ambiente (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo          TEXT NOT NULL UNIQUE,
  nombre          TEXT NOT NULL,
  tipo            TEXT NOT NULL,
  piso            TEXT,
  descripcion     TEXT,
  capacidad       INTEGER,
  responsable_id  UUID REFERENCES usuario(id),
  publico         BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ
);

CREATE TABLE categoria (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre          TEXT NOT NULL,
  padre_id        UUID REFERENCES categoria(id),
  serializado     BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (nombre, padre_id)
);

CREATE TABLE marca (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre          TEXT NOT NULL UNIQUE
);

CREATE TABLE estado_bien (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre          TEXT NOT NULL UNIQUE,     -- BUENO, REGULAR, MALO, FUERA_DE_SERVICIO
  color           TEXT
);

CREATE TABLE unidad_medida (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre          TEXT NOT NULL UNIQUE,
  abreviatura     TEXT NOT NULL
);

CREATE TABLE bien (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo                TEXT NOT NULL UNIQUE,
  nombre                TEXT NOT NULL,
  descripcion           TEXT,
  categoria_id          UUID NOT NULL REFERENCES categoria(id),
  marca_id              UUID REFERENCES marca(id),
  modelo                TEXT,
  numero_serie          TEXT,
  ambiente_id           UUID REFERENCES ambiente(id),
  estado_id             UUID REFERENCES estado_bien(id),
  situacion             TEXT NOT NULL DEFAULT 'DISPONIBLE',
  cantidad              INTEGER NOT NULL DEFAULT 1 CHECK (cantidad >= 0),
  unidad_id             UUID REFERENCES unidad_medida(id),
  fecha_adquisicion     DATE,
  valor_referencial     NUMERIC(12,2),
  proveedor             TEXT,
  publicado             BOOLEAN NOT NULL DEFAULT FALSE,
  observaciones_internas TEXT,
  observaciones_publicas TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at            TIMESTAMPTZ
);

-- Unicidad de serie solo cuando existe y el bien está activo
CREATE UNIQUE INDEX uq_bien_serie_categoria
  ON bien(categoria_id, numero_serie)
  WHERE numero_serie IS NOT NULL AND deleted_at IS NULL;

CREATE INDEX idx_bien_ambiente   ON bien(ambiente_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_bien_categoria  ON bien(categoria_id);
CREATE INDEX idx_bien_publicado  ON bien(publicado) WHERE deleted_at IS NULL;
CREATE INDEX idx_bien_nombre_trgm ON bien USING gin (nombre gin_trgm_ops);

CREATE TABLE qr_token (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bien_id       UUID NOT NULL UNIQUE REFERENCES bien(id) ON DELETE CASCADE,
  token         TEXT NOT NULL UNIQUE,
  creado_en     TIMESTAMPTZ NOT NULL DEFAULT now(),
  revocado_en   TIMESTAMPTZ
);

CREATE TABLE movimiento (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bien_id             UUID NOT NULL REFERENCES bien(id),
  tipo                TEXT NOT NULL,  -- ALTA, TRASLADO, CAMBIO_ESTADO, BAJA, PRESTAMO, DEVOLUCION, MANTENIMIENTO, AJUSTE
  ambiente_origen_id  UUID REFERENCES ambiente(id),
  ambiente_destino_id UUID REFERENCES ambiente(id),
  estado_anterior     TEXT,
  estado_nuevo        TEXT,
  cantidad            INTEGER,
  observacion         TEXT,
  usuario_id          UUID NOT NULL REFERENCES usuario(id),
  fecha               TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_movimiento_bien ON movimiento(bien_id, fecha DESC);

CREATE TABLE bien_archivo (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bien_id         UUID NOT NULL REFERENCES bien(id) ON DELETE CASCADE,
  tipo            TEXT NOT NULL,       -- FOTO, MANUAL, FICHA_TECNICA, CERTIFICADO
  url             TEXT NOT NULL,
  nombre_original TEXT,
  mime_type       TEXT,
  tamano_bytes    INTEGER,
  publico         BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE auditoria (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id      UUID REFERENCES usuario(id),
  accion          TEXT NOT NULL,       -- CREATE, UPDATE, DELETE, LOGIN, EXPORT
  entidad         TEXT NOT NULL,
  entidad_id      UUID,
  datos_anteriores JSONB,
  datos_nuevos    JSONB,
  ip              TEXT,
  user_agent      TEXT,
  fecha           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_auditoria_fecha ON auditoria(fecha DESC);
CREATE INDEX idx_auditoria_entidad ON auditoria(entidad, entidad_id);
```

---

## 4. Reglas de integridad a nivel de aplicación

1. `codigo` se genera en transacción: `LS-{año}-{secuencial(6)}` con bloqueo o secuencia de PostgreSQL.
2. Al crear un bien → crear `qr_token` y `movimiento` tipo `ALTA` en la **misma transacción**.
3. Al trasladar → actualizar `ambiente_id`, registrar `MOVIMIENTO` con origen/destino, en transacción.
4. Al publicar → verificar que tenga al menos nombre, categoría, ambiente y una foto (regla de calidad, no bloqueante).
5. Al dar de baja → `situacion='BAJA'`, `publicado=false`, revocar token público (opcional: mantener ficha con aviso "dado de baja"), registrar movimiento.
6. La API pública solo consulta `bien.publicado = true AND bien.deleted_at IS NULL AND ambiente.publico = true`.

---

## 5. Vistas y consultas clave

```sql
-- Catálogo público (sin datos internos)
CREATE VIEW v_catalogo_publico AS
SELECT b.codigo, b.nombre, b.descripcion, b.modelo,
       c.nombre AS categoria, m.nombre AS marca,
       a.nombre AS ambiente, e.nombre AS estado,
       b.observaciones_publicas,
       (SELECT url FROM bien_archivo f
         WHERE f.bien_id = b.id AND f.tipo='FOTO' AND f.publico
         ORDER BY f.created_at LIMIT 1) AS foto_principal
FROM bien b
JOIN categoria c ON c.id = b.categoria_id
LEFT JOIN marca m ON m.id = b.marca_id
LEFT JOIN ambiente a ON a.id = b.ambiente_id
LEFT JOIN estado_bien e ON e.id = b.estado_id
WHERE b.publicado AND b.deleted_at IS NULL
  AND (a.publico OR a.id IS NULL);

-- Conteo por ambiente
SELECT a.nombre, COUNT(b.id) AS total
FROM ambiente a
LEFT JOIN bien b ON b.ambiente_id = a.id AND b.deleted_at IS NULL
GROUP BY a.id, a.nombre
ORDER BY total DESC;

-- Búsqueda tolerante
SELECT id, nombre, codigo
FROM bien
WHERE deleted_at IS NULL
  AND (unaccent(nombre) ILIKE unaccent('%' || $1 || '%')
       OR unaccent(coalesce(numero_serie,'')) ILIKE unaccent('%' || $1 || '%'))
ORDER BY similarity(unaccent(nombre), unaccent($1)) DESC
LIMIT 20;
```

---

## 6. Estrategia de migraciones y datos semilla

- `prisma migrate dev` en local; `prisma migrate deploy` en CI/producción.
- Nunca editar una migración ya aplicada; crear una nueva.
- `seed.ts` debe crear: roles, estados, unidades, 2–3 ambientes de ejemplo y ~10 bienes de prueba (no datos reales).
- La carga real del inventario se hace con el importador (RF-59…RF-62), no con SQL manual.
- Respaldos: `pg_dump -Fc` diario + copia de objetos de storage; retención 30 días; prueba de restauración trimestral.

---

## 7. Consideraciones de privacidad

- `usuario.email`, teléfonos y documentos de solicitantes de préstamo son **datos personales** (Ley N.° 29733): no se publican, acceso restringido por rol, se eliminan/anominizan al vencer su finalidad.
- Los datos de contacto que aparezcan en la ficha pública deben ser **institucionales** (correo del laboratorio, teléfono de oficina), no personales, salvo consentimiento explícito.
- Registrar en la política de privacidad qué se recoge y para qué.
