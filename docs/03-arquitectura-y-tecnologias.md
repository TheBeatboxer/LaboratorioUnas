# 03 — Arquitectura y stack tecnológico

## 1. Criterios de decisión

El stack debe cumplir, en este orden:

1. **Que 4–6 practicantes con conocimiento intermedio puedan construirlo y mantenerlo** (curva de aprendizaje corta).
2. **Un solo lenguaje** en la mayor parte del código (TypeScript) para reducir fricción y rotación.
3. **Costo cercano a cero** durante el piloto y migrable a infraestructura UNAS.
4. **Buen soporte de SSR/SEO** para el catálogo público y las fichas QR.
5. **PWA**: la misma web debe servir en celular para escanear QR y registrar en campo.
6. **PostgreSQL**: integridad relacional, búsqueda de texto y crecimiento sin migrar de motor.

---

## 2. Stack recomendado (opción A — recomendada)

| Capa | Tecnología | Versión objetivo | Por qué |
|---|---|---|---|
| Lenguaje | **TypeScript** | 5.x | Tipado estático, menos errores en inventario y permisos, un solo lenguaje front/back |
| Framework full-stack | **Next.js (App Router)** | última estable (≥ 15) | SSR para catálogo público, Server Actions/Route Handlers para API, un solo repo, deploy simple |
| UI | **React 19** | 19.x | Ecosistema, componentes reutilizables |
| Estilos | **Tailwind CSS + shadcn/ui** | Tailwind 4, shadcn última | Diseño responsive rápido, componentes accesibles, sin diseñador full-time |
| Base de datos | **PostgreSQL** | 16/17 | Relacional, `pg_trgm` para búsqueda tolerante, JSONB para campos flexibles |
| ORM | **Prisma** | 6.x | Esquema legible, migraciones versionadas, tipado generado, buena documentación |
| Autenticación | **Auth.js (NextAuth v5)** con Credentials + Argon2id | 5.x | Sesiones seguras, integración nativa con Next.js, roles en JWT/sesión |
| Validación | **Zod** | 3.x/4.x | Un esquema, validación en cliente y servidor |
| Formularios | **React Hook Form + Zod** | última | Formularios grandes (inventario) sin re-render innecesario |
| Tablas | **TanStack Table** | v8 | Filtros, orden, paginación y selección para generar QR en lote |
| QR (generación) | **`qrcode`** (server-side) | última | Genera PNG/SVG; estable y sin dependencias nativas |
| QR (lectura) | **`@zxing/browser`** o **`html5-qrcode`** | última | Escaneo con la cámara del celular dentro de la PWA |
| PDF de etiquetas | **`pdf-lib`** o **`@react-pdf/renderer`** | última | Etiquetas A4/letter con grilla configurable, sin servicios externos |
| Imágenes | **`sharp`** | última | Compresión, redimensionado y conversión a WebP/AVIF |
| Almacenamiento de archivos | **S3 compatible**: Cloudflare R2 (nube) o **MinIO** (on-premise) | — | Fotos y documentos fuera de la base de datos; migrable |
| Búsqueda | PostgreSQL `pg_trgm` + `unaccent` (MVP) → **Meilisearch** (opcional) | — | Búsqueda tolerante a errores sin infraestructura extra al inicio |
| Correo transaccional | **Resend** (nube) o SMTP institucional | — | Recuperación de contraseña y notificaciones |
| Pruebas | **Vitest** + Testing Library + **Playwright** | última | Unitarias, de componentes y E2E de flujos críticos |
| Calidad | **ESLint + Prettier + TypeScript strict** + Husky/lint-staged | — | Consistencia y revisiones más rápidas |
| CI/CD | **GitHub Actions** | — | Lint, tests, build y migraciones en cada PR |
| Contenedores | **Docker + Docker Compose** | — | Paridad dev/producción y despliegue on-premise |
| Proxy/TLS | **Caddy** (o Nginx + Certbot) | — | HTTPS automático y reverse proxy |
| Monitoreo | **Uptime Kuma** + logs estructurados (**pino**) | — | Healthcheck, alertas de caída, trazabilidad de errores |
| Gestión | **GitHub** (Issues/Projects), **Figma** (o Penpot) | — | Backlog, diseño y coordinación |

