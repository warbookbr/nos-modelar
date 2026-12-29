# Corpo e rosto por nível: o ombro primeiro, depois o corpo sem roupa

**Estado:** ativo

**Núcleo:** não

**Território:** `procedural/familias/corpo/`, `tools/corpo/`, `tools/testes-lentos.mjs`, `.claude/skills/criar-humanoide/`, `docs/modelar/guias/modelar-corpo-com-ossos.md`, `docs/modelar/banco-de-provas/corpo-por-nivel-2026-12-26/`

**Responsável:** a IA da sessão conduz, com um agente por tarefa. Em 2026-12-29 a pessoa autorizou seguir sem revisão item a item ("pode fazer tudo que no fim eu analiso quando eu quiser, mas pode ir trabalhando"), inclusive criar e gerir os planos. A forma que ela não viu fica registrada à espera da análise dela, e nunca como aprovada; o que está no jogo só muda com o sim dela.

**O que espera a análise da pessoa:** a lista única está em [PARA-VER.md](../banco-de-provas/corpo-por-nivel-2026-12-26/PARA-VER.md). As tentativas estão em [TENTATIVAS.md](../banco-de-provas/corpo-por-nivel-2026-12-26/TENTATIVAS.md).

**Repositório e base:** este repositório, sobre `2835f9bfd`. Filho C do [motor de pessoas](rascunhos/2026-12-26-motor-de-pessoas.md). Em 2026-12-26 a pessoa autorizou começar o conserto do ombro quando este plano estivesse pronto ("Pode começar"), sem esperar o primeiro zumbi fechar; as demais fatias esperam.

## Problema observado

Medidas de 2026-12-26 sobre `2835f9bfd`, num sorteio de 48 vivos e 48 zumbis com as 18 regiões entre 0,85 e 1,20, nas quatro versões da malha, poses e clipes aprovados. Passam 20 vivos e 22 zumbis, 44%. Três causas, todas em peso de junta, respondem por quase tudo:

| Recusa | Vivos | Zumbis | Causa medida |
|---|---|---|---|
| joelho (`canela`), correndo | 17 | 17 | a troca de peso do joelho deixa a base raspando: 0,708 de volume na malha de longe, piso 0,70 |
| pele do pescoço esticada | 12 | 0 | a faixa de troca entre pescoço e cabeça põe `pessoa-2` em 1,76, teto 1,8 |
| ombro, no golpe | 5 | 14 | os pontos de lado do anel `alto-do-ombro` pesam no tronco e no pescoço, e nenhum no ombro: 0,712 no zumbi de base |

Com os três consertos de protótipo juntos passam 47 vivos e 45 zumbis, 92 de 96 (96%), com os clipes aprovados e também com os candidatos, sem mudar a medida nem a forma em repouso. Sozinhos, o ombro leva o total de 42 para 53, o joelho para 64 e o pescoço para 48. Sobram a sobreposição em repouso de uma viva de peito 1,2, o joelho de dois zumbis e o cotovelo e a coxa de um terceiro. As versões em partes rígidas montam em 95 dos 96 (`rigido` recusa a mesma viva).

A largura da ficha só empurra para baixo uma base que já estava raspando. Há um quarto motivo, na medida: a janela do volume é 1,8 vez o raio do anel mais perto da junta, e muda com a largura da ficha. A mesma forma dá de 0,61 a 0,82 só trocando a janela.

## Resultado

Ao menos 90% do sorteio passa em corpo e movimento, e existe o corpo sem roupa, publicado como superfície, para a roupa nascer dele.

## Filtro Agent-First

REFATORAR o peso do anel do ombro, do joelho e da faixa do pescoço. ENVOLVER o gerador para o corpo sem roupa, que já o faz com `roupa.pecas` vazia. USAR DIRETO `vao.js`, os clipes aprovados e a subdivisão do núcleo. ADIAR a mudança de ossos auxiliares, que muda o esqueleto salvo.

## Incluído

