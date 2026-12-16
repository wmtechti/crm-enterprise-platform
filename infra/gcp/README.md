# infra/gcp — CRM Enterprise Platform (Fase 3, Cloud Run)

Terraform (google `~> 6.0`, Terraform `>= 1.9`): Artifact Registry,
**Cloud Run v2** do backend e do frontend (scale-to-zero, max 1 instância),
service account dedicada do backend, Secret Manager, GCS (attachments
futuros), Monitoring (uptime `/health` + alerta) e Cloud SQL PostgreSQL
opcional (toggle `enable_managed_db`).

| Arquivo | Conteúdo |
|---|---|
| `main.tf` | `terraform`/`provider "google"`, backend parcial `gcs`, locals (imagens, bucket, connection string) |
| `variables.tf` | Variáveis (projeto/região `southamerica-east1`, serviços, recursos, toggle de DB, senhas sensíveis) |
| `app.tf` | Service account do backend + Cloud Run v2 (backend 8080 com secrets; frontend 80 nginx) |
| `database.tf` | Cloud SQL PostgreSQL 16 (somente `enable_managed_db=true`) |
| `secrets.tf` | Secret Manager: shells + versions condicionais + IAM `secretAccessor` mínimo |
| `artifact_registry.tf` | Repositório Docker `crm` no Artifact Registry |
| `storage.tf` | GCS de attachments (uniform access, sem acesso público) |
| `monitoring.tf` | Uptime check `/health` (443) + alert policy de 5 min |
| `outputs.tf` | `backend_url`, `frontend_url`, `storage_bucket_name`, `cloud_sql_*`, `connection_string_source`, ... |
| `terraform.tfvars.example` | Modelo de variáveis — copiar para `terraform.tfvars` (gitignored) |

## Toggle `enable_managed_db`

- **`false` (padrão/demo econômica):** banco externo via Secret Manager
  (`external_database_url`); com a URL vazia, o secret fica como shell vazio
  até ser populado.
- **`true`:** cria Cloud SQL PostgreSQL 16 (`db-f1-micro`) + database/user
  `crm`/`crmadmin` e grava a connection string montada no Secret Manager.

Ver `../README.md` (estratégia Multi-Cloud + FinOps e caveats).

## Validação local (sem credenciais GCP)

```sh
docker run --rm -v "$PWD/infra/gcp:/tf" -w /tf hashicorp/terraform:1.9 init -backend=false
docker run --rm -v "$PWD/infra/gcp:/tf" -w /tf hashicorp/terraform:1.9 fmt -check
docker run --rm -v "$PWD/infra/gcp:/tf" -w /tf hashicorp/terraform:1.9 validate
```

O bloco `backend "gcs" {}` é parcial: o `init -backend=false` ignora o remote
state para validar. O bucket de state precisa existir antes do init real
(bootstrap documentado em `main.tf`). `var.gcp_project_id` default é placeholder
(`your-gcp-project-id`) — substitua via tfvars/`TF_VAR_gcp_project_id` antes de
qualquer apply.

## Caveats

- **Cloud SQL com regra `0.0.0.0/0` (demo):** Cloud Run sem VPC connector tem
  egress variável. **Não reutilizar fora de dev descartável** — restringir com
  VPC connector + private services access antes de produção.
- **Frontend Cloud Run** precisa de imagem buildada com `VITE_API_BASE_URL`
  apontando para a URL do backend (build-time; ver `app.tf`).
- **Uptime check:** `var.uptime_check_host` é placeholder (`example.com`) até
  o primeiro apply expor a URI real do backend.
- **Secrets nunca no repo:** `TF_VAR_external_database_url`,
  `TF_VAR_jwt_secret`, `TF_VAR_db_password`.
