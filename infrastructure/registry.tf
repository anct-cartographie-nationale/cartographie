resource "scaleway_registry_namespace" "images" {
  count = local.is_main ? 1 : 0

  name        = "${local.prefix}-app-image-registry-namespace"
  description = "Cartographie container registry"
  is_public   = false

  lifecycle {
    prevent_destroy = true
  }
}
