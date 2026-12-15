#!/bin/bash

export HOSTNAME="${HOSTNAME:-0.0.0.0}"
export PORT=3000

ATTENTE_MAXIMALE_EN_S=20

arreter() {
    STATUT=$1
    trap '' TERM INT
    kill -QUIT "$NGINX_PID" 2>/dev/null
    (sleep "$ATTENTE_MAXIMALE_EN_S" && kill -TERM "$NGINX_PID" 2>/dev/null) &
    wait "$NGINX_PID" 2>/dev/null
    kill "$CROWDSEC_PID" "$NODE_PID" 2>/dev/null
    wait "$CROWDSEC_PID" "$NODE_PID" 2>/dev/null
    exit "$STATUT"
}

node server.js &
NODE_PID=$!

nginx -g 'daemon off;' &
NGINX_PID=$!

crowdsec -c /etc/crowdsec/config.yaml &
CROWDSEC_PID=$!

trap 'arreter 0' TERM INT

wait -n
echo '{"level":"error","msg":"Un processus du conteneur s’est arrêté : arrêt du conteneur"}' >&2
arreter 1
