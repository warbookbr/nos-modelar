# Peças do jogo: GLB low poly de paleta fixa, com orçamento conferido na exportação

**Estado:** concluído

**Núcleo:** não

**Território:** `tools/modelar/exportar-gltf.mjs`, `tools/modelar/exportar-gltf.test.mjs`, `modulos/exportador-gltf/`, `tools/fixtures/jogo/`, `procedural/pecas/jogo-produtos/`, `procedural/pecas/jogo-carrinho/`, `procedural/pecas/jogo-gondola/`, `procedural/pecas/jogo-caixa-registradora/`, `procedural/pecas/jogo-casa/`, `entregas/jogo/`, `docs/modelar/banco-de-provas/pecas-do-jogo-2026-12-10/`.

**Responsável:** a IA desta sessão implementa, orquestra modeladores e críticos e prepara as folhas; a sessão do jogo (que orquestra o jogo educativo de finanças e alimentação, no repositório `warbookbr/desafio-IA_QRCODE`) decide os detalhes e aprova a forma por imagem, por delegação de Tiago em 2026-12-10 ("oque ela pedir da pra fazer e voces se ajudarem"); o que mudar o Modelar além das peças e capacidades do jogo volta a Tiago.

**Repositório e base:** `warbookbr/nos-modelar`, main de 2026-12-10.

## Problema observado

O jogo pede peças cartoon low poly em GLB: formas simples e arredondadas com chanfro, cor lisa de uma paleta fixa de 14 cores sem textura, metros, origem no chão, frente em +Z, partes nomeadas, sem marca nem texto legível, e orçamento por arquivo (produto até 300 triângulos (200 pela decisão abaixo) e 20 KB, objeto até 2.000 e 80 KB, cenário até 5.000 e 200 KB, o lote até 400 KB). O `exportar:gltf` já grava GLB em metro com y para cima, nomeia as partes e relata triângulos, tamanho, materiais e texturas, e o material `liso` com `cor` já existe. Nada confere a cor contra uma paleta, a falta de textura, o orçamento, a frente nem a origem; a frente das peças do acervo é declarada por receita, e o acervo é de peças de precisão, sem instrução para o estilo low poly. A regra do projeto pede plano para paleta nova.

## Resultado

As peças do lote inicial do jogo saem do Modelar como GLB que passam no gate de recebimento do jogo na primeira entrega, com a receita de origem de cada uma e a forma aprovada pela sessão do jogo.

## Filtro Agent-First

ENVOLVER o `exportar:gltf` com opções declaradas (`--paleta=<arquivo.json>`, `--orcamento=<triangulos>,<kb>`, `--frente=+z`, `--origem=chao`, `--manifesto=<arquivo>`), que recusam com o recebido, o esperado e o comando que conserta; sem as opções a saída é igual byte a byte. USAR DIRETO o núcleo, as famílias e o laço de modelagem para as peças. ADIAR sombreamento cartoon, que o jogo aplica.

## Incluído

- a paleta do jogo como arquivo de dados declarado no pedido, sem entrar no núcleo nem nas peças do acervo;
- as opções da exportação acima, com teste nos dois sentidos e o manifesto do lote (peça, receita, commit, triângulos, KB, cores);
- a instrução de estilo low poly para o modelador (lados baixos, chanfro simples, sem subdivisão, proporção exagerada), dentro do brief das peças `jogo-*`;
- o lote inicial: produtos genéricos (caixa, garrafa, lata, pacote, fruta), carrinho de mercado, gôndola com âncoras nomeadas para os produtos, caixa registradora com esteira e casa simples com âncoras para as melhorias;
- a entrega em `entregas/jogo/`: os GLB e o manifesto, que a sessão do jogo copia para `public/modelos/`.

## Excluído

- material novo no núcleo, textura, PBR e sombreamento cartoon;
- mudança em peça do acervo;
- as melhorias da casa (geladeira, horta, fogão), que vêm depois com as âncoras prontas.

## Gate de saída

1. Cada GLB do lote passa nas opções da exportação com o orçamento da sua classe, sem textura e só com cores da paleta.
2. A mesma receita dá o mesmo GLB byte a byte em duas execuções.
3. A forma de cada peça aprovada pela sessão do jogo por imagem.
4. O gate de recebimento do jogo verde sobre `entregas/jogo/`.

## Fatias

1. A exportação com paleta, orçamento, frente, origem e manifesto, provada numa peça de prova em `tools/fixtures/jogo/`.
2. Os cinco produtos genéricos, que fixam o estilo com a sessão do jogo antes dos objetos maiores.
3. Carrinho, gôndola com âncoras e caixa registradora com esteira, em paralelo, um modelador e um crítico por peça.
4. A casa com as âncoras das melhorias.
5. A entrega do lote e o fechamento.

## Riscos e parada

O carrinho de mercado em grade de arame passa de 2.000 triângulos se cada arame for um cilindro; a proposta é painéis lisos com poucos recortes, e a decisão é da sessão do jogo por imagem. Se o estilo dos produtos não fechar em duas rodadas, para e volta à sessão do jogo com as opções lado a lado antes dos objetos maiores.

