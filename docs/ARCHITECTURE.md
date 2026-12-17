# Arquitectura y mapa del código

Mapa de dónde vive cada pieza y por qué. Las reglas y sus justificaciones están
en
[ADR-021](../DECISIONS.md#adr-021--estructura-del-proyecto-según-nextjs-capas-un-componente-por-archivo-y-tipos-separados).
Este archivo se actualiza en el mismo commit que agrega, mueve o borra un
archivo de `src/`.

## Capas y dirección de dependencias

```text
app/ (routing y composición)
 ├─▶ features/  (casos de uso: UI, Server Actions, contratos)
 │    ├─▶ shared/ (design system, utilidades, contrato de errores)
 │    └─▶ server/ (solo desde Server Components y Server Actions)
 ├─▶ shared/
 └─▶ server/ (DAL, sesión, servicios, repositorios; `server-only`)
          └─▶ domain/ (TypeScript puro: modelo, reglas, mensajes)
shared/ ─▶ domain/
```

`domain/` no importa nada del proyecto. Una flecha que apunte hacia arriba es un
error de diseño.

## `src/app/`: rutas

Solo contiene archivos que Next reconoce. Cada página compone componentes de
`features/` y `shared/`.

| Archivo                                           | Ruta                                                    | Tipo de render                     | Qué compone                                                                                                                                          |
| ------------------------------------------------- | ------------------------------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `layout.tsx`                                      | todas                                                   | por petición (`connection()`)      | `<html lang="es-MX">`, `viewport`, `Toaster`; espera la petición para que Next firme sus scripts con el nonce (ADR-029)                              |
| `page.tsx`                                        | `/`                                                     | redirect                           | Respaldo del `proxy`: `/home`                                                                                                                        |
| `not-found.tsx`                                   | direcciones inexistentes                                | por petición                       | `StatusPage` en español, con enlace al inicio                                                                                                        |
| `error.tsx` · `global-error.tsx`                  | errores que ninguna sección atrapó; los del layout raíz | cliente                            | `PageError`. `global-error` trae su propio `<html lang="es-MX">` y estilos                                                                           |
| `(public)/login/page.tsx`                         | `/login`                                                | por petición + streaming (ADR-029) | `LoginFormSection` en `Suspense`, `DemoAccounts`                                                                                                     |
| `(wallet)/layout.tsx`                             | área con sesión                                         | por petición + streaming           | `SkipLink`, `AppHeader` con `SignedInUser` y `LogoutButton`                                                                                          |
| `(wallet)/home/page.tsx`                          | `/home`                                                 | por petición + streaming (ADR-029) | `Greeting`, `BalanceSection` y `TransactionsSection`, cada uno en su `Suspense`; saldo y movimientos, además, en su `SectionErrorBoundary`           |
| `(wallet)/transfer/page.tsx`                      | `/transfer`                                             | por petición + streaming (ADR-029) | Paso 1: `TransferSteps` y `TransferFormSection` en `Suspense` y `SectionErrorBoundary`                                                               |
| `(wallet)/transfer/review/page.tsx`               | `/transfer/review`                                      | por petición + streaming (ADR-029) | Paso 2: `TransferSteps` y `TransferReviewSection` en `Suspense` y `SectionErrorBoundary`                                                             |
| `(wallet)/transfer/receipt/[transferId]/page.tsx` | `/transfer/receipt/[id]`                                | por petición + streaming (ADR-029) | Paso 3: el comprobante. Los `params` se esperan dentro del `Suspense` (`TransferReceiptSection`)                                                     |
| `design-system/page.tsx`                          | `/design-system`                                        | dinámico; 404 en producción        | Vitrina con `ShowcaseSection` y las demos                                                                                                            |
| `api/me/route.ts`                                 | `GET /api/me`                                           | dinámico                           | `wallet.getSummary`                                                                                                                                  |
| `api/transactions/route.ts`                       | `GET /api/transactions`                                 | dinámico                           | `wallet.listTransactions`                                                                                                                            |
| `api/contacts/route.ts`                           | `GET` y `POST /api/contacts`                            | dinámico                           | `contacts.list` y `contacts.add`                                                                                                                     |
| `api/transfers/route.ts`                          | `POST /api/transfers`                                   | dinámico                           | `transfers.send` y escenarios                                                                                                                        |
| `api/transfers/[idempotencyKey]/route.ts`         | `GET /api/transfers/[key]`                              | dinámico                           | `transfers.status`                                                                                                                                   |
| `../proxy.ts`                                     | todas las páginas                                       | antes de renderizar                | CSP con un nonce nuevo por petición (ADR-029, G1); redirecciones optimistas por sesión, renovación por actividad y salida de las sesiones terminadas |

## Componentes

Un componente por archivo; el nombre del archivo es el del componente en
kebab-case. **S** = Server Component; **C** = Client Component (`"use client"`).

### `shared/hooks/`

| Hook              | Archivo                | Para qué                                                                         |
| ----------------- | ---------------------- | -------------------------------------------------------------------------------- |
| `useOnlineStatus` | `use-online-status.ts` | `navigator.onLine` con `useSyncExternalStore`; en el servidor supone que hay red |

### `shared/ui/`: design system (ADR-016)

| Componente             | Archivo                      | S/C | Para qué                                                                                                                                    |
| ---------------------- | ---------------------------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`               | `button.tsx`                 | S   | Variantes `primary`, `secondary`, `ghost` y `danger` (en `button.variants.ts`); `loading` con `aria-busy`                                   |
| `ButtonLink`           | `button-link.tsx`            | S   | Enlace (`next/link`) con el aspecto de `Button`: conserva el prefetch y el rol de enlace                                                    |
| `TextField`            | `text-field.tsx`             | C   | Label, ayuda y error asociados por `aria-describedby`                                                                                       |
| `AmountInput`          | `amount-input.tsx`           | C   | Monto con máscara es-MX; la lógica pura está en `amount-mask.ts`                                                                            |
| `Spinner`              | `spinner.tsx`                | S   | Indicador de carga                                                                                                                          |
| `ZodJitless`           | `zod-jitless.tsx`            | C   | Apaga el JIT de Zod en el navegador para que nunca llame a `Function()` bajo la CSP (ADR-029); no pinta nada                                |
| `PageHeading`          | `page-heading.tsx`           | C   | El `<h1>` de cada página: toma el foco al llegar por navegación si estaba perdido (ADR-031)                                                 |
| `SuccessCheck`         | `success-check.tsx`          | S   | La marca de éxito del comprobante: el círculo entra y la palomita se dibuja; con movimiento reducido solo aparece (ADR-032)                 |
| `StatusPage`           | `status-page.tsx`            | S   | Página completa de "no encontrado" o error: ícono, `<h1>` (`PageHeading`), descripción y salidas                                            |
| `PageError`            | `page-error.tsx`             | C   | Lo que muestran `error.tsx` y `global-error.tsx`: nunca el mensaje del error; el `digest` como código de soporte; Reintentar e Ir al inicio |
| `Skeleton`             | `skeleton.tsx`               | S   | Espacio reservado mientras llega el contenido                                                                                               |
| `EmptyState`           | `empty-state.tsx`            | S   | Sin datos y una acción sugerida                                                                                                             |
| `ErrorState`           | `error-state.tsx`            | S   | Error con "Reintentar"                                                                                                                      |
| `Alert`                | `alert.tsx`                  | S   | Avisos `info`, `success`, `warning` y `danger` con su rol ARIA                                                                              |
| `OfflineNotice`        | `offline-notice.tsx`         | C   | "Estás sin conexión" solo mientras el navegador no tiene red (`useOnlineStatus`)                                                            |
| `RefreshOnReturn`      | `refresh-on-return.tsx`      | C   | `router.refresh()` cada vez que una página conservada en `<Activity>` reaparece; no en la primera visita (ADR-028)                          |
| `Card`                 | `card.tsx`                   | S   | Superficie con borde y sombra                                                                                                               |
| `ListItem`             | `list-item.tsx`              | S   | Fila con elemento inicial, título, descripción y elemento final                                                                             |
| `Avatar`               | `avatar.tsx`                 | S   | Iniciales con un color estable; la lógica pura está en `avatar.utils.ts`                                                                    |
| `Badge`                | `badge.tsx`                  | S   | Etiqueta con tono                                                                                                                           |
| `StatusPill`           | `status-pill.tsx`            | S   | Estado de un movimiento (Completada, Pendiente o Fallida)                                                                                   |
| `Money`                | `money.tsx`                  | S   | Monto MXN con signo según la dirección                                                                                                      |
| `Stepper`              | `stepper.tsx`                | S   | Pasos del flujo de transferencia                                                                                                            |
| `SkipLink`             | `skip-link.tsx`              | S   | "Saltar al contenido" (WCAG 2.4.1)                                                                                                          |
| `SectionErrorBoundary` | `section-error-boundary.tsx` | C   | Error boundary de una sección (`catchError` de `next/error`); `retry()` vuelve a pedir sus Server Components                                |
| `SectionErrorFallback` | `section-error-fallback.tsx` | C   | `ErrorState` con "Reintentar" y su estado de carga (`useTransition`); no muestra el error                                                   |
| `Toaster`              | `toaster.tsx`                | S   | Contenedor de sonner con los tokens del design system                                                                                       |

### `features/auth/`

| Componente              | Archivo                                  | S/C | Para qué                                                                                                                                                         |
| ----------------------- | ---------------------------------------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LoginFormSection`      | `components/login-form-section.tsx`      | S   | Lee `?returnTo=`, lo valida y renderiza el formulario                                                                                                            |
| `LoginForm`             | `components/login-form.tsx`              | C   | `useActionState`, validación en el navegador y errores                                                                                                           |
| `LoginSubmitButton`     | `components/login-submit-button.tsx`     | C   | Botón "Entrar" con el estado pendiente de `useFormStatus`                                                                                                        |
| `LoginFormSkeleton`     | `components/login-form-skeleton.tsx`     | S   | Mismo tamaño que el formulario mientras se lee `returnTo`                                                                                                        |
| `DemoAccounts`          | `components/demo-accounts.tsx`           | S   | Cuentas de prueba y su contraseña común para quien revisa el reto (ADR-020 S15, ADR-034)                                                                         |
| `LogoutButton`          | `components/logout-button.tsx`           | S   | Formulario con la Server Action `logout`                                                                                                                         |
| `SessionEndedNotice`    | `components/session-ended-notice.tsx`    | S   | "Tu sesión terminó" en el login, cuando la URL trae `reason=expired`                                                                                             |
| `SignedInMarker`        | `components/signed-in-marker.tsx`        | C   | En el layout con sesión: marca que este documento mostró datos privados                                                                                          |
| `FreshDocument`         | `components/fresh-document.tsx`          | C   | En el login: si el documento mostró el área con sesión, carga uno nuevo y descarta lo que Next guardó en `<Activity>` (G7)                                       |
| `SessionTimeoutWarning` | `components/session-timeout-warning.tsx` | C   | Dos minutos antes de vencer por inactividad: cuenta regresiva, "Seguir en la sesión" (`GET /api/me` renueva) y "Salir"; en cero, login como documento nuevo (G4) |

| Módulo                  | Qué es                                                                                                             |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `actions.ts`            | Server Actions `login` y `logout`                                                                                  |
| `signed-in-document.ts` | `markSignedIn`, `wasSignedIn` (estado del módulo, vive lo que el documento), `reloadDocument` y `goToSessionEnded` |
| `session-countdown.ts`  | `formatCountdown`: "1:05"                                                                                          |
| `schemas.ts`            | `loginSchema`, el estado inicial e `identifierError`                                                               |
| `return-to.ts`          | `safeReturnTo`: evita el open redirect                                                                             |
| `messages.ts`           | Mensajes de error del login en español                                                                             |
| `auth.types.ts`         | `LoginState`                                                                                                       |

### `features/wallet/`

| Componente                | Archivo                                    | S/C       | Para qué                                                                                    |
| ------------------------- | ------------------------------------------ | --------- | ------------------------------------------------------------------------------------------- |
| `AppHeader`               | `components/app-header.tsx`                | S         | Barra superior; slots `user` y `actions`                                                    |
| `HeaderUser`              | `components/header-user.tsx`               | S         | Avatar y nombre de pila                                                                     |
| `SignedInUser`            | `components/signed-in-user.tsx`            | S (async) | Lee el usuario con el DAL; va dentro de `Suspense`                                          |
| `Greeting`                | `components/greeting.tsx`                  | S (async) | "Hola, Ana", título del Home                                                                |
| `BalanceSection`          | `components/balance-section.tsx`           | S (async) | Lee el saldo con `getBalance`; va dentro de `Suspense`                                      |
| `BalanceCard`             | `components/balance-card.tsx`              | S         | Saldo con `aria-live="polite"` y la acción "Enviar dinero"                                  |
| `BalanceCardSkeleton`     | `components/balance-card-skeleton.tsx`     | S         | Mismo tamaño que `BalanceCard`, para que nada salte                                         |
| `TransactionsSection`     | `components/transactions-section.tsx`      | S (async) | Lee los últimos movimientos y los agrupa por día en el servidor                             |
| `TransactionList`         | `components/transaction-list.tsx`          | S         | Una lista con título por día ("Hoy", "Ayer", "14 de diciembre")                             |
| `TransactionItem`         | `components/transaction-item.tsx`          | S         | Contraparte, "Enviaste" o "Recibiste", hora, monto con signo y estado si no está completada |
| `TransactionListSkeleton` | `components/transaction-list-skeleton.tsx` | S         | Filas con la altura de `TransactionItem`                                                    |
| `TransactionsEmpty`       | `components/transactions-empty.tsx`        | S         | Historial vacío con la acción "Hacer mi primera transferencia"                              |

| Módulo            | Qué es                                                                                        |
| ----------------- | --------------------------------------------------------------------------------------------- |
| `contracts.ts`    | Schemas Zod de `/api/me` y `/api/transactions`, compartidos con el cliente                    |
| `group-by-day.ts` | `groupByDay`: agrupa el historial por día de la Ciudad de México, con el `now` de la petición |
| `wallet.types.ts` | `TransactionGroup`                                                                            |

### `features/transfers/`

| Módulo                                     | S/C | Qué es                                                                                                                                                                          |
| ------------------------------------------ | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `contracts.ts`                             | —   | Schemas Zod de `/api/transfers`                                                                                                                                                 |
| `transfer-form.ts`                         | —   | `checkTransferForm`: reglas del dominio por campo; `shouldShowAmountProblem`: en vivo o al salir del campo (ADR-026)                                                            |
| `review.ts`                                | —   | `buildReview`: resumen validado, o `null` si no hay borrador, el contacto ya no existe o el saldo cambió                                                                        |
| `api.ts`                                   | —   | `sendTransfer` (clave en el header `Idempotency-Key`) y `getTransferStatus`                                                                                                     |
| `submission.ts`                            | —   | `submissionReducer`: máquina de estados del envío; `classifySubmissionFailure`: qué puede hacer la persona después de cada fallo (ADR-027)                                      |
| `use-transfer-submission.ts`               | C   | `useTransferSubmission`: envía, reintenta con la misma clave y verifica después de un timeout                                                                                   |
| `scenario-options.ts`                      | —   | Opciones del selector de escenario: Aleatorio y los cinco resultados (ADR-035)                                                                                                  |
| `receipt.ts`                               | —   | `receiptShareText`: texto para compartir, con el identificador enmascarado y sin el saldo (G6)                                                                                  |
| `draft/transfer-draft-store.ts`            | —   | `createTransferDraftStore`: Zustand con `persist(sessionStorage)` y `skipHydration` (ADR-025)                                                                                   |
| `draft/transfer-draft-provider.tsx`        | C   | `TransferDraftProvider ownerId`: uno por paso; rehidrata, reclama el borrador y luego marca `hydrated`; al ocultarse vuelve a "no hidratado" (ADR-028)                          |
| `draft/transfer-draft-context.ts`          | C   | Contexto que lleva el store y si ya se rehidrató                                                                                                                                |
| `draft/use-transfer-draft.ts`              | C   | `useTransferDraft(selector)`, `useTransferDraftHydrated()`                                                                                                                      |
| `components/transfer-steps.tsx`            | S   | `Stepper` con los tres pasos: Datos, Revisar, Comprobante                                                                                                                       |
| `components/transfer-form-section.tsx`     | S   | Lee sesión, saldo y contactos; monta provider y formulario                                                                                                                      |
| `components/transfer-form.tsx`             | C   | Paso 1: monto, destinatario y contacto nuevo. "Continuar" siempre activo (ADR-026); "Cancelar" olvida el borrador                                                               |
| `components/transfer-form-skeleton.tsx`    | S   | Esqueleto del formulario                                                                                                                                                        |
| `components/transfer-review-section.tsx`   | S   | Lee saldo y contactos frescos; monta provider y resumen                                                                                                                         |
| `components/transfer-review.tsx`           | C   | Paso 2: espera el borrador; muestra el resumen y "Enviar", o regresa al paso 1 con `replace`. Al terminar con éxito olvida el borrador y reemplaza la página con el comprobante |
| `components/transfer-confirmation.tsx`     | C   | "Enviar $X" con `useTransferSubmission`: spinner, aviso de espera larga, aviso sin conexión y foco en el resultado                                                              |
| `components/scenario-select.tsx`           | C   | "Resultado de la prueba": `<select>` nativo para elegir el escenario del envío (ADR-035)                                                                                        |
| `components/transfer-result.tsx`           | S   | Un `switch` exhaustivo sobre la clase del fallo: qué pasó y la única acción siguiente (ADR-027)                                                                                 |
| `components/transfer-summary.tsx`          | S   | Monto, destinatario, comisión y saldo después del envío, en una `dl`                                                                                                            |
| `components/transfer-review-skeleton.tsx`  | S   | Esqueleto del resumen                                                                                                                                                           |
| `components/transfer-receipt-section.tsx`  | S   | Espera los `params` y lee el comprobante. Un folio desconocido o ajeno muestra `ReceiptNotFound`, sin `notFound()`, que dentro del streaming causaba React #419                 |
| `components/receipt-not-found.tsx`         | S   | La misma respuesta para un folio desconocido o ajeno, con enlace a los movimientos; en Vercel explica el error conocido (ADR-036)                                               |
| `components/transfer-receipt.tsx`          | S   | Paso 3: monto, destinatario enmascarado, fecha y hora, folio, estado y saldo después; "Volver al inicio"                                                                        |
| `components/share-receipt-button.tsx`      | C   | Web Share API; si no existe o la niega, copia al portapapeles con un toast                                                                                                      |
| `components/transfer-receipt-skeleton.tsx` | S   | Esqueleto del comprobante                                                                                                                                                       |

### `features/contacts/`

| Módulo                            | S/C | Qué es                                                                          |
| --------------------------------- | --- | ------------------------------------------------------------------------------- |
| `contracts.ts`                    | —   | Schemas Zod de `/api/contacts`                                                  |
| `api.ts`                          | —   | `saveContact`: `POST /api/contacts` con el cliente de la API                    |
| `search.ts`                       | —   | `filterContacts`: sin acentos, por dígitos; el elegido siempre visible          |
| `messages.ts`                     | —   | `contactSaveProblem`: cada fallo, a su campo o a una alerta (switch exhaustivo) |
| `components/recipient-picker.tsx` | C   | Radios nativos en `fieldset`, búsqueda con más de 3 contactos                   |
| `components/recipient-option.tsx` | C   | Una fila: avatar decorativo, nombre, identificador enmascarado                  |
| `components/new-contact-form.tsx` | C   | Disclosure con formulario propio; guarda, agrega y elige                        |

### `features/known-issues/` (ADR-036)

| Módulo                              | S/C | Qué es                                                                                               |
| ----------------------------------- | --- | ---------------------------------------------------------------------------------------------------- |
| `messages.ts`                       | —   | Textos de los errores conocidos y el enlace a la sección del README                                  |
| `components/known-issue-banner.tsx` | S   | Aviso "Error conocido de esta demo", solo en Vercel; en el login y en todas las páginas de la wallet |

### `features/design-system/`: solo para la vitrina

| Componente          | Archivo                              | S/C |
| ------------------- | ------------------------------------ | --- |
| `ShowcaseSection`   | `components/showcase-section.tsx`    | S   |
| `AmountDemo`        | `components/amount-demo.tsx`         | C   |
| `LoadingButtonDemo` | `components/loading-button-demo.tsx` | C   |
| `RetryDemo`         | `components/retry-demo.tsx`          | C   |
| `ToastDemo`         | `components/toast-demo.tsx`          | C   |

## Tipos

Regla (ADR-021): los tipos escritos a mano que usan otros módulos van en
`<módulo>.types.ts`. Los derivados de un valor (`typeof`, `z.infer`,
`ReturnType`) se quedan junto al valor, y las props, en su componente.

| Archivo                                                              | Tipos                                                                                                                            |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `domain/shared/brand.types.ts`                                       | `Brand<T, Name>`                                                                                                                 |
| `domain/shared/result.types.ts`                                      | `Ok`, `Err`, `Result`                                                                                                            |
| `domain/shared/ids.types.ts`                                         | `UserId`, `ContactId`, `TransferId`, `IdempotencyKey`, `InvalidId`, `InvalidIdempotencyKey`                                      |
| `domain/money/money.types.ts`                                        | `Cents`, `AmountError`                                                                                                           |
| `domain/identity/identifier.types.ts`                                | `Email`, `MxPhone`, `Identifier`, `IdentifierError`                                                                              |
| `domain/transfer/transfer.types.ts`                                  | `TransferRuleViolation`, `Recovery`, `RecipientRef`, `TransferDraft<R>`, `ValidTransfer<R>`, `TransferRule`                      |
| `domain/user.types.ts` · `contact.types.ts` · `transaction.types.ts` | `User` · `Contact` · `Transaction` y `TransactionStatus`                                                                         |
| `features/auth/auth.types.ts`                                        | `LoginState`                                                                                                                     |
| `features/contacts/contacts.types.ts`                                | `ContactSaveProblem`                                                                                                             |
| `shared/api/client.types.ts`                                         | `ApiFailure`, `RequestOptions`                                                                                                   |
| `features/transfers/transfer-form.types.ts`                          | `TransferFormInput`, `AmountProblem`, `FieldProblem`, `TransferFormCheck`, `TransferReview`                                      |
| `features/transfers/submission.types.ts`                             | `TransferRequest`, `SubmissionFailure`, `SubmissionState`, `SubmissionAction`                                                    |
| `server/queries/transfer.types.ts`                                   | `TransferFormData`                                                                                                               |
| `server/queries/receipt.types.ts`                                    | `TransferReceiptData`                                                                                                            |
| `features/transfers/draft/transfer-draft.types.ts`                   | `TransferDraftData`, `TransferDraftActions`, `TransferDraftState`                                                                |
| `features/wallet/wallet.types.ts`                                    | `TransactionGroup`                                                                                                               |
| `server/db/mock-db.types.ts`                                         | `UserRecord`, `MockDb`, `TransferRecord`, `SessionRecord`                                                                        |
| `server/repositories/ports.types.ts`                                 | Puertos: `UserRepository`, `SessionRepository`, `WalletRepository`, `ContactRepository`, `TransferRepository`, `Account`, `Page` |
| `server/services/*.types.ts`                                         | `LoginError`, `WalletUnavailable`, `AddContactError`, `SendTransferInput`, `SendTransferError`, `SendTransferOk`                 |
| `server/auth/session-token.types.ts`                                 | `SessionClaims`                                                                                                                  |
| `server/security/rate-limit.types.ts`                                | `RateLimiter`, `RateLimitResult`                                                                                                 |
| `server/audit/audit.types.ts`                                        | `AuditEvent` (solo ids, montos y códigos: un dato personal no compila), `AuditEntry`                                             |
| `server/http/handler.types.ts`                                       | `RequestContext`, `AuthedContext`, `Step`                                                                                        |
| `server/mock/latency.types.ts` · `scenarios.types.ts`                | `Delay` · `ScenarioPicker`                                                                                                       |

**Tipos derivados que se quedan junto a su valor:**

- `TransferFailure`: en `domain/transfer/errors.ts`;
- `Scenario`: en `features/transfers/contracts.ts`, porque el selector de la
  revisión ofrece la misma lista que acepta el servidor (ADR-035);
- `ProblemCode` y `Problem`: en `shared/api/problem.ts`;
- `ServerEnv`: en `server/env.ts`;
- `Services`: en `server/container.ts`;
- `Repositories`: en `server/repositories/in-memory.ts`;
- los DTO `*Dto` y `*Response`: en cada `features/*/contracts.ts`;
- `BadgeProps`: en `shared/ui/badge.tsx`.

## Utilidades (`src/shared/lib/`)

| Módulo               | Qué es                                                                                                         |
| -------------------- | -------------------------------------------------------------------------------------------------------------- |
| `cn.ts`              | Une clases de Tailwind sin conflictos (`tailwind-merge` con los tokens propios)                                |
| `dates.ts`           | Fechas en hora de la Ciudad de México (ADR-020, S16): `calendarDay`, `dayLabel` ("Hoy", "Ayer") y `formatTime` |
| `identifier-mask.ts` | `maskIdentifier` ("55 •••• 7890", "lu•••@wallet.test"; ADR-022, G6) y `formatIdentifier`                       |

## Cliente de la API (`src/shared/api/`)

| Módulo                | Qué es                                                                                                                                                                        |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `problem.ts`          | Contrato de errores RFC 9457, compartido por servidor y cliente (ADR-013)                                                                                                     |
| `client.ts`           | `requestJson(url, schema, options)`: `fetch` tipado que **nunca lanza**. Devuelve `Result`, valida la respuesta con Zod y distingue `NETWORK_ERROR`, `TIMEOUT` y `UNEXPECTED` |
| `session-activity.ts` | Último contacto con el servidor (`touchSession`), para estimar cuándo vence la sesión por inactividad                                                                         |

## Servidor (`src/server/`)

| Módulo                                          | Responsabilidad                                                                                                                                                |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `env.ts`                                        | Variables de entorno validadas con Zod (ADR-008)                                                                                                               |
| `dal.ts`                                        | `verifySession` (con `await io()` antes de leer el reloj), `getCurrentUser`: la autorización real (ADR-006)                                                    |
| `queries/wallet.ts`                             | `getBalance`, `getRecentTransactions`: datos para Server Components; convierten el `Result` en valor o excepción para el error boundary (precisión de ADR-021) |
| `queries/transfer.ts`                           | `getTransferFormData`: id de quien envía y saldo para el formulario de transferencia                                                                           |
| `queries/receipt.ts`                            | `getTransferReceipt`: el comprobante de una transferencia propia; mal formado, desconocido o ajeno dan el mismo `null`                                         |
| `auth/session-token.ts`                         | Token HMAC puro (Web Crypto): `userId.sid.issuedAt.expiresAt.firma`, expiración por inactividad y tope absoluto (ADR-022, G4)                                  |
| `auth/session-cookie.ts`                        | Opciones de la cookie, `peekSession` (firma y expiración, para el proxy) y renovación; no carga la DB                                                          |
| `auth/password.ts`                              | Hash de contraseñas con scrypt (`node:crypto`), comparación en tiempo constante y hash señuelo (ADR-034)                                                       |
| `auth/session.ts`                               | Crear (registra el `sid`), cerrar (lo revoca) y leer la sesión con el chequeo completo: firma, expiración y que no esté revocada (ADR-022, G5)                 |
| `container.ts`                                  | Raíz de composición: conecta repositorios y servicios (ADR-005)                                                                                                |
| `services/*.ts`                                 | Casos de uso: `auth`, `wallet`, `contacts`, `transfers`                                                                                                        |
| `repositories/in-memory.ts`                     | Adaptador en memoria de los puertos (`ports.types.ts`)                                                                                                         |
| `db/mock-db.ts` · `db/seed.ts`                  | Base de datos mock en `globalThis` y datos de demostración                                                                                                     |
| `http/handler.ts`                               | `handle`, `withSession`, `withUserRateLimit` (429 con `Retry-After`), `sameOrigin`, `validationProblem`, `readJson`                                            |
| `security/rate-limit.ts` · `security/limits.ts` | Ventana deslizante con reloj inyectable; los límites del login, las transferencias y los contactos (ADR-022, G2; S18)                                          |
| `security/csp.ts`                               | `contentSecurityPolicy(nonce)` y `newNonce()`: la política de G1, pura para que el proxy la use sin cargar servicios (ADR-029)                                 |
| `security/client-ip.ts`                         | `clientIp(xff, trust)`: la IP del límite de login. Se confía en `x-forwarded-for` solo en Vercel (G11)                                                         |
| `audit/audit.ts`                                | `audit(event, requestId)`: una línea JSON por evento en stdout; `pseudonym()` (HMAC) para quien aún no tiene cuenta identificada (ADR-022, G8)                 |
| `http/problem.ts`                               | Respuestas RFC 9457 (ADR-013)                                                                                                                                  |
| `http/serialize.ts`                             | Dominio → DTO                                                                                                                                                  |
| `mock/latency.ts` · `mock/scenarios.ts`         | Latencia simulada y sorteo de escenarios (ADR-014)                                                                                                             |

## Pruebas de punta a punta (`e2e/`, ADR-030)

| Archivo                   | Qué cubre                                                                                                                        |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `../playwright.config.ts` | Un servidor de producción por proyecto: `desktop-chrome`, `mobile-chrome` y, en CI, `mobile-safari`. Las pruebas corren en serie |
| `fixtures.ts`             | `guard` (falla con violaciones del CSP o errores sin atrapar), `signIn`, `forceScenarios`, `apiBalance`, `mxn`                   |
| `*.spec.ts`               | Un archivo por flujo; la lista está en PLAN, Fase 9                                                                              |
