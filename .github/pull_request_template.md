## Qué

<!-- Resumen del cambio. Si es una fase completa, una fila por issue. -->

## Por qué

<!-- Motivo y decisiones tomadas. Enlaza el ADR si aplica (DECISIONS.md). -->

## Cómo probar

```bash
bun install --frozen-lockfile
bun run check
```

<!-- Pasos manuales adicionales: pantallas, cuentas demo, escenarios forzados. -->

## Checklist

- [ ] `bun run check` en verde (lint → typecheck → formato → tests → build)
- [ ] Tests nuevos o actualizados para la lógica que cambia
- [ ] `docs/PROGRESS.md`, README ("Estado actual") y `docs/PLAN.md` actualizados
      en cada commit
- [ ] `DECISIONS.md` actualizado si cambió una decisión de diseño
- [ ] Textos de la interfaz en español (es-MX)
- [ ] Revisado en móvil (375 px) y escritorio, si hay cambios de UI

<!-- Una línea por issue que cierra este PR: Closes #n -->
