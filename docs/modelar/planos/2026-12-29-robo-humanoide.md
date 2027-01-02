# Robô humanoide de 1,30 m, completo: forma, juntas, movimento, níveis e exportação

**Estado:** ativo

**Núcleo:** não

**Território:** `procedural/familias/corpo-robo/`, `tools/corpo-robo/`, `docs/modelar/banco-de-provas/corpo-robo-2026-12-29/`

**Responsável:** a IA da sessão conduz, com um agente por fatia. A pessoa pediu o robô em 2026-12-29, completo e antes dos inimigos cartoon, e autorizou criar e gerir os planos desta linha. Forma ou movimento que ela não viu fica à espera dela, e nunca como aprovado.

**Repositório e base:** este repositório, sobre `bc527960f`. Filho da etapa 3 de [outros corpos com ossos](rascunhos/2026-12-29-outros-corpos-com-ossos.md), que fixa as regras comuns. Ativo, ocupa a sexta e última vaga de plano fora do núcleo.

As medidas lidas em cada robô estão, sem nome, em [LEVANTAMENTO.md](../banco-de-provas/corpo-robo-2026-12-29/LEVANTAMENTO.md). Medida que não tem linha lá é suposição.

## Problema observado

O gerador faz peça dura sem animação e corpo com ossos que só é de gente. Falta o corpo de peças duras que anda. Lido no código em `bc527960f`:

- A cadeia do movimento só aceita 1, 3 ou 4 ossos (`modulos/movimento/src/validar.js`), e a perna com um motor por osso tem 6.
- O corpo humano em partes rígidas faz cada peça entrar na vizinha para a junta não abrir. No robô, isso é defeito.
- O custo de vértice em peça dura não aparece em nenhum plano: cada quina repete vértices, e o teto deles, de 6.000 no computador e 2.500 no celular, chega antes do de triângulos.
- O curso de junta e o contato entre sólidos são medidos com uma junta por vez, em montagem, e nunca ao longo de um clipe.
- O atuador de catálogo tem de 2.794 a 3.610 triângulos, e o teto do personagem inteiro de perto é 5.000 no computador e 2.000 no celular.

Pergunta do plano: um corpo de 24 ossos, com um motor por eixo, sai de uma ficha, anda sem peça atravessar outra e chega ao jogo sem mudar o núcleo nem o módulo de movimento?

## O que um ensaio já respondeu

Em 2026-12-29, sobre `bc527960f`, um script descartável montou os palitos deste plano, resolveu os movimentos com 14 ossos de controle e repartiu os giros em 24 ossos, um por motor. O primeiro commit da fatia 1 o grava como teste, antes de qualquer outra coisa.

| Caso | Giro fora do eixo | Maior diferença de lugar | Leitura |
|---|---|---|---|
| andar a 0,8 m/s com a sola plana | 0,0001 grau | 0,02 mm | a repartição serve, sem mudar o módulo |
| virar 45 graus em dois passos | 0,06 grau | 0,35 mm | serve, se a dobra do joelho acompanhar o pé |
| parado, agachar, pegar uma caixa e desligar | 0 | 0,003 mm | serve; o pegar foi refeito, porque as palmas saíam tortas |
| andar com pouso de calcanhar | 0,28 grau | 0,62 mm | o tornozelo de dois eixos não faz este andar por inteiro |
| defeito: tornozelo com a ordem dos eixos trocada | 0,96 grau | 2,19 mm | as medidas de hoje deixam passar, e a conferência nova recusa |
| defeito: virar com o joelho preso ao rumo da bacia | 35 graus | 78 mm | recusado |

A repartição só é exata porque os três eixos do quadril e do ombro, e os dois do tornozelo, se cruzam num ponto. Cada motor fica deslocado ao longo do próprio eixo, o que mantém os discos em sequência à vista.

Um segundo ensaio, do mesmo dia e sobre o mesmo commit, pôs 14 blocos simples nos palitos. Em repouso, andando e pegando, nenhum bloco entra em outro. Com uma junta por vez, porém, um pé entra no outro com o quadril 10 graus para dentro, e o antebraço entra no motor da coxa com o ombro 3 graus para dentro. Os dois giros estão dentro do limite da junta, e por isso o limite e a faixa livre de batida são coisas separadas neste plano.

## Resultado

Uma ficha dá um robô de cerca de 1,30 m, em dois níveis, que fica parado, anda, vira, agacha, pega uma caixa, ergue um medidor e desliga, e que abre na Unity com cada osso no lugar. Outro robô, de porte diferente, sai só de outra ficha.

## Filtro Agent-First

