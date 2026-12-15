# Mini Wallet

Web app que simula el flujo básico de una wallet financiera: **Login → Home → Nueva transferencia → Confirmación / Comprobante**. Construida con Next.js (App Router) + TypeScript, con datos mockeados servidos desde API Routes.

> 🚧 En construcción. El desarrollo avanza por fases documentadas; ver **Estado actual**.

## Estado actual

| | |
|---|---|
| **Fase** | 1 — Fundaciones y tooling (en curso): `.gitattributes` ✅ |
| **Qué se puede probar hoy** | Nada específico de la wallet todavía: el proyecto es la plantilla base de Next.js. |
| **Por qué está así** | Se priorizó definir arquitectura, reglas de negocio y estrategia de testing antes de escribir código. |
| **Decisiones** | [ADR-001](DECISIONS.md#adr-001--idioma-interfaz-y-documentación-en-español-código-en-inglés): interfaz en español (es-MX), código en inglés<br>[ADR-002](DECISIONS.md#adr-002--flujo-de-git-ramas-cortas-por-fase-con-pull-request-a-main): ramas cortas por fase + Pull Request a `main` |
| **En curso** | Rama `docs/architecture-decisions`: documentar los patrones de arquitectura aprobados (ADR-003 a ADR-016) |

### ¿Por qué en español?
Este proyecto es un ejercicio técnico para **Spin by OXXO**, una fintech mexicana. La interfaz está en español de México (montos en MXN, fechas y teléfonos locales) porque así la usaría su usuario real, y la documentación está en español porque va dirigida a su equipo. El código se escribe en inglés por convención de la industria. Detalle en [`DECISIONS.md`](DECISIONS.md).

- Plan completo por fases: [`docs/PLAN.md`](docs/PLAN.md)
- Bitácora commit a commit (qué, por qué y estado): [`docs/PROGRESS.md`](docs/PROGRESS.md)
- Flujo de trabajo: cada fase se desarrolla en una rama corta y entra a `main` por Pull Request ([ADR-002](DECISIONS.md#adr-002--flujo-de-git-ramas-cortas-por-fase-con-pull-request-a-main)). Los PRs del repositorio muestran el avance fase por fase.

## Requisitos

- Node.js 24.15+
- [bun](https://bun.sh) 1.3+

## Cómo levantar el proyecto

```bash
bun install
bun dev
```

Abrir http://localhost:3000.

## Documentación

Se completa al avanzar las fases:

- `README.md`: instrucciones, librerías, limitaciones y tiempo invertido
- `DECISIONS.md`: decisiones de diseño (ADRs)
- `AI_USAGE.md`: uso de herramientas de IA
