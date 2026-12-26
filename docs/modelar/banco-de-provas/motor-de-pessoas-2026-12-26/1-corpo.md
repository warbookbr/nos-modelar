# Frente 1 — gerador de corpo e rosto
Base medida: `HEAD` 874616807, extraído à parte com `git archive`. Os ensaios são `1-*.mjs` nesta pasta e recebem o caminho dessa cópia. "Medi" é ensaio meu, "li" traz a fonte, e "suponho" é julgamento sem prova. Nenhuma forma aqui foi aprovada pela pessoa.

## Recomendação
O corpo atual já é, sem ter sido planejado para isso, uma gaiola de quadriláteros fechada. Recomendo mantê-la como a única fonte da pessoa e tirar os níveis dela: abaixo, a versão com menos anéis; no meio, a própria gaiola; acima, a subdivisão Catmull-Clark do núcleo, com módulos de detalhe (mão com dedos, orelha, boca) e relevo anatômico. É o híbrido do pedido, com um construtor só na maior parte da faixa. O Zumbi B continua sendo o nível de base, sem mudar um ponto.
O limite do que existe está na gaiola, e não nos tubos: não há dedos, nem laços de músculo, e a barriga só engorda por fator de largura. Subdividir alisa a forma e não acrescenta anatomia.

## O que medi
**Subdividir a malha de hoje** (`1-niveis.mjs`, corpo neutro, pesos levados pela mesma conta da posição, até 4 ossos por ponto). As poses são as 17 extremas; os treze clipes não foram medidos nos níveis lisos. Os mínimos excluem `braco-190`, que tem exceção própria.

| Refino | Triângulos | Cruzamentos em repouso | Pior volume | Pior seção | Pior cintura | Tempo |
|---|---|---|---|---|---|---|
| 0 (hoje) | 2.742 | 0 | 0,76 | 0,80 | 0,78 | 0,1 s |
| 1 | 11.032 | 0 | 0,74 | 0,69 | 0,69 | 0,2 s |
| 2 | 44.128 | 0 | 0,75 | 0,66 | 0,66 | 0,6 s |

Todos ficam acima dos pisos (0,70, 0,60 e 0,60). A gaiola tem 1.355 quadriláteros e 32 triângulos. Os pontos de origem conservam o número em todos os níveis, e por isso o ponto nomeado, o peso e o lugar na imagem se mantêm. As imagens são `1-corpo-niveis.png`, `1-rosto-niveis.png` e `1-zumbi-liso.png`; o Zumbi B refinado uma vez tem 13.200 triângulos, nenhum cruzamento, e segue reconhecível a meu ver.

**O que a subdivisão estraga.** A superfície lisa se afasta 5,0 mm na mediana e 34,5 mm no pior ponto, na barra da calça e nas pontas do cabelo. Obrigá-la a passar pelos pontos zera isso e cria cruzamentos: 8 com uma correção inteira, 144 com três e 273 com oito. Uma só meia correção dá 3,1 mm sem cruzar. A solução é vinco declarado nas barras, na beira do cabelo e na pálpebra, que o núcleo já aceita (`subdivisao.js`, `vincos`), e não forçar todos os pontos. Os dentes também encolhem demais e devem ficar fora do refino.

**Campo suave com remalha** (`1-campo.mjs`, `levelSet` da Manifold 3.5.4, já instalada). Repete o mesmo resultado em duas gerações, na mesma máquina. Descartei porque uma mudança de 2% na largura troca as faces em todos os tamanhos testados, o que perde ponto nomeado, imagem e peso. Além disso, com 3.032 e 6.858 triângulos as pernas se colaram, uma esfera lisa do tamanho da cabeça já gasta 59.932 triângulos com lado de 3 mm, e a costura das dobras não segue as juntas. O campo que fiz é tosco (seções redondas), então a feiura da imagem não conta contra o método; a perda de correspondência conta. Ele serve para criatura, pano grosso ou volume de conferência.

**Outros esqueletos** (`1-pessoas.mjs`, repouso e 17 poses, 80 sorteios; medi volume, seção, cintura e pele do pescoço, sem o cruzamento em pose nem os clipes).

