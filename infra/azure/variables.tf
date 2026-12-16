variable "subscription_id" {
  description = "Azure subscription ID. Null = resolve from CLI/env (AZURE_SUBSCRIPTION_ID)."
  type        = string
  default     = null
}

variable "location" {
  description = "Azure region for all resources."
  type        = string
  default     = "brazilsouth"
}

variable "resource_group_name" {
  description = "Name of the resource group (created by this module)."
  type        = string
  default     = "rg-crm-enterprise-platform"
}

variable "acr_name" {
  description = "Container Registry name. Must be globally unique, alphanumeric only, 5-50 chars."
  type        = string
  default     = "acrcrmenterprise"

  validation {
    condition     = can(regex("^[a-z0-9]{5,50}$", var.acr_name))
    error_message = "acr_name must be 5-50 lowercase alphanumeric characters and globally unique."
  }
}

variable "container_app_environment_name" {
  description = "Name of the Container Apps managed environment."
  type        = string
  default     = "cae-crm"
}

variable "backend_app_name" {
  description = "Name of the backend Container App (backend container listens on 8080)."
  type        = string
  default     = "ca-crm-backend"
}

variable "backend_image" {
  description = "Container image passed to the Container App, relative to the ACR login server (e.g. crm-backend:latest)."
  type        = string
  default     = "crm-backend:latest"
}

variable "frontend_image" {
  description = "Frontend image name (reserved for a future frontend Container App; not deployed by this module — see app.tf)."
  type        = string
  default     = "crm-frontend:latest"
}

variable "key_vault_name" {
  description = "Key Vault name. Must be globally unique, 3-24 chars, letters/numbers/hyphens, starts with a letter."
  type        = string
  default     = "kv-crmenterprise"

  validation {
    condition     = can(regex("^[a-zA-Z][a-zA-Z0-9-]{2,23}$", var.key_vault_name))
    error_message = "key_vault_name must be 3-24 chars, start with a letter, and contain only letters, numbers and hyphens."
  }
}

variable "storage_account_name" {
  description = "Storage Account name. Must be globally unique, lowercase alphanumeric, 3-24 chars."
  type        = string
  default     = "stcrmenterprise"

  validation {
    condition     = can(regex("^[a-z0-9]{3,24}$", var.storage_account_name))
    error_message = "storage_account_name must be 3-24 lowercase alphanumeric characters and globally unique."
  }
}

variable "tags" {
  description = "Additional tags merged over the common tags (Project/Phase/ManagedBy)."
  type        = map(string)
  default     = {}
}

variable "enable_managed_db" {
  description = "When true, create azurerm_postgresql_flexible_server and build the connection string from it. When false (default/demo econômica), use external_database_url (via Key Vault when set)."
  type        = bool
  default     = false
}

variable "external_database_url" {
  description = "External PostgreSQL connection string used when enable_managed_db=false. Stored in Key Vault (secret 'external-database-url') and referenced from the Container App via a Key Vault reference. Never commit a real value; supply via terraform.tfvars (gitignored) or TF_VAR_external_database_url."
  type        = string
  default     = ""
  sensitive   = true
}

variable "jwt_secret" {
  description = "JWT signing secret injected into the backend as Jwt__Secret via Key Vault. Written as a secret only when non-empty. Supply via TF_VAR_jwt_secret; never commit."
  type        = string
  default     = ""
  sensitive   = true
}

variable "db_admin_username" {
  description = "Administrator login for the managed PostgreSQL Flexible Server."
  type        = string
  default     = "crmadmin"
}

variable "db_name" {
  description = "Database name created on the managed Flexible Server."
  type        = string
  default     = "crm"
}

variable "db_admin_password" {
  description = "Administrator password for the managed PostgreSQL Flexible Server (required when enable_managed_db=true). Supply via TF_VAR_db_admin_password or a gitignored tfvars; never commit."
  type        = string
  default     = null
  sensitive   = true
}
