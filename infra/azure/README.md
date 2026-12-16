# infra/azure — CRM Enterprise Platform (Fase 3, Container Apps)

Terraform (azurerm `~> 4.0`, Terraform `>= 1.9`): Resource Group, ACR,
Container Apps Environment + **Container App do backend** (`ca-crm-backend`,
porta 8080, min 0 / max 1), Key Vault, Storage Account (container privado
`attachments`), Log Analytics + Application Insights e PostgreSQL Flexible
Server opcional (toggle `enable_managed_db`).

| Arquivo | Conteúdo |
|---|---|
| `main.tf` | `terraform`/`provider "azurerm"`, backend parcial `azurerm`, locals (tags, connection string) e Resource Group |
| `variables.tf` | Variáveis (região `brazilsouth`, nomes globais, imagens, toggle de DB, senhas sensíveis) |
| `app.tf` | ACR, Container Apps Environment, Container App do backend (ingress 8080) e access policy da managed identity |
| `database.tf` | PostgreSQL Flexible Server (somente `enable_managed_db=true`) |
| `keyvault.tf` | Key Vault, secrets `external-database-url`/`jwt-secret` (quando aplicável) e access policy do operador |
| `storage.tf` | Storage Account + container privado `attachments` |
| `monitoring.tf` | Log Analytics Workspace (30d) + Application Insights |
| `outputs.tf` | `backend_url`, `acr_login_server`, `key_vault_uri`, `postgresql_fqdn`, `connection_string_source`, ... |
| `terraform.tfvars.example` | Modelo de variáveis — copiar para `terraform.tfvars` (gitignored) |

## Toggle `enable_managed_db`

- **`false` (padrão/demo econômica):** banco externo. Se
  `external_database_url != ""`, o valor vai para o Key Vault e o Container App
  o lê via referência `@Microsoft.KeyVault(SecretUri=...)` com sua managed
  identity. Se vazio, usa o placeholder do app até a URL ser definida.
- **`true`:** cria `azurerm_postgresql_flexible_server` + database `crm` e
  monta `ConnectionStrings__DefaultConnection` a partir do FQDN/senha.

Ver `../README.md` (estratégia Multi-Cloud + FinOps e caveats).

## Validação local (sem credenciais Azure)

```sh
docker run --rm -v "$PWD/infra/azure:/tf" -w /tf hashicorp/terraform:1.9 init -backend=false
docker run --rm -v "$PWD/infra/azure:/tf" -w /tf hashicorp/terraform:1.9 fmt -check
docker run --rm -v "$PWD/infra/azure:/tf" -w /tf hashicorp/terraform:1.9 validate
```

O bloco `backend "azurerm" {}` é parcial: o `init -backend=false` ignora o
remote state para validar. Para aplicar de verdade, inicialize com
`-backend-config` (ver comentário em `main.tf`).

## Caveats

- **ACR `admin_enabled = true`:** provisório para o pull da imagem; migrar
  para managed identity (`AcrPull`) antes de produção.
- **Firewall do Flexible Server:** regra `0.0.0.0-0.0.0.0` ("AllowAll-dev-only")
  porque o Container Apps sem VNet tem IPs de saída variáveis. **Não reutilizar
  fora de dev descartável.**
- **Apenas o backend** é um Container App; o frontend (`frontend_image`) é
  reservado para depois do build contra a URL do backend (ver `app.tf`).
- **Access policy após o app:** sem `depends_on` inverso (seria ciclo).

## Variáveis sensíveis

Nunca commitar valores reais: `terraform.tfvars` (gitignored) ou
`TF_VAR_<nome>` (`TF_VAR_db_admin_password`, `TF_VAR_external_database_url`,
`TF_VAR_jwt_secret`). O `.terraform.lock.hcl` **é commitado**; state e
`.terraform/` continuam ignorados.