- USAR DIRETO: `resolverMovimento`, `medirClipe` e `angulosDoOsso`; o peso de um osso por ponto; a exportação `.glb` com ossos e clipes; o pacote e os tetos dele.
- ENVOLVER: `auditarParDeSolidos`, para medir peça contra peça em cada instante do clipe; a conta do cabo, pelo mesmo motivo; a tira de quadros do movimento; a luz de estúdio, para o júri. O atuador, o elo e o cabo de catálogo servem de referência de forma e não entram inteiros.
- ADIAR: a cadeia de seis ossos e o formato comum de peças presas a ossos. A repartição e as conferências nascem na família, sem citar robô nas funções, e viram ferramenta comum quando a ossada as usar.

## Esqueleto

São 24 ossos: a bacia, 1 na cintura, 6 por perna e 5 por braço. A cabeça é fixa no tronco e a mão é uma peça rígida. Todos os níveis usam os mesmos ossos e o mesmo arquivo de movimentos. Contra os tetos, sobram 8 dos 32 do núcleo, 36 dos 60 do computador, 6 dos 30 da web e nenhum dos 24 do celular.

Cabeça móvel (2 ossos), mão que fecha (1 por mão) e hastes no tornozelo (4) passam do celular e ficam fora da primeira entrega. O robô olha para o lado pela cintura.

Posição em milímetro, no repouso com os braços pendurados, do lado esquerdo. O direito é o espelho. Os valores são os do primeiro robô e saem da ficha. Os limites estão em graus. O sinal negativo leva a coxa e o braço para a frente.

| Osso | Pai | Eixo | Limite | Lado, altura |
|---|---|---|---|---|
| `bacia` | nenhum | livre, é a raiz | sem motor | 0, 670 |
| `tronco` | `bacia` | girar | -150 a 150 | 0, 770 |
| `quadril-inclinar.E` | `bacia` | inclinar | -120 a 60 | 80, 670 |
| `quadril-abrir.E` | anterior | abrir | -20 a 90 | 80, 670 |
| `coxa.E` | anterior | girar | -60 a 60 | 80, 670 |
| `canela.E` | anterior | dobrar | 0 a 135 | 80, 365 |
| `tornozelo.E` | anterior | inclinar | -45 a 25 | 80, 60 |
| `pe.E` | anterior | lado | -20 a 20 | 80, 60 |
| `ombro-inclinar.E` | `tronco` | inclinar | -170 a 170 | 175, 980 |
| `ombro-abrir.E` | anterior | abrir | -10 a 150 | 175, 980 |
| `braco.E` | anterior | girar | -105 a 105 | 175, 980 |
| `antebraco.E` | anterior | dobrar | -135 a 0 | 175, 745 |
| `mao.E` | anterior | girar | -105 a 105 | 175, 525 |

O limite é o que o motor alcança, por projeto. A faixa livre é até onde a junta vai sem uma peça bater em outra, com o resto do corpo em repouso; ela é medida por par de peças, gravada ao lado da ficha e sempre cabe dentro do limite.

A contagem e a ordem dos eixos vêm do levantamento de 2026-12-29 em páginas e manuais públicos de robôs de 1,18 a 1,82 m, e os limites ficam na zona comum a eles. Os endereços trazem nome de fabricante e ficam fora do repositório. A distância entre os quadris (0,236 da perna) e o comprimento do pé (0,152 da altura) são proporções humanas de Winter, 2005, lidas na dissertação de M. H. P. Dekker, "Mechanical design of a humanoid robot's lower body", Universidade de Tecnologia de Eindhoven, 2010. A cópia lida não traz licença, e dela só entram esses dois números.

São suposição a altura da cintura, a do tornozelo, a divisão do braço, a largura e a altura do ombro. O ombro a 980 mm está em 75% da altura, contra 82% numa pessoa, e deixa 320 mm para pescoço e cabeça. A fatia 1 comparou com 1.060 mm e fixou 980: ao pegar a caixa, o braço vai a 91,9% da extensão com 980 e precisaria de 101,6% com 1.060.

## A forma nasce da ficha

O código lê só estes campos, e deles saem todas as posições da tabela do esqueleto: o quadril fica na soma de tornozelo, canela e coxa, e o joelho, o cotovelo e o punho saem dos comprimentos. O nome do robô não entra em nenhuma condição. A faixa vale para o tipo, com o robô pesado dentro, e o que passa do levantamento é suposição.

