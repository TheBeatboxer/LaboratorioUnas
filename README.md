# Inventario y Gestión de Laboratorios — UNAS

MVP funcional del sistema web de inventario para el **Laboratorio de Suelos** de la **Universidad Nacional Agraria de la Selva (UNAS)**.

Incluye panel administrativo, gestión de ambientes, inventario de bienes, códigos QR imprimibles y catálogo público. **No requiere base de datos**: la persistencia es un archivo JSON local, pensado para demostrar el flujo completo y migrar luego a PostgreSQL sin reescribir la interfaz.

---

## 🚀 Ejecutar el proyecto

```bash
npm install
npm run dev
```

Abrir `http://localhost:3000`.

### Cuentas de demostración

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@unas.edu.pe` | `admin123` |
| Técnico | `tecnico@unas.edu.pe` | `tecnico123` |

> Son credenciales de demostración con sesión en cookie. En producción se reemplazan por autenticación con base de datos y Argon2id.

---

## ✨ Funcionalidades del MVP

### Catálogo público (`/`)
- Búsqueda por nombre, código, marca, modelo o categoría.
- Filtros por categoría y ambiente.
- Fichas públicas con datos autorizados.
- Sección de ambientes con conteo de bienes publicados.
- Diseño responsive y accesible.

### Ficha pública por QR (`/b/[token]`)
- URL estable y no adivinable por bien.
- Muestra solo campos públicos: nunca valor, proveedor, serie ni observaciones internas.
- QR descargable y enlace de contacto institucional.
- Página 404 amigable si el bien no existe o fue retirado.

### Panel administrativo (`/admin`)
- Dashboard con indicadores, distribución por ambiente/categoría y actividad reciente.
- Inventario con búsqueda, filtros, selección múltiple y exportación CSV.
- Alta y edición de bienes con validaciones, estado, situación, ubicación y publicación.
- Historial de movimientos por bien (alta, traslado, cambio de estado, publicación, baja).
- Baja lógica con motivo, conservando el historial.
- Gestión de ambientes (crear, editar, visibilidad pública, bienes asociados).
- Selección de bienes → **PDF/hoja imprimible de etiquetas QR** (3 columnas, A4).
- Roles: el técnico registra y edita; solo el administrador publica u oculta bienes y da de baja.

### QR y etiquetas
- Generación PNG en `/api/qr`.
- Etiquetas con logo textual, QR, nombre, código y ambiente.
- Reimprimir no cambia el token.

---

## 🧱 Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router) + React 19 + TypeScript |
| Estilos | Tailwind CSS 4 |
| Persistencia | Archivo JSON (`data/db.json`) |
| QR | `qrcode` |
| Autenticación | Cookie de sesión (demo) |
| Exportación | CSV generado en servidor |

---

## 📁 Estructura

```
src/
├── app/
│   ├── page.tsx                 # catálogo público
│   ├── b/[token]/page.tsx       # ficha pública por QR
│   ├── login/page.tsx
│   ├── admin/
│   │   ├── page.tsx             # dashboard
│   │   ├── bienes/              # listado, alta y detalle
│   │   ├── ambientes/           # listado y detalle
│   │   └── etiquetas/           # hoja imprimible de QR
│   └── api/
│       ├── qr/route.ts          # PNG del QR
│       └── export/route.ts      # CSV del inventario
├── components/                  # UI reutilizable
└── lib/
    ├── types.ts                 # modelo de datos
    ├── seed.ts                  # datos de demostración
    ├── db.ts                    # lectura/escritura JSON
    ├── repo.ts                  # operaciones de inventario
    ├── actions.ts               # server actions
    ├── auth.ts                  # sesión demo + roles
    └── format.ts                # etiquetas y formatos
```

---

## 🔄 Migrar a base de datos

La UI solo consume funciones de `src/lib/repo.ts`. Para pasar a PostgreSQL:

1. Crear el esquema con Prisma (ver [`docs/04-modelo-de-datos.md`](docs/04-modelo-de-datos.md)).
2. Reemplazar las funciones de `repo.ts` por consultas Prisma manteniendo las mismas firmas.
3. Cambiar `actions.ts` para usar transacciones.
4. Reemplazar la sesión demo de `auth.ts` por Auth.js + Argon2id.
5. Mantener las páginas y componentes sin cambios.

---

## ⚠️ Limitaciones de este MVP

- Persistencia en archivo JSON (no apta para múltiples servidores ni concurrencia alta).
- Autenticación de demostración (contraseñas en código, cookie sin firma).
- No incluye subida de archivos: la foto se referencia por URL.
- No incluye importación masiva desde Excel ni reportes PDF avanzados.
- No incluye préstamos ni mantenimientos (fase 2 del alcance).
- Datos de ejemplo ficticios para demostración.

---

## 📚 Documentación del proyecto

- [Resumen ejecutivo](docs/00-resumen-ejecutivo.md)
- [Análisis del comunicado](docs/01-analisis-del-comunicado.md)
- [Requisitos completos](docs/02-requisitos.md)
- [Arquitectura y tecnologías](docs/03-arquitectura-y-tecnologias.md)
- [Modelo de datos](docs/04-modelo-de-datos.md)
- [API](docs/05-api.md)
- [Plan de trabajo](docs/06-plan-de-trabajo.md)
- [Seguridad y operación](docs/07-seguridad-operacion.md)
- [Preguntas abiertas](docs/08-preguntas-abiertas.md)
