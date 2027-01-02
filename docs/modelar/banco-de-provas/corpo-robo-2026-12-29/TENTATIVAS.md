# Robô humanoide: o que se tentou

Uma seção por rodada, com o que valeu e o que falta. Forma e movimento só são aprovados pela pessoa.

## Fatias 1 e 2: palitos, blocos e movimentos, 2026-12-29

- O giro dos 14 ossos de controle, repartido em 24 ossos, erra no pior caso 0,071 grau e 0,24 mm nos dois robôs.
- O pé no ar ainda cai de ponta. Levantá-lo mais que 6 graus no controle passa do que dois motores no tornozelo explicam, e a repartição recusa.
- O script de ensaio balançava o braço junto com a perna do mesmo lado, e nenhuma medida acusava. Há um teste para isso agora.
- A caixa do plano, com 150 mm de altura, entrava 20 mm no motor do joelho. Ficou com 120 mm, com o fundo passando por cima do joelho.
- Na virada, a mão entrava até 50 mm no joelho que passava. Os braços abrem 15 graus antes do primeiro passo. Só a medida de peça contra peça, da fatia 5, pega esse defeito.
- O tronco inclinado 15 graus à frente não tira o peso de cima dos pés, porque parado o centro de massa fica atrás do meio da sola. O defeito plantado passou a ser a virada sem passar o peso para o pé de apoio.
- As faixas da ficha, cada uma sozinha, aceitavam combinação sem peça. A leitura da ficha recusa agora esses cruzamentos.

## Fatia 3: três desenhos, 2026-12-29

Três críticos sem contexto, três ordens de letras, e um corpo humano em partes rígidas entre os desenhos.

| Desenho | Crítico 1 | Crítico 2 | Crítico 3 | Média |
|---|---|---|---|---|
| A, conchas lisas | 6 | 6 | 6,5 | 6,2 |
| B, estrutura à vista | 5 | 6 | 5 | 5,3 |
| C, placas facetadas | 6 | 6,5 | 6 | 6,2 |
| corpo humano plantado | 5 | 4,5 | 5 | 4,8 |

Os três críticos leram os desenhos como robô que existe hoje, sem rosto nem símbolo, e reconheceram o corpo plantado como figura humana. O A foi preferido por dois deles e o C por um. Dois citaram, para o A, a mesma família de humanoides atuais de capacete liso com faixa, e por isso a cabeça precisa de traço próprio. O segundo caso plantado, de dois círculos no visor, não foi feito.

Defeitos que os três apontaram em todos os desenhos, e que vêm do lugar dos motores:

- ombro como disco preso por um toco, fora do tronco;
- dois discos grandes para fora, atrás do quadril;
- disco atrás do calcanhar, lido como roda;
- cintura e pescoço como pinos finos e nus;
- mão em pá, sem polegar legível.

Na virada, dois motores do quadril entram 2,0 mm um no outro no primeiro robô e 4,6 mm no pesado. O teto de vértices é o que aperta: A e B passam de 5.300 dos 5.400.

## Fatia 4: os blocos no jogo, 2026-12-29

Com o desenho A, na Unity 6000.6.11f1 e no Blender 5.3.1. Em 37.056 posições de osso dos 8 clipes, o pior erro foi de 0,0009 mm e 0,0002 grau, e os três ossos no mesmo ponto não deram problema. O arquivo com o eixo do cotovelo trocado foi recusado pela comparação de ossos de `exportar.mjs`; o pacote sozinho o aceita. O desenho A tem 4.392 triângulos e 5.315 vértices e não serve ao celular.

## Nível realista, primeira montagem, 2026-12-29

Os motores mudaram de lugar antes da carcaça: o de abrir o quadril ficou centrado na junta, o de inclinar foi para dentro da bacia, nada sai mais de 45 mm para trás e não há disco atrás do calcanhar. O robô tem 56 ossos e 59.554 triângulos, com 0 pares se atravessando em 60 instantes de cada movimento.

| Desenho | Crítico 1 | Crítico 2 | Média |
|---|---|---|---|
| realista | 7 | 7,5 | 7,3 |
| A, conchas lisas | 4,5 | 5,5 | 5,0 |
| C, placas facetadas | 4 | 4,5 | 4,3 |

