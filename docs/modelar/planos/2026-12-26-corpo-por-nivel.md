# Corpo e rosto por nível: o ombro primeiro, depois o corpo sem roupa

**Estado:** ativo

**Núcleo:** não

**Território:** `procedural/familias/corpo/`, `tools/corpo/`, `tools/testes-lentos.mjs`, `.claude/skills/criar-humanoide/`, `docs/modelar/guias/modelar-corpo-com-ossos.md`, `docs/modelar/guias/qualidade-de-corpo-com-ossos.md`, `docs/modelar/banco-de-provas/corpo-por-nivel-2026-12-26/`, `docs/modelar/banco-de-provas/clientes-simulados-2026-12-29/`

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
- depois: o humano de referência, alturas de 1,50 a 1,95 m, estilos, magro, médio, pesado e forte, 24 pessoas sorteadas, níveis mínimo e médio, lote, skill e guia.

## Excluído

- clipe novo, esqueleto novo e osso auxiliar novo nas fatias 1 a 4;
- detalhe anatômico no corpo sem roupa, e corpo infantil sem roupa;
- formato da roupa, que é do plano D.

## Fatias

### 1. Ombro, que começa já

Os pontos do anel `alto-do-ombro` fora do meio deixam de pesar no pescoço (vai para o tórax) e, na frente, passam ao osso do ombro do lado deles a fração do tórax igual ao degrau suave da distância lateral (1 no ponto mais de lado; metade disso nos pontos do meio da frente para trás; zero atrás). Protótipo: [`anel.mjs`](../banco-de-provas/corpo-por-nivel-2026-12-26/ombro/anel.mjs), função `frenteTras(1, 0)`. A implementação é uma opção declarada na seção, em `tubos.js`, para o gerador continuar sem saber o que é ombro.

Arquivos que mudam:

- `procedural/familias/corpo/tubos.js`: a opção de peso por lado na seção;
- `procedural/familias/corpo/corpo-de-base.js`: a declaração no anel `alto-do-ombro`;
- `procedural/familias/corpo/ombro.test.mjs` (novo): o golpe nos dois braços e o defeito plantado;
- `procedural/familias/corpo/personagens/{pessoa-1,pessoa-2,zumbi-a,zumbi-b}.json`: sha256 de `perto` e `longe`;
- `procedural/familias/corpo/aprovacao.json`: o hash da família;
- `tools/fixtures/humanoide/{corpo-090,corpo-100,corpo-115,manifesto}.json` e `tools/fixtures/humanoide/fichas/{pessoa-1,pessoa-2,zumbi-a,zumbi-b}.json`: regravados. São do território do [contrato da pessoa](2026-12-26-contrato-da-pessoa.md), e quem conduz combina a gravação.

A lista vem de `git grep` dos sha256 das fichas salvas; um teste que prenda o hash da malha em outro lugar aparece na primeira rodada e entra aqui. Como o território `procedural/familias/corpo/` é do plano de humanoides, a fatia se ativa como item daquele plano; este plano fica em rascunho até ele fechar.

Medido no protótipo: recusa de ombro no golpe de 19 para 0 em 96; golpe-a do zumbi de base de 0,712 para 0,835 e golpe-b de 0,733 para 0,734; as quatro salvas sem recusa. O Zumbi B não muda em repouso (0,00 mm; 14 vértices com peso novo), e em movimento o maior deslocamento é de 59 mm no golpe-b, 58 no golpe-a, 47 no `perseguir-c` e 29 parado. Os pares de faces que se atravessam sobem em alguns clipes (golpe-b de 104 para 116, trote-a de 57 para 69, `perseguir-c` de 52 para 64, com os três consertos). Como passa de poucos milímetros, a pessoa decide por uma página de antes e depois, que ficou só em cópia local e traz também a versão leve (fração 0,45: 39,5 mm, pior golpe de 0,703 em cinco casos difíceis, contra 0,720 da recomendada; a leve não foi medida no sorteio inteiro).

Gate: no sorteio, 0 recusa de ombro no golpe; golpe-a e golpe-b das quatro salvas acima de 0,70 nas quatro versões; deslocamento em repouso igual a 0; defeito plantado (peso do ombro de volta ao pescoço) recusado; a pessoa vê o antes e depois do Zumbi B.

### 2. Joelho e pescoço

`transicoes` da `canela` de 0,6 para 0,45 (`corpo-de-base.js`) e faixa pescoço-cabeça com centro -20 e frente 30 (`cabeca-no-corpo.js`, `TROCA`). No Zumbi B o joelho desloca até 8,4 mm e o pescoço até 10,8 mm, com 0 mm em repouso; também passam pela página. Gate: 90 de 96 ou mais com os três consertos; defeito plantado de cada um recusado; fichas salvas regravadas depois do antes e depois visto.

### 3. Janela da medida

