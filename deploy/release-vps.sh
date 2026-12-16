#!/usr/bin/env bash
set -euo pipefail

TAG="${1:-latest}"
ENV_FILE="/opt/crm/crm.env"

if [ ! -f "$ENV_FILE" ]; then
  echo "ERRO: $ENV_FILE nao encontrado na VPS." >&2
  exit 1
fi

# Espera CRM_JWT_SECRET (obrigatório) e CRM_POSTGRES_PASSWORD (senha do
# postgres interno do stack; CRM_DB_CONN opcional sobrescreve a connection
# string para um banco externo — ver deploy/stack-vps.yaml).
set -a
. "$ENV_FILE"
set +a

export CRM_BACKEND_IMAGE="crm-backend:${TAG}"
export CRM_FRONTEND_IMAGE="crm-frontend:${TAG}"

docker build -t "$CRM_BACKEND_IMAGE" ./backend
docker build -t "$CRM_FRONTEND_IMAGE" \
  --build-arg VITE_API_BASE_URL="" \
  ./frontend

docker stack deploy -c deploy/stack-vps.yaml crm