O realista tem 15 vezes mais triângulos que os outros dois, e parte da diferença vem disso. Nenhum crítico o leu como cópia, e os dois o puseram na família dos humanoides atuais. Um terceiro crítico, que o comparou com as referências da pessoa, deu 5,5 de proximidade e achou as costas parecidas demais com as da referência: caixa central com grelha embaixo e cabo duplo descendo até a cintura.

Defeitos que mais se repetiram: bacia estreita, com vazio entre ela e as coxas; cintura fina; canela que afina em lâmina e cilindros aos lados do tornozelo; dedos finos num cacho preto; pescoço fino; ombro em bloco com tampa redonda.

## Nível realista, segunda montagem, 2026-12-29

O arranjo dos motores e os volumes grandes foram refeitos antes do detalhe: bacia com mesa sobre os quadris, motor de cintura de 117 mm, garfo reto na canela, ombro em garfo e pescoço de 80 mm. O robô tem 98.340 triângulos e 472 peças, com 0 pares se atravessando em 60 instantes de cada movimento e com cada junta 3 graus fora nas poses-chave. A conferência nova de peça solta, `realista.mjs conferir`, achou a ponte do ombro torcida e parafusos flutuando, que nenhuma medida anterior acusava.

| Desenho | Crítico 1 | Crítico 2 | Média |
|---|---|---|---|
| segunda montagem | 7,1 | 7,2 | 7,2 |
| primeira montagem | 6,9 | 6,8 | 6,9 |
| A, conchas lisas | 3,8 | 4,2 | 4,0 |

O ganho é de 0,3, dentro do que dois críticos divergem, com 65% mais triângulos: detalhe a mais não compensa volume errado. Contra as referências, a proximidade foi a 6, e a sequência de peças da perna ficou parecida demais com a delas.

Defeitos que mais se repetiram: bacia em forma de taça, que não abraça os quadris; mão que não fecha na caixa, com o polegar afastado da palma; coxa e canela lisas; pés como solas baixas sob um tornozelo fino; pescoço de pinos miúdos.

Na primeira chamada, os dois críticos receberam nomes no lugar dos caminhos das figuras e não julgaram nada; a mesma falha já tinha acontecido no corpo. O caminho das figuras passa a ser escrito por quem conduz, e o júri sem nota para o trabalho.

## Nível realista, terceira montagem, 2026-12-29

Pernas, braços e tronco foram redesenhados sobre a lista do júri anterior, com os mesmos 98.342 triângulos, 579 peças e 0 pares se atravessando. A conferência passou a olhar o vão sob os motores de girar, por onde o fundo aparecia através do membro, e o curso inteiro do pescoço.

| Desenho | Crítico 1 | Crítico 2 | Média |
|---|---|---|---|
| terceira montagem | 7 | 6 | 6,5 |
| segunda montagem | 6,6 | 6,7 | 6,7 |
| primeira montagem | 6,3 | 6,3 | 6,3 |

Empate com a segunda, e a proximidade das referências caiu de 6 para 5. Por região os críticos concordam mais do que na nota:

| Região | Melhor | Por quê |
|---|---|---|
| cabeça e pescoço | terceira | visor largo com moldura, discos laterais, nenhum rosto |
| mão e pega | terceira | falange cheia; ainda falta a palma encostar e o polegar se opor |
| joelho, coxa e pé | terceira | motor escuro no joelho, placas na coxa, peito do pé |
| peito | segunda | casca curva, na linguagem dos membros; as facetas planas da terceira leem como caixa dobrada |
| costas | segunda e terceira | a segunda pela riqueza, a terceira pelo módulo integrado |
| canela de frente | nenhuma | tábua reta com vão no garfo |
| bacia | nenhuma | na primeira, pendurada; na segunda, taça; na terceira, bandeja |

A bacia falhou três vezes pela mesma razão: era um volume pousado por cima de motores que giram. O eixo de inclinar a coxa é o primeiro da perna e corre de lado a lado, então o que gira em volta dele pode ser um barril de revolução, e a bacia, um arco concêntrico que o cobre com folga constante.

## Nível realista, quarta e última montagem, 2026-12-29