| Variação | Passam |
|---|---|
| estatura a 55, 70, 85 e 112%, com a cabeça do mesmo tamanho | 4 de 4 (caso único em cada) |
| estatura de 84 a 109% com pernas, braços, ombro e quadril variados | 79 de 80 |
| o mesmo, com larguras soltas de 0,85 a 1,20 | 72 de 80 |
| o mesmo, com larguras ligadas por gordura e músculo | 73 de 80 |

O gerador aceita qualquer porte se o perfil for remedido junto. Eu esperava que ligar as larguras reduzisse as recusas, e não reduziu: 72 contra 73. A correlação serve para a pessoa parecer plausível, e as recusas se resolvem na geometria (braço contra tronco).

**Falhas de forma que a malha válida esconde.** Pela imagem `1-pessoas.png` e por `1-massa.mjs`:
- a criança feita por escala é um adulto encolhido com rosto adulto; idade precisa mudar crânio, rosto e proporções;
- com as regiões em até 1,35, acima do teto atual de 1,30, o IMC estimado pelo volume foi 25,2. A média dos homens adultos nos EUA é 29,4, com 5 a 95% entre 20,8 e 41,0. O neutro dá 19,4. A compleição de hoje não alcança uma pessoa pesada comum; faltam barriga, flanco, busto e glúteo como formas;
- o pescoço parece comprido na pessoa alta.

**Diferença entre rostos** (`1-diferenca.mjs`): 234 pontos comuns, centrados e na mesma escala, em % do tamanho do rosto. Pessoa 1 e 2 diferem 6,1; zumbi A e B, 8,4; pessoa e zumbi, de 10,5 a 15,1. A ordem é coerente, e o limiar de "parecidos demais" ainda não existe: depende dos 20 pares que o plano já prevê.

## Níveis de detalhe e estilo
As faixas são ponto de partida meu. Só 2, 3 e a contagem de 4 foram medidos.

| Nível | Triângulos | Lados tronco/membro | Mão | Rosto | Origem |
|---|---|---|---|---|---|
| 1 mínimo | 300 a 800 | 8 / 5 ou 6 | bloco | planos e cor | gaiola reduzida, nova; o corpo em partes de hoje tem 1.396 |
| 2 low poly | 1.400 a 3.500 | 16 / 12 | bloco e polegar | olho, nariz, boca e orelha simples | o de hoje, perto e longe |
| 3 médio | 7.000 a 14.000 | 32 / 24 | bloco macio; dedos opcionais | pálpebra e lábio lisos | 1 refino com vincos |
| 4 alto | 25.000 a 50.000 | 64 / 48 | cinco dedos | olho separado, boca com gengiva, língua e dentes, orelha com dobras | 2 refinos, módulos e massa muscular |
| 5 realista | 80.000 a 150.000, mais relevo em imagem | conforme a região | unhas, nós e tendões | dobras de expressão, poros na imagem | nível 4 com relevo; ambição, sem prova |

Entre 2 e 3 muda só a densidade. Mudam a forma: 1 (partes juntadas), 4 (módulos) e 5 (relevo). Cada módulo troca uma região por outra com a mesma beira, como a ferida e a cabeça já fazem. Os dedos exigem ossos, e a imagem precisa reservar o lugar deles antes de haver pinturas.

O estilo é outro campo, aplicado às medidas antes da malha: `natural`, `heroico` e `cartoon`. Ele muda cabeças de altura, tamanho de mão, pé e olho, contraste de larguras e simplificação de planos. Um cartoon em nível alto e um natural em nível mínimo têm de existir. As faixas de conferência são por estilo, senão a medida de pessoa real recusaria o cartoon.

## Parâmetros da pessoa
1. Gerais: estatura, idade, massa, músculo, forma corporal (contínua, de ombro largo a quadril largo) e proporção de perna. A pessoa mexe só nestes.
2. Derivados e editáveis: comprimento de cada osso, larguras e profundidades, barriga, busto, glúteo, massas musculares.
3. Rosto: os campos atuais, com escala do crânio e idade, que faltam. O tamanho da cabeça fica solto da estatura.
4. Postura (ombro caído, corcunda, bacia inclinada) como giro no repouso, para não refazer clipes. Assimetria pequena e semeada, separada da assimetria do estado.

