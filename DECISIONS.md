# Decisiones de diseño

Registro de decisiones en formato ADR (*Architecture Decision Record*): contexto → decisión → alternativas → consecuencias. Se agrega una entrada cada vez que un commit toma o cambia una decisión.

| # | Decisión | Estado |
|---|---|---|
| [001](#adr-001--idioma-interfaz-y-documentación-en-español-código-en-inglés) | Interfaz y documentación en español (es-MX); código en inglés | Aceptada |

---

## ADR-001 — Idioma: interfaz y documentación en español, código en inglés

**Fecha:** 2026-12-15

### Contexto
El challenge es para **Spin by OXXO**, una fintech mexicana cuyos usuarios son principalmente hispanohablantes en México. El enunciado del reto está en español y el equipo evaluador trabaja en español. En una app financiera, entender sin ambigüedad lo que pasa con el dinero (montos, errores, confirmaciones) es parte del producto, no un detalle cosmético.

### Decisión
- **Interfaz de usuario en español de México (`es-MX`)**: textos, mensajes de validación, errores, estados vacíos y comprobantes. `<html lang="es-MX">` para lectores de pantalla y correctores del navegador.
- **Formatos locales**: moneda en **MXN** (`Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })`), fechas con `Intl.DateTimeFormat('es-MX')` en zona horaria `America/Mexico_City`, teléfonos mexicanos de 10 dígitos (acepta `+52`).
- **Documentación en español** (README, DECISIONS, AI_USAGE, bitácora), porque está dirigida al equipo evaluador.
- **Código en inglés** (nombres de variables, tipos, funciones, archivos, commits), por convención de la industria, consistencia con el ecosistema (React, Next.js, librerías) y para facilitar la colaboración en equipos distribuidos.
- **Textos de UI centralizados** por feature (no dispersos en JSX), de modo que agregar otro idioma más adelante sea cambiar el origen de los textos, no reescribir componentes.

### Alternativas consideradas
- **Todo en inglés**: más "estándar" para portafolio, pero desconectado del usuario real de Spin y del contexto del reto.
- **Internacionalización completa (i18n con `next-intl`) desde el inicio**: sobre-ingeniería para un solo idioma en un plazo de 3 días. Se deja preparado (textos centralizados) y se documenta como mejora futura.
- **Código en español**: rompe la convención del ecosistema y mezcla idiomas con las APIs de las librerías.

### Consecuencias
- La experiencia se siente nativa para el usuario objetivo (montos `$1,234.50`, fechas "15 dic 2026", mensajes claros).
- Los tests de componentes y E2E buscan textos en español (`getByRole('button', { name: 'Enviar dinero' })`), lo que además valida que la UI esté traducida.
- Agregar inglés u otro idioma requiere introducir una capa de i18n, pero sin tocar la lógica, gracias a la centralización de textos.
