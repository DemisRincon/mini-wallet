# Por qué cada herramienta, comparada con sus alternativas

Este documento junta en un solo lugar cada elección del proyecto y contra qué se
comparó. El detalle de cada una está en su ADR (`DECISIONS.md`); aquí está lo
que hace falta para explicarla en voz alta. Algunas comparaciones no estaban en
ningún ADR: Auth.js, Cypress, React Hook Form, Yup, CSS Modules, react-hot-toast
y Motion. Su justificación está aquí.

Cada tema sigue el mismo orden:

1. Qué se usó.
2. Contra qué se comparó y por qué no.
3. Por qué ganó.
4. Qué cuesta: toda elección tiene un precio.

## Contenido

Arquitectura

1.  Arquitectura: hexagonal ligera
2.  Organización por funcionalidad
3.  Repositorios con interfaces
4.  Data Access Layer y `server-only`
5.  API dentro de Next (Backend for Frontend)
6.  Errores como valores (`Result`)
7.  Errores de la API con Problem Details

Framework y render

8.  Next.js con App Router
9.  Server Components para leer, Client Components para interactuar
10. Manejo de estado
11. Formularios sin librería

Dinero y transferencias

12. Dinero en centavos con tipos de marca
13. Llave de idempotencia
14. Máquina de estados del envío
15. Escenarios simulados con Strategy

Datos y validación

16. Datos en memoria, sin base de datos
17. Validación con Zod

Seguridad

18. Sesión propia firmada con HMAC
19. Contraseñas con scrypt
20. CSP con nonce

Interfaz

21. Tailwind y design system propio
22. Toasts con Sonner, íconos con lucide
23. Animaciones solo con CSS

Calidad y herramientas

24. TypeScript estricto
25. Jest para pruebas unitarias
26. Playwright para pruebas de punta a punta
27. bun como gestor de paquetes
28. CI con GitHub Actions
29. Git: ramas cortas y Pull Request por fase

Producto

30. Interfaz en español de México

---

## 1. Arquitectura: hexagonal ligera

**Qué se usó:** capas con puertos y adaptadores, en versión ligera (ADR-003):

    app/       rutas: solo componen
    features/  casos de uso: UI, Server Actions, contratos
    server/    DAL, sesión, servicios y repositorios
    domain/    TypeScript puro: dinero, reglas, mensajes

Las dependencias solo bajan. `domain/` no importa nada de las otras capas.

**Contra qué se comparó:**

- **Todo en componentes y Route Handlers** (el "MVC implícito" de Next): es lo
  más rápido al empezar. Pero mezcla las reglas de negocio con HTTP y con la
  interfaz, duplica validaciones, y para probar una regla hay que montar el
  framework.
- **Clean Architecture completa** (clases por caso de uso, contenedor de
  inyección de dependencias, DTOs por capa): da las mismas garantías con mucha
  más ceremonia. Para el tamaño del reto, contradice el pragmatismo que pide el
  enunciado.
- **MVC clásico** (modelos, vistas, controladores): pensado para servidores que
  devuelven HTML. En Next, la vista y el controlador ya están repartidos entre
  Server y Client Components; forzar MVC encima no aporta.

**Por qué ganó:**

- Las reglas de dinero (saldo suficiente, tope, monto mayor que cero) viven en
  `domain/` y se prueban sin React ni Next, con 100 % de cobertura.
- La misma regla la usan el formulario, para avisar rápido, y la API, para
  decidir. No hay dos versiones que se desalineen.
- Cambiar la base de datos mock por una real es escribir un adaptador nuevo, sin
  tocar servicios ni pantallas.

**Qué cuesta:** más archivos y más saltos para seguir una petición de punta a
punta. Por eso existe `docs/ARCHITECTURE.md`, que dice dónde vive cada cosa.

## 2. Organización por funcionalidad

**Qué se usó:** carpetas por funcionalidad (`features/auth`, `features/wallet`,
`features/transfers`, `features/contacts`), un componente por archivo y los
tipos en `*.types.ts` (ADR-004, ADR-021).

