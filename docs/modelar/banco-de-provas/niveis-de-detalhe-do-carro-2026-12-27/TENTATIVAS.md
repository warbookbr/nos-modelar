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

## Os 19 perfis no gerador

Os 19 perfis detalhados estão [de frente](detalhados-19-frente.png), [de trás](detalhados-19-tras.png) e [de lado](detalhados-19-lado.png), cada um de uma cor, e os encontros de cada um, com a frente, a traseira, o retrovisor e a roda, em quatro folhas: [sedãs](detalhados-19-de-perto-sedas.png), [hatch, perua e picapes](detalhados-19-de-perto-hatch-perua-e-picapes.png), [SUVs e minivan](detalhados-19-de-perto-suvs-e-minivan.png) e [vans e conversíveis](detalhados-19-de-perto-vans-e-conversiveis.png). As folhas são de `node desenhar-gerador.mjs 19`.

| Hipótese | Ensaio | Resultado medido | Destino |
|---|---|---|---|
| As 2 faces finas do hatch vêm do arco de trás | os vizinhos do triângulo na malha | não vêm: a linha da porta passa deitada por cima do arco, e os 10 mm da maçaneta à linha, contados no comprimento do carro, davam a cava encostada no sulco | o recuo deixa 4 mm de lataria medidos de través na linha; só anda a maçaneta que fica junto de linha deitada, e nenhuma dos quatro aceitos |
| Trocar uma diagonal de cada vez basta para tirar a face fina de uma face plana | os 19 perfis e 174 pedidos em volta deles | 27 dos 193 saíam com face fina, contra 1 no carro simples | duas saídas novas antes de desistir: refazer as diagonais da face pela regra de Delaunay e pôr um vértice numa aresta comprida. Nenhuma move a superfície, e só o carro detalhado passa por elas, para a malha do simples não mudar |
| A linha da tampa que leva o vidro entra 4 mm no recorte dele | 0, 2, 4, 6, 8, 10 e 12 mm, por baixo do vidro | em perua, SUV e vans, um canto a 4 mm do outro na ponta de uma face de 1,7 m; com 12, some em quase todas | 12 mm; o que se vê é igual |
| No sedã alto, o canto de dentro da linha da tampa fica 1,8 mm abaixo da borda da linha de través | nivelar o canto quando a diferença é menor que 2 mm | 6 dos vizinhos dele deixaram de ter face fina | entra; o sedã aceito, com 2,1 mm, não muda |
| O escapamento de 150 mm cabe em todo carro | os vizinhos do sedã compacto | em 5 deles o tubo entrava até 1.123 mm³ na lataria, onde o fundo desce para a caixa da roda | o tubo para 5 mm antes da caixa: 0 |
| Limpadores e para-choque da frente perdem as faces finas sem mudar de forma | as mesmas saídas, com a superfície parada | 0 face fina em peça nenhuma dos 19 | entra |
| Dois carros detalhados cabem na mesma receita | sedã e picape, e dois sedãs iguais | não cabiam: todos tinham a mesma origem de faces, e o segundo saía sem parte e sem cor | a origem sai dos parâmetros do carro; dois iguais pedem outro `origemId` na segunda chamada |

| Perfil | Triângulos | Faces finas na lataria | Fora dela | Contatos medidos |
|---|---|---|---|---|
| `compacto` | 3.654 | 0 | 0 | 38 |
| `base` | 3.668 | 0 | 0 | 38 |
| `baixo` | 3.652 | 0 | 0 | 38 |
| `alto` | 3.664 | 0 | 0 | 38 |
| `grande` | 3.666 | 0 | 0 | 38 |
| `hatch` | 3.628 | 0 | 0 | 38 |
| `perua` | 3.372 | 0 | 0 | 34 |
| `picape` | 3.374 | 0 | 0 | 34 |
| `picape-estendida` | 3.430 | 0 | 0 | 34 |
| `picape-dupla` | 3.628 | 0 | 0 | 38 |
| `suv-curto` | 3.326 | 0 | 0 | 34 |
| `suv` | 3.626 | 0 | 0 | 38 |
| `suv-longo` | 3.642 | 0 | 0 | 38 |
| `minivan` | 3.728 | 0 | 0 | 38 |
| `van` | 3.678 | 0 | 0 | 38 |
| `van-furgao` | 3.564 | 0 | 0 | 38 |
| `conversivel` | 4.264 | 0 | 0 | 34 |
| `conversivel-compacto` | 4.310 | 0 | 0 | 34 |
| `roadster` | 4.078 | 0 | 0 | 34 |

