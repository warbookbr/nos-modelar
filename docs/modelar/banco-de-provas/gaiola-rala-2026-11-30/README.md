# Gaiola rala na origem: a medida da fatia 1

Medido em 2026-11-30 sobre o `furgao-realista` (261.195 faces e 518.520 triângulos), para o plano `docs/modelar/planos/2026-11-30-gaiola-rala-na-origem.md`. Nada mudou no núcleo nem na receita: o redutor (`tools/modelar/reduzir-malha.mjs`) e a conferência independente (`docs/modelar/banco-de-provas/reduzir-poligonos-2026-11-27/conferir-reducao.mjs`) são a régua, e a raleação é um protótipo que troca a gaiola do passo da chapa nos argumentos do passo, em memória.

## O que a medida diz

A parada do plano dispara pelas duas condições. A faixa de 150 a 250 mil triângulos não fecha com o redutor sozinho nem na maior tolerância pedida: a 0,5 mm e 10° o furgão tem 268.928 triângulos, 18.928 acima do teto, e os para-choques valem 29.012 deles. E a raleação da gaiola, no formato que o plano descreve, tira 15 a 19% das faces da chapa e 5,5 a 7,3% dos triângulos do furgão (487.822, 480.612 e 489.888 triângulos), longe dos 62% que o redutor tira da carroceria a 0,5 mm; além disso, depois dos passos seguintes a conferência independente do furgão inteiro acha desvio de 4,8 a 8,2 mm na carroceria e na grade, por causa de faces com canto alinhado que a raleação deixa. A raleação não pede nada ao núcleo para terminar um anel (o passo `subdivisao` aceita o polígono de cinco cantos com um canto reto), mas pede mudar a abertura por contorno e a booleana para tratarem polígono com canto alinhado.

## 1. O orçamento por parte, em três tolerâncias

O redutor roda sobre a malha pronta do furgão (`orcamento.mjs`, uma tolerância por execução); a conferência independente mede cada parte nos dois sentidos. Triângulos por parte (desvio máximo medido pela conferência, entre parênteses):

| parte | original | 0,05 mm e 2° | 0,2 mm e 5° | 0,5 mm e 10° |
| --- | --- | --- | --- | --- |
| carroceria | 201.962 | 96.154 (0,0446 mm) | 87.086 (0,1836 mm) | 76.666 (0,4676 mm) |
| parachoqueDianteiro | 26.256 | 22.560 (0,0328 mm) | 19.966 (0,1296 mm) | 17.322 (0,3306 mm) |
| parachoqueTraseiro | 19.480 | 15.368 (0,0267 mm) | 13.362 (0,1295 mm) | 11.690 (0,3236 mm) |
| saiaPresaEsquerda | 9.992 | 8.102 | 6.616 | 5.660 |
| vidroParaBrisa | 9.408 | 3.578 | 2.154 | 910 |
| saiaPresaDireita | 9.216 | 7.634 | 6.264 | 5.352 |
| refletorLanternaDireita e Esquerda | 7.912 cada | 7.778 e 7.776 | 7.326 e 7.334 | 5.914 e 5.930 |
| refletorLuzDeCantoDireita e Esquerda | 7.344 cada | 6.204 e 6.210 | 3.448 e 3.462 | 1.368 e 1.392 |
| molduraArcoTraseiroDireito e Esquerdo | 7.256 cada | 6.616 e 6.620 | 4.948 e 4.952 | 3.558 e 3.564 |
| pneus (quatro) | 6.720 cada | 6.720 (sem redução) | 6.720 (sem redução) | 6.050 |
| outras 113 partes | 183.742 | 158.090 | 139.270 | 117.502 |
| total | 518.520 | 366.130 | 319.628 | 268.928 |

Acima do teto de 250 mil: 116.130 triângulos a 0,05 mm e 2°, 69.628 a 0,2 mm e 5° e 18.928 a 0,5 mm e 10°. Acima do piso de 150 mil, o furgão está nas três (o piso não incomoda). Os para-choques somam 45.736 triângulos e ficam em 37.928, 33.328 e 29.012; sem eles a 0,5 mm o total seria 239.916, dentro da faixa, e é a única parte que, sozinha, fecha a conta (a carroceria já está em 76.666 e as outras 113 partes em 117.502). O tempo do redutor foi de 69 s, 116 s e 171 s, e o da conferência de 241 s, 373 s e 438 s.

A conferência independente confirma só a primeira tolerância inteira. A 0,05 mm e 2°: desvio máximo 0,0484 mm, normal máxima 1,00°, casca fechada, `ok`. A 0,2 mm e 5°: desvio máximo 0,1836 mm, mas a normal chega a 90° na parte `grade` (0,1249 mm de desvio), e a conferência não aprova. A 0,5 mm e 10°: desvio máximo 0,4676 mm, normal de 90° em `grade` e de 89,25° em `molduraArcoTraseiroEsquerdo`, também não aprovada. Nas três, as 127 partes ficam fechadas, sem aresta de mais de duas faces e sem triângulo invertido. As duas partes que reprovam a normal são a grade e uma moldura de arco, peças de parede fina, onde o triângulo mais perto pode ser o da parede de trás; não investiguei além disso, e o número a usar para a escolha da pessoa é o de desvio, que fica dentro da tolerância em todas as partes.

