# Mini Wallet

Web app que simula el flujo básico de una wallet financiera: **Login → Home → Nueva transferencia → Confirmación / Comprobante**. Construida con Next.js (App Router) + TypeScript, con datos mockeados servidos desde API Routes.

> 🚧 En construcción. El desarrollo avanza por fases documentadas; ver **Estado actual**.

## Estado actual

| | |
|---|---|
| **Fase** | 0 — Planeación ✅ · siguiente: Fase 1 (fundaciones y tooling) |
| **Qué se puede probar hoy** | Nada específico de la wallet todavía: el proyecto es la plantilla base de Next.js. |
| **Por qué está así** | Se priorizó definir arquitectura, reglas de negocio y estrategia de testing antes de escribir código. |

- Plan completo por fases: [`docs/PLAN.md`](docs/PLAN.md)
- Bitácora commit a commit (qué, por qué y estado): [`docs/PROGRESS.md`](docs/PROGRESS.md)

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
