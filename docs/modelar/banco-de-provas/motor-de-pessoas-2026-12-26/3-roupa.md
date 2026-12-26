# Frente 3: gerador de roupa, tecido, acessório e armadura
Marcas: [M] medido aqui, sobre o HEAD `874616807`, com a pessoa-1; [L] lido; [C] conta; [S] suposição. Scripts, saídas e folhas de imagem em `tmp/motor-humanoide/roupa/`; rodam com `MODELAR_BASE` apontando para uma cópia de `git archive HEAD`.

## Recomendação
Uma ficha de roupa só, `modelar.roupa@1`, com três construções escolhidas pelo nível de detalhe e pelo tipo da peça. A roupa justa no low poly continua sendo volume do próprio corpo (`pintada`). A roupa com folga, ou que se troca, é uma casca gerada das regiões do corpo (`casca`). A parte que cai sem se dividir nas pernas é um painel (`cai`), que nasce da cintura, do ombro ou da gola. O painel usa peso liso calculado do corpo por padrão, e em peça importante recebe ossos próprios corrigidos quadro a quadro. Descartei o molde plano costurado e simulado como base: pede moldes por tamanho, costura e simulação para cada corpo, e o low poly não mostra a diferença. Ele fica para o nível realista, como refino da mesma ficha. Descartei a mola em tempo real como padrão, porque foi a pior nas medidas abaixo; a que testei é simples, sem ligação entre correntes, e uma melhor pode reduzir a diferença.

## 1. Representação por nível
| Nível | Justa (camiseta, calça) | Com folga ou trocável | Que cai (saia, casaco, capa) |
| --- | --- | --- | --- |
| simples, multidão | volume do corpo; atravessa zero por construção | volume do corpo com folga na região | painel de 8 por 16, peso liso, 0 osso a mais |
| médio, personagem visto de perto | casca com a malha do corpo, pele de baixo retirada | igual, com espessura na barra, gola e punho | painel com 27 ossos corrigidos e gravados |
| realista | casca mais densa, dobras no relevo | casca com pregas modeladas | pano simulado, gravado em mais ossos |

Casca nas 17 poses e em 3 instantes de cada um dos 13 clipes [M]. A coluna da direita conta só a pele que continua no corpo, depois de retirada a coberta:

| Casca | Folga | Pontos a mais de 1 mm dentro | Com a pele coberta retirada |
| --- | --- | --- | --- |
| camisa, mesma malha do corpo | 4 / 8 / 15 mm | 0,45 / 1,03 / 1,70% | 0,01 / 0,01 / 0,04% |
| camisa, malha própria | 8 / 15 mm | 4,72 / 2,92% | 0,05 / 0,03% |
| calça, mesma malha do corpo | 4 / 8 / 15 mm | 0,73 / 1,00 / 1,48% | 0,20 / 0,43 / 0,87% |
| calça, malha própria | 4 / 8 / 15 mm | 8,09 / 1,47 / 0,84% | 0,06 / 0,11 / 0,23% |

Com malha própria e menos de 15 mm, a camisa já entra no corpo em repouso (5,3 mm com folga de 8), porque a face reta corta a curva. A casca deve herdar os anéis do corpo, e a pele coberta deve sair. Folga maior não ajuda junto das dobras: a camisa encosta no braço, e a barra da calça no pé.

## 2. Gramática
A peça declara `camada`, `trechos`, `folga` por região, `espessura`, `gola`, `cava`, `capuz`, `punho`, `barra`, `cos`, `abertura` (onde, até que ponto, fecho, quanto fica aberta), `pregas` (eixo e quantas), `bolsos`, `tiras`, `sola`, `aba`, `tecido`, `cores` e `estado`. O trecho vai de um ponto nomeado a outro, e nenhuma roupa cita número de anel nem de face. São quatro formas de trecho: `segue` (acompanha tronco, braço ou perna), `cai` (painel), `faixa` (volta estreita) e `rigida` (presa a um osso).

As 25 roupas estão escritas em `roupa/7-gramatica.mjs`, conferidas contra os pontos do corpo [M]:
- só `segue`: regata, camiseta, camisa social, polo, moletom com capuz, gola alta, colete acolchoado, blazer, calça reta, calça larga, bermuda, legging, macacão, tênis, bota de cano alto, luva;
- com `cai`: casaco longo, capa de chuva, jaleco, saia reta, saia pregueada, vestido rodado, avental, poncho;
- `rigida`: boné.
- Todas cabem na descrição, e isso não prova que todas se gerem bem: só modelei saia e casaco. Em 5 delas (moletom, blazer, casaco longo, jaleco e calça reta) falta ao corpo o ponto do bolso. O poncho pede um painel por cima dos braços, que nenhuma medida daqui cobre. Não cabem: roupa enrolada (sári, toga, quimono com faixa); luva de dedos, porque a mão é um bloco; salto alto, que muda a pose do pé e os clipes; cauda que arrasta no chão; renda e tecido transparente, que pedem recorte ou transparência no material; peça amarrada na cintura; traje inflado que passa do vão entre braço e tronco. Entram como recusa com motivo, para a ferramenta não entregar uma versão errada.