Todos saem fechados, com 0 recusa e 0 achado da conferência; o menor contato tem 180 mm² e nenhum tem folga. Dos 190 pedidos em volta deles, a até 7% das medidas, 16 são recusados pelas restrições que o carro simples já tem, e 3 dos 174 construídos saem com face fina na lataria: o sedã baixo de 4.090 por 1.960 por 1.120 mm, com 1, a picape dupla de 5.120 por 1.730 por 1.570, com 2, e o SUV de 4.590 por 1.870 por 1.730, com 1.

Nos quatro que a pessoa aprovou, a superfície é a mesma: a diferença de volume de cada peça para a versão aprovada é 0, fora 14 mm³ de arredondamento na lataria da van, numa casca de um centésimo de milésimo de milímetro. Mudou só a divisão das faces planas, com o sedã em 3.668 triângulos no lugar de 3.670, a picape em 3.374 no de 3.378, a van em 3.678 no de 3.696 e o conversível em 4.264 no de 4.280.

A regra de cada perfil saiu como se queria. O hatch, a perua, os SUVs, a minivan e as duas vans levam o vidro na tampa; os cinco sedãs têm porta-malas; as três picapes ficam só com a linha da caçamba; e os três conversíveis continuam a linha que já tinham no alto. A perua, o SUV curto, a picape simples, a estendida e os conversíveis têm uma maçaneta por lado, e os outros, duas. O furgão não tem janela no lado de trás, e conserva o vidro traseiro que o furgão simples já tem.

O que ainda não está bom: no roadster e no sedã baixo o para-choque é baixo e a placa da frente encolhe de 92 mm de altura para 75 e 64; no hatch, a maçaneta de trás fica logo acima da linha deitada da porta, sobre o arco; e o que a fatia 2 já dizia continua, com a van de frente igual à do sedã, retrovisores e limpadores de um tamanho só e as linhas discretas de longe.

O estilo `detalhado` é o nome curto de `detalhe: 'detalhado'` e dá o mesmo carro. Com ele a ferramenta de aprovação guarda os hashes dos 19 como guarda os dos outros estilos, sem mudança nela.

## O aceite dos 19

A pessoa aceitou os 19 carros detalhados: "sim, aceito os 19 e pode enviar" (por: brigsd, 2026-12-27). Ela soube que a placa da frente é mais baixa no sedã baixo e no roadster, que a maçaneta de trás do hatch fica logo acima da linha da porta, que a van e o furgão repetem a frente do sedã e que as linhas do capô e da tampa quase somem de longe.

## A prova da skill com um agente novo

Um agente sem contexto fez pela skill um SUV detalhado de 4.480 por 1.830 por 1.690 mm. A medida passou de primeira, e o crítico deu nota 7, quando o gate do plano pede 8. Ele apontou três defeitos do gerador, e as imagens mostraram um quarto; nenhum deles era pego pela conferência. O sedã, o SUV e a picape estão [antes e depois das correções](prova-da-skill-antes-e-depois.png), e as folhas dos 19 perfis foram refeitas com a forma nova.

| Defeito | Causa | O que mudou | O que passa a acusá-lo |
|---|---|---|---|
| As ponteiras do escapamento encostavam no fundo sem ligação, e a ponta da frente, tampada, aparecia de frente como um disco claro | o tubo era reto e acabava debaixo do carro | o tubo dobra e sobe até a face do fundo, cortado rente a ela | `ponta à vista`: a área do tubo virada para a frente, até 15 graus; o tubo de antes, plantado, é acusado nos dois lados, e o que para a 1 mm do fundo sai como solto |
| A entrada de ar de baixo do para-choque não tinha moldura, e a borda dela lia como um risco claro | só a grade e as luzes tinham moldura | a entrada ganhou uma, rente à chapa inclinada | `sem quadro`: a parede do recorte que nenhuma moldura cobre, na grade e na entrada; sem a moldura, é acusado |
| Os limpadores tinham o pé no meio da palheta e liam como puxador | o braço era um toco perpendicular a ela | o braço nasce na moldura do pé do para-brisa, do lado da coluna, e sobe inclinado até o meio da palheta | nada: a conferência mede o contato, e a leitura fica para o crítico |
| Dois pontos pretos nos cantos de baixo do vidro traseiro do SUV | a linha da tampa abria no recorte do vidro e descobria a borda de baixo dele, de 160 a 177 mm² em hatch, minivan, perua, SUV e van; com a linha parando antes, a parede do fim dela lia como o mesmo ponto, com 160 a 174 mm² | a linha para 12 mm antes do recorte, e o fundo dela sobe até sair da chapa | `borda à vista` e `ponta da linha à vista`; hoje a primeira dá até 8 mm² e a segunda, 0 |

