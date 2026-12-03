#!/usr/bin/env bash
# Falha (saída 1) se algum termo proibido aparecer em docs/, skills/ ou README.md.
cd "$(dirname "$0")/.." || exit 2

termos=(
  'installationKeyHash'
  'prote[cç][aã]o contra c[oó]pia'
  'configura[cç][aã]o protegida'
  'PRIVATE KEY-----'
  'hecaton-web'
  'soociall-produto'
  'amazonaws\.com'
  'dynamodb'
  '_tokens\.scss'
  'gerar-icones'
)
padrao=$(IFS='|'; echo "${termos[*]}")

alvos=()
for alvo in docs skills README.md; do
  [ -e "$alvo" ] && alvos+=("$alvo")
done

achados=$(grep -rniE "$padrao" "${alvos[@]}" \
  --exclude-dir=node_modules --exclude-dir=maven \
  --exclude-dir=cache --exclude-dir=dist -I | cut -d: -f1,2)

if [ -n "$achados" ]; then
  echo "Termo proibido encontrado em:"
  echo "$achados"
  exit 1
fi
echo "Nenhum termo proibido encontrado."
