# Infraestrutura Multi-Cloud — CRM Enterprise Platform (Fase 3)

Mesma aplicação (`.NET 8` + `React` + `PostgreSQL 16`), três provedores, sem
vendor lock-in: as imagens são as mesmas dos `Dockerfile`s locais, os módulos
Terraform são paralelos (mesmo contrato de variáveis) e o toggle
`enable_managed_db` controla o custo de banco em qualquer nuvem.

## Mapa dos módulos

| | Azure (`infra/azure`) | AWS (`infra/aws`) | GCP (`infra/gcp`) |
|---|---|---|---|
| Compute do backend | **Container Apps** (`ca-crm-backend`, porta 8080, min 0 / max 1 réplica) | **ECS Fargate** atrás de **ALB** (porta 8080, `desired_count=1`) | **Cloud Run v2** backend+frontend (`min_instance_count=0`, scale-to-zero) |
| Registry | ACR (`acrcrmenterprise`) | ECR (`crm-backend`) | Artifact Registry (`crm`) |
| Segredos | Key Vault (`external-database-url`, `jwt-secret`) via managed identity | Secrets Manager (`database-url`, `jwt-secret`) via ECS execution role | Secret Manager via service account dedicada do backend |
| Storage (attachments futuros) | Storage Account + container privado | S3 com versionamento + block public access | GCS (uniform access, public prevention) |
| Observabilidade | Log Analytics (30d) + App Insights | CloudWatch Logs (retenção variável) | Uptime check `/health` + alert policy |
| Banco gerenciado (`enable_managed_db=true`) | PostgreSQL **Flexible Server** 16 `B_Standard_B1ms` | **RDS** PostgreSQL 16 `db.t4g.micro` | **Cloud SQL** PostgreSQL 16 `db-f1-micro` |

Contrato comum (os três): `enable_managed_db` (bool, default `false`),
`external_database_url` (sensível), `jwt_secret`/`jwt_issuer=CrmAPI`/
`jwt_audience=CrmClient`, `backend_image`/`frontend_image`/`image_tag`,
`db_name=crm`, `db_username/db_admin_username=crmadmin`, `db_password`
sensível sem default. Variáveis extras são do provedor (região, nomes
globalmente únicos, sku/tier).

## Toggle FinOps — `enable_managed_db`

- **`false` (default da demo econômica):** nenhum banco gerenciado é criado —
  custo de DB = **zero**. A connection string vem de `external_database_url`
  (VPS/local, Supabase, Neon etc.), gravada no cofre de segredos do provedor
  (Key Vault / Secrets Manager / Secret Manager) e injetada como
  `ConnectionStrings__DefaultConnection`. Com a URL vazia, o cofre mantém só
  o "shell" vazio e o app sobe com o placeholder de `appsettings.json` até a
  URL ser populada — nunca comite valor real.
- **`true` (produção):** cria o PostgreSQL gerenciado mínimo do provedor
  (Flexible Server / RDS / Cloud SQL) e monta a connection string a partir do
  endpoint + `TF_VAR_db_password`. Use só quando houver orçamento/dados reais.

Ou seja: a demo roda na VPS (Swarm) ou em qualquer nuvem com DB externo a
custo mínimo; ligar o gerenciado é uma flag + apply, não um redesign.

## Caveats de custo/segurança (demo — não reutilizar em produção real)

- **Firewall aberto nos bancos gerenciados** (Azure `0.0.0.0-0.0.0.0`, GCP
  `0.0.0.0/0`): necessário porque Container Apps/Cloud Run sem VNet têm IPs
  de saída variáveis. Antes de uso não-descartável: VNet/VPC connector +
  acesso privado / CIDRs explícitos. AWS é a exceção: RDS só aceita o
  security group das tasks ECS.
- **AWS demo sem NAT:** subnets públicas + `assign_public_ip=true` evitam o
  NAT Gateway (~US$ 32/mês/AZ mesmo idle). Produção: tasks em subnets
  privadas atrás de NAT/VPC endpoints.
- **Secrets nunca no repo:** só via `TF_VAR_*` (GitHub Secrets) ou
  `terraform.tfvars` (gitignored). `terraform.tfvars.example` tem placeholders.
- **ACR `admin_enabled=true`** (Azure): provisório para pull da imagem;
  migrar para managed identity `AcrPull` antes de produção.
- **Frontend fora do módulo Azure/AWS:** o build embute `VITE_API_BASE_URL`
  (no GCP o Cloud Run do frontend é criado, mas a imagem precisa ser buildada
  contra a URL do backend). Mesmo padrão das referências — o deploy CI/CD
  (Compose/VPS) é o caminho same-origin validado; em nuvem, builde o frontend
  apontando para a URL pública do backend ou sirva-o same-origin via proxy.

## VPS (caminho econômico validado) — `crm.maldonadopro.com`

`deploy/stack-vps.yaml` (stack `crm`, Swarm/Traefik `maldonadopronet`,
TLS Let's Encrypt) sobe postgres + backend + frontend com um único host:
router `crm_api` (prioridade 200) para `/api|/health|/swagger` → backend:8080
e router `crm_web` (prioridade 100) para o restante → frontend:80 (nginx
same-origin). Deploy por tag via `.github/workflows/deploy-vps.yml` →
`deploy/release-vps.sh` (build na VPS a partir de `/opt/crm/crm.env`).

Pré-requisitos do primeiro deploy real (não feitos nesta fase): usuário
`crm-deploy` na VPS + chave SSH dedicada (secret `VPS_DEPLOY_SSH_KEY`,
`VPS_DEPLOY_HOST`, `VPS_DEPLOY_USER`), `/opt/crm/crm.env` com
`CRM_JWT_SECRET`/`CRM_POSTGRES_PASSWORD`, e registro DNS A
`crm.maldonadopro.com → 187.127.59.108` (sem wildcard real).

## Validação local (sem credenciais de nuvem)

```sh
for cloud in azure aws gcp; do
  terraform -chdir=infra/$cloud init -backend=false -input=false
  terraform -chdir=infra/$cloud fmt -check
  terraform -chdir=infra/$cloud validate
done
```

Sem `terraform` local, use a imagem oficial:
`docker run --rm -v "$PWD/infra/<cloud>:/tf" -w /tf hashicorp/terraform:1.9 init -backend=false && ... validate`
(foi assim que a Fase 3 validou os três módulos; o CI faz o mesmo nas três
pastas nos jobs `terraform (azure|aws|gcp)`).

## Local (docker-compose)

`cp .env.example .env && docker compose up -d --build` →
frontend `http://localhost:5173`, backend `http://localhost:8080/health`,
login `admin@maldonadopro.com` / `Admin@123!`. Ver `docker-compose.yml`.
