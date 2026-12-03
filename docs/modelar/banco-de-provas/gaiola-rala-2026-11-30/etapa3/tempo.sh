#!/bin/bash
# tempo.sh — o tempo do furgão por operação, duas execuções por lado, uma por processo e sem nada mais rodando na máquina.
#   bash tempo.sh <cópia com o friso> <cópia com o friso e a casca> <pasta de saída>
# normal e identidade (os passos envolvidos e nada juntado: o custo do protótipo) rodam na cópia com o friso; `semduas` também; `juncao` e `tirando`
# deixam vértice de duas faces e rodam na cópia com a casca. `tempo.mjs` resume.
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"
FRISO="${1:?cópia com o friso}"; CASCA="${2:?cópia com o friso e a casca}"; SAIDA="${3:?pasta de saída}"
mkdir -p "$SAIDA"
cd "$AQUI"
for k in 1 2; do
  ETAPA3_NUCLEO="$FRISO" node medir.mjs --lado=normal --saida="$SAIDA/tempo-normal-$k.json" | head -1
  ETAPA3_NUCLEO="$FRISO" node medir.mjs --lado=identidade --friso=nucleo --saida="$SAIDA/tempo-identidade-$k.json" | head -1
  ETAPA3_NUCLEO="$FRISO" node medir.mjs --lado=semduas --friso=nucleo --saida="$SAIDA/tempo-semduas-$k.json" | head -1
  ETAPA3_NUCLEO="$CASCA" node medir.mjs --lado=juncao --friso=nucleo --saida="$SAIDA/tempo-juncao-$k.json" | head -1
  ETAPA3_NUCLEO="$CASCA" node medir.mjs --lado=tirando --friso=nucleo --saida="$SAIDA/tempo-tirando-$k.json" | head -1
done
node tempo.mjs "$SAIDA" > tempo.json
cat tempo.json
