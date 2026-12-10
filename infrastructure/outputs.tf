output "web_base_url" {
  value = scaleway_container.web.public_endpoint
}

output "web_container_id" {
  value = scaleway_container.web.id
}

output "web_container_image" {
  value = scaleway_container.web.image
}

output "assets_bucket" {
  value = scaleway_object_bucket.assets.name
}

output "asset_prefix" {
  value = local.asset_prefix
}
