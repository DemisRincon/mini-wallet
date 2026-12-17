# Decisiones de diseño

Registro de decisiones en formato ADR (_Architecture Decision Record_): contexto
→ decisión → alternativas → consecuencias. Se agrega una entrada cada vez que un
commit toma o cambia una decisión.

| #                                                                                                                   | Decisión                                                                            | Estado                            |
| ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------- |
| [001](#adr-001--idioma-interfaz-y-documentación-en-español-código-en-inglés)                                        | Interfaz y documentación en español (es-MX); código en inglés                       | Aceptada                          |
| [002](#adr-002--flujo-de-git-ramas-cortas-por-fase-con-pull-request-a-main)                                         | Flujo de Git: ramas cortas por fase con Pull Request a `main`                       | Aceptada                          |
| [003](#adr-003--arquitectura-en-capas-con-puertos-y-adaptadores-hexagonal-ligera)                                   | Capas con puertos y adaptadores (hexagonal ligera)                                  | Aceptada                          |
| [004](#adr-004--organización-por-funcionalidad-feature-folders)                                                     | Organización del código por funcionalidad                                           | Aceptada                          |
| [005](#adr-005--repository-pattern-con-interfaces)                                                                  | Repository pattern con interfaces                                                   | Aceptada                          |
| [006](#adr-006--data-access-layer-dal-y-server-only)                                                                | Data Access Layer y `server-only`                                                   | Aceptada                          |
| [007](#adr-007--backend-for-frontend-con-route-handlers)                                                            | Backend for Frontend con Route Handlers                                             | Aceptada                          |
| [008](#adr-008--validación-en-las-fronteras-con-zod)                                                                | Validación en las fronteras con Zod                                                 | Aceptada                          |
| [009](#adr-009--value-objects-y-tipos-de-marca-dinero-en-centavos)                                                  | Value Objects y tipos de marca (dinero en centavos)                                 | Aceptada                          |
| [010](#adr-010--errores-esperados-como-valores-resultt-e)                                                           | Errores esperados como valores (`Result<T, E>`)                                     | Aceptada                          |
| [011](#adr-011--máquina-de-estados-con-uniones-discriminadas)                                                       | Máquina de estados con uniones discriminadas                                        | Aceptada                          |
| [012](#adr-012--idempotency-key-en-las-transferencias)                                                              | Idempotency key en las transferencias                                               | Aceptada                          |
| [013](#adr-013--errores-de-api-con-problem-details-rfc-9457)                                                        | Errores de API con Problem Details (RFC 9457)                                       | Aceptada                          |
| [014](#adr-014--strategy-para-los-escenarios-simulados)                                                             | Strategy para los escenarios simulados                                              | Aceptada                          |
| [015](#adr-015--server-components-obtienen-datos-client-components-presentan-e-interactúan)                         | Server Components obtienen datos; Client Components presentan e interactúan         | Aceptada; actualizada por ADR-029 |
| [016](#adr-016--design-system-basado-en-tokens-y-variantes)                                                         | Design system basado en tokens y variantes                                          | Aceptada                          |
| [017](#adr-017--cicd-github-actions--vercel-con-previews-por-pr)                                                    | CI/CD: GitHub Actions + Vercel con previews por PR                                  | Aceptada                          |
| [018](#adr-018--gestión-del-trabajo-con-github-projects-issues-y-milestones)                                        | Gestión del trabajo con GitHub Projects, issues y milestones                        | Aceptada                          |
| [019](#adr-019--tests-unitarios-con-jest-y-nextjest-en-lugar-de-vitest)                                             | Tests unitarios con Jest y `next/jest` (en lugar de Vitest)                         | Aceptada                          |
| [020](#adr-020--supuestos-de-alcance-una-wallet-para-el-mercado-mexicano)                                           | Supuestos de alcance: una wallet para el mercado mexicano                           | Aceptada                          |
| [021](#adr-021--estructura-del-proyecto-según-nextjs-capas-un-componente-por-archivo-y-tipos-separados)             | Estructura según Next.js: capas, un componente por archivo y tipos separados        | Aceptada                          |
| [022](#adr-022--modelo-de-seguridad-de-una-app-bancaria)                                                            | Modelo de seguridad de una app bancaria: controles implementados y brechas con plan | Aceptada                          |
| [023](#adr-023--app-router-en-lugar-de-pages-router)                                                                | App Router en lugar de Pages Router                                                 | Aceptada                          |
| [024](#adr-024--datos-mock-en-memoria-el-proyecto-se-evalúa-en-local-sin-base-de-datos)                             | Datos mock en memoria: el proyecto se evalúa en local, sin base de datos            | Aceptada                          |
| [025](#adr-025--manejo-de-estado-cada-tipo-de-estado-en-su-lugar-zustand-solo-para-el-borrador-de-la-transferencia) | Manejo de estado: cada tipo de estado en su lugar; Zustand solo para el borrador    | Aceptada                          |
| [026](#adr-026--formularios-cuándo-se-muestra-cada-error-y-el-botón-principal-nunca-se-deshabilita)                 | Formularios: cuándo se muestra cada error; el botón principal nunca se deshabilita  | Aceptada                          |
| [027](#adr-027--envío-de-la-transferencia-máquina-de-estados-con-usereducer-y-pruebas-sin-msw)                      | Envío de la transferencia: máquina de estados con `useReducer`, y pruebas sin MSW   | Aceptada                          |
| [028](#adr-028--páginas-que-next-conserva-en-activity-qué-se-reinicia-y-qué-se-vuelve-a-pedir)                      | Páginas que Next conserva en `<Activity>`: qué se reinicia y qué se vuelve a pedir  | Aceptada                          |
| [029](#adr-029--csp-estricta-con-nonce-cada-página-se-renderiza-por-petición)                                       | CSP estricta con nonce: cada página se renderiza por petición                       | Aceptada                          |
| [030](#adr-030--e2e-con-playwright-un-servidor-por-proyecto-pruebas-en-serie-webkit-en-ci)                          | E2E con Playwright: un servidor por proyecto, pruebas en serie, WebKit en CI        | Aceptada                          |
| [031](#adr-031--el-foco-va-al-título-de-la-página-después-de-cada-navegación)                                       | El foco va al título de la página después de cada navegación                        | Aceptada                          |
| [032](#adr-032--dos-microinteracciones-solo-con-css-y-un-fundido-con-movimiento-reducido)                           | Dos microinteracciones, solo con CSS, y un fundido con movimiento reducido          | Aceptada                          |
| [033](#adr-033--revisión-del-bundle-y-de-las-dependencias)                                                          | Revisión del bundle y de las dependencias                                           | Aceptada                          |
| [034](#adr-034--login-con-contraseña-y-correos-acordes-al-nombre-en-las-cuentas-demo)                               | Login con contraseña y correos acordes al nombre en las cuentas demo                | Aceptada                          |
| [035](#adr-035--selector-de-escenario-en-la-revisión-visible-también-en-producción)                                 | Selector de escenario en la revisión, visible también en producción                 | Aceptada                          |
| [036](#adr-036--errores-conocidos-visibles-en-la-app)                                                               | Errores conocidos visibles en la app                                                | Aceptada                          |
| [037](#adr-037--correcciones-de-la-auditoría-de-seguridad)                                                          | Correcciones de la auditoría de seguridad                                           | Aceptada                          |
| [038](#adr-038--bun-como-gestor-de-paquetes-y-ejecutor-de-scripts)                                                  | bun como gestor de paquetes y ejecutor de scripts                                   | Aceptada                          |
| [039](#adr-039--documentación-legible-como-texto-plano)                                                             | Documentación legible como texto plano                                              | Aceptada                          |
| [—](#casos-límite-considerados)                                                                                     | Casos límite considerados, y dónde está la prueba de cada uno                       | —                                 |
| [—](#qué-haría-diferente-con-más-tiempo)                                                                            | Qué haría diferente con más tiempo                                                  | —                                 |

---

## ADR-001 — Idioma: interfaz y documentación en español, código en inglés

**Fecha:** 2026-12-15

### Contexto

El challenge es para **Spin by OXXO**, una fintech mexicana cuyos usuarios son
principalmente hispanohablantes en México. El enunciado del reto está en español
y el equipo evaluador trabaja en español. En una app financiera, entender sin
ambigüedad lo que pasa con el dinero (montos, errores, confirmaciones) es parte
del producto, no un detalle cosmético.

### Decisión

- **Interfaz de usuario en español de México (`es-MX`)**: textos, mensajes de
  validación, errores, estados vacíos y comprobantes. `<html lang="es-MX">` para
  lectores de pantalla y correctores del navegador.
- **Formatos locales**: moneda en **MXN**
  (`Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })`), fechas
  con `Intl.DateTimeFormat('es-MX')` en zona horaria `America/Mexico_City`,
  teléfonos mexicanos de 10 dígitos (acepta `+52`).
- **Documentación en español** (README, DECISIONS, AI_USAGE, bitácora), porque
  está dirigida al equipo evaluador.
- **Código en inglés** (nombres de variables, tipos, funciones, archivos,
  commits), por convención de la industria, consistencia con el ecosistema
  (React, Next.js, librerías) y para facilitar la colaboración en equipos
  distribuidos.
- **Textos de UI centralizados** por feature (no dispersos en JSX), de modo que
  agregar otro idioma más adelante sea cambiar el origen de los textos, no
  reescribir componentes.

### Alternativas consideradas

- **Todo en inglés**: más "estándar" para portafolio, pero desconectado del
  usuario real de Spin y del contexto del reto.
- **Internacionalización completa (i18n con `next-intl`) desde el inicio**:
  sobre-ingeniería para un solo idioma en un plazo de 3 días. Se deja preparado
  (textos centralizados) y se documenta como mejora futura.
- **Código en español**: rompe la convención del ecosistema y mezcla idiomas con
  las APIs de las librerías.

### Consecuencias

- La experiencia se siente nativa para el usuario objetivo (montos `$1,234.50`,
  fechas "15 dic 2026", mensajes claros).
- Los tests de componentes y E2E buscan textos en español
  (`getByRole('button', { name: 'Enviar dinero' })`), lo que además valida que
  la UI esté traducida.
- Agregar inglés u otro idioma requiere introducir una capa de i18n, pero sin
  tocar la lógica, gracias a la centralización de textos.

---

## ADR-002 — Flujo de Git: ramas cortas por fase con Pull Request a `main`

**Fecha:** 2026-12-15

### Contexto

El proyecto lo desarrolla una sola persona en 3 días, pero el reto pide código
"con la calidad que usarías en un entorno profesional de producción", en un
sistema con millones de usuarios. El historial de Git es parte de la entrega:
los evaluadores lo leen para entender cómo se construyó el proyecto. Además, ya
se decidió avanzar en pasos pequeños, con un commit verificado y documentado por
paso.

### Decisión

**Trunk-based development con ramas de vida corta:**

- **`main` es el tronco y siempre está estable**: compila, pasa lint, typecheck
  y tests. No se hacen commits directos a `main`.
- **Una rama por fase o unidad de trabajo**, que vive horas, no días. Nombre:
  `<tipo>/<descripción>` alineado con Conventional Commits (`chore/tooling`,
  `feat/domain-rules`, `feat/login`, `docs/architecture-decisions`).
- Dentro de la rama: **commits pequeños**, cada uno verificado y con su
  documentación (ver `docs/PLAN.md`).
- **Integración por Pull Request** con descripción (qué, por qué, cómo probar,
  checklist). En cuanto exista CI (Fase 1), el PR solo se integra si CI está en
  verde.
- **Estrategia de merge: merge commit (`--no-ff`)**. Se conservan los commits
  pequeños, que cuentan el razonamiento paso a paso, y el merge commit agrupa
  cada fase como una unidad que se puede revisar o revertir.
- Al terminar la Fase 1 (cuando exista CI): **protección de `main`** en GitHub
  (PR obligatorio y checks en verde).

**Excepción documentada:** los primeros commits (plantilla inicial, plan,
ADR-001 y `.gitattributes`) fueron directo a `main` porque eran el bootstrap del
repositorio, antes de que existiera este flujo. A partir de este ADR, todo entra
por PR.

### Alternativas consideradas

- **Commits directos a `main` (sin ramas)**: es lo más rápido para una sola
  persona, pero no deja PRs que muestren cómo se revisa e integra el trabajo, no
  permite que CI bloquee una integración rota y no refleja cómo trabaja un
  equipo en producción.
- **GitFlow (`develop`, `release/*`, `hotfix/*`)**: diseñado para software con
  versiones programadas. Una web app con despliegue continuo no necesita ramas
  de release; aquí solo agregaría ceremonia y merges sin aportar seguridad.
- **Squash merge**: deja `main` lineal, pero aplasta cada fase en un solo commit
  y se pierden los pasos pequeños documentados, que son justo lo que se quiere
  mostrar.
- **Rebase merge**: conserva los commits, pero pierde la agrupación por fase y
  hace más difícil revertir una fase completa.

### Consecuencias

- El historial muestra dos niveles: en `main`, un merge por fase (lectura
  rápida); dentro de cada fase, los pasos pequeños con su porqué (lectura
  detallada).
- Cada PR funciona como documentación de la fase y como punto de revisión.
- Integrar seguido evita ramas largas y conflictos grandes.
- Costo: unos minutos por fase para abrir y fusionar el PR. Es aceptable a
  cambio de la trazabilidad.

---

## ADR-003 — Arquitectura en capas con puertos y adaptadores (hexagonal ligera)

**Fecha:** 2026-12-15

### Contexto

El reto evalúa que las reglas de negocio estén "en el lugar correcto, no solo en
la UI" y que el diseño sea mantenible en un sistema de alto volumen. Los datos
hoy son mock, pero en producción vendrían de servicios reales. Si las reglas
viven dentro de componentes o de Route Handlers, quedan duplicadas, acopladas al
framework y difíciles de probar.

### Decisión

Tres capas con dependencias que solo apuntan hacia adentro:

```
┌───────────────────────────────────────────────────────────────┐
│ Adaptadores de entrada                                        │
│   app/ (páginas RSC, Server Actions)  ·  app/api/ (Route      │
│   Handlers)  ·  features/*/components (UI)                    │
├───────────────────────────────────────────────────────────────┤
│ Aplicación  ·  server/services/                               │
│   Orquesta casos de uso: login, consultar saldo, transferir.  │
│   Depende de puertos (interfaces), no de implementaciones.    │
├───────────────────────────────────────────────────────────────┤
│ Dominio  ·  domain/   (TypeScript puro)                       │
│   Modelos, Money, reglas de transferencia, errores.           │
│   No importa React, Next.js ni nada de infraestructura.       │
└───────────────────────────────────────────────────────────────┘
        ▲ puertos (interfaces de repositorio, ADR-005)
┌───────────────────────────────────────────────────────────────┐
│ Adaptadores de salida  ·  server/repositories/, server/db/    │
│   Implementación en memoria (mock) de los puertos.            │
└───────────────────────────────────────────────────────────────┘
```

- `domain/` no importa nada externo. Es la única fuente de verdad de las reglas
  y la usan **cliente** (feedback inmediato) y **servidor** (validación
  autoritativa).
- `server/services/` recibe sus dependencias (repositorios, reloj, generador
  aleatorio) como parámetros: inyección de dependencias con funciones, sin
  contenedor.
- Las fronteras se hacen cumplir con reglas de ESLint (`no-restricted-imports`)
  y con el paquete `server-only`.

### Alternativas consideradas

- **Todo en componentes y Route Handlers ("MVC implícito" de Next)**: rápido al
  inicio, pero mezcla reglas con HTTP y UI, duplica validaciones y obliga a
  probar todo con el framework montado.
- **Clean Architecture completa** (clases de casos de uso, contenedor de DI,
  DTOs por capa): ofrece las mismas garantías con mucha más ceremonia. Para el
  tamaño del reto, contradice el criterio de pragmatismo que pide el enunciado.

### Consecuencias

- Las reglas de negocio se prueban con tests unitarios puros, rápidos y sin
  mocks del framework.
- Reemplazar el mock por un backend real solo cambia los adaptadores de salida.
- Agregar una regla nueva (por ejemplo, un límite diario) toca un solo archivo
  de `domain/` y aplica automáticamente en UI y API.
- Costo: algunos archivos más y disciplina para respetar la dirección de
  dependencias.

---

## ADR-004 — Organización por funcionalidad (feature folders)

**Fecha:** 2026-12-15

### Contexto

En un producto con millones de usuarios trabajan varios equipos a la vez, cada
uno dueño de una parte del producto. La estructura de carpetas determina cuánto
se pisan entre sí y qué tan fácil es encontrar el código de una funcionalidad.

### Decisión

El código de UI y de cliente se agrupa por funcionalidad, no por tipo de
archivo:

```
src/
  app/         rutas: solo composición, sin lógica de negocio
  features/
    auth/      components/ · actions/ · schemas.ts · messages.ts
    wallet/    components/ · messages.ts
    transfer/  components/ · hooks/ · store/ · api.ts · messages.ts
  domain/      núcleo compartido (ADR-003)
  server/      servicios, repositorios, sesión (solo servidor)
  shared/      ui/ (design system) · lib/ (utilidades transversales)
```

- Una funcionalidad no importa los internos de otra; lo compartido sube a
  `shared/` o `domain/`.
- Los textos de la UI viven en el `messages.ts` de cada funcionalidad (ADR-001).
- `app/` se mantiene delgado: las páginas componen piezas de `features/`.

### Alternativas consideradas

- **Por tipo** (`components/`, `hooks/`, `utils/`, `services/`): es la
  estructura por defecto en muchos tutoriales, pero al crecer, una sola
  funcionalidad queda repartida en muchas carpetas y no hay dueño claro.
- **Todo dentro de `app/`** (colocación en las rutas): es cómodo para páginas
  aisladas, pero el flujo de transferencia abarca varias rutas y mezcla routing
  con lógica.
- **Monorepo con paquetes por funcionalidad**: es lo que se haría a mayor
  escala; aquí es sobre-ingeniería.

### Consecuencias

- Borrar o mover una funcionalidad es mover una carpeta.
- Las revisiones de código quedan acotadas: un PR de transferencias toca
  `features/transfer/` y, si cambia una regla, `domain/`.
- Hay que decidir conscientemente cuándo algo pasa a `shared/` (regla: cuando lo
  usan dos o más funcionalidades).

> **Actualización (2026-12-16):** las reglas concretas (estrategia de Next, un
> componente por archivo, tipos en `*.types.ts`, sin barrels) están en
> [ADR-021](#adr-021--estructura-del-proyecto-según-nextjs-capas-un-componente-por-archivo-y-tipos-separados).

---

## ADR-005 — Repository pattern con interfaces

**Fecha:** 2026-12-15

### Contexto

El reto pide datos mockeados, pero el diseño debe ser extensible hacia servicios
reales. Si los servicios leen directamente un objeto en memoria, todo el código
queda atado al mock.

### Decisión

- Cada agregado tiene un **puerto** (interfaz TypeScript) en
  `server/repositories/`: `UserRepository`, `WalletRepository`,
  `ContactRepository`, `TransferRepository`.
- La implementación actual es **en memoria** (`InMemory*Repository`) sobre una
  base mock que vive en `globalThis` (sobrevive al hot reload en desarrollo) y
  se inicializa con datos semilla.
- Los servicios reciben los repositorios como dependencia; un único módulo de
  composición (`server/container.ts`) los conecta.
- Los métodos expresan intención de negocio
  (`debit(userId, amount, idempotencyKey)`), no operaciones genéricas
  (`update(obj)`).

### Alternativas consideradas

- **Acceso directo al mock** desde servicios o Route Handlers: menos archivos,
  pero cambiar de fuente de datos implica tocar todo.
- **ORM o repositorio genérico** (`Repository<T>` con CRUD): abstrae lo que no
  se necesita y oculta reglas como la atomicidad del débito.

### Consecuencias

- Los tests de servicios usan repositorios en memoria con datos controlados, sin
  mocks frágiles.
- Para producción se escribe `HttpWalletRepository` o `PostgresWalletRepository`
  sin tocar servicios ni dominio.
- **Limitación documentada:** la base en memoria se reinicia al reiniciar el
  servidor y no se comparte entre instancias serverless.

---

## ADR-006 — Data Access Layer (DAL) y `server-only`

**Fecha:** 2026-12-15

### Contexto

La documentación de Next.js 16 indica que `proxy.ts` (antes `middleware`) solo
debe hacer **chequeos optimistas** y que la autorización real debe ocurrir cerca
de los datos. Además, con `cacheComponents` la lectura de la sesión es un dato
de request que debe vivir detrás de `<Suspense>`.

### Decisión

- `server/dal.ts` centraliza `verifySession()` y `getCurrentUser()`. Todo Server
  Component, Server Action y Route Handler que acceda a datos del usuario pasa
  por el DAL.
- `getCurrentUser()` usa `'use cache: private'` (patrón recomendado por Next con
  Cache Components) y devuelve un objeto **mínimo** (`id`, `name`), nunca la
  sesión cruda.
- Todos los módulos de `server/` importan `server-only`: si un Client Component
  los importa por error, el build falla.
- `proxy.ts` solo redirige a `/login` si no hay cookie (UX rápida); no decide
  permisos.
- Cada Server Action y Route Handler vuelve a verificar la sesión, sin confiar
  en que el cliente "ya pasó por el login".

### Alternativas consideradas

- **Autorizar solo en `proxy.ts`**: la propia documentación lo desaconseja; un
  Route Handler llamado directamente se lo saltaría.
- **Verificar la sesión en cada componente a mano**: duplica lógica y es fácil
  olvidarlo.

### Consecuencias

- Hay un solo punto para auditar quién accede a qué.
- Imposible filtrar código o datos del servidor al bundle del cliente por
  accidente.
- La UI autenticada se transmite en streaming detrás de `<Suspense>`, mientras
  el resto de la página se sirve del shell estático.

---

## ADR-007 — Backend for Frontend con Route Handlers

**Fecha:** 2026-12-15

### Contexto

El reto pide explícitamente "uso de API Router con datos mockeados". Al mismo
tiempo, Next.js permite que los Server Components lean datos directamente sin
pasar por HTTP. Hay que decidir qué camino usa cada caso sin duplicar lógica.

### Decisión

- **Route Handlers en `app/api/*` como BFF**: son el contrato HTTP para todo lo
  que el **cliente** necesita (`/api/me`, `/api/transactions`, `/api/contacts`,
  `/api/transfers`).
- Los Route Handlers son **adaptadores delgados**: parsean la entrada (ADR-008),
  verifican la sesión (ADR-006), llaman al servicio y traducen el resultado a
  HTTP (ADR-013). No contienen reglas de negocio.
- Los **Server Components no hacen `fetch` a sus propias API routes**
  (anti-patrón documentado por Next: un salto HTTP innecesario). Llaman al mismo
  servicio a través del DAL. API y RSC comparten servicios, así que no hay
  lógica duplicada.
- Contratos de request/response definidos con Zod en `features/*/contracts.ts` y
  compartidos por el servidor y el cliente tipado.

### Alternativas consideradas

- **Todo vía Server Actions**: no se pueden controlar timeouts ni errores de red
  desde el cliente (necesario para la confirmación) y no cumpliría el requisito
  de API Routes.
- **Que los Server Components consuman las API routes**: duplica la
  serialización y la latencia sin beneficio.
- **API externa separada** (Express, NestJS): fuera de alcance; el BFF dentro de
  Next es suficiente y desplegable junto con la app.

### Consecuencias

- El cliente tiene un contrato estable y versionable, independiente de cómo se
  obtengan los datos detrás.
- Un solo lugar para manejo de errores, idempotencia y `requestId`.
- Los Route Handlers se prueban como funciones (`new Request()` → `Response`)
  sin levantar un servidor.

---

## ADR-008 — Validación en las fronteras con Zod

**Fecha:** 2026-12-15

### Contexto

TypeScript solo protege en tiempo de compilación. Todo lo que entra desde afuera
(formularios, cuerpos de request, query params, cookies, variables de entorno)
llega como `unknown` y puede ser cualquier cosa. El reto valora "evitar `any`" y
"contratos bien definidos".

### Decisión

- Principio **"parse, don't validate"**: en cada frontera, el dato `unknown` se
  convierte con un schema de **Zod** en un tipo confiable, o se rechaza con un
  error estructurado. Adentro de la frontera no se vuelve a validar el formato.
- **Los tipos se infieren de los schemas** (`z.infer<typeof schema>`): una sola
  fuente de verdad, sin tipos escritos a mano que se desincronicen.
- Fronteras cubiertas: formularios (cliente y Server Action), Route Handlers
  (body, query, headers), respuestas de la API en el cliente, y `env.ts` (la app
  no arranca con configuración inválida).
- Zod valida **forma y formato** (email válido, monto numérico). Las **reglas de
  negocio** (saldo suficiente, sin auto-transferencia) viven en `domain/`
  (ADR-003), porque dependen del estado y no de la forma del dato.

### Alternativas consideradas

- **Validación manual con `if`**: verbosa, inconsistente y sin tipos inferidos.
- **Valibot**: más liviano en el bundle, pero Zod es el estándar de facto, con
  mejor ecosistema y documentación; la diferencia de tamaño no es relevante
  aquí.
- **Confiar en los tipos de TypeScript del cliente**: el servidor nunca debe
  confiar en lo que envía el cliente.

### Consecuencias

- Cero `any`: lo externo es `unknown` hasta que un schema lo convierte.
- El mismo schema da validación en el cliente (UX) y en el servidor (seguridad).
- Los errores de validación tienen una forma uniforme que la UI muestra campo
  por campo.

---

## ADR-009 — Value Objects y tipos de marca (dinero en centavos)

**Fecha:** 2026-12-15

### Contexto

En una wallet, un error de redondeo es un error de dinero. En JavaScript,
`0.1 + 0.2 !== 0.3` y `parseFloat("19.99") * 100 === 1998.9999999999998`.
Además, con `string` y `number` sueltos, el compilador no impide pasar un
`contactId` donde se espera un `userId`, o un monto en pesos donde se espera uno
en centavos.

### Decisión

- **El dinero siempre es un entero en centavos**, con el tipo de marca `Cents`
  (`number & { readonly __brand: 'Cents' }`). Solo se crea con funciones del
  módulo `money` que validan que sea entero, finito y seguro
  (`Number.isSafeInteger`).
- **Parseo desde texto sin flotantes**: `"1,234.50"` se separa en parte entera y
  decimal como strings y se convierte a `123450`. Se rechazan más de dos
  decimales.
- **Formato solo en la presentación**:
  `Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })`.
- **Identificadores con marca**: `UserId`, `ContactId`, `TransferId`,
  `IdempotencyKey`. El compilador rechaza mezclarlos.
- Las operaciones (`add`, `subtract`, `isGreaterThan`) viven en el módulo y
  devuelven `Cents`.

### Alternativas consideradas

- **`number` en pesos con decimales**: es la fuente clásica de bugs de redondeo
  en fintech.
- **Librerías de decimales** (`dinero.js`, `big.js`): correctas, pero para
  operaciones de suma y resta en una sola moneda, los enteros en centavos son
  suficientes, sin dependencia extra.
- **`bigint`**: no se serializa en JSON de forma nativa; complica la API sin
  necesidad a esta escala de montos.

### Consecuencias

- Imposible por construcción mezclar unidades o identificadores.
- Las APIs intercambian centavos enteros (`amountCents`), sin ambigüedad.
- Si en el futuro se agregan varias monedas, `Money` pasa a ser
  `{ cents, currency }` sin tocar los consumidores de las operaciones.

---

### Precisiones de la implementación (2026-12-15, #14)

- **Formato aceptado (es-MX):** `$` opcional, separador de miles con coma en
  grupos de tres y punto decimal con máximo dos decimales (`1,000.50`, `$250`,
  `10.5`). Se **rechaza** en vez de adivinar: el formato europeo `1.000,50`,
  signos, exponentes y `10.`. Un monto mal escrito nunca se interpreta como
  otro.
- **Sin flotantes ni siquiera al parsear:** los dígitos se convierten con
  `BigInt`; el máximo es `Number.MAX_SAFE_INTEGER` centavos. Al formatear,
  `Intl` recibe un decimal exacto en texto, no `cents / 100`: con la división,
  el máximo se mostraba con un centavo de menos.
- **`0` es un número válido para `Cents`:** que el monto de una transferencia
  sea mayor que cero es una regla de negocio y vive en las reglas de
  transferencia (#16), no en el tipo.

## ADR-010 — Errores esperados como valores (`Result<T, E>`)

**Fecha:** 2026-12-15

### Contexto

El reto insiste en manejar los escenarios de fallo: "no solo el happy path". Con
`throw`, los errores no aparecen en la firma de las funciones; TypeScript no
obliga a manejarlos y es fácil olvidar un caso.

### Decisión

- **Los errores esperados** (regla de negocio incumplida, fondos insuficientes,
  timeout, error de red) se devuelven como valores:
  `Result<T, E> = { ok: true; value: T } | { ok: false; error: E }`, donde `E`
  es una **unión discriminada de códigos**
  (`'INSUFFICIENT_FUNDS' | 'TIMEOUT' | …`).
- **Los errores inesperados** (bugs, invariantes rotas) sí se lanzan como
  excepciones y los atrapan los error boundaries de Next (`error.tsx`,
  `catchError`) y el logging del servidor.
- El cliente HTTP (`api-client`) **nunca lanza**: convierte excepciones de
  `fetch` (`TypeError`, `AbortError`) en `Result` con el código correspondiente.
- Se implementa con un tipo propio de pocas líneas, sin dependencia.

### Alternativas consideradas

- **Excepciones para todo**: los errores quedan invisibles en los tipos.
- **Librerías funcionales** (`neverthrow`, `Effect`): potentes, pero agregan una
  curva de aprendizaje y un estilo que el equipo tendría que adoptar; un tipo
  propio cubre la necesidad.

### Consecuencias

- Al hacer `switch (result.error.code)`, TypeScript exige cubrir cada caso (con
  `switch-exhaustiveness-check`): agregar un escenario nuevo marca los lugares
  que faltan.
- Separación clara: lo esperado se muestra al usuario; lo inesperado se reporta
  y muestra un fallback genérico.

---

## ADR-011 — Máquina de estados con uniones discriminadas

**Fecha:** 2026-12-15

### Contexto

La confirmación de una transferencia tiene varios estados (enviando, tardando,
éxito, cuatro tipos de error) y transiciones que dependen del estado actual
(solo se reintenta desde un error que lo permite; no se envía dos veces).
Modelarlo con booleanos (`isLoading`, `isError`, `isTimeout`) permite
combinaciones imposibles como `isLoading && isError`.

### Decisión

- El estado del envío es una **unión discriminada**:
  `idle | submitting | slow | success { transfer } | failed { reason, retryable }`.
- Las transiciones viven en un **reducer puro** (`useReducer`) dentro del hook
  `useTransferSubmission`. El reducer ignora eventos inválidos para el estado
  actual (por ejemplo, `SUBMIT` mientras `submitting`), lo que evita el doble
  envío desde la lógica y no solo desactivando el botón.
- La UI renderiza con un `switch` exhaustivo sobre `state.status`; si se agrega
  un estado, TypeScript marca la UI incompleta.
- El mismo enfoque se aplica a los estados de carga de datos en el cliente
  (`loading | empty | error | ready`).

### Alternativas consideradas

- **Booleanos sueltos**: estados imposibles representables y difíciles de
  probar.
- **XState**: muy expresivo, pero para una máquina de 6 estados agrega una
  dependencia y una sintaxis que no se justifican.

### Consecuencias

- Los estados imposibles no compilan.
- El reducer se prueba como función pura: estado + evento → nuevo estado.
- Cada escenario del reto (éxito, red, fondos, timeout, desconocido) tiene un
  estado y una pantalla explícitos.

---

## ADR-012 — Idempotency key en las transferencias

**Fecha:** 2026-12-15

### Contexto

El reto pide reintentar tras un error de red y manejar timeouts. En pagos, esos
son los momentos más peligrosos: si la primera solicitud sí llegó al servidor
pero la respuesta se perdió, un reintento ingenuo **cobra dos veces**. Con
millones de usuarios, eso pasa todos los días.

### Decisión

- El cliente genera una **idempotency key** (`crypto.randomUUID()`) al entrar al
  resumen de la transferencia y la guarda en el borrador.
- `POST /api/transfers` exige el header `Idempotency-Key`. El servidor guarda el
  resultado por clave y usuario: si la misma clave llega de nuevo, **devuelve el
  resultado original** sin volver a debitar.
- **Todos los reintentos reutilizan la misma clave.** Una clave nueva solo se
  genera si el usuario cambia el monto o el destinatario.
- Ante un **timeout**, la UI no ofrece reintentar de inmediato: primero consulta
  `GET /api/transfers/{idempotencyKey}` para saber si la operación se completó,
  y solo si no existe permite reintentar.
- El débito y el registro del resultado ocurren de forma atómica en el
  repositorio (ADR-005).

### Alternativas consideradas

- **Reintentar sin clave**: riesgo directo de doble cargo.
- **Deshabilitar el botón como única protección**: no cubre recargas, pestañas
  duplicadas ni reintentos de red.
- **Deduplicar por contenido** (mismo monto y destinatario en N segundos):
  bloquearía transferencias legítimas repetidas y es una heurística, no una
  garantía.

### Consecuencias

- Los reintentos son seguros por diseño, como en Stripe o Adyen.
- El timeout se trata como estado **desconocido** que se verifica, no como
  fallo.
- Las claves se guardan con vencimiento (en producción, un TTL en Redis o en la
  base de datos).

---

## ADR-013 — Errores de API con Problem Details (RFC 9457)

**Fecha:** 2026-12-15

### Contexto

El cliente necesita distinguir entre fondos insuficientes, error de validación,
sesión expirada y error interno, y saber si un error permite reintentar. Sin un
formato común, cada endpoint inventa el suyo y el cliente se llena de casos
especiales.

### Decisión

- Todas las respuestas de error usan `Content-Type: application/problem+json`
  con el formato de **RFC 9457**, extendido con campos propios:
  `{ type, title, status, detail, code, retryable, requestId, errors? }`.
- `code` es una unión cerrada de TypeScript compartida con el cliente
  (`'VALIDATION_ERROR' | 'UNAUTHORIZED' | 'INSUFFICIENT_FUNDS' | 'NETWORK_ERROR' | 'UNKNOWN' …`).
- Mapeo HTTP: 400 validación, 401 sin sesión, 404 no encontrado, 409 conflicto
  de idempotencia, 422 regla de negocio, 503 servicio no disponible, 500
  inesperado.
- Cada respuesta lleva `x-request-id`; la UI muestra ese código en el error
  genérico para que soporte pueda rastrearlo.
- Un único helper (`server/http/problem.ts`) construye estas respuestas; ningún
  Route Handler arma errores a mano.

### Alternativas consideradas

- **Formato propio `{ error: string }`**: no distingue tipos ni indica si se
  puede reintentar.
- **Siempre 200 con `success: false`**: rompe la semántica HTTP, el caching y el
  monitoreo.

### Consecuencias

- El cliente mapea errores con un solo `switch` sobre `code`.
- Formato reconocible para cualquier equipo de backend o herramienta de
  observabilidad.
- El `requestId` conecta lo que ve el usuario con los logs del servidor.

---

### Precisiones de la implementación (#23)

- **`type`**: un URN propio (`urn:mini-wallet:problem:<código>`). El RFC lo
  permite y no obliga a publicar páginas de documentación por cada error.
- **Mapeo de códigos de contactos:** `RECIPIENT_NOT_FOUND` y `SELF_CONTACT` usan
  422 (la petición es válida, la regla no se cumple); `CONTACT_EXISTS` usa 409
  (conflicto con el estado actual).
- **Origen de las mutaciones:** se responde `FORBIDDEN_ORIGIN` (403) cuando
  `Origin` falta o no es el del propio sitio. Es una defensa extra sobre
  `SameSite=Lax`.
- **400 por validación:** incluye `errors[]` con `path`, `code` del dominio (por
  ejemplo `INVALID_EMAIL`) y el mensaje en español, para que el formulario
  marque el campo.
- **Errores inesperados:** se registran en el servidor con su `requestId` y se
  responden como un 500 genérico, sin detalles internos.
- **Cabeceras:** toda respuesta lleva `Cache-Control: private, no-store`, porque
  son datos de una sola persona.
- **Lo que la API no expone:** los ids internos de cuenta. El id de un contacto
  es opaco, y un test lo verifica.

## ADR-014 — Strategy para los escenarios simulados

> **Actualización (ADR-035):** el header `x-mock-scenario` ya no depende de
> `MOCK_SCENARIOS_OVERRIDE`, que se eliminó. El servidor lo acepta siempre, solo
> con valores de la lista cerrada, y la pantalla de revisión ofrece un selector.

**Fecha:** 2026-12-15

### Contexto

El reto pide que la confirmación responda **de forma aleatoria** con cinco
escenarios. Pero los tests, sobre todo los E2E, necesitan resultados
**deterministas**: un test que a veces pasa y a veces no es peor que no tener
test.

### Decisión

- `server/mock/scenarios.ts` define cada escenario como una **estrategia** con
  la misma interfaz (`success`, `networkError`, `insufficientFunds`, `timeout`,
  `unknownError`), cada una con su comportamiento (respuesta, código, demora).
- Un **selector** elige la estrategia con pesos configurables (por defecto: 60 %
  éxito, 10 % cada error) usando un **generador aleatorio inyectado** (no
  `Math.random()` directo), así los tests pueden fijar la semilla.
- **Override explícito**: el header `x-mock-scenario` fuerza un escenario, solo
  si la variable `MOCK_SCENARIOS_OVERRIDE=true` está activa (desarrollo y tests,
  nunca por defecto).
- La regla de **fondos insuficientes también es real**: aunque el escenario
  elegido sea éxito, el servidor rechaza si el saldo no alcanza (ADR-003). El
  escenario simulado solo cubre el caso en que el saldo cambió entre el resumen
  y la confirmación.

### Alternativas consideradas

- **`Math.random()` dentro del Route Handler**: tests E2E inestables y
  escenarios imposibles de demostrar a pedido.
- **Escenarios elegidos desde la UI** (un selector visible): contamina el
  producto con controles de depuración.
- **Mockear la red en el navegador (MSW) también para la demo**: oculta el
  comportamiento real de la API; se reserva MSW para los tests unitarios.

### Consecuencias

- La demo es aleatoria, como pide el reto; los tests son 100 % reproducibles.
- Agregar un escenario nuevo es agregar una estrategia y su caso en la UI
  (TypeScript señala dónde, ADR-011).
- El README documenta cómo forzar cada escenario para revisarlo manualmente.

---

### Precisiones de la implementación (#22)

| Escenario            | ¿Se mueve el dinero?                                                     | Por qué                                                                                                                                                                                                                                                      |
| -------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `success`            | Sí                                                                       | —                                                                                                                                                                                                                                                            |
| `timeout`            | **Sí**, pero responde **504 `TIMEOUT`** con una demora de 4× la latencia | El cliente no sabe si se cobró y debe **consultar `GET /api/transfers/[key]` antes de reintentar**. Se simula con un 504 en lugar de dejar la conexión colgada, porque una función serverless de Vercel tiene tiempo máximo y la demo no debe depender de él |
| `network_error`      | No                                                                       | Falló antes de llegar al servidor; reintentar con la misma clave es seguro                                                                                                                                                                                   |
| `unknown`            | No                                                                       | —                                                                                                                                                                                                                                                            |
| `insufficient_funds` | No                                                                       | Simula que el saldo cambió entre la validación y el cargo. Además existe el caso real: `settle` vuelve a revisar el saldo de forma atómica, y lo prueba un test de concurrencia                                                                              |

- **Antes de sortear el escenario**, se validan las reglas de dominio y se busca
  la clave de idempotencia. Si la clave ya tiene un resultado, se responde con
  él sin volver a sortear: reintentar nunca cobra dos veces.
- **El sorteo es una dependencia inyectada** (`ScenarioPicker`). Los tests
  eligen el escenario; la app conecta el sorteo aleatorio en #24.

### Precisiones de la implementación (#24)

| Respuesta                       | HTTP                                                                                | ¿Se puede reintentar tal cual?          |
| ------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------- |
| Éxito                           | 201; 200 si repite una clave ya resuelta, con el header `Idempotent-Replayed: true` | —                                       |
| `NETWORK_ERROR`                 | 503                                                                                 | Sí, con la misma clave                  |
| `INSUFFICIENT_FUNDS`            | 422                                                                                 | No: hay que cambiar el monto            |
| `TIMEOUT`                       | 504                                                                                 | No: primero hay que verificar el estado |
| `UNKNOWN`                       | 500                                                                                 | No: contactar a soporte                 |
| Reglas de dominio               | 422 `BUSINESS_RULE`, con `errors[]`                                                 | No                                      |
| Misma clave, otra transferencia | 409 `IDEMPOTENCY_KEY_REUSED`                                                        | No                                      |

- **Monto:** el cuerpo lo envía en centavos (entero). El texto que escribe la
  persona se interpreta en el cliente con `parseAmount`, y el servidor vuelve a
  validar las reglas.
- **Escenario forzado:** si el header `x-mock-scenario` trae un valor que no
  existe, se responde 400 con un mensaje fijo, que no repite el valor, para que
  una prueba mal escrita no pase por éxito (ADR-035).

## ADR-015 — Server Components obtienen datos; Client Components presentan e interactúan

> **Actualización (ADR-029):** para la CSP con nonce (G1), cada página se
> renderiza por petición. Ya no hay shell estático prerenderizado; los
> `Suspense` y el streaming por sección siguen igual.

**Fecha:** 2026-12-15

### Contexto

El reto valora la "experiencia con renderizados: SSR, CSR, Server Actions" y la
"separación UI/lógica". En el App Router, cada componente es de servidor por
defecto; marcar todo como `'use client'` y traer datos con `useEffect`
desperdicia el modelo, envía más JavaScript y duplica en el cliente un estado
que ya existe en el servidor.

### Decisión

- **Server Components** (contenedores) obtienen datos a través del DAL (ADR-006)
  y los pasan como props. No tienen estado ni handlers.
- **Client Components** (`'use client'`) solo donde hace falta interacción:
  formularios, selección de contacto, el envío de la transferencia. Reciben
  datos ya resueltos y emiten eventos.
- La frontera `'use client'` se empuja **lo más abajo posible en el árbol**
  (hojas interactivas), no a nivel de página.
- **Streaming con `<Suspense>`**: cada bloque de datos (saldo, movimientos)
  tiene su propio boundary y skeleton, así que uno lento no bloquea al otro. Con
  `cacheComponents`, todo lo que lee la sesión vive detrás de un boundary y el
  resto de la página se sirve desde el shell estático.
- **Estrategia por pantalla:** Login con Server Action (funciona sin JS); Home
  con SSR en streaming; confirmación con CSR hacia el BFF (control de timeout,
  ADR-007); comprobante con SSR por id (se puede recargar y compartir).
- **El estado del servidor no se copia a un store del cliente**: tras una
  mutación se usa `router.refresh()` para volver a renderizar con datos frescos.
  El store del cliente (Zustand) solo guarda el borrador de la transferencia.

### Alternativas consideradas

- **SPA (todo `'use client'` + `fetch` en `useEffect`)**: cascadas de requests,
  más JS, spinners en cascada y estados de carga manuales.
- **TanStack Query para todo el estado del servidor**: excelente en SPAs, pero
  aquí los RSC ya resuelven la lectura; agregaría una segunda caché que
  sincronizar.
- **Todo en el servidor (Server Actions para la confirmación)**: no permite
  medir ni abortar la espera desde el cliente.

### Consecuencias

- Menos JavaScript en el cliente y datos visibles en el primer render.
- Los componentes de presentación se prueban pasándoles props, sin mockear
  `fetch`.
- La decisión de rendering de cada pantalla queda justificada y es visible en el
  código (`'use client'` solo donde se necesita).

---

## ADR-016 — Design system basado en tokens y variantes

**Fecha:** 2026-12-15

### Contexto

Una app financiera transmite confianza a través de la consistencia visual: el
mismo botón, los mismos colores de éxito y error, los mismos montos alineados en
todas las pantallas. Además, el reto pide componentes reutilizables y diseño
responsivo, y el puesto es de un equipo mobile.

### Decisión

- **Tokens semánticos en CSS** con `@theme` de Tailwind v4: colores por
  **función** (`surface`, `text-muted`, `brand`, `success`, `danger`), no por
  tono (`blue-500`). El modo oscuro solo cambia los valores de las variables.
- Escalas definidas para tipografía, espaciado (base 4 px), radios, sombras y
  movimiento; `tabular-nums` para montos.
- **Primitivas en `shared/ui/`** con variantes tipadas mediante
  `class-variance-authority` (`cva`) y `cn()` (`clsx` + `tailwind-merge`):
  `Button`, `TextField`, `AmountInput`, `Card`, `ListItem`, `Avatar`, `Badge`,
  `Skeleton`, `EmptyState`, `ErrorState`, `Alert`, `Money`, `Stepper`.
- **Accesibilidad como requisito**: contraste WCAG AA, foco visible, objetivos
  táctiles de 44 px, errores asociados a su campo (`aria-describedby`,
  `aria-invalid`), mensajes dinámicos en `aria-live`, respeto de
  `prefers-reduced-motion`.
- **Mobile-first**: se diseña para 375 px y se adapta hacia arriba; en
  escritorio el contenido se centra con ancho de app.
- Una página `/design-system` (solo en desarrollo) muestra cada primitiva con
  sus variantes y estados.
- Identidad visual **propia** ("Mini Wallet"): no se usan logo ni marca de Spin.

### Alternativas consideradas

- **Librería de componentes completa** (MUI, Chakra): rápida, pero pesada, con
  estética genérica y difícil de adaptar a una marca propia.
- **shadcn/ui**: buena base, pero copiar decenas de componentes que no se usan
  agrega ruido; se adopta su enfoque (`cva` + tokens) sin traer todo el
  catálogo.
- **Storybook**: es el estándar para design systems de equipo, pero su
  configuración no cabe en 3 días; la página `/design-system` cubre la necesidad
  y se documenta como mejora futura.

### Consecuencias

- Un cambio de marca se hace en los tokens, no en cada componente.
- Las variantes son parte del tipo: `<Button variant="danjer">` no compila.
- Las features componen primitivas; casi no escriben clases de estilo propias.

### Precisiones de la implementación (2026-12-15, #17)

- **Color de marca: índigo propio** (`#4338ca` en claro, `#8c8ffa` en oscuro).
  Se eligió un tono que se distinga del verde de éxito, del rojo de error y del
  ámbar de advertencia, para que la marca nunca se confunda con un estado. No
  imita la identidad de Spin ni la de OXXO (ver la decisión de identidad propia
  arriba).
- **Solo existen tokens semánticos:** `--color-*: initial` elimina la paleta por
  tonos de Tailwind, y lo mismo se hace con la escala de texto, los radios y las
  sombras. `text-red-600` o `text-sm` simplemente no generan CSS, así que nadie
  puede saltarse el sistema sin darse cuenta.
- **Escala tipográfica de cuatro roles:** `display` (saldo y títulos grandes),
  `title`, `body` y `caption`. El tamaño, el interlineado y el peso viajan
  juntos en el token.
- **Contraste verificado por un test:** `src/app/theme.test.ts` lee
  `globals.css` y comprueba en los dos modos que cada combinación de texto y
  fondo alcance 4.5:1 (WCAG 1.4.3) y que los bordes de controles y el foco
  alcancen 3:1 (WCAG 1.4.11). Si un cambio de color rompe el contraste, la CI
  falla. El mismo test asegura que el `theme-color` del navegador coincida con
  `--bg`.
- **Duraciones y capas con nombre:** `--transition-duration-fast`/`-normal` y
  `--z-index-header`/`-overlay`/`-toast` generan `duration-fast` y `z-toast`.
  Son namespaces de Tailwind v4 que no aparecen en su `theme.css`: se confirmó
  en el código fuente (`themeKeys`) y en un build. Así no hay números mágicos de
  `z-index` dispersos.
- **Toasts solo para confirmar** (#19): un único `<Toaster />` de sonner en el
  layout, con sus variables de color apuntando a los tokens (el modo oscuro
  funciona sin `!important`) y etiquetas en español. Un toast desaparece solo,
  así que **nunca** se usa para errores que requieren una decisión (fondos
  insuficientes, timeout, error de red): esos se muestran en la página con
  `Alert` o `ErrorState` y su acción de recuperación (`recoveryFor`).

---

## ADR-017 — CI/CD: GitHub Actions + Vercel con previews por PR

**Fecha:** 2026-12-15

### Contexto

ADR-002 establece que `main` siempre está estable y que todo entra por Pull
Request. Sin automatización, esa regla depende de la disciplina de quien
integra. En un producto financiero con millones de usuarios, nada llega a
producción sin pasar por verificaciones automáticas, y cada cambio se puede
revisar funcionando antes de integrarse.

### Decisión

**Integración continua (CI) con GitHub Actions** (`.github/workflows/ci.yml`):

- Se ejecuta en cada PR y en cada push a `main`.
- Pasos: checkout → bun con caché → `bun install --frozen-lockfile` (falla si el
  lockfile no coincide) → `lint` → `typecheck` → tests unitarios con cobertura →
  `build`.
- Desde la Fase 9 se agrega un job de **E2E con Playwright** contra el build de
  producción, con caché de navegadores y los traces subidos como artefacto si
  algo falla.
- `concurrency` cancela ejecuciones anteriores del mismo PR; permisos mínimos
  (`contents: read`).

**Despliegue continuo (CD) con la integración Git de Vercel:**

- **Preview deploy por cada PR**, con su URL en el PR: cada fase se puede
  revisar funcionando antes del merge.
- **Producción en cada merge a `main`**. Como `main` está protegida (PR
  obligatorio + CI en verde), solo llega a producción código que pasó todas las
  verificaciones.
- Variables de entorno separadas por ambiente (Preview / Production).
  `SESSION_SECRET` es distinto en cada uno.

**Calidad continua:** Dependabot (semanal) para dependencias de npm y para las
versiones de las Actions, y plantilla de PR con checklist (qué, por qué, cómo
probar, docs actualizadas).

**Política de actualizaciones (añadida 2026-12-15, #55):** los PRs de Dependabot
pasan por la misma CI y se revisan uno por uno. Minor y patch llegan agrupados y
se integran si la CI está en verde. Las versiones mayores se evalúan contra el
ecosistema: TypeScript `>=7` se ignora mientras `typescript-eslint` y
`eslint-config-next` declaren `typescript <6.1.0` como peer (la CI lo confirmó
en #54), y las mayores de `@types/node` se ignoran porque los tipos deben seguir
al runtime, Node 24 (#53).

### Alternativas consideradas

- **Desplegar desde GitHub Actions con la CLI de Vercel**: da control total del
  pipeline (por ejemplo, desplegar solo si pasan los E2E), pero exige manejar
  tokens como secretos y más YAML. Con `main` protegida, la integración Git ya
  garantiza que solo se despliega código verificado.
- **Docker en un VPS propio**: más control y sin dependencia de un proveedor,
  pero implica operar servidor, TLS y despliegues; no aporta valor al reto.
- **Netlify / Cloudflare**: viables, pero Vercel es el entorno de referencia de
  Next.js y soporta sin adaptadores las funciones de Next 16 que usa el proyecto
  (Cache Components, Partial Prefetching, `proxy.ts`).
- **Sin CD (solo instrucciones locales)**: el evaluador tendría que clonar y
  ejecutar para ver la app; un link en vivo reduce esa fricción.

### Consecuencias

- La regla de ADR-002 ("`main` siempre estable") se vuelve automática.
- Cada PR del repositorio trae una URL donde se ve funcionando lo que agrega esa
  fase.
- El README tendrá el link de producción.
- **Limitación conocida:** en serverless, la base mock en memoria (ADR-005) no
  se comparte entre instancias y se reinicia en cada arranque en frío. Para la
  demo es aceptable y queda documentado; en producción real se usaría un
  almacenamiento persistente.
- Conectar el repositorio a Vercel es un paso manual del dueño de la cuenta (una
  sola vez).

---

## ADR-018 — Gestión del trabajo con GitHub Projects, issues y milestones

**Fecha:** 2026-12-15

### Contexto

El plan (`docs/PLAN.md`) describe qué se va a construir y por qué, pero un
archivo de texto no muestra de un vistazo qué está en curso, qué está en
revisión y qué ya se integró, ni conecta cada tarea con el commit y el PR que la
resolvió. En un equipo real, el trabajo se gestiona en un tablero vinculado al
código. Los evaluadores, además, pueden querer ver cómo se organizó el trabajo
sin leer todo el historial.

### Decisión

- **Un issue por paso del tamaño de un commit** (o de un grupo mínimo de
  commits), con objetivo, tareas, criterios de aceptación y el ADR que aplica.
  Título con prefijo de fase (`[F4] …`).
- **Un milestone por fase**, con fecha límite según el calendario de 3 días. El
  avance de cada milestone muestra el progreso de la fase.
- **Labels** en tres dimensiones: `type:` (feat, chore, docs, test, ci, fix,
  alineado con Conventional Commits), `area:` (domain, ui, server, api, auth,
  wallet, transfer, infra, alineado con ADR-004) y `priority:` (`must` =
  requisito explícito del reto, `should` = valorado).
- **GitHub Project (tablero)** con columnas **Backlog → Ready → In progress → In
  review → Done**, más campos de fase y área, y automatizaciones: un item nuevo
  entra a Backlog, y un issue cerrado o PR integrado pasa a Done.
- **Trazabilidad de punta a punta:** los commits referencian su issue
  (`Refs #n`), el PR de la sección lo cierra (`Closes #n`), y al hacer merge el
  issue se cierra y la tarjeta pasa a Done sola.
- **Reparto de responsabilidades:** `docs/PLAN.md` define el alcance y el
  porqué; el Project muestra el estado; `docs/PROGRESS.md` explica cada estado
  intermedio.

### Alternativas consideradas

- **Solo `docs/PLAN.md` con casillas**: no vincula tareas con PRs y no muestra
  trabajo en curso ni en revisión.
- **Jira o Linear**: herramientas habituales en empresas, pero externas al
  repositorio: los evaluadores necesitarían acceso aparte y la trazabilidad con
  commits requiere integraciones.
- **Un issue por fase**: demasiado grueso; no refleja los pasos pequeños ni
  permite cerrar trabajo de forma incremental.
- **GitHub Projects clásico**: obsoleto; Projects (v2) tiene campos
  personalizados, vistas y automatizaciones.

### Consecuencias

- El tablero del repositorio muestra el estado real del reto en cualquier
  momento.
- Cada requisito del enunciado (`priority: must`) se puede rastrear hasta su PR
  y sus commits.
- Costo: mantener los issues al día, que se reduce porque los PR los cierran
  automáticamente.
- Los primeros issues (Fase 0) se crearon después del trabajo para conservar la
  historia completa y están cerrados con referencia a los commits y al PR #1.

---

## ADR-019 — Tests unitarios con Jest y `next/jest` (en lugar de Vitest)

**Fecha:** 2026-12-15

### Contexto

El plan original usaba **Vitest 5**: rápido, con buena experiencia de desarrollo
y documentado por Next.js. Al configurarlo, Vitest no arrancó en la máquina de
desarrollo: Windows 11 tiene **Smart App Control** activado, y esa política
bloquea el binario nativo sin firma reconocida de `rolldown` (el bundler que usa
Vite), con el error _"An Application Control policy has blocked this file"_. Se
intentó el binario WebAssembly oficial de rolldown como alternativa, pero el
gestor de paquetes no lo instala en esta plataforma. En cambio, el compilador
**SWC de Next.js sí está permitido**: `next build` funciona.

Para trabajar con TDD, los tests tienen que correr en local, no solo en CI.

### Decisión

- **Jest 30 con `next/jest`** como runner de tests unitarios y de componentes.
  Compila con **SWC, el mismo compilador que `next build`**, y además carga
  `next.config.ts` y `.env`, simula estilos, imágenes y `next/font`, e ignora
  `.next/`.
- Entorno `jsdom`, **Testing Library** (`react`, `dom`, `user-event`) y
  **jest-dom** para los matchers del DOM.
- **Imports explícitos** desde `@jest/globals` (`injectGlobals: false`), sin
  variables globales inyectadas: los tests son TypeScript explícito, igual que
  el resto del código.
- `clearMocks` y `restoreMocks` activados para que ningún test herede estado de
  otro.
- Cobertura con el proveedor `v8`. Los umbrales se agregan al escribir el
  dominio (Fase 2: 100 % en `domain/`).
- `test` forma parte de `bun run check`.

### Alternativas consideradas

- **Vitest solo en CI**: se conserva la herramienta preferida, pero no se pueden
  correr tests en local, lo que hace imposible el TDD.
- **Instalar WSL y desarrollar ahí**: funciona, pero cambia todo el entorno de
  trabajo a mitad del reto.
- **Desactivar Smart App Control**: en Windows 11 no se puede volver a activar
  sin reinstalar el sistema, y reduce la protección del equipo. No es aceptable
  por una herramienta de tests.
- **Runner de tests de bun (`bun test`)**: integrado y rápido, pero su
  compatibilidad con jsdom y Testing Library es menos madura, y Next.js no lo
  documenta.

### Consecuencias

- Los tests corren igual en Windows (con Smart App Control) y en Linux (CI).
- `next/jest` es la integración oficial de Next.js: menos configuración propia
  que mantener.
- Jest es algo más lento que Vitest; con el tamaño de este proyecto la
  diferencia no es relevante.
- La API es prácticamente igual (`describe`, `it`, `expect`, mocks), así que
  volver a Vitest en otro entorno sería un cambio mecánico.
- Para el futuro: **MSW** en Jest con jsdom puede necesitar polyfills de
  `fetch`/`Response`; se resuelve al introducirlo en la Fase 8.

---

## ADR-020 — Supuestos de alcance: una wallet para el mercado mexicano

**Fecha:** 2026-12-15

### Contexto

El enunciado del reto pide un flujo (login → inicio → nueva transferencia →
confirmación) y tres reglas (monto mayor que cero, saldo suficiente,
destinatario obligatorio), pero no define el país, la moneda, el formato de los
teléfonos, los límites ni el tipo de transferencia. Para implementar el dominio
hubo que tomar esas decisiones. ADR-001 justifica el idioma y los formatos de
presentación; este ADR registra los **supuestos de negocio**, para que cada uno
sea una decisión explícita y revisable y no una suposición escondida en el
código.

**Supuesto base:** el reto es para **Spin by OXXO**, una fintech que opera en
México, y su enunciado está en español. Por eso se diseña una wallet para
personas usuarias en México. Si el producto fuera multipaís, cada supuesto de la
tabla indica qué cambiaría.

### Decisión

| #   | Supuesto                                                                                                                                                                        | Justificación                                                                                                                                                                                                                                                                                                                                              | Dónde vive                                                                                                                                                                                                     | Qué cambia si no se cumple                                                                                         |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| S1  | **Un solo país: México**                                                                                                                                                        | Contexto de Spin by OXXO; el reto no menciona otros mercados                                                                                                                                                                                                                                                                                               | Todo el dominio                                                                                                                                                                                                | Un `Market` (país, moneda, locale, plan de numeración) inyectado en `parseIdentifier`, `parseAmount` y `formatMXN` |
| S2  | **Una sola moneda: MXN**                                                                                                                                                        | Una wallet P2P local no necesita conversión de divisas; modelar divisas sin requisito agrega complejidad (tipos de cambio, redondeos por moneda)                                                                                                                                                                                                           | `money.ts`: `Cents` no lleva moneda                                                                                                                                                                            | `Money = { amount: Cents, currency }` y reglas que rechacen operar entre monedas distintas                         |
| S3  | **Montos con formato es-MX**: coma para miles, punto decimal                                                                                                                    | Es como se escriben los montos en México. Aceptar también `1.000,50` obligaría a adivinar: `1.000` podría ser mil o uno                                                                                                                                                                                                                                    | `parseAmount` (ver ADR-009) y la máscara de `AmountInput` (`shared/ui/amount-mask.ts`), que **rechaza** una edición en vez de corregirla si corregir cambiaría el monto: pegar `1.234,56` no se convierte en ` | S3                                                                                                                 | **Montos con formato es-MX**: coma para miles, punto decimal | Es como se escriben los montos en México. Aceptar también `1.000,50` obligaría a adivinar: `1.000` podría ser mil o uno | .23` | Un parser y una máscara por locale; nunca uno que acepte los dos formatos a la vez |
| S4  | **Celular mexicano de 10 dígitos**, con `+52` opcional; el primer dígito va de 2 a 9                                                                                            | En México todos los números tienen 10 dígitos y ninguna clave de región empieza con 0 o 1. Los prefijos antiguos de celular (`044`, `045`, `+52 1`) dejaron de usarse en 2019 y no se aceptan                                                                                                                                                              | `identity/identifier.ts`                                                                                                                                                                                       | Validación con un plan de numeración por país, por ejemplo con `libphonenumber`                                    |
| S5  | **`52` sin `+` se rechaza**                                                                                                                                                     | `52 55 1234 5678` tiene 12 dígitos: puede ser la lada de país sin `+` o un número mal escrito. En un login es mejor pedir el formato correcto que adivinar a qué cuenta entrar                                                                                                                                                                             | `identity/identifier.ts`                                                                                                                                                                                       | Aceptarlo es un cambio de una línea, si negocio prefiere menos fricción                                            |
| S6  | **El correo se normaliza a minúsculas**                                                                                                                                         | En teoría la parte local de un correo distingue mayúsculas (RFC 5321), pero los proveedores reales no lo hacen; normalizar evita que `Ana@…` y `ana@…` parezcan dos cuentas                                                                                                                                                                                | `identity/identifier.ts`                                                                                                                                                                                       | Guardar el correo tal como se escribió y comparar sin distinguir mayúsculas                                        |
| S7  | **Login con correo o celular y contraseña** (actualizado en ADR-034)                                                                                                            | Son los identificadores habituales en wallets mexicanas. La autenticación es simulada (lo permite el reto)                                                                                                                                                                                                                                                 | `identity/identifier.ts`, Fase 5                                                                                                                                                                               | Agregar otro `kind` a la unión `Identifier`                                                                        |
| S8  | **Transferencias internas entre cuentas de la wallet**, solo a contactos guardados                                                                                              | El reto habla de "destinatario" sin definir el medio. Una transferencia P2P interna es el caso base de una wallet; SPEI, CLABE o tarjetas implican validaciones (dígito verificador de la CLABE, banco destino) y tiempos fuera del alcance de 3 días                                                                                                      | `Contact.userId`, `transfer/rules.ts`                                                                                                                                                                          | Una unión `Recipient = Contact \| ClabeAccount \| Card`, con sus propias reglas                                    |
| S9  | **Tope de $50,000.00 MXN por envío**                                                                                                                                            | El reto no define límites. Las cuentas de bajo riesgo en México tienen límites transaccionales, y un tope por operación demuestra cómo se agrega una regla. **Es un valor de demostración, no regulatorio:** el real lo definirían negocio y cumplimiento                                                                                                  | `TRANSFER_LIMIT` en `transfer/rules.ts`                                                                                                                                                                        | Cambiar la constante; los límites diarios o mensuales son una regla más en la lista                                |
| S10 | **Sin comisiones**                                                                                                                                                              | El reto no las menciona y las transferencias P2P suelen ser gratuitas                                                                                                                                                                                                                                                                                      | `transfer/rules.ts`                                                                                                                                                                                            | Una regla y un campo `fee`, con el saldo validado contra `monto + comisión`                                        |
| S11 | **Datos de demostración en memoria**: se reinician al reiniciar el servidor y en cada arranque en frío de Vercel, y cada instancia tiene su propia copia                        | El reto permite datos mock. Una base de datos real (Postgres, KV) agrega infraestructura y secretos que no aportan a lo que se evalúa. Los repositorios aíslan esta decisión (ADR-005)                                                                                                                                                                     | `server/db/mock-db.ts` (singleton en `globalThis`)                                                                                                                                                             | Implementar las interfaces de repositorio sobre una base real; los servicios y la API no cambian                   |
| S12 | **Cuentas demo con correos `@wallet.test`** y celulares inventados                                                                                                              | `.test` está reservado por el RFC 2606: nunca pertenecerá a una persona real, así que la demo no puede apuntar a una cuenta ajena                                                                                                                                                                                                                          | `server/db/seed.ts`                                                                                                                                                                                            | Nada: solo son datos de demostración                                                                               |
| S13 | **El saldo inicial de cada cuenta demo no se deriva de su historial**                                                                                                           | El historial semilla existe para mostrar estados (pendiente, fallida, entradas, salidas) y paginación. Cuadrar ambos no aporta a la demo; desde el primer envío, saldo e historial se actualizan juntos                                                                                                                                                    | `server/db/seed.ts`                                                                                                                                                                                            | Calcular el saldo inicial como la suma del historial                                                               |
| S14 | **La sesión termina tras 15 minutos de inactividad y, como máximo, 2 horas después del login** (actualizado en ADR-022, G4)                                                     | Las apps bancarias cierran las sesiones abandonadas en minutos. Los 15 minutos se renuevan con cada página o llamada a la API; el tope de 2 horas obliga a volver a entrar aunque haya actividad constante. No hay una norma pública que fije estos números, así que son valores de demo                                                                   | `server/auth/session-token.ts` (`SESSION_IDLE_MS`, `SESSION_MAX_MS`)                                                                                                                                           | Aviso antes de cerrar con opción de seguir; valores por perfil de riesgo                                           |
| S15 | **La pantalla de login lista las cuentas de prueba**                                                                                                                            | Quien revisa el reto necesita llegar a cada estado (vacío, saldo bajo, error) sin leer el código. En un producto real no existiría                                                                                                                                                                                                                         | `features/auth/components/demo-accounts.tsx`                                                                                                                                                                   | Quitar la tarjeta                                                                                                  |
| S16 | **Las fechas se muestran en hora de la Ciudad de México, en formato de 24 horas**                                                                                               | El producto es mexicano (S1) y la gran mayoría de los usuarios vive en ese huso. Con una zona fija, el servidor (Vercel corre en UTC) y el navegador calculan el mismo "Hoy" o "Ayer", sin hydration mismatch. México no tiene horario de verano desde 2022. Las 24 horas evitan la ambigüedad de "a. m." y "p. m." en una lista compacta                  | `shared/lib/dates.ts` (`APP_TIME_ZONE`)                                                                                                                                                                        | Guardar la zona del usuario en su perfil y pasarla al formateador                                                  |
| S17 | **El Home muestra los últimos 10 movimientos; los completados no llevan etiqueta de estado**                                                                                    | El Home es un resumen: 10 movimientos caben en dos pantallas de un celular de 375 px. Marcar solo "Pendiente" y "Fallida" hace que las excepciones resalten, que es lo que importa revisar                                                                                                                                                                 | `server/queries/wallet.ts` (`RECENT_TRANSACTIONS`), `transaction-item.tsx`                                                                                                                                     | Cambiar la constante; el historial completo ya se puede paginar con `/api/transactions`                            |
| S18 | **Límites de intentos:** login, 20 por minuto por IP y 5 fallidos cada 15 minutos por identificador; transferencias, 30 por minuto por usuario; contactos nuevos, 20 por minuto | Holgados para una persona y estrictos para un script. Los 5 fallos por identificador frenan a quien prueba una misma cuenta desde muchas IPs; los bloqueos no cuentan, así que esperar siempre basta. No hay una norma pública que fije estos números, así que son valores de demo, fáciles de ajustar                                                     | `server/security/limits.ts`                                                                                                                                                                                    | Cambiar las constantes; en producción, guardar los contadores en Redis                                             |
| S19 | **El proyecto se evalúa en local, con datos en memoria y sin base de datos**                                                                                                    | El enunciado pide datos mock y un README para levantar el proyecto. En local hay un solo proceso, así que la memoria es coherente para todas las pantallas y la API, y no hay que instalar nada más                                                                                                                                                        | `server/db/mock-db.ts` (ADR-024)                                                                                                                                                                               | Adaptador de Redis para los puertos (ADR-005)                                                                      |
| S20 | **Agregar a alguien nuevo siempre lo guarda en tus contactos**; no hay casilla "Guardar en favoritos"                                                                           | El reto pide "ingresar uno nuevo y guardarlo", y S8 ya fija que solo se envía a contactos guardados: el contacto es lo que liga a la persona con su cuenta, sin exponer esa cuenta al navegador (ADR-007). Una casilla para no guardar abriría un segundo camino de envío sin ganancia para el reto. Las listas muestran el identificador enmascarado (G6) | `NewContactForm`, `POST /api/contacts`                                                                                                                                                                         | Enviar a un identificador sin guardarlo: un `recipient` alternativo en `POST /api/transfers`                       |

### Alternativas consideradas

- **Producto multipaís desde el inicio:** más general, pero agrega abstracciones
  (mercado, divisas, planes de numeración) que nadie pidió y que no se pueden
  validar sin requisitos reales.
- **No restringir nada** (cualquier teléfono, cualquier formato): menos
  supuestos, pero el resultado es una wallet que acepta datos ambiguos y no se
  puede explicar qué es válido.

### Consecuencias

- Cada supuesto está en un solo lugar del código (una función o una constante),
  así que cambiarlo es local.
- Los tests documentan cada supuesto: por ejemplo, que `52 55 1234 5678` se
  rechaza y que `1.000,50` se rechaza.
- **Regla de trabajo:** todo supuesto nuevo que no venga del enunciado se agrega
  a esta tabla en el mismo commit que lo introduce en el código.

---

## ADR-021 — Estructura del proyecto según Next.js: capas, un componente por archivo y tipos separados

**Estado:** aceptada (2026-12-16); concreta y amplía
[ADR-004](#adr-004--organización-por-funcionalidad-feature-folders) ·
**Contexto:** pedido explícito de que componentes y tipos estén "bien mapeados y
separados", con "una arquitectura correcta para Next" y justificada.

### Contexto

La guía de estructura de proyecto de Next.js
(`node_modules/next/dist/docs/app/getting-started/project-structure.md`, versión
instalada) dice que el framework **no impone una organización**, pero pide
**elegir una estrategia y aplicarla de forma consistente**. Propone tres:

1. archivos del proyecto fuera de `app/`;
2. carpetas compartidas dentro de `app/`;
3. separados por feature o por ruta.

Hasta la Fase 5 el proyecto usaba la primera, pero con excepciones:

- la vitrina tenía `app/design-system/_components`;
- las páginas definían componentes internos (`Greeting`, `SignedInUser`, el
  skeleton del login);
- `badge.tsx` y las demos tenían varios componentes por archivo;
- muchos tipos vivían mezclados con la implementación.

### Decisión

**1. Estrategia de Next: "archivos fuera de `app/`".**

| Carpeta                   | Contenido                                                                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `src/app/`                | Solo routing y composición: `page`, `layout`, `route`, archivos especiales y metadata                                          |
| `src/features/<feature>/` | Lo que pertenece a un caso de uso: componentes, Server Actions, schemas, contratos y mensajes                                  |
| `src/shared/`             | Design system (`ui/`), utilidades (`lib/`) y el contrato de errores de la API (`api/`)                                         |
| `src/server/`             | Todo lo que solo corre en el servidor: DAL, sesión, servicios, repositorios, mock DB y HTTP. Cada módulo importa `server-only` |
| `src/domain/`             | TypeScript puro: modelo, reglas y mensajes. No conoce React ni Next                                                            |

_Por qué:_ separa el **routing** (que cambia con el producto) del **código**
(que crece por feature). Coincide con la arquitectura hexagonal ya aceptada
(ADR-005, ADR-006). Además, con `app/` limpio se ve el mapa de URLs de un
vistazo, que es lo que esa carpeta comunica en Next.

**2. Un componente por archivo,** con el archivo nombrado en kebab-case igual
que el componente (`login-submit-button.tsx` → `LoginSubmitButton`).

_Por qué:_ cada archivo tiene una sola razón para cambiar; los imports muestran
las dependencias reales; el árbol de archivos funciona como índice; y es más
fácil dividir el trabajo sin conflictos de merge.

**3. Funciones auxiliares puras** de un componente en un archivo hermano:
`avatar.utils.ts`, `amount-mask.ts`.

_Por qué:_ se prueban sin React y no mezclan lógica con marcado.

**4. Server Components por defecto; `"use client"` solo en las hojas
interactivas:** `LoginForm`, `LoginSubmitButton`, `TextField`, `AmountInput` y
las demos.

_Por qué:_ es la recomendación de Next (`server-and-client-components.md`).
Envía menos JavaScript, y los datos se leen en el servidor, cerca de la fuente.

- Los componentes que leen datos (`Greeting`, `SignedInUser`,
  `LoginFormSection`) son Server Components asíncronos, dentro de su feature.
- Las páginas los envuelven en `Suspense`, como pide Cache Components.

**5. Convenciones de Next para organizar:**

- **Route groups** `(public)` y `(wallet)`: layouts distintos sin cambiar la
  URL.
- **Archivos especiales por segmento** cuando aportan (`not-found`, y en la Fase
  6 el manejo de errores con `catchError`).
  - **Fase 10:** `not-found.tsx`, `error.tsx` y `global-error.tsx` en la raíz,
    en español. Sus vistas (`StatusPage`, `PageError`) viven en `shared/ui`.
  - **`PageError` nunca muestra el mensaje del error:** convierte el `digest` en
    un código de soporte.
  - **El comprobante de un folio desconocido no llama a `notFound()`:** lanzado
    dentro del streaming, React abandonaba el boundary y lo volvía a pintar en
    el cliente, con un error en la consola (React #419, encontrado por el
    `guard` de los E2E).
- **`proxy.ts`** en la raíz de `src`.
- **`server-only`** en `server/` para evitar el "environment poisoning" que
  describe la guía.
- **Sin carpetas `_private` dentro de `app/`:** con la estrategia elegida no
  hace falta colocar código en `app/`.

**6. Tipos separados,** con una regla verificable:

| Tipo                                                                                                                    | Dónde vive                                                                                                                | Por qué                                                                                                                                                       |
| ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Escrito a mano y usado por otros módulos: modelo, errores, puertos, entradas y salidas de servicios, estado de acciones | `<módulo>.types.ts` junto a su implementación (`money.types.ts`, `ports.types.ts`, `transfers.types.ts`, `auth.types.ts`) | El contrato se lee sin la implementación; los imports son `import type`, que no generan código; la cobertura excluye esos archivos porque no tienen ejecución |
| Derivado de un valor (`typeof X[number]`, `z.infer`, `ReturnType`, `VariantProps`)                                      | Junto al valor                                                                                                            | Moverlo obligaría a importar el valor solo por su tipo, o a duplicarlo. La fuente única es el valor                                                           |
| Props de un componente                                                                                                  | En el archivo del componente; solo se exportan si otro módulo las usa                                                     | Cambian con el componente; separarlas agrega un salto sin beneficio                                                                                           |

**7. Sin barrels (`index.ts` que re-exportan).**

_Por qué:_

- cada import apunta al archivo real, sin ciclos ocultos;
- el bundler no tiene que analizar módulos que no se usan;
- el camino de un import dice de qué capa viene.

**8. Los tests viven junto a lo que prueban** (`*.test.ts(x)`); los helpers de
test, en `src/test/`.

**Dirección de las dependencias** (se verifica en revisión de código):

| Capa       | Puede importar de                                                                         |
| ---------- | ----------------------------------------------------------------------------------------- |
| `app`      | `features`, `shared`, `server`                                                            |
| `features` | `shared`, `domain` y `server` (este último solo desde Server Components y Server Actions) |
| `server`   | `domain` y `shared/api`                                                                   |
| `shared`   | `domain`                                                                                  |
| `domain`   | Nadie más que `zod`                                                                       |

### Alternativas consideradas

- **Colocar componentes por ruta (`app/(wallet)/home/_components`)**: funciona
  bien en apps chicas, pero la misma pieza (por ejemplo `LogoutButton` o
  `TransactionItem`) aparece en varias rutas y terminaría en `shared/` sin
  pertenecer al design system.
- **Carpetas por tipo técnico (`components/`, `hooks/`, `types/` globales)**: al
  crecer, cada feature queda repartida en cinco carpetas, y una carpeta `types/`
  global vuelve a juntar contratos de capas que deben estar separadas.
- **Un archivo `types.ts` global por feature**: crece sin límite y mezcla tipos
  del servidor con tipos del cliente.

### Consecuencias

- **Lo que cambió en este refactor:**
  - se movieron 9 componentes a archivos propios;
  - se crearon 13 archivos `*.types.ts`;
  - se renombraron `server/db/types.ts` → `mock-db.types.ts` y
    `repositories/ports.ts` → `ports.types.ts`;
  - los imports se reescribieron con un script, y lint, typecheck y los 500
    tests confirman que no cambió el comportamiento.
- **Mantenimiento:** el mapa de capas, componentes y tipos vive en
  [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) y se actualiza en el mismo
  commit que agrega o mueve un archivo.
- **Costo:** hay más archivos chicos. Se acepta, porque cada uno es fácil de
  encontrar por su nombre.

> **Precisión (2026-12-16, Fase 6): `server/queries/`.** Los Server Components
> no leen los servicios directamente: usan `server/queries/<feature>.ts`. Una
> consulta hace tres cosas:
>
> 1. llama a `verifySession()`;
> 2. llama al servicio;
> 3. convierte el `Result` en el valor o en una excepción.
>
> _Por qué:_ un componente solo puede entregar un fallo a su error boundary
> lanzando una excepción. Los servicios, en cambio, devuelven errores como
> valores (ADR-010), porque los usan también los Route Handlers, que responden
> con un problema RFC 9457. La consulta es el único punto donde se pasa de un
> modelo al otro, y el componente queda en una línea
> (`<BalanceCard balance={await getBalance()} />`). La excepción lleva un
> mensaje genérico; el boundary nunca lo muestra.
>
> **`ButtonLink`:** `shared/ui/button-link.tsx` comparte las variantes de
> `Button` (`button.variants.ts`), pero sigue siendo un enlace. Un `<button>`
> que navega pierde el prefetch, la opción de abrir en otra pestaña y el rol de
> enlace que anuncian los lectores de pantalla.
>
> **El reloj es IO (`io()`).** Con Cache Components, Next 16.3 valida en
> desarrollo que cada navegación pueda ser instantánea. En esa validación,
> `cookies()` resuelve, pero un `new Date()` leído fuera de caché hace fallar el
> prerender (`blocking-prerender-current-time`). Por eso, quien necesita la hora
> llama antes a `await io()`, como pide
> `node_modules/next/dist/docs/app/api-reference/functions/io.md`:
>
> - `verifySession`, para revisar la expiración de la sesión;
> - `TransactionsSection`, para calcular "Hoy" y "Ayer".
>
> `io()` vive en el DAL y no en `server/auth/session.ts`, para que ese módulo no
> dependa de `next/cache`: lo importa la acción de logout, y las pruebas en
> jsdom no pueden cargar `next/cache`. Se detectó al verificar el Home en el
> navegador; las pruebas unitarias no lo veían.
>
> **Errores por sección con `catchError`.** El saldo y los movimientos tienen
> cada uno su error boundary (`shared/ui/section-error-boundary.tsx`, hecho con
> `catchError` de `next/error`), en vez de un `error.tsx` para toda la ruta.
>
> _Por qué:_
>
> - **Una falla no tumba toda la página:** el saludo, el header y la otra
>   sección siguen funcionando.
> - **"Reintentar" usa `retry()`,** que vuelve a pedir solo esos Server
>   Components.
> - **`redirect()` y `notFound()` no quedan atrapados.**
>
> El fallback nunca muestra `error.message`: es un detalle interno, y en
> producción React lo reemplaza de todos modos. El boundary está en `shared/ui`
> porque lo van a reutilizar otras features, como la transferencia en la Fase 7.
> El estado de carga de "Reintentar" sale de `useTransition`, porque `retry()`
> corre dentro de una transición.

---

## ADR-022 — Modelo de seguridad de una app bancaria

**Estado:** aceptada (2026-12-16) · **Contexto:** el enunciado dice que no busca
"seguridad ni autenticación real". Aun así, la app maneja dinero de millones de
personas, y el pedido explícito es seguir los lineamientos de seguridad de una
app bancaria.

### Decisión

La autenticación es simulada: no hay contraseña ni OTP. **Todo lo demás se
construye como en producción.** Cada control está justificado y se puede probar.

**Controles implementados** (en el código desde las Fases 1 a 6):

| Amenaza                                    | Control                                                                                                                                                                                     | Dónde                         |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| Robo o falsificación de la sesión          | Token firmado con HMAC-SHA256; cookie `httpOnly`, `Secure` en producción, `SameSite=Lax`; expira a las 2 horas; sin `SESSION_SECRET` en producción, la app no arranca                       | `server/auth/` (ADR-006, S14) |
| Acceso sin autorización                    | `proxy.ts` redirige de forma optimista; la autorización real es `verifySession()` en el DAL, en cada lectura de datos; `withSession` en cada Route Handler; `server-only` en todo `server/` | `proxy.ts`, `server/dal.ts`   |
| Que un usuario vea datos de otro (IDOR)    | El usuario sale siempre de la sesión, nunca de la URL ni del body; los ids de contacto son opacos                                                                                           | `server/services`, ADR-013    |
| CSRF                                       | Next revisa el `Origin` en las Server Actions; las mutaciones de la API exigen el mismo origen (`sameOrigin`); `SameSite=Lax`                                                               | `server/http/handler.ts`      |
| Entradas maliciosas o inválidas            | Zod en cada frontera; las reglas de dominio se revalidan en el servidor; montos enteros en centavos, con tope por transferencia                                                             | ADR-008, ADR-009, S9          |
| Doble cargo y carreras                     | Idempotency key obligatoria; el débito es atómico y vuelve a revisar el saldo                                                                                                               | ADR-012                       |
| Open redirect                              | `safeReturnTo` solo acepta rutas internas                                                                                                                                                   | `features/auth/return-to.ts`  |
| Clickjacking, sniffing y fugas por Referer | `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS de 2 años, sin `X-Powered-By`                                                                             | `next.config.ts`              |
| Datos financieros en cachés compartidas    | La API responde `private, no-store`; el usuario se cachea solo con `use cache: private`                                                                                                     | ADR-013                       |
| Fuga de detalles internos                  | Errores RFC 9457 genéricos; la UI nunca muestra `error.message` ni stacks                                                                                                                   | ADR-013, ADR-021              |
| Abuso del simulador                        | `x-mock-scenario` solo acepta la lista cerrada y solo decide el envío de quien lo manda (ADR-035); `/design-system` devuelve 404 en producción                                              | ADR-014                       |
| Secretos en el repositorio                 | `env.ts` validado con Zod, `.env.example` sin valores; los secretos solo viven en Vercel                                                                                                    | Fase 1                        |
| Dependencias vulnerables                   | Dependabot                                                                                                                                                                                  | ADR-017                       |

**Brechas, con su plan** (Fase 8.5, cuando ya existan todos los endpoints, y
antes de los E2E para que los cubran):

| #   | Brecha                                                               | Decisión                                                                                                                           | Por qué                                                                                                                                                                                                                                                                                          |
| --- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| G1  | No hay Content-Security-Policy                                       | CSP estricta con nonce, generada en `proxy.ts`, según la guía `content-security-policy` de Next                                    | Es la defensa principal contra XSS. El nonce obliga a renderizar cada página por petición, pero las páginas con sesión ya son dinámicas porque leen la cookie; el login pierde su shell estático, un costo aceptable en un banco. El SRI con hashes es experimental en Next, y por eso no se usa |
| G2  | Login y transferencias sin límite de intentos                        | Rate limiting por IP y por identificador (token bucket); responde 429 con `Retry-After`                                            | Frena la fuerza bruta y la enumeración. En el mock vive en memoria; en producción iría en Redis, porque las instancias serverless no comparten memoria (limitación documentada)                                                                                                                  |
| G3  | El login revela si una cuenta existe ("No encontramos tu cuenta")    | Un mensaje único que no distingue si la cuenta existe                                                                              | Evita la enumeración de usuarios. En un banco real, el siguiente paso sería un OTP que se envía siempre                                                                                                                                                                                          |
| G4  | La sesión no expira por inactividad                                  | 15 minutos de inactividad (sesión deslizante), más el tope absoluto de 2 horas; aviso antes de cerrar                              | Las apps bancarias cierran las sesiones abandonadas. Actualiza S14                                                                                                                                                                                                                               |
| G5  | Logout no invalida el token en el servidor                           | Id de sesión (`sid`) dentro del token y un registro de sesiones en el servidor; logout lo revoca                                   | Un token robado deja de servir al cerrar sesión                                                                                                                                                                                                                                                  |
| G6  | Correos y teléfonos completos en listas y comprobantes               | Enmascarar: `55 •••• 5678`, `an•••@correo.com`                                                                                     | Minimiza la exposición de datos personales en pantalla y en capturas                                                                                                                                                                                                                             |
| G7  | Páginas con saldo en el historial o en el bfcache después del logout | Verificar `Cache-Control: no-store` en el HTML con sesión, en el build de producción; probar el botón "atrás" tras el logout (E2E) | Que alguien en el mismo equipo no vea el saldo de la persona anterior                                                                                                                                                                                                                            |
| G8  | Sin auditoría de operaciones                                         | Logs estructurados con `requestId`, sin datos personales, para el login y cada transferencia                                       | Trazabilidad de operaciones de dinero (antes era un punto de la Fase 10)                                                                                                                                                                                                                         |
| G9  | Auditoría de dependencias solo con Dependabot                        | `bun audit` en CI                                                                                                                  | Falla el PR si entra una vulnerabilidad conocida                                                                                                                                                                                                                                                 |
| G10 | Atributos `autocomplete`                                             | `username` en el identificador; `off` en el monto                                                                                  | El gestor de contraseñas ayuda donde corresponde y no sugiere montos                                                                                                                                                                                                                             |
| G11 | Revisión final                                                       | Pasada de `/security-review` sobre todo el diff antes de entregar                                                                  | Una segunda mirada sistemática                                                                                                                                                                                                                                                                   |

### Fuera de alcance (se documenta en "Qué haría diferente")

Contraseña, OTP o biometría (incluida la confirmación reforzada de
transferencias), detección de fraude, cifrado de datos en reposo y base de datos
transaccional real. El enunciado los excluye; se mencionan para dejar claro que
se conocen.

### Consecuencias

- Las brechas G1 a G11 quedan en la Fase 8.5 del plan, cada una con su prueba.
- La matriz de trazabilidad (PLAN §1.1) incluye la seguridad como requisito.

---

## ADR-023 — App Router en lugar de Pages Router

**Estado:** aceptada (registrada el 2026-12-16; la decisión es de la Fase 1) ·
**Contexto:** el enunciado permite elegir entre `pages` y el App Router, y pide
justificarlo.

### Decisión

Se usa el **App Router**.

### Por qué

- **Lo que el reto valora existe solo en el App Router:**
  - Server Components, que leen datos en el servidor sin enviar su código al
    navegador;
  - streaming con `Suspense` (el Home);
  - Server Actions (el login funciona sin JavaScript);
  - `catchError` por sección.
- **Seguridad:** la lectura de datos vive en el servidor (DAL, `server-only`).
  En Pages Router, `getServerSideProps` serializa los props completos al
  cliente, y es más fácil filtrar campos de más.
- **Layouts anidados y route groups:** `(public)` y `(wallet)` comparten la
  estructura de la página sin repetir código.
- **Es el router que Next recomienda para proyectos nuevos.** Las funciones
  recientes (Cache Components, `proxy.ts`, `typedRoutes`) se diseñan para él.

### Alternativas consideradas

- **Pages Router:** es más conocido y tiene un modelo mental simple (todo es un
  Client Component con `getServerSideProps`). Pero no tiene streaming por
  sección, Server Actions ni Server Components, y la separación entre servidor y
  cliente es más débil.

### Consecuencias

- Hay que seguir las reglas de Server y Client Components (ADR-015, ADR-021).
- Cache Components exige decidir explícitamente qué es dinámico (por ejemplo,
  `io()` antes de leer el reloj, en la precisión de ADR-021).

> **Avance (2026-12-16), rama `feat/session-security`:**
>
> - **G2 hecho.** `server/security/rate-limit.ts` es una ventana deslizante con
>   reloj inyectable. Se aplica:
>   - al login, por IP y por identificador; se revisa antes de buscar la cuenta,
>     y un login exitoso borra los fallos de ese identificador;
>   - a `POST /api/transfers` y `POST /api/contacts`, con el paso
>     `withUserRateLimit`, que responde 429 `RATE_LIMITED` con `Retry-After`
>     antes de cualquier cargo.
> - **G3 hecho, con un límite honesto:** el login muestra "No pudimos iniciar
>   sesión con esos datos" sin decir si la cuenta existe. Sin un segundo factor,
>   un login exitoso sigue revelando que la cuenta existe; el control real es el
>   límite de intentos (G2). Con OTP, el primer paso respondería siempre "Te
>   enviamos un código".
> - **También se limita `POST /api/contacts`:** agregar un contacto revela si
>   hay una cuenta con ese identificador, y una app P2P lo necesita para validar
>   al destinatario.
>
> - **G4 hecho.** El token es `userId.sid.issuedAt.expiresAt.firma`.
>   - `expiresAt` es el menor entre ahora + 15 minutos y `issuedAt` + 2 horas.
>   - `proxy.ts` lo renueva en cada página y `withSession` en cada llamada
>     autorizada a la API.
>   - La cookie vive hasta el tope absoluto. Así, una sesión vencida se sigue
>     reconociendo, y el login explica "Tu sesión terminó" en lugar de
>     comportarse como si la persona nunca hubiera entrado.
> - **G5 hecho, como lista de revocados.** Hay un registro de sesiones en el
>   servidor (puerto `SessionRepository`). El login registra el `sid` y el
>   logout lo revoca. El DAL y la API rechazan un `sid` revocado aunque la firma
>   sea válida.
>   - **Por qué lista de revocados y no de permitidos:** la primera versión
>     rechazaba los `sid` desconocidos. En el preview de Vercel, los Route
>     Handlers corren en otra instancia, que no vio el login, y respondían 401 a
>     sesiones legítimas.
>   - La autenticidad la prueba la firma HMAC; el registro solo responde "¿fue
>     revocada?".
>   - **Limitación:** con la DB mock en memoria, una revocación solo la conoce
>     la instancia que la registró. La cookie sí se borra siempre. En
>     producción, el registro iría en un almacén compartido como Redis, y
>     entonces la revocación valdría en todas las instancias.
>   - El proxy solo revisa la firma y la expiración: es optimista, y en
>     serverless puede correr donde el registro no está compartido.
>   - El módulo `session-cookie.ts` no carga los servicios, para que el proxy no
>     dependa de la DB.
> - **Bug corregido.** Antes, una sesión con firma válida pero inútil (cuenta
>   borrada y, con G5, sesión revocada) rebotaba entre el DAL (`/login`) y el
>   proxy (`/home`) en un bucle de redirecciones. Ahora el DAL envía a
>   `/login?reason=expired`; el proxy deja pasar esa URL, borra la cookie y el
>   login muestra el aviso.
> - **G11 (2026-12-16, Fase 8.5), revisión manual de todo el código:** tres
>   hallazgos, cada uno con su prueba.
>
>   | Hallazgo                                                                                                                                              | Riesgo                                                                                                                          | Corrección                                                                                                                                                                                                 |
>   | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
>   | Una cookie con una firma en base64 de longitud 4n+1 hacía que `atob` lanzara una excepción: **500** en el proxy y en la API, en lugar de "sin sesión" | Cualquiera podía provocar errores 500 a voluntad y llenar el log de excepciones                                                 | `fromBase64Url` rechaza esa longitud. Ahora: 307 al login y 401 en la API, verificado en el build de producción                                                                                            |
>   | Next solo rellena `x-forwarded-for` cuando falta (`??=`). Con `next start`, que es como se correrá el reto, el cliente lo controla                    | Con un valor nuevo en cada intento, el límite de login por IP (G2) no se activaba nunca                                         | `server/security/client-ip.ts`: se confía en el header solo en Vercel (`VERCEL=1`), que lo sobrescribe. En otro lugar todos comparten un bucket. El límite por identificador sigue protegiendo cada cuenta |
>   | El borrador de la transferencia (un contacto y un monto) seguía en `sessionStorage` después de cerrar sesión                                          | Datos de la sesión anterior en la pestaña. Otra cuenta no los veía (el borrador está ligado a `ownerId`), pero no debían quedar | La página de login borra el borrador al montarse. Verificado en Chrome: estaba antes de la salida y ya no está después                                                                                     |
>
>   **Sin hallazgos en:**
>   - la firma y vigencia de la sesión: comparación en tiempo constante, tokens
>     del futuro rechazados;
>   - `returnTo`;
>   - que los folios y las llaves de idempotencia sean de cada usuario;
>   - los escenarios forzados, apagados en producción;
>   - el CSRF de las Server Actions y de la API;
>   - `x-request-id`, limitado a `[A-Za-z0-9_-]`;
>   - los errores, que no filtran detalles;
>   - `dangerouslySetInnerHTML` y `eval`, que no se usan.
>
>   **Después, `/security-review` sobre toda la rama** (CSP, auditoría y las
>   correcciones): ningún hallazgo con más de 80 % de confianza. Dos notas de
>   bajo impacto, aceptadas:
>   - en desarrollo, el seudónimo usa la llave pública de desarrollo;
>   - el `console.error` del login fallido ya existía antes de la rama.
>
> - **G8 (2026-12-16, Fase 8.5):** auditoría en `server/audit`: una línea JSON
>   por evento en stdout, donde Vercel o cualquier colector la recoge.
>   - **Eventos:**
>     - el inicio de sesión: logrado, fallido y bloqueado;
>     - la salida;
>     - la transferencia: completada, repetida o tardía, y rechazada con su
>       código;
>     - el contacto: agregado y rechazado;
>     - el límite de peticiones excedido.
>   - **Sin datos personales, por tipo:** `AuditEvent` solo acepta ids internos,
>     montos y códigos de problema. Un correo, un nombre o un token no compilan.
>   - **Quien falla el login no tiene id:** se registra un seudónimo
>     HMAC-SHA-256 de lo que escribió, con el secreto del servidor. Liga los
>     intentos contra una misma cuenta sin guardar el correo, y no se puede
>     revertir sin el secreto. Si falta el secreto, el seudónimo es `null`:
>     registrar nunca debe romper una petición.
>   - **`requestId`:** las rutas de la API lo comparten con el header
>     `x-request-id` de la respuesta, así que un ticket de soporte lleva al
>     evento exacto. Las Server Actions no tienen uno: `null`.
>   - **Probado:** las pruebas revisan cada evento y que ningún nombre,
>     identificador ni token aparezca en el log. Verificado en el build de
>     producción: en el log del servidor salieron los eventos de una salida, un
>     login fallido, uno logrado y una transferencia, sin ningún correo ni
>     nombre.
> - **G9 (2026-12-16, Fase 8.5):** dos pasos de `bun audit` en la CI, también
>   disponibles en local con `bun run audit:deps`.
>   - **`bun audit --prod`:** el código que se despliega no puede tener ninguna
>     vulnerabilidad conocida, de ningún nivel. Hoy: ninguna. La opción no
>     aparece en `--help` (bun 1.3), pero se respeta: el resultado cambia con
>     ella, y una opción inventada no lo cambia.
>   - **`bun audit --audit-level=high`:** las herramientas de desarrollo fallan
>     solo con vulnerabilidades altas o críticas.
>   - **Hoy hay 5 moderadas, todas de desarrollo:** `minimatch` y `glob`, que
>     llegan por ESLint y Jest. Son de denegación de servicio con patrones de
>     archivos que solo se usan sobre nuestro propio código, nunca en la app.
>     Forzar versiones nuevas de `minimatch` rompería la API que esperan ESLint
>     y Jest. Se resuelven cuando esas herramientas actualicen, y Dependabot
>     avisará.
> - **G10 (2026-12-16, Fase 8.5), con pruebas que fijan la política:**
>
>   | Campo                                  | Atributos                                                                              | Por qué                                                                                                                                                        |
>   | -------------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
>   | Identificador del login                | `autocomplete="username"`, sin autocorrección, sin mayúscula automática, sin corrector | El gestor de contraseñas ayuda donde corresponde                                                                                                               |
>   | Monto                                  | `off`                                                                                  | Nunca sugiere montos escritos antes. `transaction-amount` existe en la especificación, pero casi ningún navegador lo usa, y sugerir montos no le sirve a nadie |
>   | Contacto nuevo: identificador y nombre | `off`, sin corrector                                                                   | Son datos de **otra** persona: el navegador no debe llenarlos con los propios                                                                                  |
>   | Búsqueda de contactos                  | `off`, sin corrector                                                                   | El corrector "mejorado" de Chrome manda el texto a un servicio externo, y aquí el texto son nombres de personas                                                |
>
> - **Aviso de G4 (2026-12-16, Fase 8.5):** dos minutos antes de que la sesión
>   venza por inactividad aparece "Tu sesión está por terminar". Muestra una
>   cuenta regresiva y dos botones: "Seguir en la sesión" y "Salir". Cumple WCAG
>   2.2.1 (Timing Adjustable).
>   - **Cómo estima el navegador el vencimiento:** desde su último contacto con
>     el servidor. Cada navegación (el proxy) y cada respuesta de la API que no
>     sea 401 (`withSession`) renuevan la sesión allá. `requestJson` y los
>     cambios de ruta registran ese contacto (`shared/api/session-activity.ts`).
>   - **"Seguir"** llama a `GET /api/me`, que renueva la sesión. Si responde
>     401, la sesión ya terminó.
>   - **Al llegar a cero**, el navegador carga `/login?reason=expired` como
>     documento nuevo, para no dejar nada en `<Activity>`.
>   - **El número es el mismo del servidor:** el layout le pasa
>     `SESSION_IDLE_MS` al componente.
>   - **Límites:**
>     - no considera el tope absoluto de 2 horas; al llegar a ese tope, el
>       servidor manda al login en la siguiente petición, con "Tu sesión
>       terminó";
>     - no sincroniza varias pestañas. En los dos casos se equivoca hacia
>       "avisar de más", nunca hacia una sesión más larga: el servidor siempre
>       decide.
>   - **Cache Components:**
>     - el reloj se lee solo en efectos, porque leerlo en el render rompía el
>       prerender;
>     - el componente va en su propio `Suspense`, porque `usePathname` en una
>       ruta con parámetros es información de la petición.
>
> **Implementación de G7 (2026-12-16, Fase 8.5):**
>
> - **`no-store` ya estaba, verificado en el build de producción.** Next manda
>   `private, no-cache, no-store, max-age=0, must-revalidate` en `/home`,
>   `/transfer`, `/transfer/review` y el comprobante, porque son dinámicas.
>   Nuestro `handle` manda `private, no-store` en toda la API. Los E2E de la
>   Fase 9 lo comprueban.
> - **Lo que faltaba era la memoria del navegador, no la caché HTTP.** Con Cache
>   Components, Next guarda en `<Activity>` las páginas que se dejan (ADR-028).
>   Después de "Salir", el saldo y los movimientos seguían en el documento,
>   ocultos, y el estado local, como la lista de contactos de un formulario,
>   podía llegar a la siguiente sesión en la misma pestaña.
> - **Corrección:**
>   - el área con sesión marca el documento (`SignedInMarker`, estado de
>     módulo);
>   - si el login aparece en un documento marcado, se carga de nuevo como
>     documento nuevo (`FreshDocument`). Esto cubre todas las salidas, no solo
>     "Salir": también la sesión vencida y la redirección del DAL. Es la
>     recomendación de la guía de Next para el logout: una carga completa.
> - **Por qué no un Route Handler con un `POST` nativo para salir:** solo
>   cubriría "Salir", no la sesión vencida.
> - **Por qué no comparar con la entrada de navegación del documento:** lo
>   intenté primero y falló en Chrome. Si la pestaña cargó el documento en
>   `/login` y después entró, la entrada sigue diciendo `/login`.
> - **Verificado en Chrome con el build de producción:**
>   - después de "Salir", el documento es nuevo, sin saldo ni contactos;
>   - "Atrás" dos veces lleva al login, porque el proxy revisa la sesión;
>   - otra cuenta entra en la misma pestaña y solo ve lo suyo.

---

## ADR-024 — Datos mock en memoria: el proyecto se evalúa en local, sin base de datos

**Estado:** aceptada (2026-12-16) · **Contexto:** issue #71. En Vercel, las
páginas y los Route Handlers corren en instancias distintas, y cada una tiene su
propia copia de la DB mock en memoria. Una transferencia hecha por la API no se
vería en un Home renderizado en otra instancia.

### Decisión

**Los datos se quedan en memoria, sin base de datos ni archivos.** El objetivo
del proyecto es que funcione en la máquina de quien lo evalúa.

### Por qué

- **El enunciado pide datos mock y un README "con instrucciones claras para
  levantar el proyecto":** quien evalúa lo corre en local.
- **En local hay un solo proceso:** con `bun dev` o con
  `bun run build && bun start`, las páginas, los Server Actions y los Route
  Handlers comparten el mismo proceso de Node. Por lo tanto comparten la misma
  DB (`globalThis.__miniWalletDb`, que además sobrevive al hot reload). Saldo,
  movimientos, contactos, transferencias y sesiones son coherentes de punta a
  punta.
- **No hace falta instalar nada:** ni Docker, ni base de datos, ni cuentas en
  servicios externos. `bun install && bun dev` basta.
- **Los E2E (Fase 9) corren contra `next start`,** el mismo modelo de un solo
  proceso.
- **Escribir los datos en un archivo JSON** no aporta en local, porque la
  memoria ya los comparte. En Vercel tampoco resolvería el problema: el disco de
  cada instancia es propio y temporal. Además, agregaría escrituras concurrentes
  al archivo sin ninguna ventaja.

### Alternativas consideradas

- **Redis compartido (por ejemplo, Upstash):** haría coherente el demo
  desplegado. Pero obliga a quien evalúa a configurar un servicio externo y sus
  credenciales para correr el proyecto, en contra del enunciado. Queda como el
  paso natural "con más tiempo": basta un adaptador nuevo para los puertos de
  ADR-005, sin tocar servicios ni UI.

### Consecuencias

- **La URL de Vercel es un adelanto.** Login, Home y navegación funcionan; un
  flujo que modifica datos (enviar dinero y ver el saldo nuevo) puede verse
  incoherente entre instancias. El README lo advierte.
- **Los datos se reinician al reiniciar el servidor,** desde la semilla
  determinista (S11).
- **Las sesiones ya están resueltas para varias instancias:** la firma HMAC
  basta para probarlas, y el registro funciona como lista de revocados (ADR-022,
  G5).
- **Supuesto S19** en ADR-020.

---

## ADR-025 — Manejo de estado: cada tipo de estado en su lugar; Zustand solo para el borrador de la transferencia

**Estado:** aceptada (2026-12-16) · **Contexto:** el enunciado dice "Estado: a
tu elección (Context, Zustand, Redux, etc.). Justifica tu decisión". La app
tiene cuatro tipos de estado, y cada uno tiene una herramienta adecuada
distinta.

### Decisión

| Estado                     | Ejemplo                                                              | Dónde vive                                                                                                  | Por qué                                                                                                                        |
| -------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Del servidor**           | Saldo, movimientos, contactos, usuario                               | Server Components que leen el DAL; tras una mutación, `router.refresh()`                                    | Una sola fuente de verdad. No se copia a un store del cliente que pueda quedar desactualizado, algo grave con dinero (ADR-015) |
| **Local de un componente** | Texto de la búsqueda, formulario de contacto nuevo abierto o cerrado | `useState`                                                                                                  | Nadie más lo necesita                                                                                                          |
| **Del flujo, entre pasos** | Monto, destinatario e idempotency key de la transferencia            | **Zustand**, un store por provider en cada paso de `/transfer`, compartido y persistido en `sessionStorage` | Ver abajo                                                                                                                      |
| **Del envío**              | `idle`, `submitting`, `slow`, `success`, `failed`                    | `useReducer` dentro del hook `useTransferSubmission` (Fase 8)                                               | Es una máquina de estados local a la confirmación (ADR-011)                                                                    |

**Por qué Zustand para el borrador:**

- **Suscripciones por selector:** el campo del monto no vuelve a renderizar la
  lista de contactos, ni al revés. Con Context, cada cambio vuelve a renderizar
  a todos los consumidores.
- **`persist` integrado:** el borrador sobrevive al paso a `/transfer/review`, a
  una recarga y al botón "atrás" sin código de sincronización a mano.
- **Se prueba sin React:** el store es una función (`createTransferDraftStore`)
  con el reloj de claves inyectable.
- **Es pequeño:** alrededor de 1 KB, sin el boilerplate de Redux para un solo
  slice.

**Cómo se usa, y por qué así:**

- **Un store por provider, no global:** en el servidor, un store de módulo lo
  compartirían todas las peticiones, es decir, personas distintas. Es el patrón
  que recomienda Zustand para Next.js.
- **`sessionStorage` y no `localStorage`:** el borrador muere al cerrar la
  pestaña, así que no queda dinero a medio enviar en un equipo compartido.
- **Solo datos mínimos:** el monto tal como se escribió, el id opaco del
  contacto y la clave de idempotencia. Nombres, identificadores y saldo se leen
  siempre del servidor. Así no se guardan datos personales en el navegador, ni
  datos que puedan quedar desactualizados.
- **El borrador tiene dueño (`ownerId`):** el provider lo reclama para la
  persona en sesión **antes** de marcarse como hidratado. Si otra persona entra
  en la misma pestaña, empieza uno nuevo y nunca ve, ni por un instante, el
  borrador anterior.
- **La clave de idempotencia cambia solo cuando cambia la transferencia** (monto
  o destinatario). Los reintentos de la Fase 8 reusan la misma clave (ADR-012).
- **`skipHydration` y rehidratación después de montar:** el HTML del servidor y
  el primer render del cliente coinciden, así que no hay hydration mismatch. Las
  guardas (como "sin borrador, vuelve a `/transfer`") esperan a
  `useTransferDraftHydrated()`.

### Alternativas consideradas

- **Context y `useReducer`:** no agrega dependencias, pero cada cambio vuelve a
  renderizar todo el árbol consumidor, y la persistencia y la rehidratación
  habría que escribirlas a mano.
- **Redux Toolkit:** sobra para un slice de cuatro campos.
- **Parámetros de URL (`?amount=…&to=…`):** el monto y el destinatario quedarían
  en el historial, en los logs del servidor y en el header `Referer`. Un dato
  financiero no va en la URL (ADR-022).
- **React Query o SWR para el estado del servidor:** los Server Components ya
  leen en el servidor y `router.refresh()` revalida. Un caché del cliente sería
  otra fuente de verdad.

### Consecuencias

- Se agrega la dependencia `zustand`.
- Para mostrar el borrador hay que esperar la rehidratación: las pantallas
  muestran el estado vacío del formulario por un instante, no un parpadeo de
  datos de otra persona.

---

## ADR-026 — Formularios: cuándo se muestra cada error, y el botón principal nunca se deshabilita

**Estado:** aceptada (2026-12-16) · **Contexto:** el PLAN decía "botón Continuar
deshabilitado + mensajes por regla incumplida". Al construir el paso 1 de la
transferencia, y para que coincida con el login, se fijó una regla común para
todos los formularios.

### Decisión

1. **El botón principal ("Entrar", "Continuar", "Guardar y elegir") nunca se
   deshabilita.** Al presionarlo con datos inválidos:
   - se muestran todos los problemas a la vez, uno por campo;
   - el foco va al primer campo con error.
2. **Los errores aparecen en tres momentos:**
   - **Mientras se escribe:** solo los que empeoran si se sigue escribiendo,
     como "No tienes saldo suficiente" o "El monto máximo por envío…". Avisar en
     ese momento ahorra un paso.
   - **Al salir del campo,** si se escribió algo: los de formato o de valor
     ("mayor a $0", "correo inválido").
   - **Al presionar el botón:** los de campos que no se tocaron ("Ingresa el
     monto", "Elige a quién…").
3. **Cada mensaje está ligado a su campo** con `aria-describedby` y
   `aria-invalid`. En un grupo de radios, el mensaje va en el `fieldset`.

### Por qué

- **Un botón deshabilitado no explica nada:**
  - no recibe el foco, así que con teclado o lector de pantalla no hay forma de
    saber qué falta;
  - su contraste bajo (WCAG 1.4.3 no lo exige para controles deshabilitados) lo
    hace difícil de leer.

  Lo recomiendan, entre otros, el GOV.UK Design System y el sistema de diseño de
  Adobe.

- **No regañar antes de tiempo:** un "campo requerido" que aparece al pasar por
  el campo castiga a quien todavía no termina. El criterio es el mismo que en el
  login, así que la app se comporta igual en todas partes.
- **La regla de negocio es una sola:** los mensajes salen de `validateTransfer`
  del dominio (ADR-003). La UI solo decide **cuándo** mostrarlos
  (`shouldShowAmountProblem`).

### Consecuencias

- `checkTransferForm` devuelve el código de cada problema, no solo el texto,
  para que la UI pueda decidir el momento.
- Los tests cubren los tres momentos y el foco al primer error.

---

## ADR-027 — Envío de la transferencia: máquina de estados con `useReducer`, y pruebas sin MSW

**Estado:** aceptada (2026-12-16) · **Contexto:** la Fase 8 envía la
transferencia y debe mostrar los cinco resultados del reto (éxito, red con
reintento, fondos insuficientes, timeout, desconocido). El PLAN pedía probar el
hook con MSW.

### Decisión

1. **El estado del envío es una máquina de estados pura** (`submissionReducer`
   en `features/transfers/submission.ts`):
   - estados: `idle`, `submitting` (con `slow` a los 3 s), `verifying`,
     `succeeded` y `failed`;
   - una transición que no tiene sentido se ignora en vez de lanzar un error.
     Por ejemplo, un segundo clic mientras se envía, o un aviso de "tarda más"
     que llega después de la respuesta.
2. **El fallo se clasifica por lo que la persona puede hacer después**, no por
   el código HTTP:

   | Clase                | Qué puede hacer la persona |
   | -------------------- | -------------------------- |
   | `network`            | Reintentar                 |
   | `timeout`            | Verificar el estado        |
   | `not_completed`      | Reintentar                 |
   | `insufficient_funds` | Editar el monto            |
   | `rejected`           | Editar los datos           |
   | `session_expired`    | Volver a entrar            |
   | `unknown`            | Ver un código de soporte   |

   `classifySubmissionFailure` es un `switch` exhaustivo sobre todos los códigos
   del servidor (ADR-013): un código nuevo rompe la compilación hasta que se le
   asigne una clase.

3. **Reintentar siempre usa la misma clave de idempotencia** (ADR-012), la del
   borrador. Esa clave solo cambia si cambian el monto o el destinatario.
4. **Después de un timeout no se ofrece reenviar.** Primero se pregunta
   `GET /api/transfers/:key`:
   - si el servidor responde 200, el dinero sí se movió y se muestra el éxito;
   - si responde 404, no se movió y ya se puede reintentar.
5. **El hook se prueba contra la frontera del módulo
   `features/transfers/api.ts`, no con MSW.** El cliente HTTP ya tiene sus
   propias pruebas contra `fetch` (`client.test.ts`, `api.test.ts`).

### Por qué

- **Doble envío:** en una app de dinero, cobrar dos veces es el peor error
  posible. Lo detienen tres capas:
  - el reducer ignora un segundo `submit`;
  - un `ref` cubre el caso de dos clics en el mismo tick, cuando los dos todavía
    leen el estado anterior;
  - la clave de idempotencia lo detiene en el servidor aunque las dos primeras
    capas fallen.
- **Un timeout no significa que falló.** En el escenario `timeout` del mock, el
  dinero sí se mueve y la respuesta solo llega tarde. Reintentar a ciegas sería
  seguro gracias a la clave, pero confunde a la persona. Verificar primero le
  dice la verdad.
- **Un reducer puro se prueba sin React:** cada transición está cubierta en
  `submission.test.ts`. El hook solo agrega el temporizador, el `ref` y las
  llamadas a la API.
- **MSW en este entorno:** Jest corre en jsdom (ADR de la Fase 1, por Smart App
  Control), y ahí MSW 2 necesita polyfills de `fetch`, `TextEncoder`, streams y
  `BroadcastChannel`. Sería una capa de configuración frágil para probar algo
  que `client.test.ts` ya prueba. Las pruebas de punta a punta con red real se
  hacen en la Fase 9, con Playwright contra el servidor de verdad.

### Consecuencias

- La pantalla de resultado (Fase 8, commit siguiente) hace un `switch`
  exhaustivo sobre la clase del fallo: si se agrega una clase nueva, la
  compilación falla hasta que tenga su pantalla.
- `RATE_LIMITED` y `SERVICE_UNAVAILABLE` se tratan como `network`: son
  temporales y reintentar con la misma clave es seguro.
- **Sin conexión, "Enviar" sigue activo (ADR-026).** El PLAN pedía
  deshabilitarlo, pero eso no explica nada. En su lugar aparece el aviso "Estás
  sin conexión"; si la persona envía de todos modos, `fetch` falla al instante y
  la pantalla es la de red, con "Reintentar". Además, `navigator.onLine` puede
  decir "en línea" en una red que no llega a ningún lado, así que no sirve como
  única defensa.
- **Sesión vencida durante el envío:** la pantalla dice "No se hizo ningún
  envío" y ofrece "Entrar de nuevo", en lugar de redirigir sola como el
  formulario de contacto. Con dinero de por medio, la persona necesita saber que
  el cobro no ocurrió antes de que la página cambie.
- **Al terminar con éxito:** se olvida el borrador (con una clave nueva) y el
  comprobante **reemplaza** al resumen en el historial. "Atrás" lleva a un paso
  1 vacío; nunca a un segundo "Enviar" con la misma transferencia.

---

## ADR-028 — Páginas que Next conserva en `<Activity>`: qué se reinicia y qué se vuelve a pedir

**Estado:** aceptada (2026-12-16) · **Contexto:** con `cacheComponents`
(ADR-015), Next 16 no desmonta la página que se deja: la oculta con `<Activity>`
de React y, al volver, la muestra tal como estaba, con su estado local y con los
datos del servidor de esa visita (guía _Preserving UI state_). Al verificar la
Fase 8 en el navegador aparecieron tres fallas:

1. **Saldo viejo:** después de un envío, "Atrás" mostraba el paso 1 y el Home
   con el saldo anterior.
2. **Errores viejos:** el paso 1 volvía con los errores del intento anterior
   ("Ingresa el monto…") en un formulario vacío.
3. **Envío bloqueado:** la segunda transferencia abría el resumen en "Envío
   realizado. Abriendo tu comprobante…", o regresaba al paso 1. El resumen
   actuaba sobre su copia vieja del borrador antes de volver a leerlo.

### Decisión

| Qué                                            | Cómo                                                                                                                                                                             | Dónde                                                          |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| **Datos del servidor con dinero**              | Se vuelven a pedir cada vez que la página reaparece: `router.refresh()` en un efecto que salta la primera visita. Los efectos se vuelven a ejecutar al pasar de oculto a visible | `RefreshOnReturn` en `/home`, `/transfer` y `/transfer/review` |
| **Errores mostrados**                          | Se olvidan al ocultar la página, con la limpieza de un `useLayoutEffect` (el patrón de la guía)                                                                                  | `TransferForm`                                                 |
| **El borrador**                                | Al ocultarse, el provider vuelve a "no hidratado": al volver, el paso espera el borrador actual en lugar de actuar sobre su copia                                                | `TransferDraftProvider`                                        |
| **Cada visita al resumen es un intento nuevo** | Al ocultarse, se olvida `sent` y la confirmación se monta de nuevo con la `key` `clave:visita`                                                                                   | `TransferReview`                                               |
| **Lo que sí se conserva**                      | Lo escrito en el borrador, por diseño (ADR-025)                                                                                                                                  | —                                                              |

### Por qué

- En una app de dinero, un saldo viejo en pantalla no es un detalle visual: la
  persona decide con él. El servidor sigue siendo la autoridad (ADR-003), pero
  la pantalla no debe contradecirlo.
- **Por qué no `bfcacheId` como `key` de todo:** la guía lo presenta como
  herramienta de migración y recomienda reinicios puntuales. Además, reiniciaría
  también lo que sí conviene conservar.
- **Por qué no un efecto con `[]`:** los efectos de los hijos corren antes que
  los del padre. Al reaparecer, el resumen redirigía antes de que el provider
  volviera a leer el borrador. Marcar "no hidratado" al ocultarse cierra esa
  carrera.

### Consecuencias

- Cuatro pruebas montan los componentes dentro de `<Activity>` y lo ocultan y lo
  muestran (`refresh-on-return`, `transfer-form`, `transfer-review`). Las del
  formulario y el resumen fallan si se quita la corrección.
- **G7 (#67), resuelto en la Fase 8.5:** al llegar al login en un documento que
  mostró el área con sesión, se carga uno nuevo (`FreshDocument`; detalles en
  ADR-022).

---

## ADR-029 — CSP estricta con nonce: cada página se renderiza por petición

**Estado:** aceptada (2026-12-16) · **Corrige a:** ADR-015 en un punto: ya no
hay shell estático prerenderizado. **Contexto:** G1 (ADR-022) pide un
Content-Security-Policy estricto. La guía de Next en esta versión dice que un
CSP con nonce es **incompatible con el prerender parcial (PPR)**: los scripts
del shell estático se generan en el build, sin nonce, y el navegador los
bloquea.

### Qué se probó, con un build de producción

| Opción                                                                         | Resultado                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **SRI (experimental) con `script-src 'self'`**, que conserva el shell estático | **No funciona.** SRI solo cubre los archivos `.js` externos. El payload de RSC va en 7 scripts en línea (`self.__next_f.push`); el CSP los bloqueó y el login **no se hidrató**                                                        |
| `script-src 'unsafe-inline'`                                                   | Funciona, pero permite cualquier script en línea: anula justo la defensa contra XSS que justifica un CSP                                                                                                                               |
| **Nonce por petición** (elegida)                                               | Funciona: el login, el Home, el formulario, el resumen, el comprobante, el diseño y la página 404 llevan el nonce en **todos** sus scripts. En Chrome no hubo ninguna violación del CSP en el flujo completo, del login al comprobante |

### Decisión

- **`proxy.ts` genera un nonce de 128 bits por petición**
  (`server/security/csp.ts`). Lo pone en el header `Content-Security-Policy` de
  la petición, de donde Next lo lee para firmar sus propios scripts, y en el de
  la respuesta. El matcher cubre todas las páginas, no solo las privadas.
- **El layout raíz espera `connection()`** con `instant = false`: todo el
  documento se renderiza por petición. Es lo que exige la guía para los nonces;
  con Cache Components, `instant = false` declara que la ruta bloquea a
  propósito.
- **La política:**

  | Directiva                                | Valor                                                                                        |
  | ---------------------------------------- | -------------------------------------------------------------------------------------------- |
  | `script-src`                             | `'self' 'nonce-…' 'strict-dynamic'` (`'unsafe-eval'` solo en desarrollo, que React necesita) |
  | `style-src`                              | `'self' 'unsafe-inline'`                                                                     |
  | `object-src`                             | `'none'`                                                                                     |
  | `base-uri`                               | `'none'`                                                                                     |
  | `form-action`                            | `'self'`                                                                                     |
  | `frame-ancestors`                        | `'none'`                                                                                     |
  | `default-src`, `connect-src`, `font-src` | `'self'`                                                                                     |
  | `img-src`                                | `'self' blob: data:`                                                                         |

### Por qué

- **Es una app bancaria** (ADR-022): la guía de Next recomienda nonces justo
  para "datos sensibles" y "requisitos que prohíben `'unsafe-inline'`".
- **El shell estático aportaba poco aquí:**
  - todas las páginas con datos dependen de la sesión, así que ya se
    renderizaban por petición detrás del shell;
  - el shell solo adelantaba la pintura del encabezado y de los esqueletos;
  - medido en local con `bun start`, el primer byte tarda unos 3–4 ms (mediana
    de 6 peticiones);
  - los `Suspense` siguen funcionando: el saldo y los movimientos llegan por
    streaming igual que antes.
- **`'unsafe-inline'` en estilos es deliberado**, como en la recomendación de
  "strict CSP" de Google, que se centra en los scripts. Sonner inyecta su CSS en
  tiempo de ejecución sin nonce, y un CSS inyectado no ejecuta código.
- **No se usa `upgrade-insecure-requests`:** el reto se evalúa en
  `http://localhost`, todos los recursos son del mismo origen, y en Vercel HSTS
  ya obliga a usar HTTPS.

### Consecuencias

- **ADR-015 cambia en un punto:** ya no hay shell estático. Siguen igual los
  `Suspense` por sección, los Server Components y `<Activity>` (ADR-028).
- **El build marca todas las rutas como dinámicas (ƒ).** El comprobante aparece
  como ◐ por su parámetro, pero también lleva el nonce; está verificado.
- **Pruebas:**
  - la política: solo scripts con nonce, sin `'unsafe-inline'` ni
    `'unsafe-eval'` en producción;
  - el proxy: el nonce va en la respuesta y en la petición, y cambia en cada
    petición;
  - el matcher: cubre todas las páginas, pero no la API ni los archivos
    estáticos.
- **Fase 9:** un E2E que falle con cualquier violación del CSP en cada pantalla.
- **Hallazgo de ese E2E (2026-12-16):** Zod 4 llama a `Function("")` en su
  primera validación de un objeto, para saber si puede compilar validadores.
  Atrapa el error y sigue sin JIT, pero el navegador registra una violación del
  CSP. La revisión en Chrome no la vio porque su listener se agregó después de
  la carga.
  - **Corrección:** `ZodJitless` en el layout raíz aplica
    `z.config({ jitless: true })` en el navegador antes de cualquier validación.

---

## ADR-030 — E2E con Playwright: un servidor por proyecto, pruebas en serie, WebKit en CI

**Estado:** aceptada (2026-12-16) · **Contexto:** la Fase 9 pide E2E sobre el
build de producción, en escritorio y en móvil (WebKit ≈ Safari de iPhone),
además del CSP de ADR-029.

### Decisión

- **Playwright contra `bun run start`** (build de producción), como recomienda
  la guía de Next. `bun run test:e2e` construye y corre las pruebas.
- **Un servidor por proyecto, cada uno en su puerto:** `desktop-chrome` en 3210,
  `mobile-chrome` (Pixel 7) en 3211 y `mobile-safari` (iPhone 14) en 3212.
  - **Por qué:** la base de datos vive en memoria (ADR-005) y el límite de login
    es por servidor. Fuera de Vercel, ese límite junta todas las peticiones en
    un solo bucket de 20 por minuto (G11).
  - **Un solo servidor** mezclaría las transferencias de un proyecto con las de
    otro y agotaría el límite.
  - **Con uno por proyecto,** cada proyecto empieza con los datos semilla y su
    propio límite.
- **En serie dentro de cada proyecto** (`workers: 1`): las pruebas comparten el
  estado de ese servidor. Los saldos se comparan contra `/api/me` antes y
  después, no contra números fijos, así que el orden no importa.
- **Escenarios forzados** con `page.route`, que agrega el header
  `x-mock-scenario` (ADR-014, ADR-035).
- **Un fixture automático** (`guard`) hace fallar cualquier prueba con una
  violación del CSP o un error de JavaScript sin atrapar.
- **`SESSION_SECRET` desechable por corrida:** producción no arranca sin uno, y
  nunca es el secreto real.
- **Una sesión por cuenta, creada una vez por proyecto** (`auth.setup.ts`,
  guardada con `storageState`):
  - **Por qué:** con la suite completa, cada proyecto hacía unos 24 logins por
    minuto. El límite de 20 por minuto (G2) los frenaba, con razón.
  - **`signIn(cuenta)`** reutiliza la sesión guardada.
  - **`signInWithForm`** queda para las pruebas cuyo tema es el login. Lo usa
    también el logout, que revoca su propia sesión y no debe tocar la
    compartida.
  - **No se relaja el límite para las pruebas:** las pruebas se adaptan a la
    app.

### WebKit solo en CI

- **En la máquina de desarrollo no corre:** Smart App Control (ADR-019) bloquea
  las DLL sin firmar de WebKit; Playwright reporta que "faltan" aunque están en
  disco. Chromium sí corre, porque está firmado.
- **Por eso, en local:** `desktop-chrome` y `mobile-chrome`, que cubre el diseño
  móvil.
- **En CI (Linux):** se suma `mobile-safari`, con WebKit real. `E2E_WEBKIT=1` lo
  fuerza en cualquier máquina que sí pueda correrlo.
- **Alternativas descartadas:**
  - apagar Smart App Control: es irreversible sin reinstalar Windows;
  - quitar WebKit: el reto es móvil, y Safari de iPhone es justo el navegador
    que más difiere.

### Consecuencias

- La suite tarda más que en paralelo, pero es determinista.
- **Hallazgo de WebKit en CI:** el login no se sostenía en Safari al correr el
  build de producción en `http://localhost`, que es como se evaluará el reto.
  - **Causa:** la cookie de sesión era `Secure` en producción, y WebKit descarta
    una cookie `Secure` en `http://localhost`; Chrome la acepta.
  - **Corrección:** se sigue marcando `Secure` en producción, salvo cuando el
    `Host` es de esta misma máquina (`localhost`, `*.localhost`, `127.0.0.1`,
    `[::1]`), que no sale a la red. Los hosts de Vercel nunca lo son.
  - **El host se lee del header `Host`:** `request.nextUrl.host` en `next start`
    dice `localhost` aunque el cliente mande otro.
  - **Un `Host` falsificado no es un riesgo:** solo cambiaría la cookie del
    propio atacante, porque el navegador de una víctima manda el host real.
  - **Verificado en el build de producción:** sin `Secure` con
    `Host: localhost`, y con `Secure` con otro host, tanto en la API como en las
    páginas.
- **Hallazgo de accesibilidad:** `a11y.spec` encontró que en escritorio el botón
  de salir decía "Salir" mientras su `aria-label` era "Cerrar sesión". Eso viola
  WCAG 2.5.3 (Label in Name): quien usa control por voz y dice lo que ve no lo
  encuentra.
  - **Corrección:** el texto "Cerrar sesión" es el nombre. Está oculto a la
    vista en pantallas chicas (solo el ícono), visible desde `sm`, y el botón ya
    no tiene `aria-label`.
- Los E2E ya encontraron un error real en su primera corrida: la violación del
  CSP de Zod (ADR-029).

---

## ADR-031 — El foco va al título de la página después de cada navegación

**Estado:** aceptada (2026-12-16) · **Contexto:** revisión de accesibilidad de
la Fase 10 (#44).

### Problema, medido

- **Una prueba E2E midió dónde queda el foco** al pasar del inicio al
  formulario, de ahí al resumen y luego al comprobante: siempre en `<body>`.
- **Por qué:** el elemento que se activó, como "Continuar" o "Enviar",
  desaparece de la vista. La página anterior queda oculta en `<Activity>`
  (ADR-028).
- **Efecto:** quien usa teclado o lector de pantalla vuelve al principio del
  documento y pierde su lugar (WCAG 2.4.3, orden del foco).
- **Lo que ya hace Next:** anuncia el título de la nueva página (route
  announcer), pero no mueve el foco.

### Decisión

`PageHeading` (`shared/ui/page-heading.tsx`) es el `<h1>` de cada página. Al
llegar por una navegación de cliente (un paso, un enlace, Atrás), toma el foco
con `tabIndex={-1}`. Reglas:

- **No en la primera carga de un documento:** el navegador empieza arriba, como
  se espera.
- **Nunca roba el foco:** solo lo toma si estaba perdido, es decir en `<body>` o
  en un elemento que ya no es visible. Ese segundo caso es el botón de la página
  que quedó oculta en `<Activity>`, del que el navegador mueve el foco después.
- **Atrás queda cubierto:** las páginas guardadas en `<Activity>` vuelven a
  correr el efecto al mostrarse.

### Alternativas descartadas

- **Enfocar `<main>`:** se lee todo el contenido en lugar del título.
- **Solo el anuncio de Next:** anuncia la página, pero el foco queda al
  principio del documento.

### Verificado

- **`e2e/focus.spec.ts`:** el título tiene el foco en cada paso, también después
  de Atrás, y un documento nuevo conserva el punto de inicio del navegador.
- **5 pruebas unitarias.**

---

## ADR-032 — Dos microinteracciones, solo con CSS, y un fundido con movimiento reducido

**Estado:** aceptada (2026-12-16) · **Contexto:** Fase 10 (#46). El plan pide
"microinteracciones sobrias".

### Qué se anima y por qué

| Dónde                                                            | Para qué                                                                                                    | Cómo                                                                                                  |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| **El contenido de cada paso** (formulario, resumen, comprobante) | Evitar un cambio brusco: el contenido nuevo entra; el título y los pasos no se mueven, así se ve qué cambió | `opacity` 0 → 1 y `translateY(6px)` → 0, 250 ms, `--ease-out`                                         |
| **La marca de éxito del comprobante**                            | Confirmar que el envío terminó. Ocurre una vez por envío, así que admite algo de gusto                      | El círculo entra desde `scale(0.95)` (nunca desde 0); la palomita se dibuja en 300 ms, 150 ms después |

### Qué no se anima, a propósito

- **Saldo, montos y movimientos:** son datos que la persona lee; no se mueven
  por estilo.
- **Botones, enlaces y la lista de contactos:** se usan decenas de veces; basta
  el cambio de color que ya tienen.
- **Toasts y avisos:** Sonner ya trae su propia transición.

### Cómo

- **Solo CSS:** `@keyframes` y tokens `--animate-*` en el `@theme` de
  `globals.css`, con las curvas y duraciones que ya existían. Sin librería y sin
  JavaScript: corre fuera del hilo principal y no choca con la CSP.
- **Solo `opacity` y `transform`** (y `stroke-dashoffset` en el trazo del SVG):
  ninguna propiedad provoca reflujo.
- **Con `prefers-reduced-motion: reduce`:** el contenido y la marca solo
  aparecen con un fundido de 150 ms, sin moverse, escalar ni dibujarse. Es
  "menos movimiento", no "ninguna señal": el cambio sigue siendo legible.

### Verificado

- **`e2e/motion.spec.ts`** emula ambas preferencias y lee la animación
  calculada: `step-in` y `check-draw` sin preferencia; `fade-in` de 150 ms y
  ningún trazo con `reduce`.
- **axe** sigue sin hallazgos. **Hallazgo en CI:** la primera corrida midió el
  contraste del estado "Completada" del comprobante a mitad del fundido, todavía
  semitransparente, y falló. En reposo ese contraste pasa. Ahora
  `expectAccessible` espera a que terminen las animaciones finitas antes de
  correr axe; las infinitas (spinner, skeleton) no se esperan.
- **Captura del comprobante:** el estado final es idéntico al ícono anterior.

---

## ADR-033 — Revisión del bundle y de las dependencias

**Estado:** aceptada (2026-12-16) · **Contexto:** Fase 10 (#47).

### Medido (`next build`, `.next/diagnostics/route-bundle-stats.json`, gzip)

| Ruta                            | JS de primera carga |
| ------------------------------- | ------------------- |
| `/`, 404                        | 199 KB              |
| `/login`                        | 205 KB              |
| `/home`, comprobante            | 210 KB              |
| `/transfer`, `/transfer/review` | 217 KB              |

- **La base común (~199 KB) es casi todo el total:** React DOM (72 KB), el
  router de Next (segmentos y prefetch, 51 KB), Zod (30 KB) y Sonner (9 KB). Lo
  propio de cada ruta suma 18 KB o menos.
- **Zod se queda en el cliente a propósito:** `shared/api/client.ts` valida cada
  respuesta contra los contratos y el login valida su formulario. Quitarlo
  dejaría pasar respuestas mal formadas a la UI.
- **Ningún código del servidor llega al cliente:** se buscó en los chunks
  `SESSION_SECRET`, `createHmac`, `scrypt`, `timingSafeEqual`, la mock DB, las
  cuentas y los escenarios. Cero coincidencias; `server-only` hace su trabajo.

### Dependencias

- **Cada una se buscó en el código.** Las que no aparecen en un `import` tienen
  un uso indirecto: los peers de Testing Library, `jest-environment-jsdom`
  (`testEnvironment`), `@tailwindcss/turbopack` (`next.config.ts`), `prettier`
  (scripts) y los `@types/*`.
- **Sobraba `ts-node`, y se quitó.** Jest 30 carga `jest.config.ts` con el
  soporte nativo de TypeScript de Node (`process.features.typescript`) y solo
  recurre a `ts-node` si falla. Se comprobó corriendo Jest sin el paquete. El
  README ya pide Node 24.15+, y la CI usa Node 24.

### Descartado

- **`zod/mini`** ahorraría parte de los 30 KB, pero obliga a reescribir todos
  los contratos al final del reto. Queda en "qué haría diferente".

---

## ADR-034 — Login con contraseña y correos acordes al nombre en las cuentas demo

**Estado:** aceptada (2026-12-16) · **Contexto:** Fase 12 (#81), revisión del
proyecto. Actualiza el supuesto S7 de ADR-020.

### Contexto

En la revisión se vieron dos problemas. Las cuentas demo tenían correos que no
correspondían a su nombre: `demo@wallet.test` era Ana López. Y se entraba sin
contraseña, algo que en una app bancaria no tiene sentido, aunque los datos sean
de prueba.

### Decisión

- **Correo con la forma `nombre.apellido@wallet.test`:** `ana.lopez@`,
  `mariana.ortiz@`, `carlos.mendez@`, etc. El dominio sigue siendo `.test`
  (S12).
- **Contraseña obligatoria.** Las cuentas demo comparten una contraseña,
  `Demo1234!`, que aparece en la pantalla de login y en el README. Quien revisa
  el reto la necesita, y una contraseña distinta por cuenta no aporta nada.
- **Guardada con hash, nunca en texto.** Se usa scrypt de `node:crypto`
  (N=16384, r=8, p=1, sal aleatoria de 16 bytes), en formato
  `scrypt$N$r$p$sal$hash`. La comparación usa `timingSafeEqual`.
- **No revela si la cuenta existe (G3).** Si el identificador no existe, se
  compara contra un hash señuelo, así que la respuesta tarda lo mismo. El
  mensaje es el mismo en los dos casos: "correo, celular o contraseña
  incorrectos".
- **El límite por identificador cuenta las contraseñas incorrectas:** 5 cada 15
  minutos (S18). Antes solo contaba identificadores inexistentes, porque sin
  contraseña no había nada que adivinar.

### Alternativas

- **bcrypt o argon2:** son dependencias con binarios nativos, y Smart App
  Control de Windows bloquea los que no están firmados. scrypt viene en Node.
- **Un OTP por SMS:** pide un proveedor externo. Queda en "qué haría diferente".

### Consecuencias

- La contraseña es pública porque las cuentas son de prueba. En un producto real
  cada persona tendría la suya, con registro y recuperación.
- Bloquear una cuenta tras 5 intentos fallidos deja que un tercero la bloquee 15
  minutos. Es el equilibrio habitual entre adivinar contraseñas y negar el
  servicio.

---

## ADR-035 — Selector de escenario en la revisión, visible también en producción

**Estado:** aceptada (2026-12-16) · **Contexto:** Fase 12 (#82), revisión del
proyecto. Modifica ADR-014.

### Contexto

En la revisión se pidió que todos los errores de la confirmación se puedan
probar fácil, con cualquier cuenta. Hasta ahora el resultado era aleatorio (60 %
éxito) y solo se podía forzar con un header, y únicamente con
`MOCK_SCENARIOS_OVERRIDE=true`. Esa variable está apagada en producción, así que
en la URL desplegada había que enviar muchas veces para ver cada error.

### Decisión

- **Un selector "Resultado de la prueba" en la revisión**, con Aleatorio por
  defecto y los cinco escenarios. Es un `<select>` nativo, en un recuadro
  punteado, con la nota "Solo para revisar el reto".
- **El servidor acepta siempre el header `x-mock-scenario`**, pero solo con
  valores de la lista cerrada (`SCENARIOS`, en el contrato que comparten cliente
  y servidor). Un valor desconocido da 400 con un mensaje fijo: el valor nunca
  vuelve en la respuesta. Se elimina `MOCK_SCENARIOS_OVERRIDE`.
- **El escenario elegido decide solo el primer envío.** Si se eligió un error,
  el reintento pide éxito: así se ve también cómo se recupera la app. Con
  Aleatorio, cada envío se sortea.
- **Aleatorio sigue siendo el valor por defecto**, que es lo que pide el reto.

### Por qué es seguro

El header solo decide cómo termina el envío de quien lo manda, con su sesión y
su llave de idempotencia. No toca el saldo de nadie más ni se salta las
validaciones: el monto, el contacto y el saldo se revisan antes de mirar el
escenario. Es el mismo poder que ya tenía cualquiera que reenviara la petición
hasta obtener el resultado que quería.

### Alternativas

- **Mantener el selector oculto en producción:** no resuelve el problema de
  quien revisa la URL desplegada.
- **Una cuenta por escenario:** obliga a cambiar de sesión para cada error, y no
  deja probar el reintento con la misma cuenta.

### Consecuencias

- En un producto real este control no existiría. Aquí es una herramienta de
  revisión y se presenta como tal.
- Las pruebas E2E siguen forzando escenarios con `page.route`, y además hay una
  que usa el selector desde la interfaz.

---

## ADR-036 — Errores conocidos visibles en la app

**Estado:** aceptada (2026-12-16) · **Contexto:** Fase 12 (#83), revisión del
proyecto. Complementa ADR-024.

### Contexto

En la revisión, quien probó la URL de Vercel vio que después de enviar dinero el
saldo del inicio no bajaba y el comprobante salía como "no encontrado". La causa
ya estaba documentada (ADR-024, issue #71): en Vercel, las páginas y la API
corren en instancias distintas, cada una con su memoria. Pero solo estaba en el
README, y quien prueba la app no lo lee antes.

Se decidió no agregar Redis ni Postgres: el reto se evalúa en local y sin base
de datos.

### Decisión

- **Lo que no se corrige se avisa en la app, donde pasa**, con el título "Error
  conocido". La documentación sola no basta.
- **Un aviso en el login y en todas las páginas de la wallet**, solo cuando la
  app corre en Vercel (`VERCEL=1`, que pone la plataforma). En local no aparece,
  porque ahí el error no existe.
- **Una nota en "No encontramos este comprobante"** en Vercel: si se acaba de
  enviar, el envío sí se hizo.
- **`role="status"`, no `alert`:** el aviso está desde que carga la página;
  anunciarlo como urgente en cada pantalla cansaría a quien usa lector de
  pantalla. `Alert` acepta un `role` que reemplaza al que implica el tono.
- **Una sección "Errores conocidos" en el README** con todos, dónde pasan, dónde
  se avisan y por qué no se corrigen. El aviso enlaza a ella.

### Alternativas

- **Una base de datos compartida:** corrige el error en vez de avisarlo, pero
  agrega un servicio externo a un reto que se evalúa en local (ADR-024).
- **Fijar todo en una sola instancia:** Vercel no lo garantiza.

### Consecuencias

- La URL desplegada dice claramente qué esperar, y remite a la evaluación en
  local.
- Errores sin efecto visible para la persona, como la revocación por instancia,
  quedan cubiertos por el aviso general y detallados en el README.

---

## ADR-037 — Correcciones de la auditoría de seguridad

**Estado:** aceptada (2026-12-16) · **Contexto:** Fase 12 (#84). Completa
ADR-022.

### Contexto

Se hizo una auditoría de seguridad de todo el código, solo leyendo el código
fuente: no se probaron servicios desplegados. Dejó dos hallazgos por validar y
varias notas de endurecimiento. Ninguno permite leer ni mover dinero de otra
persona. Aquí se registra qué se corrigió y por qué; lo que no se corrige está
en "Errores conocidos" del README (ADR-036).

### Decisión

**Sesiones (G5):**

- **Revocar una sesión desconocida la guarda como revocada.** Antes, cerrar
  sesión después de un reinicio, o en una instancia que no vio el inicio, no
  guardaba nada; una copia del token seguía sirviendo hasta 2 h. Ahora `revoke`
  recibe los datos del token ya verificado y guarda la entrada.
- **Iniciar sesión revoca la sesión que el navegador ya tenía.** Así, una copia
  vieja del token deja de servir.

**Proxy:**

- **El matcher excluye prefijos exactos:** `/api` y lo que va debajo,
  `_next/static/`, `_next/image` y `favicon.ico`. Antes, una página llamada
  `/apidocs` o una ruta que terminara en `.txt` o `.png` se quedaba sin CSP.
- **Un enlace de otro sitio a `/login?reason=expired` ya no cierra la sesión.**
  Con una sesión viva y `Sec-Fetch-Site: cross-site`, la cookie no se borra. La
  página se muestra igual y no se redirige a `/home`, porque una sesión revocada
  entraría en un ciclo con el DAL. Las redirecciones propias son `same-origin` y
  siguen limpiando la cookie.
- **Se mantiene `Secure` según el Host.** La cookie no lleva `Secure` en
  `localhost` para que Safari la guarde con `bun start` sobre http. Un Host
  falsificado solo cambia la cookie de quien lo falsifica: el navegador de otra
  persona manda el host real. Moverlo a una variable rompería la evaluación
  local en Safari.

**Datos y entradas:**

- **`safeReturnTo` revisa la ruta ya normalizada.** `/.//evil.example` pasaba
  los filtros y `new URL` lo convertía en `//evil.example`: el navegador lo lee
  como otro sitio, y era una redirección abierta después del login.
- **Los movimientos ya no traen el correo ni el celular de la otra persona.** La
  lista solo muestra el nombre; ahora el dominio, el contrato y la API tampoco
  guardan ni envían el identificador (minimización de datos, G6).
- **El limitador de intentos borra las llaves inactivas** una vez por ventana.
  Antes, cada identificador o IP que no volvía a aparecer se quedaba en memoria.
- **`Cache-Control: private, no-store` explícito** en `/home` y `/transfer/*`.
  Next ya lo enviaba en páginas dinámicas; declararlo evita perderlo si una
  página se vuelve cacheable. Un E2E revisa el header.

**Repositorio:**

- `.gitignore` ignora `*.key`, `*.p12` y `*.pfx`.
- Se quita `ignoreScripts` de `package.json`: ni bun ni npm lo leen, y junto a
  `trustedDependencies` confundía.
- El README dice que `bun start` necesita `SESSION_SECRET`.

**No se cambia, con su razón:**

- **Agregar un contacto sin nombre devuelve el nombre real de la cuenta.** Sirve
  para confirmar a quién se envía, como hacen las transferencias bancarias.
  Requiere sesión y tiene límite de 20 por minuto por persona.

### Consecuencias

- En Vercel, la lista de revocadas sigue siendo por instancia (error conocido,
  ADR-036).

---

## ADR-038 — bun como gestor de paquetes y ejecutor de scripts

**Estado:** aceptada (2026-12-16) · **Contexto:** Fase 13 (#89). Registra una
decisión que se tomó al crear el proyecto y no estaba justificada.

### Contexto

El proyecto necesita un gestor de paquetes que:

- instale siempre las mismas versiones, en local, en la CI y en Vercel;
- sea rápido, porque la CI instala en cada push;
- funcione en la máquina de desarrollo, un Windows 11 con Smart App Control
  activado (ver ADR-019).

### Decisión

Se usa **bun 1.3.14** para tres cosas:

1. **Instalar paquetes** con `bun install`. El lockfile, `bun.lock`, es texto y
   se puede revisar en un PR. La CI usa `--frozen-lockfile`: falla si no
   coincide con `package.json`.
2. **Correr scripts** con `bun run` y herramientas con `bunx`.
3. **Auditar dependencias** con `bun audit` (G9 de ADR-022), sin instalar otra
   herramienta.

La versión está fijada en `package.json` (campo `packageManager`). La CI la lee
de ahí (`bun-version-file`).

**bun no es el runtime de la app.** `next` arranca con `#!/usr/bin/env node`,
así que Next.js, Jest y Playwright corren sobre **Node 24**. Por eso se
necesitan los dos. Para las pruebas tampoco se usa `bun test` (ver ADR-019).

### Por qué bun y no otro

- **npm:** viene con Node y no pide instalar nada más. Pero es más lento, y
  `package-lock.json` es un JSON enorme, difícil de revisar en un PR.
- **pnpm:** rápido y estricto con las dependencias; habría sido una buena
  opción. Pide activar Corepack o instalarlo aparte, igual que bun, y no trae
  auditoría con un nivel por entorno tan simple como `bun audit --prod`.
- **yarn:** sin ventaja clara sobre los anteriores para este proyecto.

En la máquina de desarrollo, bun corre con Smart App Control activado. Vercel
detecta `bun.lock` e instala con bun.

### Consecuencias

- Quien evalúa tiene que instalar bun además de Node. `docs/INSTALL.md` explica
  cómo, paso a paso, en Windows, macOS y Linux.
- `npm install` también funcionaría, pero ignora `bun.lock` y podría instalar
  otras versiones. No se recomienda.

---

## ADR-039 — Documentación legible como texto plano

**Estado:** aceptada (2026-12-17) · **Contexto:** Fase 13 (#90 a #93).

### Contexto

La documentación se lee en el editor, como texto, no renderizada en GitHub. Así
era ilegible:

- cada párrafo era una sola línea de cientos de caracteres;
- prettier rellena las tablas hasta que todas las columnas se alinean, y una
  tabla con texto largo llegaba a más de 1,000 caracteres por línea;
- los enlaces a los ADR llevaban anclas larguísimas, como
  `(DECISIONS.md#adr-024--datos-mock-en-memoria-...)`.

### Decisión

- **Prosa cortada a 80 columnas.** Prettier lo hace solo en los `.md`
  (`proseWrap: "always"`, `printWidth: 80`), así que no depende de quién
  escriba.
- **Listas en lugar de tablas anchas.** Una tabla se queda solo si cabe en 80
  columnas.
- **Procedimientos como pasos numerados** y comandos en bloques de código.
- **Los ADR se citan por número** ("ADR-024"), sin enlace. El índice de
  `DECISIONS.md` lleva a cada uno.
- **Secciones cortas, con un índice numerado al inicio** del README.

### Alternativas

- **Un sitio HTML de documentación:** se lee bien, pero no en el editor, y
  agrega una herramienta más.
- **Dejar que GitHub lo renderice:** no resuelve la lectura en el editor.

### Consecuencias

- Los diffs de la documentación muestran más líneas cambiadas cuando se edita un
  párrafo, porque prettier lo vuelve a cortar.
- En GitHub se pierden los enlaces directos a cada ADR desde el README.

---

## Casos límite considerados

Cada caso tiene al menos una prueba. Entre paréntesis, dónde está.

### Dinero

- **Centavos enteros, nunca `float`:** `0.1 + 0.2` da exactamente `0.30`
  (`domain/money`).
- **Los límites, al centavo:**
  - gastar exactamente todo el saldo se acepta; un centavo más se rechaza;
  - el tope por envío ($50,000.00) se acepta exacto; un centavo más se rechaza;
  - el monto más grande representable se acepta; uno más se rechaza
    (`domain/money`, `domain/transfer`).
- **Monto cero o vacío:** se rechaza en el formulario y en la API ("mayor que
  cero").
- **Captura del monto:** solo se aceptan dígitos y un punto decimal, con formato
  es-MX al escribir (`amount-mask`).

### Reglas de negocio

- **Saldo suficiente, verificado dos veces:** al validar y al liquidar. Si otro
  envío gastó el saldo mientras tanto, se vuelve a revisar (`server/services`).
- **El cliente no es de fiar:** la API rechaza montos mayores que el saldo
  aunque el cliente se salte la validación (`app/api/transfers`).
- **Enviarse dinero a uno mismo:** el servidor lo rechaza, porque es quien
  conoce la cuenta.
- **Destinatario obligatorio,** y un contacto nuevo se valida antes de
  guardarse.

### Envío y red

- **Doble clic o reintento:** la misma idempotency key cobra una sola vez,
  incluso con peticiones concurrentes. La misma key con otro monto o
  destinatario se rechaza (ADR-012).
- **Error de red:** reintentar es seguro y cobra una vez.
- **Timeout:** no significa que el envío falló. Antes de permitir otro envío, la
  app verifica si se hizo; si se hizo, muestra el comprobante (ADR-027,
  `e2e/confirmation`).
- **Fondos insuficientes en la confirmación:** no se cobra, se muestra el saldo
  actual y se puede editar el monto.
- **Error desconocido:** muestra un código de soporte y no cobra nada.
- **Un escenario forzado que no existe:** la API responde 400 en lugar de fingir
  éxito.
- **Sin conexión:** un aviso aparece mientras el navegador está offline
  (`offline-notice`).
- **Abuso:** 429 con `Retry-After` después de 30 envíos o 20 contactos nuevos
  por minuto, antes de cobrar (G2).

### Sesión y datos ajenos

- **Cookie falsificada o malformada:** cuenta como "sin sesión", nunca como un
  500 (`proxy`, `session-token`).
- **Sesión inactiva:** se envía al login con el motivo, se borra la cookie y no
  se forma un bucle de redirecciones (G4).
- **Logout:** Atrás o una visita directa terminan en el login; el HTML anterior
  no queda en el documento (G7, `e2e/auth`).
- **El login no revela si una cuenta existe.**
- **Folio de otra persona:** recibe la misma respuesta que un folio inexistente
  (ADR-022).
- **Los ids de otra cuenta** no se filtran en los ids de contacto.
- **El borrador es de quien lo empezó:** al cambiar de cuenta en la misma
  pestaña empieza vacío, y al salir se borra (`draft`).

### Navegación y estado

- **Recargar a mitad del flujo:** el borrador sobrevive (`sessionStorage`) y el
  comprobante se vuelve a leer del servidor.
- **Volver a una página guardada en `<Activity>`:** el saldo y los movimientos
  se piden de nuevo; el formulario conserva lo escrito (ADR-028).
- **Llegar sin sesión a una página interna:** se va al login y, después de
  entrar, de vuelta a donde iba.
- **Foco:** después de cada navegación queda en el título, no en `<body>`
  (ADR-031).

---

## Qué haría diferente con más tiempo

### En el producto

- **Backend real con base de datos transaccional** (PostgreSQL): el saldo y el
  movimiento en una sola transacción, con bloqueo por cuenta. Hoy la DB en
  memoria lo resuelve en un solo proceso; por eso la demo en Vercel es solo un
  adelanto (ADR-024).
- **Estado compartido entre instancias** (Redis): rate limit global, sesiones y
  llaves de idempotencia con TTL.
- **Autenticación real:** contraseña o passkey, OTP por SMS y confirmación
  reforzada de envíos grandes. Además, detección de fraude.
- **Contract tests** entre la UI y la API: los contratos Zod ya son compartidos,
  pero un backend separado necesitaría verificarlos en CI.
- **Observabilidad:** los logs de auditoría ya llevan `requestId`; faltan
  métricas, trazas (OpenTelemetry) y alertas.
- **Feature flags** para encender reglas nuevas (por ejemplo, límites diarios)
  sin desplegar.
- **i18n:** el texto ya vive en `domain/messages.ts`, así que extraerlo a
  catálogos sería directo.
- **Storybook** para el design system, en lugar de la vitrina `/design-system`.
- **`zod/mini` en el cliente,** para bajar parte de los 30 KB de Zod (ADR-033).

### En el proceso

- **E2E desde el primer flujo, no en la Fase 9.** El `guard` de Playwright
  encontró errores que llevaban fases ahí sin que nadie los viera: Zod violando
  la CSP, React #419 en el comprobante inexistente, la cookie `Secure` que
  Safari descartaba en `localhost`.
- **Safari antes.** El problema de la cookie solo apareció cuando WebKit corrió
  en CI. En Windows, Smart App Control no deja correrlo en local (ADR-030).
- **Accesibilidad del foco desde el diseño.** La pérdida de foco entre pasos
  (ADR-031) se midió hasta la Fase 10; habría sido más barato resolverla con el
  primer paso del flujo.
- **El gate debe impedir el commit, no solo avisar.** Dos veces entró un commit
  con el gate fallando: un error de lint en la Fase 9 y una prueba en el arreglo
  del PR #79. Las dos veces se corrigió en el commit siguiente, antes de
  mergear. Un hook `pre-commit` lo evitaría.