- conserto do ombro, do joelho e do pescoço, só em peso, sem mover vértice em repouso;
- janela da medida de volume presa à forma de base;
- corpo sem roupa, superfície `pele` e vão da axila;
- comparação da `cobre` declarada com a malha antes de atender menor de idade;
- depois: seis alturas, magro, médio, pesado e forte, 24 pessoas sorteadas, níveis mínimo e médio, estilos, lote, skill e guia.

## Excluído

- clipe novo, esqueleto novo e osso auxiliar novo nas fatias 1 a 4;
- detalhe anatômico no corpo sem roupa, e corpo infantil sem roupa;
- formato da roupa, que é do plano D.

## Fatias

### 1. Ombro, que começa já

Os pontos do anel `alto-do-ombro` fora do meio deixam de pesar no pescoço (vai para o tórax) e, na frente, passam ao osso do ombro do lado deles a fração do tórax igual ao degrau suave da distância lateral (1 no ponto mais de lado; metade disso nos pontos do meio da frente para trás; zero atrás). Protótipo: `tmp/ombro/anel.mjs`, função `frenteTras(1, 0)`. A implementação é uma opção declarada na seção, em `tubos.js`, para o gerador continuar sem saber o que é ombro.

Arquivos que mudam:

- `procedural/familias/corpo/tubos.js`: a opção de peso por lado na seção;
- `procedural/familias/corpo/corpo-de-base.js`: a declaração no anel `alto-do-ombro`;
- `procedural/familias/corpo/ombro.test.mjs` (novo): o golpe nos dois braços e o defeito plantado;
- `procedural/familias/corpo/personagens/{pessoa-1,pessoa-2,zumbi-a,zumbi-b}.json`: sha256 de `perto` e `longe`;
- `procedural/familias/corpo/aprovacao.json`: o hash da família;
- `tools/fixtures/humanoide/{corpo-090,corpo-100,corpo-115,manifesto}.json` e `tools/fixtures/humanoide/fichas/{pessoa-1,pessoa-2,zumbi-a,zumbi-b}.json`: regravados. São do território do [contrato da pessoa](2026-12-26-contrato-da-pessoa.md), e quem conduz combina a gravação.

A lista vem de `git grep` dos sha256 das fichas salvas; um teste que prenda o hash da malha em outro lugar aparece na primeira rodada e entra aqui. Como o território `procedural/familias/corpo/` é do plano de humanoides, a fatia se ativa como item daquele plano; este plano fica em rascunho até ele fechar.

Medido no protótipo: recusa de ombro no golpe de 19 para 0 em 96; golpe-a do zumbi de base de 0,712 para 0,835 e golpe-b de 0,733 para 0,734; as quatro salvas sem recusa. O Zumbi B não muda em repouso (0,00 mm; 14 vértices com peso novo), e em movimento o maior deslocamento é de 59 mm no golpe-b, 58 no golpe-a, 47 no `perseguir-c` e 29 parado. Os pares de faces que se atravessam sobem em alguns clipes (golpe-b de 104 para 116, trote-a de 57 para 69, `perseguir-c` de 52 para 64, com os três consertos). Como passa de poucos milímetros, a pessoa decide pela página `tmp/ombro/antes-e-depois.html`, que traz também a versão leve (fração 0,45: 39,5 mm, pior golpe de 0,703 em cinco casos difíceis, contra 0,720 da recomendada; a leve não foi medida no sorteio inteiro).

Gate: no sorteio, 0 recusa de ombro no golpe; golpe-a e golpe-b das quatro salvas acima de 0,70 nas quatro versões; deslocamento em repouso igual a 0; defeito plantado (peso do ombro de volta ao pescoço) recusado; a pessoa vê o antes e depois do Zumbi B.

### 2. Joelho e pescoço

`transicoes` da `canela` de 0,6 para 0,45 (`corpo-de-base.js`) e faixa pescoço-cabeça com centro -20 e frente 30 (`cabeca-no-corpo.js`, `TROCA`). No Zumbi B o joelho desloca até 8,4 mm e o pescoço até 10,8 mm, com 0 mm em repouso; também passam pela página. Gate: 90 de 96 ou mais com os três consertos; defeito plantado de cada um recusado; fichas salvas regravadas depois do antes e depois visto.

