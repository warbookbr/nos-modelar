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

## Terreno em três níveis, garagem, árvore, horta e cômodo de expansão (rodada de 2026-12-10)

- O par inicial/máximo saiu. `lotes.jogador.n1` (12 por 14 m, é a cena), `n2` (20 por 14 m, cresce para o lado) e `n3` (20 por 22 m, cresce para o fundo, alinhado ao fundo das vizinhas chiques) trazem `modulos_extras` e `modulos_removidos` em relação ao nível anterior. As imagens saem de `node rascunho-jogo/montar-cena.mjs --nivel=n2|n3 --saida=<png>` (`--comodo` põe o cômodo no lugar da tampa, `--sem=<prefixos>` esconde peças, `--azimute=<graus>` olha de outro lado). O n3 exige câmera mais afastada: distância 54 contra 40 do jogo (alvo em x -0,5, z -3,5); o n2 cabe com 46.
- Árvore: o pedido pôs a árvore em (8,3; 5,5), mas esse ponto cai dentro da entrada reta de carro (x 6 a 9). O tronco ficou em (3,85; 5,5), à esquerda da entrada, a 0,55 m dela com a árvore do n2 (a maior que aparece) e a 1 m da cerca da frente. Se a posição original era mesmo a pretendida, a entrada ou a árvore precisa mudar.
- Níveis das peças por terreno (não estava no pedido): n2 usa `garagem-n1` e `arvore-n1`; n3 usa `garagem-n2`, `arvore-n2` e `horta-n1`. `garagem-n3`, `arvore-n3`, `horta-n2` e `horta-n3` existem e são conferidos, mas nenhuma cena os usa. A cobertura em pilares (garagem-n1) esconde o carro visto de cima.
- Orçamento: as garagens ficaram em 76, 100 e 188 triângulos (teto de 900 e 35 KB, bem acima do que as formas simples pedem); hortas 144, 516 e 564; árvores 72, 348 e 628; cômodo 168; todos abaixo do teto de módulo exceto árvore-n3 e hortas n2 e n3, a aprovar. Para encorpar as garagens basta subir detalhe (telhas, portinhola, calhas) sem mexer na pegada.
- Casa: a parede de trás ganhou um vão previsto de 1 m por 2,2 m (x local -0,8, junto à âncora `ancora-expansao`, rotY 0) aberto em `fundo`, na base bege e no rodapé; a casa continua fechada na cena pela peça `jogo-casa-jogador-tampa` (bloco creme com base e rodapé), posta pela âncora. Casa passou de 566 para 746 triângulos (29,3 KB), longe do teto de 4000. Quando o cômodo entra, a tampa sai e o `jogo-comodo-expansao` assenta pela âncora `ancora-casa`, que cai em cima da `ancora-expansao`; a porta é só o vão com batente de madeira, sem folha. Sobre a janela 1: ela fica em x -4,6 a -3,0 e o vão em x -5,8 a -4,8, mas o cômodo vai de x -7,05 a -3,55 e a encosta por fora, então a janela 1 passa a dar para dentro dele (a casa fica com a janela como luz do cômodo); o fogão sob ela continua do lado da casa.
- Telhado do cômodo: o beiral da casa fica em 2,70 m na parede de trás, então o cômodo não pode subir acima disso. O telhado do cômodo é de uma água que cai para os fundos, de 2,68 m na casa a 2,45 m atrás; o pé-direito vai de 2,56 m na porta a 2,33 m no fundo, abaixo dos 2,6 m do pedido. Para manter 2,6 m inteiros seria preciso levantar o telhado da casa ou aceitar cumeeira em duas águas com calha.
- Conferência (`gerar-cena.mjs`): vale para os três níveis; novas checagens: nada do lote do jogador entra nos lotes das vizinhas, carro dentro da garagem, entrada reta do fim da garagem ao portão, árvore a 0,5 m da entrada, da garagem e da cerca, árvore na tela, e o espaço do cômodo livre no n3. O ensaio de controle com a árvore em (8,3; 5,5) é pego.
