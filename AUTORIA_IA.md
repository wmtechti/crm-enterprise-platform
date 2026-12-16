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
