# 07 — Seguridad, operación y cumplimiento

## 1. Modelo de amenazas (resumen)

| Amenaza | Impacto | Control |
|---|---|---|
| Acceso no autorizado al panel | Alteración o borrado de inventario | Auth robusta, RBAC, bloqueo por intentos, sesiones cortas |
| Fuga de datos internos en la API pública | Exposición de valores, series, datos personales | Serializador público explícito, tests que verifican campos prohibidos |
| Enumeración de bienes | Scraping del inventario | Tokens aleatorios de ≥128 bits, rate limiting, sin IDs secuenciales |
| Inyección SQL | Compromiso de la base | Prisma parametrizado, sin SQL concatenado, validación Zod |
| XSS en campos de texto | Robo de sesión | Escape por defecto de React, sanitización de HTML enriquecido, CSP |
| CSRF | Acciones no deseadas | Cookies `SameSite=Lax`, tokens en Server Actions, verificación de origen |
| Fuerza bruta / credential stuffing | Toma de cuentas | Rate limit por IP/cuenta, contraseñas fuertes, alertas |
| Borrado accidental | Pérdida de inventario | Soft delete, auditoría, permisos de baja solo a Responsable |
| Ransomware / pérdida del servidor | Pérdida total | Respaldos diarios fuera del servidor + prueba de restauración |
| Dependencias comprometidas | Ejecución de código | `npm audit`, Dependabot, lockfile, actualizaciones mensuales |
| QR falsificado | Suplantación de ficha | HTTPS, token no adivinable, verificación visual del dominio en la etiqueta |

---

## 2. Controles técnicos mínimos

### Autenticación y sesión
- Hash **Argon2id** (memoria 19 MiB, iteraciones 2, paralelismo 1) o bcrypt costo 12.
- Política de contraseña: mínimo 10 caracteres, sin exigir símbolos arbitrarios; bloquear las más comunes.
- Sesión expira a las 8 h o 30 min de inactividad (configurable).
- Cookies: `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`.
- Invalidar sesiones al cambiar contraseña o desactivar usuario.
- 2FA (TOTP) para Administrador: **recomendado en fase 2**.

### Autorización
- Guard central `requireRole([...])` invocado en **cada** Server Action y Route Handler.
- Nunca confiar en el rol que envía el cliente.
- Pruebas automatizadas por rol: Técnico no puede dar de baja, Consulta no puede escribir, público no accede a `/admin`.

### Validación y salida
- Zod en el borde (formularios y API) con `.strict()` para rechazar campos no previstos.
- Serializadores por caso de uso: `toPublicBien()`, `toAdminBien()`; nunca `JSON.stringify(bien)` directo.
- Test de contrato: la respuesta pública **no** debe contener las claves `valorReferencial`, `proveedor`, `numeroSerie`, `observacionesInternas`.

### Cabeceras y transporte
```
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'; img-src 'self' data: https://cdn.unas.edu.pe; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(self), geolocation=()
```
- HTTPS obligatorio; redirección 301 desde HTTP.
- CORS solo para el dominio propio.

### Archivos subidos
- Validar MIME real (magic bytes), no solo extensión.
- Límite 5 MB por imagen (comprimir a WebP ≤ 300 KB) y 10 MB por PDF.
- Re-encodear imágenes con `sharp` (elimina metadatos y payloads).
- Servir desde dominio/CDN separado; `Content-Disposition: attachment` para documentos.
- Nombres de archivo generados (UUID), nunca el nombre original en la ruta.

### Rate limiting y disponibilidad
- 5 intentos de login / 15 min por cuenta+IP.
- 60 req/min por IP en API pública; 300 req/min autenticado.
- Timeouts y límite de tamaño de request.
- WAF del proveedor si está disponible (Cloudflare free).

---

## 3. Auditoría

Registrar **siempre**:
- Login exitoso/fallido, logout, cambio de contraseña.
- Creación, edición, publicación, baja y traslado de bienes.
- Cambios en usuarios, roles y catálogos.
- Importaciones y exportaciones (quién, cuándo, cuántas filas).
- Acceso a auditoría y respaldos.

**No** registrar: contraseñas, tokens de sesión, contenido completo de archivos.

