#!/bin/bash
source cloudflare.env

# Obtém IP
IP=$(curl -s https://ipinfo.io/ip)

# Atualiza DNS
curl -X PUT "https://api.cloudflare.com/client/v4/zones/$CF_ZONE_ID/dns_records/$CF_RECORD_ID" \
    -H "Authorization: Bearer $CF_API_TOKEN" \
    -H "Content-Type: application/json" \
    --data "{
        \"comment\": \"Updated by script\",
        \"content\": \"$IP\",
        \"name\": \"$CF_RECORD_NAME\",
        \"proxied\": false,
        \"ttl\": 120,
        \"type\": \"A\"
    }"