Os números de 2026-11-27 (a 0,05 mm e 2°: 369.586 triângulos) eram da main antiga, com 262.947 faces; os de hoje são os acima.

## 2. As imagens de luz rasante

As folhas estão em `folhas/<recorte>-<vista>-<azimute>.png`. Cada folha tem a original e as três tolerâncias lado a lado, com o rótulo em cada quadro (original; 0,05 mm / 2°; 0,2 mm / 5°; 0,5 mm / 10°), e abaixo da primeira linha a diferença da luz de cada tolerância contra a original, multiplicada por 8, em cinza (preto é igual; magenta é o pixel que só uma das duas malhas cobre). Os recortes de perto (painel lateral e ombro curvo) são desenhados com a malha inteira e cortados no mesmo retângulo de pixels nas quatro imagens, de modo que mostram exatamente a mesma região; a primeira versão recortava por face e o triângulo grande da reduzida caía dentro ou fora da caixa de outro jeito que as faces pequenas da original, o que rasgava a borda e criava cunhas.

| folha | o que mostra |
| --- | --- |
| `furgao-lado-20.png`, `furgao-lado-160.png` | o furgão inteiro de lado, luz rasante a 20° e a 160° |
| `furgao-tresquartos-20.png`, `furgao-tresquartos-160.png` | o furgão inteiro de três quartos |
| `painel-lado-20.png`, `painel-lado-160.png` | o painel lateral esquerdo (porta, faixa e arco de roda), de perto |
| `ombro-tresquartos-20.png`, `ombro-tresquartos-160.png` | o ombro curvo esquerdo, de perto |

As imagens soltas (original, reduzida e diferença de cada tolerância) estão em `imagens/<tolerância>/`. No painel lateral a diferença é quase só ruído a 0,05 mm e 0,2 mm, e a 0,5 mm aparece nos arcos de roda e numa linha fina ao longo do vinco da cintura. No ombro a diferença é a das nervuras do teto, mais forte a 0,5 mm, onde o reflexo das nervuras muda de largura de leve; a forma do ombro continua a mesma nas três. A escolha da tolerância pelas imagens é da pessoa; a 0,5 mm o desvio medido é de 0,47 mm no maior ponto da carroceria e o reflexo das nervuras é o que mais muda.

## 3. O censo da gaiola da chapa

`censo.mjs` escreve `censo.md` (as tabelas completas, um anel e uma coluna por linha) e `censo.json`. Ponto citado é o que alguma coisa fora da lista de faces do passo nomeia: os vincos e os cantos do próprio passo, as voltas das portas, dos vãos e das luzes, as abas dos arcos, a borda de baixo e qualquer texto dos outros passos, dos vãos, dos contatos e das ilhas.

A gaiola tem 13.195 pontos, 12.514 faces (510 triângulos, o resto quadriláteros), 34 vincos, 8 cantos, 75 anéis e 218 colunas, e 2.979 pontos citados. Ela cobre 32,9 m²: 3.978 faces (7,45 m²) têm algum ponto citado e 8.536 (25,43 m²) não têm nenhum. Das faces sem ponto citado, 5.408 têm a menor aresta abaixo de 30 mm; no total são 8.366 faces (66,9%), e 52 dos 74 espaços entre anéis vizinhos têm menos de 40 mm de mediana (o plano contava 56 por outra medida). O passo nominal é de 130 a 150 mm (`passo_anel` 150, `passo_perfil` 140, `passo_lado` 130).

Os anéis. São 21 de altura-chave, nomeados, que existem porque algo os cita: `soleira`, `portaBase`, `faixaTopo`, os dois `degrauTras`, `portaTraseiraBase`, `parachoque`, `degrauFrente`, `boca` (os três últimos são vincos), `cinturaBaixo`, `cintura` e `cinturaCima` (o friso da cintura é um vinco vivo com a faixa dele), `paraBrisaBase` e `paraBrisaTopo`, `vidroCabineBase` e `vidroCabineTopo`, `vidroTraseiroBase`, `retaLateral`, `portaCabineTopo`, `topoVidro`, `portaCorrerTopo` e `ombro`; cinco são a curva do ombro (`ombro1` a `ombro5`) e `teto`; os outros 49 são de enchimento (`soleira1`, `portaBase1`, `degrauFrente1` a `degrauFrente4`, `cinturaCima1` a `cinturaCima8` e assim por diante), postos entre as chaves pelo passo (`passo_anel`, `passo_perfil` e a graduação que impede um intervalo de passar do dobro do vizinho), a no mínimo `folga_entre_aneis` (8 mm) um do outro e fora da faixa da fresta. A faixa da fresta de cada lado de uma linha de porta tem `fresta`/2 + `fresta_borda_largura` + `folga_entre_aneis` = 3 + 5 + 8 = 16 mm, e é por isso que perto das portas os anéis ficam a 8 e 16 mm; no meio da lateral o espaço mediano entre anéis de enchimento é de 28,5 mm.

