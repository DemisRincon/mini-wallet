# Mini Wallet

Web app que simula el flujo básico de una wallet financiera:

    Login → Inicio → Nueva transferencia → Confirmación → Comprobante

Next.js 16 (App Router) y TypeScript, con datos mock servidos desde la API de la
propia app. Ejercicio técnico para Spin by OXXO.

- Demo: https://mini-wallet-zeta.vercel.app (leer "Errores conocidos" antes)
- Decisiones de diseño: `DECISIONS.md` (39 ADRs)
- Uso de IA: `AI_USAGE.md`

## Contenido

1.  Inicio rápido
2.  Cuentas de prueba
3.  Cómo probar los cinco escenarios
4.  Qué hace
5.  Estado actual
6.  Idioma y supuestos
7.  Arquitectura
8.  Librerías
9.  Pruebas
10. Seguridad
11. Ambientes y despliegue
12. Variables de entorno
13. Scripts
14. Errores conocidos
15. Limitaciones
16. Tiempo invertido
17. Más documentación

## 1. Inicio rápido

Necesitas **Node.js 24.15+** y **bun 1.3.14**. La guía paso a paso para
instalarlos en Windows, macOS y Linux está en `docs/INSTALL.md`. Por qué bun:
ADR-038.

No hace falta base de datos, Docker ni servicios externos.

    bun install
    bun dev

Abre http://localhost:3000. Con `bun dev` no hace falta ninguna variable de
entorno.

Para el build de producción hace falta `SESSION_SECRET`, porque en producción la
app no arranca con la clave pública de desarrollo (ADR-022):

    bun run build
    SESSION_SECRET=$(node -e "console.log(crypto.randomBytes(32).toString('base64url'))") bun start

En Windows (PowerShell), el comando de `SESSION_SECRET` está en
`docs/INSTALL.md`.

**Los datos viven en memoria** (ADR-024):

- En local, las páginas y la API comparten el mismo proceso: saldo, movimientos,
  contactos y transferencias siempre coinciden.
- Al reiniciar el servidor, los datos vuelven a la semilla inicial.

## 2. Cuentas de prueba

Todas usan la contraseña **`Demo1234!`** (ADR-034). Se entra con el correo o con
el celular. La pantalla de login también las lista.

- `ana.lopez@wallet.test` (o `5512345678`): saldo de $12,480.50, movimientos y
  contactos.
- `mariana.ortiz@wallet.test`: sin movimientos; dos contactos guardados.
- `carlos.mendez@wallet.test`: saldo bajo ($85.50), para probar la regla de
  saldo suficiente.
- `elena.ruiz@wallet.test`: el inicio no carga: estados de error con reintento.
- `jorge.salas@wallet.test`: el inicio de sesión falla del lado del servidor.

## 3. Cómo probar los cinco escenarios

La confirmación de un envío termina de una de cinco formas:

- éxito;
- error de red, con reintento;
- fondos insuficientes;
- tiempo agotado, con verificación de si el envío sí se hizo;
- error desconocido, con código de soporte.

**Sin hacer nada,** el servidor sortea el resultado: 60 % éxito y 10 % cada
error (ADR-014). Un error nunca mueve el saldo.

**Para elegir uno,** la pantalla de revisión tiene el selector "Resultado de la
prueba". Funciona con cualquier cuenta y también en la demo (ADR-035):

1. Inicia sesión y pulsa "Enviar dinero".
2. Escribe un monto, elige un contacto y pulsa "Continuar".
3. En "Resultado de la prueba", elige el escenario.
4. Pulsa "Enviar".

El escenario elegido decide el primer envío. Si fue un error, el reintento sale
bien, para que también se vea cómo se recupera la app.

Por API, el header `x-mock-scenario` hace lo mismo. Valores: `success`,
`network_error`, `insufficient_funds`, `timeout`, `unknown`.

En un producto real ese selector no existiría: aquí es una herramienta para
revisar el reto. `bun run test:e2e -- confirmation` recorre los cinco escenarios
en el navegador.

## 4. Qué hace

- **Login** con correo o celular mexicano y contraseña. La contraseña se guarda
  con hash scrypt; la sesión es una cookie `HttpOnly` firmada con HMAC.