**Contra qué se comparó:**

- **Por tipo técnico** (`components/`, `hooks/`, `utils/`, `types/`): la
  estructura de muchos tutoriales. Al crecer, una funcionalidad queda repartida
  en cinco carpetas y nadie es dueño de ella.
- **Todo dentro de `app/`**, junto a cada ruta: cómodo para páginas aisladas,
  pero la transferencia abarca tres rutas y piezas como `LogoutButton` se usan
  en varias.
- **Monorepo con un paquete por funcionalidad:** lo que se haría a mayor escala.
  Aquí sería sobre-ingeniería.

**Por qué ganó:** todo lo de una funcionalidad está junto, y `app/` solo
compone. Borrar o mover una funcionalidad es mover una carpeta.

**Qué cuesta:** hay que decidir dónde va lo compartido. La regla: si lo usan
varias funcionalidades y no es del design system, va a `shared/`.

## 3. Repositorios con interfaces

**Qué se usó:** cada fuente de datos se lee a través de una interfaz
(`WalletRepository`, `TransferRepository`...), y hoy la implementa la DB mock
(ADR-005).

**Contra qué se comparó:**

- **Acceso directo al mock** desde servicios o rutas: menos archivos, pero
  cambiar la fuente de datos obliga a tocar todo.
- **ORM** (Prisma, Drizzle) **o repositorio genérico** (`Repository<T>` con
  CRUD): abstraen lo que no se necesita y esconden reglas importantes, como que
  el débito y el crédito pasen juntos.

**Por qué ganó:** los servicios no saben de dónde salen los datos. Las pruebas
usan repositorios en memoria, sin mocks frágiles.

**Qué cuesta:** una interfaz más por fuente de datos.

## 4. Data Access Layer y `server-only`

**Qué se usó:** toda lectura de datos pasa por un DAL que primero verifica la
sesión. Los módulos del servidor importan `server-only`, que rompe el build si
llegan al navegador (ADR-006).

**Contra qué se comparó:**

- **Autorizar solo en `proxy.ts`:** la documentación de Next lo desaconseja. Una
  ruta llamada directamente se saltaría la revisión.
- **Revisar la sesión a mano en cada componente:** se duplica y es fácil
  olvidarla.

**Por qué ganó:** la autorización está en un solo lugar, justo antes de los
datos. El proxy solo redirige de forma optimista; el DAL decide.

**Qué cuesta:** la sesión se verifica más de una vez por petición. Es barato:
una firma HMAC.

## 5. API dentro de Next (Backend for Frontend)

**Qué se usó:** Route Handlers en `/api` para el envío, los movimientos y los
contactos. Server Actions solo para login y logout (ADR-007).

**Contra qué se comparó:**

- **Todo con Server Actions:** desde el cliente no se puede medir ni cortar la
  espera, y la confirmación necesita tiempo límite y reintentos. Además, el reto
  pide API routes.
- **Server Components que llaman a la propia API:** duplica serialización y
  latencia sin beneficio. Los Server Components leen los servicios directo.
- **Un backend aparte** (Express, NestJS): otro proceso y otro puerto que
  levantar. Para un mock, el BFF dentro de Next basta.

**Por qué ganó:** una sola app que se levanta con `bun dev`, con una API real
sobre HTTP que el cliente consume como lo haría con un backend de verdad.

**Qué cuesta:** si mañana hubiera una app móvil, esta API está pensada para la
web; habría que versionarla.

## 6. Errores como valores (`Result`)

**Qué se usó:** las operaciones que pueden fallar de forma esperada (saldo
insuficiente, contacto inexistente) devuelven `Result<T, E>` en lugar de lanzar
excepciones (ADR-010).

**Contra qué se comparó:**

- **Excepciones para todo:** los errores no aparecen en los tipos, y es fácil
  olvidar un `catch`.