As colunas. A tabela do `censo.md` lista as 218. Estruturais, 35: as 14 da frente (`f0` a `f10` e as quinas `q1` a `q3`, que os vincos do para-choque, da boca e do degrau e as nervuras cruzam), a `D` da porta da cabine e as `b1`, `b2` e `S0` que saem dela, as quatro âncoras de porta (`portaCorrerTras`, `portaCorrerFrente`, `portaCabineTras` e `vidroCabineTras`) e as 13 da traseira, de `r0` a `r12` (bordas dos vidros e das portas traseiras). De enchimento, 183: as 39 colunas da lateral e do capô (`l<z>`, a passo_lado = 130 mm entre as âncoras, e `F1` a `F3`), as 137 do arco de roda (`arcoD_*` e `arcoT_*`, de 3° em 3°, entre junções com os anéis horizontais e pontos de enchimento), a `E` e a `p1` da frente e cinco da quina de trás (`RS`, `rq1`, `RM`, `rq3` e `r13`). A coluna de enchimento tem um ou dois pontos citados, onde ela cruza uma linha de porta ou o vinco da cintura (um deles é o da soleira, citado pela borda de baixo); a raleação só pode tirar os pontos entre eles.

## 4. O protótipo da raleação

`ralear-prototipo.mjs` (função pura sobre a gaiola nomeada, os nomes citados e as posições). O que faz: termina uma linha da gaiola tirando uma fila de pontos consecutivos de valência 4, cada um com quatro quadriláteros ao redor (a fila anda por uma coluna ou por um anel), e fundindo cada par de faces que a fila separava num polígono só; o ponto de fora em cada ponta da fila fica com uma aresta a menos e ganha um canto reto, num pentágono. O ponto de ponta tem de ter valência 4 ou mais, de modo que o vértice que sobra tenha valência 3; nenhum vértice termina com duas faces, e a simetria é mantida (a fila da esquerda leva a imagem espelhada, ou as duas se cruzam no meio e valem uma só). Nunca sai ponto citado, e o nome dos que ficam é o mesmo.

Uma fila só entra se cada ponto dela estiver a até 2 vezes a tolerância da reta entre os vizinhos que a atravessam (filtro barato) e se a superfície que a chapa entrega desviar menos que 0,8 vez a tolerância em posição e 0,8 vez o ângulo em normal, medida em cada rodada sobre as duas peles da chapa (a de fora e a de dentro, pelo próprio passo `subdivisao`) contra a chapa original, por código que não é o da conferência independente (`medir`: distância ponto a triângulo com uma grade, nos vértices e nos centros dos triângulos, nos dois sentidos). Cada rodada acha as filas, escolhe as que ficam a mais de duas arestas uma da outra, aplica todas, mede cada uma e guarda as que passam; a que reprova perde o ponto mais perto do pior desvio e volta partida. A recusa da própria operação (a chapa com espessura se dobra) tira as filas perto dos pontos que ela nomeia. O comando de cada tolerância (leva uns 35 minutos, quase todos na conferência do furgão inteiro) é `node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/medir-raleacao.mjs --tol=0.5 --graus=10` e guarda a gaiola raleada em `raleada-<tol>-<graus>.gaiola.json.gz`.

| medida | 0,05 mm e 2° | 0,2 mm e 5° | 0,5 mm e 10° |
| --- | --- | --- | --- |
| faces da gaiola (antes 12.514) | 10.426 (-16,7%) | 9.924 (-20,7%) | 10.326 (-17,5%) |
| pontos da gaiola (antes 13.195) | 11.347 | 10.865 | 11.270 |
| faces da chapa com espessura (antes 102.844) | 87.100 (-15,3%) | 83.164 (-19,1%) | 86.392 (-16,0%) |
| desvio máximo da chapa pela conferência independente | 0,0494 mm | 0,2197 mm | 0,5439 mm |
| normal máxima da chapa pela conferência | 180° | 180° | 180° |
| faces do furgão (antes 261.195) | 245.791 | 242.197 | 246.915 |
| triângulos do furgão (antes 518.520) | 487.822 (-5,9%) | 480.612 (-7,3%) | 489.888 (-5,5%) |
| triângulos da carroceria (antes 201.962) | 171.942 | 164.286 | 170.728 |
| recusas dos passos seguintes (antes 0) | 0 | 0 | 0 |
| lascas no fim (antes 69) | 76 | 76 | 69 |
| desvio máximo do furgão inteiro pela conferência | 7,95 mm (grade) | 4,79 mm (carroceria) | 8,23 mm (grade) |
| partes acima da tolerância, de 127 | 23 | 21 | 12 |
| valência mínima, vértices de duas faces, arestas de mais de duas faces | 3, 0, 0 | 3, 0, 0 | 3, 0, 0 |
| triângulos e polígonos de mais de quatro cantos na gaiola (antes 510 e 0) | 412 e 222 | 400 e 250 | 418 e 266 |
| pontos citados que sumiram, nomes novos | 0, 0 | 0, 0 | 0, 0 |