A janela do volume passa a ser a da forma de base do mesmo estado, com o piso de 0,70 igual. Mexe em `medidas.js` e `conferencia.js`. A janela de hoje erra nos dois sentidos. Com o ombro a 0,75 ela recusa a forma sem defeito (0,697; com a janela da base, 0,761). Com o ombro a 1,2 ela aceita 20% do peso do osso auxiliar tirado (0,732), que a janela da base recusa a 10% (0,699). A referência é a forma de base: que ela seja a certa é julgamento, e o que está provado é que o número de hoje depende da janela. Depois dos três consertos o total é o mesmo com as duas janelas (92 de 96), e a fatia não é necessária para a meta. Gate: o defeito plantado a 10% é recusado nas larguras 0,75, 1 e 1,2 ([`16-janela.mjs`](../banco-de-provas/corpo-por-nivel-2026-12-26/ombro/16-janela.mjs)). Se algum defeito plantado que hoje é pego passar a escapar, a fatia é descartada.

### 4. Corpo sem roupa e vão da axila

A ficha com `roupa.pecas` vazia já monta. Falta tirar o volume de manga e calça (anéis `boca-da-manga` e `boca-da-calca`), publicar pela superfície com zona `pele` (nos três corpos de protótipo os movimentos passam com os três consertos; sem eles, o de 1,15 cai no joelho), mover o adaptador de `tools/humanoide/` para a família e abrir o vão do corpo largo. O pé continua com a forma do sapato. Gate: superfície válida nos três corpos de prova, 0 face com zona de roupa, vão de ao menos 12 mm no corpo 1,15 (hoje 6,2; o anel `axila` do tronco a 95% dá 12,8 e a 90% dá 19,5), movimentos aprovados sem recusa. O anel da axila muda a forma vestida do Zumbi B se valer para todos; por isso vale só no corpo sem roupa até a pessoa ver os dois. Com a boca da manga desenhada na malha nova (2026-12-27) a parede fica mais perto do braço, e o mesmo corpo 1,15 mede 6,3 mm com o anel `axila` a 95%, 8,6 a 93% e 11,9 a 90%: os 12 mm pedem o anel um pouco abaixo de 90% só no corpo sem roupa, ou a boca própria dele. Não foi resolvido.

A malha do ombro é refeita aqui, por observação da pessoa em 2026-12-26: a camisa torce na axila com o braço erguido e faz um degrau entre a manga e o tronco no golpe-b. As linhas da malha passam a contornar o ombro e a axila, com as faces compridas da emenda divididas onde o braço dobra. Remendos sobre a malha de hoje não bastaram: diagonais trocadas só mudam a prega de lugar, um anel a mais derruba o volume para 0,47 no golpe-a, e um osso por axila, que gira e desce com o braço, tira o degrau e deixa a prega do peito, com 17% a mais nos clipes. O osso é medido de novo sobre a malha nova, primeiro no nível médio. Gate: a pessoa prefere a malha nova no golpe-a e no golpe-b, de perto, e aprova a forma parada; os 13 clipes seguem sem recusa. O Zumbi B só recebe a malha nova com aprovação própria.

Feita em 2026-12-27, com a forma parada ainda por aprovar. A malha nova também responde pelo vinco atrás do ombro no golpe-b dos vivos, que o peso de 2026-12-26 piorou (pessoa-1 de 84 para 108 graus, pessoa-2 de 84 para 118) e o `ombro.test.mjs` guarda com teto de 120 como piora conhecida. Dividir meio a meio o peso do ponto de trás do anel devolve os 84, mas muda o Zumbi B já aceito.

A malha nova está no gerador desde 2026-12-27, com a forma do Zumbi B aprovada ("Aprovo a forma"). Onde ela cruza ou cai abaixo do piso, `ombro.js` usa o ombro antigo: 7 das fichas de ajuste e 3 das 100 de validação. Por isso duas fichas vizinhas podem sair com ombros diferentes. O corpo sem roupa refaz a boca para toda a faixa de larguras e tira essa volta; a manga que afina na axila com o braço todo erguido, no golpe-a, entra na mesma correção.

Em 2026-12-28 a pessoa pediu que as juntas não distorçam nas animações. O corpo sem roupa só vai à aprovação dela com quadril, joelho, tornozelo e ombro corrigidos, cada um com medida própria que reprova a construção anterior. O Zumbi B é medido com a mesma tabela e não muda sem aprovação própria.

### 5. Menor de idade

`conferirFicha` passa a contar, em cada versão e nível, faces com zona `pele` cujo osso dominante é do tronco, quadril ou pernas quando a ficha declara `cobre`. Gate: 0 face nas fichas certas e 32 recusadas com a camisa encurtada até a cintura (medido no protótipo, perto e longe). Antes disso o gerador novo não atende menor.

### 6. Compleições, níveis e lote

Vem depois das fatias 10, 11 e 12, nesta ordem. As alturas estão na fatia 11 e os estilos na 12. Recebe os itens que vieram do plano de humanoides: 200 fichas sorteadas com 95%, medida de semelhança em 20 pares, o lote julgado pela pessoa, skill, guia e ensaio com sessão nova, ossos proporcionais ao detalhe e a ferida que rasga a roupa. O nível médio parte da gaiola subdividida. Com o conserto do ombro o golpe-a dela sobe de 0,610 para 0,735 na `pessoa-1`, mas fica em 0,683 no Zumbi B e 0,657 no ombro a 0,85; falta correção própria antes de ela entrar.