| Campo | Primeiro robô | Faixa aceita | De onde vem |
|---|---|---|---|
| altura | 1.300 mm | 1.150 a 1.850 | levantamento, com margem suposta |
| coxa e canela | 305 e 305 mm, 47% da altura | 44% a 51%, diferença de até 20% | levantamento |
| ombro ao punho | 455 mm, 35% | 34% a 38% | levantamento |
| altura do tornozelo | 60 mm, 4,6% | 4% a 7% | suposição |
| cintura acima do quadril | 100 mm, 7,7% | 6% a 10% | suposição |
| altura do ombro | 980 mm, 75% | 74% a 82% | suposição |
| distância entre os quadris | 160 mm, 0,236 da perna | 0,22 a 0,36 da perna | proporção humana; acima de 0,25, suposição |
| meia largura entre os ombros | 175 mm, 13,5% | 13% a 18% | suposição |
| parte do braço acima do cotovelo | 235 de 455 mm, 52% | 48% a 55% | suposição |
| palma ao eixo do antebraço | 32 mm | raio do motor do punho mais 4, até 50 | suposição |
| limites de cada junta | tabela do esqueleto | dentro do que o motor permite | levantamento |
| cores | carcaça, motor e sola | paleta atual | desenho próprio |
| largura total | 430 mm, 33% | 29% a 40% | levantamento |
| espessura do tronco | 210 mm, 16% | 15% a 20% | levantamento |
| pé | 200 x 80 mm | 14% a 18% da altura no comprimento | proporção humana; a largura é suposição |
| motor grande: quadril e joelho | 115 x 55 mm | 80 a 180 de diâmetro | levantamento até 123 |
| motor médio: cintura, ombro, cotovelo e tornozelo | 80 x 46 mm | 62 a 140 | levantamento até 88 |
| motor pequeno: punho | 55 x 50 mm | 40 a 80 | levantamento até 57 |
| folga entre peças que giram | 4 mm | 3 a 6 | suposição |
| folga entre placas paradas | 3 mm | 2 a 4 | suposição |
| espessura à vista da carcaça | 3 mm | 2 a 14 | suposição |
| seção, cobertura do motor, tronco, visor, chanfro e painel | conforme o desenho escolhido | tabela abaixo | desenho próprio |
| detalhe por nível | lista de peças de cada nível | sem peça fora da lista | este plano |

Três desenhos de carcaça disputam, sobre o mesmo esqueleto e os mesmos motores. Cada um é só um conjunto de valores na ficha.

| | A, conchas lisas | B, estrutura à vista | C, placas facetadas |
|---|---|---|---|
| Seção do membro | arredondada | viga estreita com chapa curta | seis lados, planos largos |
| Motor | só a face do disco aparece | disco inteiro aparece | meio disco, com moldura |
| Tronco | mais largo em cima, em gota | caixa com bateria destacada atrás | trapézio com cunha no peito |
| Visor | faixa curva que dá a volta | janela funda em cabeça baixa | cunha inclinada |
| Antebraço | cônico | vão entre duas barras | prisma que alarga no punho |
| Painel | linha única no meio | tampas parafusadas | linhas em diagonal |

Nenhum tem olho, boca, letra, símbolo ou arma. As cores são lisas e próximas da paleta atual: carcaça clara, motor escuro, sola preta. Desgaste e material novo ficam para depois da forma aprovada.

## Níveis de detalhe

Cada nível usa no máximo 90% do teto do pacote, em triângulos e em vértices, e a sobra fica para o que o robô carrega. Um disco fechado de n lados custa 4n - 4 triângulos e, com o lado liso, 4n vértices; o chanfro de uma borda soma 2n de cada. A caixa de chanfro nítido custa 44 triângulos e 96 vértices, e a caixa sem chanfro, 12 e 24. Foram medidos com o exportador em 2026-12-29, sobre `bc527960f`.

| | Perto, no computador | Celular, e longe no computador |
|---|---|---|
| Triângulos | até 4.500 de 5.000 | até 1.800 de 2.000 |
| Vértices | até 5.400 de 6.000 | até 2.250 de 2.500 |
| Motores | 8 de 24 lados e 15 de 16 lados, com uma borda chanfrada: 2.500 triângulos e 2.592 vértices | 23 de 12 lados, sem chanfro: 1.012 triângulos e 1.104 vértices |
| Carcaças, visor e resto | até 2.000 triângulos e 2.808 vértices, em 14 carcaças e detalhes | até 788 triângulos e 1.146 vértices; 5 caixas chanfradas e 9 sem chanfro gastam 328 e 696 |
| Mostra | chanfro, linha de painel, parafuso, tampa da bateria, cabo, tomada da nuca | forma, visor e motores |
| Some primeiro | nada | parafuso, linha de painel, cabo e tampa, nesta ordem |
| Nunca some | motor, folga de junta e visor | os mesmos |
| Materiais | até 3 | 1 |
| Malhas | 1 | 1 |

No nível de perto, os vértices que sobram dos motores dão para perto de 1.290 triângulos de placa chapada, e só a superfície lisa e curva chega aos 2.000. No celular, 14 caixas chanfradas não cabem. A fatia 4 mede isso com os blocos exportados e decide quais carcaças levam chanfro.

Cada nível sai numa malha só, porque o exportador grava uma malha por parte, o pacote não as junta e cada uma custa um desenho a mais na placa de vídeo. O nome da peça a que cada face pertence fica nos dados da família, para as medidas.

A folga entre as faces planas do disco e do suporte e a posição do eixo são iguais nos dois níveis. A folga em volta do disco muda com o número de lados, e isso é aceito na conta da tabela de medidas. Linha de painel pode virar cor no celular.

