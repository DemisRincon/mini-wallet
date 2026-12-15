# Bitácora de progreso

Cada commit agrega una entrada aquí (la más reciente arriba). Explica qué cambió, por qué, y en qué estado queda el proyecto después de ese commit. El plan completo está en [`PLAN.md`](./PLAN.md).

Plantilla:

```md
## <fecha> — <tipo(scope)>: <resumen>  ·  Fase N
**Qué cambió:** …
**Por qué:** …
**Estado actual:** qué funciona / qué aún no y por qué.
**Cómo verificar:** comandos o pasos manuales.
```

---

## 2026-12-15 — docs: decisión de idioma (ADR-001) · Fase 0

**Qué cambió:** se crea `DECISIONS.md` con su primera entrada (ADR-001): la interfaz y la documentación van en español de México; el código, en inglés. El plan ahora indica que se trabaja en pasos pequeños.

**Por qué:** el reto es para Spin by OXXO, una fintech mexicana. Sus usuarios y el equipo evaluador hablan español, y en una app de dinero los montos, errores y confirmaciones tienen que entenderse sin ambigüedad. Por eso también se adoptan formatos locales: MXN, fechas `es-MX`, teléfonos de 10 dígitos. El código queda en inglés por convención del ecosistema.

**Estado actual:** sigue sin código de la wallet. La decisión se toma ahora, antes de escribir UI, para que todos los textos nazcan en español y centralizados, en vez de traducirlos después.

**Cómo verificar:** leer `DECISIONS.md` → ADR-001.

---

## 2026-12-15 — docs: plan de trabajo y bitácora · Fase 0

**Qué cambió:** se agregan `docs/PLAN.md` (plan por fases con checkpoints), `docs/PROGRESS.md` (esta bitácora) y un README inicial con la sección "Estado actual". La rama principal se renombró de `master` a `main` y el repositorio se publicó en GitHub.

**Por qué:** el challenge evalúa el criterio de ingeniería además del resultado. Antes de escribir código se analizó el proyecto base (Next.js 16.5 con `cacheComponents` y `partialPrefetching` activados, Tailwind v4, bun) y se definió la arquitectura, para que cada paso siguiente sea pequeño, verificable y justificado. La bitácora deja registrado el razonamiento detrás de cada estado intermedio.

**Estado actual:** el proyecto sigue siendo la plantilla de `create-next-app`, sin funcionalidad de wallet. Es intencional: todavía no hay código porque primero se fijaron arquitectura, reglas de negocio, estrategia de rendering y de testing. Sin tooling de testing, lint estricto ni CI todavía (Fase 1).

**Cómo verificar:** `bun install && bun dev` → se ve la página por defecto de Next.js en `http://localhost:3000`.
