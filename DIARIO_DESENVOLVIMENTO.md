# Diário de Desenvolvimento — crm-enterprise-platform

## 2026-12-15 — Inicialização do monorepo Multi-Cloud
- **Autor:** IA dev Gemini PCGamer
- **Ação:** Criação do repositório público `wmtechti/crm-enterprise-platform` seguindo o blueprint Multi-Cloud (`Azure`, `AWS`, `GCP`) e padrão Dia 0 (`i18n-kit-hub`, Dashboard Shell, `AUTORIA_IA.md`, `PENDENCIAS.md`).

## 2026-12-15 — Fase 1: Backend .NET 8 do CRM
- **Autor:** Claude Code (orquestrador sequencial, modelo auto/coding:free via OmniRoute)
- **Contexto:** Monorepo só tinha docs; espelhado o padrão limpo de `azure-enterprise-platform/backend` (ServiceDesk, 4 projetos) para o CRM.
- **Feito:** `backend/` com `Crm.Core` (User/Company/Contact/Deal/Activity + enums `DealStage`/`ActivityType`), `Crm.Infrastructure` (EF Core PostgreSQL, `EnsureCreated()` + backfill idempotente do admin `admin@maldonadopro.com`, JWT/BCrypt, repos/services), `Crm.Api` (Swagger `SerializeAsV2` em todos os ambientes + Bearer, `/health`, Auth, Dashboard/summary com `byStage`, CRUDs incl. `PATCH Deals/{id}/stage` e `PATCH Activities/{id}/toggle`, `POST Demo/seed|clear` autenticados: 4 empresas, 6 contatos, 12 deals — 2 por estágio —, 8 atividades) e `Crm.Tests` (xUnit + EF InMemory).
- **Validação:** `dotnet test` via Docker (`mcr.microsoft.com/dotnet/sdk:8.0`) 26/26 verdes; smoke E2E da imagem `backend/Dockerfile` contra `postgres:16` (login admin, seed→dashboard→PATCH stage→clear) OK. Admin via `HasData` + guard em `Program.cs` (volume pré-existente sem seed).
- **Pendências:** Fases 2–4 intactas no `PENDENCIAS.md`; migrations EF ficam para fase posterior (mesma pragmatismo da referência).

## 2026-12-15 — Fase 2: Frontend React Dashboard Shell + Kanban + i18n Dia 0
- **Autor:** Claude Code (executor único e sequencial, modelo auto/coding:free via OmniRoute)
- **Contexto:** Backend da Fase 1 pronto; espelhado o visual/estrutura de `azure-enterprise-platform/frontend` (`#0d1117`/`#161b22`, sidebar 230px, topbar 56px com `API Healthy` + `Swagger API ↗`) e o padrão JS de `i18n-kit-hub/INTEGRATION.md` (detecção persistido→navigator→default, chave `crm_locale`).
- **Feito:** `frontend/` (Vite + React 19 + TS + axios + react-router, sem react-query) com Login JWT + botão `Entrar como Demo` (`admin@maldonadopro.com`), Painel com 5 KPIs + resumo por estágio + `Popular Demo`/`Limpar Demo`, Pipeline Kanban 6 colunas (`PATCH /api/Deals/{id}/stage`, `+ Nova Oportunidade`), Empresas & Contatos (busca + abas + criar/excluir), Atividades (`PATCH /api/Activities/{id}/toggle`, `+ Nova Atividade`), rodapé padrão `v0.1.0`, i18n Dia 0 com os 20 idiomas no topbar (`pt-BR` default; dicionário completo pt-BR/es/en, demais via fallback), proxy dev `/api|/swagger|/health` e `nginx.conf` same-origin para `backend:8080`.
- **Validação:** `npm install && npm run build` + `tsc -b`/`npx tsc --noEmit` 0 erros; `docker build` da imagem do frontend OK e smoke do container (SPA 200, fallback `/pipeline` 200, `/health` 502 sem backend — esperado). Correção no smoke: nginx resolve o upstream `backend` de forma lazy (variável + resolver) para não derrubar o container sem backend.
- **Pendências:** Fases 3–4 no `PENDENCIAS.md`; tradução completa dos outros 17 idiomas e `docker-compose`/stack ficam para a Fase 3.
