# Guia de estilo v2 das peças do jogo (fazendinha 2.5D)

Rascunho de trabalho no ramo `rascunho/jogo`, combinado com a sessão do jogo. Vale para as peças novas da cena da casa do jogador e para o carrinho refeito; as outras peças da primeira entrega continuam como estão até alguém pedir a troca.

## Câmera e leitura

A câmera fica alta, inclinada a cerca de 45° e girada a 45° em torno do eixo vertical, perto do isométrico. O topo das peças é a face que mais aparece: telhado, tampo de móvel, copa de árvore e chão precisam dizer o que a peça é sem depender da vista de frente, e a silhueta vista de cima deve ser reconhecível sozinha.

## Acabamento

O estilo é o de um objeto 3D sólido e limpo, com acabamento adulto: formas simples e bem definidas, legíveis de longe, sem rostos nem olhos em objetos e sem cores de brinquedo. Nenhuma quina fica viva à vista. As arestas visíveis são arredondadas, com raio de 15 a 30 mm em peças pequenas e finas e de 30 a 80 mm em móveis, paredes e carros; estruturas de barra (aramado, alça, chassi, corrimão, travessa) são tubos de seção redonda. Volume de caixa arredondada (eletrodoméstico, móvel, colchão, carroceria) sai pela gaiola de caixa de raio exato da geladeira (procedural/pecas/jogo-geladeira-n2, 6 estações por eixo e 4 painéis por quina, `subdivisao` com `niveis: 0`), que deixa as faces planas e só as quinas curvas; a subdivisão de nível 1 de uma caixa chanfrada estufa as laterais: o `arredondarAresta` arredonda cada aresta, mas fecha o canto onde três arestas se encontram num corte reto, e a silhueta continua de caixa. `arredondarAresta` serve para aresta solta (topo de parede, borda de furo). Arestas que encostam em outra parte ou no chão podem ficar vivas. Vão de porta ou janela se abre com furo passante numa parede inteira (op `furo` ou `subtrair`), e não montando a parede com blocos em volta do vão: os blocos arredondados deixam sulcos nas emendas e gastam partes. As proporções ficam perto das reais, com um leve exagero só na espessura das partes finas, para não sumirem de longe.

## Sombreamento

O jogo usa MeshStandardMaterial com sombreamento suave, um mapa de ambiente neutro de estúdio (RoomEnvironment), luz principal de cima e da esquerda e sombra macia no chão. A superfície é fosca, com reflexo discreto: aspereza entre 0,4 e 0,95 conforme o material e metal zero. A aspereza de cada cor está na paleta e a exportação já grava esse valor no material do GLB, então o jogo não precisa de tabela própria. Não há contorno; a casca invertida da versão anterior do guia deixa de ser recomendada, porque briga com o sombreamento suave.

## Normais

O GLB continua sem o atributo NORMAL, por peso. A exportação usa `--sem-normais=quebras`: as faces arredondadas da receita (marcadas `liso`) compartilham vértices, as faces planas ficam com vértices próprios, e o jogo calcula as normais na carga com `geometry.computeVertexNormals()`. O resultado reproduz o sombreamento da bancada: suave nos arredondados e nos tubos, com quebra nítida onde a receita quer quebra. O custo de mandar as normais no arquivo seria de 12 bytes por vértice, cerca de 30% a mais por peça; só vale se o resultado na carga decepcionar.

## Escala e espessuras

A escala é real em metros, com y para cima, a frente da peça para +z e a origem no chão. A referência humana é uma pessoa adulta de 1,7 m de altura e 0,5 m de ombros; o pé-direito da casa é de 2,6 m e a porta tem 1,0 por 2,1 m. A parede tem 200 a 250 mm de espessura, o menor detalhe visível tem 80 mm, nenhum tubo ou perfil fica abaixo de 30 mm de diâmetro, e peças longas e finas vistas de longe (cerca, grade, corrimão) têm mourão de pelo menos 140 mm e tábua de pelo menos 90 por 40 mm.

## Paleta v2

São 36 cores (34 opacas e as duas translúcidas da exceção abaixo) em `tools/fixtures/jogo/paleta-v2.json`, com saturação moderada e harmonizadas pelo azul #3D6FC4. Cada família tem tom claro e escuro, e cada cor traz a sua aspereza.