## Decisão da pessoa

Decidido pela sessão do jogo em 2026-12-10, por delegação de Tiago ("oque ela pedir da pra fazer e voces se ajudarem"): o plano está aprovado e ativo. O carrinho é um cesto de painéis lisos com poucos recortes grandes. As âncoras são nós vazios nomeados `ancora-<uso>-<n>`, com dois dígitos onde houver série: a gôndola tem 3 prateleiras de 6 produtos (`ancora-prateleira-1-01` a `ancora-prateleira-3-06`), a casa tem `ancora-geladeira`, `ancora-fogao`, `ancora-horta`, `ancora-porta` e as que as melhorias futuras pedirem, e o carrinho tem `ancora-cesto` e `ancora-alca`. A paleta tem 16 cores, com branco quente #FBF7F0 e preto suave #2E2E2E somados às 14 do pedido. O produto vai até 200 triângulos e a fruta até 150; objeto e cenário ficam como no pedido. A escala é a de mercado (alça do carrinho a 1,0 m), com o exagero cartoon na espessura e nos arredondamentos, não na altura; a câmera do jogo fica em terceira pessoa a cerca de 1,6 m. A frente é +Z, convenção do glTF e do `lookAt` do Three.js. Ao fim de cada fatia, a sessão do jogo recebe as imagens para aprovar a forma.

Na folha da fatia 2, a sessão do jogo aprovou o estilo dos produtos em 2026-12-10 e pediu quatro correções, que se aplicam sem nova aprovação antes da fatia 3: o pacote ganha selos colados às pontas, com a largura do chanfro, como dobra achatada; a caixa perde a aba larga e ganha no topo uma faixa vermelha do tamanho do corpo; a garrafa passa a 8 lados com gargalo, dentro de 200 triângulos; a lata ganha chanfro ou aro fino na borda de cima se couber no orçamento. A caixa registradora tem `ancora-esteira`, onde os produtos entram, e `ancora-operador`. A folha dos produtos corrigidos vai junto com a entrega da fatia 3.

Na entrega da fatia 3, a sessão do jogo aprovou em 2026-12-10 a forma do carrinho, da gôndola, da caixa registradora, da garrafa e da lata, e pediu ajustes que se aplicam sem nova aprovação: a faixa vermelha da caixa com a planta exata do corpo, sem beiral; os selos do pacote encostados na ponta do corpo, sem vão visível; no carrinho, garfo ou eixo segurando a roda e o V dos chanfros nas juntas, se couber no orçamento; faixa verde folha na base e nas laterais da gôndola e faixa azul na frente do balcão da caixa registradora. A casa mira 150 KB e é um cômodo integrado de cozinha e sala com um quarto, vista de cima em três quartos, com a parede da frente baixa ou ausente, e as âncoras `ancora-geladeira`, `ancora-fogao`, `ancora-horta`, `ancora-porta`, `ancora-mesa` e `ancora-cama`; as melhorias são peças separadas depois, e a casa só reserva o espaço.

Depois disso, em 2026-12-10, a sessão do jogo pediu um carrinho mais bonito, por ser o protagonista da corrida: cesto afunilado com cantos verticais arredondados e aro grosso branco quente na borda de cima, 3 janelas de cantos arredondados por lateral e 2 na frente, punho arredondado vermelho tomate sobre hastes grafite, chassi grafite com bandeja inferior entre as rodas, rodas maiores em preto suave com calota cinza claro presas por garfo visível, e assento infantil dobrado amarelo junto da alça; o carrinho vai até 2.500 triângulos e 100 KB. Pela revisão do gate do jogo, o total de modelos cai para 300 KB e o gate reprova GLB com NORMAL, com buffer externo, com qualquer extensão glTF, com alfa abaixo de 1 ou `alphaMode` diferente de OPAQUE, e manifesto cujos triângulos, KB, cores ou âncoras não batam com o arquivo; toda peça de `entregas/jogo/` sai com `--sem-normais`.

## Andamento

Fatia 1 feita em 2026-12-10: `exportar:gltf` aceita `--paleta`, `--orcamento`, `--frente`, `--origem=chao` e `--manifesto`, com a conferência em `modulos/exportador-gltf/src/conferencia.js`, e responde a `--ajuda`; sem as opções as peças do acervo saem iguais byte a byte. A receita declara a frente em `TOPO.frenteDaPeca` (`+z`, `-z`, `+x` ou `-x`; o nome evita a fusão do `TOPO` com `PARAMS`) e cada âncora como ponto do `TOPO` chamado `ancora-<uso>-<n>`, em metro, que sai como nó vazio orientado pela frente da peça. A peça de prova (`tools/fixtures/jogo/caixa-de-prova/`) sai com 88 triângulos e 7,57 KB. Nada declarava a frente de uma receita de forma legível por máquina, e a recusa agora diz como declarar; uma chave nova em `TOPO` pode sombrear um parâmetro de peça sem gate que acuse, o que vai ao backlog no fechamento.