Formato del registro: `usuario_id, accion, entidad, entidad_id, datos_anteriores, datos_nuevos, ip, user_agent, fecha`. Retención mínima: 2 años (o según normativa UNAS).

---

## 4. Respaldos y continuidad

| Aspecto | Definición |
|---|---|
| Qué se respalda | Base de datos (`pg_dump -Fc`) + objetos de almacenamiento (fotos/PDF) + variables de entorno (en gestor de secretos) |
| Frecuencia | Diaria automática (02:00 America/Lima) + manual antes de migraciones |
| Retención | 7 diarios + 4 semanales + 12 mensuales |
| Ubicación | Al menos una copia **fuera** del servidor de producción |
| Cifrado | En tránsito (TLS) y en reposo (cifrado del bucket/disco) |
| RPO / RTO | ≤ 24 h / ≤ 4 h |
| Prueba de restauración | Trimestral, documentada, en un entorno aislado |
| Responsable | Administrador del sistema + TI UNAS |

Script de referencia:
```bash
#!/usr/bin/env bash
set -euo pipefail
FECHA=$(date +%F_%H%M)
pg_dump "$DATABASE_URL" -Fc -f "/backups/db_${FECHA}.dump"
# sincronizar a almacenamiento externo (rclone / aws s3 cp)
rclone copy "/backups/db_${FECHA}.dump" remoto:inventario-backups/
find /backups -name 'db_*.dump' -mtime +30 -delete
```

---

## 5. Operación y monitoreo

| Elemento | Herramienta | Alerta |
|---|---|---|
| Disponibilidad | Uptime Kuma / Better Stack | Caída > 2 min → correo/Telegram |
| Errores de aplicación | Sentry (free) o logs estructurados con `pino` | Error 5xx repetido |
| Uso de disco/BD | Métricas del proveedor | > 80 % |
| Respaldos | Verificación del archivo + tamaño | Respaldo ausente o 0 bytes |
| Certificado TLS | Monitoreo de expiración | < 15 días |
| Rendimiento | Lighthouse CI en el catálogo | LCP > 2.5 s |

**Runbook mínimo** (en el manual técnico):
- Cómo reiniciar el servicio.
- Cómo aplicar una migración.
- Cómo restaurar un respaldo.
- Cómo rotar credenciales.
- A quién contactar (responsable del laboratorio, TI UNAS, líder técnico).

---

## 6. Cumplimiento y privacidad (Perú)

- **Ley N.° 29733 — Protección de Datos Personales** y su reglamento (D.S. 003-2013-JUS):
  - Recoger solo los datos necesarios (nombre, correo, contacto de solicitantes de préstamo).
  - Informar la finalidad y obtener consentimiento cuando corresponda.
  - No publicar datos personales en el catálogo; usar contactos institucionales.
  - Permitir acceso, rectificación y cancelación de datos (canal de contacto).
  - Limitar el acceso interno por rol y registrar quién consulta.
- **Transparencia:** página "Política de privacidad" y "Términos de uso" del catálogo público.
- **Propiedad del software:** definir por escrito si el código queda como aporte a la UNAS (recomendado: licencia institucional o código abierto con autorización).
- **Créditos:** reconocer a los practicantes en el sistema y en la documentación (portafolio).
- **Accesibilidad:** WCAG 2.1 AA como referencia de buenas prácticas institucionales.

---

## 7. Checklist de seguridad antes de producción

- [ ] Todos los endpoints verifican autenticación y rol en servidor.
- [ ] La API pública no devuelve campos internos (test automatizado).
- [ ] Contraseñas con Argon2id; sin usuarios de prueba con claves débiles.
- [ ] `NODE_ENV=production`, errores genéricos, sin stack traces.
- [ ] HTTPS válido y redirección desde HTTP.
- [ ] Cabeceras de seguridad configuradas y verificadas (securityheaders.com).
- [ ] Rate limiting activo en login y API pública.
- [ ] Respaldos automáticos ejecutándose y **restauración probada**.
- [ ] Secrets fuera del repositorio y rotados si estuvieron expuestos.
- [ ] Dependencias auditadas (`npm audit --production`).
- [ ] Logs sin datos personales ni credenciales.
- [ ] Usuarios reales creados; cuentas de prueba eliminadas.
- [ ] Aviso de privacidad publicado.
- [ ] Manual de operación entregado a TI.
