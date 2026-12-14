locals {
  environnement_web = {
    HOSTNAME                       = "0.0.0.0"
    NEXT_PUBLIC_APP_NAME           = var.NEXT_PUBLIC_APP_NAME
    NEXT_ASSET_PREFIX              = local.asset_prefix
    NEXT_PUBLIC_MATOMO_URL         = var.NEXT_PUBLIC_MATOMO_URL
    NEXT_PUBLIC_MATOMO_SITE_ID     = var.NEXT_PUBLIC_MATOMO_SITE_ID
    NEXT_PUBLIC_SENTRY_DSN         = var.NEXT_PUBLIC_SENTRY_DSN
    NEXT_PUBLIC_SENTRY_ENVIRONMENT = local.is_main ? var.NEXT_PUBLIC_SENTRY_ENVIRONMENT : var.namespace
    SMTP_HOST                      = nonsensitive(local.smtp.host)
    SMTP_PORT                      = nonsensitive(local.smtp.port)
    SMTP_USER                      = nonsensitive(local.smtp.user)
    CONTACT_EMAIL_TO               = "carto@inclusion-numerique.anct.gouv.fr"
    CONTACT_EMAIL_FROM             = "noreply@coop-numerique.anct.gouv.fr"
  }

  secrets_web = {
    SMTP_PASS                     = local.smtp.password
    INCLUSION_NUMERIQUE_API_TOKEN = var.INCLUSION_NUMERIQUE_API_TOKEN
    CACHE_RESET_TOKEN             = var.CACHE_RESET_TOKEN
  }
}

data "scaleway_secret_version" "smtp_password" {
  count = local.is_main ? 1 : 0

  secret_name = "${local.prefix}-app-smtp-password"
  revision    = "latest"
}

resource "scaleway_container_namespace" "web" {
  name        = "${local.prefix}-app-container-namespace"
  description = "Cartographie serverless container namespace"
  tags        = local.tags

  lifecycle {
    prevent_destroy = local.is_main
  }
}

resource "scaleway_container" "web" {
  name               = local.container_name
  description        = "Cartographie serverless container instance"
  tags               = local.tags
  namespace_id       = scaleway_container_namespace.web.id
  image              = var.WEB_CONTAINER_IMAGE
  cpu_limit          = 2240
  memory_limit_bytes = 4096000000
  min_scale          = local.is_main ? 1 : 0
  max_scale          = local.is_main ? 5 : 1
  port               = 80
  protocol           = "http1"

  environment_variables        = local.environnement_web
  secret_environment_variables = local.secrets_web

  scaling_option {
    concurrent_requests_threshold = 10
  }

  startup_probe {
    failure_threshold = 24
    interval          = "5s"
    timeout           = "2s"

    http {
      path = "/api/health"
    }
  }

  liveness_probe {
    failure_threshold = 3
    interval          = "10s"
    timeout           = "1s"

    http {
      path = "/api/health"
    }
  }

  lifecycle {
    prevent_destroy = local.is_main

    precondition {
      condition     = nonsensitive(!contains(concat(values(local.environnement_web), values(local.secrets_web)), ""))
      error_message = "Aucune variable du conteneur ne doit être vide."
    }
  }
}
