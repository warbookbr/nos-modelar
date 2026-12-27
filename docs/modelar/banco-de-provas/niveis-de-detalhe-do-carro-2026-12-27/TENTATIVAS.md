# Tentativas: o mesmo carro em mais de um nível de detalhe

O [plano](../../planos/2026-12-27-niveis-de-detalhe-do-carro.md) começa pelo desenho do sedã em três níveis, o de hoje e dois mais detalhados. A pessoa aprovou: "sim, pode abrir o plano e começar pelos desenhos do sedã" (por: brigsd, 2026-12-27).

## Os desenhos

Os [três níveis lado a lado](tres-niveis.png) e os [três de perto](tres-niveis-de-perto.png). O carro é o sedã de base, de 4.120 por 1.650 por 1.420 mm; a largura não conta os retrovisores, que passam 175 mm de cada lado. O desenho é de `carro.mjs`, as imagens, de `desenhar.mjs`, e as medidas, de `medir.mjs`; nada disso entra na família nem no acervo.

## As tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
|---|---|---|---|
| As peças novas cabem sem mudar a forma aprovada | nível 2, silhueta de lado, de frente e de cima contra a do nível 1 | acima das rodas, 0,0 cm² de diferença; embaixo muda só o contorno das rodas e dos arcos, que têm mais lados; fora dela saem os retrovisores, os limpadores (até 10 mm) e o escapamento, que não passa do comprimento | entra no desenho |
| Cada peça nova encosta numa linha do carro | a área de contato de cada peça com o apoio dela e o volume comum entre todos os pares | nível 2 com 37 contatos e nível 3 com 63, nenhum solto; 0 volume comum, menos os 8 mm em que os comandos entram no painel, como no conversível; o retrovisor deslocado 5 mm de propósito foi acusado solto e enterrado | a medida vira conferência na fatia 2 |
| A maçaneta e a placa cabem rentes | cavidade na porta, no para-choque e na tampa, com a peça dentro | largura e comprimento iguais aos de hoje; a maçaneta encosta 180 mm² em cada ponta | entra no desenho |
| As linhas do capô e da tampa seguem o sulco das portas | sulco de 8 por 10 mm, a 45 mm da borda do capô e da tampa, saindo do pé dos vidros | a linha de través na frente, de 1,5 m, saía com 2 faces finas a mais; com 10 mm de largura, 4 na lataria inteira | 10 mm na de través; as 4 ficam para a fatia 2 |
| A entrada de ar cabe na barra do para-choque | a barra tem 130 mm de altura e já leva a placa, de 92 | com a cavidade da placa sobram 22 mm dos 130 | foi para a chapa inclinada logo abaixo, da largura da grade |
| A roda com raios custa pouco | cinco raios, 16 lados, em duas construções | 512 triângulos por roda com os raios soltos do fundo, 398 com eles apoiados nele; a de hoje tem 164 | a segunda; é o grupo mais caro dos dois níveis |
| As quinas da lataria aceitam raio pequeno | `ensaiar-quinas.mjs`, de 15 e 30 mm, quina por quina | a cabine inteira aceita 30 mm quando começa no pé dela, com 96 triângulos e a silhueta 1,5 mm para dentro de lado; os cantos da frente aceitam no corpo sozinho; as bordas do capô são recusadas em qualquer raio, e os cantos de trás também, no trecho pedido, que pega o fundo inclinado | só a cabine, no nível 3 |
| O `raioDosCantos` do brinquedo serve ao sedã | o parâmetro em 20 a 60 mm, sem a restrição que o barra no estilo atual | fecha, com 0 face fina de 40 para cima, mas tira o chanfro do ombro e muda 657 cm² da silhueta de lado | fora: muda a forma aprovada |
| O interior do conversível cabe no sedã fechado | as mesmas peças, com o banco de trás de 1.010 mm nos ombros e 1.170 no apoio de cabeça | 1.020 triângulos, sem tocar vidro nem lataria | entra no nível 3 |

## Quanto custa cada grupo, em triângulos

| Grupo | Nível 1 | Nível 2 | Nível 3 |
|---|---|---|---|
| Lataria, com os sulcos, as cavidades e os arcos | 942 | 1.334 | 1.512 |
| Rodas | 656 | 1.592 | 1.592 |
| Vidros | 88 | 88 | 88 |
| Faróis e grade | 52 | 200 | 344 |
| Lanternas | 40 | 136 | 232 |
| Para-choques | 40 | 56 | 56 |
| Entrada de ar | | 36 | 36 |
| Retrovisores | | 204 | 204 |
| Escapamento | | 120 | 120 |
| Limpadores | | 84 | 84 |
| Maçanetas | | 48 | 48 |
| Placas | | 24 | 24 |
| Interior | | | 1.020 |
| Total | 1.818 | 3.922 | 5.360 |

Na lataria, o arco de 16 lados custa 88 dos 392 a mais do nível 2.

## O que ainda não está bom

- As faces finas: 4 na lataria do nível 2 e 12 na do nível 3, e outras nas rodas (5 a 7 cada), nos limpadores (4 cada), no para-choque da frente (2) e no banco de trás (4). O gate do plano pede 0 na lataria.
- No nível 3, a cabine arredondada pousa num corpo de quinas vivas, e a diferença quase não se vê.
- As linhas do capô e da tampa, da cor da lataria, somem de longe, como as das portas.
- A lanterna do nível 3, com três cores numa peça de 265 mm, fica apertada.

## O que cada nível pede do gerador para os 19 perfis

O nível 2 pede uma camada de detalhes a mais, ancorada no esqueleto, e regras onde os perfis diferem: a linha da tampa muda em hatch, perua, SUV e van, em que a face de trás leva o vidro, e na picape, que já tem a linha dela; a placa de trás precisa de largura livre entre as lanternas; as portas são duas ou quatro; e o retrovisor segue o canto da frente da janela. As luzes passam de chapa a moldura com lente. A roda ganha uma opção de `aro` com raios.

O nível 3 pede tudo isso, mais o interior separado do conversível, com o número de bancos e a altura de trás por perfil, o vão tirado de uma cabine fechada, a carga da van-furgão sem bancos, material transparente nas receitas e as quinas da cabine nos tetos que os perfis têm.

## A escolha

A pessoa viu os três níveis e escolheu o 2, com teto de 4.000 triângulos no sedã e o do conversível a decidir com os carros prontos: "sim, aprovo o nível 2 e pode construir os quatro" (por: brigsd, 2026-12-27). Ela soube das linhas que somem de longe, do peso das rodas e das 4 faces finas.
