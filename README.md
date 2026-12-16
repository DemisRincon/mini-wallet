# Mini Wallet

Web app que simula el flujo básico de una wallet financiera: **Login → Home → Nueva transferencia → Confirmación / Comprobante**. Construida con Next.js (App Router) + TypeScript, con datos mockeados servidos desde API Routes.

> 🚧 En construcción. El desarrollo avanza por fases documentadas; ver **Estado actual**.

**Demo en producción:** https://mini-wallet-zeta.vercel.app (se despliega automáticamente en cada merge a `main`)

## Estado actual

|                             |                                                                                                                                                                                                                                                                                   |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Fase**                    | 6 — Home (en curso): AppShell ✅ · Fase 5 integrada en el PR #63                                                                                                                                                                                                                  |
| **Qué se puede probar hoy** | Login y logout; Home con saldo, movimientos por día y estados de carga, vacío (empty@) y error con reintento (error@); `/design-system` en local                                                                                                                                  |
| **Por qué está así**        | La Fase 1 dejó el tooling listo (integrada en el PR #51). La Fase 2 construye primero el dominio puro con TDD, antes que cualquier pantalla.                                                                                                                                      |
| **Decisiones**              | Índice completo en [`DECISIONS.md`](DECISIONS.md) (formato ADR: contexto → decisión → alternativas → consecuencias)                                                                                                                                                               |
| **En curso**                | Fase 9 completa: E2E en Chrome de escritorio, Chrome Android y Safari iPhone, con axe y la CSP vigilada en cada prueba ([ADR-030](DECISIONS.md#adr-030--e2e-con-playwright-un-servidor-por-proyecto-pruebas-en-serie-webkit-en-ci)) · siguiente: Fase 10, endurecimiento y pulido |

### ¿Por qué en español?

Este proyecto es un ejercicio técnico para **Spin by OXXO**, una fintech mexicana. La interfaz está en español de México (montos en MXN, fechas y teléfonos locales) porque así la usaría su usuario real, y la documentación está en español porque va dirigida a su equipo. El código se escribe en inglés por convención de la industria. Detalle en [`DECISIONS.md`](DECISIONS.md).

### Supuestos de alcance

El enunciado no define país, moneda, formato de teléfono, límites ni tipo de transferencia, así que se tomaron supuestos explícitos. Cada uno tiene su justificación y lo que cambiaría si no se cumple en [ADR-020](DECISIONS.md#adr-020--supuestos-de-alcance-una-wallet-para-el-mercado-mexicano). En resumen:

- Wallet para **México**, en **MXN**.
- Montos con formato es-MX (`1,000.50`).
- Login con correo o **celular mexicano de 10 dígitos** (`+52` opcional).
- Transferencias **internas** a contactos guardados: sin SPEI ni CLABE.
- **Sin comisiones.**
- Un tope de **$50,000.00 por envío**. Es un valor de demostración, no regulatorio.

### Seguimiento del proyecto

- Plan completo por fases: [`docs/PLAN.md`](docs/PLAN.md)
- Arquitectura y mapa de componentes y tipos: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) ([ADR-021](DECISIONS.md#adr-021--estructura-del-proyecto-según-nextjs-capas-un-componente-por-archivo-y-tipos-separados))
- Bitácora commit a commit (qué, por qué y estado): [`docs/PROGRESS.md`](docs/PROGRESS.md)
- Tablero de trabajo: [GitHub Project](https://github.com/users/DemisRincon/projects/3) (Backlog → Ready → In progress → In review → Done), [issues](https://github.com/DemisRincon/mini-wallet/issues) y [milestones por fase](https://github.com/DemisRincon/mini-wallet/milestones) ([ADR-018](DECISIONS.md#adr-018--gestión-del-trabajo-con-github-projects-issues-y-milestones))
- Flujo de trabajo: cada fase se desarrolla en una rama corta y entra a `main` por Pull Request ([ADR-002](DECISIONS.md#adr-002--flujo-de-git-ramas-cortas-por-fase-con-pull-request-a-main)). Los PRs del repositorio muestran el avance fase por fase.

## Requisitos

- Node.js 24.15+
- [bun](https://bun.sh) 1.3+

## Cómo levantar el proyecto

Requiere solo Bun: no hay base de datos, Docker ni servicios externos.

```bash
bun install
bun dev
```

Abrir http://localhost:3000 y entrar con una de las cuentas de prueba que lista la pantalla de login.

Para probar el build de producción en local:

```bash
bun run build
bun start
```

**Los datos viven en memoria** ([ADR-024](DECISIONS.md#adr-024--datos-mock-en-memoria-el-proyecto-se-evalúa-en-local-sin-base-de-datos)):

- en local, las páginas y la API comparten el mismo proceso, así que todo es coherente (saldo, movimientos, contactos y transferencias);
- al reiniciar el servidor, los datos vuelven a la semilla inicial.

## Ambientes y despliegue

Integración y despliegue continuos ([ADR-017](DECISIONS.md#adr-017--cicd-github-actions--vercel-con-previews-por-pr)):

| Ambiente       | Cuándo se despliega                | URL                                                        | Acceso                                     |
| -------------- | ---------------------------------- | ---------------------------------------------------------- | ------------------------------------------ |
| **Production** | En cada merge a `main`             | https://mini-wallet-zeta.vercel.app                        | Pública                                    |
| **Preview**    | En cada push a una rama con PR     | La comenta el bot de Vercel en el PR                       | Solo con cuenta de Vercel del proyecto (*) |
| **CI**         | En cada PR y en cada push a `main` | Pestaña _Actions_ (lint, typecheck, formato, tests, build) | Pública                                    |

> **La URL de producción es un adelanto, no la forma de evaluar el proyecto.** En Vercel, las páginas y la API pueden correr en instancias distintas, cada una con su propia memoria. Login, Home y navegación funcionan, pero después de enviar dinero, el saldo puede verse distinto entre pantallas. En local esto no pasa (ADR-024).

`main` está protegida: solo se integra por Pull Request con la CI en verde, usando merge commit.

(*) Vercel protege los previews por defecto (_Deployment Protection_). Se mantiene así porque producción ya es pública. Para abrir los previews a cualquier persona: Vercel → Settings → Deployment Protection → Vercel Authentication → Disabled.

## Variables de entorno

Todas son opcionales y tienen valores por defecto seguros. Se validan al arrancar con Zod (`src/server/env.ts`): con un valor inválido, la app no inicia y muestra qué variable está mal y por qué.

```bash
cp .env.example .env.local
```

| Variable                  | Default | Descripción                                                                                                                                              |
| ------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MOCK_LATENCY_MS`         | `600`   | Latencia artificial de los servicios mock, en ms (0–10000)                                                                                               |
| `MOCK_SCENARIOS_OVERRIDE` | `false` | Permite forzar un escenario de confirmación con el header `x-mock-scenario`. Solo en desarrollo, CI y Preview                                            |
| `SESSION_SECRET`          | —       | Clave (mín. 32 caracteres) que firma la cookie de sesión. **Obligatoria en Production y Preview**; en desarrollo y tests se usa una clave fija y pública |

### Forzar un escenario de confirmación

Con `MOCK_SCENARIOS_OVERRIDE=true` en `.env.local`, el header `x-mock-scenario` elige el resultado de `POST /api/transfers`. Los valores posibles son `success`, `network_error`, `insufficient_funds`, `timeout` y `unknown`. Sin el header, el resultado se sortea: 60 % éxito y 10 % cada error (ADR-014). La interfaz para elegirlo llega con la pantalla de confirmación.

## Scripts

| Script                            | Qué hace                                                                                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bun dev`                         | Servidor de desarrollo                                                                                                                                              |
| `bun run build` / `bun start`     | Build de producción y servidor                                                                                                                                      |
| `bun run lint`                    | ESLint estricto, sin warnings permitidos                                                                                                                            |
| `bun run lint:fix`                | Corrige lo que ESLint puede arreglar solo                                                                                                                           |
| `bun run typecheck`               | Genera los tipos de Next (`next typegen`) y verifica tipos (`tsc --noEmit`)                                                                                         |
| `bun run format` / `format:check` | Formatea con Prettier / verifica el formato                                                                                                                         |
| `bun run test` / `test:watch`     | Tests unitarios y de componentes (Jest + Testing Library)                                                                                                           |
| `bun run test:coverage`           | Tests con reporte de cobertura                                                                                                                                      |
| `bun run test:e2e`                | Construye y corre los E2E (Playwright) en Chrome de escritorio y Android. La primera vez: `bunx playwright install chromium`. Safari (WebKit) corre en CI (ADR-030) |
| `bun run audit:deps`              | Auditoría de dependencias: producción sin vulnerabilidades, todo el árbol sin altas ni críticas (G9)                                                                |
| `bun run check`                   | Gate completo antes de un PR: lint → typecheck → formato → tests con cobertura → build                                                                              |

## Documentación

Se completa al avanzar las fases:

- `README.md`: instrucciones, librerías, limitaciones y tiempo invertido
- `DECISIONS.md`: decisiones de diseño (ADRs)
- `AI_USAGE.md`: uso de herramientas de IA