Bacia em dois arcos concêntricos ao eixo de inclinar a coxa, canela com panturrilha, pé em sapato contínuo, peito em cascas curvas, ombro em calota e seis materiais, com 97.774 triângulos, 491 peças e 0 pares se atravessando em 60 quadros por movimento. No pegar, a palma fica a 0,4 mm da caixa, os dedos a menos de 1,7 mm e o polegar a 1,8 mm, sem entrada.

| Desenho | Crítico 1 | Crítico 2 | Média |
|---|---|---|---|
| quarta montagem | 6,6 | 6,2 | 6,4 |
| segunda montagem | 6,3 | 6,4 | 6,4 |
| terceira montagem | 6,5 | 5,8 | 6,2 |

Empate de novo, e na proximidade das referências a quarta ficou em 5 contra 6 da segunda. Nenhuma parte foi lida como cópia. O laço de forma para aqui, porque duas rodadas seguidas trocaram um defeito por outro sem subir a nota. O voto por região, dos dois críticos:

| Região | Crítico 1 | Crítico 2 |
|---|---|---|
| cabeça e pescoço | quarta | quarta, com diferença clara |
| peito | quarta | quarta |
| costas | segunda, com diferença clara | segunda, com diferença clara |
| ombro e braço | terceira | segunda |
| mão e pega | igual | igual |
| cintura, bacia e quadril | segunda | segunda |
| coxa e joelho | terceira | terceira |
| canela | segunda | segunda, com diferença clara |
| pé | igual | igual |
| materiais | igual | segunda |

- A bacia em arco cobre os motores, mas os dois a leram como saia; o topo preto da coxa leu como peça faltando, e a calota do ombro, como bola lisa.
- Seis materiais lisos não bastaram para o júri ver metal, tinta e borracha como coisas diferentes: sem variação de brilho dentro da mesma peça, tudo lê como um plástico só.
- A tampa do quadril batia 1,2 mm na carcaça no virar, e os 20 instantes iguais por movimento não passavam por ali. A conferência passou a incluir o instante em que cada junta chega ao fim do giro.
- No pegar, o peso fica a 2 mm da borda dos pés, contra 11 na terceira. No medir, só o polegar encosta no medidor, porque o movimento o põe 39,5 mm abaixo da palma.

## Nível realista, junção por região, 2026-12-30

A pessoa pediu a junção das partes que os críticos preferiram: cabeça, pescoço, peito, mãos e pés da quarta, costas, bacia e canela da segunda, ombro, coxa e joelho da terceira. São 95.172 triângulos, 518 peças e 0 pares se atravessando em 60 quadros por movimento e no fim do giro de cada junta.

| Desenho | Crítico 1 | Crítico 2 | Média |
|---|---|---|---|
| junção | 6,5 | 6,7 | 6,6 |
| quarta montagem | 5,5 | 6,2 | 5,9 |
| segunda montagem | 5,5 | 5,9 | 5,7 |

É o primeiro ganho acima de meio ponto em três rodadas, e os dois críticos a puseram em primeiro. Contra as referências ficou em 5, com 4 da segunda na mesma folha, e nenhuma parte foi lida como cópia. O voto por região valeu mais do que a nota do conjunto: redesenhar o robô inteiro três vezes não rendeu, e escolher por região rendeu numa rodada.

- O metal usinado saiu em tom de bronze e a pintura quase branca. Os três críticos estranharam um ou outro, e depois do júri a pintura voltou à prata e o usinado ficou neutro. O júri não viu essa mudança.
- A conferência das emendas aceitava até 10 raios vazados e deixou passar uma fresta de 5 no quadril. O teste agora exige 0 em todas.
- O motor de girar o quadril furava a carcaça do próprio osso desde a segunda montagem. Nenhuma medida compara peças do mesmo osso, porque as que se apoiam entram uma na outra de propósito; quem acha isso é o desenho de perto.
- O peso no pegar passou de 2 para 8 mm dentro dos pés.
- Continuam fracos: pé e tornozelo, cintura em pilha de anéis, canela lisa na frente e dedos em blocos.

## Níveis de computador e celular, 2026-12-30

Cada volume da junção foi refeito com poucas seções sobre as mesmas medidas, sem decimação automática.

| Nível | Triângulos | Vértices | Materiais | Arquivo sem clipes | Nota |
|---|---|---|---|---|---|
| computador, de perto | 4.494 | 5.146 | 3 | 198.672 bytes | 6 e 6,2 |
| celular, no tamanho da tela dele | 1.796 | 2.232 | 1 | 104.796 bytes | 6,3 |

