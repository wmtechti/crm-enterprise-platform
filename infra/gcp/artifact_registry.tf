# Artifact Registry repository for the container images
# (deploy CI/CD pushes here; Cloud Run pulls from it).
resource "google_artifact_registry_repository" "crm" {
  location      = var.gcp_region
  repository_id = var.artifact_registry_repository
  format        = "DOCKER"
  description   = "CRM container images (backend/frontend)"

  labels = local.common_labels
}