Sexo entra como predefinição de médias, e a forma corporal é contínua e livre. Etnia não é parâmetro nem rótulo: há medidas de nariz, lábio, olho, crânio e tom de pele, cada uma sorteada na faixa inteira e sem ligação declarada entre tom e traço. O artigo do Anny avisa que seus rótulos refletem estereótipos de artistas ([li](https://arxiv.org/html/2511.03589v2)); o nosso evita criar os rótulos.

**Sorteio.** Um vetor normal com matriz de correlação gera todas as medidas juntas; se a pessoa fixa a estatura, o resto é sorteado condicionado a ela. Recusa-se o conjunto improvável no todo, mesmo com cada campo na faixa. Gravam-se no repositório só médias, desvios e correlações, com fonte. A ficha resolvida guarda os valores finais.

| Fonte | Serve para | Uso dos números |
|---|---|---|
| [NHANES 2015-2018](https://stacks.cdc.gov/view/cdc/100478) | estatura, peso, cintura, coxa, dos 2 anos ao idoso | li no próprio relatório: domínio público, citação bem-vinda |
| Levantamento federal dos EUA com 3.997 trabalhadores | 18 medidas de rosto e pescoço | li na ficha: domínio público (CC0); a referência se confere de novo antes de os números entrarem |
| [ANSUR II](https://www.openlab.psu.edu/ansur2/), 4.082 homens e 1.986 mulheres | correlação entre 93 medidas | dados públicos, sem licença escrita na página; conferir antes. São militares e não representam a população civil |
| [CDC, curvas de crescimento](https://www.cdc.gov/growthcharts/cdc-data-files.htm) | estatura e peso por idade | sem termo de uso na página; conferir |

Homens adultos têm média de 175,3 cm (5 a 95%: 162,8 a 187,4), e mulheres, 161,3 cm (149,8 a 172,5); a coxa mede 41,4 e 37,1 cm (NHANES, tabelas 9, 11, 28 e 29). São dados dos EUA, e a faixa precisa de folga para outras populações. As proporções de Drillis e Contini servem só de comparação, porque a amostra original é mal documentada. Malhas do MakeHuman, Anny e SMPL ficam fora, pela regra de nada pronto de terceiros.

## Medidas que faltam
1. **Correspondência entre níveis:** 100% dos pontos nomeados existem em cada nível a partir do 2, a até 5 mm do nível de base fora dos vincos. No nível 1, cada nome aponta para o ponto que o representa.
2. **Humano plausível, por estilo:** cabeças de altura, envergadura sobre estatura, perna sobre estatura, ombro sobre quadril, mão sobre rosto, IMC pelo volume e distância conjunta à população.
3. **Idade coerente:** a cabeça sobre a estatura e a altura dos olhos concordam com a idade; tem de recusar o adulto encolhido.
4. **Superfície:** aresta curta demais, triângulo fino, normal que oscila onde devia ser liso, área por região e simetria quando não declarada.
5. **Silhueta por nível:** desvio de contorno em pixels na distância de uso daquele nível, contra o nível acima.
6. **Semelhança:** distância do rosto, do corpo sem estatura, da silhueta e da cor, separadas; a recusa cita o par.
7. **Dobra por nível:** os pisos atuais, mais cruzamento em pose, esticão em todas as juntas e os treze clipes.
8. **Defeitos plantados por nível:** 10 de 10 recusados, e no máximo 5% dos bons acusados.

Nenhuma delas diz que o rosto é bonito ou convence; isso segue com a pessoa.

## Fatias
| # | Entrega visível | Gate | Arquivos |
|---|---|---|---|
| 1 | Zumbi B e pessoa 1 nos níveis 2 e 3, lado a lado | nível 2 com o mesmo sha256; 0 cruzamento; pisos nas 17 poses e 13 clipes; até 5 mm fora dos vincos | novos `corpo/refinar.js`, `corpo/niveis.js`; `cabeca-no-corpo.js`, `tubos.js` (entregar os quadriláteros e vincos) |
| 2 | Seis estaturas adultas de 1,50 a 1,95 m | 95% de 200 em repouso e poses; porte 1,80 com o mesmo sha256 | novo `corpo/medidas-da-pessoa.js`; `esqueleto.js`, `corpo-de-base.js`, `ficha.js` |
| 3 | Magro, médio, pesado e forte, com barriga e busto | IMC medido de 18 a 40, com erro de até 1 para o pedido; 95% passam | `corpo-de-base.js`, novo `corpo/volumes.js` |
| 4 | Página de 24 pessoas sorteadas | 0 implausível pela medida; pessoa acha ao menos 20 críveis; 80% de acordo nos pares | novos `corpo/populacao.js`, `corpo/semelhanca.js`; `tools/corpo/` |
| 5 | Nível mínimo e os três estilos | até 800 triângulos; silhueta com até 2 pixels de desvio a 25 m | novos `corpo/minimo.js`, `corpo/estilos.js` |
| 6 | Mão com dedos e olho separado, nível 4 | mão fecha sem cruzar; a beira do módulo é igual à da gaiola | novos `corpo/mao.js`, `corpo/olho.js`; esqueleto (frente do rigging) |
| 7 | Criança e idoso | recusa o adulto encolhido; a pessoa aprova cada idade | `cabeca.js`, `populacao.js` |
| 8 | Um rosto e um torso no nível 4, com músculo | pessoa aprova em até 3 rodadas | novo `corpo/anatomia.js` |

As fatias 1, 2 e 3 mexem no mesmo gerador e vão em série, depois de fechar a fatia 3 do plano ativo, que está mudando esses arquivos. `refinar.js`, `populacao.js` e `semelhanca.js` nascem separados e podem ser feitos em paralelo com as outras frentes. Roupa e rigging dependem do contrato da fatia 1: pontos nomeados, quadriláteros e pesos por nível.

**Compatibilidade.** Ficha sem `nivel` nem `estilo` significa nível 2 e estilo de base, e gera os mesmos bytes; os quatro personagens salvos provam isso no CI. Os campos novos pedem `modelar.humanoide@2`, com migração que só escreve esses padrões e guarda o sha256 e a aprovação. O nível 3 alisa a superfície, e por isso cada nível tem aprovação própria: a do Zumbi B vale para o que a pessoa viu. A escolha da diagonal do nível 2 também fica como está.

## O que é honesto prometer
- Níveis 1 a 3: provável com qualidade de produto. Há malha, dobra e rosto funcionando.
- Nível 4: possível como pessoa estilizada, com muitas rodadas de olhar. Suponho que mão e orelha custem mais que o resto do corpo.
- Nível 5: não prometer pessoa que passe por foto de perto. Código puro costuma falhar em olho e pálpebra, canto da boca, mão, orelha, cabelo, pele com luz atravessando, assimetria natural e dobra de ombro, virilha e axila. Boa parte do realismo está em material, luz e movimento, fora da malha.

## Riscos e parada
- O nível 3 perde o caráter do Zumbi B: se a pessoa recusar em 3 rodadas com vincos, aprova-se uma gaiola própria do nível, com os mesmos nomes.
- O sorteio não chega a 95% após corrigir braço e tronco: parar a ampliação de faixas, e não baixar os pisos.
- Estatura menor quebra os movimentos: 6 dos 13 clipes já falham a 95% da altura (`TENTATIVAS.md` do banco de humanoides). A forma passa, e a entrega com movimento depende da frente do rigging.
- Rosto realista reprova em 3 rodadas: congelar o nível 4 estilizado.

## O que a pessoa não citou
Idade e proteção: corpo infantil só vestido, sem detalhe anatômico, e nada de ferida nele sem decisão expressa. Rosto parecido com pessoa real: sem entrada de foto nem de nome. Custo no jogo: o nível 3 tem 4 vezes os triângulos de hoje e serve a personagem principal ou cena de perto; 40 corpos de 5.000 já custaram cerca de 6 ms. Também faltam deficiência e diferença de membros (prótese, cadeira de rodas), a troca de nível sem salto visível e a roupa hoje soldada ao corpo, que precisa virar camada para o corpo de base ser reaproveitado.

## Decisões da pessoa
1. Até onde ir primeiro. Recomendo provar os níveis 2 e 3 e só depois abrir o 4.
2. Criança no motor. O plano ativo a exclui; recomendo adultos primeiro e criança depois, sempre vestida.
3. Escopo. O plano ativo exclui dedos e pessoa menor; recomendo terminá-lo até o primeiro zumbi e abrir o motor como plano seguinte.