O que isto diz. (a) A raleação respeita o que prometia na gaiola: nome dos pontos, malha regular, nenhum ponto citado perdido, casca fechada. (b) O ganho é pequeno e quase não depende da tolerância: de 0,05 a 0,5 mm a gaiola perde de 16,7% a 20,7% das faces, porque o limite é topológico, e não de desvio. Um ponto de ponta só aguenta terminar uma linha (valência 4 vira 3) e as linhas de enchimento, em anéis de 8 a 30 mm e colunas de 130 mm, disputam os mesmos poucos pontos de ponta junto das linhas de porta; a cada rodada o número de filas válidas cai (218, 184, 157, 131, 112, 93, 72, 59, 45, 36, 25 e 20 nas doze primeiras rodadas de um ensaio). (c) A conferência independente reprova a chapa raleada a 0,2 mm e a 0,5 mm por menos de 10% (0,2197 e 0,5439 mm), porque a medida de dentro do protótipo subestima o desvio; o aceite de 0,8 deveria ser 0,65 e o ganho cairia um pouco (não repeti). A 0,05 mm passa por 0,0494 mm. (d) A normal de 180° aparece em amostras isoladas, sempre na lateral plana (x = 1020 mm); é a mesma assinatura do triângulo-lasca documentado em `chapa-plana-2026-11-30` (corte de orelhas do polígono com canto reto), e não investiguei além. (e) Os passos seguintes não recusam nada (0 recusas, contra as 77 do primeiro ensaio, que trocava a gaiola só na execução e o `friso` relia os argumentos antigos), mas a conferência do furgão inteiro acha as partes cortadas e as molduras fora da tolerância: `grade` 7,95 mm, `carroceria` 7,83 mm, `borrachaPortaCabine` 2,80 mm, `farol` 2,03 mm, `aroFarol` 1,94 mm. `onde-desvia.mjs --tol=0.05 --graus=2` mostra que a carroceria tem 178 faces com canto alinhado depois dos passos (0 no normal) e três grupos de desvio de 5,2 mm, 5,2 mm e 1,7 mm perto de `degrauFrente_f6_d`, `degrauFrente_f6_e` e `degrauFrente1_f9_e`, a 10 a 40 mm da gaiola, todos na frente. A hipótese é que a abertura por contorno e a booleana tratam mal o polígono com canto alinhado que a raleação deixa; é o que `chapa-plana-2026-11-30` encontrou com a junção das coplanares. É hipótese, e não medida isolada.

O que a terminação de anel exige do núcleo: nada para a gaiola (o passo `subdivisao` aceita o pentágono com um canto reto, o refino devolve quadriláteros e a espessura fecha a casca); exige da abertura por contorno e da booleana que tratem polígono com canto alinhado.

## 5. A outra via, só para comparar

`passos-do-gerador.mjs` mede a gaiola mais rala porque a receita pede menos anéis e colunas, sem raleação: com `passo_lado` 260 a gaiola fica com 10.018 faces e o refino desvia 4,0 mm; com `passo_anel` 300 e `passo_perfil` 280, 11.270 faces e 16,5 mm; os três dobrados, 9.090 faces (-27%) e 16,5 mm, no teto e na traseira. Esses desvios mudam a forma, e não servem sem uma rodada de forma.

## 6. Etapa 1: a receita do furgão (fatia 2)

Em 2026-11-30, na receita do furgão e com a tolerância que a pessoa decidiu (0,2 mm nas partes curvas e brilhantes, 0,5 mm nas demais), as partes cujo excesso vinha de como a receita usava a ferramenta foram reduzidas. O furgão vai de 518.520 a 492.320 triângulos (261.195 a 247.951 faces), -26.200. Cada parte mudada foi medida contra a malha de antes pela conferência independente (`reduzir-poligonos-2026-11-27/conferir-reducao.mjs`), com os ids de vértice distintos dos dois lados (a malha nova é triangulada e leva o prefixo `n:`; a conferência recusa ids repetidos em posições diferentes). Os scripts estão em `etapa1/`: `linha-de-base.mjs` (a contagem por parte e a malha original), `comparar.mjs` (a receita atual contra a original, por parte, com a tolerância de cada uma), `variantes.mjs` (valores da TABELA mudados em memória, uma execução por variante, para achar o piso de cada parte), `folhas.mjs` (as imagens) e `resultado.json` (a tabela final).

| parte (por lado, onde houver) | antes | depois | desvio (tolerância) | normal máxima | o que mudou |
| --- | --- | --- | --- | --- | --- |
| vidroPortaTraseira (2) | 3.480 | 108 | 0 mm (0,2) | 0° | o cristal plano vira um polígono só: a gaiola do cristal é refinada um nível com a função do núcleo, a volta sai sem os pontos colineares e o passo `subdivisao` roda com `niveis: 0` (`receita/vidro-plano.js`; recusa o cristal que não é plano) |
| refletorFarolAlto (2) | 3.840 | 3.072 | 0,160 mm (0,2) | 5,25° | `lathe` de 48 lados (eram 60) |
| refletorFarolBaixo (2) | 3.840 | 3.072 | 0,173 mm (0,2) | 5,25° | o mesmo |
| copoPosicaoFarol (2) | 2.448 | 1.008 | 0,171 mm (0,2) | 73,16° | 24 lados e 7 segmentos de perfil (eram 48 e 11) |
| refletorPiscaLateral (2) | 5.440 | 4.160 | 0,153 mm (0,2) | 5,73° | 6 anéis (eram 8), nível 1 |
| refletorLuzDeCanto (2) | 7.344 | 6.480 | 0,185 mm (0,2) | 3,9° | 7 anéis (eram 8), nível 1 |
| saiaPortaCorrer | 1.088 | 464 | 0 mm (0,5) | 0° | estações a 400 mm (eram 130) |
| saiaPortaCabine (2) | 568 | 256 | 0,001 mm (0,5) | 0,06° | o mesmo |
| molduraArcoDianteiro (2) | 5.672 | 4.640 | 0,496 e 0,439 mm (0,5) | 40,84° e 44,28° | 9 passos na descida da seção (eram 12) |
| molduraArcoTraseiro (2) | 7.256 | 5.936 | 0,254 e 0,305 mm (0,5) | 27,52° e 24,42° | o mesmo |
| forroArco (4) | 5.368 | 4.552 | 0,302 mm (0,5) | 2,27° | estações a 6 graus (eram 5) |

