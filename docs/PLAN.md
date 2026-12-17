# Plan de trabajo — Mini Wallet (Spin Web Challenge)

> Plan incremental. **Cada fase es un checkpoint**: se implementa, se verifica
> (lint + typecheck + tests + revisión manual) y se cierra con **uno o más
> commits significativos**. No se avanza a la siguiente fase hasta que la actual
> esté en verde. Marca cada casilla `[x]` al completarla. Este archivo es el
> tablero de control del challenge. **Pasos pequeños:** cada casilla (o grupo
> mínimo de casillas) es un commit propio, verificado y documentado. Nunca se
> implementa una fase completa de un jalón. **Idioma:** interfaz y docs en
> español (es-MX), código en inglés. Ver [ADR-001](../DECISIONS.md).
>
> **Supuestos:** todo supuesto que no venga del enunciado (país, moneda,
> límites, formatos) se justifica en
> [ADR-020](../DECISIONS.md#adr-020--supuestos-de-alcance-una-wallet-para-el-mercado-mexicano)
> en el mismo commit que lo introduce.

---

## 0. Diagnóstico del proyecto actual

| Aspecto                    | Estado                             | Implicación                                                                                                                                         |
| -------------------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js                    | **16.5.2** (App Router)            | `middleware` ahora se llama **`proxy.ts`**; `cookies()` es async; `catchError` (next/error) disponible; `LayoutProps`/`PageProps` globales tipados. |
| `cacheComponents: true`    | Activado                           | Leer `cookies()` fuera de `<Suspense>` es **error de build**. Toda UI autenticada debe vivir detrás de un boundary. Shell estático + streaming.     |
| `partialPrefetching: true` | Activado                           | Un App Shell por ruta; rutas con sesión se cachean por sesión en cliente.                                                                           |
| React                      | 19.3                               | `useActionState`, `useFormStatus`, `use()`, Context como provider (`<Ctx value>`).                                                                  |
| Tailwind                   | v4 (CSS-first, `@theme`)           | Design tokens se definen en CSS, no en `tailwind.config`.                                                                                           |
| Gestor de paquetes         | **bun** (`bun.lock`)               | Usar `bun add`, `bun run`. Node 24.17. Tests unitarios con Jest + `next/jest` (ADR-019).                                                            |
| TS                         | `strict`                           | Endurecer más (ver Fase 1).                                                                                                                         |
| Código                     | Plantilla vacía de create-next-app | Todo por construir. Rama actual `master`.                                                                                                           |

**Contexto de negocio a explotar:** Spin (by OXXO) es una fintech mexicana →
**MXN, locale `es-MX`, teléfonos MX de 10 dígitos (+52)**, zona horaria
`America/Mexico_City`. Usar esto muestra criterio de producto. ⚠️ No usar
logo/marca de Spin: identidad propia ("Mini Wallet").

**El reto dice "challenge de mobile"** → diseño **mobile-first**, objetivos
táctiles de 44px, `inputMode="decimal"`, safe-areas.

---

## 1. Lo que el texto resalta y cómo lo cubrimos (matriz de evaluación)

| Lo que valoran                                                          | Cómo lo demostramos                                                                                                                                                                                                                                                            | Fase       |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| **TypeScript con intención** (modelos de dominio, sin `any`, contratos) | Capa `domain/` pura; tipos _branded_ (`Cents`, `UserId`, `TransferId`); uniones discriminadas para estados y errores; `Result<T,E>`; Zod en fronteras con `z.infer`; contratos API compartidos; `noUncheckedIndexedAccess`, ESLint `no-explicit-any: error`.                   | 1, 2       |
| **Composición React**                                                   | Primitivas del design system + componentes de feature; hooks (`useTransferSubmission`, `useAmountInput`); renderizado condicional por `switch` exhaustivo sobre uniones.                                                                                                       | 3, 6, 7, 8 |
| **Renderizados SSR/CSR/Server Actions**                                 | Login = **Server Action** + `useActionState` (progressive enhancement). Home = **SSR streaming** (RSC + Suspense). Confirmación = **CSR** con `fetch` a Route Handler (control real de timeout/red). Comprobante = **SSR** por id (refresh-safe). Justificado en DECISIONS.md. | 5–8        |
| **API Routes**                                                          | `/api/me`, `/api/transactions`, `/api/contacts`, `/api/transfers`, `/api/transfers/[key]` con errores **RFC 9457 (problem+json)**.                                                                                                                                             | 4          |
| **Reglas de negocio en el lugar correcto**                              | `domain/transfer/rules.ts` pura → usada en **cliente (UX)** y **servidor (autoridad)**. El servidor re-valida saldo al confirmar (condición de carrera).                                                                                                                       | 2, 4       |
| **Manejo de errores, no solo happy path**                               | 5 escenarios aleatorios + forzables; reintento con **idempotency key**; timeout que **verifica estado** antes de reintentar.                                                                                                                                                   | 4, 8       |
| **Escalabilidad (millones de usuarios)**                                | Servidor stateless, idempotencia, paginación por cursor, nada de caché para saldo, separación por features, request-id para trazabilidad.                                                                                                                                      | 4, 10      |
| **Testing unitario**                                                    | Jest (`next/jest`) + Testing Library + MSW: reglas, dinero, schemas, hooks, componentes críticos.                                                                                                                                                                              | 2–8        |
| **E2E**                                                                 | Playwright (justificado): desktop + mobile (WebKit), escenarios forzados deterministas, axe a11y.                                                                                                                                                                              | 9          |
| **Pragmatismo**                                                         | Nada de Redux; Zustand solo para el borrador de transferencia; sin caché donde no aporta.                                                                                                                                                                                      | todas      |
| **Docs**                                                                | README, DECISIONS.md (ADRs), AI_USAGE.md, tiempo invertido.                                                                                                                                                                                                                    | 11         |

---

## 1.1 Trazabilidad: cada requisito del enunciado → dónde se cumple

Auditoría del 2026-12-16, al cerrar la Fase 6. Se revisa en cada PR: ningún
requisito puede quedar sin fase asignada.

| Requisito del enunciado                                                            | Dónde                                                                                | Estado              |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------- |
| **Login:** formulario con teléfono o email                                         | Fase 5 · `features/auth`, `domain/identity`                                          | ✅                  |
| Login: validación de formato y campos requeridos                                   | Fase 5 · `loginSchema` (cliente y Server Action)                                     | ✅                  |
| Login: estados de carga y error simulado                                           | Fase 5 · `useFormStatus`, cuenta `down@`                                             | ✅                  |
| Login: persistencia de sesión mockeada                                             | Fase 5 · cookie firmada `httpOnly`                                                   | ✅                  |
| Login: navegación al Home tras el éxito                                            | Fase 5 · `redirect` en la Server Action                                              | ✅                  |
| **Home:** saldo y nombre del usuario                                               | Fase 6 · `BalanceCard`, `Greeting`                                                   | ✅                  |
| Home: lista de movimientos recientes                                               | Fase 6 · `TransactionList`                                                           | ✅                  |
| Home: estados de carga, vacío y error                                              | Fase 6 · skeletons, `TransactionsEmpty`, `SectionErrorBoundary`                      | ✅                  |
| Home: botón para iniciar una transacción                                           | Fase 6 · "Enviar dinero"                                                             | ✅                  |
| Home: diseño responsivo                                                            | Fase 6 (layout móvil primero) · se verifica en la Fase 9 (E2E en iPhone)             | ⚠️ pendiente de E2E |
| **Transacción:** ingresar monto                                                    | Fase 7 · `TransferForm`                                                              | ✅                  |
| Transacción: contacto favorito o nuevo, guardado (mock)                            | Fase 7 · `RecipientPicker` + `NewContactForm` (S20)                                  | ✅                  |
| Transacción: resumen antes de confirmar                                            | Fase 7 · `/transfer/review`                                                          | ✅                  |
| Transacción: confirmar con respuesta mockeada                                      | Fase 8 · "Enviar" en `/transfer/review` con `useTransferSubmission` (ADR-027)        | ✅                  |
| Transacción: comprobante o pantalla de éxito                                       | Fase 8 · `/transfer/receipt/[transferId]`, renderizado en el servidor                | ✅                  |
| **Reglas:** monto > 0, saldo suficiente, destinatario obligatorio                  | Fase 2 (dominio) + Fase 4 (servidor, autoridad) + Fase 7 (UI, `checkTransferForm`)   | ✅                  |
| **Confirmación aleatoria:** éxito, red con reintento, fondos, timeout, desconocido | Fase 4 (servidor, ADR-014) · Fase 8 (UI: `TransferResult`, ADR-027)                  | ✅                  |
| Next.js + TypeScript                                                               | Fase 1                                                                               | ✅                  |
| Rendering SSR, CSR o mixto, justificado                                            | ADR-015                                                                              | ✅                  |
| Pages o App Router, justificado                                                    | ADR-023                                                                              | ✅                  |
| Estado a elección, justificado                                                     | ADR-015 (servidor) · ADR-025 (borrador con Zustand, un store por provider)           | ✅                  |
| Servicios con API Routes y datos mock                                              | Fase 4 · ADR-007                                                                     | ✅                  |
| Tests unitarios de validaciones, hooks y componentes críticos                      | Validaciones y componentes ✅ · hooks: `useTransferSubmission` ✅ (ADR-027, sin MSW) | ✅                  |
| E2E con Playwright, justificado                                                    | Fase 9 · se justifica en un ADR de la Fase 9                                         | ⏳                  |
| README con instrucciones, librerías y limitaciones                                 | Se actualiza en cada fase · la versión final, en la Fase 11                          | ⏳                  |
| DECISIONS: estructura, UI vs. lógica, edge cases, qué haría diferente              | ADR-001 a ADR-023 · las secciones de edge cases y "con más tiempo", en la Fase 11    | ⏳                  |
| AI_USAGE.md                                                                        | Fase 11 (la bitácora se lleva en PROGRESS)                                           | ⏳                  |
| Tiempo real invertido, en el README                                                | Fase 11                                                                              | ⏳                  |
| Datos mock que funcionan al levantar el proyecto en local                          | ADR-024: un solo proceso, sin base de datos                                          | ✅                  |
| **Contexto de app financiera con millones de usuarios:** seguridad y escalabilidad | ADR-022 (modelo de seguridad) · Fase 8.5                                             | ⏳                  |

---

## 2. Decisiones de arquitectura (resumen; se detallan en DECISIONS.md)

### 2.1 Estructura (`src/`, organización por feature + capas)

> El árbol de abajo es el plan original. El mapa vigente, archivo por archivo,
> está en [`docs/ARCHITECTURE.md`](ARCHITECTURE.md), y las reglas (un componente
> por archivo, tipos en `*.types.ts`, sin barrels) en
> [ADR-021](../DECISIONS.md#adr-021--estructura-del-proyecto-según-nextjs-capas-un-componente-por-archivo-y-tipos-separados).

```
src/
  app/                          # Solo routing/composición. Nada de lógica de negocio.
    layout.tsx                  # <html lang="es-MX">, fuentes, Toaster
    page.tsx                    # redirect → /home
    not-found.tsx · global-error.tsx
    (public)/login/page.tsx
    (wallet)/layout.tsx         # AppShell; usuario en <Suspense>
    (wallet)/home/page.tsx
    (wallet)/transfer/layout.tsx          # TransferDraftProvider (store por request)
    (wallet)/transfer/page.tsx            # Paso 1: monto + destinatario
    (wallet)/transfer/review/page.tsx     # Paso 2: resumen + confirmar + resultado
    (wallet)/transfer/receipt/[transferId]/page.tsx  # Comprobante SSR
    api/me/route.ts
    api/transactions/route.ts
    api/contacts/route.ts
    api/transfers/route.ts
    api/transfers/[idempotencyKey]/route.ts
  proxy.ts                      # Redirect optimista sin cookie → /login
  domain/                       # TS puro: sin React, sin Next. 100% testeable.
    shared/result.ts · brand.types.ts · ids.ts
    money/money.ts              # Cents, parseAmount, format
    identity/identifier.ts      # email | teléfono MX, normalización
    messages.ts                 # textos en español por código de error
    user.types.ts · contact.types.ts · transaction.types.ts
    transfer/rules.ts · transfer/errors.ts
  server/                       # 'server-only'
    env.ts                      # variables de entorno validadas con Zod
    session.ts · dal.ts (verifySession, getCurrentUser)
    db/mock-db.ts · db/seed.ts  # singleton en globalThis (sobrevive HMR)
    repositories/*.ts           # interfaces + impl. in-memory
    services/auth.ts · wallet.ts · contacts.ts · transfers.ts
    mock/scenarios.ts · mock/latency.ts
    http/problem.ts · http/with-session.ts · http/request-id.ts
  features/
    auth/      components/ · actions/login.ts · schemas.ts
    wallet/    components/ (BalanceCard, TransactionList, TransactionItem, *State)
    transfer/  components/ · hooks/ · store/ · api.ts
  shared/
    ui/        # Design system (primitivas)
    lib/       cn.ts · format.ts · api-client.ts
  test/        setup.ts · factories.ts · msw/
e2e/           *.spec.ts · fixtures.ts
```

Reglas de dependencia (forzadas con ESLint `no-restricted-imports`): `domain` ←
no importa nada · `server` ← domain · `features` ← domain, shared, (server solo
en Server Components/Actions) · `app` ← todo · **cliente nunca importa
`server/`** (garantizado por `server-only`).

### 2.2 Rendering por pantalla

| Pantalla            | Estrategia                                                                                 | Por qué                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Login               | Shell **estático** + Server Action                                                         | No depende de datos; funciona sin JS; cookie httpOnly se setea en el servidor.                                        |
| Home                | **SSR streaming**: header/skeleton en shell, datos en `<Suspense>`                         | Lee sesión (obligatorio en Suspense con cacheComponents); el usuario ve estructura al instante; saldo siempre fresco. |
| Nueva transferencia | Client Component (formulario interactivo) con datos iniciales (saldo, favoritos) desde RSC | Interactividad alta; validación instantánea.                                                                          |
| Confirmación        | **CSR** → `POST /api/transfers` con `AbortController`                                      | Timeout y error de red son fenómenos del cliente; solo se simulan de forma honesta con un `fetch` real.               |
| Comprobante         | **SSR** por `transferId`                                                                   | Recargable, compartible, no depende del estado del cliente.                                                           |

### 2.3 Estado

- **Estado de servidor** (usuario, saldo, movimientos, contactos): vive en el
  servidor y llega por RSC. **No se duplica en un store global.** Tras
  transferir: `router.refresh()`.
- **Estado del flujo** (borrador de transferencia): **Zustand** +
  `persist(sessionStorage)` creado **por provider** (no singleton de módulo →
  evita compartir estado entre requests en SSR). Justificación: sobrevive a
  navegación entre pasos y refresh, selectores evitan re-renders, testeable
  fuera de React. Context+useReducer sería suficiente pero sin persistencia;
  Redux es sobre-ingeniería.
- **Estado de envío**: máquina de estados con `useReducer` dentro de
  `useTransferSubmission` (`idle → submitting → slow → success | failed(kind)`).

### 2.4 Dinero

Siempre **enteros en centavos** (`Cents` branded). Parseo desde string
(`"1,234.50"` → `123450`) sin `parseFloat * 100`. Formato con
`Intl.NumberFormat('es-MX', { currency: 'MXN' })` y `tabular-nums`.

### 2.5 Escenarios de confirmación

`server/mock/scenarios.ts`: selector con pesos (éxito 60 %, red 10 %, fondos 10
%, timeout 10 %, desconocido 10 %), **inyectable** (RNG configurable) y
**forzable** con header `x-mock-scenario` solo si `MOCK_SCENARIOS_OVERRIDE=true`
(dev/test). Así los tests E2E son deterministas.

| Escenario            | Servidor                                                     | Cliente                                                                                                                                                             |
| -------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Éxito                | 201 + transferencia + nuevo saldo                            | Comprobante; limpia borrador; `router.refresh()`                                                                                                                    |
| Error de red         | 503 `NETWORK_ERROR` (y `TypeError` real de fetch si offline) | "Reintentar" **con la misma idempotency key**                                                                                                                       |
| Fondos insuficientes | 422 `INSUFFICIENT_FUNDS` (también si el saldo real cambió)   | Mensaje descriptivo con saldo actual + "Editar monto"                                                                                                               |
| Timeout              | Responde tras ~15 s                                          | A los 3 s: "Está tardando más de lo normal"; a los 10 s aborta → **"Verificar estado"** (`GET /api/transfers/:key`) antes de permitir reintento — evita doble cargo |
| Desconocido          | 500 genérico                                                 | Fallback genérico + código de soporte (`requestId`)                                                                                                                 |

### 2.6 Sesión (mock)

Cookie `httpOnly`, `SameSite=Lax`, `Secure` en prod, firmada (HMAC con Web
Crypto o `iron-session`). `proxy.ts` hace chequeo **optimista**; la autorización
real vive en el **DAL** (`verifySession`) llamado en cada Route Handler/Server
Action. `returnTo` validado (solo rutas relativas → sin open redirect). Route
Handlers que mutan validan el header `Origin`.

---

## 3. Fases (checkpoints)

Convención de commits: **Conventional Commits** (`feat:`, `fix:`, `test:`,
`chore:`, `docs:`, `refactor:`), uno por unidad lógica, mensajes en inglés.

**Flujo de Git ([ADR-002](../DECISIONS.md)):** trunk-based con ramas cortas.
Cada fase vive en su rama (`<tipo>/<descripción>`), con commits pequeños, y
entra a `main` por **Pull Request** con merge commit (`--no-ff`). Nada de
commits directos a `main`. Desde la Fase 1, el PR solo se integra con CI en
verde.

**Tablero y trazabilidad ([ADR-018](../DECISIONS.md)):** cada paso tiene un
issue en GitHub (milestone = fase, labels `type:`/`area:`/`priority:`). Los
commits referencian su issue (`Refs #n`) y el PR de la sección los cierra
(`Closes #n`); al hacer merge, la tarjeta del Project pasa a _Done_. Este
archivo define alcance y porqué; el Project muestra el estado.

**Regla de documentación por commit (obligatoria):** ningún commit va sin su
documentación. En el **mismo commit** se actualiza:

1. `docs/PROGRESS.md` → nueva entrada: _qué cambió_, _por qué_, _estado actual
   del proyecto_ (qué funciona y qué no todavía, y por qué está así), _cómo
   verificarlo_.
2. `README.md` → sección **"Estado actual"** (fase en curso, qué se puede probar
   hoy).
3. `docs/PLAN.md` → casillas completadas.
4. `DECISIONS.md` → solo si el commit introduce o cambia una decisión de diseño
   (formato ADR).

Así el historial de git cuenta la historia completa: cualquier commit que revise
el evaluador explica por sí mismo por qué el proyecto está en ese estado.

**Gate de cada fase** (debe pasar antes del commit final de la fase):

```
bun run lint && bun run typecheck && bun run test && bun run build
```

(+ `bun run test:e2e` a partir de la Fase 9)

---

### Fase 1 — Fundaciones y tooling

**Objetivo:** proyecto listo para trabajar con calidad profesional.

- [x] Renombrar rama `master` → `main`
- [x] `.gitattributes` para normalizar saltos de línea (LF)
- [x] Mover `app/` a `src/app/`; actualizar `paths` (`@/*` → `./src/*`)
- [x] `tsconfig`: `noUncheckedIndexedAccess`, `noImplicitOverride`,
      `noFallthroughCasesInSwitch`, `forceConsistentCasingInFileNames`
- [x] ESLint: `@typescript-eslint/no-explicit-any: error`,
      `consistent-type-imports`, `switch-exhaustiveness-check`, reglas de
      fronteras entre capas
- [x] Prettier + `prettier-plugin-tailwindcss`
- [x] `next.config.ts`: `typedRoutes: true`, `poweredByHeader: false`, headers
      de seguridad básicos (CSP con nonce pospuesta a la Fase 10)
- [x] Scripts: `lint`, `lint:fix`, `typecheck`, `format`, `format:check`,
      `check` (gate completo)
- [x] Scripts de tests: `test`, `test:watch`, `test:coverage`; `test` incluido
      en `check`
- [ ] Script `test:e2e` (Fase 9)
- [x] Jest 30 + `next/jest` (SWC) + jsdom + Testing Library + user-event +
      jest-dom; `src/test/setup.ts` ([ADR-019](../DECISIONS.md)). Vitest se
      descartó: Smart App Control de Windows bloquea su binario nativo
- [x] `server/env.ts` con validación Zod de variables de entorno (protegido con
      `server-only`); `.env.example`
- [x] Limpiar plantilla (SVGs, metadata, `lang="es-MX"`)
- [x] **CI** (GitHub Actions, [ADR-017](../DECISIONS.md)): en cada PR y push a
      `main` → instalar con lockfile congelado → lint → typecheck → tests
      unitarios con cobertura → build. Caché de dependencias y cancelación de
      ejecuciones obsoletas
- [x] Plantilla de PR (`.github/pull_request_template.md`)
- [x] Protección de `main` en GitHub: PR obligatorio + checks de CI en verde;
      solo merge commits
- [x] **CD — producción** (Vercel, [ADR-017](../DECISIONS.md)): repo conectado;
      cada merge a `main` despliega en https://mini-wallet-zeta.vercel.app
- [x] Tablero de trabajo: labels, milestones e issues de todas las fases
      ([ADR-018](../DECISIONS.md))
- [x] GitHub Project (tablero) con columnas y automatizaciones:
      https://github.com/users/DemisRincon/projects/3
- [x] **CD — previews**: cada PR recibe su URL de preview (verificado en #51).
      Protegidos con Vercel Authentication (Deployment Protection por defecto)
- [ ] **CD — variables de entorno** por ambiente: `MOCK_SCENARIOS_OVERRIDE=true`
      en Preview cuando la API la use (movido a la Fase 4, #24)
- [x] Dependabot para actualizaciones de dependencias y de GitHub Actions

**Verificación:** test dummy pasa; `bun run check` verde; `bun dev` arranca.
**Commits sugeridos:**

1. `chore: move app to src and harden tsconfig`
2. `chore: configure eslint, prettier and project scripts`
3. `test: set up jest with testing-library`
4. `ci: add github actions pipeline`
5. `ci: add pull request template and dependabot`
6. `docs: document preview and production deployments`

---

### Fase 2 — Dominio y reglas de negocio (TS puro, TDD)

**Objetivo:** el corazón del sistema, sin framework, 100 % cubierto.

- [x] `result.ts` (`Ok`/`Err`) y `brand.types.ts`; ids con marca (`UserId`,
      `ContactId`, `TransferId`, `IdempotencyKey`) en `ids.ts`
- [x] `money.ts`: `Cents`, `toCents`,
      `parseAmount(string): Result<Cents, AmountError>`, `formatMXN`,
      `add`/`subtract`/`compare`
- [x] `identifier.ts`: `parseIdentifier` + `identifierSchema` (Zod) email |
      teléfono MX (10 dígitos, acepta `+52`, espacios, guiones, paréntesis,
      puntos) → `Identifier` normalizado con `kind`
- [x] Modelos: `User`, `Contact`, `Transaction` (unión discriminada
      `incoming | outgoing`, `status`); la transferencia validada es
      `ValidTransfer` (en `transfer/rules.ts`)
- [x] `transfer/errors.ts`: `TransferRuleViolation` (`RECIPIENT_REQUIRED`,
      `SELF_TRANSFER`, `AMOUNT_NOT_POSITIVE`, `AMOUNT_ABOVE_LIMIT`,
      `INSUFFICIENT_BALANCE`) y `TransferFailure` (`NETWORK_ERROR`,
      `INSUFFICIENT_FUNDS`, `TIMEOUT`, `UNKNOWN`) con `recoveryFor` (qué puede
      hacer la persona después)
- [x] `transfer/rules.ts`:
      `validateTransfer({ amount, recipient, balance, sender })` →
      `Result<ValidTransfer, Violation[]>`. Reglas como **array de funciones** →
      agregar una regla nueva (ej. límite diario, comisión) es una línea (útil
      para la entrevista en vivo)
- [x] Mensajes de usuario en español centralizados (`messages.ts`), mapeados por
      código: identificador, monto, reglas y fallos

**Tests (casos borde obligatorios):** `0`, `-5`, `"0.001"`, `"1,000.50"`,
`"1.000,50"`, `"abc"`, `""`, `"  10 "`, `0.1+0.2`, monto = saldo (válido),
saldo + 1 centavo (inválido), números > `MAX_SAFE_INTEGER`, destinatario vacío,
auto-transferencia, teléfono con `+52`, email en mayúsculas. **Verificación:**
cobertura 100 % en `domain/`. **Commits:**

1. `feat(domain): add result type and branded primitives`
2. `feat(domain): add money parsing and formatting in cents`
3. `feat(domain): add login identifier validation`
4. `feat(domain): add transfer business rules`

---

### Fase 3 — Design system

**Objetivo:** UI consistente, accesible, mobile-first, basada en tokens.

**Tokens (`src/app/globals.css` con `@theme`):**

- [x] Color semántico (no por tono): `--color-bg`, `surface`, `surface-raised`,
      `border`, `text`, `text-muted`, `brand`, `brand-fg`, `success`, `danger`,
      `warning`, `info` (+ variantes `-subtle`). Modo oscuro vía
      `prefers-color-scheme` cambiando solo variables. Contraste **WCAG AA**
      verificado.
- [x] Tipografía: escala (`display`, `title`, `body`, `caption`), `tabular-nums`
      para montos, fuente Geist ya instalada
- [x] Espaciado (base 4px), radios (`sm/md/lg/full`), sombras (2–3 niveles),
      z-index, duraciones/curvas de animación; `prefers-reduced-motion`
- [x] Breakpoints: mobile-first; contenedor `max-w-md` centrado en desktop (look
      de app)

**Primitivas (`shared/ui/`)** con `cva` + `tailwind-merge` (`cn()`),
`forwardRef`/ref-as-prop, props tipadas:

- [x] `Button` (primary/secondary/ghost/danger · sm/md/lg · `loading` con
      spinner y `aria-busy`)
- [x] `TextField` (label, hint, error con `aria-describedby`/`aria-invalid`)
- [x] `AmountInput` (prefijo `$`, `inputMode="decimal"`, máscara, máx. 2
      decimales)
- [x] `Card`, `ListItem`, `Avatar` (iniciales + color determinista),
      `Badge`/`StatusPill`
- [x] `Skeleton`, `Spinner`, `EmptyState`, `ErrorState` (con `onRetry`), `Alert`
      (`role="alert"` para danger/warning, `role="status"` para info/success)
- [x] `Money` (formato, signo, color por dirección), `Stepper`
- [x] `Toast` (sonner) e íconos (`lucide-react`)
- [x] Ruta `/design-system` (solo dev: 404 + `noindex` en producción) que
      muestra todas las piezas y estados

**Tests:** Button (loading deshabilita, variantes), TextField (error accesible),
AmountInput (máscara, pegar texto), axe sin violaciones (`jest-axe`).
**Verificación:** revisión visual en 375px y 1280px, claro/oscuro, navegación
con teclado. **Commits:**

1. `feat(ui): add design tokens and theme`
2. `feat(ui): add button, text field and amount input primitives`
3. `feat(ui): add feedback components (skeleton, empty, error, alert)`
4. `feat(ui): add design system showcase page`

---

### Fase 4 — Capa de servidor: mock DB, servicios y API Routes

**Objetivo:** backend mock realista con contratos tipados.

- [x] `mock-db.ts` singleton (`globalThis`) + `seed.ts` con usuarios demo:
  - `demo@wallet.test` / `5512345678` → saldo y movimientos normales
  - `empty@wallet.test` → sin movimientos (estado vacío)
  - `broke@wallet.test` → saldo bajo
  - `error@wallet.test` → falla al cargar Home (estado de error)
  - identificador no registrado → error de login
- [x] Repositorios con **interfaces** (`WalletRepository`, `ContactRepository`,
      `TransferRepository`) → reemplazables por backend real
- [x] `latency.ts`: latencia simulada configurable (`MOCK_LATENCY_MS`)
- [x] `http/problem.ts`: respuestas `application/problem+json` tipadas (`code`,
      `title`, `detail`, `retryable`, `requestId`)
- [x] `withSession(handler)`: verifica sesión → 401 problem
- [x] Contratos compartidos (schemas Zod de request/response) en
      `features/*/contracts.ts`
- [x] Endpoints:
  - `GET /api/me` → usuario + saldo
  - `GET /api/transactions?cursor&limit` → paginación por cursor
  - `GET /api/contacts` · `POST /api/contacts` (valida, evita duplicados)
  - `POST /api/transfers` (header `Idempotency-Key` requerido) → valida con
    **las mismas reglas de dominio**, re-chequea saldo, debita atómicamente,
    escenario aleatorio
  - `GET /api/transfers/[idempotencyKey]` → estado (para timeout)
- [x] Validación de `Origin` en mutaciones; `x-request-id` en cada respuesta

**Tests (integración, llamando a los handlers con `new Request()`):** 401 sin
sesión, 400 body inválido, 422 reglas, idempotencia (2 POST misma key = 1
cargo), cada escenario forzado, paginación. **Commits:**

1. `feat(server): add in-memory mock database with seed data`
2. `feat(server): add repositories and wallet services`
3. `feat(api): add me, transactions and contacts route handlers`
4. `feat(api): add idempotent transfers endpoint with mock scenarios`
5. `test(api): cover route handlers and scenarios`

---

### Fase 5 — Login y sesión

- [x] Cookie de sesión (escribir y borrar; el token firmado y su lectura ya
      existen desde #23: `server/auth/session-token.ts`) y `dal.ts`
      (`verifySession`, `getCurrentUser` con `'use cache: private'`)
- [x] Server Action `login` (Zod → servicio → cookie →
      `redirect(returnTo ?? '/home')`), `logout`
- [x] `LoginForm` (Client): `useActionState`, validación en cliente con el mismo
      schema (al blur y al submit), estado de carga (`useFormStatus`), error
      simulado mostrado en `Alert`, foco al primer campo con error
- [x] `proxy.ts`: sin cookie en rutas `(wallet)` → `/login?returnTo=…`; con
      cookie en `/login` → `/home`
- [x] Persistencia: recargar mantiene sesión; logout la elimina

**Tests:** schema, `LoginForm` (requerido, formato inválido, loading, error del
servidor), sanitización de `returnTo`. **Verificación manual:** login con email
y con teléfono, error, recarga, logout, acceso directo a `/home` sin sesión.
**Commits:**

1. `feat(auth): add mock session and data access layer`
2. `feat(auth): add login server action and form`
3. `feat(auth): protect wallet routes with proxy`

---

### Fase 6 — Home

- [x] `(wallet)/layout.tsx`: AppShell (header con saludo en `<Suspense>`, botón
      logout)
- [x] `home/page.tsx`: `BalanceCard` + `RecentTransactions` cada uno en su
      `<Suspense>` con skeleton propio (streaming independiente)
- [x] `TransactionList`: agrupado por día ("Hoy", "Ayer", fecha), fechas
      formateadas en servidor con zona horaria fija (evita hydration mismatch)
- [x] Estados: **carga** (skeleton), **vacío** (`EmptyState` + CTA "Enviar
      dinero"), **error** (boundary `catchError` con `retry()` → `ErrorState`)
- [x] CTA principal "Enviar dinero" (`ButtonLink` a `/transfer`; el texto
      describe la acción y coincide con el título del flujo)
- [ ] "Ver más" con cursor (opcional, vía `/api/transactions`)
- [x] Saldo con `aria-live="polite"` (ocultar/mostrar saldo: opcional, no se
      hizo)

**Tests:** `TransactionItem` (entrada/salida, signo, color), `TransactionList`
(vacío vs lista), `ErrorState` reintentar. **Verificación manual:** usuarios
`demo`, `empty`, `error`; 375px y desktop. **Commits:**

1. `feat(wallet): add app shell layout`
2. `feat(wallet): add balance card and transaction list with streaming`
3. `feat(wallet): handle loading, empty and error states on home`

---

### Fase 7 — Nueva transferencia (monto + destinatario + resumen)

- [x] Store Zustand del borrador (`amount`, `contactId`, `idempotencyKey`,
      `ownerId`) con provider por layout + `persist(sessionStorage)` (ADR-025)
- [x] Paso 1 `/transfer`: `AmountInput` con saldo disponible visible; validación
      en vivo con `validateTransfer` (`checkTransferForm`)
- [x] `RecipientPicker`: lista de favoritos (RSC → props), búsqueda sin acentos
      y por dígitos, selección accesible (radios nativos en `fieldset`),
      identificadores enmascarados (G6)
- [x] `NewContactForm`: teléfono/email + nombre opcional → `POST /api/contacts`
      (mock), duplicados y cuentas inexistentes en el campo; siempre se guarda
      (S20)
- [x] Botón "Continuar" **siempre activo** (ADR-026): muestra los mensajes por
      regla incumplida y enfoca el primer error; "Cancelar" olvida el borrador
- [x] Paso 2 `/transfer/review`: `TransferSummary` (monto, destinatario,
      comisión $0, saldo resultante); guard: sin borrador válido → `replace` a
      `/transfer`
- [x] `Stepper` de progreso; botón atrás conserva datos (borrador en
      `sessionStorage`)

**Tests:** store (set/reset/persist), `RecipientPicker`, `NewContactForm`
(validación, guardar), cada regla de negocio visible en UI. **Commits:**

1. `feat(transfer): add transfer draft store`
2. `feat(transfer): add amount step with live validation`
3. `feat(transfer): add recipient picker and new contact form`
4. `feat(transfer): add review summary step`

---

### Fase 8 — Confirmación y comprobante (los 5 escenarios)

- [x] `shared/api/client.ts` (adelantado a la Fase 7 para guardar contactos):
      `fetch` tipado que **nunca lanza** → `Result<T, ApiError>`; timeout con
      `AbortSignal.timeout`; mapea `TypeError` → `NETWORK_ERROR`, `AbortError` →
      `TIMEOUT`, problem+json → código de dominio, resto → `UNKNOWN`
- [x] `useTransferSubmission` (ADR-027): reducer
      `idle | submitting | slow | success | failed{kind}`; evita doble envío;
      reutiliza idempotency key en reintentos; acción `verifyStatus` para
      timeout
- [x] `TransferResult`: `switch` exhaustivo por estado (TS falla si falta un
      caso):
  - éxito → navegar a `/transfer/receipt/[id]`
  - red → "Reintentar"
  - fondos → mensaje + saldo actual + "Editar monto"
  - timeout → "Verificar estado" → éxito o permitir reintento
  - desconocido → genérico + código de soporte
- [x] Comprobante SSR (`/transfer/receipt/[transferId]`): folio, fecha/hora,
      monto, destinatario, saldo resultante, estado; "Volver al inicio",
      compartir (Web Share API con fallback a copiar)
- [x] Al éxito: limpiar borrador y `router.replace` al comprobante; el botón
      atrás no permite re-enviar. No hace falta `router.refresh()`: las páginas
      dinámicas no se guardan en la caché del router (`staleTimes.dynamic` es 0
      desde Next 15)
- [x] Volver a una página conservada en `<Activity>` (Next 16 con Cache
      Components) muestra saldo fresco, sin errores viejos y con un intento de
      envío nuevo (ADR-028)
- [x] Indicador offline (`navigator.onLine`): un aviso, **sin deshabilitar**
      "Enviar" (ADR-026); un envío sin red cae en el escenario de red con
      "Reintentar" (ADR-027)

**Tests:** `api-client` (fake timers: timeout, red, problem+json),
`useTransferSubmission` con `renderHook` y la API simulada en la frontera del
módulo, sin MSW (ADR-027) (cada escenario, reintento misma key, doble click),
`TransferResult` por estado. **Commits:**

1. `feat(transfer): add typed api client with timeout and error mapping`
2. `feat(transfer): add submission hook with retry and idempotency`
3. `feat(transfer): render result for every confirmation scenario`
4. `feat(transfer): add server-rendered receipt page`

---

### Fase 8.5 — Seguridad bancaria (ADR-022)

Va después de la Fase 8, para que existan todos los endpoints, y antes de la
Fase 9, para que los E2E cubran estos controles.

- [x] G1 · CSP estricta con nonce en `proxy.ts` (más `frame-ancestors 'none'`,
      `form-action 'self'`, `base-uri 'none'`); probar que no hay violaciones en
      ninguna pantalla. Cada página se renderiza por petición; SRI se probó y no
      cubre el payload en línea de RSC (ADR-029)
- [x] G2 · Rate limiting en el login, en `POST /api/transfers` y en
      `POST /api/contacts` (429 con `Retry-After`; mensaje en español)
- [x] G3 · Mensaje de login que no revela si la cuenta existe
- [x] G4 · Expiración por inactividad de 15 minutos (sesión deslizante) más el
      tope de 2 horas; aviso antes de cerrar (`SessionTimeoutWarning`, dos
      minutos antes) ✅; actualizar S14 ✅
- [x] G5 · Revocación de la sesión en el servidor al hacer logout (`sid` y un
      registro de sesiones)
- [x] G6 · Enmascarar teléfonos y correos en las listas y el comprobante:
      selector de destinatario, comprobante y texto compartido (los movimientos
      del Home solo muestran el nombre)
- [x] G7 · `Cache-Control: no-store` en el HTML con sesión, verificado en el
      build; el botón "atrás" tras el logout no muestra datos. Además, al llegar
      al login se descarta el documento que mostró datos privados
      (`FreshDocument`, ADR-022)
- [x] G8 · Logs de auditoría estructurados con `requestId`, sin datos
      personales: `server/audit`, una línea JSON por evento de sesión, dinero,
      contactos y límites; los intentos sin cuenta van por seudónimo HMAC
- [x] G9 · `bun audit` en CI: `--prod` sin ninguna vulnerabilidad y todo el
      árbol sin altas ni críticas (`bun run audit:deps`)
- [x] G10 · Atributos `autocomplete` correctos: `username` en el login; `off` y
      sin corrector ortográfico en el monto, el contacto nuevo y la búsqueda
      (pruebas por campo)
- [x] G11 · `/security-review` sobre todo el código: la revisión manual encontró
      y corrigió tres hallazgos; `/security-review` sobre la rama, sin hallazgos
      de alta confianza

**Tests:** cada control con su prueba unitaria o de API; en la Fase 9, los E2E
de la CSP (sin violaciones en consola), del 429, de la expiración por
inactividad y del botón "atrás" tras el logout.

**Commits:** `feat(security): …` uno por control.

---

### Fase 9 — E2E con Playwright

**Justificación:** recomendado por la doc oficial de Next; motores
Chromium/**WebKit**/Firefox (WebKit ≈ Safari iOS, clave para un challenge
mobile); emulación de dispositivos; auto-wait; trace viewer; `page.route` para
interceptar. Cypress no soporta WebKit de forma estable y es más lento en
paralelo.

- [x] `playwright.config.ts`: `webServer` con `bun run build && bun run start`,
      `MOCK_SCENARIOS_OVERRIDE=true`, proyectos `desktop-chrome` y
      `mobile-safari (iPhone 14)`. Un servidor por proyecto, en serie; más
      `mobile-chrome` (Pixel 7), porque WebKit solo corre en CI por Smart App
      Control (ADR-030)
- [x] Fixtures: `signIn(identifier)` por el formulario real,
      `forceScenarios(...)` (inyecta el header) y `guard` automático: falla con
      cualquier violación del CSP o error sin atrapar (ADR-030)
- [ ] Specs:
  - [x] `auth.spec`: validaciones, error simulado, login OK, persiste tras
        recarga, ruta protegida redirige, logout
  - [x] `home.spec`: saldo y movimientos, estado vacío, estado de error +
        reintentar
  - [x] `transfer.spec`: happy path completo → comprobante y saldo actualizado;
        reglas (0, mayor al saldo, sin destinatario); nuevo contacto guardado
  - [x] `confirmation.spec`: red → reintentar → éxito; fondos insuficientes;
        timeout → verificar estado; desconocido. Cada uno revisa el saldo contra
        `/api/me`: se cobra una sola vez o nada
  - [x] `a11y.spec`: `@axe-core/playwright` en cada pantalla, en modo claro y
        oscuro (WCAG 2.2 AA): login, inicio (normal, vacío y con error),
        formulario, resumen, envío fallido y comprobante
- [x] Integrar a CI (con caché de navegadores, subir traces si falla): job `e2e`
      en paralelo con `quality`, con WebKit (iPhone 14) solo ahí (ADR-030)

**Commits:**

1. `test(e2e): set up playwright with mobile and desktop projects`
2. `test(e2e): cover auth and home flows`
3. `test(e2e): cover transfer flow and confirmation scenarios`
4. `ci: run e2e tests in pipeline`

---

### Fase 10 — Hardening y pulido

- [x] Revisión de a11y: orden de foco, foco al cambiar de paso, mensajes
      anunciados, contraste. El foco caía en `<body>` tras cada paso; ahora va
      al título (ADR-031). Los anuncios y el contraste ya estaban cubiertos (axe
      en modo claro y oscuro, `theme.test.ts`)
- [x] Metadata por página, `not-found`, `global-error`. Títulos únicos; 404 en
      español; `error.tsx` y `global-error.tsx` con código de soporte; el
      comprobante inexistente se muestra sin `notFound()` (React #419)
- [x] Microinteracciones sobrias (transición entre pasos, check de éxito) con
      `prefers-reduced-motion`. Solo CSS, `opacity` y `transform`; con
      movimiento reducido quedan como un fundido corto (ADR-032)
- [x] Revisar bundle (`next build` output), eliminar dependencias no usadas.
      Sobraba `ts-node`: Node 24 carga `jest.config.ts` solo. Unos 200 KB gzip
      de base por ruta (React DOM 72, router de Next 51, Zod 30, que valida las
      respuestas en el cliente); cada ruta suma 18 KB o menos. Ningún código del
      servidor llega al cliente
- [ ] ~~Logs estructurados con `requestId`~~ → pasó a la Fase 8.5 (G8)
- [x] Verificar el deploy de producción (ya automático desde la Fase 1) y
      documentar en README la limitación de la mock DB en memoria entre
      instancias serverless ✅ (ADR-024). Producción tras el PR #78: 404 en
      español con estado 404, `lang="es-MX"` y CSP con nonce. Se encontró un
      `<title>` duplicado en la 404, corregido con `metadata`
- [x] Pasada final de `/code-review` (nivel high) sobre todo el diff de la fase:
      sin hallazgos importantes

**Commits:** `fix:`/`refactor:`/`chore:` pequeños y específicos.

---

### Fase 11 — Documentación (entregables obligatorios)

- [x] **README.md**: descripción, requisitos (Node 24, bun), instalación y
      scripts, **cuentas demo**, cómo forzar escenarios, diagrama de
      arquitectura, librerías usadas y por qué, limitaciones conocidas, **tiempo
      real invertido**, link de deploy
- [x] **DECISIONS.md** (formato ADR: contexto → decisión → alternativas →
      consecuencias): estructura, separación UI/lógica, rendering por pantalla,
      estado, dinero en centavos, idempotencia/timeout, errores problem+json,
      testing, edge cases considerados, **qué haría diferente con más tiempo**
      (backend real, BD transaccional, OTP, i18n, observabilidad, rate limiting,
      feature flags, Storybook, contract tests)
- [x] **AI_USAGE.md**: herramientas y en qué partes; qué aceptaste, qué
      corregiste o rechazaste (con ejemplos concretos); qué decisiones fueron
      tuyas. **Debe ser honesto**: en la entrevista te pedirán cambios en vivo
- [x] Ir anotando en una bitácora durante cada fase (correcciones a la IA,
      horas) para que estos documentos salgan de datos reales

**Commits:** `docs: add readme`, `docs: add architecture decisions`,
`docs: add ai usage note`

---

### Fase 12 — Correcciones de la revisión

Revisión del proyecto terminado y auditoría de seguridad completa. Milestone 14.

- [x] **#81 Login con contraseña** y correos acordes al nombre en las cuentas
      demo (ADR-034)
  - [x] Módulo de contraseñas: scrypt con sal, comparación en tiempo constante y
        hash señuelo
  - [x] Cuentas demo con `nombre.apellido@wallet.test` y la contraseña común
  - [x] El login pide contraseña; mensaje neutro; el límite por identificador
        cuenta las incorrectas
- [x] **#82 Selector de escenario** en la revisión, para probar los errores con
      cualquier cuenta
- [x] **#83 Avisos de errores conocidos** en la app (Vercel sin memoria
      compartida)
- [x] **#84 Correcciones de la auditoría de seguridad** (ADR-037)
  - [x] Revocar guarda también sesiones desconocidas; el login revoca la sesión
        anterior del navegador
  - [x] Proxy: matcher con prefijos exactos y `?reason=expired` sin cerrar
        sesión desde otro sitio; `Secure` según el Host se mantiene, justificado
  - [x] `safeReturnTo` sobre la ruta normalizada, `Cache-Control` explícito,
        movimientos sin identificador de la contraparte y limpieza del limitador
  - [x] Repositorio: `.gitignore`, `ignoreScripts` y README de `bun start`

---

### Fase 13 — Documentación legible

La documentación se lee en el editor, como texto plano. Tiene que leerse bien
sin renderizar.

- [x] **#89** Justificar bun (ADR-038) y guía de instalación paso a paso
      (`docs/INSTALL.md`)
- [x] **#90** Markdown legible como texto: `proseWrap` en prettier y README
      reescrito
- [x] **#91** `DECISIONS.md` legible
- [ ] **#92** `ARCHITECTURE.md` y `PLAN.md` legibles
- [ ] **#93** `PROGRESS.md` legible

## 4. Calendario (3 días)

| Día | Fases          | Hito                                                                   |
| --- | -------------- | ---------------------------------------------------------------------- |
| 1   | 1, 2, 3, 4     | Tooling, dominio testeado, design system, API funcionando              |
| 2   | 5, 6, 7, 8     | Flujo completo Login → Home → Transferencia → Comprobante              |
| 3   | 8.5, 9, 10, 11 | Seguridad bancaria (ADR-022), E2E verde, pulido, docs, deploy, entrega |

Margen: si el tiempo aprieta, recortar en este orden: `/design-system` page →
paginación "ver más" → compartir comprobante → modo oscuro. **Nunca recortar**:
los controles de seguridad G1 a G5 (ADR-022), reglas en servidor, los 5
escenarios, tests de dominio, docs.

## 5. Preparación para la entrevista en vivo

Cambios probables y dónde se harían (el diseño debe hacerlos triviales):

- Nueva regla (límite por transacción/diario, comisión) → agregar función en
  `domain/transfer/rules.ts` + test
- Nuevo escenario de error → `scenarios.ts` + caso en el `switch` de
  `TransferResult` (TS avisa si falta)
- Filtro/búsqueda de movimientos → query param + `/api/transactions`
- Cambiar moneda/locale → `money.ts` / `format.ts`
- Explicar: por qué centavos, por qué idempotency key, por qué no caché del
  saldo, por qué Zustand y no Context, por qué Route Handler y no Server Action
  en la confirmación.

## 6. Definition of Done global

- [ ] `bun run check` y `bun run test:e2e` verdes en CI
- [ ] Cero `any`, cero `@ts-ignore`, cero warnings de ESLint
- [ ] Los 3 flujos y los 5 escenarios probados a mano en móvil (375px) y desktop
- [ ] README/DECISIONS/AI_USAGE completos y con tiempo invertido
- [ ] Historial de git legible y coherente con las fases
