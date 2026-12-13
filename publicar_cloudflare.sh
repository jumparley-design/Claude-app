#!/usr/bin/env bash
# Publica la carpeta publicar/ en Cloudflare Pages (proyecto thebrothershub -> https://thebrothershub.pages.dev)
# Requiere CLOUDFLARE_API_TOKEN (permiso: Cloudflare Pages Edit) y CLOUDFLARE_ACCOUNT_ID en el entorno. Nunca guardes el token en el repositorio.
set -euo pipefail
cd "$(dirname "$0")"
python3 build_publicar.py
WRANGLER_SEND_METRICS=false npx -y wrangler@4 pages deploy publicar --project-name thebrothershub --branch main --commit-dirty=true