### 2.1 Por qué Next.js y no un backend separado

- El catálogo público **necesita SEO y rapidez**: SSR/ISR resuelve eso sin trabajo extra.
- Un equipo pequeño no debería mantener dos despliegues (API + front) ni dos repositorios.
- La lógica de negocio se aísla en una **capa de servicios** (`src/server/services`) para que, si en el futuro se necesita una API independiente (app móvil nativa u otro sistema), se pueda extraer sin reescribir.

> Si el equipo ya domina **NestJS**, la variante válida es: `apps/web` (Next.js) + `apps/api` (NestJS) en un monorepo con Turborepo. Es más "empresarial", pero duplica el trabajo para un MVP. **No lo recomiendo para el piloto.**

---

## 3. Arquitectura lógica

Monolito modular (no microservicios). Capas:

```
┌─────────────────────────────────────────────────────────────┐
│  Presentación                                               │
│  ├── App pública (SSR/ISR): /, /catalogo, /bien/[token]     │
│  ├── Panel admin (auth): /admin/...                         │
│  └── PWA: manifest + service worker (caché catálogo)        │
├─────────────────────────────────────────────────────────────┤
│  Aplicación                                                 │
│  ├── Server Actions / Route Handlers (API interna)          │
│  ├── Validación (Zod) + autorización (RBAC)                 │
│  └── Servicios: inventario, ambientes, qr, reportes, auth   │
├─────────────────────────────────────────────────────────────┤
│  Dominio                                                    │
│  └── Reglas de negocio puras (códigos, estados, permisos)   │
├─────────────────────────────────────────────────────────────┤
│  Infraestructura                                            │
│  ├── Prisma → PostgreSQL                                    │
│  ├── Storage S3/MinIO (fotos, documentos, PDFs)             │
│  └── Cola simple / cron (respaldos, PDFs grandes)           │
└─────────────────────────────────────────────────────────────┘
```

### 3.1 Flujo del QR (crítico)

```mermaid
sequenceDiagram
    participant T as Técnico
    participant A as Panel admin
    participant DB as PostgreSQL
    participant P as Público
    T->>A: Selecciona bienes y "Generar etiquetas"
    A->>DB: Lee bienes + token público
    A-->>T: PDF con QR (URL /bien/{token})
    T->>T: Imprime y pega etiqueta
    P->>P: Escanea QR con la cámara
    P->>A: GET /bien/{token}
    A->>DB: Busca por token y campos públicos
    A-->>P: Ficha SSR (solo datos autorizados)
```

**Decisión clave:** el QR contiene **una URL HTTPS**, no un JSON ni un ID secuencial. Así funciona con cualquier cámara, no requiere app y permite cambiar la ficha sin reimprimir etiquetas.

---

## 4. Estructura del repositorio

```
inventario-laboratorio/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts                 # datos de prueba y catálogos base
├── public/
│   ├── logo-unas.svg
│   └── icons/                  # PWA
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx               # portada + buscador
│   │   │   ├── catalogo/page.tsx
│   │   │   └── bien/[token]/page.tsx  # ficha QR
│   │   ├── (auth)/login/page.tsx
│   │   ├── admin/
│   │   │   ├── page.tsx               # dashboard
│   │   │   ├── bienes/...
│   │   │   ├── ambientes/...
│   │   │   ├── qr/...
│   │   │   ├── importar/...
│   │   │   ├── reportes/...
│   │   │   └── usuarios/...
│   │   └── api/
│   │       ├── bienes/route.ts
│   │       ├── qr/[id]/route.ts
│   │       └── health/route.ts
│   ├── components/
│   │   ├── ui/                 # shadcn
│   │   ├── inventory/
│   │   ├── qr/
│   │   └── layout/
│   ├── server/
│   │   ├── auth/               # configuración y guards
│   │   ├── services/           # lógica de negocio
│   │   ├── repositories/       # queries Prisma
│   │   └── validators/         # esquemas Zod
│   ├── lib/                    # utilidades, constantes, formatos
│   └── styles/
├── tests/
│   ├── unit/
│   └── e2e/
├── docker-compose.yml
├── Dockerfile
├── .env.example
└── README.md
```