- **Librerías funcionales** (`neverthrow`, `Effect`): potentes, pero traen una
  curva de aprendizaje y un estilo que todo el equipo tendría que adoptar. Un
  tipo propio de pocas líneas cubre la necesidad.

**Por qué ganó:** TypeScript obliga a manejar cada error. Las excepciones quedan
para lo inesperado.

**Qué cuesta:** algo más de código en cada llamada (`if (!result.ok)`).

## 7. Errores de la API con Problem Details

**Qué se usó:** los errores de la API siguen el RFC 9457
(`application/ problem+json`), con un código, un mensaje y si se puede
reintentar (ADR-013).

**Contra qué se comparó:**

- **Un formato propio** (`{ error: "..." }`): no distingue tipos ni dice si se
  puede reintentar.
- **Siempre 200 con `success: false`:** rompe la semántica de HTTP, el caché y
  el monitoreo.

**Por qué ganó:** es un estándar. El cliente decide qué mostrar y si ofrece
reintentar según el código, no según el texto.

**Qué cuesta:** nada relevante; es una función que arma la respuesta.

## 8. Next.js con App Router

**Qué se usó:** Next.js 16 con App Router, React 19 y `proxy.ts` (ADR-023).

**Contra qué se comparó:**

- **Pages Router:** más conocido y con un modelo mental simple. Pero no tiene
  Server Components, streaming por sección ni Server Actions, y separa peor el
  servidor del cliente.
- **SPA con Vite y React Router:** todo se lee desde el navegador, con más
  JavaScript, cascadas de peticiones y un backend aparte.
- **Remix (React Router 7):** modelo parecido de cargar datos en el servidor,
  pero el reto pide Next.js.

**Por qué ganó:** lo pide el reto, y el App Router permite leer el saldo en el
servidor, sin mandarlo a un store del cliente, y mostrar cada sección con su
propio estado de carga.

**Qué cuesta:** Next 16 cambia rápido. Hubo que leer la documentación de la
versión instalada en lugar de confiar en lo que se sabía de versiones
anteriores.

## 9. Server Components para leer, Client Components para interactuar

**Qué se usó:** las pantallas leen sus datos en Server Components, con
`Suspense` por sección. Solo lo interactivo es Client Component; la confirmación
llama a la API desde el cliente (ADR-015, ADR-027).

**Contra qué se comparó:**

- **Todo en el cliente** (`'use client'` y `fetch` en `useEffect`): más
  JavaScript, cascadas de peticiones y estados de carga escritos a mano.
- **TanStack Query para el estado del servidor:** excelente en una SPA, pero
  aquí los Server Components ya leen en el servidor. Sería una segunda caché que
  mantener sincronizada.
- **Todo en el servidor**, incluida la confirmación con un Server Action: no
  deja medir ni cortar la espera desde el cliente.

**Por qué ganó:** el saldo nunca vive en el navegador, y la confirmación tiene
el control fino que necesita: aviso de "está tardando", tiempo límite, reintento
con la misma llave.

**Qué cuesta:** hay que saber, en cada componente, de qué lado corre.

## 10. Manejo de estado

**Qué se usó:** cada tipo de estado en su lugar (ADR-025):

- datos del servidor (saldo, movimientos, contactos): Server Components;
- borrador de la transferencia entre pantallas: **Zustand**, persistido en
  `sessionStorage`;
- envío en curso: `useReducer` con una máquina de estados;
- sesión: cookie `HttpOnly` firmada;
- campos de un formulario: `useState`.

**Contra qué se comparó:**

- **Context con `useReducer`:** sin dependencias, pero cada cambio vuelve a
  renderizar a todos los consumidores, y la persistencia y la rehidratación hay
  que escribirlas a mano.
- **Redux Toolkit:** demasiado para un solo objeto de cuatro campos.
- **Parámetros en la URL** (`?amount=...&to=...`): el monto quedaría en el
  historial, en los logs del servidor y en el header `Referer`. Un dato
  financiero no va en la URL.
- **React Query o SWR:** ver el punto 9.