| Família | Cores | Aspereza |
|---|---|---|
| Neutros de parede | branco-quente #F5F2EB, creme #E9E0CE, bege #D3C2A3 | 0,55, 0,6, 0,65 |
| Madeira e terra | madeira-clara #C49A72, madeira #966A4A, madeira-escura #634632, terra #76583F | 0,7, 0,9 |
| Telhado | telha #B05E48, telha-escura #86453A | 0,75 |
| Vegetação | grama-clara #9DBB78, grama #73985A, folha #4E7A47, folha-escura #3A5A38 | 0,8, 0,85 |
| Água | agua-clara #A7CFD8, agua #5A9DB8 | 0,15 |
| Destaques | azul #3D6FC4, azul-escuro #2E4C80, amarelo #DDB04E, laranja #CE8250, vermelho #BE544F, rosa #CF9CA6, lilas #9387B5 | 0,5, 0,55 |
| Eletrodoméstico novo | eletro-novo #EEF1F3, eletro-novo-sombra #BEC7CF | 0,4 |
| Eletrodoméstico velho | eletro-velho #DDD2B4, eletro-velho-sombra #AE9F80 | 0,55 |
| Pedra e rua | pedra-clara #CFCAC1, pedra #9A948A, asfalto #4D5055 | 0,85, 0,95 |
| Carrinho de mercado (escolhido perto da referência) | azul-vivo #2F6BEA, branco-vivo #FAFAFA, cinza-cubo #B8BCC2, preto-vivo #1E1E22 | 0,35, 0,45 |
| Escuro (borracha, grade) | carvao #2C2B2D | 0,8 |

Cada material usa no máximo duas cores da sua família: a clara no corpo e a escura no que fica embaixo, atrás ou em recuo. Não há textura nem gradiente pintado; a variação de luz vem do sombreamento suave e a de tom vem da troca de cor por parte.

## Níveis de melhoria

Tudo que o jogador melhora (cerca, portão, janelas, móveis, eletrodomésticos, piso, paredes e a casa) tem três níveis, com sufixo `-n1`, `-n2` e `-n3` no arquivo: n1 é o inicial, simples e gasto; n2 é bom e arrumado; n3 é o melhor sem virar luxo de mansão, para não competir com as vizinhas chiques. Os três têm a mesma pegada, a mesma origem e a mesma frente; se o tamanho precisar variar, a diferença vai para `cena-referencia.json`. Itens em grupo, como módulos de cerca e janelas, são peças independentes, para trocar um por um. A diferença entre níveis precisa ler na câmera do jogo, de longe: mude a silhueta (altura, número de portas, forma do topo, peças faltando ou a mais), não só a cor. O carrinho escolhido é o padrão de acabamento: arredondado generoso, peças grossas, poucos detalhes bem definidos. Paredes internas e piso mudam só de cor: a casa sai com os materiais `parede-interna` e `piso`, e o jogo troca a cor deles por nível (n1 creme, n2 branco-quente, n3 um destaque claro da paleta), sem peça a mais.

## Velho e novo

As versões velha e nova de um móvel ou eletrodoméstico têm a mesma pegada no chão, a mesma origem e a mesma frente, e saem como GLBs separados (`geladeira-velha.glb`, `geladeira-nova.glb`), para o jogo trocar uma pela outra na mesma âncora. O velho é amarelado, com cantos mais arredondados, linhas mais baixas e um sinal discreto de desgaste (porta desalinhada, pé calçado). O novo é branco frio, com linhas mais retas, um detalhe em azul e um elemento a mais que mostre a melhora.

## Orçamento por tipo de peça

O GLB sem normais custa cerca de 25 bytes por triângulo mais uns 400 bytes por parte. Os arredondados e os tubos custam triângulos, então a regra é gastar segmentos onde a câmera chega perto (móveis, carro, carrinho) e economizar no que fica longe: tubo de 8 lados e arredondado de 2 painéis nas peças de perto, tubo de 6 lados e arredondado de 1 painel nas de longe. Os números são tetos.

