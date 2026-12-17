# Mini Wallet

Web app que simula el flujo básico de una wallet financiera: **Login → Home → Nueva transferencia → Confirmación / Comprobante**. Construida con Next.js 16 (App Router) y TypeScript, con datos mock servidos desde Route Handlers.

**Demo en producción:** https://mini-wallet-zeta.vercel.app. Se despliega en cada merge a `main`; ver [Errores conocidos](#errores-conocidos) antes de evaluar con ella.

## Qué hace

- **Login** con correo o celular mexicano y contraseña (guardada con hash scrypt), con cuentas de prueba listadas en la pantalla. La sesión es una cookie `HttpOnly` firmada con HMAC.
- **Home:** saldo, movimientos agrupados por día y estados de carga, vacío y error con reintento, cada sección por separado.
- **Nueva transferencia en tres pasos:** monto y destinatario (contacto guardado o nuevo) → resumen → confirmación.
- **Confirmación con los cinco escenarios del enunciado,** sorteados en el servidor:
  - éxito;
  - error de red con reintento;
  - fondos insuficientes;
  - timeout, con verificación de si el envío sí se hizo;
  - error desconocido, con código de soporte.
- **Comprobante** con folio y opción de compartir. Sobrevive a recargar la página.
- **Reglas en el dominio y en el servidor:** monto mayor que cero, saldo suficiente, destinatario obligatorio y tope por envío. La interfaz solo las adelanta.
- **Envío exactamente una vez:** una idempotency key evita cobrar dos veces aunque se reintente o se pulse dos veces.

## Estado actual