### 3. Janela da medida

A janela do volume passa a ser a da forma de base do mesmo estado, com o piso de 0,70 igual. Mexe em `medidas.js` e `conferencia.js`. A janela de hoje erra nos dois sentidos. Com o ombro a 0,75 ela recusa a forma sem defeito (0,697; com a janela da base, 0,761). Com o ombro a 1,2 ela aceita 20% do peso do osso auxiliar tirado (0,732), que a janela da base recusa a 10% (0,699). A referência é a forma de base: que ela seja a certa é julgamento, e o que está provado é que o número de hoje depende da janela. Depois dos três consertos o total é o mesmo com as duas janelas (92 de 96), e a fatia não é necessária para a meta. Gate: o defeito plantado a 10% é recusado nas larguras 0,75, 1 e 1,2 (`tmp/ombro/16-janela.mjs`). Se algum defeito plantado que hoje é pego passar a escapar, a fatia é descartada.

### 4. Corpo sem roupa e vão da axila

A ficha com `roupa.pecas` vazia já monta. Falta tirar o volume de manga e calça (anéis `boca-da-manga` e `boca-da-calca`), publicar pela superfície com zona `pele` (nos três corpos de protótipo os movimentos passam com os três consertos; sem eles, o de 1,15 cai no joelho), mover o adaptador de `tools/humanoide/` para a família e abrir o vão do corpo largo. O pé continua com a forma do sapato. Gate: superfície válida nos três corpos de prova, 0 face com zona de roupa, vão de ao menos 12 mm no corpo 1,15 (hoje 6,2; o anel `axila` do tronco a 95% dá 12,8 e a 90% dá 19,5), movimentos aprovados sem recusa. O anel da axila muda a forma vestida do Zumbi B se valer para todos; por isso vale só no corpo sem roupa até a pessoa ver os dois. Com a boca da manga desenhada na malha nova (2026-12-27) a parede fica mais perto do braço, e o mesmo corpo 1,15 mede 6,3 mm com o anel `axila` a 95%, 8,6 a 93% e 11,9 a 90%: os 12 mm pedem o anel um pouco abaixo de 90% só no corpo sem roupa, ou a boca própria dele. Não foi resolvido.

A malha do ombro é refeita aqui, por observação da pessoa em 2026-12-26: a camisa torce na axila com o braço erguido e faz um degrau entre a manga e o tronco no golpe-b. As linhas da malha passam a contornar o ombro e a axila, com as faces compridas da emenda divididas onde o braço dobra. Remendos sobre a malha de hoje não bastaram: diagonais trocadas só mudam a prega de lugar, um anel a mais derruba o volume para 0,47 no golpe-a, e um osso por axila, que gira e desce com o braço, tira o degrau e deixa a prega do peito, com 17% a mais nos clipes. O osso é medido de novo sobre a malha nova, primeiro no nível médio. Gate: a pessoa prefere a malha nova no golpe-a e no golpe-b, de perto, e aprova a forma parada; os 13 clipes seguem sem recusa. O Zumbi B só recebe a malha nova com aprovação própria.

Feita em 2026-12-27, com a forma parada ainda por aprovar. A malha nova também responde pelo vinco atrás do ombro no golpe-b dos vivos, que o peso de 2026-12-26 piorou (pessoa-1 de 84 para 108 graus, pessoa-2 de 84 para 118) e o `ombro.test.mjs` guarda com teto de 120 como piora conhecida. Dividir meio a meio o peso do ponto de trás do anel devolve os 84, mas muda o Zumbi B já aceito.

A malha nova está no gerador desde 2026-12-27, com a forma do Zumbi B aprovada ("Aprovo a forma"). Onde ela cruza ou cai abaixo do piso, `ombro.js` usa o ombro antigo: 7 das fichas de ajuste e 3 das 100 de validação. Por isso duas fichas vizinhas podem sair com ombros diferentes. O corpo sem roupa refaz a boca para toda a faixa de larguras e tira essa volta; a manga que afina na axila com o braço todo erguido, no golpe-a, entra na mesma correção.

