# Pendências — crm-enterprise-platform

- [x] Fase 1: Backend `.NET 8` + PostgreSQL + Swagger OAS 2.0 + `/api/Demo/seed` & `clear` + testes (26/26 xUnit via Docker; smoke E2E contra Postgres OK)
- [x] Fase 2: Frontend `React` (Dashboard Shell + Kanban Pipeline + Empresas/Contatos + `i18n-kit-hub` Dia 0) — `frontend/` Vite+TS, build+`tsc -b`/Docker OK, i18n 20 idiomas (`pt-BR` default, completo em pt-BR/es/en) com seletor no topbar
- [x] Fase 3: Infra Multi-Cloud (`infra/azure`, `infra/aws`, `infra/gcp` com `enable_managed_db` default `false` + `infra/README.md`) + Docker Compose local + Deploy VPS pronto (`deploy/stack-vps.yaml` stack `crm`, `deploy/release-vps.sh`, `.github/workflows/ci.yml` + `deploy-vps.yml`) — `docker compose config -q` OK, smoke local completo OK (health/SPA/login/seed), Terraform `fmt`/`validate` OK nos 3 módulos (azurerm 4.81 / aws / google via imagem `hashicorp/terraform:1.9.8`, sem apply real)
- [ ] Publicar demo na VPS (`https://crm.maldonadopro.com`): depende de DNS A `crm → 187.127.59.108`, usuário `crm-deploy` + chave SSH dedicada (secrets `VPS_DEPLOY_*`), `/opt/crm/crm.env` (`CRM_JWT_SECRET`/`CRM_POSTGRES_PASSWORD`) e rede `maldonadopronet` — depois, primeira tag `v*` dispara o `deploy-vps.yml`
- [ ] Fase 4: Canais WhatsApp/Telegram + Assistente IA (`HubLLM` tenant `crm`)
