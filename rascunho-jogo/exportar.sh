#!/bin/sh
# Reexporta as peças do rascunho com as opções do guia v2. Uso: sh rascunho-jogo/exportar.sh
set -e
P=tools/fixtures/jogo/paleta-v2.json
x() { node tools/modelar/exportar-gltf.mjs procedural/pecas/$1/receita.js --paleta=${4:-$P} --orcamento=$3 --frente=+z --origem=chao --sem-normais=quebras --saida=entregas/jogo/$2.glb --manifesto=entregas/jogo/manifesto.json | tail -1; }
x jogo-casa-jogador casa-jogador 4000,110
x jogo-casa-jogador-fachada casa-jogador-fachada 1000,35
x jogo-casa-jogador-telhado casa-jogador-telhado 600,20
x jogo-janela-n1 janela-n1 300,12
x jogo-janela-pequena-n1 janela-pequena-n1 300,12
x jogo-porta-n1 porta-n1 400,15
x jogo-janela-n2 janela-n2 300,12
x jogo-janela-pequena-n2 janela-pequena-n2 300,12
x jogo-porta-n2 porta-n2 400,15
x jogo-janela-n3 janela-n3 300,12
x jogo-janela-pequena-n3 janela-pequena-n3 300,12
x jogo-porta-n3 porta-n3 400,15
x jogo-geladeira-n1 geladeira-n1 700,25
x jogo-geladeira-n2 geladeira-n2 700,25
x jogo-geladeira-n3 geladeira-n3 700,25
x jogo-cerca-n1 cerca-n1 300,14
x jogo-cerca-canto-n1 cerca-canto-n1 100,6
x jogo-portao-n1 portao-n1 300,14
x jogo-cerca-n2 cerca-n2 300,14
x jogo-cerca-canto-n2 cerca-canto-n2 100,6
x jogo-portao-n2 portao-n2 300,14
x jogo-cerca-n3 cerca-n3 300,14
x jogo-cerca-canto-n3 cerca-canto-n3 100,6
x jogo-portao-n3 portao-n3 300,14
x jogo-carrinho-referencia carrinho-referencia 2500,70
x jogo-vizinha-simples vizinha-simples 1000,35
x jogo-vizinha-chique-1 vizinha-chique-1 2000,60
x jogo-vizinha-chique-2 vizinha-chique-2 2000,60
x jogo-patio patio 300,12
x jogo-caminho caminho 300,12
x jogo-canteiro-vazio canteiro-vazio 400,15
x jogo-canteiro-horta canteiro-horta 400,15
x jogo-calcada calcada 100,6
x jogo-rua rua 100,6
x jogo-carro-n1 carro-n1 4500,110
x jogo-carro-n2 carro-n2 4500,110
x jogo-carro-n3 carro-n3 4500,110
x jogo-arvore arvore 400,15
x jogo-arbusto arbusto 150,7
x jogo-fogao-n1 fogao-n1 700,25
x jogo-fogao-n2 fogao-n2 700,25
x jogo-fogao-n3 fogao-n3 700,25
x jogo-cama-n1 cama-n1 700,25
x jogo-cama-n2 cama-n2 700,25
x jogo-cama-n3 cama-n3 900,30
x jogo-mesa-n1 mesa-n1 700,25
x jogo-mesa-n2 mesa-n2 700,25
x jogo-mesa-n3 mesa-n3 900,30