Em 2026-12-28 a pessoa pediu que as juntas não distorçam nas animações. O corpo sem roupa só vai à aprovação dela com quadril, joelho, tornozelo e ombro corrigidos, cada um com medida própria que reprova a construção anterior. O Zumbi B é medido com a mesma tabela e não muda sem aprovação própria.

### 5. Menor de idade

`conferirFicha` passa a contar, em cada versão e nível, faces com zona `pele` cujo osso dominante é do tronco, quadril ou pernas quando a ficha declara `cobre`. Gate: 0 face nas fichas certas e 32 recusadas com a camisa encurtada até a cintura (medido no protótipo, perto e longe). Antes disso o gerador novo não atende menor.

### 6. Alturas, compleições, níveis e estilos

Escritas depois da fatia 4, com o plano B ao lado. Recebem os itens que vieram do plano de humanoides: 200 fichas sorteadas com 95%, medida de semelhança em 20 pares, o lote julgado pela pessoa, skill, guia e ensaio com sessão nova, ossos proporcionais ao detalhe e a ferida que rasga a roupa. O nível médio parte da gaiola subdividida. Com o conserto do ombro o golpe-a dela sobe de 0,610 para 0,735 na `pessoa-1`, mas fica em 0,683 no Zumbi B e 0,657 no ombro a 0,85; falta correção própria antes de ela entrar.

### 7. Dedos das mãos que se mexem

Pedida pela pessoa em 2026-12-28 ("Pode pôr no plano"), começa depois das juntas da fatia 4 e não espera as fatias 5 e 6. Hoje os dedos são malha numa posição fixa, viva ou garra, e andam com o osso da mão. O gerador passa a oferecer três mãos, escolhidas por personagem: a fixa de hoje, que continua sendo o padrão; a simples, com o polegar separado e os outros quatro dedos juntos, para os zumbis, com cerca de 8 ossos a mais nas duas mãos; e a completa, com cada dedo articulado, para personagem visto de perto, com 30. Os ossos entram como extensão declarada do esqueleto, e o personagem sem ela mantém o mesmo esqueleto e o mesmo sha256.

As posições (aberta, relaxada, garra, punho e, só na completa, apontar e segurar) são uma camada sobre o clipe do corpo, para os clipes aprovados não serem reescritos. Gate: fichas salvas idênticas sem a extensão; nenhum dedo atravessa a palma nem o vizinho em cada posição, na faixa de tamanhos do sorteio da mão; defeito plantado recusado; o pacote instala na Unity com a extensão e sem ela; o custo com 40 zumbis no jogo medido antes de a mão simples ser adotada neles; a pessoa aprova cada posição.

### 8. Dedos dos pés

Pedida no mesmo dia, depois da fatia 7. É só forma, sem osso novo, pelo método que desenha os dedos da mão em `tubos.js`. Entra como opção de quem aparece descalço, e o pé calçado continua como está. O corpo descalço ganha teto de triângulos próprio, medido na fatia, acima dos 3.300 do corpo comum; os dedos das duas mãos custaram 188. Gate: malha idêntica sem a opção; sola no chão nos clipes de andar; dedos sem se atravessar na faixa de tamanhos do pé; a pessoa aprova a forma.

### 9. Validação por anatomia medida

Pedida pela pessoa em 2026-12-28 ("Pode pôr no plano"), com o movimento antes da forma. Entram só números de estudos publicados, com a fonte ao lado de cada um; nenhum modelo de corpo de terceiro entra. O SMPL fica fora, porque o uso comercial dele pede licença à parte.