Acessório: cinto, cachecol e gravata são `faixa`, e as pontas soltas são uma corrente de 2 ou 3 ossos. Mochila, óculos, coldre, capacete e relógio são peças `rigida`, modeladas como qualquer peça do repositório e presas por uma pose num ponto nomeado. A alça da mochila é `faixa` com pele. O capacete esconde o cabelo. As famílias `fixador` e `cabo` podem servir a fivela, botão e cordão [S]. A montagem persistida só aceita pose rígida entre peças, sem osso [L, `MONTAGEM-PERSISTIDA.md`]; falta a âncora presa a um osso, que a frente 4 também aponta. Armadura [M, `8-placa.txt`], placa presa a um só osso, com 8 mm de folga:

| Placa | Pior nos clipes | Pontos a mais de 1 mm |
| --- | --- | --- |
| joelheira, braçadeira | 0 mm | até 0,1% |
| coxote, greva | 7 mm | até 0,2% |
| peitoral da costela ao peito | 24 mm, contra o braço | 6,4% |
| peitoral até a cintura | 35 mm | 15,3% |
| ombreira no braço / no osso auxiliar | 22 / 49 mm | 4,1 / 17,0% |

Placa inteira serve ao meio do osso e à cabeça. O peitoral termina na costela, e o abdome é outra placa. A ombreira fica no braço, em duas ou três lâminas. Cota de malha e couro mole são roupa com pele. Armadura não precisa de família própria agora: é um conjunto de placas com regra de folga na junta.

## 3. Camadas, e a saia e o casaco em perseguir-a
A ordem é pele, 1 roupa de baixo, 2 principal, 3 intermediária, 4 casaco, 5 por cima, e o campo `sobre` resolve casos como bota sobre calça. Cada camada nasce da superfície da anterior, e não da pele. O passo mínimo proposto é 4 mm na justa e 8 mm nas outras. A face coberta por inteiro sai, com uma sobreposição de um anel na barra. No painel aberto a perna aparece, então ela fica e recua 15 mm sob o pano. O fundo em milímetro engana aqui: um casaco com 47 mm de entrada mal mostra pele, porque a entrada fica atrás da barra. A medida que acompanha o que se vê é a parte da imagem do pano em que a pele aparece por cima dele, em 8 vistas e 10 instantes. Em porcentagem [M]:

| Forma de mover o pano | Ossos a mais | perseguir-a: saia / casaco à coxa / casaco à canela | trote-a: saia / casaco à coxa | Com recuo de 15 mm, perseguir-a |
| --- | --- | --- | --- | --- |
| mola em tempo real | 24 a 27 | 5,6 / 3,2 / 5,4 | 2,9 / 1,7 | 2,1 / 2,4 / 2,4 |
| simulado e gravado em ossos | 24 a 27 | 3,3 / 1,2 / 2,8 | 2,4 / 0,2 | 1,2 / 0,5 / 1,6 |
| simulado, ponto a ponto | sem ossos | 1,5 / 0,8 / 2,0 | 1,3 / 0,05 | 0,6 / 0,4 / 1,0 |
| peso liso do corpo | 0 | 1,3 / 1,6 / 1,4 | 0,6 / 0,8 | 0,9 / 0,9 / 1,0 |
| peso liso e correção por quadro | 24 a 27 | 0,8 / 0,3 / 0,6 | 0,2 / 0,00 | 0,6 / 0,3 / 0,4 |

No arrastado-a, o peso liso com 15 mm de recuo dá 0,00% na saia e 0,02% no casaco. A folha `5-perseguir-a-3--90.png` mostra o preço dele: o pano acompanha a coxa como borracha, com 1% das arestas esticadas mais de 2 vezes em perseguir-a (2,1 no casaco à coxa e 2,7 na saia), contra 1,3 no pano simulado, que tem o caimento melhor. Nenhuma opção chegou a zero na corrida. Copiar o peso do ponto da pele mais perto rasga o painel entre as pernas, com esticão de 3,3 a 4,8 vezes; isso serve à casca e não ao painel. A saia também precisa caber na passada. A volta da barra tem 1.620 mm na saia de prova, e as pernas em perseguir-a pedem 1.560; no casaco à coxa são 1.340 contra 1.345. Essa conta sai antes de gerar a malha e recusa a saia justa num corredor.

