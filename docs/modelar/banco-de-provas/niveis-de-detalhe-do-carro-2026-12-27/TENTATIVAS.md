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

## O nível 2 no gerador

A família `carro-lowpoly` ganhou a escolha `detalhe`, com `simples` por padrão e `detalhado`. O sedã, a picape, a van e o conversível detalhados estão [ao lado dos de hoje](quatro-detalhados.png) e [de perto](quatro-detalhados-de-perto.png), e [o sedã do desenho está ao lado do sedã do gerador](seda-do-desenho-e-do-gerador.png). As imagens são de `desenhar-gerador.mjs`, com a página de `folha.mjs`. Quem mede contato, simetria e alinhamento é a conferência `conferencia-do-detalhado.js`, na pasta da família.

| Hipótese | Ensaio | Resultado medido | Destino |
|---|---|---|---|
| A linha da tampa do sedã é a do desenho, a cavalo da dobra da face de trás | a mesma posição no gerador | 4 faces finas: a parede do sulco deixava uma aresta de 4 mm no fim de faces de um metro | a linha desceu 4 mm, com a borda de cima na dobra: 0 face fina |
| A linha que atravessa a frente cabe em 10 mm em todo carro | picape, de 1.708 mm de linha, e van, de 1.776 | 6 e 7 faces finas | a largura e o fundo crescem com o carro: 10 mm no sedã, 11 na picape e 11,4 na van |
| Na van a borda do capô segue a mesma reta da seção, descida com o ombro | a distância da linha até a quina, medida na malha | variava de 40,7 a 48,6 mm, e a imagem não o mostrava | a linha passou a sair do plano que corta o ombro: de 39,9 a 41,0 mm |
| O braço do limpador apoia na moldura do para-brisa, de 50 mm | a área de contato no conversível | solto por 0,7 mm: a moldura de baixo dele tem 23 mm | o braço sai da moldura de cada carro |
| A roda do desenho perde triângulos sem mudar a forma | 15 lados no aro, três por raio, e os cinco raios num contorno só com o miolo | de 398 para 342 triângulos por roda, e de 5 a 7 faces finas para nenhuma | entra |
| A linha do capô some de longe por receber luz no fundo | o quanto a linha escurece a chapa em volta, na imagem inteira de frente do sedã | a do capô, 15%, e a das portas, 5%, na mesma largura; de perto, 24% e 11% | é só a câmera: 8 mm dão 1,2 ponto da imagem inteira, e nenhuma linha foi alargada; 2 pontos pediriam 14 mm, nas portas também |
| A conferência acusa a cava de uma maçaneta em cima da linha da porta | defeito plantado | a primeira versão não acusava, porque o nome da cava tinha a inicial minúscula | nome corrigido, e o defeito plantado ficou no teste |

Os quatro saem fechados, com 0 face fina na lataria, 0 recusa e 0 achado, com 38 contatos medidos no sedã e na van e 34 na picape e no conversível, o menor de 180 mm². Os 57 carros de hoje saem com o mesmo hash.

| Triângulos por grupo | Sedã | Picape | Van | Conversível |
|---|---|---|---|---|
| Lataria | 1.304 | 1.070 | 1.290 | 916 |
| Rodas | 1.368 | 1.368 | 1.384 | 1.376 |
| Vidros | 88 | 56 | 96 | 12 |
| Luzes, grade e entrada de ar | 388 | 388 | 388 | 388 |
| Para-choques | 56 | 56 | 56 | 56 |
| Retrovisores | 204 | 204 | 204 | 204 |
| Escapamento | 120 | 120 | 120 | 120 |
| Limpadores | 70 | 68 | 86 | 84 |
| Maçanetas | 48 | 24 | 48 | 24 |
| Placas | 24 | 24 | 24 | 24 |
| Interior e capota | | | | 1.076 |
| Total | 3.670 | 3.378 | 3.696 | 4.280 |

O teto aceito é o do sedã, de 4.000; o dos outros três a pessoa ainda não fixou.

Os outros 15 perfis também se constroem no nível novo, de 3.330 triângulos no `suv-curto` a 4.314 no `conversivel-compacto`, todos fechados, sem defeito da conferência e sem face fina, menos o `hatch`, com 2 ao lado do arco de trás. Em 40 pedidos em volta dos quatro, a até 7% das medidas, 3 são recusados pelas restrições que o carro simples já tem, e 2 dos 37 construídos saem com face fina: a van de 5.060 por 1.950 por 1.880 mm, com 3, e o conversível de 4.710 por 1.680 por 1.350 mm, com 2.

O que a conferência não mede: se a peça está no lugar certo do carro, se a forma agrada e se a linha se enxerga de longe. O que ainda não está bom: há faces finas fora da lataria, de 3 a 6 em cada limpador e 2 no para-choque da frente do sedã e do conversível; os retrovisores, os limpadores e as placas têm o mesmo tamanho em todo carro; a van repete a grade e o para-choque do sedã; e, no conversível, o interior sozinho leva 1.076 triângulos.

## O aceite dos quatro

A pessoa aprovou os quatro e os tetos de 4.000 triângulos nos carros fechados e 4.500 nos conversíveis: "sim, aprovo os quatro e pode levar aos outros 15" (por: brigsd, 2026-12-27). Ela soube que as linhas do capô e da tampa seguem discretas de longe, com a largura das portas, que a van repete a frente do sedã e que limpadores e para-choque da frente têm faces finas.