Na mesma folha o realista teve 8 e 7,8 e o desenho A, 4 e 4,5. Os críticos leram os níveis como o mesmo robô.

- Os níveis passavam nos testes próprios e falhavam no contorno (2,83 pontos) e na folga de 17 motores, porque nenhum teste os comparava. `tools/corpo-robo/niveis.test.mjs` agora compara.
- O contorno ficou em 1,50, no teto. Uma varredura com 12 rumos e 6 instantes por movimento achou 1,63, que o teste não olha.
- O contato mudava com a amostra: 0 pares em 20 quadros e 0,4 mm de entrada em 4 ou 60. O fim do giro de cada junta entrou nos testes dos níveis.
- Face virada para dentro só é achada pelo volume com sinal da peça, conferido no teste de cada nível.
- Defeitos que ficaram: mão em luva com os dedos fundidos, manchas de luz em cunha nos antebraços, coxas e punhos, pé em cunha, peças que parecem soltas atrás da canela e na lombar, e quadril que some de frente no celular.

### Rodada de acabamento dos dois níveis, 2026-12-30

| Nível | Crítico 1 | Crítico 2 | Triângulos |
|---|---|---|---|
| computador, novo | 4,8 | 5,8 | 4.498 |
| computador, anterior | 4,5 | 5 | 4.494 |
| realista, na mesma folha | 7,4 | 7,5 | 95.172 |

O nível novo ficou em primeiro entre os dois nas duas ordens, por diferença pequena, vinda dos dedos separados e da panturrilha. As notas não se comparam com as da folha anterior, que tinha o desenho A no lugar da versão velha.

- As manchas de luz vinham das normais somadas por triângulo e pela área: mudavam com a diagonal do quadrilátero em até 81 graus. Contadas por quadrilátero e pelo ângulo do canto, nenhuma diagonal à vista tem quina. `realista-nivel-perto-luz.test.mjs` planta a conta antiga.
- O contorno entre os níveis foi de 1,63 para 1,46 na varredura de 576 vistas, que agora é `npm run robo -- exportar gravar --varredura`. O teste olha as 11 piores.
- No celular, pé claro, dedos pretos e disco preto no quadril perderam por 5,8 a 6 para a versão anterior. Pé, dedos e tampa voltaram às cores do nível de perto, e ficaram a gola e a panturrilha novas. O júri não viu essa última troca de cores.
- A tampa do quadril menor que o motor mudava o contorno para 1,67 e soltava a peça; os testes recusaram.
- De perto, o que falta a 4.498 triângulos é orçamento: facetas, saídas de ar e falanges não cabem.

## Nível principal, 2026-12-30

A pessoa aprovou a criação de um nível de 15 a 20 mil triângulos, para personagem principal visto de perto em computador.

| Nível, na mesma folha | Crítico 1 | Crítico 2 | Triângulos |
|---|---|---|---|
| realista | 7,3 | 7,4 | 95.172 |
| principal | 6,8 | 6,8 | 19.846 |
| computador | 5 | 5,3 | 4.498 |

Os dois críticos deram a mesma ordem, com as letras trocadas. De corpo inteiro o principal e o realista quase se confundem; a diferença aparece de perto, nos discos poligonais e nos parafusos que saíram.

