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