O que ficou como estava, por medida: o para-brisa (9.408; o cristal é curvo, a 26 mm de um plano, e o nível 0 sobre a gaiola da chapa errou 4 mm), o vidro da porta da cabine e os da janela (são lentes da `aberturaPorContorno`, cuja densidade vem da chapa), as lanternas (7.912 cada; com menos anéis ou passo maior da borda o refletor desvia 1,3 a 8,4 mm), a saia presa (9.992 e 9.216; o passo de 200 mm já desvia 0,9 mm nos cortes das frestas) e os para-choques (26.256 e 19.480; as estações a 250 mm desviam 6,5 a 7,8 mm, e a descida do alargamento a 8 ou 9 passos, 0,6 a 7,4 mm: pedem a varredura com seção variável do backlog, e esta etapa não a faz). As medidas da rodada 24 (`descrever`, guardas de acervo e de referência, pontos, promessas) passam. As folhas de luz rasante, com a original e a nova e a diferença ampliada 8 vezes a 20° e a 160°, estão em `etapa1/folhas/`: `vidros-das-portas-traseiras.png`, `refletores-do-farol.png`, `refletores-da-luz-de-canto.png`, `refletores-do-pisca.png`, `saias-molduras-e-forros.png`, `furgao-lado.png` e `furgao-tresquartos.png`.

A coluna da normal é o maior ângulo, medido pela conferência independente, entre a normal de cada triângulo e a do triângulo mais perto da outra malha: copos 73,16°, molduras dianteiras 40,84° e 44,28°, traseiras 27,52° e 24,42°, forros 2,27°, e as demais partes até 5,73°; em nenhuma parte mudada chega a 180°. Nas cascas finas (copo, moldura, de 2 mm) o triângulo mais perto pode ser o da parede de trás ou o da borda, e o desvio de posição, que está dentro da tolerância, não confirma o ângulo. A moldura dianteira esquerda fica em 0,4962 mm contra 0,4392 mm da direita, e a margem de 4 µm sobre os 0,5 mm vale só para esta execução determinística: as duas são a mesma peça espelhada, mas a direita usa o quadro virado (`virar: true`) e a triangulação das células muda de diagonal; a diferença de 0,057 mm foi medida, sem causa isolada, e qualquer mudança nos passos da moldura pede a conferência de novo.
A forma aguarda a pessoa.

## 7. Fatia 3: os para-choques com estações só onde a seção muda

Em 2026-12-02. A varredura do núcleo (`gaiolaVarrida`) só aceita seção rígida e o para-choque muda a escala da seção na quina, de modo que as operações atuais não o fazem; mudar o núcleo cairia fora do território do plano (`gaiola-varrida.js` não consta), e não foi preciso: a receita já monta a grade dos para-choques por estações (`construirGrade`), e a medida mostrou onde as estações denses de antes eram desperdício. O desvio de 6,5 a 7,8 mm do passo de 250 mm vinha do canto do bolso da placa, que a subdivisão arredonda pelo vão entre as estações vizinhas, e não da reta. Como a subdivisão não muda uma superfície que só anda em x, a reta fica com 8 estações; o canto do bolso fica a 50 mm (dianteira) e 16 mm (traseira) da estação vizinha, como a malha densa o dava.

| parte | antes | depois | desvio (tolerância 0,5) | normal máxima (p99) | casca |
| --- | --- | --- | --- | --- | --- |
| parachoqueDianteiro | 26.256 | 20.688 | 0,3747 mm | 89,79° (4,06°) | fechada, sem laço, aresta múltipla nem invertido |
| parachoqueTraseiro | 19.480 | 14.704 | 0,4001 mm | 90,00° (3,18°) | o mesmo |
| furgão | 492.320 | 481.976 | | | |

A normal máxima está na borda da casca de 2 mm (dianteira, [1017; 724; 2395]) e na parede do bolso (traseira, [-166; 378; -2808]); o triângulo mais perto é o da pele, 90° do da borda. Em todo o resto o p99 fica abaixo de 4,1°. Folhas de luz rasante em `fatia3/folhas/` (a diferença x8 é preta); `fatia3/resultado.json` tem a conferência (`etapa1/comparar.mjs --original=<malha de antes> --saida=../fatia3/resultado.json`, 4 min) e `fatia3/folhas.mjs` as imagens. A medida rápida da procura (vértices e centros contra a malha de antes, grade de 8 mm, 10 s por variante) não é a conferência independente, que confirmou 0,375 e 0,400 contra 0,375 e 0,364 da rápida. O contato dos para-choques com a carroceria, os arcos, as molduras, os forros e a ponteira passa no `descrever` (rodada 25), com as interpenetrações já declaradas.

