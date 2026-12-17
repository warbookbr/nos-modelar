# Catálogo de capacidades procedural

> Gerado por `npm run catalogo:gerar`; não edite à mão. A fonte é o registro explícito do motor e as cinco extensões nativas.

Assinatura do registro: `sha256:46d67273e2bb89859516d3c3aa60965e942e2ea6d8ea6f36b984ab63ea8dc959`.

Há 44 operações em 1 módulo(s).

| operação | intenção | entra/sai | interfaces | custo | schema |
|---|---|---|---|---:|---|
| `aberturaPorContorno` | Abrir na chapa um vão pelo contorno desenhado numa vista, sem depender da gaiola, com a borda para o friso e o pedaço retirado. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.aberturaPorContorno@1` |
| `apagaFace` | Remover exatamente uma face, preferencialmente por seleção semântica. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.apagaFace@1` |
| `aparar` | Aparar um sólido pelo lado de dentro de uma ou mais chapas subdivididas, deixando-o a uma folga da pele de dentro delas. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.aparar@1` |
| `arranja` | Criar cópias lineares ou radiais com identidade estrutural. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.arranja@1` |
| `arredondarAresta` | Substituir uma aresta convexa por múltiplos painéis de raio geométrico. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.arredondarAresta@1` |
| `arredondarCostura` | Arredondar com raio declarado as arestas de uma booleana: o encontro côncavo, a borda convexa e as arestas internas da ferramenta. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.arredondarCostura@1` |
| `chamferBox` | Criar caixa de faces planas com quinas chanfradas. | — → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.chamferBox@1` |
| `cilindro` | Criar cilindro fechado com laterais e duas tampas endereçáveis. | — → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.cilindro@1` |
| `cone` | Criar cone fechado com base circular. | — → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.cone@1` |
| `cortarPorPlano` | Cortar a malha inteira por um plano e ficar com um lado ou com os dois, cada lado fechado por uma tampa no plano e com nome de parte. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.cortarPorPlano@1` |
| `cubo` | Criar uma caixa retangular apoiada em y=0. | — → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.cubo@1` |
| `displace` | Deslocar seleção ao longo das normais por ruído determinístico. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.displace@1` |
| `divisaoPorContorno` | Dividir uma chapa em partes pelo contorno desenhado numa vista: as faces são cortadas na curva e a região de dentro vira parte nova, sem sair da peça. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.divisaoPorContorno@1` |
| `encostar` | Posicionar uma seleção em contato direcional com uma referência. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.encostar@1` |
| `esfera` | Criar esfera UV apoiada no chão. | — → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.esfera@1` |
| `espelha` | Duplicar faces refletidas, com modo estrutural opcional. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.espelha@1` |
| `extruda` | Extrudar uma face, por ID posicional ou por seleção que resolva para uma face só. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.extruda@1` |
| `extrusao` | Extrudir em y um perfil 2D com furos e deslocamento de contorno (canto redondo, reto ou em esquadria), sem calcular pontos à mão. | — → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.extrusao@1` |
| `filete` | Criar chanfro plano compatível com o filete v1. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.filete@1` |
| `friso` | Desenhar nervura, tubo ou friso de perfil declarado ao longo de uma linha nomeada da chapa ou de uma polilinha, ou a aba que dobra a borda livre de um vão. | — → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.friso@1` |
| `furo` | Abrir um ou vários furos estruturais passantes ou cegos. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.furo@1` |
| `inflate` | Construir volume fechado pelo cruzamento de uma silhueta lateral e uma planta. | — → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.inflate@1` |
| `intersectar` | Manter só o volume comum a todos os sólidos. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.intersectar@1` |
| `lathe` | Revolucionar perfil [raio,y] em torno de um eixo. | — → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.lathe@1` |
| `limparLascas` | Tirar de uma seleção as faces finas que uma booleana deixou, sem criar vértice nem face e sem mover a superfície além da tolerância. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.limparLascas@1` |
| `liso` | Marcar faces para sombreamento liso. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.liso@1` |
| `loft` | Conectar seções ao longo de um caminho 3D. | — → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.loft@1` |
| `material` | Associar faces a um material declarado em MATERIAIS. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.material@1` |
| `mescla` | Fundir vértices em um vértice-alvo, por seleção ou por ID posicional. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.mescla@1` |
| `moveA` | Mover os dois vértices de uma aresta, escolhida por seleção que resolva para uma só ou por IDs posicionais. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.moveA@1` |
| `moveF` | Mover todos os vértices de uma face, escolhida por seleção que resolva para uma só ou por ID posicional. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.moveF@1` |
| `moveV` | Mover um vértice, por seleção que resolva para um só ou por ID posicional. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.moveV@1` |
| `parte` | Nomear faces como parte semântica e declarar hierarquia opcional. | `mecanifica.malha-poligonal@1` → `mecanifica.parte@1` | — → — | 1 | `mecanifica.argumentos.parte@1` |
| `pesar` | Atribuir peso de osso a vértices, escolhidos por seleção ou por IDs posicionais. | `mecanifica.malha-poligonal@1` → `mecanifica.pesos@1` | — → — | 1 | `mecanifica.argumentos.pesar@1` |
| `pincel` | Atribuir cor de face ou dabs locais determinísticos. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.pincel@1` |
| `plano` | Criar grade plana no plano xz. | — → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.plano@1` |
| `publicarPorta` | Publicar interface semântica endereçável de uma origem existente. | `mecanifica.malha-poligonal@1` → `mecanifica.porta@1` | — → — | 1 | `mecanifica.argumentos.publicarPorta@1` |
| `rotaciona` | Rotacionar malha ou seleção em convenção destra. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.rotaciona@1` |
| `solido` | Marcar faces para renderização sólida. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.solido@1` |
| `subdivisao` | Gerar superfície Catmull-Clark com vincos a partir de uma gaiola de vértices e faces. | — → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.subdivisao@1` |
| `subtrair` | Tirar do primeiro sólido o volume dos demais. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.subtrair@1` |
| `transladar` | Transladar malha inteira ou seleção semântica. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.transladar@1` |
| `unir` | Fundir dois ou mais sólidos fechados numa superfície fechada só, sem face interna. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.unir@1` |
| `vira` | Inverter o winding de uma ou mais faces, por seleção ou por ID posicional. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.vira@1` |

## Extensões

Há 5 extensões nativas em `procedural/extensoes/`. Elas não estão em `REGISTRO_OPERACOES`: só existem num registro montado por `criarRegistroComExtensoes({ registroBase, extensoes })`, e a receita que as usa precisa ser executada com esse registro. Assinatura do registro com extensões: `sha256:13ed086c67116cb7c2be759e11437ff76dcf72549c32f22047f0f0023da42ee7`.

| extensão | intenção | entra/sai | interfaces | custo | schema | liga-se por |
|---|---|---|---|---:|---|---|
| `articulacao` | Declarar entre duas peças uma articulação de revolução (graus) ou prismática (mm), presa a uma porta com eixo de cada peça, e conferir que nada colide ao longo do curso. | `mecanifica.porta@1` → `mecanifica.articulacao@1` | — → — | 1 | `mecanifica.argumentos.articulacao@1` | `procedural/extensoes/articulacao/manifesto.js` |
| `casca` | Esvaziar um sólido fechado por dentro, deixando parede de espessura constante, com as faces abertas escolhidas por seleção. | `mecanifica.malha-poligonal@1` → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.casca@1` | `procedural/extensoes/casca/manifesto.js` |
| `chapaDobrada` | Criar uma chapa dobrada de espessura constante: uma sequência de abas retas unidas por dobras de raio interno declarado, extrudada numa largura. | — → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.chapaDobrada@1` | `procedural/extensoes/chapa-dobrada/manifesto.js` |
| `estruturaDeBarras` | Criar uma estrutura de barras: nós com nome e posição, barras entre pares de nós com um perfil (tubo redondo, quadrado, retangular ou cantoneira), cortadas ou encaixadas em cada nó e unidas num sólido só. | — → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.estruturaDeBarras@1` | `procedural/extensoes/estrutura-de-barras/manifesto.js` |
| `prismaTriangular` | Criar prisma reto de seção triangular equilátera, apoiado em y=0. | — → `mecanifica.malha-poligonal@1` | — → — | 1 | `mecanifica.argumentos.prismaTriangular@1` | `procedural/extensoes/prisma-triangular/manifesto.js` |

## Como usar

Consulte o catálogo para descobrir contratos disponíveis. Para argumentos, pré-condições, limites e exemplo executável, use `schemas-operacoes.json` ou `descrever_capacidade` no MCP. A validação de uma receita concreta continua sendo feita pelo executor e pelos gates.