### Nível realista, pedido pela pessoa em 2026-12-29

A pessoa entregou cinco imagens de referência para uma variante mais realista. Elas valem como caráter da forma e nível de detalhe, nunca como medida, e ficam fora do repositório. O desenho é próprio: cabeça, rosto de luz, peito e costas não repetem os da referência.

O robô passa a nascer deste nível, e os de computador e celular derivam dele, como o corpo humano. O que muda:

- até 100.000 triângulos e 6 materiais de cor lisa, com metal, aspereza e luz própria constantes, sem textura: pintura prata, metal usinado, preto com brilho, borracha fosca, vidro escuro e luz. Eram 4, e os críticos das três primeiras montagens pediram a separação;
- conchas com borda arredondada, linha de painel rebaixada, parafuso, tampa, cabo e face de motor modelados;
- mão com polegar e quatro dedos articulados e cabeça que gira e inclina, até 60 ossos, com os 24 comuns no mesmo lugar e na mesma ordem. Os sete movimentos valem sem mudança, e os ossos a mais ficam no repouso quando o clipe não os cita;
- ficha própria, com ombro entre 78% e 82% da altura e cabeça menor. A altura do apoio da caixa sai da ficha, para o braço alcançar.

Ele só passa se vencer o desenho A no júri cego por mais de 0,5 e se nenhum crítico o ler como cópia de um produto. Passou nas três primeiras montagens. A quarta foi a última desta fatia e empatou com a segunda, em 6,4; o laço de forma parou. Em 2026-12-30 a pessoa escolheu juntar por região o que os críticos preferiram; a junção teve 6,6, contra 5,9 da quarta e 5,7 da segunda, e é dela que saem os níveis de computador e celular, com os 24 ossos comuns.

### Carcaça lisa, pedida pela pessoa em 2026-12-31

A pessoa entregou outras cinco imagens e pediu o robô mais próximo delas: membros em peças claras e contínuas, bacia e juntas escuras. As imagens ficam fora do repositório, porque uma delas traz um nome gravado. O corpo pode chegar perto nas proporções e no acabamento, e a cabeça segue o estilo com rosto fechado e desenho próprio; a regra de não copiar produto continua.

A carcaça é uma opção sobre os mesmos ossos, `montarRealista(ficha, { carcaca: 'lisa' })`, que só troca a direção dos quatro dedos, e a de placas segue como padrão, com os níveis que saem dela. As regiões são feitas uma por vez, e a pessoa vê cada uma. A cintura, a bacia, o quadril e a coxa foram aceitos; o peito, os flancos, as costas e a gola estão montados; a cabeça e o pescoço passaram na frente dos braços a pedido dela, estão montados e esperam a pessoa; os ombros, os braços e os antebraços estão montados, e a pessoa mandou seguir para as mãos, refeitas depois a pedido dela, com dedos de dois elos no lugar de três falanges; dali ela mandou seguir para a canela e o pé, que as referências não mostram e que estão montados e esperam a pessoa. O joelho dobra 110 graus, contra 105 na de placas. O ombro abre 30 graus antes de a capa encostar no motor, contra 20 na de placas, e o cotovelo dobra 120, contra 105; o limite declarado da ficha é maior nos dois, e movimento novo com braço aberto precisa passar por essa medida. A largura da bacia fica como está, se ela não pedir outra. A pessoa escolheu em 2027-01-01 a cabeça de rosto vazado, e a fechada saiu do código. A cor da luz também é dela: a de hoje é âmbar, e o azul claro das referências exige cor nova na paleta. `npm run robo -- realista comparar` desenha as duas lado a lado. Quando ela aprovar o conjunto, os níveis são refeitos sobre a lisa.

## Movimentos

Os clipes são próprios, em `procedural/familias/corpo-robo/`. Da biblioteca da pessoa se reaproveitam a conta da marcha e das poses, o pé preso no chão e as medidas. Os clipes de pessoa e de zumbi não servem como estão, porque pousam o calcanhar, torcem o pé e balançam a bacia. O `andar-vivo` em escala entra só como comparação do crítico, sobre um palito com tornozelo de três eixos.