- Reduzir as peças do realista pelo desvio permitido não chegou ao teto: 49.700 triângulos com 0,8 mm. As três regiões foram refeitas com poucas seções sobre as mesmas medidas.
- O contorno preto furava a tampa da coxa em 0,33 mm, e só o desenho mostrou, depois do júri. As duas peças são do mesmo osso, que nenhuma medida compara. `contornosQueFuram` agora acha o caso, e a tampa ganhou as colunas do contorno, com 16 triângulos a mais.
- `contatoDasMaos` devolvia 0 quando nenhuma peça tinha o nome de ponta de dedo, que se lia como contato perfeito, com a ponta 0,32 mm dentro da caixa. Agora recusa.
- `folgasDasFaces` media do meio dos vértices, que anda para o lado com chanfro, e acusou 5,4 mm a mais no quadril. Agora mede do meio dos extremos, e as 29 folgas são iguais às do realista.
- Com cada junta 3 graus fora havia 6 pares de peças entrando, enquanto os testes das regiões davam tudo vazio. `realista-nivel-principal-inteiro.test.mjs` cobre as juntas onde houve entrada; a varredura de todas é só manual.
- O pacote não aceita o nível: pediria 20.000 triângulos, 22.000 vértices e 4 materiais num perfil próprio. O arquivo passou na Unity com o teto elevado só na memória do ensaio, e no Blender, com osso a até 0,0038 mm.
- Ainda não há medida para o motor que aparece através da carcaça do próprio osso.
- Defeitos que ficaram: discos e joelhos poligonais, dedos em blocos com folga, pés lisos e um só cinza na carcaça.
- O CI recusou o envio pelo tempo dos testes. `realista-contato.js` criava vetores novos em cada ponto levado de uma peça a outra; com a mudança de lugar em doze números, uma virada mede em 4,4 s em vez de 10,5, com os mesmos 1.319 pares e diferença de até 4e-10 mm. O contorno entre níveis caiu à metade, igual em 192 vistas.

## Carcaça lisa, cintura, bacia, quadril e coxa, 2026-12-31

Primeira região da carcaça pedida com as imagens novas. O robô inteiro fica com 96.942 triângulos, 503 peças e 0 pares se atravessando em 6 instantes por movimento, no fim do giro de cada junta e com cada junta 3 graus fora.

| Desenho | Proximidade das referências, um crítico |
|---|---|
| lisa, antes da correção | 6 |
| placas | 4 |

O crítico leu a lisa como outro robô do mesmo tipo, e não como cópia. A nota é da montagem anterior à correção, e a corrigida ainda não passou por crítico.

- A parte de cima da coxa é uma malha só, que se abre em volta do motor de abrir. Com ângulos diferentes abaixo e acima do corte, a face de fora ganhava uma linha horizontal; com os mesmos ângulos na altura toda, a linha some.
- O anel do disco afundava na coxa quando a frente avançava abaixo dele, e os anéis dos motores saíam duplicados, um de cada carcaça. O primeiro só o desenho mostrou, e o segundo, o teste de nome repetido. `realista-lisa.test.mjs` cobre os dois.
- A emenda da coxa lia como dois cilindros empilhados com vão de 3 mm e borda de 3. Com vão de 2 e borda de 1,2 lê como linha.
- Fica diferente da referência a bacia estreita: com 170 mm entre os quadris, sobram 79 mm para a bacia entre as pernas. Alargar pede outra distância entre os quadris, que muda o esqueleto e todos os movimentos.
- A cintura ainda aparece alta, porque o peito de placas acaba acima dela. Isso se resolve com o peito liso.

## Carcaça lisa, peito, flancos, costas e gola, 2026-12-31

Segunda região. O robô inteiro fica com 97.128 triângulos e 477 peças.

| Desenho | Proximidade das referências, um crítico, só o tronco |
|---|---|
| lisa, antes da correção | 5,5 |
| placas | 3,5 |

O crítico voltou a ler a lisa como outro robô do mesmo tipo. A nota é da montagem anterior à correção.

- Com a base quase da largura do peito, o tronco lia como barril. A base foi de 160 para 136 mm e o vinco subiu 14 mm.
- O flanco escuro lia como vão entre as cascas. Claro e rebaixado, com as tomadas maiores, lê como painel.
- A placa dividia todo quadrado pela mesma diagonal, e no alto do ombro, onde as colunas se inclinam, um lado só ganhava dobras de sombra. `placa` ganhou `diagonalCurta`, desligada por padrão, e `realista-lisa-peito.test.mjs` compara a sombra dos dois lados.
- A gola que cobria só a frente acabava em ponta e deixava ver um vão atrás. Agora dá a volta inteira.
- A coluna da cintura ficou solta do peito por 1,7 mm, o que `conferir` achou; o travessão entra 6 mm no tronco.

## Carcaça lisa, cabeça, pescoço e gola, 2026-12-31

Terceira região, antes dos braços, porque a pessoa apontou a cabeça como a maior diferença. O robô inteiro fica com cerca de 97.000 triângulos e 454 peças.

