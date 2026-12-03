#!/bin/bash
# copia-do-nucleo.sh — monta, FORA do repositório, a cópia do núcleo em que o ensaio da etapa 3 roda. O repositório não muda.
#   bash copia-do-nucleo.sh <pasta de destino> [--sem-ensaio | --com-casca]
# A cópia leva procedural/, src/, tools/, modulos/ e package.json, com node_modules por atalho, e recebe `nucleo-etapa3.patch` (o friso que lê a
# pele guardada da chapa juntada). Com --com-casca recebe também `nucleo-etapa3-casca.patch` (a conferência de casca da booleana que aceita o
# vértice de duas faces declarado pela junção), que só as variantes que DEIXAM vértice de duas faces precisam (`juncao` e `tirando`).
# Os scripts desta pasta medem a cópia com ETAPA3_NUCLEO=<pasta>.
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"
RAIZ="$(cd "$AQUI/../../../../.." && pwd)"
DESTINO="${1:?diga a pasta de destino}"
rm -rf "$DESTINO"
mkdir -p "$DESTINO"
cp -r "$RAIZ/procedural" "$RAIZ/src" "$RAIZ/tools" "$RAIZ/modulos" "$RAIZ/package.json" "$DESTINO/"
# node_modules: o da raiz, ou o da pasta acima mais próxima (a cópia de trabalho do git não tem o seu)
MODULOS="$RAIZ"; while [ ! -d "$MODULOS/node_modules" ] && [ "$MODULOS" != "/" ]; do MODULOS="$(dirname "$MODULOS")"; done
ln -s "$MODULOS/node_modules" "$DESTINO/node_modules"
if [ "${2:-}" != "--sem-ensaio" ]; then (cd "$DESTINO" && patch -p1 --no-backup-if-mismatch < "$AQUI/nucleo-etapa3.patch"); fi
if [ "${2:-}" = "--com-casca" ]; then (cd "$DESTINO" && patch -p1 --no-backup-if-mismatch < "$AQUI/nucleo-etapa3-casca.patch"); fi
echo "cópia em $DESTINO"