O nível médio só abre com duas coisas resolvidas. A primeira é o teto: ele promete de 7.000 a 14.000 triângulos, e o maior teto do pacote é 5.000, em `modulos/pacote-gltf/src/perfis.js`. A recomendação é um perfil novo, computador de perto, para poucos personagens, criado quando houver um corpo médio aprovado e medido na Unity. A segunda é o nome: `medio` já é, na mesma tabela, a versão usada a meia distância. Nos textos, nível gráfico é o da ficha, e versão por distância é a do pacote. O gate do nível médio inclui um controle: a malha low poly apenas subdividida, apresentada como se fosse o médio, é apontada em 8 de 10 pares, e o médio verdadeiro em no máximo 2 de 10.

### 7. Dedos das mãos que se mexem

Pedida pela pessoa em 2026-12-28 ("Pode pôr no plano"), começa depois das juntas da fatia 4 e não espera as fatias 5 e 6. Hoje os dedos são malha numa posição fixa, viva ou garra, e andam com o osso da mão. O gerador passa a oferecer três mãos, escolhidas por personagem: a fixa de hoje, que continua sendo o padrão; a simples, com o polegar separado e os outros quatro dedos juntos, para os zumbis, com cerca de 8 ossos a mais nas duas mãos; e a completa, com cada dedo articulado, para personagem visto de perto, com 30. Os ossos entram como extensão declarada do esqueleto, e o personagem sem ela mantém o mesmo esqueleto e o mesmo sha256.

As posições (aberta, relaxada, garra, punho, segurar e, só na completa, apontar) são uma camada sobre o clipe do corpo, para os clipes aprovados não serem reescritos. Gate: fichas salvas idênticas sem a extensão; nenhum dedo atravessa a palma nem o vizinho em cada posição, na faixa de tamanhos do sorteio da mão; defeito plantado recusado; o pacote instala na Unity com a extensão e sem ela; o custo com 40 zumbis no jogo medido antes de a mão simples ser adotada neles; a pessoa aprova cada posição.

A conta de ossos decide onde cada mão serve. O corpo tem 21. Com a mão simples vai a 29, que cabe no núcleo (32) e na web (30) e não cabe no celular (24). Com a completa vai a 51, acima do núcleo, e por isso ela não começa neste plano: espera um plano de núcleo, com medida na placa, aberto depois de a simples ser aceita. Até lá, o pedido que trouxer a mão completa recebe a simples, com aviso. A posição de segurar existe também na mão simples, porque o inimigo armado mais comum é low poly.

### 8. Dedos dos pés

Pedida no mesmo dia, depois da fatia 7. É só forma, sem osso novo, pelo método que desenha os dedos da mão em `tubos.js`. Entra como opção de quem aparece descalço, e o pé calçado continua como está. O corpo descalço ganha teto de triângulos próprio, medido na fatia, acima dos 3.300 do corpo comum; os dedos das duas mãos custaram 188. Gate: malha idêntica sem a opção; sola no chão nos clipes de andar; dedos sem se atravessar na faixa de tamanhos do pé; a pessoa aprova a forma.

### 9. Validação por anatomia medida

Pedida pela pessoa em 2026-12-28 ("Pode pôr no plano"), com o movimento antes da forma. Entram só números de estudos publicados, com a fonte ao lado de cada um; nenhum modelo de corpo de terceiro entra. O SMPL fica fora, porque o uso comercial dele pede licença à parte.

