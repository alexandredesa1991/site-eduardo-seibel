#!/usr/bin/env bash
set -euo pipefail

REMOTE="${1:-origin}"
BRANCH="${2:-gh-pages}"

REMOTE_URL="$(git remote get-url "${REMOTE}")"

echo "1/3 · Verificando tipos e gerando build de produção..."
npm run lint
npm run build

echo "2/3 · Preparando pacote para a branch ${BRANCH}..."
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "${TMP_DIR}"' EXIT

cp -R dist/. "${TMP_DIR}/"
touch "${TMP_DIR}/.nojekyll"

echo "3/3 · Publicando em ${REMOTE} (${BRANCH})..."
git -C "${TMP_DIR}" init -b "${BRANCH}" >/dev/null
git -C "${TMP_DIR}" add -A
git -C "${TMP_DIR}" commit -m "Deploy GitHub Pages ($(date -u +%Y-%m-%dT%H:%M:%SZ))" >/dev/null
git -C "${TMP_DIR}" push -f "${REMOTE_URL}" "${BRANCH}:${BRANCH}"

echo "Deploy concluído na branch ${BRANCH}!"