| Movimento | Como é | O que o ensaio mostrou |
|---|---|---|
| parado | joelho em 17 graus, quadril e tornozelo em -8,5, que somam zero; sem respiração | passa |
| andar | 0,8 m/s, ciclo de 0,8 s, passo de 0,32 m, apoio em 58%, sola plana, bacia em altura constante | joelho de 29 a 69 graus e até 415 graus por segundo, com a bacia 50 mm abaixo da perna reta e o pé subindo 60 mm; com 35 e 70 mm, o joelho vai a 940 |
| virar | 45 graus em dois passos | passa nas medidas; o clipe termina virado, e o formato só guarda deslocamento de posição |
| agachar | sola plana, bacia até 0,18 m abaixo e recuada 40 mm, com o corpo inclinado 30 graus à frente a partir do quadril | o tornozelo vai a 40 graus; sem o recuo iria a 45, que é o limite |
| pegar | no mesmo agachado, duas palmas apertam uma caixa de 300 mm de largura e 200 mm de fundo, com os punhos a 0,40 m do chão e 0,33 m à frente do tornozelo | ombro 1 grau para fora, palma torta em 1 grau, braço em 92% da extensão, caixa 23 mm à frente do joelho e nenhum bloco dentro dela |
| medir | de pé, a mão direita ergue o medidor até 1 m do chão, espera 5 segundos e desce | não ensaiado |
| desligar | o corpo baixa devagar até agachar, braços descem, termina imóvel | passa, com a bacia 0,18 m abaixo |

O ciclo de 0,8 s vem de código público de treino de caminhada e de artigos com robô real; o joelho de 17 graus, do mesmo código. O balanço do braço, de 12 graus para cada lado e oposto à perna, é suposição.

A caixa de 240 mm da primeira versão foi trocada: com as palmas paralelas, ela pede o ombro mais de 13 graus para dentro, e o limite é 10. A 0,28 m à frente, a caixa bateria no joelho. Com a palma a 18 mm do eixo, o antebraço entraria na caixa.

O giro final de `virar` vai no nome do evento, como `girou:45`, porque o evento do formato só aceita nome e tempo. O jogo lê o número, gira o personagem no mesmo quadro e volta ao parado sem mistura; na Unity, o salto medido foi de 0,0003 mm. Do parado para o andar há 186 mm de diferença, com ou sem virada, porque o andar começa no meio da passada: a entrega diz que essa troca pede mistura curta no jogo, e a fatia 10 mede quanto o pé desliza nela. A palma contra a caixa é medida pela família, porque o contato do formato só conhece o chão.

## Medidas e defeitos plantados

Cada medida nova entra com um defeito que ela tem de achar e um caso bom que não acusa. Os limites sem fonte são ponto de partida e só recusam depois de separar os dois.

| Medida | Recusa | Defeito plantado |
|---|---|---|
| repartição em motores | giro fora do eixo acima de 0,1 grau ou lugar acima de 0,5 mm | tornozelo com a ordem trocada, que dá 0,96 grau e 2,19 mm |
| eixo do osso contra o eixo do motor à vista | mais de 0,5 mm ou 0,5 grau | joelho 8 mm à frente do disco |
| um motor por eixo, e cada peça num osso só | eixo sem motor, motor sem eixo ou ponto dividido entre ossos | motor de enfeite na coxa; ponto com 10% de peso no vizinho |
| reserva de curso | menos de 3 graus do limite em algum clipe | joelho 5 graus para a frente |
| peça contra peça, em 60 instantes por segundo de cada clipe, e nas poses-chave também com cada junta 3 graus para cada lado | entrada acima de 0,3 mm fora dos encaixes declarados, ou resultado inconclusivo | coxa 20 mm mais longa atrás; parado com o braço 5 graus além da faixa livre |
| peças vizinhas da mesma cadeia, no curso inteiro da junta | a mesma | apoio do joelho que bate na coxa a 120 graus |
| faixa livre por par de peças que não são vizinhas | só informa, e a mudança de mais de 1 grau aparece na folha | ombro 20 mm mais perto do tronco |
| folga entre as faces planas do disco e do suporte, em todo o curso e nos dois níveis | varia mais de 0,3 mm, ou 0,1 mm entre níveis | disco do ombro 2 mm deslocado ao longo do eixo |
| folga em volta do disco, contra o círculo que passa pelos cantos | varia mais que R(1 - cos(180/n)), que vai de 0,5 a 2,0 mm nos discos daqui | disco do ombro 4 mm fora do centro |
| peça solta | menos de 50 mm² de contato com a peça do mesmo osso | placa do peito a 5 mm do apoio |
| interior ou fundo à vista | direção de olhar que passa por uma junta | miolo do joelho retirado, a 90 graus |
| sola no chão | canto a mais de 2 mm do chão no apoio | pé girado 3 graus de lado |
| joelho no apoio e altura da bacia, ao andar | menos de 15 graus, ou bacia que varia mais de 15 mm | perna de apoio a 2 graus |
| velocidade do motor | avisa acima de 500 graus por segundo | o andar com a bacia a 35 mm, que leva o joelho a 940 |
| peso sobre os pés, com massa por peça suposta | centro de massa fora dos pés, parado, agachado ou pegando | a virada sem passar o peso para o pé de apoio; o tronco 15 graus à frente não sai dos pés |
| contorno entre níveis, na distância da troca | mais de 1,5 ponto da tela | ombro inteiro ausente no celular; o motor sozinho fica dentro da carcaça e não muda o contorno |
| nome fora do código | a ficha renomeada muda o sha256 da malha | condição com o nome do primeiro robô |
| vértices, triângulos, materiais e malhas do nível | passa do que a tabela de níveis dá | as 14 carcaças com chanfro no celular; o visor em malha própria |

