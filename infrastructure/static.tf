resource "scaleway_object_bucket" "assets" {
  name          = local.assets_bucket
  acl           = "public-read"
  force_destroy = !local.is_main
  tags          = { for tag in toset(local.tags) : tag => tag }

  cors_rule {
    allowed_methods = ["GET", "HEAD"]
    allowed_origins = ["*"]
    max_age_seconds = 86400
  }

  lifecycle {
    prevent_destroy = local.is_main
  }
}

resource "scaleway_object_bucket_acl" "assets" {
  bucket = scaleway_object_bucket.assets.name
  acl    = "public-read"
}
