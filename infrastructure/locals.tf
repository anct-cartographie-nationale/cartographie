locals {
  is_main = var.namespace == "main"

  prefix = "cartographie-${local.is_main ? "prod" : var.namespace}"
  tags   = concat(["project:cartographie"], compact([for tag in split(",", var.TAGS) : trimspace(tag)]))

  container_namespace_name = local.is_main ? "${local.prefix}-app-container-namespace" : local.prefix
  container_name           = local.is_main ? "${local.prefix}-app-container" : var.namespace
  assets_bucket            = "${local.prefix}-app-static-assets"
  asset_prefix             = local.is_main ? var.NEXT_ASSET_PREFIX : "https://${local.assets_bucket}.s3.fr-par.scw.cloud"

  smtp_environnement = local.is_main ? {
    SMTP_HOST = "smtp-relay.brevo.com"
    SMTP_PORT = "587"
    SMTP_USER = "lesbases@anct.gouv.fr"
  } : {}

  smtp_secrets = local.is_main ? {
    SMTP_PASS = base64decode(data.scaleway_secret_version.smtp_password[0].data)
  } : {}

  sentry_environnement = local.is_main ? {
    NEXT_PUBLIC_SENTRY_DSN         = var.NEXT_PUBLIC_SENTRY_DSN
    NEXT_PUBLIC_SENTRY_ENVIRONMENT = var.NEXT_PUBLIC_SENTRY_ENVIRONMENT
  } : {}
}