A gaiola antiga não volta por parâmetro: os marcos da quina e as vizinhas da placa entram sempre em `estacoesDaReta`, e o teste só confere que os parâmetros densos dão mais faces. A malha de antes é a guardada (`antes.gz` de `etapa1/linha-de-base.mjs`) e o commit 04d2141.

### Tentativas da fatia 3

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| a reta aguenta estação só nas feições | reta em 8 estações (pontas, 100 mm da quina, bordas da placa e vizinhas), passo máximo de 250 a 1000 mm | 0,31 e 0,35 mm em todos os passos; com a vizinha da placa a 50 mm na traseira o canto do bolso desviou 2,7 mm (a malha densa tinha 16 mm), com 16 mm 0,35 | ficou: 8 estações, vizinha 50 e 16 mm |
| a estação perto da quina precisa existir | `parachoque_estacao_da_quina` 0, 60, 100, 150 | 0 mm: 1,33 e 1,08 mm; 60, 100 e 150: 0,375 e 0,364 | ficou: 100 mm |
| a lateral aguenta duas estações | `parachoque_lado_t` [0,5; 1] [0,6; 1] [0,75; 1] [0,4; 1] [0,4; 0,7; 1] | 0,47 e 0,50; 0,60 e 0,62; 0,77 e 0,75; 0,49 e 0,35; 0,31 e 0,35 (a primeira estação perto da quina é o que conta) | ficou: três estações (0,4; 0,7; 1) |
| a quina aguenta menos estações | `parachoque_estacoes_quina` 7, 6, 4 | 0,91 e 0,64; 1,76 e 1,23; 5,7 e 4,0 mm | descartada: 8 |
| a descida do alargamento aguenta menos passos, postos pelo giro da curva | estações a giro igual, 12 a 6 passos | 1,59 a 2,25 mm, pior que passo igual | descartada |
| a descida aguenta menos passos, iguais em d | `parachoque_descida_passos` 12, 10, 9, 8 | 0,3; 0,375 e 0,364; 0,57 e 7,4 (o degrau de carga traseiro); 0,75 | ficou: 10 |
| as linhas da seção aguentam passo de altura maior | `plastico_passo_y` 50, 60, 80 só nos para-choques | 2,0 e 1,0 mm (50 e 60); 4,1 e 2,3 mm (80): o canto do bolso muda com o vão em y | descartada: 40 |
| as operações atuais já fazem a varredura com seção variável | leitura de `gaiolaVarrida` (seção rígida) e do backlog | não fazem; mudar o núcleo cai fora do território do plano | pelas estações da receita |

## 8. Fatia 4: a triangulação de face sem triângulo invertido

`triangularSemDegenerado` (`procedural/nucleo/triangulacao-face.js`) aceitava o leque do canto 0 sem conferir o giro, e a face côncava em que a diagonal 0-2 cai fora do polígono saía com um triângulo invertido, desenhado fora da face. Agora o leque do canto 0 só fica quando nenhum triângulo dele gira contra a normal de Newell da face (piso de 1e-9 vezes o quadrado da maior aresta); com triângulo invertido, a função segue para o leque de outro canto, as orelhas, a tira e as subcadeias, que já exigiam o giro, e só devolve o leque do canto 0 de antes quando nenhuma triangulação de giro certo existe. O leque que já saía certo sai igual.

O gate é a régua `tools/modelar/reguas-de-malha/triangulo-invertido.mjs`, chamada pelo `guarda:acervo` (`motivoDeTrianguloInvertido`): reprova a peça com uma face de quatro ou mais cantos que `triangularFace` parte com triângulo invertido, limite zero. A face de volta que se cruza a si mesma (a gravata) não tem triangulação certa e sai como aviso (`avisoDeFaceCruzada`), com a lista das faces. O teste do defeito plantado está em `triangulo-invertido.test.mjs` (o leque do canto 0 antigo é acusado, a triangulação do núcleo não) e o teste nos dois sentidos no núcleo em `procedural/nucleo/triangulacao-giro.test.mjs`.

Efeito no acervo inteiro (`etapa3/acervo-triangulacao.mjs`, 149 peças com passos; as outras 10 não têm passos; saída em `etapa3/acervo-triangulacao.json`, e o script sai com 1 se uma face mudar sem defeito antes, se uma cruzada mudar ou se sobrar invertida): 7 peças mudam a triangulação, em 65 faces simples (de volta que não se cruza), todas invertidas antes (16.609 mm² fora da face antes e 0 depois). As 31 faces cruzadas, que nenhuma triangulação serve, não mudam: a mesma triangulação byte a byte e a mesma área fora, 233,2 mm² antes e depois (`facesCruzadasQueMudam` 0). Por peça (faces simples que mudam): furgão 34, sedan carroceria 14, sedan frente e traseira 8, empilhadeira carcaça 4, roda esportiva 3, peça de ensaio c06 1, kukri 1. O retrato do acervo (`retrato-do-acervo.mjs --comparar` contra o retrato gravado antes da mudança) deu 147 peças iguais e 0 com mudança de forma, de partes ou de contagem: a forma e a malha do núcleo não mudam, só a triangulação que a bancada e a exportação desenham.

