# Managed PostgreSQL Flexible Server — only when enable_managed_db = true.
# Default (false) uses an external database via Key Vault instead
# (see keyvault.tf / locals in main.tf).
resource "azurerm_postgresql_flexible_server" "managed" {
  count = var.enable_managed_db ? 1 : 0

  name                = "psql-crm-enterprise"
  resource_group_name = azurerm_resource_group.rg.name
  location            = azurerm_resource_group.rg.location

  version = "16"

  administrator_login    = var.db_admin_username
  administrator_password = var.db_admin_password

  sku_name   = "B_Standard_B1ms"
  storage_mb = 32 * 1024

  # Pragmatic demo default: Container Apps has no simple fixed egress here,
  # so the server is publicly reachable behind the firewall rule below.
  # TODO (non-demo): restrict (VNet integration + private access / explicit
  # firewall rules) before any non-dev use. Do NOT reuse the 0.0.0.0-0.0.0.0
  # rule outside a throwaway dev environment.
  public_network_access_enabled = true

  tags = local.common_tags
}

resource "azurerm_postgresql_flexible_server_database" "crm" {
  count = var.enable_managed_db ? 1 : 0

  name      = var.db_name
  server_id = azurerm_postgresql_flexible_server.managed[0].id
}

# TODO (restrict): allow-all firewall rule is a demo-only shortcut
# (see note on public_network_access_enabled above).
resource "azurerm_postgresql_flexible_server_firewall_rule" "allow_all_dev" {
  count = var.enable_managed_db ? 1 : 0

  name             = "AllowAll-dev-only"
  server_id        = azurerm_postgresql_flexible_server.managed[0].id
  start_ip_address = "0.0.0.0"
  end_ip_address   = "0.0.0.0"
}
