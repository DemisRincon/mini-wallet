# Decisiones de diseño

Registro de decisiones en formato ADR (*Architecture Decision Record*): contexto → decisión → alternativas → consecuencias. Se agrega una entrada cada vez que un commit toma o cambia una decisión.

| # | Decisión | Estado |
|---|---|---|
| [001](#adr-001--idioma-interfaz-y-documentación-en-español-código-en-inglés) | Interfaz y documentación en español (es-MX); código en inglés | Aceptada |
| [002](#adr-002--flujo-de-git-ramas-cortas-por-fase-con-pull-request-a-main) | Flujo de Git: ramas cortas por fase con Pull Request a `main` | Aceptada |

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

---

## ADR-002 — Flujo de Git: ramas cortas por fase con Pull Request a `main`

**Fecha:** 2026-12-15

### Contexto
El proyecto lo desarrolla una sola persona en 3 días, pero el reto pide código "con la calidad que usarías en un entorno profesional de producción", en un sistema con millones de usuarios. El historial de Git es parte de la entrega: los evaluadores lo leen para entender cómo se construyó el proyecto. Además, ya se decidió avanzar en pasos pequeños, con un commit verificado y documentado por paso.

### Decisión
**Trunk-based development con ramas de vida corta:**

- **`main` es el tronco y siempre está estable**: compila, pasa lint, typecheck y tests. No se hacen commits directos a `main`.
- **Una rama por fase o unidad de trabajo**, que vive horas, no días. Nombre: `<tipo>/<descripción>` alineado con Conventional Commits (`chore/tooling`, `feat/domain-rules`, `feat/login`, `docs/architecture-decisions`).
- Dentro de la rama: **commits pequeños**, cada uno verificado y con su documentación (ver `docs/PLAN.md`).
- **Integración por Pull Request** con descripción (qué, por qué, cómo probar, checklist). En cuanto exista CI (Fase 1), el PR solo se integra si CI está en verde.
- **Estrategia de merge: merge commit (`--no-ff`)**. Se conservan los commits pequeños, que cuentan el razonamiento paso a paso, y el merge commit agrupa cada fase como una unidad que se puede revisar o revertir.
- Al terminar la Fase 1 (cuando exista CI): **protección de `main`** en GitHub (PR obligatorio y checks en verde).

**Excepción documentada:** los primeros commits (plantilla inicial, plan, ADR-001 y `.gitattributes`) fueron directo a `main` porque eran el bootstrap del repositorio, antes de que existiera este flujo. A partir de este ADR, todo entra por PR.

### Alternativas consideradas
- **Commits directos a `main` (sin ramas)**: es lo más rápido para una sola persona, pero no deja PRs que muestren cómo se revisa e integra el trabajo, no permite que CI bloquee una integración rota y no refleja cómo trabaja un equipo en producción.
- **GitFlow (`develop`, `release/*`, `hotfix/*`)**: diseñado para software con versiones programadas. Una web app con despliegue continuo no necesita ramas de release; aquí solo agregaría ceremonia y merges sin aportar seguridad.
- **Squash merge**: deja `main` lineal, pero aplasta cada fase en un solo commit y se pierden los pasos pequeños documentados, que son justo lo que se quiere mostrar.
- **Rebase merge**: conserva los commits, pero pierde la agrupación por fase y hace más difícil revertir una fase completa.

### Consecuencias
- El historial muestra dos niveles: en `main`, un merge por fase (lectura rápida); dentro de cada fase, los pasos pequeños con su porqué (lectura detallada).
- Cada PR funciona como documentación de la fase y como punto de revisión.
- Integrar seguido evita ramas largas y conflictos grandes.
- Costo: unos minutos por fase para abrir y fusionar el PR. Es aceptable a cambio de la trazabilidad.
