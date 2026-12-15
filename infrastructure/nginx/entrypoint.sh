#!/bin/sh

export HOSTNAME="${HOSTNAME:-0.0.0.0}"
export PORT=3000

node server.js &
NODE_PID=$!

nginx -g 'daemon off;' &
NGINX_PID=$!

crowdsec -c /etc/crowdsec/config.yaml &
CROWDSEC_PID=$!

stop() {
    nginx -s quit
    wait "$NGINX_PID"
    STATUT=$?
    kill "$CROWDSEC_PID" "$NODE_PID" 2>/dev/null
    wait "$CROWDSEC_PID" "$NODE_PID" 2>/dev/null
    exit "$STATUT"
}

trap stop TERM INT

wait $NGINX_PID