---

## 5. Ambientes y despliegue

| Ambiente | Uso | Infraestructura |
|---|---|---|
| **Local** | Desarrollo | Docker Compose: app + Postgres + MinIO |
| **Staging** | Pruebas con el laboratorio | Vercel Preview + Neon (branch) o VPS con Docker |
| **Producción** | Uso real | Ver opciones abajo |

### Opción A — Nube gestionada (rápida, para el piloto)
- **Vercel** (plan gratuito/Hobby o Pro) para la app.
- **Neon** o **Supabase** (PostgreSQL gestionado, plan gratuito suficiente para el piloto).
- **Cloudflare R2** para imágenes (10 GB gratis).
- **Ventaja:** HTTPS y despliegue automático en minutos; cero administración de servidor.
- **Riesgo:** los datos quedan fuera de la UNAS → requiere autorización y política de tratamiento de datos. No usar para datos personales sensibles.

### Opción B — On-premise UNAS (recomendada para producción definitiva)
- VPS o servidor de la universidad con **Docker Compose**:
  - `web` (Next.js standalone)
  - `db` (PostgreSQL con volumen persistente)
  - `minio` (archivos)
  - `caddy` (TLS automático)
  - `uptime-kuma` (monitoreo)
- Dominio `inventario.unas.edu.pe` (o subdominio del laboratorio) gestionado por TI.
- Respaldos: `pg_dump` diario a almacenamiento externo (otro disco/NAS/nube) + retención 30 días.
- **Ventaja:** los datos permanecen en la institución; cumple mejor con protección de datos.
- **Requisito:** que TI abra puertos 80/443 y provea el DNS.

### Opción C — Híbrida
- App en Vercel + base de datos en Supabase, y al cierre migrar a la opción B con un `pg_dump`/`restore`. Es lo que yo haría: **empezar rápido y migrar sin dolor**.

### Pipeline CI/CD (GitHub Actions)

```
PR → lint + typecheck + unit tests + build
   → preview deploy (staging)
merge a main → tests E2E → migrate deploy → deploy producción
```

Reglas: `main` protegida, mínimo 1 revisión, migraciones siempre versionadas (`prisma migrate`), nunca `db push` en producción.

---

## 6. Alternativas evaluadas

| Stack | Pros | Contras para este caso | Veredicto |
|---|---|---|---|
| **Next.js + TS + Postgres (A)** | Un lenguaje, SSR, PWA, deploy simple, comunidad enorme | Curva inicial de App Router/Server Actions | ✅ **Recomendado** |
| **Laravel + MySQL + Blade/Livewire** | Muy enseñado en la UNAS, hosting barato, rápido de desarrollar | Dos lenguajes (PHP + JS), SSR/PWA menos directo, ecosistema de componentes UI más débil | Buena opción si el equipo es fuerte en PHP |
| **MERN (React + Express + Mongo)** | Popular, JS en todo | MongoDB exige modelar relaciones a mano; inventario es relacional por naturaleza | ❌ No recomendado para inventario |
| **Django + DRF + React** | Sólido, admin automático, Python | Dos stacks, más configuración para SSR/SEO | Válido si el equipo domina Python |
| **NestJS + Next.js** | Separación clara, escalable | Más trabajo y despliegues para un MVP de practicantes | Solo si el equipo ya lo domina |
| **WordPress + plugin de inventario** | Rápido de armar | Limitado para QR, permisos y modelo de datos propio; deuda técnica | ❌ No cumple los requisitos |