As 10 faces cruzadas do furgão (cinco pares espelhados, na carroceria: quatro a z de -2670 e -2668 mm perto das saias traseiras e duas a x de 1007 mm) são quadriláteros finos com 0,04 mm de torção, cujas duas diagonais caem fora; a correção pertence à gaiola ou à operação que os gerou, e não à triangulação.

## Tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| a medida da raleação enxerga o defeito e não inventa desvio | `node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/autoteste.mjs`: controle (gaiola contra ela mesma), forma certa (raleação só na cobertura do teto) e forma errada (raleação sem recusa nos anéis curvos do ombro e dos vãos) | controle 8e-11 mm e 2e-6°; forma certa 0,336 mm; forma errada 49,98 mm e 87,9°, com o pior ponto a 14,4 mm do ponto tirado mais perto (dentro da superfície refinada, e não num ponto da gaiola) | ficou |
| o redutor chega ao alvo de 150 a 250 mil triângulos | `orcamento.mjs --tol=<t> --graus=<g>` para 0,05/2, 0,2/5 e 0,5/10 | 366.130, 319.628 e 268.928 triângulos; 116.130, 69.628 e 18.928 acima do teto | ficou (parcial): não fecha, os para-choques valem 29.012 a 0,5 mm; conferência aprova só a 0,05 mm (90° de normal em `grade` e na moldura do arco nas outras) |
| o recorte de perto por face mostra a mesma região nas quatro imagens | `orcamento.mjs` com `recortar` por centro de face | borda rasgada e cunhas cinzas na reduzida: o triângulo grande da reduzida cai dentro ou fora da caixa de outro jeito que as faces pequenas | descartada: o recorte é por retângulo de pixels da malha inteira |
| terminar anéis e colunas de enchimento onde a superfície não muda tira muito da gaiola | `ralear.mjs --tol=0.5 --graus=10`, medida pelo refino de um nível, aceite 0,8 | gaiola 12.514 para 10.996 faces (-12,1%); a chapa com espessura (`medir-raleacao.mjs --so-chapa`): 93.552 faces e 0,5948 mm pela conferência, com a espessura recusando uma gaiola que dobra perto de `arcoD_20` | descartada: a medida de um nível não vê a pele de dentro |
| medir a raleação sobre as duas peles da chapa e usar a recusa da operação como árbitro | `medir-raleacao.mjs --tol=<t> --graus=<g>` | gaiola -16,7%, -20,7% e -17,5%; chapa -15,3%, -19,1% e -16,0%; desvio da chapa 0,0494, 0,2197 e 0,5439 mm | ficou (parcial): aceite de 0,8 deixa passar 10% a mais a 0,2 e 0,5 mm; o ganho é topológico e pequeno |
| a troca da gaiola na execução do passo da chapa basta para os passos seguintes | `medir-raleacao.mjs` com o registro de operações trocando `vertices` e `faces` | 77 recusas no `friso` do vão do para-brisa ("a face da chapa ... mudou depois do passo 0") | descartada: o `friso` relê a gaiola pelos argumentos do passo; a troca vai nos PASSOS |
| os passos seguintes aceitam a gaiola raleada | `medir-raleacao.mjs` com a gaiola nos PASSOS | 0 recusas nas três; a conferência do furgão inteiro acha 4,8 a 8,2 mm de desvio na carroceria e na grade, e 178 faces da carroceria com canto alinhado | ficou (parcial): passam sem recusar, mas mudam a forma; a parada vale |
| menos anéis e colunas na receita dão a gaiola rala sem raleação | `passos-do-gerador.mjs` | até -27% de faces, e 4,0 a 16,5 mm de desvio | descartada: muda a forma |
| o cristal plano da porta traseira vira um polígono só e a forma não muda | `etapa1/comparar.mjs`: `receita/vidro-plano.js` (refino de um nível, volta sem colineares) com o passo `subdivisao` em `niveis: 0`; controle: o nível 0 sobre a gaiola da chapa | 3.480 para 108 triângulos a 0 mm; o controle errou 3,05 mm (porta traseira) e 3,99 mm (para-brisa) nos cantos, e a medida o enxergou | ficou (portas traseiras); o para-brisa não é plano (26 mm do plano) e a função recusa |
| as conchas do farol aguentam menos lados e segmentos | `etapa1/variantes.mjs` com `farol_concha_lados` e `farol_concha_segmentos` | 48 lados e 10 segmentos: 0,201 e 0,211 mm; 48 e 12: 0,17 e 0,18 mm mas a lâmpada entra 5,5 mm no refletor (limite 2 e 3); 48 e 14: o refletor baixo 5,9 mm; 48 e 16: 0,160 e 0,173 mm e o contato passa | ficou: 48 lados e 16 segmentos (3.072); a medida da forma sozinha aceitava 12, e quem pegou foi o contato da lâmpada |
| o copo e os refletores de revolução do farol aguentam metade dos lados | `variantes.mjs` com `farol_copo_lados` 24 e `farol_copo_segmentos` 6 e 7 | 6 segmentos: 0,182 mm; 7: 0,171 mm | ficou: 24 lados e 7 segmentos |
| o refletor do pisca e o da luz de canto vão ao nível 0 com a mesma gaiola | `comparar.mjs` com `pisca_lateral_niveis` e `luz_canto_niveis` em 0 | pisca 0,233 mm e luz de canto 0,675 mm; com o arco de 6 graus (borda mais fiel) 0,316 e 1,26 mm: a borda do nível 0 não tem o encolhimento do nível 1, e o desvio contra a original cresce quando a borda fica mais fiel ao arco | descartada: nível 1 com menos anéis |
| menos anéis no refletor do pisca e da luz de canto | `variantes.mjs` com `pisca_lateral_aneis` e `luz_canto_aneis` | pisca 6 anéis 0,153 mm (4.160), 5 anéis 0,44 mm; luz de canto 7 anéis 0,185 mm (6.480), 6 anéis 0,31 mm | ficou: 6 e 7 anéis |
| as lanternas aguentam passo maior da borda ou menos anéis | `variantes.mjs` com `lanterna_refletor_passo` 50, 60, 80 e `lanterna_aneis` de 4 | 1,28 a 8,43 mm de desvio em todas | descartada: lanternas ficam como estão |
| a saia aguenta estações mais largas | `variantes.mjs` com `saia_passo` 200 e 260, `saia_passo_porta` 400 | presa 0,895 mm (passo 200) e 1,1 mm (400); portas 0 a 0,001 mm | ficou só nas portas (400); a presa fica |
| a moldura e o forro aguentam menos passos de seção e estações mais largas | `variantes.mjs` com `moldura_secao_passos` 8 a 12 e `moldura_passo_graus` 5, 6, 7 e 10 | 10 graus: 2,1 a 2,5 mm; 9 passos e 5 graus: 0,25 a 0,50 mm; 9 e 6: 0,416 e 0,5028 mm; 8 e 7: 0,88 a 1,04 mm; forro a 6 graus 0,302 mm | ficou: 9 passos e 5 graus nas molduras, 6 graus nos forros (parâmetro próprio `forro_passo_graus`) |
| os para-choques aguentam estações mais largas | `variantes.mjs` com `parachoque_passo_x` 250 e `moldura_descida_passos` 8 e 9 | 250 mm: 7,75 e 6,48 mm; descida a 9: 0,63 e 7,42 mm | descartada: pedem a varredura com seção variável |
| a correção do leque do canto 0 muda só as faces mal partidas | `etapa3/acervo-triangulacao.mjs` e `retrato-do-acervo.mjs --comparar` | 65 faces simples em 7 peças, todas invertidas antes; as 31 cruzadas iguais, com a mesma área fora; retrato 147 iguais; invertidas 65 para 0 | ficou |

