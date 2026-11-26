# 08 — Preguntas abiertas y guion de contacto

El comunicado es una convocatoria, no una especificación. Antes de escribir código hay que cerrar estas decisiones con el Laboratorio de Suelos. Se proponen preguntas concretas y una respuesta por defecto si no hay definición.

---

## 1. Sobre el inventario

| # | Pregunta | Por qué importa | Supuesto por defecto |
|---|---|---|---|
| 1 | ¿Cuántos bienes aproximadamente se van a registrar? (100, 500, 2 000, 10 000) | Define el esfuerzo de carga y el rendimiento necesario | ≤ 2 000 en el piloto |
| 2 | ¿El inventario existe en Excel? ¿Qué columnas tiene? ¿Está actualizado? | La calidad de los datos define el 40 % del trabajo | Excel desactualizado, requiere limpieza |
| 3 | ¿Hay bienes con código patrimonial de la UNAS? ¿Debe convivir con el código interno? | Posible integración o doble codificación | Se guarda como campo adicional |
| 4 | ¿Se controlan consumibles (reactivos, guantes, filtros) o solo equipos? | Cambia el modelo (cantidad vs. unidad) | Ambos, con cantidades simples |
| 5 | ¿Se registran equipos que están fuera del laboratorio o en mantenimiento externo? | Define estados y ubicaciones | Sí, con situación "en mantenimiento" |
| 6 | ¿Quién es el dueño del dato y quién autoriza una baja? | Permisos y flujo de aprobación | Responsable del laboratorio |

## 2. Sobre los ambientes

| # | Pregunta | Supuesto |
|---|---|---|
| 7 | ¿Cuántos ambientes hay y cómo se llaman/codifican? | 3–10 ambientes con código propio |
| 8 | ¿Se necesita un plano o mapa interactivo? | No en el MVP; imagen opcional |
| 9 | ¿Todos los ambientes son públicos o algunos deben ocultarse? | Almacén y áreas restringidas ocultas |

## 3. Sobre los QR

| # | Pregunta | Supuesto |
|---|---|---|
| 10 | ¿Qué tamaño de etiqueta necesitan y qué impresora tienen? | A4 con 12 etiquetas (63.5 × 72 mm) o etiqueta 50 × 30 mm |
| 11 | ¿La etiqueta debe incluir logo UNAS y código? | Sí, ambos |
| 12 | ¿El QR debe funcionar sin internet? | No: el QR abre una URL; se requiere conexión para ver la ficha |
| 13 | ¿Puede el público ver el número de serie? | No, por defecto |

## 4. Sobre el catálogo público

| # | Pregunta | Supuesto |
|---|---|---|
| 14 | ¿Qué información se autoriza a publicar? (lista de campos) | Todo excepto valor, proveedor, serie y observaciones internas |
| 15 | ¿Se publican fotos de los equipos? | Sí, con revisión previa |
| 16 | ¿Debe aparecer un contacto o formulario de solicitud? | Correo institucional del laboratorio |
| 17 | ¿Se requiere que el catálogo sea indexado por Google? | Sí, SEO básico |

## 5. Sobre infraestructura y legal

| # | Pregunta | Supuesto |
|---|---|---|
| 18 | ¿La UNAS proporcionará dominio (`*.edu.pe`) y servidor? ¿Quién administra TI? | Subdominio institucional, servidor por confirmar |
| 19 | ¿Hay restricciones de red (firewall, puertos, VPN)? | Puertos 80/443 abiertos |
| 20 | ¿Se permite alojar en la nube (Vercel/Supabase) durante el piloto? | Sí, con datos de prueba; migrar luego |
| 21 | ¿Quién será el administrador del sistema después de la entrega? | Personal del laboratorio o TI |
| 22 | ¿Existe un aviso de privacidad institucional o hay que redactarlo? | Redactarlo en el proyecto |
| 23 | ¿El código será propiedad de la UNAS? ¿Se puede publicar como portafolio? | Aporte institucional con créditos a los autores |

## 6. Sobre el equipo y el proceso

| # | Pregunta | Supuesto |
|---|---|---|
| 24 | ¿Cuántas horas semanales puede dedicar cada practicante? | 15–20 h |
| 25 | ¿Hay una persona de contacto técnica disponible para dudas? | Responsable del laboratorio, 2 h/semana |
| 26 | ¿Se reconocerá con certificado, informe o créditos? | Certificado + carta de participación |
| 27 | ¿Existe un espacio físico/equipo para reuniones y pruebas? | Reuniones virtuales + visitas puntuales |
| 28 | ¿Se pueden tomar fotos de los bienes para el catálogo? | Sí, coordinando horario |
| 29 | ¿Hay fechas límite institucionales (aniversario, auditoría, acreditación)? | Definir un hito intermedio |

---

## 7. Guion breve para el primer contacto (WhatsApp / llamada)

> Buenas tardes. Le escribo por la convocatoria del Laboratorio de Suelos para el sistema web de inventario y gestión de ambientes. Somos [N] estudiantes/egresados de la Facultad de Informática y Sistemas, con experiencia en desarrollo web (Next.js/React, PostgreSQL, TypeScript).
>
> Ya revisamos el comunicado y preparamos una propuesta inicial: alcance por fases, stack tecnológico, modelo de datos y cronograma de 16 semanas, priorizando el inventario, los códigos QR y el catálogo público.
>
> Para ajustar la propuesta nos gustaría coordinar 30 minutos y confirmar: (1) cuántos bienes y ambientes se registrarían, (2) si existe un inventario en Excel, (3) qué información se autoriza a publicar y (4) si la universidad puede facilitar dominio y hosting.
>
> ¿Podríamos agendar una reunión esta semana? Podemos enviarle el resumen ejecutivo por correo antes.

---

## 8. Decisiones que deben quedar por escrito antes del sprint 1

- [ ] Alcance del MVP (incluye / no incluye).
- [ ] Lista de campos públicos y campos internos.
- [ ] Formato de código interno y tamaño de etiqueta.
- [ ] Responsable funcional (PO) y canal de comunicación.
- [ ] Dominio y hosting (aunque sea provisional).
- [ ] Criterios de aceptación de la entrega.
- [ ] Propiedad del código y créditos.
- [ ] Política de datos personales.
