# Uso de IA

Este documento explica cómo usé la IA en el reto, qué acepté, qué corregí y qué decisiones fueron mías. Los ejemplos salen de la bitácora ([`docs/PROGRESS.md`](docs/PROGRESS.md)), que registra cada commit con su "por qué" y cómo se verificó. No están reconstruidos de memoria.

## Herramientas y en qué partes

| Herramienta                               | Para qué                                                                                                                                                                           |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Claude Code** (CLI, modelo Claude Opus) | Escribió casi todo el código, las pruebas y la documentación, siguiendo mis instrucciones y el plan por fases. También ejecutó Git, la CI, los PRs y el tablero de GitHub Projects |
| **Skills de Claude Code**                 | `/security-review` y `/code-review` como revisiones finales de las fases 8.5 y 10; una guía de animación para las microinteracciones (ADR-032) y otra de Sonner para los toasts    |
| **Claude in Chrome**                      | Verificar en un navegador real: la CSP sin violaciones, la cookie de sesión, el flujo completo y la consola limpia                                                                 |

**Lo digo claro:** el código lo escribió la IA. Mi trabajo fue decidir qué construir y cómo organizarlo, poner las reglas del proceso, revisar y corregir el rumbo. En la entrevista puedo explicar y cambiar cualquier parte. El mapa de [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) dice dónde vive cada cosa.

## Decisiones que fueron mías

- **Proceso:**
  - un plan detallado por fases, que se va marcando y probando;
  - commits pequeños y con sentido, no todo de golpe;
  - cada fase en su rama, con PR y merge commit (ADR-002);
  - CI/CD (ADR-017) y un tablero de GitHub Projects actualizado mientras se trabaja (ADR-018);
  - repositorio público, y todo en GitHub: plan, bitácora y decisiones.
- **Documentación en cada commit:** pedí que cada commit actualice la documentación y explique por qué el proyecto está como está. De ahí salen la bitácora y la fila "En curso" del README.
- **Español:** la interfaz en español de México, justificado porque el reto es de Spin (ADR-001).
- **Arquitectura:** pedí elegir patrones de arquitectura y justificarlos; aprobé los propuestos (ADR-003 a ADR-014). Después pedí una estructura correcta para Next.js, con componentes bien mapeados y separados y tipos en sus propios archivos. De ahí salió ADR-021: un componente por archivo, `*.types.ts` y `app/` solo con rutas.
- **Justificar los supuestos:** cuando la IA asumió cosas que el enunciado no dice, como que la wallet es solo para México, los límites o los formatos, pedí justificarlas por escrito (ADR-020).
- **Seguridad de banco:** pedí que la app siga los lineamientos de seguridad de una app bancaria. Eso agregó la Fase 8.5 (ADR-022): CSP con nonce, auditoría, rate limit, revisión de seguridad y otros controles.
- **Sin base de datos:** el enunciado dice que el proyecto se corre en local, así que pedí que funcione sin DB (ADR-024).
- **Configuración que hice yo:** el despliegue en Vercel y su `SESSION_SECRET`. La IA nunca manejó el valor del secreto.

## Qué acepté

Acepté el código que pasaba las verificaciones, no el que "se veía bien":

- el gate (`bun run check`: lint, tipos, formato, pruebas con cobertura y build);
- los E2E en tres navegadores, con axe y un `guard` que falla ante cualquier error de JavaScript o violación de la CSP;
- y, en los cambios visibles, la revisión en el navegador.

Las propuestas de diseño que acepté quedaron como ADR, con las alternativas descartadas.

## Qué corregí o rechacé

### Correcciones mías

- **Una leyenda "Reto técnico · Spin by OXXO" en la portada:** pedí quitarla. El producto se llama Mini Wallet, sin marca de terceros.
- **Componentes y tipos mezclados:** pedí separarlos y mapearlos. El resultado fue una reestructuración completa (ADR-021) y `docs/ARCHITECTURE.md`.
- **Supuestos sin justificar:** pedí documentar cada uno (ADR-020, supuestos S1 a S20).
- **La DB:** la IA buscaba cómo hacer coherente la demo en Vercel. Le señalé que el enunciado dice que el proyecto se corre en local y propuse escribir los datos en un archivo. El análisis mostró que en local la memoria ya los comparte, y que un archivo tampoco resolvería Vercel. Quedó en memoria, con la limitación de Vercel documentada (ADR-024).
- **Verificar antes de seguir:** varias veces pedí verificar todo antes de avanzar de fase.

### Errores de la IA que detectaron las verificaciones

La IA se equivocó, y las pruebas y revisiones lo detectaron antes de mergear. Estos son los casos más ilustrativos:

| Qué propuso la IA                                                                  | Qué lo detectó                                     | Corrección                                                                                     |
| ---------------------------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Vitest, como decía el plan                                                         | No arrancó: Smart App Control bloquea su binario   | Jest con `next/jest` (ADR-019)                                                                 |
| Una prueba de concurrencia de la idempotencia                                      | Una mutación que quitaba la idempotencia la pasaba | La prueba no era concurrente; ahora usa latencia real y dos mutaciones la hacen fallar         |
| Ids de contacto como `ct_usr_demo_usr_luis`                                        | Una prueba                                         | Exponían el id interno de otra cuenta; ahora son opacos                                        |
| SRI para la CSP, para conservar el shell estático                                  | El navegador: el login no hidrataba                | CSP con nonce y render por petición (ADR-029)                                                  |
| Zod en el navegador con la CSP estricta                                            | El `guard` de los E2E                              | Zod llamaba a `Function()`; se desactivó su JIT (`ZodJitless`)                                 |
| Cookie `Secure` también en `localhost`                                             | WebKit en CI: fallaban todas las pruebas de Safari | Excepción para loopback, leyendo el host del header `Host`                                     |
| `notFound()` dentro del streaming                                                  | El `guard` de los E2E: React #419                  | La sección muestra su propio mensaje                                                           |
| Foco al título solo si estaba en `<body>`                                          | El E2E del foco                                    | El foco seguía en un botón oculto en `<Activity>`; ahora también cuenta como perdido (ADR-031) |
| Correr axe sin esperar las animaciones                                             | La CI: contraste a mitad del fundido               | axe espera a que terminen                                                                      |
| Un borrador del README decía `SameSite=Strict` y que una cuenta no tenía contactos | Revisión contra el código antes del commit         | Era `Lax`, y la cuenta tiene dos contactos                                                     |

**Dos veces la IA hizo commit con el gate fallando:** un error de lint en la Fase 9 y una prueba en el arreglo del PR #79. En los dos casos se corrigió en el commit siguiente, antes de mergear. Con más tiempo pondría un hook `pre-commit` (DECISIONS → Qué haría diferente).

## Cómo verifiqué que el resultado es correcto

- **Pruebas con intención:** el dominio tiene 100 % de cobertura obligatoria. En los puntos críticos, como la idempotencia y el formato de dinero, se rompió el código a propósito para comprobar que las pruebas fallan.
- **E2E en Chrome, Android y Safari,** con axe en modo claro y oscuro.
- **Revisión en el navegador** de producción y del build local: CSP, cookies y consola.
- **Revisiones finales** de seguridad y de código, con sus hallazgos corregidos y documentados.