As medidas de pé, ciclo e limite de junta do módulo de movimento valem como estão.

## Críticos e júri cego

O crítico não construiu, não sabe o pedido e olha imagens sem legenda, em cor neutra. As perguntas moram no `familia.json`:

1. O que é isto, onde seria usado, e existe hoje?
2. Com que robô ou personagem conhecido ele se confundiria?
3. Há olho, boca, sobrancelha, letra ou símbolo?
4. Em torno de que peça gira cada junta que você vê? Qual parece a mais forte?
5. Para que serve cada detalhe? Algum flutua, ou deixa ver o interior vazio?
6. Nos quadros do movimento, o que ele faz? Move-se como pessoa, como máquina ou como defeito?
7. O que mais parece estranho e não foi perguntado?

O júri usa três críticos que não se veem, com letras sorteadas em duas ordens, e a chave fica fora das pastas. Antes de valer, cada crítico reconhece os dois casos plantados: o corpo humano em partes rígidas, pintado de cinza a 1,30 m, lido como manequim ou armadura, e dois círculos claros no visor, lidos como olhos. A fatia só segue se dois de três lerem uma máquina que existe hoje, se dois não citarem o mesmo produto e se a versão nova não ficar abaixo da anterior. Reprovada três vezes, as duas melhores vão à pessoa.

A resposta da pergunta 2 costuma trazer marca ou fabricante. O texto cru dela fica fora do repositório, e o registro guarda só se as respostas coincidiram e que característica as provocou, em palavras, como o formato do visor ou do peito.

## Cliente simulado

O pedido inteiro está em [CLIENTE.md](../banco-de-provas/corpo-robo-2026-12-29/CLIENTE.md). Um estúdio de quatro pessoas faz um jogo educativo sobre segurança depois de bombardeio. Pede um robô de laboratório de 1,30 m que anda por uma rua destruída, para, ergue um medidor até 1 m do chão, espera 5 segundos e segue. Quer motor à vista no joelho e no ombro, nenhum rosto, nada de soldado e nada copiado de empresa. É a versão de duas pernas do pedido do robô que mede o ar, em [clientes simulados](../banco-de-provas/clientes-simulados-2026-12-29/PEDIDOS.md).

A entrega mínima é um robô com o medidor fixo na mão direita e um cabo à vista na nuca, preso a um osso só, nos dois níveis, com os clipes andar e medir, em chão plano na Unity. O cliente sabe antes que ficam fora a cidade, os escombros, o degrau, a cena próxima e qualquer afirmação sobre radiação. Um agente isolado escreve a fala inteira e a lista do que o cliente não disse, e a correção segue o [guia de correção](../banco-de-provas/clientes-simulados-2026-12-29/CORRECAO.md): 80% da nota, sem nenhum item eliminatório.

## Incluído

- a família `corpo-robo`, com ficha, esqueleto, motores, carcaça, níveis, clipes, medidas com defeito plantado e o comando dela;
- a entrega em pacote de classe própria, a prova na Unity e as tentativas no banco de provas.

## Excluído

- copiar modelo, marca, nome de fabricante, foto ou arquivo de robô de terceiro;
- mudar o núcleo, o módulo de movimento, o pacote, o corpo humano ou clipe aprovado;
- cabeça móvel e dedos que dobram, fora do nível realista; hastes que movem o tornozelo; corrida, escada, chão irregular, queda e golpe;
- versão própria para web, desgaste e textura de material;
- fabricar o robô, simular motor real ou descongelar o robô de montagem mecânica.

## Gate de saída

1. Os 24 ossos e os 7 movimentos passam em todas as medidas nos dois níveis, e todo defeito plantado da tabela é achado: o de velocidade como aviso, o da faixa livre como mudança na folha e os demais como recusa.
2. O nível de perto tem até 4.500 triângulos, 5.400 vértices e 3 materiais, e o de celular, até 1.800 triângulos, 2.250 vértices, 1 material e 150 KB. Cada nível é 1 malha.
3. Sem rótulo, o crítico separa o andar do robô do andar de pessoa no mesmo porte em 5 de 5 folhas.
4. Na Unity, a altura erra até 1 mm e cada osso até 0,5 mm em todos os clipes, sem passo manual. No Blender, confere-se um clipe.
5. O cliente simulado aceita a entrega com 80% ou mais.
6. O segundo robô sai só por ficha, em até 3 rodadas, com 0 arquivo `.js` mudado e o primeiro no mesmo sha256.
7. A pessoa recebeu as três silhuetas ao fim da fatia 3, e a lista do que espera por ela traz a forma, os movimentos e a página para vê-los.