## 4. Pesos e custo
| Opção | Custo |
| --- | --- |
| casca com peso do corpo | nenhum osso a mais |
| painel com peso liso | nenhum osso a mais; vale em qualquer clipe e na mistura entre clipes; 2 e 4 ossos por ponto saem quase iguais |
| painel corrigido e gravado | 9 correntes de 3 ossos; cerca de 98 KB nos seis clipes de trote e corrida e 380 KB nos treze [C, giro e posição a 30 por segundo], por roupa e por classe de corpo; 3 a 15 s de cálculo por clipe [M] |
| mola | 0,2 a 0,6 ms por personagem e quadro em JavaScript [M]; na Unity não medi |
| simulação | 12 a 30 s por clipe, 256 triângulos por face [M]; repete por corpo, roupa e clipe |

O pano gravado não foi medido na mistura entre dois clipes, e ali pode entrar na perna. Por isso o peso liso segue como reserva. O pano existente (`queda.js`) usa um perfil reto como apoio e não serve direto ao corpo; aproveitam-se as restrições, a colisão na aresta e na face e a regra de contas que repetem em qualquer máquina. O protótipo usa seno e exponencial e ainda não cumpre essa regra. A simulação da saia longa não fechou o ciclo (volta a 428 mm).

## 5. Tecido detalhado
O módulo de textura já faz a cor com trama, manchas e rasgos em azulejo de 0,5 m. Relevo e aspereza existem para cinco tipos, nenhum deles tecido [L, `mapas.js:24`]. Um ponto da tela a 1 m vale cerca de 1,1 mm [C, 1080 linhas, 60 graus], e um fio de 1,8 mm quase não aparece; de 2 m em diante some. No simples, cor lisa, três ou quatro tons e costura, barra e gola marcadas pela cor. No médio, dobra pintada na imagem do corpo, em lugares fixos: cotovelo, axila, virilha, atrás do joelho e cintura. No realista, normal e aspereza por tecido (algodão, jeans, lã, couro, malha, náilon), com a direção do fio seguindo o trecho. A dobra que surge na pose sai de uma cor ou normal misturada pelo ângulo da junta e pede material próprio na Unity; no low poly, uma ou duas arestas no cotovelo e no joelho bastam [S]. Normal e aspereza dependem de plano que as autorize, pela regra do `CLAUDE.md`.

## 6. Estado da roupa
`estado` é uma camada com intensidade de 0 a 1: gasta (clareia joelho, cotovelo, barra), suja (sobe da barra e do assento), molhada (escurece, baixa a aspereza e a folga), sangue e rasgada. Aplica-se a qualquer peça, como o zumbi se aplica a qualquer pessoa. O rasgo da ferida hoje é um campo dela, e só existe onde há pano [L, `ferida.js`]. Ele passa a pertencer à roupa: a peça tem um buraco nomeado, e a ferida pede o buraco à peça de cima. Com a pele coberta retirada, o rasgo precisa manter a pele sob ele.

## 7. Troca no jogo
A mesma ficha é gerada de novo para cada corpo. A malha pronta não serve a outro: no peito, uma largura 20% maior avança cerca de 32 mm [C], quatro vezes a folga de 8. Para trocar no jogo, exporta-se a peça por classe de corpo, com a lista de faces do corpo que ela esconde. A multidão sai fundida, em uma malha e um material: 40 corpos deram 202 chamadas, contra 3.172 com 16 materiais [M da frente 4]. São cerca de 5 chamadas por corpo, então cada peça separada deve somar outras 5, e quatro peças em 40 corpos dariam perto de 1.000 [C]. Peças separadas ficam para o jogador. A roupa não precisa somar material se todas usarem a mesma imagem de cores.

## 8. Medidas novas
1. `pele-a-mostra`: a medida da seção 3. Pisos iniciais: 0% em repouso, 0,1% no andar e, na corrida, 1% na multidão e 0,5% no personagem de perto, com até 3% na pior vista. Em perseguir-a, com recuo, o peso liso ficou entre 0,6 e 1,0%, com pior vista de 2,8 a 4,4%, e a correção entre 0,3 e 0,6%, com 1,6 a 3,6%.
2. `cabe-na-passada`: volta da barra dividida pela volta das pernas em cada clipe; recusa abaixo de 1,0 e avisa abaixo de 1,1.
3. `folga-entre-camadas`: distância na face inteira, em repouso, no mínimo 3 mm.
4. `esticao-do-pano`: 1% das arestas acima de 1,5 avisa e acima de 2,5 recusa.
5. `nao-veste`: gola menor que o pescoço, manga ou cós menor que o membro, cano de bota menor que a panturrilha, peça sem abertura menor que a cabeça ou o quadril por onde passa.
6. `barra-solta`, `buraco-sem-pele` (face retirada à vista) e `tranco` (salto do pano entre quadros).