| Desenho | Proximidade das referências, um crítico, só a cabeça e o pescoço |
|---|---|
| lisa, antes da correção | 6 |
| placas | 3 |

O crítico leu a lisa como outro robô do mesmo tipo com a luz âmbar e com a azul clara, que aproxima mais. A nota é da montagem anterior à correção.

- O casco é um volume só, largo na aba e estreito no queixo. Com a aba quase horizontal sobre um bloco recuado, lia como boina; com a barriga subindo na diagonal do queixo até a ponta de trás, lê como casco.
- Em borracha o casco perdia a forma; em preto com brilho, a curva aparece.
- O contorno do rosto medido em linha reta fazia bico na lateral, onde a superfície vira. Medido sobre a curva da seção, não faz.
- O vidro ondulava porque cada altura do casco tinha a frente escrita à mão; com a frente numa curva só, fica liso.
- O pescoço de placas tem dois braços que saem da cabeça para fora. Na lisa a cabeça desce como língua entre duas faces do pescoço, que fica largo e fecha a fresta.
- `conferir` achou a gola 0,4 mm dentro do anel do giro, uma fresta sob o queixo e o queixo 0,8 mm no pescoço com a cabeça toda baixa. `realista-lisa-cabeca.test.mjs` cobre os três.
- A pessoa lembrou que as referências têm o rosto vazado e pediu para comparar. A versão vazada, na época `--carcaca=lisa-vazada`, tira o vidro e a nuca, fecha a cúpula por baixo e leva a cabeça pelo queixo até o eixo. A parede de cada lado é um corte fechado por altura; feita com `placa`, a face de dentro, que ali é um leque escondido, aparecia amassada.
- A pessoa ficou com a vazada, que passou a ser a cabeça da `lisa`. Entre a parede e a cúpula havia um degrau de sombra: o fundo plano da cúpula entrava na normal da barriga. O fundo agora é recuado atrás de uma beirada de 7 mm, e as pontas da parede mergulham na cúpula e no queixo.
- Ombros e braços, em 2027-01-01. A capa do ombro é uma malha só, tirada de um disco de eixo z fundido na manga de eixo y, com o vão do motor aberto para o lado do tronco. Na primeira montagem a fusão estufava a face e cobria metade da tampa; a manga passou a começar 36 mm abaixo do eixo. Pontos com espaço igual ao longo da volta deixavam o canto enrugado, e agora eles se juntam onde a curva dobra.
- O colar claro do ombro nasceu no osso que gira e batia no peito, no flanco e nas costas. Passou para o tronco, em volta do motor de inclinar, e o aro preto de placas saiu.
- Os oito movimentos não levam as juntas ao fim do curso. `cursoLivre` mede a faixa a partir do repouso: o ombro abre 30 graus (20 na de placas) e o cotovelo dobra 120 (105), e o limite declarado na ficha é maior nos dois.
- Mãos, em 2027-01-01. Com o tambor da junta preto, o dorso da mão virava faixas pretas e claras; o tambor passou a claro e o escuro ficou na palma, na ponta dos dedos, nos pinos e na base do polegar. O dorso de beirada reta encostava no tambor do dedo inclinado e a mão travava aos 10 graus, e a conferência de 3 graus fora da pose não mostrou; agora a beirada acompanha a inclinação de cada dedo e `realista-lisa-maos.test.mjs` percorre o curso inteiro. Um corpo de ponta plana junto do tambor deixa passar luz; a falange avança em volta dele do lado do dorso.
- O recorte da capa do ombro em rampa deixava o motor de girar aparecer em cacos; virou um degrau logo abaixo do flange, com o mesmo curso.
- Mão isolada, em 2027-01-01. A pessoa achou a mão estranha, e as folhas só a mostravam com o braço e a coxa; `robo -- realista ver` passou a ter a folha `mao`, com ela sozinha. Nessa vista apareceram o polegar solto da palma, os três gomos curtos por dedo e a almofada que parecia colada. Saíram o tambor e a almofada. A pessoa sugeriu junções como as da corrente de moto: cada dedo virou uma falange com duas placas e um pino em cada ponta, e uma ponta longa em curva. A junta 3 dos quatro dedos continua no esqueleto sem peça; no polegar as três giram peça.
- Acabamento da mão, em 2027-01-01, com cinco pontos aceitos pela pessoa. A falange, que era corpo mais duas placas, virou uma malha só, com garfo nas duas pontas; a emenda com a cabeça da junta tinha abas enquanto seguia a altura de cada coluna e ficou reta com um recuo único. O amassado do dorso ao lado do indicador vinha do vale cruzando as colunas da malha; as colunas passaram a andar com as nervuras. O punho trocou a gola escura por um anel claro e estreito, a palma dos dedos ficou escura, e cada dedo tem as próprias medidas. Os eixos e os cursos não mudaram. Para caber no teto dos braços, as tampas do ombro e do cotovelo perderam a borda que não aparecia. O teste do pegar passou do teto porque as medidas levavam os vértices do robô inteiro a cada instante; agora só levam os da peça lida, e as medidas dos 16 movimentos saem idênticas em um sexto do tempo.
- Direção dos dedos, em 2027-01-01. A pessoa perguntou se os dedos eram mesmo meio na vertical: os quatro pendiam de 10 a 13 graus para longe do polegar, inclinação posta para as pontas irem por baixo da caixa. Na carcaça lisa passaram a abrir em leque, -4, 0, 4 e 8 graus, com poses próprias achadas por varredura: as quatro pontas e o polegar ficam a menos de 2 mm da caixa sem entrar, e a ponta do polegar direito, que entrava 0,06 mm desde antes, saiu. Com o braço caído, a curva de descanso do médio e do anelar é limitada pela coxa. A de placas não muda. A pega da mão lisa não tinha teste de pontas e ganhou um em `realista-lisa-maos.test.mjs`.
- Canela e pé da carcaça lisa, em 2027-01-01. As referências param no joelho; dele saiu a parede da frente da coxa que desce como rótula, com o tambor escuro à vista atrás e por dentro. O resto deriva do que já estava aceito: a face clara com tampa rente do cotovelo, a casca contínua do antebraço, e o claro em cima e escuro embaixo da mão. A canela é uma malha só, com a beirada de baixo correndo pelas duas lâminas do tornozelo e pelo arco entre elas; biela, cabo e caixa saíram. Na primeira montagem a face do joelho morria rasgada dentro da canela, e passou a acabar numa ponta redonda 2 mm acima dela. A pele que envolve o motor de dobra por um lado é a mesma função no cotovelo e no joelho, e o braço saiu idêntico. Com a sola de bico mais comprido o peso fica mais folgado no agachar e no pegar.
- Níveis leves da carcaça lisa, em 2027-01-01. Refazer 15 arquivos à mão a cada mudança do realista não se sustentava; os três níveis saem agora de `realista-reducao.js`, que junta arestas e mantém os vértices de partida a até a flecha da nova superfície. Na primeira versão a saia da cintura e a câmera saíam abertas no meio do corpo, porque uma aresta de dentro ligava dois pontos do plano x = 0 e ficava com quatro faces depois do espelho; `realista-reducao.test.mjs` cobre as duas. Juntar num volume peças de ossos diferentes, a manga do punho com o pescoço da mão, abria vão e contato, e agora é erro. Um disco de seis lados furava a coxa com o canto, e `fase` gira o primeiro canto. Com 24 ossos os dedos são fixos: entre a caixa e o cabo do medidor sobram 3 mm, e nenhuma pose serve aos dois; ficou a pose solta, e `contatoDoNivel` tira da conta só o dedo no cabo. Mais fechada, a mão entrava 25 mm na coxa. Os níveis da carcaça de placas ficam na história do git, até `9c4a81ed0`.
- Robô de outro porte, em 2027-01-02. As peças da carcaça lisa têm mais de mil números presos às medidas do robô de 1,30 m, e trocar cada um por razão da ficha seria redesenhá-las. No lugar disso o desenho fica e o espaço se deforma: em volta de cada junta há uma semelhança com a escala do motor dali, que preserva eixo, folga e giro, e entre as juntas o osso estica. A primeira montagem já passou nas medidas dos oito movimentos, com 13 contatos. Eles tinham causa de porte e não de peça: a mão escalada pelo motor do punho chegava ao joelho e errava o medidor, que tinha tamanho fixo, e passou a acompanhar a altura, com o medidor; os dedos soltos fecham menos quando falta lugar entre a palma e a coxa; no braço grosso ou curto a palma aperta menos a caixa; no robô alto o cotovelo abre para o medidor ficar a 1 m. Quadril largo demais para a perna bate ao virar, e é recusado na ficha. O volume deixou de dizer se uma peça está do avesso, porque na gola de 40 triângulos o fundo cruza o topo sem nada aparecer; vale a direção das faces contra a luz delas. A instrução foi testada por um agente sem contexto, que fez um robô esguio de 1,75 m só por ela e achou o que a varredura do nível realista não via, porque ela deixava de fora os níveis leves: no corpo fino a mão raspava na coxa, a casca do tronco esticada num degrau curto furava a gola, e a grade que procura vão mudava de lugar com o porte. Os ombros deixaram de estreitar com o corpo, o tronco abre por igual desde o meio, a grade cresce com a região, e a redução alarga a flecha quando a pose dos dedos muda a conta. Duas conferências mediam por sorte: a fresta de 0,3 a 0,4 mm do ombro e do pescoço existe também no robô aprovado, e agora só conta o vão mais largo que o encosto de 0,6 mm; e a face encostada em outra peça passou a valer como coberta na conta da luz. A perna fora de 2% para mais ou para menos foi tirada da faixa: comprida, punha o dedo 2,6 mm dentro da caixa; curta, esticava o tronco até abrir um furo de 2 mm no canto do flanco do nível de perto. No desenho de perto do pesado a gola ainda furava as costas em 0,2 mm e a tampa da bateria alargava 15% embaixo, sem nenhuma conferência acusar: a correção da largura dos ombros entrava aos poucos ao longo da casca e em curva para os lados. Ela passou a valer inteira desde a base da casca, na mesma proporção até a borda, e a prova mede a gola contra as costas.