O limite das medidas novas é de 90 mm², porque o passo de 0,1 mm da medida deixa até 43 mm² de resto na entrada de ar dos 19.

| Perfil | Triângulos | Contatos medidos |
|---|---|---|
| `compacto` | 3.718 | 39 |
| `base` | 3.736 | 39 |
| `baixo` | 3.712 | 39 |
| `alto` | 3.728 | 39 |
| `grande` | 3.730 | 39 |
| `hatch` | 3.698 | 39 |
| `perua` | 3.442 | 35 |
| `picape` | 3.434 | 35 |
| `picape-estendida` | 3.490 | 35 |
| `picape-dupla` | 3.688 | 39 |
| `suv-curto` | 3.396 | 35 |
| `suv` | 3.688 | 39 |
| `suv-longo` | 3.708 | 39 |
| `minivan` | 3.798 | 39 |
| `van` | 3.738 | 39 |
| `van-furgao` | 3.626 | 39 |
| `conversivel` | 4.336 | 35 |
| `conversivel-compacto` | 4.382 | 35 |
| `roadster` | 4.142 | 35 |

Os 19 saem fechados, com 0 face fina, 0 recusa e 0 achado, e o menor contato tem 180 mm². Os 57 carros simples saem com o mesmo hash. De 190 pedidos em volta, a até 7% das medidas, 21 são recusados pelas restrições e 169 se constroem, sem achado. Um deles tem face fina na lataria, o sedã baixo de 4.690 por 1.900 por 1.120 mm, e outros 5 a têm nos bancos do conversível compacto ou nas rodas, que não mudaram. O maior tem 3.798 triângulos nos fechados e 4.382 nos conversíveis.

A skill mudou onde o agente travou. O trecho a copiar do modelo inclui o registro da família e os textos do `PLANO` vêm no passo em que ele se escreve. A troca da cor vale para todo carro, a chamada da bancada vem inteira, e a ficha do gerador diz que a skill dele vence o passo da receita. A família passou a dar as `partes` do `PLANO` do carro detalhado com uma vista de perto da roda, das molduras, do limpador, do retrovisor e da maçaneta, e os critérios de reprovação. O mesmo SUV, refeito fora do repositório pelos passos novos, passou na medida e recebeu as cinco vistas no pacote do crítico.

O que ainda não está bom: de frente, baixo e em diagonal, a ponta do tubo que sobe ainda aparece pequena entre as rodas do SUV; na vista de perto do pacote a peça sai em cor e as vizinhas transparentes, e a traseira não tem vista de perto, porque a do pacote olha sempre pela frente. A forma corrigida ainda não foi vista pela pessoa nem julgada por outro crítico, e a assinatura dela em `aprovacao.json` é a da forma anterior.

## A segunda prova e o aceite

Outro agente novo refez o SUV de 4.480 por 1.830 por 1.690 mm só com a skill: a medida passou de primeira, com 3.692 triângulos, e o crítico deu nota 8. Ele não apontou mais escapamento, entrada de ar nem limpador. Apontou a traseira inclinada 31 graus, que é a forma que a pessoa aprovou no SUV, a linha de baixo das portas quase colada à borda da saia, a tira de 45 mm entre a linha da porta da frente e o arco, e a linha do capô que para antes do pé do para-brisa.

A pessoa viu o antes e o depois e as folhas dos 19, soube da nota e desses pontos, e aceitou: "Sim, pode prosseguir" (por: brigsd, 2026-12-27).