## Fatias

1. Palitos parados e andando. Entrega: o ensaio gravado como teste; a ficha, o esqueleto que sai dela e a repartição em motores; uma página com o robô parado e andando em duas velocidades, e os palitos do robô pesado, feitos só por outra ficha. Gate: repartição dentro de 0,1 grau e 0,5 mm; pé e limites sem recusa; os dois defeitos do ensaio recusados; nenhum `.js` mudado para o segundo robô.
2. Os outros cinco movimentos em palitos com blocos do tamanho da ficha: virar, agachar, pegar, medir e desligar, um agente por movimento. Gate: medidas de movimento, reserva de 3 graus, peso sobre os pés, palma a até 2 mm da caixa enquanto a segura e caixa sem entrar no corpo.
3. Três silhuetas em blocos, de frente, de lado e em três quartos, sobre os mesmos ossos. Gate: calibração do júri e júri cego. As três vão à pessoa com a recomendação do júri. O trabalho segue com a recomendada, registrada como provisória até ela responder.
4. Blocos no jogo. Entrega: o `.glb` de blocos andando e virando na Unity, e andando no Blender. Vem cedo porque três ossos dividem o mesmo ponto, e isso não foi provado em programa de jogo. Gate: osso a até 0,5 mm; arquivo com o eixo do cotovelo trocado recusado; `virar` seguido do parado sem salto; vértices, triângulos e 1 malha por nível medidos, com a lista das carcaças que levam chanfro.
5. Medida de peça contra peça. Entrega: folha com o pior instante de cada par nos sete movimentos e a faixa livre de cada junta. Gate: os defeitos achados, 0 acusações no caso bom e tempo de máquina anotado.
6. Motores e juntas. Entrega: o robô sem carcaça, com os 23 motores presos entre si, andando e agachando. Gate: eixo, motor por osso, as duas folgas e curso; o crítico aponta onde cada junta gira. O cabo que atravessa o cotovelo é ensaio desta fatia, para a carcaça nascer com lugar para ele, e só entra se o comprimento variar menos de 2%.
7. Carcaça do nível de perto, no desenho escolhido. Entrega: vistas de estúdio e o andar. Gate: medidas de forma, tabela de níveis e júri contra a fatia 6 e o manequim plantado.
8. Nível de celular. Entrega: os dois níveis lado a lado e na distância da troca. Gate: folga entre faces planas e eixos iguais, contorno, tabela de níveis, e o crítico acha joelho, quadril e ombro.
9. Medidor na mão, cabo da nuca e revisão dos sete movimentos com a carcaça. Gate: todas as medidas nos dois níveis e pergunta 6.
10. Pacote e cliente simulado. Gate: itens 4 e 5 da saída.
11. Segundo exemplar: o robô pesado, de ombro largo e placa grossa, na ponta alta das faixas, por uma sessão nova. Gate: item 6 da saída; no par lado a lado, o crítico diz o que faz deles dois robôs, e aponta em 2 de 3 a cópia plantada, o primeiro esticado em 15%.
12. Fechamento: lições no `familia.json`, que `npm run lugar` imprime, e o estado do tipo na etapa 3 da raiz. A raiz não admite guia por espécie.

O registro da família muda o número de famílias em `docs/COMECE-AQUI.md`, que fica fora do território: o commit leva a linha `Fora-do-territorio` com esse arquivo e o motivo.

**Andamento em 2026-12-29.** As fatias 1 e 2 estão feitas e medidas nos dois robôs; os movimentos esperam a pessoa. Na 3, os três desenhos passaram pelo júri cego: conchas e facetas com 6,2 e estrutura à vista com 5,3. Os três críticos apontaram, em todos, os mesmos defeitos de lugar dos motores: ombro solto do tronco, discos para fora atrás do quadril, roda atrás do calcanhar e cintura fina. Por isso o arranjo dos motores é refeito antes da carcaça da fatia 7, junto com o nível realista descrito abaixo. O registro está em [TENTATIVAS.md](../banco-de-provas/corpo-robo-2026-12-29/TENTATIVAS.md).

Ainda em 2026-12-29 o nível realista ficou montado, com 59.554 triângulos, os motores no lugar novo e os sete movimentos sem recusa e sem peça atravessando outra. No júri cego teve 7 e 7,5, contra 4,5 e 5,5 do desenho A, e a rodada seguinte corrige bacia, cintura, canela, tornozelo, mãos, pescoço e costas. O teto passou de 60.000 para 100.000 triângulos, porque o primeiro obrigava os motores a 16 lados, com faceta à vista de perto; os níveis de computador e celular têm tetos próprios e não mudam. A fatia 4 está feita com o desenho A.

