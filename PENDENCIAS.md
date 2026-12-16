# Pendências — crm-enterprise-platform

- [x] Fase 1: Backend `.NET 8` + PostgreSQL + Swagger OAS 2.0 + `/api/Demo/seed` & `clear` + testes (26/26 xUnit via Docker; smoke E2E contra Postgres OK)
- [x] Fase 2: Frontend `React` (Dashboard Shell + Kanban Pipeline + Empresas/Contatos + `i18n-kit-hub` Dia 0) — `frontend/` Vite+TS, build+`tsc -b`/Docker OK, i18n 20 idiomas (`pt-BR` default, completo em pt-BR/es/en) com seletor no topbar
- [ ] Fase 3: Infra Multi-Cloud (`infra/azure`, `infra/aws`, `infra/gcp` com `enable_managed_db`) + Deploy VPS (`https://crm.maldonadopro.com`)
- [ ] Fase 4: Canais WhatsApp/Telegram + Assistente IA (`HubLLM` tenant `crm`)
