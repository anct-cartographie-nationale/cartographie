locals {
  is_main = var.namespace == "main"

  prefix = "cartographie-${local.is_main ? "prod" : var.namespace}"
  tags   = concat(["project:cartographie"], compact([for tag in split(",", var.TAGS) : trimspace(tag)]))

  container_name = local.is_main ? "${local.prefix}-app-container" : var.namespace
  assets_bucket  = "${local.prefix}-app-static-assets"
  asset_prefix   = local.is_main ? var.NEXT_ASSET_PREFIX : "https://${local.assets_bucket}.s3.fr-par.scw.cloud"

  smtp = local.is_main ? {
    host     = "smtp-relay.brevo.com"
    port     = "587"
    user     = "lesbases@anct.gouv.fr"
    password = base64decode(data.scaleway_secret_version.smtp_password[0].data)
    } : {
    host     = var.SMTP_PREVIEW_HOST
    port     = var.SMTP_PREVIEW_PORT
    user     = var.SMTP_PREVIEW_USERNAME
    password = var.SMTP_PREVIEW_PASSWORD
  }
}