---

## 7. Decisiones técnicas que conviene documentar (ADR)

| ID | Decisión | Motivo |
|---|---|---|
| ADR-01 | Monolito modular en Next.js | Equipo pequeño, menos operación, lógica aislada para extraer luego |
| ADR-02 | PostgreSQL en lugar de NoSQL | Relaciones ambiente–bien–movimiento, integridad y reportes |
| ADR-03 | QR con URL HTTPS y token aleatorio | Compatibilidad total, seguridad y estabilidad de etiquetas |
| ADR-04 | Campos públicos explícitos por bien | Evita fugas de información y da control al responsable |
| ADR-05 | Soft delete + auditoría | Trazabilidad exigible en bienes patrimoniales |
| ADR-06 | PWA en lugar de app nativa | Un solo desarrollo, instalable, suficiente para escanear y registrar |
| ADR-07 | Almacenamiento S3 compatible | No inflar la base de datos con imágenes; migrable nube ↔ on-premise |
| ADR-08 | Prisma + migraciones versionadas | Esquema legible y cambios reproducibles |

---

## 8. Estimación de costos (piloto, 6 meses)

| Concepto | Costo estimado |
|---|---|
| Dominio `.edu.pe` | Gestionado por la UNAS (0–S/ 150/año) |
| Hosting (Vercel Hobby + Neon Free) | S/ 0 |
| Hosting VPS on-premise alternativo | US$ 10–20/mes |
| Almacenamiento R2 (10 GB) | S/ 0 |
| Impresora de etiquetas (o tercerizar) | S/ 400–900 (una vez) |
| Etiquetas adhesivas A4 (100 hojas) | S/ 60–120 |
| Correo transaccional (Resend free) | S/ 0 |
| **Total piloto** | **≈ S/ 0–150/mes + insumos de impresión** |

---

## 9. Estándares de código

- **Nombres:** tablas y columnas en `snake_case` (Prisma mapea a `camelCase` en TS), componentes en `PascalCase`, archivos de rutas en `kebab-case`.
- **Commits:** Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`).
- **Ramas:** `main` (producción), `develop` (integración), `feat/…`, `fix/…`. PR obligatorio.
- **Definition of Done:** código revisado, tests pasando, sin `console.log`, documentación de endpoint actualizada, probado en móvil, accesible con teclado.
- **Variables de entorno:** `.env.example` siempre actualizado; secretos solo en el gestor de despliegue.

---

## 10. Estrategia de pruebas

| Nivel | Herramienta | Qué se prueba |
|---|---|---|
| Unitaria | Vitest | Reglas de negocio: códigos, permisos, estados, generación de token |
| Componentes | Testing Library | Formularios y tablas críticas |
| Integración | Vitest + Postgres de prueba | Servicios y consultas Prisma |
| E2E | Playwright | Login, alta de bien, QR → ficha pública, importación |
| Carga (opcional) | k6 | Búsqueda con 10 000 registros |
| Accesibilidad | axe-core / Lighthouse | Contraste, etiquetas, foco |

---

## 11. Plan de aprendizaje del equipo (2 semanas iniciales)

| Tema | Horas | Recurso |
|---|---|---|
| TypeScript esencial | 8 | Documentación oficial / curso corto |
| Next.js App Router + SSR | 12 | Tutorial oficial |
| Prisma + PostgreSQL | 10 | Docs de Prisma |
| Autenticación y RBAC | 6 | Auth.js docs |
| Tailwind + shadcn/ui | 8 | Docs + práctica |
| Git/GitHub flow + PR | 4 | Guía interna |
| Accesibilidad y responsive | 4 | WCAG quick ref |
| Generación/lectura de QR | 4 | Docs `qrcode` + `@zxing/browser` |

> Recomendación: **pair programming** y una sesión semanal de revisión de código. Con rotación de practicantes, el conocimiento debe quedar escrito, no solo en la cabeza de alguien.