|                             |                                                                                                                                                     |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Fase**                    | Completo: las fases 1 a 12 del [plan](docs/PLAN.md)                                                                                                 |
| **Qué se puede probar hoy** | El flujo completo, del login al comprobante, con los cinco escenarios, modo claro y oscuro, en escritorio y móvil                                   |
| **Decisiones**              | 38 ADRs en [`DECISIONS.md`](DECISIONS.md), más casos límite y "qué haría diferente"                                                                 |
| **En curso**                | Fase 13, documentación legible como texto: guía de instalación y ADR de bun (#89), luego README, DECISIONS, ARCHITECTURE, PLAN y PROGRESS (#90–#93) |

### ¿Por qué en español?

Este proyecto es un ejercicio técnico para **Spin by OXXO**, una fintech mexicana. La interfaz está en español de México (montos en MXN, fechas y teléfonos locales) porque así la usaría su usuario real, y la documentación está en español porque va dirigida a su equipo. El código se escribe en inglés por convención de la industria ([ADR-001](DECISIONS.md#adr-001--idioma-interfaz-y-documentación-en-español-código-en-inglés)).

### Supuestos de alcance

El enunciado no define país, moneda, formato de teléfono, límites ni tipo de transferencia, así que se tomaron supuestos explícitos. Cada uno tiene su justificación y lo que cambiaría si no se cumple en [ADR-020](DECISIONS.md#adr-020--supuestos-de-alcance-una-wallet-para-el-mercado-mexicano). En resumen:

- Wallet para **México**, en **MXN**.
- Montos con formato es-MX (`1,000.50`).
- Login con correo o **celular mexicano de 10 dígitos** (`+52` opcional).
- Transferencias **internas** a contactos guardados: sin SPEI ni CLABE.
- **Sin comisiones.**
- Un tope de **$50,000.00 por envío**. Es un valor de demostración, no regulatorio.

## Requisitos

- Node.js 24.15+
- bun 1.3.14

Cómo instalarlos paso a paso, en Windows, macOS y Linux:
[`docs/INSTALL.md`](docs/INSTALL.md).
Por qué bun: [ADR-038](DECISIONS.md#adr-038--bun-como-gestor-de-paquetes-y-ejecutor-de-scripts).

## Cómo levantar el proyecto

Requiere solo Bun: no hay base de datos, Docker ni servicios externos.

```bash
bun install
bun dev
```

Abrir http://localhost:3000. Con `bun dev` ninguna variable de entorno es necesaria ([Variables de entorno](#variables-de-entorno)).

Para probar el build de producción en local hace falta `SESSION_SECRET`: en producción la app no arranca con la clave pública de desarrollo (ADR-022).

```bash
bun run build
SESSION_SECRET=$(node -e "console.log(crypto.randomBytes(32).toString('base64url'))") bun start
```

**Los datos viven en memoria** ([ADR-024](DECISIONS.md#adr-024--datos-mock-en-memoria-el-proyecto-se-evalúa-en-local-sin-base-de-datos)):

- en local, las páginas y la API comparten el mismo proceso, así que todo es coherente: saldo, movimientos, contactos y transferencias;
- al reiniciar el servidor, los datos vuelven a la semilla inicial.

### Cuentas de prueba

Se entra con el correo o con el celular y la contraseña **`Demo1234!`**, la misma para todas las cuentas ([ADR-034](DECISIONS.md#adr-034--login-con-contraseña-y-correos-acordes-al-nombre-en-las-cuentas-demo)). La pantalla de login las lista.

| Cuenta                      | Qué muestra                                                        |
| --------------------------- | ------------------------------------------------------------------ |
| `ana.lopez@wallet.test`     | Saldo de $12,480.50, movimientos y contactos. También `5512345678` |
| `mariana.ortiz@wallet.test` | Sin movimientos (dos contactos guardados)                          |
| `carlos.mendez@wallet.test` | Saldo bajo ($85.50), para probar la regla de saldo suficiente      |
| `elena.ruiz@wallet.test`    | El Home no carga: estados de error con reintento                   |
| `jorge.salas@wallet.test`   | El inicio de sesión falla del lado del servidor                    |

### Cómo ver los cinco escenarios de la confirmación

Sin configuración, cada envío sortea su resultado en el servidor: **60 % éxito y 10 % cada error** ([ADR-014](DECISIONS.md#adr-014--strategy-para-los-escenarios-simulados)). Basta con enviar varias veces para verlos todos; un error no mueve el saldo.

Para elegir uno, la pantalla de revisión tiene el selector **Resultado de la prueba**, con cualquier cuenta y también en la URL desplegada ([ADR-035](DECISIONS.md#adr-035--selector-de-escenario-en-la-revisión-visible-también-en-producción)). El escenario elegido decide el primer envío; si fue un error, el reintento sale bien. Por API, el header `x-mock-scenario` hace lo mismo con uno de estos valores:

- `success`
- `network_error`
- `insufficient_funds`
- `timeout`
- `unknown`

En un producto real ese selector no existiría; aquí es una herramienta para revisar el reto. `bun run test:e2e -- confirmation` recorre los cinco escenarios en el navegador.

## Arquitectura

Hexagonal ligera, con carpetas por funcionalidad ([ADR-003](DECISIONS.md#adr-003--arquitectura-en-capas-con-puertos-y-adaptadores-hexagonal-ligera), [ADR-004](DECISIONS.md#adr-004--organización-por-funcionalidad-feature-folders)). El mapa completo de archivos está en [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

```mermaid
flowchart TD
  subgraph Navegador
    UI["Client Components<br/>formularios, envío, borrador (Zustand)"]
  end
  subgraph Servidor["Servidor Next.js"]
    Proxy["proxy.ts<br/>CSP con nonce, sesión optimista"]
    RSC["Server Components<br/>leen con el DAL"]
    Actions["Server Actions<br/>login, logout"]
    API["Route Handlers /api<br/>Problem Details, idempotencia, rate limit"]
    Services["Servicios y repositorios<br/>server-only"]
    DB[("DB mock en memoria")]
  end
  Domain["domain/<br/>TypeScript puro: dinero, reglas, mensajes"]

  UI -->|fetch validado con Zod| API
  UI --> Actions
  Proxy --> RSC
  RSC --> Services
  Actions --> Services
  API --> Services
  Services --> DB
  Services --> Domain
  UI --> Domain
```

- **`domain/` no importa nada del proyecto.** Las reglas de negocio se prueban sin React ni Next.
- **El servidor decide:** las reglas se validan otra vez en la API, y el saldo nunca se guarda en el cliente.
- **Cada pantalla eligió su forma de renderizar** ([ADR-015](DECISIONS.md#adr-015--server-components-obtienen-datos-client-components-presentan-e-interactúan)). Los datos se leen en Server Components; la confirmación es un Client Component que llama a un Route Handler, porque necesita reintentos, timeout e idempotencia ([ADR-027](DECISIONS.md#adr-027--envío-de-la-transferencia-máquina-de-estados-con-usereducer-y-pruebas-sin-msw)).

### Manejo de estado

Cada tipo de estado vive en su lugar ([ADR-025](DECISIONS.md#adr-025--manejo-de-estado-cada-tipo-de-estado-en-su-lugar-zustand-solo-para-el-borrador-de-la-transferencia)):

| Estado                                     | Dónde                                                                                |
| ------------------------------------------ | ------------------------------------------------------------------------------------ |
| Saldo, movimientos, contactos              | Servidor. Se leen en Server Components y se vuelven a pedir al regresar a la página  |
| Sesión                                     | Cookie `HttpOnly` firmada; se lee en el servidor                                     |
| Borrador de la transferencia (3 pantallas) | **Zustand** en `sessionStorage`: sobrevive a una recarga y se borra al cerrar sesión |
| Envío en curso                             | `useReducer` con una máquina de estados tipada                                       |
| Campos de un formulario                    | Estado local de React                                                                |

**Por qué Zustand y no Context ni Redux:** el único estado compartido entre pantallas es el borrador. Zustand lo resuelve en unas líneas, sin provider y con persistencia incluida. Redux sería ceremonia para un solo objeto. Context obligaría a un provider alrededor del layout y a persistir a mano.

## Librerías y por qué

| Librería                                           | Para qué                                                                                                                                                                        |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Next.js 16** (App Router)                        | Server Components, Route Handlers, Server Actions y `proxy` en una sola app ([ADR-023](DECISIONS.md#adr-023--app-router-en-lugar-de-pages-router))                              |
| **React 19**                                       | Viene con Next; `<Activity>` conserva las páginas visitadas ([ADR-028](DECISIONS.md#adr-028--páginas-que-next-conserva-en-activity-qué-se-reinicia-y-qué-se-vuelve-a-pedir))    |
| **TypeScript** estricto                            | Tipos de marca para el dinero y uniones discriminadas que obligan a manejar cada escenario                                                                                      |
| **Zod 4**                                          | Valida en las fronteras: formularios, cuerpos de la API, respuestas en el cliente y variables de entorno ([ADR-008](DECISIONS.md#adr-008--validación-en-las-fronteras-con-zod)) |
| **Zustand 5**                                      | El borrador de la transferencia ([ADR-025](DECISIONS.md#adr-025--manejo-de-estado-cada-tipo-de-estado-en-su-lugar-zustand-solo-para-el-borrador-de-la-transferencia))           |
| **Tailwind CSS 4**                                 | Tokens del design system en `@theme`, modo claro y oscuro ([ADR-016](DECISIONS.md#adr-016--design-system-basado-en-tokens-y-variantes))                                         |
| **class-variance-authority**, clsx, tailwind-merge | Variantes de componentes y combinación de clases sin conflictos                                                                                                                 |
| **Sonner**                                         | Toasts accesibles                                                                                                                                                               |
| **lucide-react**                                   | Íconos                                                                                                                                                                          |
| **server-only**                                    | Rompe el build si código del servidor llega al cliente ([ADR-006](DECISIONS.md#adr-006--data-access-layer-dal-y-server-only))                                                   |
| **Jest 30** + Testing Library + jest-axe           | Pruebas unitarias y de componentes ([ADR-019](DECISIONS.md#adr-019--tests-unitarios-con-jest-y-nextjest-en-lugar-de-vitest): Vitest no arranca con Smart App Control)           |
| **Playwright** + axe-core                          | E2E en Chrome, Android y Safari, con accesibilidad ([ADR-030](DECISIONS.md#adr-030--e2e-con-playwright-un-servidor-por-proyecto-pruebas-en-serie-webkit-en-ci))                 |

No hay librería de formularios, de fetching ni de animación: los formularios son dos y pequeños, los datos se leen en el servidor y las animaciones son CSS ([ADR-032](DECISIONS.md#adr-032--dos-microinteracciones-solo-con-css-y-un-fundido-con-movimiento-reducido)).

## Pruebas

- **794 pruebas unitarias y de componentes** (Jest). El dominio tiene 100 % de cobertura; el proyecto, 92 % de líneas.
- **114 pruebas E2E en CI** (Playwright), en Chrome de escritorio, Android (Pixel 7) y Safari de iPhone 14:
  - login y logout;
  - Home y sus estados;
  - la transferencia completa y los cinco escenarios;
  - el foco y las animaciones;
  - las páginas de error;
  - axe en modo claro y oscuro en cada pantalla.
- **Cada prueba E2E falla** ante cualquier violación de la CSP o error de JavaScript sin atrapar.
- **La CI** corre lint, tipos, formato, pruebas, build, auditoría de dependencias y E2E en cada PR.

## Seguridad

Tratada como app bancaria ([ADR-022](DECISIONS.md#adr-022--modelo-de-seguridad-de-una-app-bancaria)):

- **Cookie de sesión:** firmada con HMAC, `HttpOnly`, `SameSite=Lax` y `Secure`, con expiración y revocación al salir.
- **CSP estricta con nonce** y headers de seguridad ([ADR-029](DECISIONS.md#adr-029--csp-estricta-con-nonce-cada-página-se-renderiza-por-petición)).
- **Rate limit** en el login y en la API.
- **Idempotencia** en los envíos.
- **Datos ajenos:** un folio de otra cuenta recibe la misma respuesta que uno inexistente, y los identificadores de terceros se enmascaran.
- **Auditoría** estructurada, sin datos personales.
- **`bun audit`** en CI, y una revisión de seguridad de todo el código.

## Ambientes y despliegue

Integración y despliegue continuos ([ADR-017](DECISIONS.md#adr-017--cicd-github-actions--vercel-con-previews-por-pr)):

| Ambiente       | Cuándo se despliega                | URL                                                                      | Acceso                                     |
| -------------- | ---------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------ |
| **Production** | En cada merge a `main`             | https://mini-wallet-zeta.vercel.app                                      | Pública                                    |
| **Preview**    | En cada push a una rama con PR     | La comenta el bot de Vercel en el PR                                     | Solo con cuenta de Vercel del proyecto (*) |
| **CI**         | En cada PR y en cada push a `main` | Pestaña _Actions_ (lint, tipos, formato, pruebas, build, auditoría, E2E) | Pública                                    |

`main` está protegida: solo se integra por Pull Request con la CI en verde, usando merge commit.

(*) Vercel protege los previews por defecto (_Deployment Protection_). Se mantiene así porque producción ya es pública.

## Variables de entorno

Todas son opcionales en local y tienen valores por defecto seguros. Se validan al arrancar con Zod (`src/server/env.ts`): con un valor inválido, la app no inicia y muestra qué variable está mal y por qué.

```bash
cp .env.example .env.local
```

| Variable          | Default | Descripción                                                                                                                                              |
| ----------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MOCK_LATENCY_MS` | `600`   | Latencia artificial de los servicios mock, en ms (0–10000)                                                                                               |
| `SESSION_SECRET`  | —       | Clave (mín. 32 caracteres) que firma la cookie de sesión. **Obligatoria en Production y Preview**; en desarrollo y tests se usa una clave fija y pública |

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

## Errores conocidos

Estos problemas no se corrigen en esta entrega. Donde la persona los puede ver, la app los avisa en pantalla con "Error conocido" ([ADR-036](DECISIONS.md#adr-036--errores-conocidos-visibles-en-la-app)).

| Error                                                                                                                                                                                 | Dónde pasa                                                                                    | Aviso en la app                                                                      | Por qué no se corrige                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **El saldo o el comprobante no coinciden entre pantallas** después de enviar. El comprobante puede salir como "no encontrado".                                                        | Solo en Vercel: las páginas y la API corren en instancias distintas, cada una con su memoria. | Aviso en el login y en todas las páginas; nota en "No encontramos este comprobante". | Pide una base de datos compartida. El reto se evalúa en local, sin base de datos ([ADR-024](DECISIONS.md#adr-024--datos-mock-en-memoria-el-proyecto-se-evalúa-en-local-sin-base-de-datos)). |
| **Cerrar sesión no revoca la sesión en las otras instancias.** El navegador borra la cookie, pero una copia del token sigue sirviendo hasta que vence (15 min sin uso, 2 h en total). | Solo en Vercel.                                                                               | El mismo aviso general.                                                              | La lista de sesiones revocadas vive en la memoria de cada instancia; compartirla pide la misma base de datos.                                                                               |
| **Los límites de intentos se cuentan por instancia.**                                                                                                                                 | Solo en Vercel.                                                                               | El mismo aviso general.                                                              | Igual: viven en memoria.                                                                                                                                                                    |
| **Fuera de Vercel, el límite de intentos por IP es uno solo para todos.** Muchos intentos fallidos de una persona frenan el login de las demás durante un minuto.                     | Con `bun start` o `bun dev`.                                                                  | No aplica: en local evalúa una sola persona.                                         | Sin un proxy de confianza, `x-forwarded-for` lo escribe el cliente; confiar en él dejaría saltarse el límite (G11).                                                                         |

Para evaluar sin estos errores, corre el proyecto en local.

## Limitaciones conocidas

- **La URL de producción es un adelanto, no la forma de evaluar el proyecto:** ver [Errores conocidos](#errores-conocidos).
- **Los datos se reinician** al reiniciar el servidor.
- **Las cuentas demo comparten una contraseña pública** y no hay OTP, registro ni recuperación de contraseña: son cuentas de prueba (ADR-034).
- **Solo español de México y MXN** (ADR-020); no hay i18n.
- **WebKit no corre en local en Windows** con Smart App Control; corre en CI (ADR-030).
- **`/design-system` en producción** muestra la 404 con estado 200: Next ya no puede cambiar el estado una vez empezado el streaming. La página no se indexa.

Lo que haría con más tiempo está en [DECISIONS.md → Qué haría diferente](DECISIONS.md#qué-haría-diferente-con-más-tiempo).

## Tiempo invertido

Medido por la actividad en Git: desde el primer commit (15 de diciembre, 13:06) hasta el cierre de la Fase 10 (16 de diciembre, 16:29), hubo **6 sesiones de trabajo con unas 9.7 horas de actividad**, con 113 commits y 20 Pull Requests. La medición no incluye la lectura del enunciado y la planeación previas al primer commit, ni esta documentación final.

## Documentación

- [`DECISIONS.md`](DECISIONS.md): decisiones de diseño en formato ADR, casos límite considerados y qué haría diferente.
- [`AI_USAGE.md`](AI_USAGE.md): cómo se usó la IA, qué se aceptó, qué se corrigió y qué decisiones fueron mías.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): mapa de componentes, tipos y capas.
- [`docs/PLAN.md`](docs/PLAN.md): plan por fases con su avance.
- [`docs/PROGRESS.md`](docs/PROGRESS.md): bitácora commit a commit (qué, por qué y cómo se verificó).
- Tablero: [GitHub Project](https://github.com/users/DemisRincon/projects/3), [issues](https://github.com/DemisRincon/mini-wallet/issues) y [milestones por fase](https://github.com/DemisRincon/mini-wallet/milestones). Cada fase entró por su Pull Request ([ADR-002](DECISIONS.md#adr-002--flujo-de-git-ramas-cortas-por-fase-con-pull-request-a-main)).