O ensaio planta 12 defeitos e 12 peças boas: acha 12 e acusa no máximo 1. A pessoa julga caimento e silhueta.

Marca ou uniforme real: a imagem não entra no repositório, e logotipo, brasão, listras registradas e nome não se reproduzem. Aproveitam-se corte e função (farda, jaleco, uniforme de time) com cores e insígnia inventadas. Uniforme atual de polícia, exército ou socorro sai genérico.

## Fatias
| # | Entrega visível | Gate | Arquivos |
| --- | --- | --- | --- |
| 1 | conferente de roupa sobre a camiseta e a calça de hoje, com folha de imagens | 12 de 12 defeitos plantados, até 1 falso; até 60 s por peça nos 13 clipes | `procedural/familias/roupa/medidas.js`, `tools/roupa/` (novos) |
| 2 | ficha e casca: camiseta, moletom, bermuda e blazer fechado em três larguras de corpo | pele à mostra até 0,1%; mesma malha em duas gerações; os quatro personagens salvos sem mudar o sha256 | `procedural/familias/roupa/` (novo); lê a superfície publicada pela frente 1 |
| 3 | saia, vestido e casaco aberto com peso liso e recuo | andar 0,1%, corrida 1%, pior vista a rever com a pessoa; barra cabe na passada | `roupa/painel.js` |
| 4 | camadas e detalhes: gola, punho, bolso, zíper, capuz; 10 roupas combinadas | 45 pares, 0 cruzamento em repouso; 95% dos permitidos passam | `roupa/camadas.js`, `roupa/detalhes.js` |
| 5 | bota, luva, boné, cinto, mochila, óculos e capacete | peça rígida entra até 5 mm nos clipes | `roupa/acessorio.js`; âncora em osso no exportador, com a frente 4 |
| 6 | estado e tecido: suja, gasta, molhada, rasgada; seis tecidos | leitura a 1, 5 e 25 m julgada pela pessoa; mesmos bytes | `modulos/textura/`, `corpo/ferida.js` |
| 7 | painel corrigido e gravado, para personagem de perto | corrida 0,5%; mistura entre clipes medida; até 100 KB nos seis clipes rápidos | `roupa/assentar.js`, `modulos/movimento/` |
| 8 | armadura leve e pesada por placas | junta abre nas 17 poses sem placa entrar mais de 5 mm | `roupa/placa.js` |
| 9 | realista: casca densa, pregas e pano simulado | pano fecha o ciclo a 5 mm; mesmos bytes no Windows e no CI | `roupa/`, `familias/tecido/` |

A fatia 1 pode começar já, porque só lê o corpo. As fatias 2 a 5 e 7 esperam o contrato de superfície da frente 1. A 6 espera a pintura do plano ativo e pode correr junto com a 3 e a 4. A 8 corre junto com a 7.

## Riscos e parada
- Se o casaco não ficar em até 1% na corrida em três tentativas da fatia 3, a corrida usa casaco à cintura ou fechado, e a fatia 7 decide o resto.
- Se o esticão do peso liso parecer borracha para a pessoa, a fatia 7 sobe de lugar.
- Se a roupa precisar ler anel do corpo por número, para e se refaz o contrato com a frente 1.
- Limites desta análise: uma pessoa, três clipes de treze no painel, uma largura de pano, e clipes que já põem a mão a até 26 mm dentro do casaco no arrastado. A Unity não foi medida.

## O que não foi citado
Ordem e conjuntos permitidos de peças, para o sorteio não vestir capuz com capacete; roupa por estação, função e classe; o cabelo sob chapéu; a versão de longe da roupa, que deve voltar a ser volume do corpo; sombra do pano com uma face só, que exige avesso ou espessura; o vento; a roupa em corpo de criança, idoso e grávida, com caimento próprio; o boneco caído, em que o pano gravado não vale; e criança sempre vestida.

## Decisões da pessoa
1. Na multidão, casaco que acompanha a perna um pouco como borracha, sem custo a mais? Recomendo sim, e a correção gravada só em personagem de perto.
2. Roupa fundida na multidão e separada só para o jogador? Recomendo sim.
3. Primeiras roupas: recomendo moletom, blazer aberto, jaleco, bermuda e saia, que mudam mais a silhueta de longe.
4. Uniforme sempre genérico, sem insígnia real? Recomendo sim.
5. Normal e aspereza em tecido só na fase realista? Recomendo sim, porque o estilo de hoje é de massas de cor.
