variable "namespace" {
  type = string

  validation {
    condition     = can(regex("^[a-z0-9]([a-z0-9-]{0,30}[a-z0-9])?$", var.namespace)) && var.namespace != "prod"
    error_message = "Le namespace vaut main pour la production, sinon au plus 32 minuscules, chiffres ou tirets ; prod est refusé, il donnerait à une preview les noms de la production."
  }
}

variable "SCW_PROJECT_ID" {
  type = string
}

variable "WEB_CONTAINER_IMAGE" {
  type = string
}

variable "TAGS" {
  type = string
}

variable "NEXT_PUBLIC_APP_NAME" {
  type = string
}

variable "NEXT_ASSET_PREFIX" {
  type = string
}

variable "NEXT_PUBLIC_MATOMO_URL" {
  type = string
}

variable "NEXT_PUBLIC_MATOMO_SITE_ID" {
  type = string
}

variable "NEXT_PUBLIC_SENTRY_DSN" {
  type = string
}

variable "NEXT_PUBLIC_SENTRY_ENVIRONMENT" {
  type = string
}

variable "INCLUSION_NUMERIQUE_API_TOKEN" {
  type      = string
  sensitive = true
}

variable "CACHE_RESET_TOKEN" {
  type      = string
  sensitive = true
}

variable "SMTP_PREVIEW_HOST" {
  type    = string
  default = ""
}

variable "SMTP_PREVIEW_PORT" {
  type    = string
  default = "1025"
}

variable "SMTP_PREVIEW_USERNAME" {
  type    = string
  default = ""
}

variable "SMTP_PREVIEW_PASSWORD" {
  type      = string
  sensitive = true
  default   = ""
}