A lição para o guia da técnica, na frase única que o fechamento pede: o ganho de uma gaiola nomeada que termina linhas é limitado pelo número de pontos de ponta de valência 4 e não pela tolerância, e o polígono com canto alinhado que ela deixa é o que a abertura por contorno e a booleana não tratam.

## Como reproduzir

```
node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/orcamento.mjs --tol=0.05 --graus=2     # idem 0.2 / 5 e 0.5 / 10; escreve orcamento-*.json e imagens/
node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/folhas.mjs                              # as folhas, com os três orçamentos prontos
node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/censo.mjs                               # censo.md e censo.json
node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/autoteste.mjs                           # a medida contra uma forma certa e uma errada
node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/medir-raleacao.mjs --tol=0.5 --graus=10 # raleacao-*.json e a gaiola raleada
node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/onde-desvia.mjs --tol=0.05 --graus=2    # onde a carroceria se afasta, depois dos passos
node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/passos-do-gerador.mjs                   # a outra via
```

## O que a pessoa decide

A parada dispara, e a escolha é da pessoa. A recomendação: não seguir para a fatia 2 com a raleação como o plano a descreve (ganho de 5,5 a 7,3% no furgão, e mudança na abertura por contorno e na booleana para tratar o canto alinhado). Duas saídas fecham a faixa: permitir o redutor como passo final do núcleo ou da exportação (a 0,5 mm e 10° dá 268.928 triângulos, 18.928 acima do teto, e com os para-choques abaixo de uns 10 mil dá 250 mil; a conferência não aprova a grade e a moldura do arco a 0,2 mm e 0,5 mm); ou tolerância acima de 0,5 mm (não medida aqui) com a varredura dos para-choques do backlog. A escolha da tolerância pelas imagens das folhas fica com a pessoa.

O preparo da etapa 3 (a junção dos filhos coplanares, a ordem da junção e o achado da triangulação) está em [etapa3/README.md](etapa3/README.md).

O furgão com a junção depois do último passo (fatia 6: contagem, conferência, réguas, curvatura e folhas) está em [fatia6/README.md](fatia6/README.md).
