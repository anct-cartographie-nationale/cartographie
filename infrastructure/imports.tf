locals {
  imports = var.import_ids == null ? {} : {
    container_namespace = "fr-par/${var.import_ids.container_namespace}"
    container           = "fr-par/${var.import_ids.container}"
    registry_namespace  = "fr-par/${var.import_ids.registry_namespace}"
    bucket              = "fr-par/${local.assets_bucket}"
    bucket_acl          = "fr-par/${local.assets_bucket}/public-read"
  }
}

import {
  for_each = toset(compact([lookup(local.imports, "container_namespace", "")]))
  to       = scaleway_container_namespace.web
  id       = each.value
}

import {
  for_each = toset(compact([lookup(local.imports, "container", "")]))
  to       = scaleway_container.web
  id       = each.value
}

import {
  for_each = toset(compact([lookup(local.imports, "registry_namespace", "")]))
  to       = scaleway_registry_namespace.images[0]
  id       = each.value
}

import {
  for_each = toset(compact([lookup(local.imports, "bucket", "")]))
  to       = scaleway_object_bucket.assets
  id       = each.value
}

import {
  for_each = toset(compact([lookup(local.imports, "bucket_acl", "")]))
  to       = scaleway_object_bucket_acl.assets
  id       = each.value
}
