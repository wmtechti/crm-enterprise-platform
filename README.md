# CRM Enterprise Platform — Multi-Cloud (.NET 8 + React + PostgreSQL)

Monorepo Multi-Cloud de CRM corporativo portável para **Azure**, **AWS** e **GCP** via Docker e Terraform, sem vendor lock-in, com flag `enable_managed_db` para alternar entre PostgreSQL econômico em ambiente de demo e banco gerenciado em produção.

## Escopo e Contexto
- **Escopo / Objetivo:** CRM Multi-Cloud com gestão de Empresas, Contatos, Pipeline Kanban (`Novo Lead` → `Qualificação` → `Proposta` → `Negociação` → `Ganho`/`Perdido`), Atividades e integração futura com WhatsApp/Telegram via HubLLM.
- **Contexto / Utilidade / Necessidade:** Portfólio de arquitetura Multi-Cloud + FinOps demonstrável ao vivo (`https://crm.maldonadopro.com`).
- **Stack utilizada:** `.NET 8` (Web API + EF Core + Swagger OAS 2.0), `React` + `Vite` (Dashboard Shell), `Docker`, `Terraform` (`infra/azure`, `infra/aws`, `infra/gcp`), `i18n-kit-hub` (20 idiomas).
- **Banco de dados:** `PostgreSQL 16`
- **Público-alvo:** Equipes comerciais, gestores e demonstrações de arquitetura Multi-Cloud.

## Rodapé / Contato
Versão em desenvolvimento · © wmaldonado · `contato@maldonadopro.com`
