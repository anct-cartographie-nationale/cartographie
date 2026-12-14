#!/usr/bin/env bash
set -euo pipefail

API=https://api.scaleway.com/registry/v1/regions/fr-par
REGISTRE=cartographie-prod-app-image-registry-namespace
TAGS_GARDES=10

image_deployee="${1:?image déployée attendue}"
appliquer="${2:-}"

api() {
  curl --fail --silent --show-error -H "X-Auth-Token: $SCW_SECRET_KEY" "$@"
}

toutes_les_pages() {
  local adresse="$1" cle="$2" page=1 lot
  while :; do
    lot=$(api "$adresse&page_size=100&page=$page" | jq -c ".$cle[]")
    [ -z "$lot" ] && break
    echo "$lot"
    page=$((page + 1))
  done
}

supprimer() {
  local quoi="$1" adresse="$2"
  if [ "$appliquer" = --appliquer ]; then
    api -X DELETE "$adresse" > /dev/null
    echo "Supprimé : $quoi"
  else
    echo "À supprimer : $quoi"
  fi
}

registre=$(api "$API/namespaces?name=$REGISTRE" | jq -r --arg nom "$REGISTRE" '.namespaces[] | select(.name == $nom) | .id')
[ -n "$registre" ] || { echo "Registre $REGISTRE introuvable"; exit 1; }

images=$(toutes_les_pages "$API/images?namespace_id=$registre" images)
tag_deploye="${image_deployee##*:}"

production=$(echo "$images" | jq -r 'select(.name == "cartographie") | .id')
[ -n "$production" ] || { echo "Image cartographie introuvable"; exit 1; }

toutes_les_pages "$API/images/$production/tags?order_by=created_at_desc" tags |
  jq -r '[.id, .name] | @tsv' |
  tail -n +$((TAGS_GARDES + 1)) |
  while IFS=$'\t' read -r id nom; do
    case "$nom" in
      latest | "$tag_deploye") ;;
      *) supprimer "cartographie:$nom" "$API/tags/$id" ;;
    esac
  done

previews_ouvertes=$(gh pr list --repo "$GITHUB_REPOSITORY" --state open --label preview --json headRefName --jq '.[].headRefName' |
  while read -r branche; do echo "cartographie-$(.github/scripts/namespace-de-branche.sh "$branche")"; done)

echo "$images" | jq -r 'select(.name | startswith("cartographie-")) | [.id, .name] | @tsv' |
  while IFS=$'\t' read -r id nom; do
    if ! grep -qxF "$nom" <<< "$previews_ouvertes"; then
      supprimer "$nom" "$API/images/$id"
    fi
  done
