# Pendências para homologar as peças do rascunho

Este ramo não passa pelos gates. Antes de juntar as peças ao ramo oficial, cada uma precisa do que está listado aqui; ao final, tudo se resolve de uma vez e os gates rodam uma vez.

Para toda peça nova: categoria no PLANO, DOSSIE.md com as seções à mão, rodada registrada ou declaração sem rodada aprovada pela pessoa, exceção de malha em `tools/arquitetura/termos-proibidos.mjs` com o blob final do GLB, e a paleta v2 levada para o lugar definitivo se for aprovada.

| Peça | Estado | Falta para homologar |
|---|---|---|

Pendências gerais do ramo: a opção `--sem-normais=quebras` e a aspereza vinda da paleta no exportador precisam de teste próprio e passam pelos gates na homologação; a paleta v2 com aspereza é paleta nova e pede plano antes de entrar na main; o script `rascunho-jogo/prancha.mjs` decide-se na homologação se vira ferramenta ou fica fora. O carrinho escolhido foi o perto da referência (jogo-carrinho-referencia); ele substitui o carrinho da primeira entrega na homologação, e a variação adulta (jogo-carrinho-adulto) não entra.

## Carros (gerador carro-lowpoly)

- Os carros n1 a n3 saem de `rascunho-jogo/carro-lowpoly/` (aprovados pela pessoa em 2026-12-10). Na homologação seguem o plano em rascunho `docs/modelar/planos/2026-12-10-carro-lowpoly-pela-interseccao.md` (no ramo claude/charming-pasteur-4hgj0c): a interseção de vistas vai ao núcleo e o resto vira família.
- `lataria-pela-prancha.mjs` (lataria suavizada) fica como tentativa registrada e não entra; `contornos-da-prancha.mjs` e `conferir-lateral.mjs` entram como ferramentas registradas.
- Orçamento dos carros: 4.500 triângulos e 110 KB (o n1 usa 105,6 KB).

## Exportador: rotação das âncoras (a homologar)

- Mudança de exportador em `modulos/exportador-gltf/src/conferencia.js` (`ancorasDoTopo` e `nosDasAncoras`), com teste em `tools/modelar/exportar-gltf.test.mjs` (describe "rotação das âncoras"): uma âncora de `TOPO` pode ter quatro números, `[x, y, z, rotY]`, e o nó vazio do glTF grava a rotação em y de `rotY` graus (somada ao giro da peça pela `--frente`) e repete o valor em `extras.rotY`. Sem o quarto número vale o comportamento anterior (a frente da peça). Como mexe no exportador, passa pelos gates e pelo `docs` do exportador na homologação (a mensagem de `COMO_DECLARAR_ANCORA` mudou).
- Todas as âncoras das peças do jogo exportadas por `exportar.sh` (casa, fachada, telhado, cercas, cantos, portões, calçada, rua e caminhos) declaram `rotY`. As peças antigas fora do `exportar.sh` (jogo-casa, carrinho, caixa registradora, produtos) ficam como estavam.

## Casa do jogador: âncora do sofá

- `ancora-sofa` em x 2,8, y 0,1, z 0,2 m, giro 270: encostada na mureta da direita, entre a geladeira (z -2,1) e a porta (z 2,75), a 3,5 m das janelas e a 2,5 m da porta, com a frente do sofá voltada para o centro da sala (-x). Não existe peça de sofá ainda; só a âncora.
- O rodapé já faz parte da malha da casa (partes `rodapeFundoA`, `rodapeFundoB` e `rodapeEsq`, bege, 120 por 40 mm); a mureta da direita, onde o sofá encosta, não tem rodapé.

## Cena do lote do jogador (rodada de 2026-12-10)

- Peças novas, todas pelo `exportar.sh`: `jogo-caminho-n1/n2/n3` (base em `rascunho-jogo/caminho-base.js`), `jogo-portao-carro-n1/n2/n3`, `jogo-patio-placa` (placa de 2 por 2 m do chão modular), `jogo-grama-alta-a/b/c` (base em `rascunho-jogo/grama-alta-base.js`), `jogo-arvore-seca`, `jogo-carro-vizinho-1/2`. `jogo-patio` e `jogo-caminho` antigos ficam no `exportar.sh` mas a cena não os usa mais.
- `jogo-vizinha-chique-1/2` refeitas: piscina girada (5 por 7 m), garagem aberta com pergolado e carro dentro, caminho de pedra da porta ao portão, portão de pedestre e portão de garagem na frente. A garagem aberta troca a caixa maciça de antes, que não podia abrigar carro.
- `cena-referencia.json` é gerado por `node rascunho-jogo/gerar-cena.mjs` (determinístico, confere sobreposição e carro sobre piscina); as imagens saem de `node rascunho-jogo/montar-cena.mjs --saida=<png> [--maximo]`. Tamanhos do lote do jogador: inicial 12 por 14 m (42 placas de 2 m), máximo 20 por 16 m (80 placas), a lista dos módulos extras e dos removidos está em `lotes.jogador.maximo`.
- Os três caminhos têm o mesmo traçado, mas a caixa de cada GLB difere (n3 tem balizas fora das lajotas); o jogo deve posicionar pelas âncoras `ancora-porta` e `ancora-portao`, não pelo centro da caixa. Os portões de carro n3 (396 triângulos, 20 KB) e os caminhos (444, 308 e 628 triângulos) passam do orçamento de módulo de 300 triângulos: o `exportar.sh` usa tetos próprios, a aprovar.

- Terreno baldio: `jogo-terreno-baldio-a` e `-b` (placa lisa de madeira-clara de 2 por 2 m, sem manchas, 2 pedrinhas e 1 tufo seco, 72 triângulos, 4,0 KB cada, alternadas na cena por semente fixa com giros de 90 graus) preenche na cena inicial a área que o lote ocupa ao crescer, sem cerca; os ids dele estão em `lotes.jogador.maximo.modulos_removidos`. A árvore seca passou para escala 0,6 (1,7 por 2,5 m), a 0,5 m ou mais de qualquer cerca (conferido) e foi para trás e à direita da casa. O `gerar-cena.mjs` agora confere também o tronco contra carro, casa e cerca, e a sobreposição na tela da câmera do jogo (caixas projetadas, limite de 25 % para casa e telhado, qualquer sobreposição para carro); o ensaio de controle com a árvore na posição antiga é pego.