Em 2026-12-30 os dois níveis saíram da junção: 4.494 e 1.796 triângulos, em 198.672 e 104.796 bytes, com os oito clipes num arquivo comum de 478.404. O limite de 150 KB do celular passa a valer para o arquivo do nível, sem os clipes. Os dois passam na Unity e no Blender, com osso a até 0,0012 mm. De perto o nível de computador teve 6 e 6,2 e o de celular, 6,3; os críticos leram os dois como o mesmo robô. A rodada de acabamento separou os dedos, tirou as manchas de luz e levou o contorno a 1,46 em 576 vistas. A diferença de nota para o realista, perto de 2 pontos, vem do teto de triângulos. Por isso a pessoa aprovou no mesmo dia a criação do nível principal, de 15 a 20 mil, para personagem visto de perto em computador: saiu com 19.862 triângulos, 4 materiais e os dedos que dobram, e teve 6,8 dos dois críticos, contra 7,3 e 7,4 do realista na mesma folha. Sai avulso, por `npm run robo -- exportar principal`, porque passa dos tetos do pacote, e a forma espera a pessoa.

Em 2027-01-01 a pessoa aprovou o conjunto da carcaça lisa, que passou a ser a padrão, e pediu os níveis leves com esse visual. Os três deixaram de ser desenhados à mão: saem do realista por redução de malha, com uma tabela por nível em `realista-niveis.js`, e acompanham qualquer mudança dele. O principal tem 19.866 triângulos; o de perto, 4.500; o de celular, 1.796, em 89.576 bytes. `npm run robo -- leves` confere os três, e o contorno muda até 1,33 ponto da tela na troca. Nos dois níveis de 24 ossos os dedos não dobram, e por isso entram até 23 mm no cabo do medidor; no principal não há contato. A parede ao lado do disco anda até a flecha do nível, e a igualdade de folga da seção "Níveis de detalhe" vale entre o realista e o principal; nos outros dois ficam iguais o eixo, o centro e as medidas de cada motor. A pessoa aprovou a forma dos três níveis no mesmo dia: "Aprovar versões leves". Em 2027-01-02 decidiu também que a luz do rosto fica âmbar: "Manter âmbar".

Em 2027-01-02 a pessoa pediu o robô pesado com o visual aprovado e que o trabalho facilitasse fazer robôs humanoides em geral. As peças continuam desenhadas uma vez, nas medidas do robô de 1,30 m, e `realista-porte.js` as leva às de outra ficha. `ficha-do-porte.js` cria a ficha inteira pela altura, pela robustez e por quatro fatores, e recusa a combinação que não cabe dizendo o que mudar. Os comandos são `npm run robo -- novo` e `provar`, e a skill `modelar-robo-humanoide` diz como usá-los. O pesado sai de `novo pesado --altura=1650 --robustez=1.2`, passa em toda a prova e tem nos níveis leves os mesmos triângulos do primeiro, cujas peças saíram idênticas. A caixa e o medidor crescem com a altura, e a faixa dos motores acompanhou a das alturas. A adaptação mudou `.js`, e por isso o item 6 da saída se prova com um robô feito depois dela, só pela ficha. A pessoa apontou defeitos no ombro, no friso e na emenda do peito com as costas, e depois do conserto aprovou a forma: "Tá aprovado". Da fatia 11 faltam a leitura do crítico no par lado a lado e o robô feito só pela ficha por uma sessão nova.

## Riscos e parada

- Ossos no mesmo ponto podem falhar no programa de jogo. Se a fatia 4 falhar por isso, o clipe passa a sair com os 14 ossos de controle, cada um com até 3 eixos, e os motores intermediários viram peça a decidir com a pessoa.
- Três motores com eixos que se cruzam podem não caber no quadril. Se blocos no tamanho da ficha se sobrepuserem em mais de 100 mm³ depois de três arranjos, a cadeia com eixos deslocados pede mudança no módulo de movimento, em outro plano.
- A medida de peça contra peça pode ficar cara. Com 14 blocos simples, os 49 instantes do andar levaram 0,06 s e os 169 do pegar, até 0,46 s, em 2026-12-29 sobre `bc527960f`. Com perto de 40 peças e os sete movimentos, a estimativa é de até 15 s. O teste automático cobre os defeitos e um ciclo do andar, abaixo de 12 s, e a varredura inteira é um comando da família, rodado ao fechar cada fatia. Assim a lista de testes lentos, que é do território do corpo por nível, não muda.
- O andar pode parecer agachado demais, porque o joelho fica em cerca de 47 graus no meio do apoio. A fatia 1 desenha também 0,6 m/s com a bacia só 30 mm abaixo da perna reta, em que o joelho vai de 24 a 63 graus, e as duas vão ao júri na fatia 3.
- O teto de 24 ossos fica sem sobra no celular. Qualquer osso novo exige nível próprio e volta à pessoa.
- Números marcados como suposição que não separarem o caso bom do defeito viram aviso, com o motivo no banco de provas.

## Fechamento

Preencher ao concluir ou cancelar.
