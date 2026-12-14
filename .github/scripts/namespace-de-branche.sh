#!/usr/bin/env bash
set -euo pipefail
export LC_ALL=C

branche="${1:?branche attendue}"

if [ "$branche" = main ]; then
  echo main
  exit 0
fi

slug=$(printf '%s' "$branche" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+//' | cut -c1-20 | sed -E 's/-+$//')
suffixe=$(printf '%s' "$branche" | sha256sum | cut -c1-6)

echo "${slug:+$slug-}$suffixe"
