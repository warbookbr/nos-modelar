# Modelar peças low poly de paleta fixa

Guia das peças cartoon low poly que saem do Modelar para um destino com orçamento por arquivo, como as do plano [peças do jogo](../decisoes/PLANOS-ENCERRADOS.md).

A forma é feita de poucos sólidos fechados, um por parte, com chanfro simples e sem subdivisão, e o exagero cartoon vai na espessura e nos arredondamentos, e não na altura. O chanfro só vai nas arestas que ficam à vista: duas peças com chanfro encostadas formam um V que lê como fresta, então a face que encosta em outra sai sem chanfro (cubo, ou extrusão de planta chanfrada só nos cantos verticais). Uma peça de canto contínuo, como um cesto, sai de uma casca só, e não de painéis que se encontram no canto.

Cada cor é um material `liso` com uma cor da paleta do destino, a frente se declara em `TOPO.frenteDaPeca` e cada âncora é um ponto do `TOPO` chamado `ancora-<uso>` ou `ancora-<uso>-<n>`, em metro. A exportação confere a paleta, o orçamento, a frente e a origem, e para destino que calcula a normal na hora (flatShading) sai com `--sem-normais`, que reduz o arquivo a cerca de um terço:

```bash
node tools/modelar/exportar-gltf.mjs <receita> --paleta=<paleta.json> --orcamento=<triangulos>,<kb> --frente=+z --origem=chao --sem-normais --saida=<arquivo.glb> --manifesto=<manifesto.json>
```

`--origem=chao` centra a peça pela caixa envolvente, então uma peça assimétrica tem o pivô fora do centro dela; as âncoras acompanham o deslocamento.

O material transparente só entra pela paleta, com a mistura e a opacidade da entrada repetidas no material, e a peça que o usa sai com `--camadas=2`, que conta as peças transparentes atravessadas por retas verticais e pela vista oblíqua padrão (elevação 45°, azimute 45°, trocada por `--vista-obliqua=<elevacao>,<azimute>`) numa grade de 50 mm sobre a pegada e recusa a peça em que uma reta atravessa mais de duas.

## Carroceria low poly pela interseção das vistas

Lições do plano do motor de carro low poly (`procedural/familias/carro-lowpoly/`, com os ensaios no [banco de provas](../banco-de-provas/carro-lowpoly-motor-2026-12-18/TENTATIVAS.md)). A interseção pura das três vistas (`solidoPelasVistas`) dá o corpo de baixo, mas não dá a estufa afunilada nem o ombro: a carroceria sai em camadas, cada uma a interseção das próprias vistas, unidas. O canto do teto de quatro águas, que não é perpendicular a nenhuma vista, sai pelo corte por um plano de três pontos nomeados da prancha, e não por mais uma vista. Todo detalhe que a folha desenha na face, vidro, farol, lanterna, grade ou calota, sai pela técnica do vidro rente: a carroceria é recortada pelo contorno e uma peça enche o recorte com a face de fora na da lataria, o que tira a linha dupla e deixa a sombra das vistas igual com e sem o detalhe. A parede do fundo de um bolsão que olha para o mesmo lado da lataria some se tiver a cor dela, e o bolsão da roda ganha um material escuro próprio para o arco se ler. A família de proporção larga se aprova por perfis declarados, e não pelos cantos com todos os parâmetros no mesmo extremo, que não são carros que se constroem. O padrão das escolhas da família é o carro que a pessoa aceitou, para a chamada só com o perfil dar esse carro, e quem acrescenta uma opção de forma mede os extremos das faixas com ela, porque a aprovação os varre só com o padrão de cada escolha.

## Pano solto, cortina e toalha

Lições do plano do tecido (`procedural/familias/tecido/`, com os ensaios no [banco de provas](../banco-de-provas/tecido-2026-12-24/TENTATIVAS.md)). A família tem quatro modos: `cair` solta o pano sobre um móvel reto ou de encosto erguido, e `pender`, `dobrar` e `enrolar` fazem a cortina, a toalha dobrada e o rolo por conta. Parta do perfil mais próximo e mude as medidas. Para escolher os números do pano que cai, `npm run vestir -- <pedido>` dá a imagem e as medidas em segundos. As receitas prontas estão em `tools/fixtures/tecido/`.

Um pano por cima de outro não existe: termine um onde o outro começa, como o lençol e o cobertor do leito. Para a faixa de cor da cortina cair reta, declare `alturaDaFaixa`, que põe uma fileira da malha nessa altura, e troque o material pela seleção `extremo`. O pano grande cabe em 600 triângulos e o dobrado em 150.

A peça pousada precisa de apoio, e medir só o atravessamento não vê a que está no ar ou encostada de um lado. Pouse-a com `assentar`, de `procedural/familias/tecido/apoio.js`, que também rola um rolo até o vão entre os de baixo, e confira o arquivo pronto com `npm run vestir -- <cena.glb> --pousado=<nome das partes>`, que diz para que lado tomba a que não fica em pé. O apoio declarado numa cena de várias peças se confere com `npm run conferir:cena`.

A imagem de prévia só vale se usar o mesmo sombreado que o arquivo leva. Os primeiros panos chegaram facetados à Unity porque a prévia os desenhava macios e a receita não marcava o `liso`.

## Móvel e porta por família

Lições do plano das famílias do jogo (com os ensaios no [banco de provas](../banco-de-provas/familias-do-jogo-2026-12-25/TENTATIVAS.md)). Antes de escrever a receita de um sofá, cama, mesa, balcão ou porta, procure o perfil mais próximo com `npm run familia -- ver <id>`, nas famílias `estofado`, `cama`, `mesa`, `balcao` e `porta-e-vao`, e mude os parâmetros. As receitas prontas, com as cores, estão em `tools/fixtures/familias-do-jogo/`.

Armário, estante e cadeira têm as famílias `armario`, `estante`, `cadeira` e `cadeira-giratoria`, com as receitas em `tools/fixtures/armario-estante-e-cadeira/`. O armário que só precisa da frente desenhada é da `armario`; o que precisa abrir, com gaveta que corre em trilho e dobradiça, é da `movel-de-caixa`, que gasta cerca de 170 triângulos por gaveta. A cor de cada porta ou gaveta entra na receita, por parte. O `conferir.mjs` do [banco de provas](../banco-de-provas/armario-estante-e-cadeira-2026-12-25/README.md) compara medidas, triângulos e tons com a peça de origem.

O colchão, o assento, a almofada e a coberta que envolve o colchão são o `gomo` e a `almofada` de `procedural/familias/estofado/formas.js`. O pano da família `tecido` serve para o que cai solto: sobre um colchão, com aba dos lados e no pé, as quinas dele se abrem ou se cruzam. A folha de porta que o jogo gira ou corre se compara pelos limites mínimo e máximo, e não só pelo tamanho, porque a origem é o ponto do movimento.
