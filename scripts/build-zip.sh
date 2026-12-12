#!/usr/bin/env bash
set -euo pipefail

OUT_NAME="${1:-site-eduardo-seibel-deploy.zip}"

echo "1/3 · Verificando tipos TypeScript..."
npm run lint

echo "2/3 · Gerando build de produção (dist/)..."
npm run build

echo "3/3 · Empacotando dist/ em ${OUT_NAME}..."
rm -f "${OUT_NAME}"
(cd dist && zip -rq "../${OUT_NAME}" .)

echo "Pronto! Arquivo gerado: ${OUT_NAME}"
ls -lh "${OUT_NAME}"