**Por qué ganó Zustand para el borrador:**

- suscripciones por selector: escribir el monto no vuelve a renderizar la lista
  de contactos;
- persistencia incluida: el borrador sobrevive a una recarga;
- el store se prueba sin React;
- pesa alrededor de 1 KB.

**Qué cuesta:** una dependencia, y esperar la rehidratación antes de mostrar el
borrador.

## 11. Formularios sin librería

**Qué se usó:** formularios con estado de React y los esquemas de Zod. Cuándo se
muestra cada error está decidido en ADR-026.

**Contra qué se comparó:**

- **React Hook Form:** muy bueno para formularios grandes o muchos formularios.
  Aquí son dos (login y transferencia) y pequeños.
- **Formik:** más pesado y con menos mantenimiento que React Hook Form.

**Por qué ganó:** sin dependencia, y las reglas siguen siendo las del dominio.

**Qué cuesta:** si la app creciera con muchos formularios, convendría React Hook
Form.

## 12. Dinero en centavos con tipos de marca

**Qué se usó:** los montos son enteros en centavos con un tipo de marca
(`Cents`), y se formatean con `Intl.NumberFormat` en es-MX (ADR-009).

**Contra qué se comparó:**

- **`number` en pesos con decimales:** la fuente clásica de errores de redondeo
  (`0.1 + 0.2`).
- **Librerías de decimales** (`dinero.js`, `big.js`): correctas, pero para sumar
  y restar en una sola moneda, los enteros bastan.
- **`bigint`:** no se convierte a JSON de forma nativa y complica la API sin
  necesidad para estos montos.

**Por qué ganó:** sin redondeos, y el compilador no deja mezclar centavos con un
número cualquiera.

**Qué cuesta:** convertir al leer lo que escribe la persona y al mostrar.

## 13. Llave de idempotencia

**Qué se usó:** cada transferencia lleva una llave. Si llega dos veces, el
servidor devuelve el mismo resultado sin cobrar de nuevo (ADR-012).

**Contra qué se comparó:**

- **Reintentar sin llave:** riesgo directo de cobrar dos veces.
- **Deshabilitar el botón como única protección:** no cubre recargas, pestañas
  duplicadas ni reintentos de red.
- **Deduplicar por contenido** (mismo monto y destinatario en N segundos):
  bloquearía envíos legítimos repetidos, y es una heurística, no una garantía.

**Por qué ganó:** es como lo hacen las APIs de pagos. Un tiempo agotado no
significa que el envío falló, y la llave permite preguntar o reintentar sin
riesgo.

**Qué cuesta:** guardar las llaves con su resultado.

## 14. Máquina de estados del envío

**Qué se usó:** una unión discriminada de TypeScript con `useReducer`:
`idle → submitting → slow → success | failed` (ADR-011, ADR-027).

**Contra qué se comparó:**

- **Booleanos sueltos** (`isLoading`, `isError`...): permiten estados
  imposibles, como cargando y con error a la vez.
- **XState:** muy expresivo, pero para seis estados es una dependencia y una
  sintaxis que no se justifican.

**Por qué ganó:** cada estado de la pantalla es un caso del tipo, y el reducer
puro se prueba sin React.

**Qué cuesta:** nada relevante.

## 15. Escenarios simulados con Strategy

**Qué se usó:** el resultado del envío lo decide una estrategia inyectable: al
azar con pesos (60 % éxito) o forzada por el selector de la revisión (ADR-014,
ADR-035).

**Contra qué se comparó:**

- **`Math.random()` dentro de la ruta:** pruebas inestables y escenarios
  imposibles de mostrar a pedido.
- **MSW en el navegador:** escondería el comportamiento real de la API.
- **Una cuenta por escenario:** obliga a cambiar de sesión para cada error.

**Por qué ganó:** el azar que pide el reto, pruebas 100 % reproducibles y
cualquier escenario a pedido, con cualquier cuenta.

**Qué cuesta:** el selector no existiría en un producto real; se presenta como
herramienta de revisión.

