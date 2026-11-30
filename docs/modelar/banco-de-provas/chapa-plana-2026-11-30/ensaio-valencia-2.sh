#!/bin/bash
# ensaio-valencia-2.sh — repete a medida numa CÓPIA fora do repositório em que a conferência de casca da booleana aceita o vértice de duas faces.
# O repositório não muda: a cópia vai para uma pasta temporária, com a única alteração de `lista.length < 3` para `< 2` em `cascaAberta`
# (procedural/nucleo/operacoes/booleanas.js), e o resultado volta como resultados-conferencia-aceita-valencia-2.json.
#   bash docs/modelar/banco-de-provas/chapa-plana-2026-11-30/ensaio-valencia-2.sh
set -euo pipefail
RAIZ="$(cd "$(dirname "$0")/../../../.." && pwd)"
PASTA="$(dirname "$0")"; PASTA="$(cd "$PASTA" && pwd)"
COPIA="$(mktemp -d)"
mkdir -p "$COPIA/docs/modelar/banco-de-provas"
cp -r "$RAIZ/procedural" "$RAIZ/src" "$RAIZ/tools" "$RAIZ/modulos" "$RAIZ/package.json" "$COPIA/"
cp -r "$PASTA" "$COPIA/docs/modelar/banco-de-provas/"
ln -s "$RAIZ/node_modules" "$COPIA/node_modules"
ARQ="$COPIA/procedural/nucleo/operacoes/booleanas.js"
sed -i 's/if (prox.size !== lista.length || lista.length < 3) { naoManifold++/if (prox.size !== lista.length || lista.length < 2) { naoManifold++/' "$ARQ"
grep -q 'lista.length < 2' "$ARQ" || { echo "a linha de cascaAberta mudou: ajuste o sed deste script"; exit 1; }
node "$COPIA/docs/modelar/banco-de-provas/chapa-plana-2026-11-30/medir.mjs" --tudo --lados=juncao,transicao,tirando --contar=juncao,transicao,tirando --saida=resultados-conferencia-aceita-valencia-2.json
cp "$COPIA/docs/modelar/banco-de-provas/chapa-plana-2026-11-30/resultados-conferencia-aceita-valencia-2.json" "$PASTA/"
echo "pronto; a cópia ficou em $COPIA"
