# Container Registry (ACR) + Container Apps environment + backend Container App.
#
# NOTE: `admin_enabled = true` because the Container App pulls a private image
# from ACR with registry credentials (secret in the app template). TODO: pull
# via managed identity (AcrPull role assignment) instead, then rotate/disable
# the ACR admin user.

resource "azurerm_container_registry" "acr" {
  name                = var.acr_name
  resource_group_name = azurerm_resource_group.rg.name
  location            = azurerm_resource_group.rg.location
  sku                 = "Basic"
  admin_enabled       = true

  tags = local.common_tags
}

resource "azurerm_container_app_environment" "env" {
  name                = var.container_app_environment_name
  location            = azurerm_resource_group.rg.location
  resource_group_name = azurerm_resource_group.rg.name

  tags = local.common_tags
}

# Backend Container App (custom Docker image from ACR).
# The backend container listens on 8080 (backend/Dockerfile EXPOSE 8080,
# ASPNETCORE_URLS=http://+:8080); ingress targets that port.
#
# DECISION: only the BACKEND is a Container App here. The frontend is
# intentionally NOT deployed by this module — it is served in CI/CD (the
# frontend build bakes VITE_API_BASE_URL at build time, so it must be built
# against the backend URL; adding it now without that would ship a frontend
# pointing nowhere). var.frontend_image is reserved for that step — same note
# as the AWS/GCP modules.
resource "azurerm_container_app" "backend" {
  name                         = var.backend_app_name
  container_app_environment_id = azurerm_container_app_environment.env.id
  resource_group_name          = azurerm_resource_group.rg.name
  revision_mode                = "Single"

  template {
    min_replicas = 0
    max_replicas = 1

    container {
      name   = "backend"
      image  = local.backend_image_full
      cpu    = 0.5
      memory = "1Gi"

      env {
        name  = "ASPNETCORE_ENVIRONMENT"
        value = "Production"
      }

      env {
        name  = "ASPNETCORE_URLS"
        value = "http://+:8080"
      }

      env {
        name  = "Jwt__Issuer"
        value = "CrmAPI"
      }

      env {
        name  = "Jwt__Audience"
        value = "CrmClient"
      }

      # Matches docker-compose.yml / GetConnectionString("DefaultConnection").
      # Managed path: plain string built from the Flexible Server.
      # External path: Key Vault reference (resolved via managed identity).
      env {
        name        = "ConnectionStrings__DefaultConnection"
        secret_name = "crm-connection-string"
      }

      env {
        name        = "Jwt__Secret"
        secret_name = "crm-jwt-secret"
      }
    }
  }

  secret {
    name  = "crm-connection-string"
    value = local.default_connection_string
  }

  secret {
    name  = "crm-jwt-secret"
    value = var.jwt_secret
  }

  ingress {
    allow_insecure_connections = false
    external_enabled           = true
    target_port                = 8080

    traffic_weight {
      latest_revision = true
      percentage      = 100
    }
  }

  identity {
    type = "SystemAssigned"
  }

  registry {
    server               = azurerm_container_registry.acr.login_server
    username             = azurerm_container_registry.acr.admin_username
    password_secret_name = "crm-acr-password"
  }

  secret {
    name  = "crm-acr-password"
    value = azurerm_container_registry.acr.admin_password
  }

  tags = local.common_tags

  # NOTE: intentionally NO depends_on azurerm_key_vault_access_policy.backend
  # here — that policy reads this app's managed-identity principal_id, so a
  # depends_on would be a dependency cycle. The secret values above are plain
  # values from locals/vars (Key Vault is the store for the external URL and
  # the JWT — see keyvault.tf); the policy below is created right after the app.
}

# Grant the backend's managed identity read access to Key Vault secrets so the
# @Microsoft.KeyVault(...) reference for the external DB URL resolves.
resource "azurerm_key_vault_access_policy" "backend" {
  key_vault_id = azurerm_key_vault.kv.id
  tenant_id    = data.azurerm_client_config.current.tenant_id
  object_id    = azurerm_container_app.backend.identity[0].principal_id

  secret_permissions = ["Get", "List"]
}
