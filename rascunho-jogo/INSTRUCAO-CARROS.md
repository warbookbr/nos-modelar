# Instrução dos carros do jogo

## O que queremos

Três carros (n1, n2, n3) que leiam de longe, na câmera alta a 45°, como carros de verdade em miniatura de brinquedo adulto: lataria lisa e contínua, volume sólido, poucos detalhes bem definidos, no acabamento do carrinho (`procedural/pecas/jogo-carrinho-referencia`). Nada de cunha esportiva, nada de vidro como mancha.

- Silhueta lateral de verdade: soleira, para-lamas com arco, linha de cintura reta, vidros acima da cintura recuados para dentro (a estufa é mais estreita que a carroceria, o que de cima mostra o ombro), teto opaco na cor da carroceria.
- Vidros: áreas escuras (carvao ou azul-escuro) bem delimitadas, com colunas na cor da carroceria entre elas. Para-brisa e vidro traseiro inclinados conforme o modelo.
- Rodas grossas e grandes, preto-vivo com cubo cinza-cubo, 580 a 620 mm de diâmetro e 190 a 210 mm de largura, rentes à lateral, dentro do arco.
- Para-choques pretos (carvao) envolventes, faróis e lanternas como placas embutidas nas faces de frente e de trás.
- Os três níveis se distinguem de longe pela silhueta:
  - n1: a perua quadrada do repositório (`procedural/pecas/carro-quadrado`), alta (1,39 m), frente chata, traseira vertical, rack de teto, bege desbotado (bege), um para-lama em azul-escuro, para-choque dianteiro caído de um lado.
  - n2: hatch compacto arrumado, de dois volumes, 1,45 m de altura, capô curto, traseira quase vertical, azul-escuro.
  - n3: hatch moderno, 1,40 m, para-brisa mais deitado, cintura mais alta e vidros mais finos, faróis rasgados, branco-quente com teto em carvao.

## Como fazer (técnica)

1. A lataria é uma superfície só, pela operação `subdivisao` com a gaiola escrita por `gaiolaPorEstacoes`, com `simetria: 'x'`, como ensina `docs/modelar/guias/modelar-carroceria.md` (leia as seções "Gaiola por estações e colunas nomeadas", "Vincos nomeados e raio de borda" e "Ondulação da superfície"). Contrato da operação: `.claude/skills/criar-peca/references/operacoes-procedurais.md`, seção da superfície subdividida.
2. Para o n1, as seções vêm prontas: `procedural/pecas/carro-quadrado/partes/lataria/receita.js`, `TABELA.estacoes` e `TABELA.secoes` (9 estações, cada uma com 7 níveis: soleira, baixo, meio, vinco lateral, cintura, quina do teto, eixo, em mm, [meia largura x, altura y]). Copie essas seções para a receita nova, com as `secoesIntermediarias` que precisar, e use os mesmos vincos (`vincos: { lateral: 1, cintura: 0.28, quina: 0.14 }`). Não copie o resto (vãos, capô, rebaixos, retrovisores): é low poly.
3. Para n2 e n3, escreva a mesma tabela de seções com as medidas de cada modelo, mudando altura do teto, posição das colunas e inclinação da frente e da traseira. Mesmos 7 níveis, de 7 a 9 estações.
4. Subdivisão de nível 1, sem espessura (casca fechada pela simetria e pela borda de baixo fechada com uma tampa plana na soleira, ou `espessura` pequena se for mais simples fechar). Faces marcadas `liso`, vincos vivos onde a chapa dobra.
5. Vidros: pinte as faces da gaiola entre os níveis cintura e quina como vidro (material carvao) por estação e coluna nomeadas, deixando as colunas A, B e C (as faixas entre as janelas) na cor da carroceria. Se a pintura por face ficar em blocos, use placas finas encostadas na pele (`conformarNaChapa` ou caixa fina) sobre a área do vidro.
6. Arcos de roda: `subtrair` da chapa um lathe de perfil fechado (não `cilindro`, que não fecha as tampas), com raio 40 mm maior que o pneu. As rodas são lathe de perfil de pneu arredondado com cubo.
7. Materiais aplicados depois do `subtrair`. Nome do material = nome da cor da paleta.

## A forma vem da prancha

A lataria sai de `rascunho-jogo/lataria-pela-prancha.mjs` (`gerarLataria`), não de seções escritas à mão: as pranchas lateral, superior e frontal e o orçamento de triângulos dão as estações. O arco de roda é o recorte da lataria pelo contorno `arco*` da prancha lateral, com o forro escuro por dentro e sem anel por fora. O vidro é feito das faces da própria lataria, pintadas por região: o gerador põe estações em z exatamente nas colunas e arestas dos vidros e níveis na base do vidro (a cintura), no limite de cima do vidro em cada estação (a aresta inclinada da coluna A e da traseira cai na reta da prancha) e logo abaixo da quina do teto; o para-brisa e o vidro traseiro têm uma coluna própria na pele do teto, na meia-largura do vidro. Nenhuma placa conformada nem lente, que deixam furo na pele curva. A peça só volta para revisão com `node rascunho-jogo/conferir-lateral.mjs <receita> <prancha>` passando (silhueta até 25 mm, arcos até 15 mm, vidros até 25 mm). A receita declara só o que a prancha não diz (cores, para-choque caído, pintura do para-lama, luzes, rack); o n1 é o exemplo.

## Como conferir antes de entregar

- Faça o n1 primeiro e só passe para n2 e n3 depois de olhar o n1.
- Gere com `rascunho-jogo/prancha.mjs` o close (modo prancha) e as vistas lateral e frontal ortográficas, e compare a lateral do n1 com `procedural/pecas/carro-quadrado/referencias/lateral.prancha.svg` (converta para png se precisar). A silhueta lateral tem de bater.
- Gere a câmera do jogo (modo cena, distância 40, fov 30, 1280x720) com os três lado a lado e confirme que se distinguem.
- Teto por carro: 4.500 triângulos e 110 KB. Pegada comum: 1,67 × 4,05 m (n2 e n3 podem ser mais curtos; a pegada declarada é a maior).
- Exporte com `--sem-normais=quebras`, `--frente=+z`, `--origem=chao` e a paleta v2.
