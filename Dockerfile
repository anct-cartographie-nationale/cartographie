FROM node:24.24.0-alpine@sha256:15a7b52d570fc0d3f2a7700d7d7cbaefb5817d388bc0c93a895678c402e965a8 AS node

FROM alpine:3.23@sha256:469c9ea410b9215eaee7976ba6c0639039b444be8e5d638f7abbada189971eb2

RUN addgroup -g 1000 node && adduser -u 1000 -G node -s /bin/sh -D node

COPY --from=node /usr/local/bin/node /usr/local/bin/node

RUN apk add --no-cache \
    libatomic libstdc++ \
    nginx nginx-mod-http-geoip2 nginx-mod-http-lua nginx-mod-devel-kit lua-resty-http lua-resty-string lua5.1-cjson \
    bash gettext dumb-init && \
    mkdir -p /var/cache/nginx /var/log/nginx /etc/systemd/system

ARG CROWDSEC_VERSION=1.8.1
ARG CROWDSEC_EMPREINTE=ae64cdab8ee49534d6c36eab4ce40b5478842a4b4abfe83f7796aace569821eb
ARG BOUNCER_VERSION=1.2.3
ARG BOUNCER_EMPREINTE=2a3dceeb166b3fabb450c1c9a5ccd960d1493f5aa52677a9be2be36d6014a0bf
RUN wget -qO /tmp/crowdsec.tgz \
      "https://github.com/crowdsecurity/crowdsec/releases/download/v${CROWDSEC_VERSION}/crowdsec-release.tgz" && \
    echo "${CROWDSEC_EMPREINTE}  /tmp/crowdsec.tgz" | sha256sum -c - && \
    tar xzf /tmp/crowdsec.tgz -C /tmp && \
    cd /tmp/crowdsec-v${CROWDSEC_VERSION} && \
    bash ./wizard.sh --bininstall && \
    wget -qO /tmp/bouncer.tgz \
      "https://github.com/crowdsecurity/cs-openresty-bouncer/releases/download/v${BOUNCER_VERSION}/crowdsec-openresty-bouncer.tgz" && \
    echo "${BOUNCER_EMPREINTE}  /tmp/bouncer.tgz" | sha256sum -c - && \
    tar xzf /tmp/bouncer.tgz -C /tmp && \
    mkdir -p /usr/lib/nginx/lualib/plugins/crowdsec /var/lib/crowdsec/lua/templates /etc/crowdsec/bouncers && \
    cp /tmp/crowdsec-openresty-bouncer-v*/lua/lib/crowdsec.lua /usr/lib/nginx/lualib/ && \
    cp /tmp/crowdsec-openresty-bouncer-v*/lua/lib/plugins/crowdsec/*.lua /usr/lib/nginx/lualib/plugins/crowdsec/ && \
    cp /tmp/crowdsec-openresty-bouncer-v*/templates/*.html /var/lib/crowdsec/lua/templates/ && \
    cscli machines add -a --force 2>/dev/null && \
    cscli hub update && \
    cscli collections install crowdsecurity/nginx --force && \
    cscli collections install crowdsecurity/http-cve --force && \
    BOUNCER_KEY=$(cscli bouncers add nginx-bouncer -o raw) && \
    printf 'ENABLED=true\nAPI_URL=http://127.0.0.1:8080\nAPI_KEY=%s\nMODE=stream\nUPDATE_FREQUENCY=10\nCACHE_EXPIRATION=1\nBOUNCING_ON_TYPE=all\nFALLBACK_REMEDIATION=ban\nREQUEST_TIMEOUT=3000\nBAN_TEMPLATE_PATH=/var/lib/crowdsec/lua/templates/ban.html\nSSL_VERIFY=false\n' "$BOUNCER_KEY" > /etc/crowdsec/bouncers/crowdsec-openresty-bouncer.conf && \
    sed -i '/online_client/,/credentials_path/d' /etc/crowdsec/config.yaml && \
    rm -rf /tmp/crowdsec* /tmp/bouncer* /usr/local/lib/crowdsec/plugins /usr/local/include /usr/local/bin/cscli && \
    apk del --no-cache bash gettext

COPY infrastructure/nginx/entrypoint.sh /app/entrypoint.sh
COPY infrastructure/nginx/nginx.conf /etc/nginx/nginx.conf
COPY infrastructure/nginx/403.html /usr/share/nginx/html/403.html
COPY infrastructure/nginx/acquis.yaml /etc/crowdsec/acquis.yaml

ARG DBIP_DATE
RUN set -eu; \
    year=${DBIP_DATE%-*}; month=${DBIP_DATE#*-}; month=${month#0}; \
    prev_month=$((month - 1)); prev_year=$year; \
    if [ "$prev_month" -eq 0 ]; then prev_month=12; prev_year=$((year - 1)); fi; \
    prev=$(printf '%04d-%02d' "$prev_year" "$prev_month"); \
    ok=0; \
    for d in "$DBIP_DATE" "$prev"; do \
      for attempt in 1 2 3; do \
        echo "DB-IP Lite $d (tentative $attempt)"; \
        if wget -O /tmp/dbip-country-lite.mmdb.gz "https://download.db-ip.com/free/dbip-country-lite-$d.mmdb.gz"; then ok=1; break; fi; \
        sleep 2; \
      done; \
      [ "$ok" -eq 1 ] && break; \
    done; \
    [ "$ok" -eq 1 ]; \
    gunzip /tmp/dbip-country-lite.mmdb.gz; \
    mkdir -p /usr/share/GeoIP; \
    mv /tmp/dbip-country-lite.mmdb /usr/share/GeoIP/dbip-country-lite.mmdb

RUN chown -R node:node /var/lib/crowdsec/data /var/cache/nginx /var/lib/nginx /var/log /run/nginx && \
    chgrp -R node /etc/crowdsec && \
    chmod -R g+rX,g-w /etc/crowdsec

WORKDIR /app

COPY public ./public
COPY .next/standalone ./
RUN install -d -o node -g node .next/cache

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

USER node

EXPOSE 8000

ENTRYPOINT ["dumb-init", "--single-child", "--"]

CMD ["./entrypoint.sh"]
