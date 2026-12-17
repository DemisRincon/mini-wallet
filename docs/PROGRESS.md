# Bitácora de progreso

Cada commit agrega una entrada aquí (la más reciente arriba). Explica qué
cambió, por qué, y en qué estado queda el proyecto después de ese commit. El
plan completo está en [`PLAN.md`](./PLAN.md).

Plantilla:

```md
## <fecha> — <tipo(scope)>: <resumen> · Fase N

**Qué cambió:** … **Por qué:** … **Estado actual:** qué funciona / qué aún no y
por qué. **Cómo verificar:** comandos o pasos manuales.
```

---

## 2026-12-17 — docs: ARCHITECTURE y PLAN legibles como texto · Fase 13 · rama `docs/readable-architecture-plan` · #92

**Qué:**

- `docs/ARCHITECTURE.md`: los mapas de rutas, componentes y módulos eran tablas
  de hasta 300 columnas. Ahora cada archivo es una línea:
  `Componente · archivo · S/C: para qué`. Antes de cada lista, una línea dice
  qué es cada campo. La única tabla que cabe en 80 columnas se queda.
- `docs/PLAN.md`: las tablas pasaron a listas con sublistas.
- Los enlaces con ancla larga a los ADR ahora dicen solo "ADR-NNN".
- El texto no cambió. ADR-039 registra el formato de una línea para los mapas.

**Por qué:** ADR-039.

