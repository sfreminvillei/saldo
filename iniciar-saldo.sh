#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
url='http://localhost:4173/'

if curl --silent --fail --max-time 2 "$url" | grep -F '<title>SALDO' >/dev/null; then
  firefox --new-tab "$url" >/dev/null 2>&1 &
  exit 0
fi

if curl --silent --fail --max-time 2 "$url" >/dev/null; then
  echo 'El puerto 4173 ya está ocupado por otra aplicación.' >&2
  exit 1
fi

node src/dev-server.js &
server_pid=$!
trap 'kill "$server_pid" 2>/dev/null || true' EXIT

for attempt in {1..30}; do
  if curl --silent --fail --max-time 1 "$url" | grep -F '<title>SALDO' >/dev/null; then
    break
  fi
  sleep 0.2
done

if ! curl --silent --fail --max-time 2 "$url" | grep -F '<title>SALDO' >/dev/null; then
  echo 'SALDO no pudo iniciar el servidor local.' >&2
  exit 1
fi

firefox --new-tab "$url" >/dev/null 2>&1 &
echo "SALDO está abierto en $url. Cerrá esta terminal para detener el servidor."
wait "$server_pid"