Fatia 2 feita em 2026-12-10: caixa, garrafa, lata, pacote e fruta em `procedural/pecas/jogo-produtos/`, com GLB e manifesto em `entregas/jogo/` e a folha em `docs/modelar/banco-de-provas/pecas-do-jogo-2026-12-10/fatia2/`; o estilo foi aprovado com as correções registradas na decisão.

Correções da fatia 2 e fatia 3 feitas em 2026-12-10: o pacote ganhou os selos nas pontas (176 triângulos), a caixa trocou a aba pela faixa vermelha (132), a garrafa passou a 8 lados com gargalo (172) e a lata ganhou o aro na borda de cima (192), com a folha em `fatia2-correcoes/`. O carrinho (1.040 triângulos, 77,55 KB), a gôndola (528, 43,8 KB, 18 âncoras) e a caixa registradora (396, 32,0 KB) têm a rodada 1 registrada, com notas 8, 8 e 9 do crítico e as vistas em `fatia3/`. Os defeitos apontados na gôndola e no carrinho são sulcos nas juntas que a medição de contato dá como encostadas, onde o chanfro das duas peças forma um V, e a roda presa ao suporte só pela face, que é a forma do plano. O lote soma 214 KB, e a casa precisa caber em 186 KB para o lote não passar de 400 KB. Os modeladores apontaram três atritos que o processo não pegou sozinho: o worktree de agente nasce da main e não do ramo da sessão, o campo `commit` do manifesto grava o commit anterior ao da peça, e a recusa do nome de parte não diz que o sublinhado é proibido; o cilindro em `eixo: 'x'` posiciona `em` no começo, e não no centro.

`exportar:gltf --sem-normais` feito em 2026-12-10: grava sem o atributo NORMAL, junta os cantos de mesma posição num vértice e indexa em 16 bits quando cabe; sem a opção a saída é a de sempre. As nove peças reexportadas com ela somam 103,97 KB, contra 311 KB antes, e nenhuma tem NORMAL, extensão, buffer externo nem alfa abaixo de 1.

Ajustes da fatia 3 e fatia 4 feitas em 2026-12-10, todas exportadas sem normais: a caixa com a faixa na planta do corpo (100 triângulos), o pacote com os selos rentes (112), a gôndola com as faixas verdes e as juntas retas (468, rodada 3, nota 8), a caixa registradora com a faixa azul (408, rodada 2, nota 8), a casa (1.232 triângulos e 30,57 KB, rodada 1, nota 8, vistas em `fatia4/casa/`) e o carrinho redesenhado (1.912 triângulos e 39,33 KB, rodada 3, nota 8, vistas em `fatia3-carrinho-novo/`). O lote soma 119,45 KB. No carrinho a ferramenta das rodadas parou por falta de convergência porque cada rodada julgou uma forma diferente (a pedida pela sessão do jogo mudou duas vezes); os defeitos restantes são os cantos arredondados de poucos segmentos, que são o estilo low poly, e a forma vai à sessão do jogo. Atritos novos dos modeladores: a ficha do loft não diz que o contorno em y é lido como [z, x], a recusa do loft por contorno a `subtrair` não aponta a saída por polo, e `--origem=chao` centra pela caixa envolvente, o que levou a casa a ganhar uma varanda espelhada ao canteiro para o pivô cair no centro.

## Fechamento

Concluído em 2026-12-10. As nove peças do lote inicial estão em `entregas/jogo/`, exportadas sem normais e com o manifesto conferido contra os arquivos: caixa (100 triângulos, 3,63 KB), fruta (148, 4,21), garrafa (172, 4,5), lata (192, 4,7), pacote (112, 4,32), caixa registradora (408, 11,55), gôndola (468, 16,64), carrinho (1.912, 39,33) e casa (1.190, 29,52), 118,40 KB no total. No gate de saída: cada GLB passou na exportação com o orçamento da sua classe, sem textura e só com cores da paleta (1); as nove reexportadas saíram iguais byte a byte às entregues (2); a sessão do jogo aprovou a forma de todas por imagem, com a casa de parede direita baixa e portal sem folha (3); o gate de recebimento do jogo roda do lado do jogo, sobre a cópia em `public/modelos/` (4). A casa, na rodada 2, ficou com um achado de acabamento, o portal sem chanfro, que é o estilo das juntas retas. O plano deixou `exportar:gltf` com `--paleta`, `--orcamento`, `--frente`, `--origem=chao`, `--manifesto` e `--sem-normais`, e as âncoras `ancora-*` do `TOPO` como nós vazios. Os achados que o processo não pegou sozinho foram ao backlog: o worktree de agente nascido da main, o `commit` do manifesto, a chave de `TOPO` que sombreia parâmetro, a origem pela caixa envolvente e as fichas e recusas de cilindro, extrusão, loft e nome de parte.