| Tipo | Triângulos | KB |
|---|---|---|
| Casa do jogador n1 / n2 / n3, três peças por nível (corpo, fachada, telhado); total por casa 4.000 triângulos e 110 KB | corpo 1.500 / 900 / 1.000 | corpo 60 / 32 / 36 |
| Fachada da casa n1 / n2 / n3 | 800 / 300 / 500 | 28 / 10 / 18 |
| Telhado da casa n1 / n2 / n3 | 600 / 150 / 400 | 24 / 6 / 15 |
| Vizinha simples | 1.000 | 35 |
| Vizinha chique | 2.000 | 60 |
| Móvel ou eletrodoméstico | 700 | 25 |
| Carrinho de mercado | 2.500 | 70 |
| Carro | 4.500 | 110 |
| Árvore | 400 | 15 |
| Arbusto | 150 | 7 |
| Módulo de cerca ou portão | 200 | 10 |
| Módulo de rua ou calçada | 100 | 6 |
| Canteiro | 400 | 15 |
| Caminho de pedra do jogador (n1 a n3, 7,4 m com curva) | 650 | 18 |
| Portão de carro de 3 m (n1 a n3; n3 tem 14 ripas) | 400 | 21 |
| Placa de chão de 2 por 2 m (grama ou terreno baldio) | 100 | 6 |
| Tufo de grama alta | 150 | 7 |
| Placa "À VENDA" na estaca, 0,6 por 0,4 m e 1,0 m de altura, inclinada 15° para trás, texto em 20 faixas planas azul-escuro (medida 64 triângulos e 4,4 KB; se o texto passar a ter relevo em barras, vai até 250 e 10 KB) | 150 | 8 |
| Garagem de 4 por 6 m (n1 cobertura em pilares, n2 alvenaria aberta, n3 fechada com portão; medidas 76, 100 e 188 triângulos) | 900 | 35 |
| Árvore (n1 muda, n2 a árvore do jogo, n3 grande com frutos) | 700 | 25 |
| Horta (n1 4 por 3 m, três canteiros no chão, 700 / 25; n2 5 por 3,5 m, estrutura de madeira toda coberta de tela de sombreamento com portinha na lateral esquerda, 700 / 22; n3 túnel de 8 por 5 m, arcos e plástico de estufa cobrindo inclusive as pontas, porta na ponta esquerda, 700 / 22; medidas n2 508 triângulos e 20,3 KB, n3 568 e 21,8 KB) | 700 | 22 |
| Ala de expansão de 5,0 por 4,5 m na parede da direita da casa (sala, quarto, porta de ligação, 3 janelas; n1 1500/55, n2 500/18, n3 800/28) | 1500 | 55 |
| Tampa do vão da ala, parte baixa e parte alta (cada uma, n1 a n3; corte em y 600, como corpo e fachada da casa) | 200 | 8 |
| Janela, grande ou pequena (n1 a n3; medidas 160 a 184 triângulos e 8,7 a 10,4 KB) | 250 | 12 |
| Porta de entrada (n1 a n3; medida 132 triângulos e 7,7 KB) | 200 | 10 |
| TV com rack (n1 tubo, n2 tela fina, n3 tela grande em painel) | 300 | 12 |
| Cozinha, pia com armário e gavetas (n1 inox e aço gasto, n2 madeira, n3 pedra e armários planejados) | 400 | 15 |
| Sofá (n2 e n3 de 2400 por 1080 mm, o n1 é exceção: dois lugares, 1920 por 1020 mm, boleado, com assento afundado, rasgos com espuma clara e remendo, sem manta; n2 de 3 lugares, n3 com chaise) | 700 | 25 |
| Banheiro em grupo, peça única com vaso, pia, toalheiro, papel, lixeira e (n2 e n3) box | 600 | 22 |
| Entrada de carro (módulo de 3 por 1 m) e placa de chão lisa, sem tufo | 100 | 6 |

## Exceção de transparência

