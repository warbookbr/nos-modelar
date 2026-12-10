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
x jogo-cerca cerca 200,10
x jogo-cerca-canto cerca-canto 80,5
x jogo-portao portao 200,10
x jogo-carrinho-referencia carrinho-referencia 2500,70 rascunho-jogo/paleta-v2-referencia.json
x jogo-carrinho-adulto carrinho-adulto 2500,70