**Estado actual:** ARCHITECTURE no tiene líneas de más de 80 caracteres. En PLAN
solo quedan las del árbol de carpetas, que es código. Falta PROGRESS (#93).

**Cómo verificar:** abre los dos archivos en el editor.

---

## 2026-12-17 — docs: DECISIONS legible como texto · Fase 13 · rama `docs/readable-decisions` · #91

**Qué:**

- El índice ya no es una tabla de 250 caracteres de ancho. Ahora es una lista
  alineada: `ADR-001  Título`.
- Las 13 tablas anchas pasaron a listas, también las que estaban dentro de citas
  o de listas. Cada fila es un elemento con la primera columna en negritas y las
  demás como sublista. Por ejemplo: supuestos S1–S20, brechas G1–G11, amenazas,
  escenarios, la política CSP.
- Los enlaces con ancla larga a otros ADR quedaron como "ADR-NNN".
- El texto no cambió, salvo tres líneas con negritas anidadas que se rompieron
  al convertir.

**Por qué:** ADR-039.

**Estado actual:** en `DECISIONS.md` solo quedan pasando de 80 columnas algunos
títulos `##`, que no se pueden cortar, y dos líneas de código. Siguen
ARCHITECTURE, PLAN (#92) y PROGRESS (#93).

**Cómo verificar:** abre `DECISIONS.md` en el editor.

---

## 2026-12-17 — docs: README y AI_USAGE reescritos para leerse como texto · Fase 13 · rama `docs/readable-readme` · #90

**Qué:**

- README reescrito para leerse como texto:
  - índice numerado e inicio rápido primero;
  - cómo probar los escenarios en pasos;
  - las tablas anchas pasaron a listas: cuentas, librerías, estado, variables,
    ambientes y errores conocidos;
  - scripts en un bloque alineado;
  - ADR citados por número, sin anclas largas;
  - números de pruebas al día: 834 unitarias, 93 % de líneas.
- `AI_USAGE.md`: tablas convertidas en listas, más lo nuevo de las fases 12 y 13
  (correcciones de la revisión, auditoría, bun y documentación).
- ADR-039 justifica el formato.

**Por qué:** la documentación se lee en el editor y era ilegible (ADR-039).

**Estado actual:** README y `AI_USAGE.md` sin líneas de más de 80 caracteres,
salvo un comando que no se puede partir. Siguen DECISIONS, ARCHITECTURE, PLAN y
PROGRESS (#91 a #93).

**Cómo verificar:** abre `README.md` en el editor, sin vista previa.

---

## 2026-12-17 — docs: Markdown con líneas de 80 columnas · Fase 13 · rama `docs/readable-readme` · #90

**Qué:** prettier corta ahora la prosa de los `.md` a 80 columnas
(`proseWrap: "always"`). Todos los documentos se reformatearon de forma
mecánica, sin cambiar el texto. `AGENTS.md` queda fuera, porque lo reescribe
`next dev`.

**Por qué:** la documentación se lee en el editor como texto plano, y cada
párrafo era una sola línea de cientos de caracteres.

**Estado actual:** la prosa ya cabe en 80 columnas. Las tablas anchas siguen
ahí; cada documento las convierte en su propio PR (#90 a #93).

**Cómo verificar:** `bun run format:check`.

---

## 2026-12-16 — docs: por qué bun y cómo instalarlo · Fase 13 · rama `docs/bun-install` · #89

**Qué:**

- ADR-038 justifica bun: instala paquetes, corre scripts y audita dependencias.
  Next, Jest y Playwright siguen corriendo sobre Node 24.
- Compara con npm, pnpm y yarn, y deja escritas las consecuencias.
- Nuevo `docs/INSTALL.md`, paso a paso para Windows, macOS y Linux: Node, bun
  1.3.14 exacto, levantar el proyecto, build de producción, pruebas, problemas
  comunes y cómo desinstalar.
- Los comandos de instalación salen de la documentación oficial de bun.
- El README enlaza la guía desde "Requisitos".

**Por qué:** en la revisión se pidió justificar bun y explicar cómo instalarlo.

**Estado actual:** abre la Fase 13. La guía ya está escrita con líneas cortas,
legible como texto.

**Cómo verificar:** sigue `docs/INSTALL.md` en una máquina sin bun.

---

## 2026-12-16 — fix(security): returnTo normalizado, movimientos sin identificador, limitador y repositorio · Fase 12 · rama `fix/audit-hardening` · #84

**Qué:**

- `safeReturnTo` revisa la ruta ya normalizada: `/.//evil.example` terminaba en
  `//evil.example`, una redirección abierta después del login.
- Los movimientos solo llevan el nombre de la otra persona. El correo o celular
  ya no se guarda en el movimiento ni sale por `GET /api/transactions`.
- El limitador de intentos borra las llaves inactivas una vez por ventana.
- `Cache-Control: private, no-store` explícito en `/home` y `/transfer/*`, con
  un E2E que lo revisa.
- `.gitignore` ignora llaves y certificados; se quita `ignoreScripts`, que nadie
  lee, de `package.json`; el README explica que `bun start` necesita
  `SESSION_SECRET`.

**Por qué:** hallazgos y notas de la auditoría de seguridad (ADR-037).

**Estado actual:** pruebas nuevas para cada cambio; gate y E2E de Chrome verdes.

**Cómo verificar:**
`bun run test -- src/features/auth/return-to src/server/security src/app/api`.

---

## 2026-12-16 — fix(proxy): matcher con prefijos exactos y sin cierre de sesión desde otro sitio · Fase 12 · rama `fix/audit-hardening` · #84

**Qué:**

- El matcher del proxy excluye `/api` y lo que va debajo, `_next/static/`,
  `_next/image` y `favicon.ico`. Ya no se salta páginas que empiecen con "api" o
  terminen en `.txt` o `.png`, que se quedaban sin CSP.
- `/login?reason=expired` ya no borra la cookie si un enlace de otro sitio llega
  con una sesión viva (`Sec-Fetch-Site: cross-site`). Las redirecciones propias
  siguen limpiándola.
- `Secure` según el Host se mantiene; la razón está en ADR-037.

**Por qué:** notas de endurecimiento de la auditoría de seguridad (ADR-037).

**Estado actual:** 31 pruebas del proxy, con casos nuevos del matcher y de
`Sec-Fetch-Site`; gate y E2E de Chrome verdes.

**Cómo verificar:** `bun run test -- src/proxy`.

---

## 2026-12-16 — fix(auth): revocar sesiones desconocidas y la anterior al iniciar sesión · Fase 12 · rama `fix/audit-hardening` · #84

**Qué:**

- Al cerrar sesión, si el `sid` no está en memoria (reinicio del servidor u otra
  instancia), se guarda igual como revocado. Antes no se guardaba nada y una
  copia del token seguía sirviendo hasta 2 h.
- Iniciar sesión revoca la sesión que el navegador ya traía.

**Por qué:** hallazgo de la auditoría de seguridad: rompía la garantía G5 de
ADR-022 (ADR-037).

**Estado actual:** pruebas nuevas en `dal.test.ts` (sesión desconocida revocada)
y `actions.test.ts` (un segundo login revoca el primero); gate verde.

**Cómo verificar:** `bun run test -- src/server/dal src/features/auth/actions`.

---

## 2026-12-16 — feat(known-issues): avisos de errores conocidos en la app · Fase 12 · rama `feat/known-issues` · #83

**Qué:**

- Aviso "Error conocido de esta demo" en el login y en todas las páginas de la
  wallet, solo en Vercel (`VERCEL=1`). Explica que, después de enviar, el saldo
  o el comprobante pueden no coincidir entre pantallas, y enlaza a la sección
  del README.
- "No encontramos este comprobante" agrega, en Vercel, una nota: si se acaba de
  enviar, el envío sí se hizo.
- `Alert` acepta un `role`: el aviso usa `status` para no interrumpir al lector
  de pantalla en cada página.
- README: nueva sección **Errores conocidos**, con cada error, dónde pasa, dónde
  se avisa y por qué no se corrige.
- El login dice ahora "Entra con el correo o celular de tu cuenta y tu
  contraseña".

**Por qué:** lo que no se corrige debe avisarse en la app, no solo en la
documentación (ADR-036).

**Estado actual:** gate verde. Verificado en Chrome con un build de producción y
`VERCEL=1`: el aviso aparece en el login, el inicio y el comprobante no
encontrado; sin `VERCEL` no aparece.

**Cómo verificar:** `VERCEL=1 SESSION_SECRET=<32+ caracteres> bun start` y abre
`/login`.

---

## 2026-12-16 — feat(transfers): selector de escenario en la revisión · Fase 12 · rama `feat/scenario-selector` · #82

**Qué:**

- La revisión tiene el selector **Resultado de la prueba**: Aleatorio (por
  defecto), Éxito, Error de red, Fondos insuficientes, Tiempo agotado y Error
  desconocido.
- El escenario elegido decide el primer envío. Si fue un error, el reintento
  pide éxito, así se ve también la recuperación.
- El servidor acepta siempre el header `x-mock-scenario`, solo con la lista
  cerrada, que ahora vive en el contrato compartido. Un valor desconocido da 400
  con un mensaje fijo que no repite el valor.
- Se elimina `MOCK_SCENARIOS_OVERRIDE` de env, CI, Playwright y `.env.example`.

**Por qué:** en la revisión se pidió que todos los errores se puedan probar
fácil, con cualquier cuenta y también en la URL desplegada (ADR-035).

**Estado actual:** gate verde; 40 E2E de Chrome pasan, incluido uno nuevo que
elige "Error de red" en la interfaz, reintenta y verifica que el saldo baja una
sola vez.

**Cómo verificar:** en `/transfer/review`, elige "Fondos insuficientes" y envía:
aparece "No tienes saldo suficiente" y el saldo no cambia.

---

## 2026-12-16 — feat(auth): el login pide contraseña · Fase 12 · rama `feat/password-login` · #81

**Qué:**

- El formulario tiene un campo **Contraseña** (`type="password"`,
  `autocomplete="current-password"`), validado en el cliente y en la Server
  Action con el mismo esquema.
- El servicio compara con scrypt. Si la cuenta no existe, compara contra el hash
  señuelo, así tarda lo mismo.
- Correo inexistente y contraseña incorrecta dan el mismo error,
  `INVALID_CREDENTIALS`, y el mismo mensaje. La falla simulada de `jorge.salas@`
  solo aparece con la contraseña correcta, para no revelar que la cuenta existe.
- Una contraseña incorrecta cuenta para el límite de 5 fallos cada 15 minutos
  por identificador.
- La contraseña nunca vuelve en el estado del formulario: tras un intento
  fallido el campo queda vacío y recibe el foco.
- El hash viaja solo por `findCredentials`, un método del repositorio que usa
  únicamente el login.
- La tarjeta de cuentas de prueba y el README muestran la contraseña común
  `Demo1234!`.

**Por qué:** en la revisión se pidió que el login lleve contraseña (ADR-034).

**Estado actual:** 813 pruebas unitarias y 39 E2E de Chrome pasan; hay pruebas
nuevas para contraseña vacía, incorrecta, bloqueo tras 5 fallos y que la
contraseña no regresa al cliente.

**Cómo verificar:** `bun run check` y
`bunx playwright test --project=desktop-chrome`. En `/login`,
`ana.lopez@wallet.test` con `Demo1234!` entra; con otra contraseña aparece "No
pudimos iniciar sesión con esos datos".

---

## 2026-12-16 — refactor(seed): correos acordes al nombre en las cuentas demo · Fase 12 · rama `feat/password-login` · #81

**Qué:** cada cuenta demo usa `nombre.apellido@wallet.test`: `ana.lopez@` (antes
`demo@`), `mariana.ortiz@` (`empty@`), `carlos.mendez@` (`broke@`),
`elena.ruiz@` (`error@`), `jorge.salas@` (`down@`), y los destinatarios
`luis.perez@`, `sofia.ramirez@`, `diego.cruz@` y `valeria.torres@`. Se
actualizaron pruebas, E2E y README. Los ids internos (`usr_demo`, …) no cambian.

**Por qué:** en la revisión, `demo@wallet.test` mostraba "Ana López"; un correo
que no corresponde al nombre confunde a quien revisa (ADR-034).

**Estado actual:** las 805 pruebas pasan. El login todavía entra sin contraseña
(siguiente commit).

**Cómo verificar:** `bun run test`; en `/login`, la tarjeta de cuentas de prueba
muestra los correos nuevos.

---

## 2026-12-16 — feat(auth): hash de contraseñas con scrypt · Fase 12 · rama `feat/password-login` · #81

**Qué:** `server/auth/password.ts` guarda contraseñas con scrypt de
`node:crypto`: sal aleatoria, formato `scrypt$N$r$p$sal$hash` y comparación con
`timingSafeEqual`. Incluye un hash señuelo para comparar cuando la cuenta no
existe, así un identificador desconocido tarda lo mismo que una contraseña
incorrecta.

**Por qué:** en la revisión se pidió que el login lleve contraseña; en una app
bancaria entrar solo con el correo no tiene sentido (ADR-034). scrypt viene en
Node: bcrypt y argon2 traen binarios nativos que Smart App Control bloquea.

**Estado actual:** el módulo existe con 11 pruebas; el login todavía no lo usa
(siguiente commit).

**Cómo verificar:** `bun run test -- src/server/auth/password.test.ts`.

---

## 2026-12-16 — docs: AI_USAGE.md · Fase 11 · rama `docs/final` · #50

**Qué:** cómo se usó la IA, a partir de datos registrados y no de memoria:

- **Herramientas:** Claude Code y sus skills de revisión, y Claude in Chrome. Se
  dice claro que el código lo escribió la IA.
- **Decisiones mías:** el proceso por fases con ramas y PRs, la documentación en
  cada commit, el español, la estructura de Next (ADR-021), justificar los
  supuestos, la seguridad de banco (Fase 8.5) y correr sin DB (ADR-024).
- **Correcciones mías,** y diez errores de la IA que detectaron las pruebas, la
  CI o la revisión, cada uno con su corrección. Incluye los dos commits que
  entraron con el gate fallando.

**Revisado antes del commit:** dos afirmaciones del borrador eran imprecisas y
se corrigieron. Lo de la DB: propuse un archivo, y el análisis mostró que la
memoria bastaba. Y el borrador atribuía al autor los permisos del tablero, algo
que no está registrado.

---

## 2026-12-16 — docs: DECISIONS final: casos límite y qué haría diferente · Fase 11 · rama `docs/final` · #49

**Qué:**

- **El índice se regeneró a partir de los encabezados.** Le faltaban los ADR 027
  a 033, y del 021 al 026 no tenían estado. Ahora tiene los 33, con estado, y un
  script comprobó que ningún enlace interno quede roto, tampoco los del README.
- **Casos límite considerados:** dinero, reglas, envío y red, sesión y datos
  ajenos, navegación. Cada uno con dónde está su prueba; se listaron a partir de
  los nombres reales de las pruebas, no de memoria.
- **Qué haría diferente con más tiempo:**
  - **Producto:** BD transaccional, Redis, autenticación real, contract tests,
    observabilidad, feature flags, i18n, Storybook, `zod/mini`.
  - **Proceso:** E2E y Safari desde el principio, el foco desde el diseño, y un
    hook `pre-commit` para que el gate impida el commit. Dos veces entró un
    commit con el gate fallando.

---

## 2026-12-16 — docs: README final · Fase 11 · rama `docs/final` · #48

**Qué:** el README pasa de "en construcción" a entregable.

- **Qué hace la app,** con los cinco escenarios.
- **Cuentas de prueba** en una tabla, con lo que muestra cada una.
- **Cómo ver los escenarios:** sorteo 60/10 o el header `x-mock-scenario`. Se
  corrigió una promesa vieja del README: decía que la interfaz para elegir el
  escenario "llega con la pantalla de confirmación". No llegó, a propósito: un
  producto real no tiene ese control.
- **Diagrama de arquitectura** (Mermaid) y **manejo de estado**, con el porqué
  de Zustand.
- **Librerías y por qué; pruebas** (794 unitarias, 114 E2E en CI);
  **seguridad.**
- **Limitaciones conocidas; tiempo invertido,** medido por la actividad en Git.

**Verificado contra el código:** la primera versión decía `SameSite=Strict` y
que `empty@` no tenía contactos. La cookie es `Lax` y la cuenta tiene dos
contactos; se corrigió antes del commit.

---

## 2026-12-16 — fix(ui): un solo título en la página 404 · Fase 10 · rama `fix/not-found-title` · #45

**Hallazgo al verificar producción (después del PR #78):**

- **La 404 llevaba dos `<title>`:** el "Mini Wallet" del layout y el de la
  página. El navegador mostraba el correcto, pero el HTML quedaba duplicado.
- **`/design-system` en producción** mostraba la 404 con el título "Mini
  Wallet".

**Qué:**

- **`not-found.tsx`** usa `export const metadata` (la plantilla del layout
  agrega "· Mini Wallet") en lugar de un `<title>` de React.
- **`/design-system`** da en producción el título de la 404, porque al llamar a
  `notFound()` desde la página gana la metadata de la página.
- **El E2E** ahora exige estado 404, un solo `<title>` y el título correcto en
  ambas rutas.

**`/design-system` sigue respondiendo 200 en producción.** Es el comportamiento
documentado de Next: una vez empezado el streaming ya no cambia el estado. La
página lleva `noindex` y muestra la 404.

**Resto de producción, verificado:** 404 en español con estado 404,
`lang="es-MX"` y CSP con nonce.

---

## 2026-12-16 — test(e2e): axe espera a que terminen las animaciones · Fase 10 · rama `feat/hardening` · #46

**Hallazgo en la CI del PR #78:** axe midió el contraste del estado "Completada"
del comprobante a mitad del fundido (ADR-032), todavía semitransparente, y falló
en modo claro. En reposo el contraste pasa: en modo oscuro y en local sí pasó.

**Qué:** `expectAccessible` espera a que terminen las animaciones finitas antes
de correr axe. Las infinitas (spinner, skeleton) no se esperan, y una animación
cancelada cuenta como terminada; esto último lo encontró la primera versión del
arreglo (`AbortError`).

**Verificado:** 34 de 34 en local (a11y, motion, focus).

---

## 2026-12-16 — docs: revisión final de código de la Fase 10 · rama `feat/hardening` · #47

**Qué:** `/code-review` en nivel high sobre todo el diff de la fase
(`main...feat/hardening`): el foco en el título, las páginas de error, las
microinteracciones y la revisión del bundle. **Sin hallazgos importantes.**

**Falta de la fase:** verificar producción después del merge.

---

## 2026-12-16 — chore(deps): revisión del bundle; se quita `ts-node` · Fase 10 · rama `feat/hardening` · #47 · ADR-033

**Medido (gzip, primera carga):** de 199 KB (`/`, 404) a 217 KB (`/transfer`).
La base común es casi todo: React DOM 72 KB, el router de Next 51 KB, Zod 30 KB
y Sonner 9 KB. Lo propio de cada ruta suma 18 KB o menos.

**Hallazgos:**

- **`ts-node` sobraba.** Jest 30 carga `jest.config.ts` con el TypeScript nativo
  de Node 24. Se probó corriendo Jest sin el paquete, y se quitó.
- **Las demás dependencias se usan,** directa o indirectamente (peers,
  configuración, scripts).
- **Zod se queda en el cliente:** valida cada respuesta de la API y el
  formulario de login.
- **Ningún código del servidor en los chunks:** ni secretos, ni HMAC, ni scrypt,
  ni la mock DB.

**Descartado:** `zod/mini` obligaría a reescribir los contratos al final; queda
en "qué haría diferente".

---

## 2026-12-16 — feat(ui): microinteracciones sobrias con `prefers-reduced-motion` · Fase 10 · rama `feat/hardening` · #46 · ADR-032

**Qué:**

- **Transición entre pasos:** el contenido del formulario, del resumen y del
  comprobante entra con un fundido y 6 px de desplazamiento (250 ms,
  `--ease-out`). El título y los pasos no se mueven.
- **Marca de éxito (`SuccessCheck`):** reemplaza el ícono del comprobante. El
  círculo entra desde `scale(0.95)` y la palomita se dibuja.
- **Solo CSS** (tokens `--animate-*` en `@theme`), solo `opacity` y `transform`.
  Sin librería y sin JavaScript.
- **Con movimiento reducido:** las dos quedan como un fundido de 150 ms, sin
  moverse ni dibujarse.

**Qué no se anima, a propósito:** saldos, montos y movimientos (datos que se
leen), ni botones y listas que se usan decenas de veces.

**Verificado:**

- **`e2e/motion.spec.ts`:** con y sin `reduce`, lee la animación calculada de
  cada elemento.
- **76 de 76 en E2E,** axe incluido.
- **Captura del comprobante:** el estado final es igual al ícono anterior.

---

## 2026-12-16 — feat(ui): páginas de error y "no encontrado" en español · Fase 10 · rama `feat/hardening` · #45

**Qué:**

- **`app/not-found.tsx`:** "No encontramos esta página", con su título y enlace
  al inicio. Antes salía la página de Next en inglés ("404 This page could not
  be found"). La página de diseño en producción usa la misma.
- **`app/error.tsx` y `app/global-error.tsx`:** "Algo salió mal", con Reintentar
  e Ir al inicio. Nunca muestran el mensaje del error; el `digest` del servidor
  se vuelve un código de soporte. `global-error` trae su propio
  `<html lang="es-MX">`, estilos y título.
- **Las vistas viven en `shared/ui`** (ADR-021): `StatusPage` y `PageError`.
  `supportCode` pasó a `shared/lib`, para usarlo fuera de las transferencias.
- **Un comprobante inexistente o ajeno** muestra `ReceiptNotFound`, la misma
  respuesta para los dos casos.

**Hallazgo:** el `guard` de los E2E detectó React #419 en el comprobante
inexistente. `notFound()`, lanzado dentro de un `Suspense` en streaming, hacía
que React abandonara el boundary y lo volviera a pintar en el cliente, con un
error en la consola. Ya pasaba antes, pero nadie lo veía. Ahora la sección pinta
el mensaje sin lanzar nada. El código HTTP sigue en 200, como antes, porque el
streaming ya empezó.

**Metadata:** los títulos ya eran únicos por página: Inicia sesión, Inicio,
Enviar dinero, Revisa tu envío y Comprobante.

**Verificado:**

- **E2E nuevos (`not-found.spec`):** la dirección inexistente, la página de
  diseño en producción y el comprobante ajeno, más axe en ambas páginas de "no
  encontrado".
- **4 pruebas unitarias,** entre ellas que el mensaje del error nunca aparece.

---

## 2026-12-16 — fix(a11y): el foco va al título de cada página · Fase 10 · rama `feat/hardening` · #44 · ADR-031

**Problema, medido con Playwright:** tras cada paso del envío (inicio →
formulario → resumen → comprobante), el foco quedaba en `<body>`. Quien usa
teclado o lector de pantalla volvía al principio del documento (WCAG 2.4.3).
Next anuncia el título nuevo, pero no mueve el foco.

**Qué:**

- **`PageHeading`** es el `<h1>` de cada página. Al llegar por navegación toma
  el foco, solo si estaba perdido:
  - en `<body>`;
  - o en un elemento que ya no es visible, como el botón de la página que quedó
    oculta en `<Activity>`.
- **No actúa en la primera carga** de un documento.
- **Se usa en** el login, el inicio, el formulario, el resumen y el comprobante.

**Hallazgo al implementarlo:** la primera versión solo revisaba `<body>` y no
funcionaba. Al correr el efecto, el foco seguía en el botón "Continuar", oculto
en `<Activity>`: el navegador lo quita de ahí después.

**Ya estaba cubierto (revisado):**

- **Anuncios:** errores con `role="alert"` y foco en el campo, estados con
  `role="status"`, `aria-busy` en los botones.
- **Contraste:** `theme.test.ts` y axe en modo claro y oscuro.

**Verificado:**

- **`e2e/focus.spec.ts`:** el foco está en el título en cada paso, también
  después de Atrás, y no se mueve en un documento nuevo.
- **790 pruebas unitarias, 62 de 62 en E2E.**

---

## 2026-12-16 — Fase 9 completa: E2E en escritorio, Android e iPhone · rama `feat/e2e-playwright` · PR #77

**Último ajuste:** en CI, WebKit corrió axe una vez en el instante entre el
cambio de URL y el momento en que Next pone el `<title>` tras una navegación de
cliente (`document-title`). La prueba pasó al reintentar, pero era inestable.
Ahora `expectAccessible` espera el título antes de analizar.

**Estado final de la suite:**

- **87 de 87 en CI,** sin inestables: Chrome de escritorio, Chrome Android y
  Safari iPhone (WebKit).
- **58 de 58 en local:** Chrome de escritorio y Android.

**Errores reales que encontraron los E2E en esta fase:**

1. **La violación del CSP de Zod**, por su detección de JIT (`ZodJitless`).
2. **WCAG 2.5.3:** el nombre del botón de salir no coincidía con su texto
   visible.
3. **El login no se sostenía en Safari** con `bun start` en localhost, por la
   cookie `Secure`.

**Siguiente:** Fase 10, endurecimiento y pulido.

---

## 2026-12-16 — fix(auth): el login no se sostenía en Safari con `bun start` en localhost · Fase 9 · rama `feat/e2e-playwright` · #43

**Cómo apareció:** en CI, el proyecto `mobile-safari` (WebKit) falló en todas
las pruebas que necesitan sesión. El login llegaba al inicio, pero la siguiente
navegación volvía al login.

**Causa:** la cookie de sesión era `Secure` en producción. WebKit descarta una
cookie `Secure` en `http://localhost`, mientras que Chrome la acepta. El reto se
evalúa con el build de producción en local, así que en Safari no se podía
entrar.

**Corrección (ADR-030):**

- **`Secure` en producción, salvo en un host de esta misma máquina**
  (`localhost`, `*.localhost`, `127.0.0.1`, `[::1]`), que no sale a la red. Los
  hosts de Vercel nunca lo son.
- **El host sale del header `Host`,** que se lee igual en el proxy, la API y el
  login. `request.nextUrl.host` no sirve: en `next start` dice `localhost`
  aunque el cliente mande otro. Lo comprobé con un log temporal.

**Verificado:**

- **Build de producción:** sin `Secure` con `Host: localhost`, y con `Secure`
  con otro host, en la API y en las páginas.
- **Pruebas nuevas:** hosts locales y no locales (incluido
  `localhost.evil.example`), el host desconocido, que da `Secure`, y la
  renovación en producción.
- **Gate:** 785 pruebas unitarias, y 58 de 58 en E2E local.

---

## 2026-12-16 — ci: E2E en el pipeline, con WebKit · Fase 9 · rama `feat/e2e-playwright` · #43

**Qué:** un job `e2e` en `ci.yml`, en paralelo con `quality`.

- **Pasos:** instala dependencias, construye y corre Playwright con los tres
  proyectos: `desktop-chrome`, `mobile-chrome` y `mobile-safari` (iPhone 14,
  WebKit real, que en la máquina de desarrollo no corre; ADR-030).
- **Caché de navegadores** por versión de Playwright (`bun.lock`). Con caché,
  igual instala las bibliotecas del sistema que necesitan.
- **Si falla,** sube el reporte HTML y las trazas como artefacto, por 7 días.
- **En CI** cada prueba tiene un reintento (`retries: 1`), y `forbidOnly` evita
  que un `test.only` olvidado deje pasar la suite.

**Cómo verificar:** el check "E2E (Chromium and WebKit)" del PR.

---

## 2026-12-16 — test(e2e): accesibilidad con axe en cada pantalla · fix(a11y): nombre del botón de salir · Fase 9 · rama `feat/e2e-playwright` · #42

**Qué:**

- **`e2e/a11y.spec.ts`** corre `@axe-core/playwright` (WCAG 2.2 AA) en modo
  claro y oscuro, en escritorio y móvil, sobre:
  - el login, con y sin error;
  - el inicio: normal, vacío y con secciones en error;
  - el formulario, con y sin errores;
  - el resumen, el envío fallido y el comprobante.

**Hallazgo:** en escritorio, el botón de salir mostraba "Salir" y su
`aria-label` decía "Cerrar sesión" (WCAG 2.5.3, Label in Name). Quien usa
control por voz y dice lo que ve no lo encontraba.

- **Corrección:** el texto "Cerrar sesión" es el nombre. Está oculto a la vista
  en pantallas chicas y visible desde `sm`, y el botón ya no tiene `aria-label`.
- **Prueba unitaria:** el nombre sale del texto, no de un `aria-label`.
- **Diseño:** revisé capturas del encabezado a 640 y 1280 px; el texto cabe.

**Verificado:** 58 de 58 en E2E (16 de accesibilidad), y la verificación
completa (`bun run check`) pasa.

---

## 2026-12-16 — test(e2e): una sesión por cuenta y por proyecto · Fase 9 · rama `feat/e2e-playwright` · ADR-030

**Por qué:** al sumar las pruebas de accesibilidad, cada proyecto llegó a unos
24 logins por minuto. El límite de login (G2, 20 por minuto) empezó a responder
"Demasiados intentos". La app hacía lo correcto, así que cambian las pruebas, no
el límite.

**Qué:**

- **Un proyecto `setup-*` por destino** (`e2e/auth.setup.ts`): inicia sesión una
  vez con cada cuenta de demostración (`demo`, `empty`, `error`), por el
  formulario real, y guarda la sesión.
- **`signIn(cuenta)`** abre el inicio con esa sesión guardada.
- **`signInWithForm`** se queda para las pruebas del login y del logout.

**Verificado:** 58 de 58 en dos corridas: 52 pruebas más 6 de setup.

---

## 2026-12-16 — test(e2e): transferencia y escenarios de confirmación · Fase 9 · rama `feat/e2e-playwright` · #42

**Qué cubren (`e2e/transfer.spec.ts`, `e2e/confirmation.spec.ts`), en escritorio
y móvil:**

- **Camino feliz:** monto, contacto, resumen, "Enviar $125.50", comprobante. El
  saldo de `/api/me` baja exactamente una vez, y el inicio muestra el saldo
  nuevo.
- **Reglas, antes de enviar nada:** monto 0, monto mayor al saldo y sin
  destinatario.
- **Contacto nuevo:** se guarda (con el toast), queda elegido y sigue ahí tras
  recargar.
- **Los escenarios de confirmación (ADR-014, ADR-027):** cada prueba revisa el
  saldo antes y después.

  | Escenario            | Qué pasa                                             | Cargo                   |
  | -------------------- | ---------------------------------------------------- | ----------------------- |
  | Error de red         | "Reintentar" lleva al comprobante                    | Uno solo (idempotencia) |
  | Fondos insuficientes | "Editar monto" regresa al formulario                 | Ninguno                 |
  | Timeout              | "Verificar estado" encuentra el envío que sí se hizo | Uno solo                |
  | Desconocido          | Muestra un código para soporte                       | Ninguno                 |

**Nota:** las páginas que se dejan siguen en el DOM, ocultas en `<Activity>`
(ADR-028). Por ejemplo, el campo "Correo o celular" del login sigue ahí con el
mismo nombre. Por eso algunos localizadores se limitan a lo visible.

**Verificado:** 36 de 36 en dos corridas completas, unos 60 s cada una.

**Cómo verificar:** `bun run test:e2e`.

---

## 2026-12-16 — test(e2e): login e inicio · Fase 9 · rama `feat/e2e-playwright` · #41

**Qué cubren (`e2e/auth.spec.ts`, `e2e/home.spec.ts`), en escritorio y móvil:**

- **Login:**
  - validaciones antes de enviar;
  - una cuenta inexistente recibe un mensaje que no revela si existe (G3);
  - la falla simulada de `down@`;
  - entrar por celular, y la sesión sigue tras recargar.
- **Rutas protegidas:**
  - una visita sin sesión va al login y, al entrar, vuelve a donde iba
    (`returnTo`);
  - el logout termina la sesión: Atrás y una visita directa llevan al login
    (G7).
- **Inicio:**
  - el saldo es el mismo que reporta `/api/me`;
  - los movimientos, el estado vacío y su invitación a transferir;
  - el error por sección con "Reintentar", y el resto de la página sigue
    funcionando.

**Hallazgo de la prueba del logout:** después de salir, la página de login se
recarga sola como documento nuevo (G7). Si Atrás llegaba antes de que terminara
esa recarga, la recarga lo cancelaba, y la prueba fallaba a veces. Ahora la
prueba marca el documento y espera a que el nuevo lo reemplace. No es un error
de la app, pero era una prueba inestable.

**Verificado:** 18 de 18 en dos corridas completas. La prueba del logout pasó 6
de 6 corridas seguidas.

**Cómo verificar:** `bun run test:e2e`.

---

## 2026-12-16 — test(e2e): Playwright con proyectos de escritorio y móvil · Fase 9 · rama `feat/e2e-playwright` · ADR-030

**Qué:**

- **`playwright.config.ts`:** un servidor de producción por proyecto, para que
  cada uno tenga su propia DB en memoria y su propio límite de login; las
  pruebas corren en serie dentro de cada proyecto. Proyectos:
  - `desktop-chrome`;
  - `mobile-chrome` (Pixel 7);
  - `mobile-safari` (iPhone 14), solo en CI.
- **`e2e/fixtures.ts`:**
  - `signIn`, por el formulario real;
  - `forceScenarios`, que inyecta `x-mock-scenario`;
  - `guard`, automático: falla con cualquier violación del CSP o error sin
    atrapar.
- **`bun run test:e2e`:** construye y corre la suite.

**Hallazgos:**

- **Zod 4 provocaba una violación del CSP en el navegador:** llama a
  `Function("")` para detectar si puede usar JIT. Lo corrige `ZodJitless`
  (`z.config({ jitless: true })`, ADR-029). La revisión en Chrome no la vio
  porque su listener se agregó después de la carga; el fixture lo agrega antes.
- **WebKit no corre en esta máquina:** Smart App Control bloquea sus DLL sin
  firmar. Corre en CI (ADR-030).

**Verificado:** la prueba de humo pasa en `desktop-chrome` y `mobile-chrome`,
sin violaciones.

**Cómo verificar:** `bun run test:e2e`.

---

## 2026-12-16 — docs(security): resultado de `/security-review` (G11) · Fase 8.5 · rama `feat/security-csp` · #69

**Qué:** `/security-review` revisó toda la rama: CSP, auditoría, `bun audit` y
las tres correcciones de G11. **No encontró ninguna vulnerabilidad con más de 80
% de confianza.**

**Dos notas de bajo impacto, aceptadas y documentadas en ADR-022:**

- en desarrollo, el seudónimo de la auditoría usa la llave pública de
  desarrollo;
- el `console.error` del login fallido ya existía antes de la rama.

**Con esto, la Fase 8.5 está completa:** G1 a G11.

---

## 2026-12-16 — fix(security): tres hallazgos de la revisión de seguridad (G11) · Fase 8.5 · rama `feat/security-csp` · #69

**Qué encontró la revisión manual de todo el código, y cómo se corrigió:**

1. **Cookie con firma malformada → 500.** Si la firma en base64 tenía una
   longitud de 4n+1, `atob` lanzaba una excepción y el proxy y la API
   respondían 500. Ahora se rechaza antes de decodificarla: 307 al login y 401
   en la API.
2. **`x-forwarded-for` falsificable fuera de Vercel.** Con `next start`, el
   cliente podía mandar un valor nuevo en cada intento y nunca topar con el
   límite por IP. Ahora el header solo se usa en Vercel (`VERCEL=1`); en otro
   lugar todos comparten un bucket.
3. **El borrador sobrevivía a la sesión.** El contacto y el monto quedaban en
   `sessionStorage` tras cerrar sesión. Ahora la página de login lo borra.

**Verificado:**

- **Build de producción:** la cookie malformada da 307 y 401, y el log ya no
  tiene la excepción.
- **Chrome:** el borrador existía antes de la salida y ya no existe después.
- **Pruebas nuevas:**
  - el token con longitud 4n+1;
  - un `x-forwarded-for` falsificado no escapa del límite, y en Vercel cada
    cliente tiene el suyo;
  - `VERCEL=1` se lee como verdadero;
  - el borrador se borra.

**Cómo verificar:**
`bun run test -- session-token client-ip actions fresh-document env`.

---

## 2026-12-16 — feat(security): auditoría estructurada sin datos personales (G8) · Fase 8.5 · rama `feat/security-csp` · #69

**Qué:**

- **`server/audit`:** una línea JSON por evento en stdout, con la hora y el
  `requestId`. Registra:
  - el login: logrado, fallido y bloqueado;
  - la salida;
  - la transferencia: completada (marca si fue repetida o tardía) y rechazada
    con su código;
  - el contacto: agregado y rechazado;
  - el límite de peticiones excedido.
- **`AuditEvent` solo acepta ids, montos y códigos:** un dato personal no
  compila.
- **Un login fallido lleva un seudónimo HMAC** de lo que se escribió. Liga los
  intentos contra una misma cuenta sin guardar el correo.
- **`deleteSession` devuelve de quién era la sesión,** para registrar la salida.

**Hallazgo de las pruebas:** el seudónimo usa `SESSION_SECRET`. Sin el secreto,
la rama de error del login lanzaba otra excepción. Ahora el seudónimo es `null`
y registrar nunca rompe una petición.

**Verificado:** en el build de producción hice una salida, un login fallido, uno
logrado y una transferencia. El log del servidor tuvo una línea por cada uno. El
`requestId` de la transferencia es el mismo del header `x-request-id`, y el log
no tiene ningún correo ni nombre.

**Cómo verificar:** `bun run test -- audit actions`.

---

## 2026-12-16 — ci(security): auditoría de dependencias en la CI (G9) · Fase 8.5 · rama `feat/security-csp` · #69

**Qué:**

- **Dos pasos nuevos en `ci.yml`,** después de instalar:
  - `bun audit --prod`: el código que se despliega, sin ninguna vulnerabilidad
    conocida;
  - `bun audit --audit-level=high`: todo el árbol, sin vulnerabilidades altas ni
    críticas.
- **`bun run audit:deps`** corre lo mismo en local.

**Estado hoy:**

- **Producción:** ninguna vulnerabilidad.
- **Desarrollo:** 5 moderadas, en `minimatch` y `glob`, que llegan por ESLint y
  Jest. Son de denegación de servicio con patrones de archivos y nunca llegan a
  quien usa la app. Se documentan en ADR-022 y se resuelven cuando esas
  herramientas actualicen.
- **Hallazgo:** `--prod` no aparece en `bun audit --help`, pero se respeta. Lo
  comprobé por el código de salida: 0 con `--prod`, 1 sin él, y 1 con una opción
  inventada.

**Cómo verificar:** `bun run audit:deps`.

---

## 2026-12-16 — feat(security): CSP estricta con nonce en todas las páginas (G1) · Fase 8.5 · rama `feat/security-csp` · #65 · ADR-029

**Qué:**

- **`proxy.ts`** genera un nonce de 128 bits por petición y manda
  `Content-Security-Policy` en la petición (de ahí lo lee Next para firmar sus
  scripts) y en la respuesta. El matcher cubre todas las páginas.
- **La política** (`server/security/csp.ts`):
  - `script-src 'self' 'nonce-…' 'strict-dynamic'`;
  - `object-src 'none'`, `base-uri 'none'`, `form-action 'self'`,
    `frame-ancestors 'none'`;
  - estilos con `'unsafe-inline'`, porque Sonner inyecta su CSS en tiempo de
    ejecución.
- **El layout raíz espera `connection()`** (`instant = false`): cada página se
  renderiza por petición. **ADR-029** corrige ADR-015 en ese punto.

**Qué se probó primero:** SRI (experimental), para conservar el shell estático.
Con `script-src 'self'`, los 7 scripts en línea del payload de RSC quedaron
bloqueados y el login no se hidrató. SRI solo cubre los archivos externos.

**Verificado:**

- **Cada `<script>` lleva el nonce de su respuesta**, en todas las páginas
  (`curl` contra el build de producción):

  | Página      | Scripts con nonce |
  | ----------- | ----------------- |
  | Login       | 19 de 19          |
  | Home        | 25 de 25          |
  | Formulario  | 22 de 22          |
  | Resumen     | 22 de 22          |
  | Comprobante | 21 de 21          |
  | Diseño      | 11 de 11          |
  | 404         | 13 de 13          |

- **El nonce cambia en cada petición.**
- **Chrome:** el flujo del login al comprobante no tuvo ninguna violación
  (`securitypolicyviolation`). El comprobante, recargado como documento, se
  hidrata sin errores.
- **Primer byte en local:** 3–4 ms (mediana).

**Cómo verificar:** `bun run test -- proxy.test csp`. Con
`bun run build && bun start`, revisar el header y los atributos `nonce` en el
HTML.

---

## 2026-12-16 — feat(security): política de autocompletado y corrector ortográfico (G10) · Fase 8.5 · rama `feat/session-hardening` · #68

**Qué:**

- **Revisión de cada campo:** el login ya usaba `username`, y el monto, la
  búsqueda y el contacto nuevo ya usaban `off`.
- **Lo nuevo:** se desactiva el corrector ortográfico en el nombre del contacto
  nuevo y en la búsqueda. El corrector "mejorado" de Chrome manda el texto a un
  servicio externo, y ahí el texto son nombres de personas.
- **Pruebas que fijan la política por campo:**
  - login: `username`, sin autocorrección, sin mayúscula automática y sin
    corrector;
  - monto: `off`;
  - búsqueda: `off` y sin corrector;
  - contacto nuevo: `off` y sin corrector en sus dos campos.
- **ADR-022:** una tabla con el porqué de cada campo.

**Estado actual:** con G4, G5, G6, G7 y G10 completos, #67 y #68 se pueden
cerrar. Después de este PR siguen G1 (CSP con nonce, #65) y G8, G9 y G11 (#69).

**Cómo verificar:**
`bun run test -- login-form recipient-picker new-contact-form amount-input`.

---

## 2026-12-16 — feat(security): aviso antes de que venza la sesión (G4) · Fase 8.5 · rama `feat/session-hardening` · #67

**Qué:**

- **`SessionTimeoutWarning`** (en el layout con sesión): dos minutos antes de
  que la sesión venza por inactividad muestra "Tu sesión está por terminar", con
  una cuenta regresiva y el foco en "Seguir en la sesión" (WCAG 2.2.1).
  - **"Seguir"** llama a `GET /api/me`, que renueva la sesión. Si responde 401,
    va al login.
  - **"Salir"** usa la misma Server Action de siempre.
  - **En cero**, carga `/login?reason=expired` como documento nuevo.
- **`shared/api/session-activity.ts`:**
  - `requestJson` registra cada respuesta que no sea 401;
  - el aviso registra cada cambio de ruta: las dos cosas renuevan la sesión en
    el servidor.
- **El mismo número que el servidor:** el layout pasa `SESSION_IDLE_MS`.
- **Cache Components:**
  - el reloj se lee solo en efectos (leerlo en el render rompía el prerender);
  - el aviso va en su propio `Suspense`, porque `usePathname` es información de
    la petición en `/transfer/receipt/[id]`.
- **ADR-022** documenta los límites: no considera el tope de 2 h ni sincroniza
  pestañas. Si se equivoca, avisa de más; el servidor siempre decide.

**Verificado en Chrome con el build de producción**, adelantando el reloj de la
página:

- el aviso aparece con el foco en "Seguir" y la cuenta regresiva corre;
- "Seguir" quita el aviso y sigue en `/home`;
- al vencer, aparece el login nuevo con "Tu sesión terminó".

**Estado actual:** #67 queda completo (G4, G5 y G7). Sigue G10 (`autocomplete`,
#68).

**Cómo verificar:** `bun run test -- session client.test`.

---

## 2026-12-16 — feat(security): el login descarta el documento con datos de la sesión anterior (G7) · Fase 8.5 · rama `feat/session-hardening` · #67

**Qué:**

- **`no-store` verificado en el build de producción, con una sesión real:**
  - las páginas con sesión (`/home`, `/transfer`, `/transfer/review` y el
    comprobante) llevan `private, no-cache, no-store`, que Next pone porque son
    dinámicas;
  - toda la API lleva `private, no-store`.
- **Lo que faltaba:** con Cache Components, Next guarda en `<Activity>` las
  páginas que se dejan (ADR-028). Después de "Salir", el HTML del Home y del
  formulario, con saldo y contactos, seguía en el documento, oculto.
- **Corrección:**
  - `SignedInMarker`, en el layout con sesión, marca el documento;
  - `FreshDocument`, en el login, carga un documento nuevo si el actual está
    marcado.

  Cubre "Salir", la sesión vencida y la redirección del DAL.

- **Primer intento descartado:** comparar con la entrada de navegación. Falló en
  Chrome cuando la pestaña había cargado el documento en `/login`.

**Verificado en Chrome con el build de producción local (puerto 3100, con un
secreto solo para esa prueba):**

- después de "Salir", el documento es nuevo y no tiene ni "Saldo disponible" ni
  los contactos;
- "Atrás" lleva al login: el proxy ve que no hay sesión;
- otra cuenta (`broke@`) entra en la misma pestaña y solo ve su saldo ($85.50) y
  sus contactos;
- la consola no muestra errores.

**Estado actual:** G7 completo. Falta en #67 el aviso antes de que expire la
sesión (G4).

**Cómo verificar:** `bun run test -- fresh-document`.

---

## 2026-12-16 — fix(transfer): datos frescos y estado limpio al volver a una página · Fase 8 · rama `feat/transfer-submit` · ADR-028

**Qué encontró la verificación en Chrome (localhost):** con Cache Components,
Next 16 conserva las páginas que se dejan dentro de `<Activity>`. Por eso:

- después de un envío, "Atrás" mostraba el paso 1 con los errores del intento
  anterior y el saldo viejo ($12,480.50 en lugar de $12,230.50);
- la segunda transferencia abría el resumen en "Envío realizado…" o regresaba al
  paso 1.

**Qué cambió:**

- `RefreshOnReturn` (`shared/ui`) pide datos frescos al servidor cuando `/home`,
  `/transfer` o `/transfer/review` reaparecen; en la primera visita no hace
  nada.
- `TransferForm` olvida los errores al ocultarse.
- `TransferDraftProvider` vuelve a "no hidratado" al ocultarse. Así el resumen
  espera el borrador actual antes de decidir si redirige: los efectos de los
  hijos corren antes que los del padre.
- `TransferReview` olvida `sent` y monta la confirmación de nuevo en cada visita
  (`key` = `clave:visita`).
- **ADR-028** explica cada reinicio y por qué no se usó `bfcacheId`.
- **Hallazgo para #67 (G7):** al cerrar sesión, el HTML de la sesión anterior
  queda oculto en el documento. Se corrige con un logout que recarga el
  documento, en la Fase 8.5. Quedó registrado en el issue.

**Verificado en Chrome (localhost, escenario forzado con el header
`x-mock-scenario`):**

| Escenario            | Resultado                                                                        |
| -------------------- | -------------------------------------------------------------------------------- |
| Red                  | Alerta, el foco va a la alerta y "Reintentar" funciona                           |
| Timeout              | "Verificar estado" encuentra el envío y abre el comprobante                      |
| Comprobante          | "Atrás" lleva a un paso 1 limpio; el Home muestra el saldo nuevo y el movimiento |
| Segundo envío        | Funciona                                                                         |
| Fondos insuficientes | Saldo actual y "Editar monto", que conserva los datos                            |
| Desconocido          | Código de soporte                                                                |
| Consola              | Sin errores                                                                      |

**Cómo verificar:**
`bun run test -- refresh-on-return transfer-form transfer-review`. Las pruebas
montan los componentes dentro de `<Activity>`; las del formulario y el resumen
fallan sin la corrección.

---

## 2026-12-16 — feat(transfer): "Enviar" y la pantalla de cada escenario · Fase 8 · rama `feat/transfer-submit` · #38

**Qué:**

- **"Enviar $X" en el resumen** (`TransferConfirmation`):
  - mientras envía, muestra un spinner y no acepta un segundo clic;
  - a los 3 s dice "Está tardando más de lo normal. No cierres esta pantalla.";
  - si falla, la pantalla del fallo reemplaza los botones y el foco va ahí.
- **`TransferResult`**, con un `switch` exhaustivo, cubre los cinco escenarios
  del reto y dos casos más:

  | Escenario            | Qué dice                                                      | Acción                                                                            |
  | -------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------- |
  | Error de red         | "nunca te cobraremos dos veces"                               | Reintentar, con la misma clave                                                    |
  | Timeout              | "Es posible que el envío sí se haya hecho"                    | Verificar estado: si se hizo, éxito; si no, "El envío no se realizó" y Reintentar |
  | Fondos insuficientes | Saldo actual                                                  | Editar monto                                                                      |
  | Desconocido          | Código de soporte (los primeros 8 caracteres del `requestId`) | Volver al inicio                                                                  |
  | Reglas del servidor  | Sus mensajes                                                  | Editar datos                                                                      |
  | Sesión vencida       | "No se hizo ningún envío"                                     | Entrar de nuevo                                                                   |

- **Éxito:** se olvida el borrador y el comprobante reemplaza al resumen en el
  historial. "Atrás" lleva a un paso 1 vacío, nunca a un segundo "Enviar".
- **`OfflineNotice` + `useOnlineStatus`:** avisa sin deshabilitar "Enviar"
  (ADR-026). Un envío sin red cae en el escenario de red.
- **ADR-027** suma estas decisiones en "Consecuencias".

**Por qué:** cada fallo se describe por lo que la persona puede hacer, no por el
código HTTP. En particular, un timeout no se reintenta a ciegas: el dinero pudo
haberse movido.

**Estado actual:** el flujo completo funciona: login → Home → monto y
destinatario → resumen → enviar → comprobante. Los cinco escenarios del reto
tienen pantalla. Falta verificarlo en el navegador y abrir el PR.

**Cómo verificar:** `bun run dev` con `MOCK_SCENARIOS_OVERRIDE=true` y el header
`x-mock-scenario`, o enviando varias veces: el sorteo es 60 % éxito y 10 % para
cada fallo.

---

## 2026-12-16 — feat(transfer): comprobante renderizado en el servidor · Fase 8 · rama `feat/transfer-submit` · #39

**Qué:**

- **`/transfer/receipt/[transferId]`** (paso 3):
  - el encabezado y el `Stepper` son parte del shell estático;
  - los `params` se esperan dentro del `Suspense`, como recomienda la guía de
    Cache Components.
- **`getTransferReceipt` (server/queries):**
  - busca el comprobante solo entre las transferencias propias, con el nuevo
    `findByTransactionId` del repositorio y `transfers.receipt` del servicio;
  - un folio mal formado, desconocido o de otra persona da el mismo `null`, que
    termina en `notFound()`. Así la página no sirve para averiguar qué folios
    existen.
- **`TransferReceipt`:**
  - muestra el monto, el destinatario con el identificador enmascarado, la fecha
    y la hora de la Ciudad de México (`formatDateTime`, S16), el folio, el
    estado y el saldo después del envío;
  - tiene "Compartir comprobante" y "Volver al inicio".
- **`ShareReceiptButton`:**
  - usa la hoja de compartir del sistema (Web Share API);
  - si no existe o la niega, copia el texto con un toast;
  - si la persona cierra la hoja, no muestra ningún error.
- **`receiptShareText`:** el texto compartido lleva el identificador enmascarado
  y **no** lleva el saldo, que es información privada de quien envía. Con esto
  G6 queda completo.

**Por qué:** el comprobante se renderiza desde el registro guardado en el
servidor. Recargarlo o abrirlo más tarde muestra siempre lo mismo, y no depende
de lo que el navegador recuerde.

**Estado actual:** el comprobante funciona para cualquier transferencia propia.
Falta el botón "Enviar", que lleva aquí al terminar con éxito (siguiente
commit). El orden cambió respecto al PLAN: el comprobante va antes de la
pantalla de resultado para que la navegación tipada (`typedRoutes`) ya tenga su
ruta.

**Cómo verificar:** `bun run test -- receipt dates services`.

---

## 2026-12-16 — feat(transfer): hook de envío con reintento e idempotencia · Fase 8 · rama `feat/transfer-submit` · #37

**Qué:**

- **`features/transfers/api.ts`:**
  - `sendTransfer` manda el monto y el contacto en el cuerpo y la clave del
    borrador en `Idempotency-Key`;
  - `getTransferStatus` pregunta cómo terminó un envío por su clave.
- **`submission.ts` (ADR-027):**
  - `submissionReducer`, una máquina de estados pura: `idle`, `submitting` (con
    `slow` a los 3 s), `verifying`, `succeeded` y `failed`;
  - `classifySubmissionFailure` traduce cada código del servidor a lo que la
    persona puede hacer: reintentar, verificar, editar el monto, editar los
    datos, volver a entrar o dar un código de soporte. El `switch` es
    exhaustivo.
- **`useTransferSubmission`:**
  - envía una sola vez aunque haya dos clics en el mismo tick;
  - reintenta con la misma clave;
  - después de un timeout no deja reenviar hasta verificar el estado: si el
    servidor responde 200 muestra el éxito, si responde 404 permite reintentar.
- **ADR-027:** por qué el envío es un reducer y por qué el hook se prueba contra
  la frontera del módulo y no con MSW.
- **#36 cerrado:** el cliente HTTP se adelantó a la Fase 7.

**Por qué:** cobrar dos veces es el peor error de una app de dinero. Lo frenan
tres capas: el reducer, un `ref` y la clave en el servidor. Además, un timeout
no significa que el envío falló: en el mock, el dinero sí se mueve.

**Estado actual:** la lógica del envío está lista y probada, pero todavía no
tiene pantalla. El botón "Enviar" y el resultado de cada escenario son el
siguiente commit.

**Cómo verificar:**
`bun run test -- submission use-transfer-submission transfers/api`.

---

## 2026-12-16 — feat(transfer): "Continuar" y resumen antes de confirmar · rama `feat/transfer-form` · #35

**Qué:**

- **"Continuar" siempre activo (ADR-026):** al presionarlo muestra todos los
  problemas, uno por campo, y enfoca el primero. Con datos válidos (también con
  Enter) lleva a `/transfer/review`.
- **"Cancelar"** olvida el borrador y vuelve al Home.
- **`/transfer/review`:**
  - el `Stepper` en el paso 2;
  - `TransferSummary`: monto, destinatario con el identificador enmascarado,
    comisión $0.00 (S10) y saldo después del envío, en una `dl`;
  - "Editar datos" regresa al paso 1.
- **Guarda:** `buildReview` exige un borrador válido contra el saldo y los
  contactos **frescos** del servidor. Sin borrador, con un contacto que ya no
  existe o con un saldo que ya no alcanza, la pantalla regresa al paso 1 con
  `replace`, así que "atrás" no rebota.
- **"Atrás" conserva los datos:** el borrador vive en `sessionStorage`.

**Por qué el botón no se deshabilita (ADR-026):**

- un botón deshabilitado no recibe el foco, no explica qué falta y se lee mal;
- los errores siguen el criterio del login: en vivo solo los que empeoran, al
  salir del campo los de formato y al enviar los de campos que no se tocaron.

**Verificado en Chrome:**

- monto $1,250.50 a Carlos: el resumen muestra un saldo final de $11,230.00 (=
  $12,480.50 − $1,250.50);
- "atrás" conserva el monto y el destinatario;
- "Cancelar" deja el formulario vacío;
- abrir `/transfer/review` directo regresa al paso 1;
- sin errores en la consola.

**Pendiente (Fase 8):** el botón "Enviar" del resumen, con los cinco escenarios
y el comprobante.

**Estado actual:** 646 tests en verde.

---

## 2026-12-16 — feat(transfer): selección de destinatario y contacto nuevo · rama `feat/transfer-form` · #34

**Qué:**

- **`RecipientPicker`:** radios nativos en un `fieldset` con leyenda. Las
  flechas y el espacio funcionan como en cualquier grupo de radios, y toda la
  fila es el área de toque.
  - Búsqueda sin acentos y por dígitos ("55 6789" encuentra el celular); aparece
    con más de 3 contactos.
  - El contacto elegido nunca desaparece al buscar.
- **Identificadores enmascarados (G6):** `55 •••• 7890` y `lu•••@wallet.test`.
  El avatar es decorativo dentro de la opción, así que el nombre accesible queda
  "Luis Pérez 55 •••• 7890".
- **`NewContactForm`:**
  - es un disclosure con formulario propio: Enter ahí nunca envía la
    transferencia;
  - valida con el dominio antes de llamar al servidor;
  - al guardar, agrega a la persona, la elige, muestra un toast y devuelve el
    foco al botón;
  - duplicados y cuentas inexistentes se muestran en el campo; un fallo de
    conexión, como alerta conservando lo escrito; una sesión vencida lleva al
    login.
- **`requestJson`** (`shared/api/client.ts`), adelantado de la Fase 8: `fetch`
  tipado que nunca lanza.
  - Devuelve `Result` y valida la respuesta con Zod.
  - Conserva el código y el título del problema del servidor y lee
    `Retry-After`.
  - Distingue red, timeout y respuesta inesperada.
- **`getTransferFormData`:** también devuelve los contactos como DTO, sin la
  cuenta que hay detrás.
- **Un borrador que apunta a un contacto que ya no existe** (datos reiniciados)
  se ignora.

**Supuesto S20:** agregar a alguien nuevo siempre lo guarda. El reto pide
"ingresar uno nuevo y guardarlo", y S8 ya fija que solo se envía a contactos
guardados.

**Verificado en Chrome:**

- la búsqueda "sofia" encuentra a "Sofía";
- broke@ se agregó, quedó elegido, apareció el toast y el foco volvió al botón;
- su celular, al intentar agregarlo de nuevo, muestra "Ese contacto ya está en
  tu lista";
- sin errores en la consola.

**Estado actual:** 634 tests en verde.

---

## 2026-12-16 — feat(transfer): paso de monto con validación en vivo · rama `feat/transfer-form` · #33

**Qué:**

- **`/transfer`:** título, `Stepper` (Datos → Revisar → Comprobante) y el
  formulario detrás de `Suspense` y de su propio error boundary.
- **`TransferForm`:** muestra el monto y el saldo disponible como descripción
  accesible del campo. El monto se guarda en el borrador, así que sobrevive a
  una recarga.
- **`checkTransferForm`:** corre `validateTransfer` del dominio y separa los
  mensajes por campo (monto o destinatario). Es la misma regla que aplica el
  servidor (ADR-003).
- **Dominio:** `TransferDraft.sender` se redujo a `Pick<User, "id">`, que es lo
  único que leen las reglas.
- **Provider:** recibe `ownerId` y reclama el borrador antes de marcarse como
  hidratado.

**Por qué:**

- **Cuándo se muestra cada error:**
  - "mayor al saldo" y "sobre el tope" aparecen mientras se escribe, porque solo
    empeoran si se sigue escribiendo;
  - "ingresa el monto" y "mayor a $0" esperan a que la persona salga del campo;
  - es el mismo criterio del login: no regañar un campo que la persona no ha
    terminado.
- **El saldo del formulario solo sirve para avisar rápido:** el servidor lo
  vuelve a comprobar de forma atómica.

**Verificado en Chrome:** el aviso de saldo insuficiente aparece en vivo y el
monto sigue ahí al recargar. Sin errores en la consola.

**Estado actual:** 590 tests en verde.

---

## 2026-12-16 — feat(transfer): borrador de la transferencia con Zustand (ADR-025) · rama `feat/transfer-form` · #32

**Qué:**

- **Store del borrador** (`features/transfers/draft/`):
  - guarda el monto tal como se escribió, el id del contacto, la idempotency key
    y el dueño;
  - un store por provider, persistido en `sessionStorage` con `skipHydration`;
  - hook `useTransferDraft(selector)` y `useTransferDraftHydrated()` para las
    guardas.
- **Dominio:** `TransferDraft<R>` es genérico sobre `RecipientRef`. El navegador
  valida con el id opaco del contacto, porque la cuenta detrás no sale del
  servidor (ADR-007). La regla de "no a ti mismo" la decide el servidor, que
  conoce la cuenta.

**Por qué (ADR-025):**

- Cada tipo de estado tiene su lugar:
  - el del servidor, en Server Components;
  - el local, en `useState`;
  - el del flujo, en Zustand;
  - el del envío, en `useReducer` (Fase 8).
- **Zustand** por las suscripciones por selector, el `persist` integrado y
  porque se prueba sin React.
- **Un store por provider:** un store global en el servidor lo compartirían
  personas distintas.
- **`sessionStorage`:** el borrador muere al cerrar la pestaña.
- **Solo datos mínimos:** ningún dato personal ni saldo en el navegador.
- **Montos fuera de la URL:** no quedan en el historial ni en los logs.
- **Idempotency key:** cambia solo si cambian el monto o el destinatario, así
  que un reintento reusa la misma.

**Estado actual:** 570 tests en verde.

---

## 2026-12-16 — docs: datos mock en memoria, el proyecto se evalúa en local (ADR-024) · rama `docs/mock-persistence` · #71

**Decisión:** el proyecto se evalúa en local, sin base de datos. El enunciado
pide datos mock y un README para levantar el proyecto, así que no se usa Redis
ni se escribe a un archivo.

**Por qué funciona:**

- En local (`bun dev` o `bun run build && bun start`) hay un solo proceso.
- Páginas, Server Actions y API comparten la misma DB en memoria.
- Saldo, movimientos, contactos, transferencias y sesiones son coherentes.
- No hay nada que instalar aparte de Bun.

Escribir a un archivo JSON no aporta en local, porque la memoria ya se comparte.
Tampoco arreglaría Vercel, donde el disco de cada instancia es propio y
temporal.

**Qué se documentó:**

- **ADR-024:** contexto, decisión, alternativa con Redis y consecuencias.
- **Supuesto S19** en ADR-020.
- **README:**
  - "Cómo levantar el proyecto": solo Bun, cómo probar el build de producción y
    la nota de que los datos viven en memoria;
  - advertencia de que la URL de Vercel es un adelanto: los flujos que cambian
    datos pueden verse incoherentes entre instancias.
- **PLAN:** matriz de trazabilidad y Fase 10.

**Estado actual:** sin cambios de código; 560 tests en verde.

---

## 2026-12-16 — fix(security): el registro de sesiones pasa a ser una lista de revocados · rama `feat/session-security` · #67

**Qué pasó:** al probar el PR en el preview de Vercel, el Home funcionaba, pero
`/api/me` y `/api/transactions` respondían 401. En Vercel, los Route Handlers
corren en otra instancia, cuya memoria no tiene el `sid` que registró el login.
La versión anterior rechazaba los `sid` desconocidos.

**Corrección:**

- El registro pasa a ser una **lista de revocados**: la firma HMAC prueba que el
  token es auténtico, y el registro solo responde si la sesión fue revocada.
- El puerto `SessionRepository.isActive` pasa a `isRevoked`.
- Las pruebas cubren las dos caras: una sesión que otra instancia abrió se
  acepta, y una revocada se rechaza.

**Limitación documentada (ADR-022):** con la DB mock en memoria, la revocación
solo vale en la instancia que la registró. La cookie sí se borra siempre. En
producción, el registro iría en un almacén compartido como Redis.

**Por qué importa:** las pruebas unitarias y `next dev` usan un solo proceso y
no podían ver este fallo; solo un deploy real lo mostró. Por eso cada PR se
verifica en el preview antes del merge.

**Estado actual:** 560 tests en verde.

---

## 2026-12-16 — feat(security): expiración por inactividad y revocación de sesiones · rama `feat/session-security` · #67

**Qué cambió (ADR-022, G4 y G5):**

- **Expiración por inactividad (G4):** la sesión termina tras 15 minutos sin
  actividad y, como máximo, 2 horas después del login (S14 actualizado). Cada
  página (`proxy.ts`) y cada llamada a la API (`withSession`) la renuevan.
- **Revocación (G5):** registro de sesiones en el servidor
  (`SessionRepository`). El logout revoca la sesión, y una cookie copiada deja
  de funcionar aunque su firma sea válida. El DAL y la API también rechazan un
  `sid` que el servidor nunca registró.
- **Aviso en el login:** "Tu sesión terminó" (`SessionEndedNotice`), sin decir
  si fue por inactividad, por el tope o por revocación.
- **Bug corregido:** una sesión con firma válida pero inútil rebotaba entre el
  DAL y el proxy en un bucle de redirecciones. Ahora el DAL envía a
  `/login?reason=expired`, y el proxy deja pasar esa URL y borra la cookie.
- **`session-cookie.ts`:** el proxy solo carga la verificación de firma, sin
  servicios ni DB.

**Verificado en Chrome:**

- el login y el Home funcionan con el token nuevo;
- `/login?reason=expired` muestra el aviso y borra la cookie;
- al volver a `/home` se pide login, sin bucle;
- consola sin errores.

La espera de 15 minutos y la revocación se prueban con reloj inyectado en las
pruebas unitarias: token, DAL, API, proxy y logout.

**Estado actual:** 560 tests en verde.

**Pendiente (#67):**

- aviso antes de que cierre la sesión, con opción de seguir conectado;
- G7: `no-store` en el HTML y el botón "atrás" tras el logout.

**Cómo verificar:** `bun run check`; entrar, abrir `/login?reason=expired` y
luego `/home`.

---

## 2026-12-16 — feat(security): límite de intentos y login que no revela cuentas · rama `feat/session-security` · #66

**Qué cambió (ADR-022, G2 y G3):**

- **Limitador con ventana deslizante** (`server/security/`): reloj inyectable,
  memoria acotada por llave y probado en sus bordes; un intento bloqueado no
  cuenta.
- **Login:**
  - límite de 20 intentos por minuto por IP y de 5 fallidos cada 15 minutos por
    identificador;
  - se revisa antes de buscar la cuenta, y un login exitoso borra los fallos;
  - mensaje: "Demasiados intentos. Por seguridad, espera N minutos…".
- **API:** el paso `withUserRateLimit` responde 429 `RATE_LIMITED` con
  `Retry-After` en `POST /api/transfers` (30 por minuto) y `POST /api/contacts`
  (20 por minuto), antes de cualquier cargo.
- **Mensaje neutro en el login:** "No pudimos iniciar sesión con esos datos",
  sin decir si la cuenta existe.
- **Supuesto S18:** los valores de los límites, justificados.

**Por qué:** frena la fuerza bruta y los barridos de cuentas.

- Sin un segundo factor, un login exitoso sigue revelando que la cuenta existe.
  El control efectivo es el límite de intentos, y así queda documentado en
  ADR-022.
- El límite en contactos existe porque agregar uno revela si hay una cuenta con
  ese identificador.

**Estado actual:** 539 tests en verde.

- Los contadores viven en memoria; en producción irían en Redis (limitación
  documentada).

**Cómo verificar:** `bun run check`. Para probar el límite, intenta entrar 6
veces seguidas con `nadie@wallet.test`.

---

## 2026-12-16 — docs: trazabilidad con el enunciado y modelo de seguridad bancaria · rama `feat/home`

**Pedido:** asegurar que se siguen los lineamientos del enunciado al pie de la
letra y que, por ser una app de banco, se cumplan todos los lineamientos de
seguridad.

**Qué se hizo:**

- **PLAN §1.1, matriz de trazabilidad:** cada requisito del enunciado
  (pantallas, reglas, escenarios, requerimientos técnicos y entregables) tiene
  su fase, su lugar en el código y su estado.
  - No había ningún requisito sin fase.
  - Faltaban tres justificaciones que el enunciado pide de forma explícita:
    - _Pages o App Router:_ se agrega ADR-023.
    - _Estado (Zustand):_ se agrega en la Fase 7, al implementarlo.
    - _Motor de E2E:_ se agrega en la Fase 9.
- **ADR-022, modelo de seguridad:**
  - inventario de los 13 controles ya implementados (amenaza → control → dónde);
  - 11 brechas (G1 a G11), cada una con su decisión y su justificación: CSP con
    nonce, rate limiting, enumeración de cuentas en el login, expiración por
    inactividad, revocación de la sesión, datos personales enmascarados,
    `no-store` y botón "atrás" tras el logout, auditoría, `bun audit`,
    `autocomplete` y una revisión de seguridad final.
- **Nueva Fase 8.5, "Seguridad bancaria":** va después de que existan todos los
  endpoints y antes de los E2E, para que estos cubran los controles. G1 a G5
  quedan marcados como "nunca recortar".

**Por qué así:** la autenticación simulada es la única concesión que permite el
enunciado. Todo lo demás debe defenderse como si fuera producción, y cada
control nuevo necesita su prueba.

**Estado actual:** sin cambios de código; 524 tests en verde.

---

## 2026-12-16 — feat(wallet): estados de carga, vacío y error en el Home · Fase 6 · rama `feat/home` · #31

**Qué cambió:**

| Estado    | Cómo se resuelve                                                                                                       |
| --------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Carga** | Skeletons del mismo tamaño que el contenido (hechos en #30); el saludo, el saldo y los movimientos llegan por separado |
| **Vacío** | `TransactionsEmpty`: "Aún no tienes movimientos", con la acción "Hacer mi primera transferencia"                       |
| **Error** | `SectionErrorBoundary` (`catchError` de `next/error`) alrededor del saldo y alrededor de los movimientos               |

Sobre el error:

- Si falla una sección, el resto de la página sigue funcionando.
- "Reintentar" llama a `retry()`, que vuelve a pedir solo esa sección, y muestra
  su progreso con `useTransition`.
- El mensaje interno del error nunca se muestra.

**Decisión registrada:** precisión de ADR-021 (errores por sección en vez de un
`error.tsx` para toda la ruta, y por qué el boundary vive en `shared/ui`).

**Verificado en Chrome:**

- **empty@:** saldo de $500.00 y estado vacío con su acción.
- **error@:** el saludo carga, y el saldo y los movimientos muestran cada uno su
  error.
  - "Reintentar" muestra el skeleton solo en esa sección y vuelve a fallar,
    porque la falla de esta cuenta es determinista.
  - La consola muestra solo los dos `WALLET_UNAVAILABLE` simulados, atrapados
    por el boundary.

**Estado actual:** 524 tests en verde.

**Pendiente:**

- `section-error-boundary.tsx` no tiene prueba unitaria, porque `catchError`
  necesita el router de Next. Se cubre en los E2E de la Fase 10.
- No pude reducir la ventana del navegador a 375 px. La vista de celular se
  revisa en los E2E con viewport móvil.

**Cómo verificar:** `bun dev` y entrar con empty@wallet.test y con
error@wallet.test.

---

## 2026-12-16 — feat(wallet): saldo y movimientos con streaming · Fase 6 · rama `feat/home` · #30

**Qué cambió:**

- **Home con tres límites de `Suspense` independientes** (saludo, saldo y
  movimientos). La estructura de la página se pinta al instante, y cada sección
  llega por streaming con un skeleton del mismo tamaño.
- **`BalanceCard`:** saldo con `aria-live="polite"` y la acción principal
  "Enviar dinero". Usa `ButtonLink`, un enlace con el aspecto de un botón:
  conserva el prefetch y el rol de enlace.
- **`TransactionList` agrupada por día** ("Hoy", "Ayer", "14 de diciembre"). Los
  grupos se calculan en el servidor, en hora de la Ciudad de México.
  - `shared/lib/dates.ts`: fechas con zona horaria fija, para que no haya
    hydration mismatch.
  - `features/wallet/group-by-day.ts`: la agrupación.
- **`TransactionItem`:** contraparte, "Enviaste" o "Recibiste", hora en formato
  de 24 horas y monto con signo. Solo los movimientos pendientes o fallidos
  llevan etiqueta de estado.
- **`server/queries/wallet.ts`:** `getBalance` y `getRecentTransactions` hacen
  el puente entre los servicios, que devuelven `Result`, y los Server
  Components, que lanzan una excepción para que la atrape el error boundary.
- **`/transfer`:** página temporal para que el enlace tenga una ruta tipada.

**Decisiones registradas:**

- Supuestos S16 (hora de la Ciudad de México, formato de 24 horas) y S17 (10
  movimientos en el Home; solo las excepciones llevan etiqueta) en ADR-020.
- Precisión de ADR-021: la capa `server/queries`, `ButtonLink` y el reloj como
  IO.

**Hallazgo en el navegador:** Next 16.3 rechazaba el `new Date()` de la revisión
de expiración de la sesión mientras validaba el prerender
(`blocking-prerender-current-time`). Se corrigió con `await io()` en el DAL,
siguiendo la documentación de Next. Las pruebas unitarias no lo detectaban; por
eso se verifica cada fase en el navegador.

**Estado actual:** 522 tests en verde.

**Verificado en Chrome con la cuenta demo:**

- saldo de $12,480.50;
- movimientos agrupados en "Hoy", "Ayer" y "14 de diciembre", con "Pendiente" y
  "Fallida" donde corresponde;
- "Enviar dinero" abre `/transfer`;
- consola sin errores.

**Pendiente:** los estados vacío y de error. Las cuentas empty@ y error@ se
cubren en #31.

**Cómo verificar:** `bun run check`; `bun dev` y entrar con demo@wallet.test.

---

## 2026-12-16 — refactor: estructura según Next.js, componentes y tipos separados · Fase 6 · rama `feat/home`

**Qué cambió** (pedido explícito: "componentes bien mapeados y separados", "una
arquitectura correcta para Next", "tipos separados y escalables", "justifícalo
todo"):

- **ADR-021** registra las decisiones y justifica cada regla con la guía de
  estructura de proyecto de la versión instalada de Next.js:

  | Regla                                        | En corto                                                |
  | -------------------------------------------- | ------------------------------------------------------- |
  | Estrategia "archivos fuera de `app/`"        | `app/` solo hace routing y composición                  |
  | Un componente por archivo                    | El archivo lleva el nombre del componente en kebab-case |
  | Funciones puras en `*.utils.ts`              | Separadas del marcado                                   |
  | Server Components por defecto                | `"use client"` solo en las hojas interactivas           |
  | Tipos escritos a mano en `<módulo>.types.ts` | Los derivados de un valor se quedan con su valor        |
  | Sin barrels                                  | Cada import apunta al archivo real                      |
  | Dirección de dependencias                    | `app → features → shared/server → domain`               |

- **Componentes movidos a archivos propios:**

  | Componente                                                                   | Nuevo archivo                        |
  | ---------------------------------------------------------------------------- | ------------------------------------ |
  | `StatusPill`                                                                 | `shared/ui/status-pill.tsx`          |
  | `SkipLink`                                                                   | `shared/ui/skip-link.tsx`            |
  | Funciones del avatar                                                         | `shared/ui/avatar.utils.ts`          |
  | `LoginSubmitButton`, `LoginFormSkeleton`, `LoginFormSection`, `DemoAccounts` | `features/auth/components/`          |
  | `SignedInUser`, `Greeting`                                                   | `features/wallet/components/`        |
  | `ShowcaseSection` y las 4 demos (eliminando `app/design-system/_components`) | `features/design-system/components/` |

- **13 archivos `*.types.ts` nuevos** para dominio, auth, puertos, servicios,
  HTTP y mock.
- **Archivos renombrados:** `db/types.ts` → `mock-db.types.ts` y
  `repositories/ports.ts` → `ports.types.ts`.
- **Mapa vivo:** **`docs/ARCHITECTURE.md`** describe capas, rutas, cada
  componente (Server o Client y para qué), cada archivo de tipos y los módulos
  del servidor. PLAN §2.1 y el README enlazan a él.

**Cómo se hizo sin romper nada:**

- un script movió las declaraciones de tipos y reescribió los imports (45
  archivos);
- otro, guiado por la salida JSON de ESLint, quitó los imports sobrantes y unió
  los duplicados;
- typecheck, lint, el build y los 500 tests pasan sin cambios de comportamiento,
  y el dominio sigue al 100 % de cobertura.

**Por qué:** el proyecto va a crecer en las Fases 6 a 8 con más pantallas y
componentes. Con reglas explícitas y un mapa, cada pieza nueva tiene un lugar
obvio y se revisa contra un criterio escrito.

**Estado actual:** 500 tests en verde.

**Cómo verificar:** `bun run check`; abrir `docs/ARCHITECTURE.md`.

---

## 2026-12-16 — feat(wallet): AppShell · Fase 6 · rama `feat/home` · #29

**Qué cambió:**

- **`(wallet)/layout.tsx`:** el shell de toda el área con sesión:
  - enlace "Saltar al contenido";
  - header fijo con "Mini Wallet" (enlace a `/home`), el usuario y "Salir";
  - una columna `app-container` mobile-first dentro de `<main id="contenido">`;
  - el usuario lee la sesión, así que llega en streaming detrás de `Suspense`,
    con un skeleton circular.
- **Un componente por archivo:**

  | Componente     | Archivo                                      | Qué hace                                        |
  | -------------- | -------------------------------------------- | ----------------------------------------------- |
  | `AppHeader`    | `features/wallet/components/app-header.tsx`  | Solo presentación, con slots `user` y `actions` |
  | `HeaderUser`   | `features/wallet/components/header-user.tsx` | Avatar y nombre de pila                         |
  | `LogoutButton` | `features/auth/components/logout-button.tsx` | Formulario con la Server Action `logout`        |

- **`/home`:** solo conserva el saludo. El botón de cerrar sesión pasó al
  header.
- **`session-token.ts`:** crea su `TextEncoder` en cada llamada. jsdom no lo
  define, y el test del header lo importa a través de la acción de logout.

**Por qué:** el reto pide el nombre del usuario en el Home y un shell coherente.
Separar los componentes responde a la indicación de que todos estén bien
mapeados y separados; el resto del proyecto se alinea en el siguiente commit.

**Estado actual:** 500 tests en verde.

**Cómo verificar:** `bun dev`, entrar con `demo@wallet.test`.

---

## 2026-12-16 — feat(auth): proteger rutas con `proxy.ts` · Fase 5 · rama `feat/auth` · #28

**Qué cambió:**

- **`src/proxy.ts`:** redirección optimista **antes de renderizar**. Revisa la
  firma y la vigencia de la cookie, sin consultar la base:

  | Visita                            | Destino                  |
  | --------------------------------- | ------------------------ |
  | `/home` o `/transfer…` sin sesión | `/login?returnTo=<ruta>` |
  | `/login` con sesión               | `/home`                  |
  | `/`                               | `/home` o `/login`       |

- **El matcher** solo cubre esas páginas. La API responde sus propios 401, y los
  assets no pasan por el `proxy`. Lo verifica `unstable_doesMiddlewareMatch`.
- **`src/app/page.tsx`:** la portada provisional se reemplaza por un
  `redirect("/home")` de respaldo. Con ella se va la leyenda "Reto técnico ·
  Spin by OXXO", a pedido.

**Por qué:** cierra el hallazgo de #27. Sin sesión, `/home` mostraba primero el
shell y redirigía en el streaming; ahora responde un 307 directo. La
autorización sigue en el DAL (ADR-006), así que un error en el matcher no expone
datos.

**Estado actual:** 497 tests en verde, con `proxy.ts` al 100 %.
**Verificación:**

| Prueba                                            | Resultado                                 |
| ------------------------------------------------- | ----------------------------------------- |
| `curl` sin sesión a `/`, `/home`, `/transfer?x=1` | 307 a `/login` con el `returnTo` correcto |
| `curl` sin sesión a `/login`                      | 200                                       |
| Chrome con sesión: `/login` y `/`                 | Llevan a `/home`                          |
| Chrome tras cerrar sesión: `/home`                | Lleva directo a `/login?returnTo=%2Fhome` |
| Consola                                           | Sin errores                               |

**Cómo verificar:** `bun dev` y abrir `/home` sin sesión.

---

## 2026-12-16 — feat(auth): Server Action de login y formulario · Fase 5 · rama `feat/auth` · #27

**Qué cambió:**

- **`features/auth/actions.ts`:**
  - `login`: valida con Zod (el mismo schema del dominio que usa el formulario),
    autentica, escribe la cookie y redirige a `returnTo` o a `/home`;
  - un fallo inesperado responde un error genérico y se registra en el servidor;
  - `logout` borra la cookie y lleva a `/login`;
  - Next rechaza llamadas a Server Actions desde otro origen.
- **`features/auth/return-to.ts`:** solo acepta rutas del mismo sitio. Rechaza
  URLs absolutas, `//host`, `/\host`, caracteres de control, `/login` y `/api`.
  Tiene 17 casos de prueba.
- **`LoginForm`:**
  - valida al perder el foco (si se escribió algo) y al enviar, con el mismo
    schema;
  - usa `useActionState` y `useFormStatus` ("Entrando…" con `aria-busy`);
  - muestra los errores del servidor en un `Alert`;
  - conserva lo escrito tras cada respuesta, con un contador de intentos como
    `key`, porque React reinicia el formulario después de una acción;
  - devuelve el foco al campo.
- **Errores de login simulados:**
  - cuenta no registrada: "No encontramos tu cuenta";
  - `down@wallet.test`, cuenta nueva: "No pudimos iniciar sesión" (servicio no
    disponible).
- **`/login`:** lee `?returnTo=` detrás de `Suspense` (Cache Components) y
  muestra las cuentas de prueba (ADR-020, S15).
- **`/home` provisional:** saludo con `getCurrentUser()` y botón "Cerrar
  sesión". La Fase 6 la reemplaza.

**Por qué:** el reto pide login con teléfono o email, validación, carga, error
simulado, sesión persistente y navegación al Home.

**Estado actual:** 480 tests en verde. **Revisión en Chrome:**

| Prueba                          | Resultado                                      |
| ------------------------------- | ---------------------------------------------- |
| Enviar vacío                    | Error en español y foco en el campo            |
| Cuenta no registrada            | `Alert`, conserva lo escrito y regresa el foco |
| `down@`                         | Error de servicio                              |
| Celular `55 1234 5678`          | Entra a `/home` ("Hola, Ana")                  |
| Cookie                          | Invisible para JavaScript (`httpOnly`)         |
| Recargar                        | La sesión se mantiene                          |
| "Cerrar sesión"                 | Lleva a `/login`                               |
| `returnTo=https://evil.example` | Se descarta                                    |
| `returnTo=/home?from=link`      | Se respeta                                     |
| Consola                         | Sin errores                                    |

- **Hallazgo:** sin sesión, `/home` sí termina en `/login`, pero el redirect
  llega en el streaming, después del shell estático. No se exponen datos, porque
  el saludo está detrás de `Suspense`. Lo corrige el `proxy` (#28), que redirige
  antes de renderizar.
- **No verificado:** el envío sin JavaScript (progressive enhancement). Queda
  para las pruebas E2E.

**Cómo verificar:** `bun dev`, abrir `/login` y entrar con `demo@wallet.test`.

---

## 2026-12-16 — feat(auth): sesión y Data Access Layer · Fase 5 · rama `feat/auth` · #26

**Qué cambió:**

- **`server/auth/session.ts`:** `createSession` y `deleteSession` escriben y
  borran la cookie con `cookies()`. La cookie es `httpOnly`, `SameSite=Lax`,
  `Secure` en producción, `path=/` y vence junto con el token (2 h).
  `currentSessionUserId` la lee en Server Components y Server Actions.
- **`server/dal.ts`** (ADR-006):

  | Función            | Qué hace                                                                                                                                                                                                                                                  |
  | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `verifySession()`  | La autorización real: sin sesión válida, `redirect("/login")`                                                                                                                                                                                             |
  | `getCurrentUser()` | Con `'use cache: private'` y `cacheLife({ stale: 60 })`, como indica la guía de autenticación de esta versión de Next. Devuelve solo el nombre y el identificador. Si la cuenta ya no existe (por ejemplo, porque se reinició la demo), redirige al login |

- **`auth.findUser`:** devuelve la cuenta detrás de una sesión.
- **`/login`:** página mínima, porque `typedRoutes` exige que la ruta exista. El
  formulario llega en #27.

**Por qué:** el `proxy` (#28) solo redirige de forma optimista. Quien protege
los datos es el DAL, en cada página y acción, así que una regla del `proxy` mal
escrita nunca expone información.

**Hallazgo de herramientas:** con `injectGlobals: false`, `jest.mock` no se
eleva por encima de los imports estáticos. Los tests del DAL cargan los módulos
con `import()` después de declarar los mocks de `next/headers` y `next/cache`.

**Estado actual:** 444 tests en verde, con `dal.ts` al 100 %. `createSession` y
`deleteSession` se cubren con la acción de login en #27.

**Cómo verificar:** `bun run test -- dal session`.

---

## 2026-12-16 — test(api): handlers y escenarios · Fase 4 · rama `feat/server` · #25

**Qué cambió:** `src/app/api/scenarios.test.ts` prueba la API por HTTP, con un
`Request` real:

- **Los cinco escenarios del reto:** código HTTP, `code` y `retryable` del
  problema, si se movió el dinero y qué responde después
  `GET /api/transfers/[key]` (200 o 404).
- **Reintentos:**
  - después de un `network_error`, la misma clave se completa una sola vez;
  - después de un `timeout`, reintentar devuelve la transferencia guardada sin
    cobrar de nuevo.
- **Override:**
  - un escenario desconocido responde 400;
  - con `MOCK_SCENARIOS_OVERRIDE` apagado, el header se ignora y el resultado se
    sortea.
- **Concurrencia:**
  - 10 peticiones simultáneas con la misma clave dan exactamente un cargo (un
    201 y nueve 200);
  - 3 envíos simultáneos con claves distintas no sobregiran la cuenta.
- **Flujo completo:** agregar contacto → enviar → el historial y el saldo de las
  dos cuentas lo reflejan.

**Hallazgo:** la primera versión de la prueba de concurrencia **no era
concurrente**. Con latencia 0, cada petición terminaba antes de que la siguiente
revisara la clave, y una mutación que quitaba la idempotencia de `settle` pasaba
los tests. Ahora usan 20 ms de latencia real. Se repitieron dos mutaciones y
ambas hacen fallar los tests:

- `settle` ignora la clave guardada;
- `settle` no vuelve a revisar el saldo.

**Por qué:** es la evidencia de que la API se comporta como dicen ADR-012,
ADR-013 y ADR-014 en los casos que más importan en una wallet: cobrar una sola
vez y nunca sobregirar.

**Estado actual:** 436 tests en verde. La Fase 4 queda completa y lista para su
PR.

**Cómo verificar:** `bun run test -- api`.

---

## 2026-12-16 — feat(api): endpoint de transferencias idempotente con escenarios · Fase 4 · rama `feat/server` · #24

**Qué cambió:**

- `POST /api/transfers`:
  - exige `Idempotency-Key` (UUID v4) y valida `Origin` y la sesión;
  - recibe el monto en centavos y vuelve a validar las reglas de dominio;
  - responde 201, o 200 con `Idempotent-Replayed: true` si la clave ya estaba
    resuelta.
- Los errores siguen ADR-013, y la tabla completa está en las precisiones de
  ADR-014 (#24):

  | Caso                                | Respuesta                                        |
  | ----------------------------------- | ------------------------------------------------ |
  | Reglas de dominio                   | 422 `BUSINESS_RULE`, con los mensajes en español |
  | Misma clave para otra transferencia | 409                                              |
  | `network_error`                     | 503                                              |
  | `insufficient_funds`                | 422                                              |
  | `timeout`                           | 504                                              |
  | `unknown`                           | 500                                              |

- `GET /api/transfers/[idempotencyKey]`: 200 si la transferencia se completó y
  404 si no, también cuando la clave es de otra persona.
- **Escenarios** (`server/mock/scenarios.ts`, ADR-014):
  - sorteo ponderado 60/10/10/10/10 con el generador aleatorio inyectado;
  - el header `x-mock-scenario` solo funciona con
    `MOCK_SCENARIOS_OVERRIDE=true`;
  - un valor inválido responde 400.
- **`timeout`:** el dinero sí se mueve y la respuesta es un 504 que llega con
  una demora de 4× la latencia. Así el cliente debe consultar el estado antes de
  reintentar, y la demo no depende del tiempo máximo de una función de Vercel.
- **README:** cómo forzar un escenario.

**Por qué:** es la operación que mueve dinero. Un reintento nunca cobra dos
veces, el servidor no confía en el cliente, y cada falla dice si se puede
reintentar.

**Estado actual:** 424 tests en verde. Los escenarios de falla vía HTTP, el
override desactivado y el flujo completo se cubren en #25. **Prueba de humo
contra `next dev`:**

| Prueba                       | Resultado                                        |
| ---------------------------- | ------------------------------------------------ |
| Envío normal                 | 201                                              |
| Reintento con la misma clave | 200, sin segundo cargo                           |
| `network_error`              | 503, sin cargo y 404 al consultarlo              |
| `timeout`                    | 504 tras 1.5 s, cargo hecho y 200 al consultarlo |
| 20 envíos aleatorios         | 11 de 20 exitosos                                |

**Cómo verificar:** `bun run test -- transfers`.

---

## 2026-12-16 — feat(api): Route Handlers de me, movimientos y contactos · Fase 4 · rama `feat/server` · #23

**Qué cambió:**

| Endpoint                             | Qué hace                                                 |
| ------------------------------------ | -------------------------------------------------------- |
| `GET /api/me`                        | Usuario y saldo                                          |
| `GET /api/transactions?cursor&limit` | Páginas de 20 por defecto, máximo 50                     |
| `GET /api/contacts`                  | Lista de contactos                                       |
| `POST /api/contacts`                 | Agrega un contacto: 201, o 400 / 409 / 422 según el caso |

- **Infraestructura de la API** (`server/http/`):
  - `handle()` asigna `x-request-id` (reutiliza uno entrante si está bien
    formado), convierte los errores inesperados en un 500 sin detalles internos
    y marca `no-store`;
  - `withSession()` responde 401;
  - `sameOrigin()` responde 403 en mutaciones;
  - `problem()` es el único lugar que construye errores RFC 9457.
- **Contratos compartidos:**
  - `features/wallet/contracts.ts`, `features/contacts/contracts.ts` y
    `shared/api/problem.ts`, con schemas Zod que el cliente usará para leer las
    respuestas;
  - los tests validan cada respuesta contra su contrato.
- **Token de sesión** (`server/auth/session-token.ts`):
  - formato `usuario.expira.firma` con HMAC-SHA256 de Web Crypto; `verify`
    compara en tiempo constante;
  - variable nueva `SESSION_SECRET`, obligatoria en producción. Se revisa en
    cada petición, así que `next build` funciona sin ella;
  - ADR-020, S14: la sesión dura 2 horas.
- **Hallazgo de los tests:** el id de un contacto (`ct_usr_demo_usr_luis`)
  exponía el id interno de la otra cuenta. Ahora es opaco (`ct_demo_1` en la
  semilla, UUID en los nuevos) y un test lo verifica.
- **ADR-013:** precisiones de la implementación (#23).

**Por qué:** la Fase 6 consumirá estos contratos. Cada error tiene un código que
la interfaz puede manejar y un `requestId` para rastrearlo.

**Ajuste al plan:** el token de sesión se adelantó de la Fase 5, porque la API
lo necesita para responder 401. En la Fase 5 quedan escribir y borrar la cookie,
el DAL, el login y el `proxy`.

**Estado actual:** 394 tests en verde (28 de integración de la API, llamando a
los handlers con un `Request` real). **Prueba de humo contra `next dev`:**

- sin sesión: 401 con `application/problem+json`, `x-request-id`, `no-store` y
  los headers de seguridad;
- con sesión: `/api/me` responde 200, en unos 600 ms de latencia simulada;
- POST sin `Origin`: 403;
- correo inválido: 400 con el mensaje en español;
- contacto duplicado: 409.

**Cómo verificar:** `bun run test -- api`.

---

## 2026-12-16 — feat(server): repositorios y servicios · Fase 4 · rama `feat/server` · #22

**Qué cambió:**

- **Puertos** (`server/repositories/ports.ts`): `UserRepository`,
  `WalletRepository`, `ContactRepository` y `TransferRepository`, con métodos de
  intención de negocio (ADR-005). La implementación en memoria vive en
  `in-memory.ts`.
- **Servicios** con dependencias inyectadas (repositorios, latencia, reloj y
  escenario):

  | Servicio    | Qué hace                                                                                                                   |
  | ----------- | -------------------------------------------------------------------------------------------------------------------------- |
  | `auth`      | Busca la cuenta por correo o por celular                                                                                   |
  | `wallet`    | Resumen y movimientos con cursor opaco (base64url); `error@` responde "servicio no disponible"                             |
  | `contacts`  | Lista y agrega contactos. Rechaza cuentas inexistentes, a uno mismo y duplicados, aunque se guarden con otro identificador |
  | `transfers` | Ver la tabla de abajo                                                                                                      |

- **`transfers`**, paso a paso:
  1. revisa la clave de idempotencia;
  2. valida con **las mismas reglas de dominio que el formulario**;
  3. sortea el escenario;
  4. `settle` hace en un solo bloque síncrono: vuelve a revisar el saldo,
     debita, acredita, registra los dos movimientos y guarda el resultado bajo
     la clave.
- **`server/container.ts`:** raíz de composición, el único lugar que sabe qué
  implementación se usa.
- **ADR-014:** precisiones sobre qué escenarios mueven dinero. `timeout` sí
  mueve dinero, y por eso el cliente debe consultar el estado antes de
  reintentar.

**Por qué:** el dinero se decide en el servidor. Que la API no confíe en el
cliente, y que repetir una petición nunca cobre dos veces, es lo que más pesa en
una wallet.

**Estado actual:** 353 tests en verde, con `transfers.ts` al 100 %. Se probaron
estas situaciones:

- **misma clave en paralelo:** un solo cargo;
- **misma clave con otro monto:** `KEY_REUSED`;
- **dos envíos en paralelo que agotan el saldo:** el segundo falla en `settle`;
- **reintento después de un error de red:** se completa;
- **mutación:** quitar la revisión de saldo en `settle` hace fallar un test.

**Pendiente en #24:** la app todavía usa `alwaysSucceed`; ahí se conecta el
sorteo aleatorio.

**Cómo verificar:** `bun run test -- server`.

---

## 2026-12-16 — feat(server): base de datos en memoria con datos semilla · Fase 4 · rama `feat/server` · #21

**Qué cambió:**

- `server/db/seed.ts`: `seed(now)` genera los datos de demostración a partir de
  la fecha actual, así que el historial siempre se ve reciente ("Hoy", "Ayer").
  Para una misma fecha, el resultado es siempre el mismo. Las cuentas son:

  | Cuenta                                              | Para qué sirve                                                                                           |
  | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
  | `demo@wallet.test` (también entra con `5512345678`) | Saldo normal y 24 movimientos (entradas, salidas, pendientes y fallidos), suficientes para la paginación |
  | `empty@wallet.test`                                 | Sin movimientos: estado vacío                                                                            |
  | `broke@wallet.test`                                 | Saldo de $85.50: fondos insuficientes                                                                    |
  | `error@wallet.test`                                 | El inicio falla: estado de error                                                                         |
  | Luis, Sofía, Diego, Valeria                         | Destinatarios. Son cuentas reales de la wallet porque las transferencias son internas (ADR-020, S8)      |

- `server/db/mock-db.ts`: singleton en `globalThis` (sobrevive a la recarga en
  caliente de `next dev`) y `resetDb()` para los tests.
- `server/mock/latency.ts`: latencia simulada (`MOCK_LATENCY_MS`) como
  dependencia inyectable; los tests usan `noDelay`.
- **ADR-020:** tres supuestos nuevos:
  - S11: datos en memoria que se reinician en cada arranque en frío de Vercel;
  - S12: correos `.test`, reservados por el RFC 2606, para no apuntar nunca a
    una persona real;
  - S13: los saldos iniciales no se derivan del historial.

**Por qué:** la demo necesita llegar a cada estado de la interfaz (vacío, error,
fondos insuficientes y paginación) con solo elegir la cuenta. Los datos viven
detrás de los repositorios (#22): cambiar a una base real no toca los servicios
ni la API.

**Estado actual:** 328 tests en verde. Los tests verifican:

- que existan las cuentas del plan;
- que ningún identificador de login se repita;
- que el historial esté ordenado del más nuevo al más viejo, tenga montos
  positivos y ninguna fecha futura;
- que los contactos apunten a cuentas que existen y no a la propia;
- que el resultado sea determinista.

Lo único sin cubrir en `seed.ts` son los `throw` defensivos ante literales
inválidos.

**Cómo verificar:** `bun run test -- server`.

---

## 2026-12-15 — feat(ui): página `/design-system` · Fase 3 · rama `feat/design-system` · #20

**Qué cambió:**

- `src/app/design-system/page.tsx`: vitrina de los tokens (color y tipografía) y
  de todos los componentes con sus variantes y estados: botones, campos,
  feedback, datos y notificaciones.
- **Demos interactivas** (`_components/interactive-demos.tsx`):
  - el monto recorre el camino real: máscara → `parseAmount` → tope por envío →
    mensaje en español;
  - un botón que pasa por su estado de carga;
  - "Reintentar" con su estado de carga;
  - toasts.
- **Solo en desarrollo:** en producción llama a `notFound()`, así que responde
  404 con `noindex`, según la guía de Next. Usa `generateMetadata` en lugar de
  una `metadata` estática: con la estática, el 404 de producción conservaba el
  título "Design system", y eso se detectó en el HTML generado.
- **Correcciones encontradas en la revisión visual:**
  - el círculo del paso futuro del `Stepper` y el `Badge` neutral usaban `bg-bg`
    sobre la página `bg-bg` y eran casi invisibles;
  - ahora usan `bg-surface` con borde.
- Tests de la página:
  - 404 en producción, verificando el error real de `notFound()`;
  - `noindex` siempre;
  - todas las secciones presentes;
  - la demo de monto aplica el tope;
  - **axe sobre la vitrina completa** sin violaciones.

**Por qué:** ADR-016 eligió esta página en lugar de Storybook, porque Storybook
no cabe en 3 días. Es donde se revisa el design system completo de un vistazo,
en claro y oscuro, y donde se ven los estados difíciles de provocar en la app.

**Estado actual:** 317 tests en verde. **Revisión en el navegador:**

| Qué se revisó | Cómo                                                                                                                  | Resultado                                         |
| ------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Escritorio    | ventana de 1920 px                                                                                                    | columna centrada                                  |
| Móvil, 375 px | `body` limitado a 375 px; la página aún no usa breakpoints, así que equivale a un viewport de ese ancho               | 0 elementos desbordados                           |
| Modo oscuro   | variables del bloque oscuro aplicadas sobre `:root`, porque `prefers-color-scheme` no se puede emular desde la página | se ve bien                                        |
| Teclado       | foco visible en campos y botones; `Tab` salta los avisos                                                              | correcto                                          |
| Interacción   | monto agrupado (`1,234,567.89`), tercer decimal rechazado, error del tope, ayuda "Son $250.50.", toast de éxito       | correcto                                          |
| Producción    | —                                                                                                                     | 404 con `noindex` y sin mencionar "Design system" |

- El intento de mostrar la página en iframes de 375 px falló por
  `X-Frame-Options: DENY`, lo que confirma que ese header de la Fase 1 funciona.
- **No verificado:** la consola del navegador, porque solo registra desde que se
  consulta. Los tests no reportan errores de React.

**Cómo verificar:** `bun dev` y abrir http://localhost:3000/design-system.

---

## 2026-12-15 — feat(ui): toasts con sonner · Fase 3 · rama `feat/design-system` · #19 (3/3)

**Qué cambió:**

- `shared/ui/toaster.tsx`: un único `<Toaster />` de sonner 2.0.8, montado en el
  layout raíz.
  - **Colores:** las variables de sonner (`--normal-bg`, `--success-text`…)
    apuntan a los tokens del sistema, así que los toasts siguen el tema,
    incluido el modo oscuro, sin `!important`.
  - **Comportamiento:** `theme="system"` (por defecto sonner usa `light` y no
    sigue al sistema), `richColors` y `position="top-center"`, para que el
    teclado del celular no los tape.
  - **Accesibilidad en español:** botón para cerrar con la etiqueta "Cerrar
    notificación" y región "Notificaciones".
- ADR-016: **los toasts solo confirman**. Un toast desaparece solo, así que los
  errores que exigen una decisión (fondos insuficientes, timeout, error de red)
  se muestran en la página con `Alert` o `ErrorState` y su acción de
  recuperación.
- `src/test/setup.ts`: un stub de `window.matchMedia`, que jsdom no implementa y
  que sonner necesita con `theme="system"`. Siempre responde "no coincide".
- Antes de configurar se revisó la guía de sonner, y se verificaron en
  `node_modules/sonner` los nombres de sus variables y de sus props de
  accesibilidad.

**Por qué:** las confirmaciones breves ("Enviaste $250.00 a Luis") no deben
interrumpir el flujo. Un error que requiere actuar no debe desaparecer solo.

**Estado actual:** 312 tests en verde; con esto #19 está completo.

- **Dos problemas de prueba resueltos:**
  - sonner guarda los toasts en un estado global, así que cada test ahora los
    descarta;
  - la lista de toasts se crea de forma asíncrona, así que los tests esperan a
    que aparezca el primer toast.

**Cómo verificar:** `bun run test -- toaster`.

---

## 2026-12-15 — feat(ui): componentes de datos · Fase 3 · rama `feat/design-system` · #19 (2/3)

**Qué cambió:**

- **`Money`:**
  - formatea con `formatMXN` del dominio y usa `tabular-nums`, para que las
    cifras queden alineadas;
  - las entradas van con `+` en verde;
  - las salidas van con un **signo menos tipográfico** (`−`, del mismo ancho que
    `+`) en el color de texto normal: enviar dinero no es un error, así que no
    se pinta de rojo.
- **`Avatar`:**
  - iniciales que funcionan con acentos (`Ángel` → `Á`);
  - **color determinista**: un hash estable del nombre elige uno de 4 tonos
    `-subtle` cuyo contraste ya está probado. Se excluye el rojo para que ningún
    contacto parezca un error;
  - `role="img"` con el nombre completo como etiqueta accesible.
- **`Badge`** con 6 tonos, y **`StatusPill`** para el estado de una transacción.
  Los textos (`Completada`, `Pendiente`, `Fallida`) están en
  `domain/messages.ts`, junto con el resto.
- **`Card`** y **`ListItem`**: una fila con elemento a la izquierda, título,
  descripción y elemento a la derecha. Es solo diseño; para hacerla interactiva
  se envuelve en un botón o enlace.
- **`Stepper`:** lista ordenada con `aria-current="step"` en el paso actual. Los
  pasos completados se anuncian como "(completado)" a los lectores de pantalla.

**Por qué:** son las piezas con las que se arman el inicio (saldo y
movimientos), la lista de contactos y el flujo de envío. Que el color siga al
significado (entrada en verde, salida neutra, fallo en rojo) evita alarmar a la
persona sin motivo.

**Estado actual:** 18 tests nuevos (309 en total), axe sin violaciones. Las
únicas ramas sin cubrir son respaldos de `Avatar` que exige
`noUncheckedIndexedAccess` y que no se pueden alcanzar.

**Cómo verificar:** `bun run test -- data-display`.

---

## 2026-12-15 — feat(ui): componentes de feedback · Fase 3 · rama `feat/design-system` · #19 (1/3)

**Qué cambió:**

- `Skeleton`: decorativo (`aria-hidden`); su tamaño se da con `className`. La
  región que lo contiene se marca con `aria-busy`.
- `EmptyState`: ícono, título, descripción y acción, por ejemplo "Enviar dinero"
  cuando no hay movimientos.
- `ErrorState`: `role="alert"` con un título en español por defecto. `onRetry`
  muestra el botón "Reintentar", que queda en estado de carga mientras
  `retrying` es verdadero.
- `Alert` con 4 tonos:
  - `danger` y `warning` usan `role="alert"`, que interrumpe al lector de
    pantalla;
  - `info` y `success` usan `role="status"`, que espera su turno.
- Íconos de `lucide-react` 1.92 (se verificó que los nombres existan en esa
  versión), siempre con `aria-hidden`.
- El test de contraste ahora también cubre **texto normal sobre los fondos
  `-subtle`** de cada tono, que es el cuerpo de los `Alert`.
- #19 se divide en tres commits (feedback, datos y toasts) para mantener los
  pasos pequeños.

**Por qué:** el reto valora manejar los errores y no solo el camino feliz, así
que cada pantalla necesita estados de carga, vacío y error consistentes. Elegir
el rol ARIA según la urgencia evita que un aviso informativo interrumpa a quien
usa un lector de pantalla.

**Estado actual:** 12 tests nuevos y axe sin violaciones; el test de contraste
pasó de 76 a 84 comprobaciones.

**Cómo verificar:** `bun run test -- feedback theme`.

---

## 2026-12-15 — feat(ui): primitivas `Button`, `TextField` y `AmountInput` · Fase 3 · rama `feat/design-system` · #18

**Qué cambió:**

- `shared/lib/cn.ts`: `cn()` (`clsx` + `tailwind-merge`) **configurado con la
  escala tipográfica propia**. Sin esa configuración, `tailwind-merge`
  interpreta `text-display` como un color y lo borra cuando va junto a
  `text-text-muted`; se comprobó antes de escribir el código y quedó cubierto
  por un test.
- `shared/ui/button.tsx` (`cva`):
  - variantes `primary`, `secondary`, `ghost` y `danger`, y tamaños `sm` (36
    px), `md` (44 px) y `lg` (48 px);
  - `fullWidth`, y `type="button"` por defecto, para no enviar formularios por
    accidente;
  - `loading` lo deshabilita, muestra un spinner y pone `aria-busy`, lo que
    evita el doble envío;
  - una variante desconocida no compila.
- `shared/ui/text-field.tsx`:
  - etiqueta asociada, `hint` y `error` conectados con `aria-describedby`
    (primero el error) y `aria-invalid`;
  - adorno inicial decorativo (`aria-hidden`);
  - foco visible en el contenedor.
- `shared/ui/amount-input.tsx` y `amount-mask.ts`:
  - prefijo `$` e `inputMode="decimal"`, que abre el teclado numérico en el
    celular;
  - agrupa los miles mientras se escribe y **conserva la posición del cursor**;
  - acepta montos pegados como `$1,500.75`;
  - **rechaza** una edición en vez de corregirla si corregir cambiaría el monto:
    pegar `1.234,56` no se convierte en `$1.23`. El criterio quedó agregado a
    ADR-020, S3.
- `shared/ui/spinner.tsx`: decorativo dentro de botones; con `label` funciona
  solo como `role="status"`.
- Tests de accesibilidad con **axe** (`jest-axe`) mediante el helper
  `src/test/axe.ts`.
- `src/test/setup.ts` ahora **limpia el DOM después de cada test**. Testing
  Library solo lo hace sola cuando Jest inyecta globales, y este proyecto los
  importa explícitamente (`injectGlobals: false`). El problema apareció al
  renderizar varios componentes en un mismo archivo.

**Por qué:** son las piezas que usan todas las pantallas: login (campo y botón),
nueva transferencia (monto y botón con `loading`) y confirmación. La
accesibilidad se prueba desde el primer componente y no al final. El monto es el
campo más delicado de una wallet: la máscara nunca cambia en silencio lo que la
persona quiso escribir.

**Estado actual:** 271 tests en verde. Cobertura de `shared/ui`: 100 % de
líneas; solo falta la rama de respaldo para cuando el navegador no informa la
posición del cursor. Axe no reporta violaciones en ningún componente.

- Al principio falló el test de `cn`. La causa no era `tailwind-merge`:
  `prettier-plugin-tailwindcss` reordena las clases dentro de `cn()`, también en
  los tests, así que la aserción ahora compara conjuntos de clases.

**Cómo verificar:** `bun run test -- shared`.

---

## 2026-12-15 — feat(ui): tokens de diseño y tema · Fase 3 · rama `feat/design-system` · #17

**Qué cambió:**

- `src/app/globals.css`: tokens semánticos (ADR-016).
  - **Colores por función** (`bg`, `surface`, `surface-raised`, `border`,
    `border-strong`, `text`, `text-muted`, `brand*`, `focus`, `success`,
    `danger`, `warning`, `info` y sus variantes `-subtle`), con modo oscuro por
    `prefers-color-scheme` que solo cambia las variables.
  - **Marca: índigo propio**, que no imita a Spin ni a OXXO.
  - **Escala tipográfica de 4 roles** (`display`, `title`, `body`, `caption`),
    espaciado base de 4 px, 3 radios, 3 sombras que siguen el tema, curvas de
    animación, duraciones (`duration-fast`) y capas con nombre (`z-toast`).
  - `prefers-reduced-motion` desactiva las animaciones, y hay un foco visible
    global.
  - La utilidad `app-container` da una columna de ancho de app (28 rem),
    centrada.
- **Se eliminó la paleta por tonos de Tailwind** y su escala de texto, radios y
  sombras (`--color-*: initial`): solo existen los tokens del sistema.
- `src/app/theme.test.ts`: lee `globals.css` y verifica el **contraste WCAG 2.2
  AA en claro y oscuro**: 4.5:1 para texto y 3:1 para bordes de controles y
  foco. También verifica que el `theme-color` del navegador coincida con `--bg`.
- `layout.tsx`: `viewport` con `colorScheme: "light dark"` y `themeColor` por
  esquema de color, siguiendo la guía de `generateViewport` incluida en Next.
- La portada usa tokens semánticos en lugar de `text-neutral-*`.
- **Integrado antes de esta rama:** el PR #57 de Dependabot (TypeScript 5.9 →
  6.0.3). Está dentro del rango de peers de `typescript-eslint` y
  `eslint-config-next` (`<6.1.0`); se actualizó contra el `main` con el dominio
  antes de integrarlo y la CI pasó completa (ADR-017).

**Por qué:** con un design system basado en tokens, un cambio de marca o de tema
se hace en un solo archivo. Eliminar la paleta por defecto evita que alguien se
salte el sistema sin darse cuenta. El contraste depende de los datos (los
colores), y por eso se prueba con datos: un cambio de color que lo rompa no
llega a `main`.

**Estado actual:** 209 tests en verde.

- **Contraste más bajo:** 3.34:1 para el borde de controles en oscuro, donde el
  mínimo es 3. El texto secundario queda en 5.68:1 en claro.
- **Mutación:** al aclarar `text-muted`, fallaron 3 tests; el archivo se
  restauró.
- **Build de producción:** las meta etiquetas `theme-color` y `color-scheme`
  están presentes, `--color-red-500` y `text-neutral` no aparecen en el CSS
  (12.5 KB), y un build de prueba confirmó que se generan `z-toast` y
  `duration-fast`.
- **Corrección:** al documentar se afirmó primero que Tailwind v4 no tiene
  namespaces de `z-index` ni de duración. El código fuente lo desmintió, y se
  cambió a esos namespaces.

**Cómo verificar:** `bun run test -- theme` · `bun dev` y cambiar el tema del
sistema operativo.

---

## 2026-12-15 — docs: supuestos de alcance justificados (ADR-020) · Fase 2 · rama `docs/scope-assumptions` · #59

**Qué cambió:**

- **ADR-020 "Supuestos de alcance"**: una tabla con 10 supuestos. Para cada uno:
  justificación, dónde vive en el código y qué cambia si no se cumple. Los
  supuestos son:
  1. solo México;
  2. solo MXN;
  3. montos con formato es-MX;
  4. celular de 10 dígitos;
  5. `52` sin `+` se rechaza;
  6. los correos se pasan a minúsculas;
  7. login con correo o celular;
  8. transferencias internas a contactos, sin SPEI ni CLABE;
  9. un tope de $50,000 que es de demostración, no regulatorio;
  10. sin comisiones.
- README: sección _Supuestos de alcance_ con un resumen y enlace al ADR.
- Plan: una regla nueva. Todo supuesto se justifica en ADR-020 en el mismo
  commit que lo introduce.
- Código: comentarios que apuntan al supuesto correspondiente en `money.ts`,
  `identifier.ts` y `rules.ts` (sin cambios de comportamiento).

**Por qué:** en la Fase 2 el dominio quedó escrito para México (+52, MXN,
formato es-MX, tope por envío) sin que esos supuestos estuvieran justificados en
ningún documento. ADR-001 solo cubría el idioma y los formatos de presentación.
El enunciado del reto no define país, moneda, límites ni tipo de transferencia.
Un supuesto que solo existe en el código parece un descuido; documentado, con su
justificación y con lo que costaría cambiarlo, es una decisión de producto.

**Estado actual:** sin cambios funcionales; 133 tests en verde. Los supuestos
que tienen tests (el `52` sin `+` y el formato `1.000,50`) ya estaban cubiertos.

**Cómo verificar:**
[ADR-020](../DECISIONS.md#adr-020--supuestos-de-alcance-una-wallet-para-el-mercado-mexicano)
y la sección _Supuestos de alcance_ del README.

---

## 2026-12-15 — feat(domain): reglas de negocio de la transferencia · Fase 2 · rama `feat/domain` · #16

**Qué cambió:**

- **Modelos** (solo tipos, en archivos `.types.ts`):
  - `User`;
  - `Contact`: su `userId` es la cuenta a la que llega el dinero;
  - `Transaction`: una unión discriminada por `direction`
    (`incoming | outgoing`), con `status` (`completed | pending | failed`) y
    montos siempre positivos.
- `transfer/rules.ts`: `validateTransfer(draft, rules?)` devuelve
  `Result<ValidTransfer, TransferRuleViolation[]>`.
  - Las reglas son una **lista de funciones**: agregar una regla nueva, como un
    límite diario o una comisión, es una línea.
  - Hay un test que lo demuestra.
  - Devuelve **todas** las violaciones a la vez, en un orden estable, para que
    el formulario las muestre juntas.
- **Reglas del reto:**
  - el monto debe ser mayor que cero;
  - el saldo debe alcanzar (gastar exactamente el saldo es válido; un centavo
    más no);
  - el destinatario es obligatorio.
- **Reglas extra:**
  - no enviarse dinero a uno mismo;
  - tope de **$50,000.00** por envío.
- `ValidTransfer` tiene tipo de marca: un objeto armado a mano no compila.
  Además, una transferencia sin destinatario nunca es válida, aunque se use una
  lista de reglas propia.
- `transfer/errors.ts`: los 4 fallos del servidor que pide el reto, con
  `recoveryFor`, que indica qué puede hacer la persona después:

  | Fallo                | Qué hace la persona después                                             |
  | -------------------- | ----------------------------------------------------------------------- |
  | Red                  | Reintentar, con la misma idempotency key                                |
  | Fondos insuficientes | Editar el monto                                                         |
  | Timeout              | **Verificar el estado** antes de reintentar, para evitar un doble cargo |
  | Desconocido          | Soporte, con su código                                                  |

- `messages.ts`: textos en español para errores de monto, violaciones de reglas
  y fallos del servidor. El tope se escribe con `formatMXN`, así que el texto no
  puede desincronizarse del valor.
- **Cambio de nombre respecto del plan:** la violación del tope se llama
  `AMOUNT_ABOVE_LIMIT`, porque `AMOUNT_TOO_LARGE` ya existe en `money` con otro
  significado (fuera del rango seguro).
- Tests escritos antes de la implementación: 19 casos nuevos.

**Por qué:** es una función pura que comparten el formulario y la API (ADR-003).
El cliente avisa al instante y el servidor vuelve a validar, porque con dinero
nunca se confía en el cliente. Qué hacer ante cada fallo es una decisión de
negocio y vive en el dominio, para que todas las pantallas reaccionen igual.

**Estado actual:** 133 tests en verde y 100 % de cobertura en `domain/`. Se
probó cambiar `amount > balance` por `>=`: fallaron 2 tests (gastar exactamente
el saldo y enviar exactamente el tope). El archivo se restauró. Con esto quedan
completos los cuatro issues de la Fase 2 (#13–#16).

**Cómo verificar:** `bun run test:coverage`.

---

## 2026-12-15 — feat(domain): validación del identificador de login · Fase 2 · rama `feat/domain` · #15

**Qué cambió:**

- `src/domain/identity/identifier.ts`:
  - `parseIdentifier` devuelve `Result<Identifier, IdentifierError>`, donde
    `Identifier` es una unión discriminada: `{ kind: "email", value: Email }` o
    `{ kind: "phone", value: MxPhone }`, ambos con tipo de marca.
  - Hay tres errores, para que la interfaz pueda decir exactamente qué está mal:
    `IDENTIFIER_REQUIRED`, `INVALID_EMAIL` e `INVALID_PHONE`.
  - `identifierSchema` es un schema de Zod construido sobre la misma función. Lo
    usarán el formulario y la API (ADR-008).
- **Correo:** se recorta y se pasa a minúsculas; se valida con `z.email()` y un
  máximo de 254 caracteres (RFC 5321).
- **Celular mexicano:** acepta espacios, guiones, puntos, paréntesis y `+52`, y
  lo normaliza a 10 dígitos (`"+52 (55) 1234-5678"` → `"5512345678"`). Rechaza
  números que empiezan con 0 o 1 (en México no existen), otros países y `52` sin
  `+` (ambiguo).
- **Cómo se decide el tipo:** si el texto tiene solo dígitos y separadores es un
  celular; si no, se trata como correo. Así, alguien que escribe `ana` recibe el
  mensaje del correo y no el del celular.
- `src/domain/messages.ts`: textos para la persona usuaria en español,
  centralizados y mapeados por código. Por ahora tiene los del identificador;
  los de transferencias llegan con #16.
- Tests escritos antes de la implementación: 32 casos nuevos. Incluyen los
  mensajes exactos en español que produce el schema de Zod.

**Por qué:** en México la gente entra a las wallets con su correo o con su
celular, y escribe el celular de muchas formas. Normalizar en el dominio hace
que `55-1234-5678` y `+52 55 1234 5678` sean la misma cuenta. Los mensajes se
guardan aparte de la lógica: el dominio devuelve códigos y un solo archivo los
convierte en texto, así que el contenido se revisa en un solo lugar.

**Estado actual:** 114 tests en verde y 100 % de cobertura en `domain/`. Para
confirmar que los tests protegen la regla del celular, se aceptó temporalmente
cualquier número de 10 dígitos: fallaron 2 tests (`0512345678` y `1512345678`).
El archivo se restauró.

**Cómo verificar:** `bun run test:coverage`.

---

## 2026-12-15 — feat(domain): dinero en centavos · Fase 2 · rama `feat/domain` · #14

**Qué cambió:** nuevo archivo `src/domain/money/money.ts`.

| Función           | Qué hace                                                                                                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Cents`           | Entero seguro y no negativo, con tipo de marca                                                                                                                                    |
| `toCents`         | Valida un número que llega de datos                                                                                                                                               |
| `parseAmount`     | Convierte lo que la persona escribe en el campo de monto a un `Result` con uno de 4 errores: `AMOUNT_REQUIRED`, `AMOUNT_INVALID_FORMAT`, `AMOUNT_TOO_PRECISE`, `AMOUNT_TOO_LARGE` |
| `add`, `subtract` | Devuelven un `Result`: no permiten salir del rango seguro ni bajar de cero                                                                                                        |
| `compare`         | Compara dos montos                                                                                                                                                                |
| `formatMXN`       | Formatea como `"$1,000.50"`                                                                                                                                                       |

Los tests se escribieron antes de la implementación: 52 casos nuevos, entre
ellos todos los casos límite del plan:

- `0`, `-5`, `"0.001"`, `"1,000.50"`, `"1.000,50"`, `"abc"`, `""`, `"  10 "`;
- `0.1 + 0.2`;
- gastar exactamente el saldo, y un centavo más;
- `MAX_SAFE_INTEGER` y un centavo más;
- ida y vuelta entre `formatMXN` y `parseAmount`.

ADR-009 tiene ahora una sección _Precisiones de la implementación_.

**Por qué:** el dinero es el corazón de una wallet y un error de redondeo es un
error de dinero. El parseo trabaja sobre los dígitos con `BigInt`, nunca con
flotantes. Los formatos ambiguos (como el europeo `1.000,50`) se rechazan en
lugar de adivinarse, para que un monto mal escrito nunca se interprete como
otro. Que el monto sea mayor que cero es una regla de negocio y queda para #16.

**Estado actual:** 82 tests en verde y 100 % de cobertura en `domain/`. Para
confirmar que los tests realmente protegen el formato, se cambió temporalmente
`formatMXN` por la versión ingenua `cents / 100`. Mostró
`$90,071,992,547,409.90` en vez de `…409.91` (un centavo perdido) y el test
falló. El archivo se restauró.

**Cómo verificar:** `bun run test:coverage`.

---

## 2026-12-15 — ci: Dependabot ignora versiones mayores incompatibles · Fase 2 · rama `chore/dependabot-ignores` · #55

**Qué cambió:**

- `.github/dependabot.yml`: dos reglas `ignore` en el ecosistema `bun`:
  - `typescript` en versiones `>=7.0.0`;
  - `@types/node` en versiones mayores.
- `DECISIONS.md` (ADR-017): nueva sección _Política de actualizaciones_.

**Por qué:** la primera tanda de Dependabot, ya con la Fase 1 integrada, abrió
tres PRs:

| PR  | Qué proponía                   | Resultado                                                                                                                                        |
| --- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| #52 | Tailwind 4.3.3 → 4.3.5 (patch) | CI ✅ → integrado                                                                                                                                |
| #53 | `@types/node` 24 → 26          | CI ✅ pero cerrado: el runtime es Node 24 en local, en CI y en Vercel, y los tipos de Node 26 permitirían usar APIs que en producción no existen |
| #54 | TypeScript 5.9 → 7.0           | CI ❌ en _Lint_: `typescript-eslint does not support TS 7.0` → cerrado                                                                           |

Se verificó en `node_modules` que `eslint-config-next` 16.5.2,
`typescript-eslint` 8.76.0 y su parser declaran el peer
`typescript >=4.8.4 <6.1.0`. Por eso la regla ignora solo TS `>=7`, y no todas
las versiones mayores: una futura TS 6.0 sí cabe en ese rango y la CI decidiría.
Sin estas reglas, Dependabot volvería a abrir los mismos PRs cada semana.

**Estado actual:** el archivo se validó contra el JSON Schema de SchemaStore
(`VALID`). Se aplica cuando se integra a `main`. Este cambio va en su propio PR,
separado de la rama `feat/domain`, porque es configuración de infraestructura y
no del dominio.

**Cómo verificar:** _Insights → Dependency graph → Dependabot_ en GitHub. Los
PRs #53 y #54 tienen un comentario que explica el cierre.

---

## 2026-12-15 — feat(domain): `Result` y tipos de marca · Fase 2 · rama `feat/domain` · #13

**Qué cambió:**

- `src/domain/shared/result.ts`: `Result<T, E> = Ok<T> | Err<E>` con `ok()` y
  `err()` (ADR-010). Propiedades `readonly`.
- `src/domain/shared/brand.types.ts`: `Brand<T, Name>`, el tipo nominal sobre el
  que se construyen ids y dinero (ADR-009).
- `src/domain/shared/ids.ts`: `UserId`, `ContactId`, `TransferId` e
  `IdempotencyKey`, cada uno con su función `parse…` que devuelve un `Result`.
  Los ids aceptan letras, dígitos, `_` y `-` (1–64 caracteres, seguros en URLs,
  logs y claves de caché). La idempotency key debe ser un UUID v4, el formato de
  `crypto.randomUUID()` (ADR-012), y se normaliza a minúsculas.
- **Tests escritos antes de la implementación (TDD):** 20 casos nuevos,
  incluidos **tests de tipos** con `@ts-expect-error`. El compilador debe
  rechazar asignar un `ContactId` a un `UserId` o un `string` cualquiera a un
  `UserId`.
- `jest.config.ts`: **umbral de cobertura del 100 % para `src/domain/`**.
  `bun run check` ahora corre `test:coverage` (igual que la CI), así que el
  umbral también se aplica en local. Los módulos que solo contienen tipos
  terminan en `.types.ts` y quedan fuera de la cobertura, porque no tienen
  código ejecutable.
- La rama arranca corrigiendo la fila "En curso" del README, que quedó
  desactualizada tras integrar la Fase 1.

**Por qué:** son las piezas sobre las que se construye todo el dominio. `Result`
hace que los fallos esperados (monto inválido, saldo insuficiente…) aparezcan en
la firma de las funciones, y que TypeScript obligue a manejarlos. Los tipos de
marca hacen imposible, por construcción, pasar el id de un contacto donde se
espera el de un usuario, o usar un string sin validar.

**Estado actual:** 30 tests en verde y 100 % de cobertura en `domain/`. Dos
comprobaciones de que el sistema funciona:

- **El umbral:** la primera ejecución falló por debajo del 100 %. La causa era
  `brand.ts`, un archivo sin código ejecutable que v8 contaba como 0 %, y de ahí
  salió la convención `.types.ts`.
- **Los tests de tipos:** al debilitar temporalmente la marca, TypeScript
  reportó `Unused '@ts-expect-error' directive`. Los tests de tipos detectan si
  se rompe la protección. El archivo se restauró.

**Cómo verificar:** `bun run test:coverage` · `bun run typecheck`.

---

## 2026-12-15 — docs: ambientes de despliegue · Fase 1 · rama `chore/tooling` · #12

**Qué cambió:** el README tiene una sección _Ambientes y despliegue_: Production
(pública, en cada merge a `main`), Preview (por PR, URL comentada por el bot de
Vercel) y CI. El plan marca los previews como verificados y mueve la
configuración de variables por ambiente a la Fase 4 (#24).

**Por qué:** quien evalúe o colabore necesita saber dónde ver cada versión de la
app y quién tiene acceso. Los previews quedan **protegidos con Vercel
Authentication**, la _Deployment Protection_ que Vercel activa por defecto: la
app pública es producción, y no hace falta exponer versiones intermedias sin
terminar. El README explica cómo abrirlos si se necesita.
`MOCK_SCENARIOS_OVERRIDE=true` en Preview recién tiene efecto cuando exista la
API de transferencias, así que configurarlo hoy en Vercel no aportaría nada;
queda en el issue de esa API.

**Estado actual:** con este commit se completan todos los issues de la Fase 1
(#4–#12). El PR #51 queda listo para pasar de borrador a revisión e integrarse
cuando la CI esté en verde.

**Cómo verificar:** sección _Ambientes y despliegue_ del README · checks y
comentario de Vercel en el PR #51.

---

## 2026-12-15 — ci: protección de `main` y solo merge commits · Fase 1 · rama `chore/tooling` · #11 (2/2)

**Qué cambió:** configuración del repositorio en GitHub. No son archivos, así
que se documenta aquí:

| Configuración                          | Valor                                               | Motivo                                                                                                                     |
| -------------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| PR obligatorio para `main`             | sí (0 aprobaciones requeridas)                      | Nada entra sin PR (ADR-002). Se exigen 0 aprobaciones porque hay una sola persona y GitHub no permite aprobar tu propio PR |
| Check requerido                        | `Lint, types, tests and build` (CI)                 | Solo se integra código verificado (ADR-017)                                                                                |
| Rama al día antes del merge (`strict`) | sí                                                  | La CI valida exactamente lo que va a quedar en `main`                                                                      |
| Aplicar también a administradores      | sí                                                  | Ni el dueño del repo puede saltarse la regla                                                                               |
| Conversaciones resueltas               | sí                                                  | Ningún comentario de revisión queda sin respuesta                                                                          |
| Force-push y borrar `main`             | prohibidos                                          | El historial de `main` es inmutable                                                                                        |
| Métodos de merge                       | solo **merge commit**; squash y rebase desactivados | Conserva los commits pequeños y agrupa cada fase (ADR-002)                                                                 |
| Borrar la rama al integrar             | sí                                                  | Sin ramas viejas acumuladas                                                                                                |
| Título y mensaje del merge commit      | título y descripción del PR                         | El merge en `main` se explica solo                                                                                         |

**Por qué:** hasta ahora las reglas de ADR-002 ("nada directo a `main`", "solo
merge commit") y de ADR-017 ("solo se integra con CI en verde") dependían de la
disciplina. Ahora GitHub las hace cumplir. `required_linear_history` queda
desactivado a propósito: es incompatible con los merge commits.

**Estado actual:** consultando el PR #51 por GraphQL, la regla aparece aplicada
(patrón `main`, check requerido, administradores incluidos, sin force-push) y el
PR figura como **BLOCKED** mientras es borrador y la CI del último commit corre.
No se probó un push directo a `main`, porque si la protección hubiera fallado
ese push habría cambiado `main`. Con esto #11 queda completo.

**Cómo verificar:** _Settings → Branches_ en GitHub ·
`gh api repos/DemisRincon/mini-wallet/branches/main/protection`.

---

## 2026-12-15 — ci: plantilla de PR y Dependabot · Fase 1 · rama `chore/tooling` · #11 (1/2)

**Qué cambió:**

- `.github/pull_request_template.md`: todo PR nuevo arranca con las secciones
  _Qué_, _Por qué_ y _Cómo probar_, y un checklist: gate en verde, tests,
  documentación por commit (PROGRESS, README, PLAN, DECISIONS), textos en
  español y revisión en móvil y escritorio.
- `.github/dependabot.yml`: actualizaciones semanales (lunes, hora de Ciudad de
  México) para dos ecosistemas:
  - **bun**: las versiones _minor_ y _patch_ llegan agrupadas en un solo PR; las
    _major_ llegan una por una.
  - **github-actions**: un PR agrupado que actualiza los SHA fijados en la CI.
  - Los PRs llevan prefijo de Conventional Commits (`chore(deps)`, `ci(deps)`) y
    las labels del tablero.

**Por qué:** la plantilla convierte la regla de documentar cada commit (ADR-002,
ADR-018) en un checklist visible en cada PR, también para los de Dependabot o de
otras personas. Dependabot cierra el ciclo de ADR-017: fijar las Actions a SHA
es seguro, pero sin actualizaciones automáticas se quedarían obsoletas. Agrupar
_minor/patch_ evita una avalancha de PRs, y las _major_ van solas porque pueden
romper cosas y merecen su propia revisión. Cada PR de Dependabot pasa por la
misma CI.

**Estado actual:** los dos archivos se validaron contra los JSON Schemas
oficiales de SchemaStore (`VALID`), igual que el workflow de CI. Se confirmó en
el schema que `bun` es un ecosistema válido y que `groups.update-types` acepta
`major`/`minor`/`patch`. GitHub solo los aplica cuando están en la rama por
defecto: empiezan a funcionar al integrar este PR. Falta la protección de `main`
(siguiente commit).

**Cómo verificar:** después del merge, _Insights → Dependency graph →
Dependabot_ en GitHub.

---

## 2026-12-15 — docs: CI verificada en GitHub · Fase 1 · rama `chore/tooling` · #10

**Qué cambió:** se registra el resultado de la primera ejecución real de la CI y
se marca como hecha en el plan.

**Por qué:** el commit anterior dejó el pipeline probado solo en local. Al abrir
el PR de la Fase 1 como borrador
([#51](https://github.com/DemisRincon/mini-wallet/pull/51)), la CI corrió en
GitHub y se puede confirmar con evidencia.

**Estado actual:**

- **CI**
  ([ejecución 49711366248](https://github.com/DemisRincon/mini-wallet/actions/runs/49711366248)):
  todos los pasos en verde (instalación congelada, lint, type check, formato,
  tests con cobertura, build), en unos 30 segundos, sin avisos ni anotaciones.
- **Vercel en el PR:** el check "Vercel" pasó y el bot comentó la URL del
  preview, así que los previews por PR funcionan (#12).
- **Hallazgo:** el preview responde **302 hacia el login de Vercel**. La
  _Deployment Protection_ de Vercel viene activada por defecto en los previews:
  solo la cuenta del proyecto puede verlos. Producción sigue siendo pública. Si
  los previews deben poder verlos los evaluadores, hay que cambiarlo en el panel
  de Vercel; queda como decisión en #12.
- Pendiente de la Fase 1: plantilla de PR, Dependabot y protección de `main`
  (#11).

**Cómo verificar:** checks del PR #51.

---

## 2026-12-15 — ci: pipeline de integración continua con GitHub Actions · Fase 1 · rama `chore/tooling` · #10

**Qué cambió:** se agrega `.github/workflows/ci.yml`, que corre en cada pull
request y en cada push a `main`:

1. Checkout, Node 24 y bun (versión leída de `packageManager` en
   `package.json`).
2. `bun install --frozen-lockfile`: falla si el lockfile no coincide con
   `package.json`.
3. Lint → type check (`next typegen && tsc`) → formato → tests con cobertura
   (`--ci`) → build de producción.
4. El reporte de cobertura se sube como artefacto (7 días).

Detalles de diseño:

- **Actions fijadas a SHA de commit**, con la versión en un comentario. Una
  etiqueta como `v7` se puede mover para apuntar a otro código; un SHA no.
  Dependabot (#11) los mantiene actualizados.
- **Permisos mínimos** (`contents: read`) y `timeout-minutes: 15`.
- **`concurrency`**: un push nuevo al mismo PR cancela la ejecución anterior.
- **Caché** del store de bun (por hash del lockfile) y de `.next/cache` (acelera
  el build).
- `MOCK_SCENARIOS_OVERRIDE=true`, igual que en Preview, para los tests de
  escenarios futuros (ADR-014).

**Por qué:** ADR-002 dice que `main` siempre está estable y ADR-017 lo
automatiza. El orden de los pasos va del más rápido y barato al más lento, para
fallar pronto. Se usa el mismo script que en local (`bun run …`), así que lo que
pasa en tu máquina pasa en CI y al revés.

**Estado actual:** el paso de tests se probó localmente con los mismos flags
(`jest --coverage --ci`): 10 tests y 100 % de cobertura sobre el poco código que
existe hoy. La ejecución real en GitHub se verifica al abrir el PR de la Fase 1
como borrador; el resultado queda registrado en el siguiente commit. Todavía no
hay protección de `main` que exija este check (#11).

**Cómo verificar:** pestaña _Actions_ del repositorio o los checks del PR de la
Fase 1.

---

## 2026-12-15 — feat: validación de variables de entorno con Zod · Fase 1 · rama `chore/tooling` · #9 (3/3)

**Qué cambió:**

- `src/server/env.ts`: schema de Zod 4 para el entorno del servidor (`NODE_ENV`,
  `MOCK_LATENCY_MS`, `MOCK_SCENARIOS_OVERRIDE`). `parseServerEnv()` convierte
  los strings de `process.env` en tipos (número entero acotado, booleano) y, si
  algo es inválido, lanza un error que lista **todas** las variables mal
  configuradas y el motivo. El resto del código usará el objeto tipado `env`,
  nunca `process.env`.
- `import "server-only"`: si un Client Component importa este módulo, el build
  falla. En Jest se mapea a un módulo vacío (`src/test/empty-module.ts`), porque
  `server-only` lanza fuera del runtime de React Server.
- **Tests escritos antes de la implementación (TDD):** defaults, conversión de
  tipos, latencias inválidas (`-1`, `10001`, `1.5`, `abc`), booleano inválido y
  `NODE_ENV` desconocido.
- `.env.example` documentado. El `.gitignore` excluía todos los `.env*` y ahora
  permite `.env.example`. El README tiene una sección de variables de entorno.
- Dependencias: `zod` y `server-only`.

**Por qué:** ADR-008 define que todo dato externo se valida en la frontera, y
`process.env` también es entrada externa (`string | undefined`). Fallar al
arrancar, con un mensaje claro, es mucho mejor que un `NaN` o un `undefined` que
aparece después en medio de una transferencia. El archivo quedó en
`server/env.ts` y no en `shared/lib/env.ts` como decía el plan: estas variables
son solo del servidor, y `server-only` (ADR-006) garantiza que nunca lleguen al
bundle del cliente. El plan se actualizó.

**Estado actual:** #9 completo (plantilla en español, `next.config` y entorno).
Todavía nada importa `env`; los servicios mock de la Fase 4 serán los primeros
en usarlo. `SESSION_SECRET` se agregará en la Fase 5, cuando exista la sesión,
para no exigir hoy una variable que nada usa. `bun run check` pasa con 10 tests.

**Cómo verificar:** `bun run test` · `cp .env.example .env.local`.

---

## 2026-12-15 — chore: reforzar `next.config` (rutas tipadas y headers de seguridad) · Fase 1 · rama `chore/tooling` · #9 (2/3)

**Qué cambió:**

- `typedRoutes: true`: los `href` de `<Link>` y `router.push()` se verifican en
  compilación contra las rutas reales.
- `poweredByHeader: false`: se elimina `X-Powered-By: Next.js`.
- **Headers de seguridad** en todas las respuestas:

| Header                      | Valor                                                  | Motivo                                                                                 |
| --------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| `X-Frame-Options`           | `DENY`                                                 | La app no se puede mostrar dentro de un iframe (clickjacking sobre acciones de dinero) |
| `X-Content-Type-Options`    | `nosniff`                                              | El navegador no adivina tipos de contenido                                             |
| `Referrer-Policy`           | `strict-origin-when-cross-origin`                      | No se filtran URLs completas a otros sitios                                            |
| `Permissions-Policy`        | `camera=(), microphone=(), geolocation=(), payment=()` | La wallet no usa esas capacidades del dispositivo                                      |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload`         | Solo HTTPS                                                                             |

**Por qué:** es una app financiera, aunque los datos sean mock: estos headers
son la base mínima de cualquier producto en producción y no cuestan nada. Las
rutas tipadas evitan enlaces rotos entre las pantallas del flujo (login → home →
transferencia → comprobante). **CSP queda pendiente a propósito:** según la
documentación de Next 16, una CSP estricta necesita un _nonce_ por request, lo
que obliga a renderizar todo dinámicamente y anula el shell estático de Cache
Components. Se reevalúa en la Fase 10 (issue #47).

**Estado actual:** se verificó con `next start` que las respuestas incluyen los
5 headers y ya no incluyen `X-Powered-By`. Con un archivo temporal, ya
eliminado, se comprobó que `<Link href="/ruta-inexistente">` da un error de
TypeScript y `<Link href="/">` compila. `bun run check` pasa.

**Cómo verificar:** `bun run build && bun start` ·
`curl -I http://localhost:3000`.

---

## 2026-12-15 — chore: reemplazar la plantilla por una página en español · Fase 1 · rama `chore/tooling` · #9 (1/3)

**Qué cambió:**

- Se eliminaron los SVG de la plantilla de create-next-app y la página de
  bienvenida de Next.
- `src/app/page.tsx` es ahora una portada temporal en español: "Mini Wallet" y
  qué se está construyendo.
- `layout.tsx`: `<html lang="es-MX">`, metadata en español con plantilla de
  título (`%s · Mini Wallet`), para que cada pantalla futura solo declare su
  propio título.
- `globals.css`: el `body` usaba Arial y pisaba la fuente Geist que carga el
  layout; ahora usa `var(--font-sans)`.
- Primer test de una página real (`page.test.tsx`): verifica el encabezado y el
  texto en español.

**Por qué:** ADR-001 define la interfaz en español de México. `lang="es-MX"`
hace que los lectores de pantalla pronuncien en español y que el navegador no
ofrezca traducir. La portada temporal evita mostrar en producción la plantilla
de Next mientras se construye la wallet. Los tokens de diseño reales llegan en
la Fase 3; aquí solo se corrigió la fuente.

**Estado actual:** producción mostrará esta portada al integrar el PR de la
Fase 1. Se verificó con `next start` que el HTML sirve `lang="es-MX"`, el título
y el texto. El header `X-Powered-By: Next.js` sigue apareciendo: se quita en el
siguiente commit (`next.config`). `public/` queda vacío.

**Cómo verificar:** `bun run check` · `bun run build && bun start` →
http://localhost:3000.

---

## 2026-12-15 — fix: `typecheck` genera los tipos de Next antes de `tsc` · Fase 1 · rama `chore/tooling` · #7

**Qué cambió:** el script `typecheck` pasa de `tsc --noEmit` a
`next typegen && tsc --noEmit`.

**Por qué:** durante una verificación completa desde un estado limpio (sin
`.next/`), `typecheck` falló con `Cannot find name 'LayoutProps'`. Next 16
genera tipos globales (`LayoutProps`, `PageProps`, rutas tipadas) dentro de
`.next/types` al correr `next dev` o `next build`. Hasta ahora `.next/` ya
existía en local y el problema no se veía, pero en un clon nuevo o en CI el
typecheck habría fallado. `next typegen` genera esos tipos sin compilar, como
recomienda la documentación de Next para CI.

**Estado actual — verificación completa de la Fase 1 hasta aquí:**

- **Gate desde cero:** `bun run check` pasa sin `.next/` ni `coverage/`.
- **Instalación reproducible:** `bun install --frozen-lockfile` instala sin
  cambios.
- **Servidor de desarrollo:** `bun dev` arranca y responde 200, sin warnings, y
  no modifica archivos versionados.
- **Documentación:** los 19 ADR del índice coinciden con sus títulos, y los 21
  enlaces internos a ADRs resuelven según las reglas de anclas de GitHub. Cada
  commit tiene su entrada en esta bitácora.
- **GitHub y Vercel:** el tablero refleja el estado real (#4–#8 en _In review_,
  #9–#12 en _Ready_). Producción y el preview de esta rama están en "Vercel:
  success".
- **Detalle conocido:** el lockfile incluye `vitest` y `rolldown` aunque ya no
  se usan. `@testing-library/jest-dom` los declara como _peer_ opcional y bun
  instala esos peers por defecto. No se cargan nunca y no afectan tests ni
  build. Se dejan así para no desactivar la instalación de peers en todo el
  proyecto.

**Cómo verificar:** `rm -rf .next && bun run typecheck`.

---

## 2026-12-15 — test: Jest con `next/jest` y Testing Library (ADR-019) · Fase 1 · rama `chore/tooling` · #8

**Qué cambió:**

- **Jest 30 con `next/jest`** (SWC), `jest-environment-jsdom`, Testing Library
  (`react`, `dom`, `user-event`) y `jest-dom`.
- **Configuración y setup:** `jest.config.ts` con alias `@/` → `src/`, imports
  explícitos desde `@jest/globals`, mocks limpios entre tests y cobertura con
  `v8`. `src/test/setup.ts` registra los matchers de jest-dom.
- **Test de humo** (`src/test/smoke.test.tsx`): renderiza un componente, hace
  clic con `user-event` y verifica el DOM. Prueba toda la cadena de
  herramientas.
- **Scripts:** `test`, `test:watch` y `test:coverage`; `test` se suma a
  `bun run check`. El README tiene los scripts nuevos.
- **ADR-019:** documenta por qué Jest y no Vitest.

**Por qué:** el plan decía Vitest 5, pero en esta máquina no arranca. Smart App
Control de Windows 11 está activado y bloquea el binario nativo de `rolldown`
(lo usa Vite). Se probó el binario WebAssembly oficial como alternativa, pero
bun no lo instala en esta plataforma, así que el intento se revirtió. Entre las
opciones (Vitest solo en CI, WSL, desactivar Smart App Control o Jest), se
eligió **Jest con `next/jest`**: usa el mismo compilador SWC que `next build`,
que Windows sí permite, y es la integración oficial de Next. Los tests corren en
local para trabajar con TDD, y también en CI.

**Estado actual:** `bun run check` pasa completo: lint, typecheck, formato,
tests y build. Se comprobó que un test con una expectativa incorrecta falla.
Todavía no hay tests de negocio; empiezan con el dominio en la Fase 2.
`@types/node` sube a `^24` para coincidir con el runtime (Node 24.17).

**Cómo verificar:** `bun run test` · `bun run check`.

---

## 2026-12-15 — chore: ESLint estricto, Prettier y scripts · Fase 1 · rama `chore/tooling` · #7

**Qué cambió:**

- **ESLint** con información de tipos (`projectService`):
  - sin `any` ni `!` (non-null assertion);
  - `@ts-expect-error` solo con descripción;
  - `import type` obligatorio y tipos con `type`, no con `interface`;
  - `switch` exhaustivo sobre uniones;
  - promesas siempre manejadas;
  - `===`.
- **Fronteras entre capas** con `no-restricted-imports`: `domain/` no puede
  importar React, Next ni capas externas; `server/` no importa UI; `shared/` no
  conoce features ni server.
- **Prettier** con `prettier-plugin-tailwindcss` (ordena las clases de Tailwind,
  también dentro de `cn()` y `cva()`), y `eslint-config-prettier` para que
  ESLint no choque con el formato. Se formateó todo el repositorio, incluida la
  documentación.
- **Scripts:** `lint` (con `--max-warnings=0`), `lint:fix`, `typecheck`,
  `format`, `format:check` y `check` (gate completo). El README tiene una tabla
  de scripts.
- `typescript-eslint` se instala como dependencia directa, en lugar de usarlo de
  forma transitiva a través de `eslint-config-next`.

**Por qué:** el reto valora "TypeScript con intención" y "evitar `any`". Las
reglas convierten esas intenciones en errores de compilación, no en buenas
prácticas opcionales. `switch-exhaustiveness-check` es la pieza que hace
funcionar ADR-010 y ADR-011: si se agrega un escenario de error y la UI no lo
maneja, el lint falla. Las reglas de fronteras hacen cumplir ADR-003
automáticamente, en lugar de depender de la revisión manual.

**Estado actual:** se comprobó con un archivo de prueba temporal (ya eliminado)
que las reglas detectan los 7 tipos de error: import de React y de `server/` en
`domain/`, `any`, `switch` incompleto, `!`, `==` y promesa sin manejar.
`bun run check` pasa completo. Los scripts de tests se agregan con Vitest (#8).
El diff es grande porque Prettier reformateó los Markdown (énfasis `*` → `_`,
tablas alineadas); el contenido no cambió.

**Cómo verificar:** `bun run check`.

---

## 2026-12-15 — chore: mover `app/` a `src/` y endurecer TypeScript · Fase 1 · rama `chore/tooling` · #6

**Qué cambió:**

- `app/` → `src/app/` (con `git mv`, para conservar el historial) y alias `@/*`
  → `./src/*`.
- `tsconfig.json`: se agregan `noUncheckedIndexedAccess`, `noImplicitOverride`,
  `noImplicitReturns`, `noFallthroughCasesInSwitch` y
  `forceConsistentCasingInFileNames`; `allowJs` pasa a `false`.

**Por qué:**

- `src/` separa el código de la aplicación de la configuración de la raíz y es
  la base de la estructura por capas y funcionalidades (ADR-003, ADR-004).
  Siguiendo la documentación de Next 16: `public/`, los archivos de
  configuración y `.env*` quedan en la raíz, y `proxy.ts` irá dentro de `src/`.
- `noUncheckedIndexedAccess` hace que `array[i]` y `record[key]` sean
  `T | undefined`: obliga a manejar el caso "no existe", clave al buscar un
  contacto o una transferencia por id. `noImplicitReturns` y
  `noFallthroughCasesInSwitch` evitan ramas olvidadas en los `switch` de estados
  y errores (ADR-010, ADR-011). `allowJs: false`: todo el código del proyecto es
  TypeScript.
- Se descartó `exactOptionalPropertyTypes`: aporta poco frente a la fricción que
  causa con los tipos de props de React y de librerías de terceros.

**Estado actual:** la app sigue siendo la plantilla de Next, ahora en
`src/app/`. `next build`, `tsc --noEmit` y `eslint` pasan. Detalle encontrado:
con bun, `npx tsc` no encuentra el binario; se usa `bunx tsc` (los scripts de #7
lo resuelven con `bun run typecheck`). Los tipos generados en `.next/` quedaron
obsoletos tras el movimiento y se regeneran con un build limpio.

**Cómo verificar:** `bun run build && bunx tsc --noEmit && bun run lint`.

---

## 2026-12-15 — docs: tablero en GitHub Projects · Fase 1 · rama `chore/tooling`

**Qué cambió:** se creó el tablero público
[Mini Wallet — Plan de trabajo](https://github.com/users/DemisRincon/projects/3),
vinculado al repositorio, con los 49 issues. Columnas: **Backlog → Ready → In
progress → In review → Done**. Vistas: _Tablero_ (kanban), _Por fase_ (tabla con
milestone) y _Requisitos del reto_ (filtro `priority: must`). El README y el
plan enlazan el tablero.

**Por qué:** completa ADR-018. El tablero muestra el estado real del trabajo de
un vistazo, y la vista _Requisitos del reto_ permite comprobar que cada
requisito obligatorio del enunciado tiene su issue y, al final, su PR. Al
redefinir las columnas se conservaron los identificadores de "In progress" y
"Done", para que las automatizaciones de GitHub sigan funcionando: un issue
cerrado o un PR integrado pasa solo a _Done_.

**Estado actual:** 2 issues en _Done_ (Fase 0), 1 en _In review_ (#4, deploy,
espera el PR de esta fase), 1 en _In progress_ (#5, este tablero), 7 en _Ready_
(resto de la Fase 1) y 38 en _Backlog_. El código de la app no cambia.

**Cómo verificar:** abrir https://github.com/users/DemisRincon/projects/3 ·
`gh project item-list 3 --owner DemisRincon`.

---

## 2026-12-15 — docs: gestión del trabajo con GitHub Projects (ADR-018) · Fase 1 · rama `chore/tooling`

**Qué cambió:** se agrega ADR-018. En GitHub se crearon 16 labels (`type:`,
`area:`, `priority:`), 12 milestones (uno por fase, con fecha) y 49 issues: un
paso del tamaño de un commit por issue, de la Fase 0 a la 11. Los issues de la
Fase 0 están cerrados, con referencia a sus commits y al PR #1, y el milestone
de la Fase 0 está cerrado. El plan agrega la regla `Refs #n` en commits y
`Closes #n` en PRs.

**Por qué:** el plan en Markdown explica qué y por qué, pero no muestra qué está
en curso ni conecta cada tarea con su PR. Un tablero vinculado al código es cómo
se trabaja en un equipo real y deja la trazabilidad visible: requisito → issue →
commits → PR → deploy.

**Estado actual:** issues, labels y milestones ya están en GitHub. Falta crear
el **Project (tablero)**, que necesita el permiso `project` en el token de `gh`;
se crea en cuanto esté disponible. El código de la app no cambia.

**Cómo verificar:** https://github.com/DemisRincon/mini-wallet/issues y
https://github.com/DemisRincon/mini-wallet/milestones

---

## 2026-12-15 — docs: deploy de producción en Vercel · Fase 1 · rama `chore/tooling`

**Qué cambió:** el repositorio quedó conectado a Vercel mediante la integración
con GitHub. El README enlaza la demo en producción
(https://mini-wallet-zeta.vercel.app) y el plan marca como hecho el CD a
producción, separado en tres casillas: producción, previews por PR y variables
por ambiente.

**Por qué:** según ADR-017, el despliegue va al inicio y no al final: así cada
fase se puede revisar funcionando en una URL real, y los problemas de despliegue
aparecen pronto y en cambios pequeños.

**Estado actual:** el commit de merge del PR #1 (`9f5f84c`) tiene el estado de
GitHub "Vercel: success" y la URL responde 200. Todavía muestra la plantilla de
Next.js porque no hay código de la wallet. Falta comprobar los previews por PR,
que se verán en el PR de esta fase. Aún no hay CI que bloquee merges.

**Cómo verificar:** abrir https://mini-wallet-zeta.vercel.app ·
`gh api repos/DemisRincon/mini-wallet/commits/main/status` → contexto `Vercel`
en `success`.

---

## 2026-12-15 — docs: CI/CD con GitHub Actions y Vercel (ADR-017) · Fase 0 · rama `docs/architecture-decisions`

**Qué cambió:** se agrega ADR-017. CI con GitHub Actions en cada PR (lint,
typecheck, tests, build y, más adelante, E2E) y CD con Vercel: un preview por PR
y producción en cada merge a `main`. En el plan, el despliegue pasa de la Fase
10 a la Fase 1, junto con Dependabot y la plantilla de PR.

**Por qué:** la regla "`main` siempre estable" (ADR-002) solo es confiable si
está automatizada. Desplegar desde el inicio permite revisar cada fase
funcionando en una URL y evita descubrir problemas de despliegue el último día.

**Estado actual:** con este ADR se completa la sección de decisiones de
arquitectura (ADR-001 a 017), que entra a `main` con un PR. Todavía no existen
ni el workflow ni el proyecto en Vercel: se implementan en la Fase 1, que es lo
siguiente.

**Cómo verificar:** leer ADR-017 en `DECISIONS.md` y la Fase 1 en
`docs/PLAN.md`.

---

## 2026-12-15 — docs: UI y rendering (ADR-015, ADR-016) · Fase 0 · rama `docs/architecture-decisions`

**Qué cambió:** se documentan la división Server/Client Components (con la
estrategia de rendering por pantalla) y el design system basado en tokens
semánticos y variantes tipadas.

**Por qué:** el reto valora la composición React, la experiencia con
SSR/CSR/Server Actions y el diseño responsivo, y el puesto es de un equipo
mobile. Estas decisiones explican dónde corre cada parte, por qué no se duplica
el estado del servidor en el cliente, y cómo la UI se mantiene consistente y
accesible.

**Estado actual:** los 14 patrones aprobados están documentados (ADR-003 a 016).
Falta el ADR de CI/CD, pedido en este momento, antes de cerrar la sección con un
PR.

**Cómo verificar:** leer ADR-015 y ADR-016 en `DECISIONS.md`.

---

## 2026-12-15 — docs: resiliencia y manejo de errores (ADR-011 a ADR-014) · Fase 0 · rama `docs/architecture-decisions`

**Qué cambió:** se documentan la máquina de estados del envío, la idempotency
key, el formato de errores Problem Details (RFC 9457) y el patrón Strategy para
los escenarios aleatorios.

**Por qué:** es la parte que el reto más enfatiza ("no solo el happy path"). En
un entorno financiero de alto volumen, reintentar sin idempotencia puede cobrar
dos veces, y un timeout es un estado desconocido que hay que verificar, no un
error que se reintenta a ciegas. Los escenarios son aleatorios en la demo y
deterministas en los tests.

**Estado actual:** decisiones de resiliencia cerradas. Faltan los ADR de UI
(Server/Client Components y design system) y el de CI/CD.

**Cómo verificar:** leer ADR-011 a ADR-014 en `DECISIONS.md`.

---

## 2026-12-15 — docs: tipado (ADR-008, ADR-009, ADR-010) · Fase 0 · rama `docs/architecture-decisions`

**Qué cambió:** se documentan la validación en las fronteras con Zod, los Value
Objects y tipos de marca (dinero en centavos) y los errores esperados como
valores (`Result`).

**Por qué:** cubren lo que el reto llama "TypeScript con intención": modelos de
dominio, cero `any` y contratos definidos. En una wallet, además, el dinero en
centavos evita errores de redondeo (`0.1 + 0.2`), y `Result` hace que TypeScript
obligue a manejar cada escenario de error.

**Estado actual:** decisiones de tipado cerradas. Faltan los ADR de resiliencia
(máquina de estados, idempotencia, errores de API, escenarios) y de UI.

**Cómo verificar:** leer ADR-008 a ADR-010 en `DECISIONS.md`.

---

## 2026-12-15 — docs: acceso a datos (ADR-005, ADR-006, ADR-007) · Fase 0 · rama `docs/architecture-decisions`

**Qué cambió:** se documentan Repository con interfaces, Data Access Layer con
`server-only`, y el BFF con Route Handlers (incluido cuándo un Server Component
llama al servicio directamente en lugar de a la API).

**Por qué:** responden a tres puntos del reto: "uso de API Routes con datos
mockeados", "permisos" y "extensible". También siguen la guía de Next 16:
`proxy.ts` solo hace chequeos optimistas y la autorización se hace junto a los
datos.

**Estado actual:** decisiones de acceso a datos cerradas; todavía no hay código.
Faltan los ADR de tipado, manejo de errores y UI.

**Cómo verificar:** leer ADR-005 a ADR-007 en `DECISIONS.md`.

---

## 2026-12-15 — docs: arquitectura en capas y organización por funcionalidad (ADR-003, ADR-004) · Fase 0 · rama `docs/architecture-decisions`

**Qué cambió:** se documentan los dos patrones estructurales: capas con puertos
y adaptadores (con diagrama) y carpetas por funcionalidad.

**Por qué:** son las decisiones que más condicionan el resto. Fijan dónde viven
las reglas de negocio (en `domain/`, compartidas por cliente y servidor), cómo
se cambia el mock por un backend real (solo adaptadores) y cómo escala el código
con varios equipos.

**Estado actual:** la arquitectura está definida en papel; todavía no existe la
estructura `src/`, que se crea en la Fase 1. Faltan los ADR de acceso a datos,
tipado, manejo de errores y UI (005–016) en esta misma rama.

**Cómo verificar:** leer ADR-003 y ADR-004 en `DECISIONS.md`.

---

## 2026-12-15 — docs: flujo de Git con ramas cortas y PR (ADR-002) · Fase 0 · rama `docs/architecture-decisions`

**Qué cambió:** se agrega ADR-002 a `DECISIONS.md`. El plan y el README
describen el flujo: una rama corta por fase, commits pequeños, integración a
`main` por Pull Request con merge commit. A la Fase 1 se suman la plantilla de
PR y la protección de `main`. Este es el **primer commit hecho en una rama**.

**Por qué:** el reto pide calidad de producción. Trabajar con ramas y PRs
muestra cómo se integra el código en un equipo real, permite que CI bloquee
cambios rotos y deja cada fase agrupada y reversible. Se descartaron GitFlow
(pensado para releases programados, no para despliegue continuo) y squash merge
(borraría los pasos pequeños documentados).

**Estado actual:** los commits anteriores entraron directo a `main` porque eran
el bootstrap del repo, antes de que existiera este flujo (queda como excepción
documentada en el ADR). Esta rama seguirá recibiendo los ADR de los patrones de
arquitectura aprobados (003–016) y se integrará con un PR cuando estén
completos. Todavía no hay CI, así que la protección de `main` se activa en la
Fase 1.

**Cómo verificar:** `git branch --show-current` → `docs/architecture-decisions`;
leer ADR-002 en `DECISIONS.md`.

---

## 2026-12-15 — chore: normalizar saltos de línea con `.gitattributes` · Fase 1

**Qué cambió:** se agrega `.gitattributes`. Todos los archivos de texto usan LF,
los scripts de Windows (`.bat`, `.cmd`, `.ps1`) usan CRLF, los binarios
(imágenes, fuentes) no se tocan y `bun.lock` se marca como generado para que
GitHub lo colapse en los PRs.

**Por qué:** el proyecto se desarrolla en Windows (`core.autocrlf=true`), y cada
commit avisaba que convertiría LF a CRLF. Sin una regla en el repo, el resultado
depende de la configuración de cada persona: un clon en macOS/Linux o la CI
pueden ver diferencias falsas, y Prettier/ESLint (Fase 1) pueden reportar
errores de fin de línea. Definirlo en el repositorio lo vuelve determinista para
cualquier colaborador. Se mantiene visible el diff de `bun.lock` porque los
cambios de dependencias deben revisarse.

**Estado actual:** sin cambios funcionales. `git add --renormalize .` no
encontró archivos por corregir: el índice ya estaba en LF, así que la regla solo
previene problemas futuros. El resto de la Fase 1 (estructura `src/`, TypeScript
estricto, ESLint, Prettier, Vitest, CI) sigue pendiente.

**Cómo verificar:** `git ls-files --eol` → todos los archivos de texto con
`i/lf`.

---

## 2026-12-15 — docs: decisión de idioma (ADR-001) · Fase 0

**Qué cambió:** se crea `DECISIONS.md` con su primera entrada (ADR-001): la
interfaz y la documentación van en español de México; el código, en inglés. El
plan ahora indica que se trabaja en pasos pequeños.

**Por qué:** el reto es para Spin by OXXO, una fintech mexicana. Sus usuarios y
el equipo evaluador hablan español, y en una app de dinero los montos, errores y
confirmaciones tienen que entenderse sin ambigüedad. Por eso también se adoptan
formatos locales: MXN, fechas `es-MX`, teléfonos de 10 dígitos. El código queda
en inglés por convención del ecosistema.

**Estado actual:** sigue sin código de la wallet. La decisión se toma ahora,
antes de escribir UI, para que todos los textos nazcan en español y
centralizados, en vez de traducirlos después.

**Cómo verificar:** leer `DECISIONS.md` → ADR-001.

---

## 2026-12-15 — docs: plan de trabajo y bitácora · Fase 0

**Qué cambió:** se agregan `docs/PLAN.md` (plan por fases con checkpoints),
`docs/PROGRESS.md` (esta bitácora) y un README inicial con la sección "Estado
actual". La rama principal se renombró de `master` a `main` y el repositorio se
publicó en GitHub.

**Por qué:** el challenge evalúa el criterio de ingeniería además del resultado.
Antes de escribir código se analizó el proyecto base (Next.js 16.5 con
`cacheComponents` y `partialPrefetching` activados, Tailwind v4, bun) y se
definió la arquitectura, para que cada paso siguiente sea pequeño, verificable y
justificado. La bitácora deja registrado el razonamiento detrás de cada estado
intermedio.

**Estado actual:** el proyecto sigue siendo la plantilla de `create-next-app`,
sin funcionalidad de wallet. Es intencional: todavía no hay código porque
primero se fijaron arquitectura, reglas de negocio, estrategia de rendering y de
testing. Sin tooling de testing, lint estricto ni CI todavía (Fase 1).

**Cómo verificar:** `bun install && bun dev` → se ve la página por defecto de
Next.js en `http://localhost:3000`.