A parte do movimento não espera as fatias 5 a 8. Hoje `esqueletos.js` limita cada osso sozinho, com faixas sem fonte escrita, e nada confere se ossos ligados se movem juntos. Os limites de ombro, cotovelo, quadril, joelho e tornozelo passam a ser comparados com a [amplitude das juntas medida pelo CDC](https://archive.cdc.gov/www_cdc_gov/ncbddd/jointrom/index.html) em 674 pessoas de 2 a 69 anos. Ela é passiva, com o examinador movendo a junta, e serve de teto, e não de movimento típico. Uma medida nova confere se a cintura do ombro acompanha a subida do braço, pelo [ritmo do ombro](https://pmc.ncbi.nlm.nih.gov/articles/PMC2841046), de cerca de 2 graus do braço para 1 da escápula. O esqueleto tem a clavícula e não a escápula, então a conversão de uma para a outra se estabelece na fatia, com fonte. O caso conhecido é a `queda-a`, com o braço a 170 graus e a clavícula em 18.

Na pessoa viva a medida recusa. No zumbi ela avisa e não barra, porque ele foge do normal de propósito. Clipe já aprovado que reprovar vai à pessoa e não muda sozinho. Gate: a `queda-a` atual é acusada, um defeito plantado por junta também, e a lista do que os clipes aprovados acusam é vista pela pessoa antes de a recusa valer.

O protótipo de 2026-12-29 rodou nos 19 clipes humanoides e acusou quatro. A `queda-a` é clara: a clavícula fica parada com o braço a 155 graus do tórax, 19 além da folga. `golpe-a` (clavícula, 3 graus) e `correr-a` e `perseguir-a` (punho direito, 2 graus) são duvidosos. Ele também achou um defeito no esqueleto: na mão, o eixo `flexao` leva ao polegar ou ao mindinho e o `lado` é que dobra a palma, e por isso os limites aceitam 80 graus para o polegar, onde a pessoa chega a 37, e só 35 para a palma, onde ela chega a 98. Como o sha256 aprovado dos clipes inclui os limites, eles não mudam: a tabela de anatomia, com os limites certos, fica ao lado do esqueleto. A parte do movimento é do plano [Movimento de pessoa viva](2026-12-29-movimento-de-pessoa-viva.md). O tornozelo com o pé apoiado e o tronco ainda pedem fonte melhor antes de a recusa valer neles.

A parte da forma começa pelo medidor de proporção da fatia 10. A proporção entre altura, ombros, quadril, braço e perna se confere contra as 93 medidas de 6.068 pessoas do [ANSUR II](https://www.openlab.psu.edu/ansur2/), homens e mulheres separados. São militares, não representam a população geral, e a página não declara licença: a licença se confere antes de qualquer número entrar. Gate: as fichas aprovadas passam ou têm exceção nomeada, e um corpo de proporção impossível é recusado.

Para a torção da pele não há fonte escolhida; valem as medidas próprias de volume, largura e quina até uma pesquisa achar outra.

### 10. O humano de referência

Pedido da pessoa em 2026-12-29: usar o humano como base, com a anatomia funcional e bem modelada, e ajustar de maneira fluida, para os módulos de criar humanos, de animação e de roupa ficarem completos e refinados. O corpo sem roupa da fatia 4 passa a ser essa base: o zumbi, a roupa e as outras pessoas se derivam dele, e um conserto feito nele chega a todos pelo gerador, e não por ficha.

A ordem é ferramentas, remodelagem, exame do crítico, crítica e página da pessoa. A remodelagem junta num corpo só as juntas, a mão, os pés e os limites da anatomia. A crítica vem de quem não o construiu, uma vez para a forma parada e outra para o movimento, e de um revisor adversarial. O laço corrige e repete até uma rodada sem achado que uma pessoa leiga notaria, em no máximo três; se nem assim, as duas melhores versões vão à pessoa. Cada achado vira medida, opção do gerador ou instrução do módulo antes de a correção ser dada por pronta. O rosto da pessoa viva e a compleição do pesado entram na análise, porque hoje os quatro corpos têm a mesma cabeça. A revisão de 2026-12-29 reprovou o primeiro corpo junto por um degrau no meio do braço, que nenhuma medida acusava.

Antes da remodelagem entram cinco ferramentas, nesta ordem. As quatro primeiras são opções de `npm run corpo`, e a quinta é um teste.

1. Comparação entre duas versões do corpo, em `medir`: mostra quanto a forma parada se deslocou e, por junta e por osso, o que melhorou e o que piorou em movimento. Aceita ficha salva, perfil e corpo em ensaio. Vem antes das outras porque a remodelagem mexe em tudo. Está pronta quando, entre o antes e o depois do conserto do ombro, aponta a piora no meio do braço, quando acusa na forma parada um ponto deslocado 1 mm, e quando duas versões iguais dão zero nas duas contas.
2. Conferência completa, usada por `medir`, `guardar` e `conferir`: passa a incluir as quedas e o perseguir, que a lista `DO_ZUMBI` de `tools/corpo/biblioteca.mjs` deixa de fora, os triângulos de cada versão e os ossos por ponto, e diz o que não mediu e por quê. Está pronta quando acusa, no corpo reprovado em 2026-12-29, o degrau, as quedas, os 2.136 triângulos de longe e os três ossos por ponto, e quando um movimento novo na biblioteca entra sem editar lista. As quatro fichas salvas mantêm o resultado de hoje, com as quedas listadas à parte.
3. Folha de imagens padrão, em `imagens`, que hoje só aceita o neutro e o zumbi: desenha qualquer ficha ou corpo em ensaio com as mesmas vistas, os piores instantes que a medida achou e uma vista sorteada. No modo do crítico, tira nome de clipe e de versão, embaralha e escreve o pedido com as perguntas. Está pronta quando mostra o degrau do braço sem ninguém indicar o instante, e um teste reprova a pasta em que se plantou um nome.
4. Medidor de proporção, em `medir`, a partir de [`mede.mjs`](../banco-de-provas/corpo-por-nivel-2026-12-26/alvo-do-humano/mede.mjs): compara alturas, larguras, voltas, perfil de lado e cabeças de altura do corpo parado com uma tabela em dados, em que cada número traz a faixa e a fonte. Só o número lido no original recusa, e os outros avisam. Está pronto quando repete as medidas do estudo a até 1 mm e recusa um corpo de cabeça dobrada e um de braço longo.
5. Defeitos plantados: os dez da revisão de 2026-12-29 ([`planta.mjs`](../banco-de-provas/corpo-por-nivel-2026-12-26/revisao-do-corpo/planta.mjs)) viram dados aplicáveis a qualquer corpo, e o teste diz qual medida acusa cada um. Está pronto com dez de dez acusados e nenhuma ficha salva acusada. A roupa e a ossada acrescentam os seus.

Junto delas, a opção do gerador com nome errado, número inválido ou soma de peso diferente de 1 passa a ser recusada com o campo. Antes da primeira ferramenta, os roteiros mínimos, os números e uma imagem pequena do ombro, das juntas, do alvo do humano e da revisão do corpo vão de `tmp/`, que o git ignora, para `docs/modelar/banco-de-provas/corpo-por-nivel-2026-12-26/`, e as citações deste plano passam a apontar para lá. Da revisão do corpo vão `planta.mjs`, a tabela dos quatro defeitos que passavam sem acusação, que está em [`REVISAO.md`](../banco-de-provas/corpo-por-nivel-2026-12-26/revisao-do-corpo/REVISAO.md), e o corpo reprovado que serve de controle às ferramentas 1, 2, 3 e 5, gravado em [`corpo-reprovado/`](../banco-de-provas/corpo-por-nivel-2026-12-26/corpo-reprovado/ler.mjs), com o que for preciso para montá-lo de novo. A mudança está pronta quando o corpo reprovado sai, só com os arquivos gravados, com os mesmos 2.136 triângulos de longe. Nenhuma imagem de terceiro entra.

As perguntas ao crítico em `familia.json` foram trocadas em 2026-12-29 por perguntas abertas, e o validador foi corrigido na mesma data para recusar, nesta família e nas novas, a maioria das que se respondem com sim ou não. Ele lê só o texto, e quem escreve a pergunta ainda a confere. O que se cobra do corpo inteiro, com quem responde e o que ainda não tem medida, está em [qualidade de corpo com ossos](../guias/qualidade-de-corpo-com-ossos.md). O crítico só opina depois do exame descrito no [motor de pessoas](rascunhos/2026-12-26-motor-de-pessoas.md), feito sobre a folha de imagens, com os casos no banco de provas.

Depois da aceitação, o [gerador de roupa](rascunhos/2026-12-26-gerador-de-roupa.md) veste esse corpo, e os clipes aprovados rodam nele com e sem roupa. Gate: os quatro corpos aceitos pela pessoa parados e em movimento, e uma ficha nova sorteada que sai no mesmo padrão sem ajuste à mão.

Na mão da fatia 7, as posições relaxada e garra foram aceitas para os zumbis em 2026-12-29; o punho da mão simples ficou oco e ainda precisa ser refeito, na fatia 7.

A remodelagem começa pelo tronco, pelos membros e pelas quatro compleições, com as medidas de adulto; depois põe o rosto vivo, a mão e o pé; e por fim refaz as medidas das juntas. O corpo novo entra como segunda base, com versão, e as quatro fichas salvas ficam na antiga. As duas convivem até a pessoa decidir sobre o Zumbi B no corpo novo; depois disso a antiga só reproduz as fichas salvas e não recebe opção nova. Gate próprio: no máximo dois ossos por ponto, versão de longe em até 2.000 triângulos, nenhum nome de osso ou de tubo dentro de `tubos.js`, as três quedas na conferência e o degrau do braço reprovado pela medida nova.

Em 2026-12-29 as cinco ferramentas ficaram prontas em `npm run corpo` (`medir`, `medir --contra`, `imagens`, `guardar` e `conferir`), com o uso em [modelar-corpo-com-ossos.md](../guias/modelar-corpo-com-ossos.md). O revisor achou cinco falhas importantes e cinco menores; das menores, só fica a conferência das fichas salvas repetida em três arquivos de teste. Dois defeitos plantados, o anel fino do antebraço dos dois lados e o ponto da coxa com 40% na canela, ainda passam na versão de longe de parte dos corpos. A junta dura dos dois lados passa a recusar qualquer corpo quando o corpo novo corrigir a mistura de pesos.

Ainda em 2026-12-29 a construção do corpo mudou, porque o ajuste dos tubos parou em 4,5 na crítica cega. A base nova sai de uma gaiola: uma malha de controle de cerca de 500 quadriláteros, escrita ponto a ponto na pele, com o peso de cada ponto ao lado, e subdividida. A comparação está em [Três construções do corpo](../banco-de-provas/corpo-por-nivel-2026-12-26/README.md#três-construções-do-corpo). Os tubos continuam no gerador para as fichas salvas e para a versão em partes. A ordem agora é: forma e dobras do médio, com a cabeça viva e a mão em descanso; as outras compleições como deslocamento da gaiola; a crítica; e a entrada no gerador, com os pontos da gaiola em dados, no quadro do osso de cada um, para servirem às alturas da fatia 11. As massas musculares ficam como opção para corpos que não são de gente.

No mesmo dia, remendar a gaiola leve parou em 5,5, e o que funcionou foi inverter a ordem: uma forma detalhada, com a anatomia de superfície, e as versões leve e média tiradas dela, com a normal copiada em cada ponto. A forma detalhada é também o nível alto pedido para depois do low poly. Cada júri leva os mesmos corpos já julgados como âncora, para as notas de rodadas diferentes se compararem. Os pisos de seção em dobra funda foram calibrados nos tubos e recusam o corpo novo; só mudam com prova de que os defeitos plantados continuam recusados.

A segunda forma detalhada resolveu quase todas as recusas de dobra e perdeu para a primeira na aparência, porque foi alisada até apagar a anatomia. A ordem de cada rodada passa a ser: forma parada, júri, dobras, versões média e leve, júri de novo. O que fica abaixo do anterior no `veredito` não segue.

Com essa ordem, a terceira forma passou: o detalhado foi de 6,1 para 6,8 e o leve de 5,0 para 5,7, no mesmo júri. O construtor dela, que só existe em pasta sem versão, entra agora no gerador como segunda base, e a forma continua melhorando por cima dele. A base 2 está em `procedural/familias/corpo/base-2/`, com a forma em dado comprimido, porque ela vem de ajuste acumulado e não de regra curta; levar para lá a redução que tira a média e a leve da detalhada é trabalho que falta.

O peso chegou ao limite: o júri deu empate depois dele, e pôs o ombro erguido, a axila e as juntas dobradas como o que mais separa o corpo do nível 8. Os ossos auxiliares de músculo, gravados como trilha no clipe, funcionaram no arquivo e quase não mudaram as figuras, e o código deles saiu. A quarta forma parada entrou na detalhada, com meio ponto a mais nos dois críticos, e na intermediária; a leve ficou com a terceira. Esculpir a pele de cada dobra na própria pose, antes de qualquer mecanismo, também perdeu para o corpo atual, e uma quinta forma parada ficou igual às duas anteriores. Com três rodadas sem ganho o laço para, como diz esta fatia: a quarta forma e a terceira ficam para a pessoa comparar, e o trabalho seguiu para magro, forte e pesado sobre a quarta. Eles saem de dois números, gordura e músculo, que também dão os corpos do meio, nas três versões. O que falta para lerem como homens diferentes, e não como o mesmo mais cheio, é o osso, a altura e o rosto, na fatia 11. Os defeitos conhecidos são o ombro acima de 90 graus, a axila, a ponta do joelho e do cotovelo e a nádega no agachado.

### 11. Proporção variável

Vem depois da fatia 10, da fatia 4 do [contrato da pessoa](2026-12-26-contrato-da-pessoa.md), que entrega o sorteio usado no gate, e da fatia 4 do [movimento de pessoa viva](2026-12-29-movimento-de-pessoa-viva.md), que ajusta os clipes à altura.

Hoje o gerador só faz o esqueleto de 1,80 m. A fatia deixa variar a altura, de 1,50 a 1,95 m, que é a faixa de adultos decidida pela pessoa no [motor de pessoas](rascunhos/2026-12-26-motor-de-pessoas.md), e, dentro dela, o tronco, o pescoço, o braço, o antebraço, a distância entre os ombros e o tamanho da cabeça. A perna, a bacia e o pé mantêm a proporção do adulto, que é o que define a classe de movimento.

O [estudo do esqueleto](../banco-de-provas/motor-de-pessoas-2026-12-26/2-esqueleto.md) mediu, em palitos, os 13 clipes aprovados em outros corpos, só com a bacia e a velocidade na escala do corpo: 0 recusados com a mesma proporção a 0,50 e a 0,95, e 0 com tronco 1,15, braço 0,9, ombro 1,2 e cabeça 1,3. Os 6 recusados a 95% da altura são do clipe sem essa escala. Falta provar com a pele, com os clipes vivos e com as mudanças juntas. O primeiro ensaio é a malha do ombro, cujos números foram procurados no corpo de 1,80 m.

A cabeça quase não acompanha a altura, e a pessoa de 1,50 m não é a de 1,80 encolhida: a escala da cabeça se corrige à parte. A conta que ajusta a bacia e a velocidade mora em `modulos/movimento/` e já chega pronta e provada em palitos; esta fatia põe a pele. A classe de perna curta é da etapa 1 de [outros corpos com ossos](rascunhos/2026-12-29-outros-corpos-com-ossos.md).

Gate: o esqueleto, os clipes e as fichas de 1,80 m mantêm o sha256; uma pessoa de 1,50 m e outra de 1,95 m saem só por ficha, com 0 recusas nas poses, nos 13 clipes, nos três vivos e nas quedas, com a `queda-a` candidata no lugar da aprovada, que já é recusada em 1,80 m, ou com a exceção escrita se a pessoa ficar com a aprovada; ao menos 90% de 48 fichas sorteadas entre essas duas alturas passam; perna 3% mais comprida e bacia mais larga são recusadas, dizendo que mudam de classe; a pessoa vê as três alturas andando lado a lado.

### 12. Estilos no humano

Vem depois das fatias 10 e 11 e antes de qualquer criatura. O estilo é uma lista de fatores sobre medidas que o corpo já tem, com faixas próprias. Ele fica como dado em `procedural/familias/corpo/estilos.js`, e o gerador não ganha condição com nome de estilo. `npm run corpo -- guardar --de=<ficha natural> --estilo=<nome> <id novo>` lê uma ficha natural e grava outra, com as medidas finais escritas e o nome do estilo. Mudar a lista depois não altera a ficha já salva. Estilo sobre ficha que não é natural é recusado, para o fator não entrar duas vezes.

As quatro fichas no formato novo, em `tools/fixtures/humanoide/fichas/`, dizem `cartoon` para a forma de hoje, e esse nome passa a identificar só a base antiga. O exagerado se chama `caricato`, nome que esta fatia acrescenta à lista de `procedural/humanoide/ficha.js`, cujo comentário deixa de dizer que o estilo muda cores. A ficha que `npm run corpo` grava hoje não tem campo de estilo, e `tools/humanoide/ficha-de-hoje.mjs` recusa qualquer um que não seja `cartoon`. A fatia começa por esse campo e por esse nome. Os dois arquivos são do território do [contrato da pessoa](2026-12-26-contrato-da-pessoa.md), e quem conduz combina a gravação enquanto ele estiver ativo.

Os fatores abaixo são ponto de partida, por suposição. O que os sustenta é que as larguras de 0,85 a 1,20 passaram em 92 de 96 fichas com os consertos das fatias 1 e 2, que ombro de 1,2 e cabeça de 1,3 passaram nos 13 clipes em palitos, e que o protótipo do rosto escala a cabeça de 0,8 a 1,25.

| Medida | natural | caricato | heroico |
|---|---|---|---|
| cabeça inteira | 1 | 1,25 | 0,95 |
| cabeças de altura, medidas na malha | 7,3 a 7,9 | 5,9 a 6,6 | 7,7 a 8,3 |
| altura de quem tem 1,80 m | 1,80 | cerca de 1,86 | cerca de 1,79 |
| distância entre os ombros | 1 | 1 | 1,12 |
| largura do peito; da barriga | 1; 1 | 1; 1,1 | 1,12; 0,95 |
| pescoço | 1 | 0,85 | 1,15 |
| braço e coxa | 1 | 0,9 | 1,12 |
| antebraço e panturrilha | 1 | 1,1 | 1,12 |
| mão, em largura e grossura | 1 | 1,25 | 1,05 |
| largura do pé | 1 | 1,2 | 1,05 |
| olho, além da escala da cabeça | 1 | 1,1 | 1 |

O natural é o humano de referência sem fator, e serve de controle. O caricato vem primeiro porque não muda osso nenhum: usa o esqueleto, os clipes e a classe de pacote do adulto. A cabeça dele cresce a partir do queixo; se crescesse em volta dos olhos, como no protótipo, o queixo desceria cerca de 30 mm e encurtaria o pescoço. O heroico depende da fatia 11, porque alarga os ombros no osso. O cabeçudo de 3 a 4 cabeças de altura, que o RPG dos [clientes simulados](../banco-de-provas/clientes-simulados-2026-12-29/README.md) pede, não sai do caricato: ele encurta a perna, o que muda a classe de movimento, e é da etapa 1 de [outros corpos com ossos](rascunhos/2026-12-29-outros-corpos-com-ossos.md).

O estilo não muda coxa, canela, altura e comprimento do pé, largura da bacia, nomes e pais dos ossos, número e ordem dos triângulos, limite de dois ossos por ponto, clipes, pisos de deformação, nível, estado nem pintura. Perna e bacia ficam fora porque são o que obriga a recalcular os clipes: pé 5% maior já faz 6 dos 13 serem recusados. O pé caricato, por isso, só alarga. O fator que passa da faixa do estilo é recusado com o número, sem aproximar.

A pintura entra só com o que existe, cor lisa ou imagem pintada, e a sujeira continua em `camadas.pintura.detalhes`. Paleta nova, contorno e material com brilho pedem plano próprio.

A ordem é: fatores do caricato numa pessoa de compleição média; o mesmo estilo num segundo corpo; o heroico nos dois; exame do crítico; página para a pessoa. O segundo corpo é o pesado, com outro rosto, por ser o mais distante do primeiro. Quem o faz é uma sessão nova, que só escolhe a ficha e o estilo. No carro low poly um fator geral não serviu aos 19 perfis; aqui cada estilo aceita até dois ajustes declarados por compleição, com o motivo. Se o segundo corpo pedir o terceiro ajuste ou mudança em `.js`, o estilo ainda não foi aprendido, os fatores gerais são refeitos e os dois corpos são conferidos de novo. Ao fechar, o caricato é aplicado ao zumbi derivado do corpo novo e à pessoa de 1,50 m da fatia 11, sem número novo.

O crítico recebe folhas em cinza, na mesma luz e com nomes neutros, e as quatro perguntas abaixo, que já passam em `lerPergunta`. Esta fatia as grava em `tools/corpo/`, numa lista própria da folha de comparação de estilos, e acrescenta à ferramenta de imagens da fatia 10 o modo de comparação, o único que as lê. Elas não entram no `familia.json`, porque o componente `corpo` já tem as quatro perguntas do teto e o pedido junta as de todos os componentes, o que as levaria ao exame de um corpo só, sem figuras para comparar.

- Qual figura parece vir de outro jogo, e que traço de forma a separa das demais?
- Que traços de forma as figuras repetem, e em qual delas algum deles falha?
- Quais figuras são a mesma pessoa em desenhos de estilos diferentes, e por qual traço você a reconheceu?
- Em que vista o pescoço, a mão ou o ombro parece colado, encolhido ou inchado junto da parte vizinha?

Gate:

1. Os três estilos nos dois corpos, de perto e de longe: 0 recusas nas poses extremas, nos 13 clipes do zumbi e nos três vivos. As quedas são medidas e listadas; a que falhar no caricato vai ao plano de combate do [motor de pessoas](rascunhos/2026-12-26-motor-de-pessoas.md), porque cabeça maior muda o que toca o chão.
2. Mesmo número e ordem de triângulos do natural, até 3.500 de perto e 2.000 de longe, e 0 mm de diferença nos ossos da perna e da bacia.
3. As quatro fichas salvas e o natural mantêm o sha256. Aplicar o estilo duas vezes é recusado, e duas gerações dão os mesmos bytes.
4. As cabeças de altura ficam nas faixas da tabela. A do caricato não encosta na do natural, e trocar a cabeça caricata pela natural é acusado. A do heroico encosta, e nele o que se confere é a distância entre os ombros.
5. Com cor lisa e com imagem pintada, o sha256 da malha é o mesmo nos seis corpos.
6. Folhas com as quatro compleições, uma delas em outro estilo: a intrusa é apontada em ao menos 8 de 10. Em 10 folhas sem intrusa, alguma é acusada em no máximo 2. Registra-se se a acusada é sempre a pesada, sinal de que o crítico confunde corpo com estilo.
7. A mesma pessoa é reconhecida entre estilos em ao menos 8 de 10 folhas.
8. No tamanho real a 25 m, que são cerca de 67 pontos de altura numa tela de 1080 linhas e 60 graus, e na versão de longe: natural e caricato separados em 8 de 10, e o lado para onde a figura olha certo em 9 de 10.
9. O segundo corpo sai em até 3 rodadas, sem `.js` alterado.
10. A pessoa vê os três estilos lado a lado, parados e andando. Até o sim dela, a forma fica à espera, e o estilo não vai ao jogo.

Se um estilo for recusado por ela ou pelo gate em três rodadas, os outros seguem e a tentativa fica registrada. A tabela cita regiões do corpo humano e não passa ao lobo nem à ossada: cada família escreve a própria sob o mesmo nome, na etapa dela, e a folha da intrusa compara as famílias.

## Gate de saída

1. Ao menos 90% de um sorteio novo de 96 passa em poses, clipes e nas quatro versões.
2. As quatro fichas salvas mantêm a forma em repouso, com 0 mm de diferença, nas fatias 1 a 3.
3. Três corpos sem roupa publicados, com vão de ao menos 12 mm.
4. Um lote de 24 pessoas, com ao menos 20 aprovadas por ela.
5. Uma sessão nova, com a skill, faz uma pessoa em até 3 rodadas.
6. Uma pessoa de 1,50 m e outra de 1,95 m saem só por ficha, em até 3 rodadas cada.
7. Dois estilos além do natural, cada um provado num segundo corpo sem mudar `.js`.

## O que a pessoa vê em cada fatia

| Fatia | Página |
|---|---|
| 1 | Zumbi B antes e depois nos três golpes, e um zumbi de ombro estreito que hoje é recusado (a página do protótipo já existe) |
| 2 | o mesmo na corrida e com a cabeça girada |
| 3 | nada muda na tela; a lista do que passou a passar |
| 4 | o manequim sem roupa em três larguras, andando |
| 5 | nada muda na tela |
| 6 | o lote de 24 pessoas |
| 7 | a mão simples em cada posição, e um zumbi agarrando |
| 8 | o pé descalço parado e andando |
| 9 | a lista dos movimentos acusados, com a imagem de cada um |
| 10 | o humano completo, parado e em movimento, nos quatro corpos |
| 11 | 1,50, 1,80 e 1,95 m lado a lado, andando |
| 12 | a mesma pessoa em natural, caricato e heroico, e outra pessoa nos três |

## Riscos e parada

- Os pesos mudam o sha256 do Zumbi B aprovado: se a pessoa preferir o antigo, o conserto vale só para ficha nova, por versão da compleição, e a ficha salva guarda o peso antigo.
- O defeito aparece em outro clipe quando um é consertado, como o `golpe-b` no primeiro protótipo do ombro: todo conserto roda os 13 clipes e as 17 poses antes de entrar.
- A meta não é alcançada com os três consertos: parar e levar os casos que sobram à pessoa antes de estreitar qualquer faixa da ficha.
- Mexer em osso auxiliar ou esqueleto: parar, porque muda o que está salvo. A exceção é a extensão da mão da fatia 7, que a pessoa aceitou e que não altera quem não a declara.

## Ensaios já feitos

Os roteiros estão em [`ombro/`](../banco-de-provas/corpo-por-nivel-2026-12-26/ombro/anel.mjs) do banco de provas, como rodaram em 2026-12-26. O controle da medida de volume é a `pessoa-1` no golpe (0,757, certa) contra ela sem o osso auxiliar (0,643, errada).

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
