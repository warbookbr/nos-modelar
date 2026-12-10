#!/bin/sh
# Reexporta as peças do rascunho com as opções do guia v2. Uso: sh rascunho-jogo/exportar.sh
set -e
P=tools/fixtures/jogo/paleta-v2.json
x() { node tools/modelar/exportar-gltf.mjs procedural/pecas/$1/receita.js --paleta=${4:-$P} --orcamento=$3 --frente=+z --origem=chao --sem-normais=quebras --saida=entregas/jogo/$2.glb --manifesto=entregas/jogo/manifesto.json | tail -1; }
x jogo-casa-jogador casa-jogador 4000,110
x jogo-casa-jogador-fachada casa-jogador-fachada 1000,35
x jogo-casa-jogador-telhado casa-jogador-telhado 600,20
x jogo-geladeira-n1 geladeira-n1 700,25
x jogo-geladeira-n2 geladeira-n2 700,25
x jogo-geladeira-n3 geladeira-n3 700,25
x jogo-cerca-n1 cerca-n1 200,10
x jogo-cerca-canto-n1 cerca-canto-n1 80,5
x jogo-portao-n1 portao-n1 200,10
x jogo-cerca-n2 cerca-n2 200,10
x jogo-cerca-canto-n2 cerca-canto-n2 80,5
x jogo-portao-n2 portao-n2 200,10
x jogo-cerca-n3 cerca-n3 200,10
x jogo-cerca-canto-n3 cerca-canto-n3 80,5
x jogo-portao-n3 portao-n3 200,10
x jogo-carrinho-referencia carrinho-referencia 2500,70
x jogo-fogao-n1 fogao-n1 700,25
x jogo-fogao-n2 fogao-n2 700,25
x jogo-fogao-n3 fogao-n3 700,25
x jogo-cama-n1 cama-n1 700,25
x jogo-cama-n2 cama-n2 700,25
x jogo-cama-n3 cama-n3 900,30
x jogo-mesa-n1 mesa-n1 700,25
x jogo-mesa-n2 mesa-n2 700,25
x jogo-mesa-n3 mesa-n3 900,30
