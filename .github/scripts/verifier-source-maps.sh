#!/usr/bin/env bash
set -euo pipefail

JOURNAL="$1"

if ! grep -q '@sentry/nextjs - After Production Compile' "$JOURNAL"; then
  echo "::error::Sentry n'a pas traité cette construction : vérifier le secret SENTRY_AUTH_TOKEN et les variables SENTRY_*"
  exit 1
fi

if grep -q 'No source maps found' "$JOURNAL"; then
  echo "::error::Des source maps manquent à la construction : les erreurs seraient illisibles dans Sentry"
  exit 1
fi

if ! grep -q 'Successfully uploaded source maps' "$JOURNAL"; then
  echo "::warning::Les source maps n'ont pas été envoyées à Sentry : les erreurs de cette version y seront illisibles"
fi