## 16. Datos en memoria, sin base de datos

**Qué se usó:** una base mock en memoria con datos semilla, detrás de los
repositorios (ADR-024).

**Contra qué se comparó:**

- **PostgreSQL, SQLite o Redis:** obligan a quien evalúa a instalar o configurar
  un servicio, en contra del enunciado, que pide datos mock.
- **Un archivo JSON:** no aporta nada, porque la memoria ya se comparte en un
  solo proceso, y suma escrituras concurrentes al archivo.

**Por qué ganó:** `bun install && bun dev` basta. Todo es coherente porque
páginas y API corren en el mismo proceso.

**Qué cuesta:** los datos se reinician al reiniciar el servidor. Cambiar a una
base real es escribir un adaptador nuevo (punto 3).

## 17. Validación con Zod

**Qué se usó:** Zod valida en cada frontera: formularios, cuerpos de la API,
respuestas que recibe el cliente y variables de entorno (ADR-008).

**Contra qué se comparó:**

- **`if` a mano:** largo, inconsistente y sin tipos inferidos.
- **Valibot:** más liviano, pero Zod es el estándar, con mejor ecosistema y
  documentación. La diferencia de tamaño no importa aquí.
- **Yup:** más antiguo, con peor inferencia de tipos.
- **Confiar en los tipos del cliente:** el servidor nunca confía en lo que manda
  el cliente.

**Por qué ganó:** un esquema da la validación y el tipo a la vez.

**Qué cuesta:** unos 30 KB en el navegador. Además, con la CSP estricta hubo que
apagar su compilación JIT (`ZodJitless`).

## 18. Sesión propia firmada con HMAC

**Qué se usó:** un token propio (`userId.sid.issuedAt.expiresAt.firma`), firmado
con HMAC-SHA256 con Web Crypto, en una cookie `HttpOnly`, `SameSite=Lax` y
`Secure`. Vence a los 15 minutos sin uso y a las 2 horas en total, y se revoca
al cerrar sesión (ADR-022).

**Contra qué se comparó:**

- **Auth.js (NextAuth):** pensado para proveedores externos (Google, GitHub) y
  OAuth. Para correo y contraseña su propio equipo lo desaconseja, y es una
  dependencia grande para una sola forma de entrar.
- **JWT con una librería** (`jose`): un JWT es casi lo mismo, pero el header
  `alg` abre la puerta a errores conocidos (como `alg: none`). Aquí el algoritmo
  es fijo.
- **Sesión en `localStorage`:** cualquier script inyectado la podría leer. La
  cookie `HttpOnly` no se puede leer desde JavaScript.

**Por qué ganó:** sin dependencias, con cada propiedad de seguridad elegida a
propósito, y probada con pruebas propias.

**Qué cuesta:** el código de sesión es nuestro y hay que mantenerlo. Para un
producto real se evaluaría un proveedor de identidad.

## 19. Contraseñas con scrypt

**Qué se usó:** scrypt de `node:crypto`, con sal por usuario y comparación en
tiempo constante (ADR-034).

**Contra qué se comparó:**

- **bcrypt o argon2:** igual de válidos, pero son paquetes con binarios nativos,
  y Smart App Control de Windows bloquea los que no están firmados.
- **SHA-256 con sal:** demasiado rápido; facilita adivinar por fuerza bruta.

**Por qué ganó:** viene en Node, sin dependencias, y está diseñado para ser
lento a propósito.

**Qué cuesta:** nada relevante.

## 20. CSP con nonce

**Qué se usó:** una Content Security Policy estricta con un nonce nuevo por
petición, generado en `proxy.ts` (ADR-029).

**Contra qué se comparó:**

- **SRI con hashes** (experimental en Next): se probó y no funcionó. Solo cubre
  los `.js` externos, y Next manda datos en scripts en línea, así que el login
  no hidrataba.
- **`'unsafe-inline'` en scripts:** funciona, pero deja pasar cualquier script
  inyectado, que es justo lo que la CSP debe impedir.
