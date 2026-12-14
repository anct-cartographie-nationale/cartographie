#!/usr/bin/env bash
set -euo pipefail

plan=plan.tfplan

tofu -chdir=infrastructure plan -input=false -no-color -out="$plan" "$@"

refus=$(tofu -chdir=infrastructure show -json "$plan" | jq -r '
  [
    "scaleway_container_namespace.web",
    "scaleway_container.web",
    "scaleway_registry_namespace.images[0]",
    "scaleway_object_bucket.assets"
  ] as $production
  | .variables.namespace.value as $namespace
  | .resource_changes[]?
  | .address as $adresse
  | .change.actions as $actions
  | if ($actions | any(. == "delete" or . == "forget")) then "\($adresse) : \($actions | join(", "))"
    elif $namespace == "main" and $actions == ["create"] and ($production | index($adresse)) then "\($adresse) : déjà en production, à importer et non à créer"
    else empty
    end
')

{
  echo "## Plan de l'infrastructure"
  echo
  if [ -n "$refus" ]; then
    echo "Plan refusé :"
    echo
    echo '```'
    echo "$refus"
    echo '```'
    echo
  fi
  echo '```'
  tofu -chdir=infrastructure show -no-color "$plan"
  echo '```'
} >> "${GITHUB_STEP_SUMMARY:-/dev/null}"

if [ -n "$refus" ]; then
  echo "Plan refusé :"
  echo "$refus"
  exit 1
fi

modifications=$(tofu -chdir=infrastructure show -json "$plan" | jq '[.resource_changes[]? | select(.change.actions != ["no-op"])] | length')
echo "changes=$([ "$modifications" -gt 0 ] && echo true || echo false)" >> "${GITHUB_OUTPUT:-/dev/null}"