- **Inicio:** saldo y movimientos agrupados por día. Cada sección tiene sus
  propios estados de carga, vacío y error con reintento.
- **Nueva transferencia en tres pasos:**
  1. monto y destinatario (contacto guardado o nuevo);
  2. resumen;
  3. confirmación.
- **Comprobante** con folio y opción de compartir. Sobrevive a recargar la
  página.
- **Reglas en el dominio y en el servidor:** monto mayor que cero, saldo
  suficiente, destinatario obligatorio y tope por envío. La interfaz solo las
  adelanta.
- **Un envío se cobra una sola vez:** una llave de idempotencia evita el doble
  cobro aunque se reintente o se pulse dos veces.

## 5. Estado actual

- **Hecho:** fases 1 a 12 del plan (`docs/PLAN.md`). El flujo completo, del
  login al comprobante, con los cinco escenarios, en modo claro y oscuro, en
  escritorio y móvil.
- **En curso:** Fase 13, documentación legible como texto plano.
  - Hecho: guía de instalación y ADR de bun (#89), README y formato de todos los
    `.md` (#90).
  - Ahora: `DECISIONS.md` sin tablas anchas (#91).
  - Después: `ARCHITECTURE.md`, `PLAN.md` y `PROGRESS.md` (#92 y #93).

## 6. Idioma y supuestos

**Por qué en español.** El reto es para Spin by OXXO, una fintech mexicana. La
interfaz está en español de México porque así la usaría su usuario real: montos
en MXN, fechas y teléfonos locales. La documentación también, porque la lee su
equipo. El código está en inglés, por convención (ADR-001).

**Supuestos de alcance.** El enunciado no define país, moneda, teléfonos,
límites ni tipo de transferencia. Cada supuesto tiene su justificación en
ADR-020:

- Wallet para México, en MXN.
- Montos con formato es-MX: `1,000.50`.
- Login con correo o celular mexicano de 10 dígitos (`+52` opcional).
- Transferencias internas a contactos: sin SPEI ni CLABE.
- Sin comisiones.
- Tope de $50,000.00 por envío. Es un valor de demostración, no regulatorio.

## 7. Arquitectura

Hexagonal ligera, con carpetas por funcionalidad (ADR-003, ADR-004). El mapa de
archivos está en `docs/ARCHITECTURE.md`.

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

Las ideas principales:

- **`domain/` no importa nada del proyecto.** Las reglas de negocio se prueban
  sin React ni Next.
- **El servidor decide.** Las reglas se validan otra vez en la API, y el saldo
  nunca se guarda en el cliente.
- **Cada pantalla elige cómo se renderiza** (ADR-015). Los datos se leen en
  Server Components. La confirmación es un Client Component que llama a la API,
  porque necesita reintentos, tiempo límite e idempotencia (ADR-027).

**Dónde vive cada estado** (ADR-025):

- Saldo, movimientos y contactos: en el servidor. Se leen en Server Components y
  se vuelven a pedir al regresar a la página.
- Sesión: cookie `HttpOnly` firmada; solo el servidor la lee.
- Borrador de la transferencia (3 pantallas): Zustand en `sessionStorage`.
  Sobrevive a una recarga y se borra al cerrar sesión.
- Envío en curso: `useReducer` con una máquina de estados tipada.
- Campos de un formulario: estado local de React.

**Por qué Zustand y no Context ni Redux.** El único estado compartido entre
pantallas es el borrador. Zustand lo resuelve en pocas líneas, sin provider y
con persistencia incluida. Redux sería demasiado para un solo objeto, y Context
pediría un provider y persistir a mano.

## 8. Librerías

- **Next.js 16** (App Router): Server Components, Route Handlers, Server Actions
  y proxy en una sola app (ADR-023).
- **React 19:** `<Activity>` conserva las páginas visitadas (ADR-028).
- **TypeScript estricto:** tipos de marca para el dinero y uniones discriminadas
  que obligan a manejar cada escenario.
- **Zod 4:** valida en las fronteras: formularios, cuerpos de la API, respuestas
  en el cliente y variables de entorno (ADR-008).
- **Zustand 5:** el borrador de la transferencia (ADR-025).
- **Tailwind CSS 4:** tokens del design system y modo claro y oscuro (ADR-016).
- **class-variance-authority, clsx y tailwind-merge:** variantes de componentes
  y clases sin conflictos.
- **Sonner:** toasts accesibles.
- **lucide-react:** íconos.
- **server-only:** rompe el build si código del servidor llega al cliente
  (ADR-006).
- **Jest 30, Testing Library y jest-axe:** pruebas unitarias y de componentes.
  Vitest no arranca con Smart App Control (ADR-019).
- **Playwright y axe-core:** pruebas de punta a punta, con accesibilidad
  (ADR-030).

No hay librería de formularios, de fetching ni de animación. Los formularios son
dos y pequeños, los datos se leen en el servidor y las animaciones son CSS
(ADR-032).

## 9. Pruebas

- **834 pruebas unitarias y de componentes** (Jest). Cobertura: 100 % en el
  dominio, 93 % de líneas en todo el proyecto.
- **38 pruebas de punta a punta** (Playwright), en tres navegadores en la CI:
  Chrome de escritorio, Android (Pixel 7) y Safari de iPhone 14. Cubren:
  - login y logout;
  - el inicio y sus estados;
  - la transferencia completa y los cinco escenarios;
  - el foco y las animaciones;
  - las páginas de error;
  - accesibilidad con axe, en modo claro y oscuro.
- Cada prueba de punta a punta falla si la CSP se viola o si hay un error de
  JavaScript sin atrapar.
- La CI corre lint, tipos, formato, pruebas, build, auditoría de dependencias y
  pruebas de punta a punta en cada PR.

## 10. Seguridad

Tratada como app bancaria (ADR-022):

- **Cookie de sesión** firmada con HMAC, `HttpOnly`, `SameSite=Lax` y `Secure`,
  con expiración y revocación al cerrar sesión.
- **Contraseñas** con hash scrypt (ADR-034).
- **CSP estricta con nonce** y headers de seguridad (ADR-029).
- **Límites de intentos** en el login y en la API.
- **Idempotencia** en los envíos.
- **Datos ajenos:** un folio de otra cuenta recibe la misma respuesta que uno
  inexistente. Los movimientos solo muestran el nombre de la otra persona, y los
  contactos enmascaran su correo o celular.
- **Log de auditoría** estructurado, sin datos personales.
- **`bun audit`** en la CI, y una auditoría de seguridad de todo el código con
  sus correcciones (ADR-037).

## 11. Ambientes y despliegue

Integración y despliegue continuos (ADR-017):

- **Production:** se despliega en cada merge a `main`.
  https://mini-wallet-zeta.vercel.app, pública.
- **Preview:** en cada push a una rama con PR. El bot de Vercel comenta la URL
  en el PR. Solo la abre quien tiene cuenta en el proyecto de Vercel: Vercel
  protege los previews por defecto, y se deja así porque producción ya es
  pública.
- **CI:** en cada PR y en cada push a `main`, en la pestaña Actions de GitHub.
  Es pública.

`main` está protegida: solo se integra por Pull Request, con la CI en verde y
con merge commit.

## 12. Variables de entorno

En local todas son opcionales. Se validan con Zod al arrancar
(`src/server/env.ts`): con un valor inválido, la app no inicia y dice qué
variable está mal.

    cp .env.example .env.local

- `MOCK_LATENCY_MS` (por defecto `600`): latencia artificial de los servicios
  mock, en milisegundos (0 a 10000).
- `SESSION_SECRET` (sin valor por defecto): clave de 32 caracteres o más que
  firma la cookie de sesión. Obligatoria en producción. Con `bun dev` y en las
  pruebas se usa una clave fija y pública.

## 13. Scripts

    bun dev                  servidor de desarrollo
    bun run build            build de producción
    bun start                servidor de producción (pide SESSION_SECRET)
    bun run lint             ESLint, sin warnings permitidos
    bun run lint:fix         corrige lo que ESLint puede arreglar solo
    bun run typecheck        genera los tipos de Next y revisa los tipos
    bun run format           formatea con Prettier
    bun run format:check     revisa el formato
    bun run test             pruebas unitarias y de componentes
    bun run test:watch       lo mismo, en modo observador
    bun run test:coverage    pruebas con reporte de cobertura
    bun run test:e2e         build y pruebas de punta a punta
    bun run audit:deps       auditoría de dependencias
    bun run check            todo lo anterior antes de un PR, salvo E2E

Antes de la primera corrida de `test:e2e`: `bunx playwright install chromium`.
Safari (WebKit) solo corre en la CI (ADR-030).

## 14. Errores conocidos

Estos problemas no se corrigen en esta entrega. Donde se pueden ver, la app los
avisa en pantalla con "Error conocido" (ADR-036). Para evaluar sin ellos, corre
el proyecto en local.

**1. Después de enviar, el saldo o el comprobante no coinciden.**

- Qué pasa: el saldo del inicio no baja, o el comprobante sale como "no
  encontrado".
- Dónde: solo en Vercel. Las páginas y la API corren en instancias distintas,
  cada una con su propia memoria.
- Aviso en la app: en el login, en todas las páginas y en "No encontramos este
  comprobante".
- Por qué no se corrige: pide una base de datos compartida, y el reto se evalúa
  en local, sin base de datos (ADR-024).

**2. Cerrar sesión no revoca la sesión en otras instancias.**

- Qué pasa: el navegador borra la cookie, pero una copia del token sigue
  sirviendo hasta que vence (15 minutos sin uso, 2 horas en total).
- Dónde: solo en Vercel.
- Aviso en la app: el aviso general.
- Por qué no se corrige: la lista de sesiones revocadas vive en la memoria de
  cada instancia. Compartirla pide la misma base de datos.

**3. Los límites de intentos se cuentan por instancia.**

- Dónde: solo en Vercel.
- Aviso en la app: el aviso general.
- Por qué no se corrige: también viven en memoria.

**4. Fuera de Vercel, el límite de intentos por IP es uno para todos.**

- Qué pasa: muchos intentos fallidos de una persona frenan el login de las demás
  durante un minuto.
- Dónde: con `bun dev` o `bun start`.
- Aviso en la app: no aplica; en local evalúa una sola persona.
- Por qué no se corrige: sin un proxy de confianza, el cliente escribe
  `x-forwarded-for`. Confiar en él permitiría saltarse el límite (G11).

## 15. Limitaciones

- **La demo es un adelanto, no la forma de evaluar el proyecto.** Ver "Errores
  conocidos".
- **Los datos se reinician** al reiniciar el servidor.
- **Las cuentas demo comparten una contraseña pública.** No hay OTP, registro ni
  recuperación de contraseña: son cuentas de prueba (ADR-034).
- **Solo español de México y MXN**, sin i18n (ADR-020).
- **WebKit no corre en local en Windows** con Smart App Control; corre en la CI
  (ADR-030).
- **`/design-system` en producción** muestra la página 404 con estado 200: Next
  ya no puede cambiar el estado una vez que empezó el streaming. La página no se
  indexa.

Lo que haría con más tiempo está en `DECISIONS.md`, sección "Qué haría diferente
con más tiempo".

## 16. Tiempo invertido

Medido por la actividad en Git, desde el primer commit (15 de diciembre, 13:06)
hasta el cierre de la Fase 10 (16 de diciembre, 16:29): 6 sesiones de trabajo,
unas 9.7 horas de actividad, 113 commits y 20 Pull Requests.

No incluye la lectura del enunciado ni la planeación previas al primer commit,
ni las fases 11 a 13.

## 17. Más documentación

- `docs/INSTALL.md`: instalación paso a paso.
- `DECISIONS.md`: decisiones en formato ADR, casos límite y qué haría diferente.
- `AI_USAGE.md`: cómo se usó la IA, qué se aceptó, qué se corrigió y qué
  decisiones fueron mías.
- `docs/ARCHITECTURE.md`: mapa de archivos y capas.
- `docs/PLAN.md`: plan por fases, con lo hecho y lo pendiente.
- `docs/PROGRESS.md`: bitácora, de lo más nuevo a lo más viejo.