- **Sin CSP:** inaceptable en una app bancaria.

**Por qué ganó:** es la recomendación de Next para apps sensibles, y una prueba
de punta a punta falla ante cualquier violación.

**Qué cuesta:** cada página se renderiza por petición; ya no hay HTML estático
previo.

## 21. Tailwind y design system propio

**Qué se usó:** Tailwind CSS 4 con tokens en `@theme` (colores, tipografía,
espacios, modo claro y oscuro) y componentes propios con variantes de
`class-variance-authority` (ADR-016).

**Contra qué se comparó:**

- **MUI o Chakra:** rápidas para empezar, pero pesadas, con estética genérica y
  difíciles de llevar a una marca propia.
- **shadcn/ui completo:** buena base, pero copiar decenas de componentes que no
  se usan agrega ruido. Se tomó su enfoque (`cva` y tokens) sin el catálogo.
- **CSS Modules o styled-components:** los primeros no traen un sistema de
  tokens; los segundos generan estilos en tiempo de ejecución, que choca con
  Server Components y con la CSP.
- **Storybook:** el estándar para design systems de equipo, pero su
  configuración no cabía en 3 días. `/design-system` cumple esa función.

**Por qué ganó:** los tokens obligan a ser consistentes, y no hay CSS en tiempo
de ejecución.

**Qué cuesta:** las clases largas en el JSX; `cva` las ordena por variante.

## 22. Toasts con Sonner, íconos con lucide

**Qué se usó:** Sonner para los avisos temporales y lucide-react para los
íconos.

**Contra qué se comparó:**

- **react-hot-toast o react-toastify:** parecidos, pero Sonner es más liviano,
  accesible por defecto y es el que usa shadcn/ui.
- **Heroicons o Font Awesome:** lucide tiene más íconos con el mismo trazo, y
  solo se incluyen los que se importan.

**Por qué ganó:** pequeños, accesibles y sin configuración.

**Qué cuesta:** Sonner inyecta estilos en línea, y por eso la CSP permite
`'unsafe-inline'` solo en estilos.

## 23. Animaciones solo con CSS

**Qué se usó:** dos microinteracciones con `@keyframes`: la entrada de cada paso
de la transferencia y la marca de éxito del comprobante. Respetan
`prefers-reduced-motion` (ADR-032).

**Contra qué se comparó:**

- **Motion (Framer Motion):** ideal para gestos y animaciones de layout, pero
  son dos animaciones simples y no valen una dependencia.
- **Animar todo:** en una app de dinero, el saldo y los montos no se mueven: se
  leen.

**Por qué ganó:** cero JavaScript, y corre fuera del hilo principal.

**Qué cuesta:** si hiciera falta arrastrar o animar el layout, habría que sumar
Motion.

## 24. TypeScript estricto

**Qué se usó:** TypeScript en modo estricto, con tipos de marca y uniones
discriminadas.

**Contra qué se comparó:**

- **JavaScript:** menos ceremonia, pero un banco no puede descubrir con un
  cliente real que un monto era `undefined`.
- **TypeScript sin `strict`:** deja pasar `null` y `any` implícitos, que es
  donde están los errores.

**Por qué ganó:** el compilador obliga a manejar cada escenario y cada error.

**Qué cuesta:** más tiempo escribiendo tipos.

## 25. Jest para pruebas unitarias

**Qué se usó:** Jest 30 con `next/jest`, Testing Library y jest-axe (ADR-019).

**Contra qué se comparó:**

- **Vitest:** era el plan original y es más rápido. No arrancó: Smart App
  Control de Windows bloquea su binario nativo sin firma.
- **`bun test`:** integrado y rápido, pero su compatibilidad con jsdom y Testing
  Library es menos madura, y Next no lo documenta.
- **Apagar Smart App Control:** en Windows 11 no se puede volver a encender sin
  reinstalar, y deja el equipo menos protegido.

