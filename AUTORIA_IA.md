# Autoria e Escopo — crm-enterprise-platform

- **Responsável atual:** IA dev Gemini PCGamer (orquestrando `claude-free` sequencial via OmniRoute)
- **Conta GitHub padrão:** `wmtechti`
- **Escopo:** Monorepo Multi-Cloud Enterprise CRM (`.NET 8 + React + PostgreSQL + Docker + Terraform` para Azure, AWS e GCP + `i18n-kit-hub` Dia 0 + demo VPS `https://crm.maldonadopro.com`).

## Troca de responsável — 2026-12-15 (Fase 1)
- **Agente:** Claude Code (executor único e sequencial, sem subagentes paralelos), modelo `auto/coding:free` via OmniRoute.
- **Escopo executado:** Fase 1 — Backend `.NET 8` em `backend/` (4 projetos `Crm.*`, Swagger OAS 2.0, JWT, EF Core PostgreSQL/`EnsureCreated()`, `Demo/seed|clear`, 26 testes xUnit verdes via Docker + smoke E2E).

## Troca de responsável — 2026-12-15 (Fase 2)
- **Agente:** Claude Code (executor único e sequencial, sem subagentes paralelos), modelo `auto/coding:free` via OmniRoute.
- **Escopo executado:** Fase 2 — Frontend `React` + `Vite` + `TypeScript` em `frontend/` (Dashboard Shell, Kanban, i18n Dia 0 com 20 idiomas, Demo seed/clear, Dockerfile+nginx).

## Troca de responsável — 2026-12-15 (Fase 3)
- **Agente:** Claude Code (executor único e sequencial, sem subagentes paralelos), modelo `auto/coding:free` via OmniRoute.
- **Escopo executado:** Fase 3 — Docker Compose local + `.env.example`, Terraform Multi-Cloud (`infra/azure` Container Apps, `infra/aws` ECS Fargate, `infra/gcp` Cloud Run, todos com `enable_managed_db`) + `infra/README.md`, stack VPS `crm` (`deploy/stack-vps.yaml`, `release-vps.sh`) e CI/CD (`.github/workflows/ci.yml`, `deploy-vps.yml`); smoke local completo verde, sem apply real nas nuvens nem deploy na VPS (pendente de DNS/secret/usuário).
