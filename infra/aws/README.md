# infra/aws — CRM Enterprise Platform (Fase 3, ECS Fargate)

Terraform (aws `~> 5.0`, Terraform `>= 1.9`): VPC com subnets públicas (demo
sem NAT), ALB + target group `/health`, **ECS Fargate** do backend (porta
8080), ECR, S3 (attachments futuros), Secrets Manager, CloudWatch Logs, IAM
(execution/task roles) e RDS PostgreSQL opcional (toggle `enable_managed_db`).

| Arquivo | Conteúdo |
|---|---|
| `versions.tf` | `terraform`/`provider "aws"` (backend remoto comentado, bootstrap documentado) |
| `main.tf` | Provider com `default_tags`, AZs/subnets e locals (connection string) |
| `variables.tf` | Variáveis (região, VPC, ECS, imagens, toggle de DB, senhas sensíveis) |
| `network.tf` | VPC, IGW, subnets públicas, rotas e security groups (ALB / ECS / RDS) |
| `app.tf` | Cluster ECS, task definition (secrets via Secrets Manager), service Fargate, ALB, TG e listener HTTP |
| `database.tf` | RDS PostgreSQL (somente `enable_managed_db=true`) |
| `secrets.tf` | Secrets Manager: shells `database-url`/`jwt-secret` + versions condicionais |
| `ecr.tf` | ECR `crm-backend` (scan on push + lifecycle: últimos 10 tags) |
| `iam.tf` | Roles de execução (só os 2 secrets + logs) e de task (mínima) |
| `storage.tf` | S3 de attachments com versionamento e block public access |
| `monitoring.tf` | CloudWatch log group das tasks ECS |
| `outputs.tf` | `alb_dns_name`, `ecr_repository_url`, `ecs_*`, `db_endpoint`, `connection_string_source`, ... |
| `terraform.tfvars.example` | Modelo de variáveis — copiar para `terraform.tfvars` (gitignored) |

## Toggle `enable_managed_db`

- **`false` (padrão/demo econômica):** zero custo de DB gerenciado. A
  connection string vem de `external_database_url` via Secrets Manager
  (secret shell vazio até ser populado — o app usa o placeholder enquanto isso).
- **`true`:** cria `aws_db_instance` PostgreSQL 16 (`db.t4g.micro`) em subnets
  privadas-do-módulo (SG próprio, só as tasks ECS acessam a 5432).

Ver `../README.md` (estratégia Multi-Cloud + FinOps e caveats).

## Validação local (sem credenciais AWS)

```sh
docker run --rm -v "$PWD/infra/aws:/tf" -w /tf hashicorp/terraform:1.9 init -backend=false
docker run --rm -v "$PWD/infra/aws:/tf" -w /tf hashicorp/terraform:1.9 fmt -check
docker run --rm -v "$PWD/infra/aws:/tf" -w /tf hashicorp/terraform:1.9 validate
```

State remoto (S3 + DynamoDB lock) está comentado em `versions.tf` de
propósito: o bucket/tabela precisam existir **antes** do primeiro init com
backend (bootstrap chicken-and-egg documentado no arquivo).

## Caveats

- **Sem NAT Gateway (demo):** subnets públicas + `assign_public_ip=true`
  evitam ~US$ 32/mês/AZ parados. Produção: subnets privadas + NAT/endpoints.
- **Só o backend** é deployado; o frontend (`frontend_image`) aguarda build
  contra o DNS do ALB (ver `app.tf`).
- **Secrets nunca no repo:** `TF_VAR_external_database_url`,
  `TF_VAR_jwt_secret`, `TF_VAR_db_password`.