**Por qué ganó:** Next lo documenta oficialmente y corre en la máquina de
desarrollo.

**Qué cuesta:** algo más lento que Vitest.

## 26. Playwright para pruebas de punta a punta

**Qué se usó:** Playwright en Chrome de escritorio, Android (Pixel 7) y Safari
de iPhone 14, con axe para accesibilidad (ADR-030).

**Contra qué se comparó:**

- **Cypress:** buena experiencia al depurar, pero no prueba WebKit de forma
  estable, y Safari de iPhone es justo el navegador que más difiere. Además,
  Playwright corre varios navegadores con una sola API.
- **Solo pruebas unitarias:** no detectan problemas reales, como la cookie que
  Safari descartaba en `localhost`, que se encontró gracias a WebKit.

**Por qué ganó:** tres navegadores, emulación móvil y accesibilidad con la misma
herramienta.

**Qué cuesta:** WebKit solo corre en la CI, porque Smart App Control lo bloquea
en Windows.

## 27. bun como gestor de paquetes

**Qué se usó:** bun 1.3.14 para instalar, correr scripts y auditar dependencias.
Next, Jest y Playwright siguen corriendo sobre Node (ADR-038).

**Contra qué se comparó:**

- **npm:** viene con Node, pero es más lento, y `package-lock.json` es un JSON
  enorme, difícil de revisar en un PR.
- **pnpm:** rápido y estricto; habría sido una buena opción. Pero también hay
  que instalarlo aparte, y no trae una auditoría por entorno tan simple como
  `bun audit --prod`.
- **yarn:** sin ventaja clara para este proyecto.

**Por qué ganó:** instala mucho más rápido, que importa en la CI, su lockfile se
lee en un PR, y trae `bun audit`.

**Qué cuesta:** quien evalúa tiene que instalar bun; `docs/INSTALL.md` lo
explica paso a paso.

## 28. CI con GitHub Actions

**Qué se usó:** un workflow que en cada PR corre lint, tipos, formato, pruebas
con cobertura, build, auditoría de dependencias y E2E (ADR-017).

**Contra qué se comparó:**

- **Sin CI, revisar solo en local:** depende de que cada quien se acuerde.
- **GitLab CI o CircleCI:** equivalentes, pero el repositorio ya está en GitHub.

**Por qué ganó:** `main` está protegida: nada entra sin la CI en verde.

**Qué cuesta:** cada PR espera unos minutos de CI.

## 29. Git: ramas cortas y Pull Request por fase

**Qué se usó:** una rama por sección, commits pequeños, PR con la CI en verde y
merge commit a `main` (ADR-002).

**Contra qué se comparó:**

- **Commits directos a `main`:** lo más rápido para una persona, pero no deja
  PRs que muestren cómo se integra el trabajo, ni deja que la CI bloquee un
  error.
- **GitFlow** (`develop`, `release/*`): pensado para versiones programadas; aquí
  sería ceremonia.
- **Squash merge:** deja `main` lineal, pero aplasta los pasos pequeños, que es
  justo lo que se quiere mostrar.
- **Rebase merge:** conserva los commits, pero pierde la agrupación por fase.

**Por qué ganó:** cada fase se puede revisar y revertir completa, y el historial
cuenta cómo se construyó.

**Qué cuesta:** más PRs y más esperas de CI.

## 30. Interfaz en español de México

**Qué se usó:** interfaz y documentación en español de México, código en inglés
(ADR-001, ADR-020).

**Contra qué se comparó:**

- **Todo en inglés:** más común en portafolios, pero desconectado del usuario
  real de Spin.
- **i18n completo** (`next-intl`) desde el inicio: sobra para un idioma en 3
  días. Los textos están centralizados por si hiciera falta.
- **Código en español:** rompe la convención del ecosistema y mezcla idiomas con
  las APIs de las librerías.

**Por qué ganó:** el reto es para una fintech mexicana: montos en MXN, fechas y
teléfonos de México.

**Qué cuesta:** pasar a varios idiomas pediría i18n.