A parte do movimento não espera as fatias 5 a 8. Hoje `esqueletos.js` limita cada osso sozinho, com faixas sem fonte escrita, e nada confere se ossos ligados se movem juntos. Os limites de ombro, cotovelo, quadril, joelho e tornozelo passam a ser comparados com a [amplitude das juntas medida pelo CDC](https://archive.cdc.gov/www_cdc_gov/ncbddd/jointrom/index.html) em 674 pessoas de 2 a 69 anos. Ela é passiva, com o examinador movendo a junta, e serve de teto, e não de movimento típico. Uma medida nova confere se a cintura do ombro acompanha a subida do braço, pelo [ritmo do ombro](https://pmc.ncbi.nlm.nih.gov/articles/PMC2841046), de cerca de 2 graus do braço para 1 da escápula. O esqueleto tem a clavícula e não a escápula, então a conversão de uma para a outra se estabelece na fatia, com fonte. O caso conhecido é a `queda-a`, com o braço a 170 graus e a clavícula em 18.

Na pessoa viva a medida recusa. No zumbi ela avisa e não barra, porque ele foge do normal de propósito. Clipe já aprovado que reprovar vai à pessoa e não muda sozinho. Gate: a `queda-a` atual é acusada, um defeito plantado por junta também, e a lista do que os clipes aprovados acusam é vista pela pessoa antes de a recusa valer.

O protótipo de 2026-12-29 rodou nos 19 clipes humanoides e acusou quatro. A `queda-a` é clara: a clavícula fica parada com o braço a 155 graus do tórax, 19 além da folga. `golpe-a` (clavícula, 3 graus) e `correr-a` e `perseguir-a` (punho direito, 2 graus) são duvidosos. Ele também achou um defeito no esqueleto: na mão, o eixo `flexao` leva ao polegar ou ao mindinho e o `lado` é que dobra a palma, e por isso os limites aceitam 80 graus para o polegar, onde a pessoa chega a 37, e só 35 para a palma, onde ela chega a 98. Como o sha256 aprovado dos clipes inclui os limites, eles não mudam: a tabela de anatomia, com os limites certos, fica ao lado do esqueleto. A parte do movimento é do plano [Movimento de pessoa viva](2026-12-29-movimento-de-pessoa-viva.md). O tornozelo com o pé apoiado e o tronco ainda pedem fonte melhor antes de a recusa valer neles.

A parte da forma entra com as alturas da fatia 6. A proporção entre altura, ombros, quadril, braço e perna se confere contra as 93 medidas de 6.068 pessoas do [ANSUR II](https://www.openlab.psu.edu/ansur2/), homens e mulheres separados. São militares, não representam a população geral, e a página não declara licença: a licença se confere antes de qualquer número entrar. Gate: as fichas aprovadas passam ou têm exceção nomeada, e um corpo de proporção impossível é recusado.

Para a torção da pele não há fonte escolhida; valem as medidas próprias de volume, largura e quina até uma pesquisa achar outra.

### 10. O humano de referência

Pedido da pessoa em 2026-12-29: usar o humano como base, com a anatomia funcional e bem modelada, e ajustar de maneira fluida, para os módulos de criar humanos, de animação e de roupa ficarem completos e refinados. O corpo sem roupa da fatia 4 passa a ser essa base: o zumbi, a roupa e as outras pessoas se derivam dele, e um conserto feito nele chega a todos pelo gerador, e não por ficha.

A ordem é juntar num corpo só as juntas, a mão, os pés e os limites da anatomia; dar esse corpo a críticos visuais que não o construíram, um para a forma parada e outro para o movimento, e a um revisor adversarial; corrigir; repetir até uma rodada sem achado que uma pessoa leiga notaria; e só então levar à pessoa. Cada achado vira medida, opção do gerador ou instrução do módulo antes de a correção ser dada por pronta. O rosto da pessoa viva e a compleição do pesado entram na análise, porque hoje os quatro corpos têm a mesma cabeça. A revisão de 2026-12-29 reprovou o primeiro corpo junto por um degrau no meio do braço, que nenhuma medida acusava.

Depois da aceitação, o [gerador de roupa](rascunhos/2026-12-26-gerador-de-roupa.md) veste esse corpo, e os clipes aprovados rodam nele com e sem roupa. Gate: os quatro corpos aceitos pela pessoa parados e em movimento, e uma ficha nova sorteada que sai no mesmo padrão sem ajuste à mão.

Na mão da fatia 7, as posições relaxada e garra foram aceitas para os zumbis em 2026-12-29; o punho fica para refazer junto com a mão completa.

A ordem das quatro fatias que ela junta é: remodelar o tronco, os membros e as quatro compleições pelas medidas de adulto; pôr nela o rosto vivo, a mão e o pé; refazer as medidas das juntas; e só então criticar. O corpo novo entra como segunda base, com versão, e as quatro fichas salvas ficam na antiga. Gate próprio: no máximo dois ossos por ponto, versão de longe em até 2.000 triângulos, nenhum nome de osso ou de tubo dentro de `tubos.js`, as três quedas na conferência e o degrau do braço reprovado pela medida nova.

## Gate de saída

1. Ao menos 90% de um sorteio novo de 96 passa em poses, clipes e nas quatro versões.
2. As quatro fichas salvas mantêm a forma em repouso, com 0 mm de diferença, nas fatias 1 a 3.
3. Três corpos sem roupa publicados, com vão de ao menos 12 mm.
4. Um lote de 24 pessoas, com ao menos 20 aprovadas por ela.
5. Uma sessão nova, com a skill, faz uma pessoa em até 3 rodadas.

## O que a pessoa vê em cada fatia

| Fatia | Página |
|---|---|
| 1 | Zumbi B antes e depois nos três golpes, e um zumbi de ombro estreito que hoje é recusado (a página do protótipo já existe) |
| 2 | o mesmo na corrida e com a cabeça girada |
| 3 | nada muda na tela; a lista do que passou a passar |
| 4 | o manequim sem roupa em três larguras, andando |
| 5 | nada muda na tela |
| 6 | o lote de 24 pessoas |
| 7 | as mãos simples e completa em cada posição, e um zumbi agarrando |
| 8 | o pé descalço parado e andando |
| 9 | a lista dos movimentos acusados, com a imagem de cada um |
| 10 | o humano completo, parado e em movimento, nos quatro corpos |

## Riscos e parada

- Os pesos mudam o sha256 do Zumbi B aprovado: se a pessoa preferir o antigo, o conserto vale só para ficha nova, por versão da compleição, e a ficha salva guarda o peso antigo.
- O defeito aparece em outro clipe quando um é consertado, como o `golpe-b` no primeiro protótipo do ombro: todo conserto roda os 13 clipes e as 17 poses antes de entrar.
- A meta não é alcançada com os três consertos: parar e levar os casos que sobram à pessoa antes de estreitar qualquer faixa da ficha.
- Mexer em osso auxiliar ou esqueleto: parar, porque muda o que está salvo. A exceção é a extensão da mão da fatia 7, que a pessoa aceitou e que não altera quem não a declara.

## Ensaios já feitos

Todos em `tmp/ombro/`, sem versionar; a tabela vai para o banco de provas quando o plano for ativado. O controle da medida de volume é a `pessoa-1` no golpe (0,757, certa) contra ela sem o osso auxiliar (0,643, errada).

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| o anel de cima do tronco não acompanha o ombro | `12-anel.mjs`, peso na frente do anel | golpe-a 0,608 vira 0,762 no pior caso | ficou |
| basta dar peso do ombro ao anel inteiro de lado | `ombro-torax.mjs`, fração 0,35 | conserta o golpe-a e quebra o golpe-b em 16 zumbis | descartada |
| o peso do pescoço no anel é o defeito | `semPescoco` | 0,608 vira 0,656 | descartada |
| o peso no primeiro anel do braço | `9-ombro.mjs` | tórax ou braço no anel `ombro` piora; mover o anel 17 mm ganha 0,04 e não salva o estreito | descartada |
| o osso auxiliar | `10-ombro.mjs`, torção 0,35 | zumbi 0,712 vira 0,772, e muda o esqueleto salvo | descartada |
| faixa do pescoço mais larga | `8-troca.mjs` | 1,76 vira 1,96 | descartada |
| anéis do joelho afastados ou juntos | `5-joelho.mjs` | piora perto ou longe; `transicoes` 0,45 melhora os dois | ficou a `transicoes` |

## Fechamento

Preencher ao concluir ou cancelar.