A paleta v2 é toda opaca, com três exceções (a terceira, `parede-translucida`, está no fim do parágrafo): `tela-sombreamento` (preto #111111, opacidade 0,55) e `plastico-estufa` (branco leitoso #EDEFEA, opacidade 0,6), ambos com metal zero, usados só pelas hortas n2 e n3 para que os canteiros apareçam através da cobertura. Na receita o material leva `mistura: 'transparente'` e `opacidade`, e o exportador grava `alphaMode` BLEND, o alfa no `baseColorFactor` e `doubleSided`. Uma terceira exceção é `parede-translucida` (cor da parede interna #E9E0CE, opacidade 0,3, metal zero), usada só nas divisórias do banheiro da casa do jogador (100 mm de espessura, até o teto), para que o vaso, a pia e o box apareçam de cima. Nenhum outro material pode ter transparência.

A cena de referência inteira deve ficar perto de 25 mil triângulos e 800 KB.

## Convenções de exportação

Cada peça sai com `--sem-normais=quebras`, `--frente=+z`, `--origem=chao` e `--paleta=tools/fixtures/jogo/paleta-v2.json`, e entra em `entregas/jogo/manifesto.json`. Na receita, o nome do material é o nome da cor na paleta (`azul`, `madeira-clara`), exceto `parede-interna` e `piso`, que o jogo recolore. As âncoras são nós vazios `ancora-<uso>[-<n>]` em metros. Os módulos de cerca, rua e calçada têm `ancora-encaixe-a` e `ancora-encaixe-b` nas pontas, para o jogo encadear um módulo no outro sem conta. A casa tem as âncoras dos móveis no piso e o telhado sai como peça separada (`casa-jogador-telhado-n1/n2/n3.glb`, e `casa-jogador-fachada-n*.glb` para a parte alta das paredes da frente e da direita) com a mesma origem da casa, para o jogo esconder o telhado quando a câmera olha para dentro.

## Escala dos móveis e planta do interior

Os móveis e eletrodomésticos internos (cama, mesa, sofá, TV, cozinha, geladeira, fogão e banheiro) foram ampliados 1,2 vez nos três níveis, pela medida da receita (`TABELA.escala` nas receitas de cama, mesa, fogão e geladeira, e `ESCALA_MOVEIS` em `moveis-base.js`), e não por fator no export. Pegada, origem e frente continuam iguais entre os níveis de cada peça, com a exceção do sofá n1. Pegadas finais (x por z, em mm): cama 1680 por 2400; mesa 1440 por 948 (n1: 1310 por 828); sofá 2400 por 1080 (n1: 1920 por 1020); TV 1440 por 536; cozinha 1440 por 740; geladeira 900 por 840; fogão 720 por 710; banheiro 1980 por 2280. Alturas n1 / n2 / n3 (m): cama 0,62 / 1,14 / 1,42; mesa 0,89 / 0,99 / 1,02; sofá 0,96 / 0,98 / 1,01; TV 1,26 / 1,21 / 2,16; cozinha 1,20 / 1,20 / 1,32; geladeira 1,74 / 2,04 / 2,28; fogão 1,05 / 1,08 / 1,06; banheiro 1,34 / 2,40 / 2,40.

O interior da casa (6500 por 5000 mm) ganhou um banheiro maior para abrigar o banheiro ampliado: interior de 1980 por 2280 mm (`banho_x` -1170, `banho_z` -120). As divisórias do banheiro têm 1,1 m de altura, num corte de casa de bonecas; as paredes externas continuam inteiras. A porta do banheiro saiu: o vão da divisória (centro x -2140) fica sem folha e a `ancora-porta-banheiro` marca o centro dele. O `gerar-cena.mjs` reprova móvel na faixa de passagem de 0,8 m da porta de entrada, do vão da ala e do vão do banheiro (lado da sala), com um caso proposital que se acusa a cada execução.

Âncoras (centro da pegada em mm no referencial da casa, giro em y): cama (-2030, 1640) giro 90, com a cabeceira encostada na parede da esquerda; mesa (-200, -600) giro 90; sofá (940, -300) giro 270; TV (-783, -300) giro 90, de frente para o sofá; cozinha (2860, 100) giro 270, na mureta da direita; geladeira (1990, -2060) e fogão (2840, -2120), na parede de trás, à direita da janela grande. O banheiro fica no centro do interior dele.