O crítico visual, no par lado a lado, não achou defeito que exista só no pesado e reconheceu a mesma família, mas deu nota 6 à leitura de carregador: a robustez engrossa tudo por igual, e a cintura, o fim da coxa e o meio do braço seguem finos como no de referência. A saída proposta à pessoa é uma escolha nova de massa, que engrossa essas três partes sem mexer nas juntas. O aceite da forma está em aberto.

A pessoa viu dois defeitos no ombro do pesado, e os dois já estavam no robô de referência. Embaixo da capa havia uma ruga em meia-lua, onde o disco se fundia na manga num vale, e ali a face inchava 0,5 mm e cobria o friso escuro da tampa em 6 de 56 pontos; ao lado do colar do ombro, o painel do flanco acabava cedo e deixava um buraco preto. A capa foi refeita com a manga entrando no disco, a face plana em volta do friso e as colunas de pontos alinhadas de um anel ao outro, e o painel sobe por trás do colar. A prova passou a olhar o friso das quatorze tampas redondas, e a redução dos níveis leves alarga a flecha também no robô de referência quando a conta passa do teto. O ponto preto que ficava nas costas, perto da gola, era uma ponta dela 0,66 mm para fora: a medida olhava só sete pontos por face, passou a olhar 45, e a borda da gola recuou 5,5 mm para dentro da casca das costas; na frente ela fica onde estava, porque o recuo ali abria uma fresta no decote. Nos níveis leves do robô aprovado ela furava de 1 a 3,7 mm, visíveis como uma mancha escura, e a conferência deles passou a recusar isso.

A pessoa viu depois a fenda aberta em cima do ombro, entre o peito e as costas, e as beiradas da cava e a gola com arestas e luz torta. A cava quebrava 3,1 mm de um trecho para o outro, porque a malha era repartida por igual e não pela curva; agora quebra 1,6 mm no pior ponto, com o mesmo teto de triângulos, tirando do avesso da gola e da parte lisa do peito. A emenda passou a ser um corte fino até o colar. Os dentes de luz na beirada do decote vinham do limite de suavização das placas, de 46 graus, igual ao ângulo da própria borda. O miolo passava 0,3 mm por cima da gola. Nos níveis leves, o apoio da cintura dependia de um vértice que sobrava por acaso, e o miolo passou a entrar neles, claro, no lugar do painel do flanco. Trocar a borda redonda por um chanfro só foi tentado e manchou a luz no robô completo. A prova passou a medir a quebra das beiradas e o miolo contra a gola.
