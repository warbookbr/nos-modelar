# Tentativas das peças do jogo

Peças low poly de paleta fixa do plano [peças do jogo](../../../planos/2026-12-10-pecas-do-jogo.md), julgadas pelo crítico e aprovadas por imagem pela sessão do jogo. As vistas de cada fatia ficam nas pastas irmãs.

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| peças vizinhas com `chamferBox` encostadas leem como uma junta só | gôndola e carrinho em `chamferBox` por parte, `npm run vistas:critica -- jogo-gondola` | o crítico apontou fresta de 8 a 20 mm nas juntas laterais com base e topo (rodada 1 e 2, nota 8 e 7); a medição dava as faces encostadas | descartada: o chanfro das duas peças forma um V |
| sem chanfro nas faces que encostam, a junta some | base e topo em extrusão de planta chanfrada só nos cantos verticais, laterais em cubo | gôndola na rodada 3 sem defeito, nota 8, 468 triângulos | ficou |
| painéis do cesto em extrusão de planta chanfrada fecham os cantos | carrinho com cinco painéis separados | entalhe em V nos quatro cantos do cesto, nota 6 na rodada 2 | descartada |
| o cesto como casca contínua não tem canto entre painéis | loft de planta arredondada com polos além das faces e lajes tiradas | sem entalhe, nota 8 na rodada 3, 1.912 triângulos | ficou |
| as normais por vértice são a maior parte do arquivo | `exportar:gltf --sem-normais`, cantos de mesma posição juntos e índice de 16 bits | o lote caiu de 311 KB para 104 KB com a mesma malha | ficou |
| uma janela grande por lateral sugere a grade do carrinho | carrinho com uma janela de 560 por 260 mm por lateral | a sessão do jogo pediu 3 janelas menores por lateral e 2 na frente | descartada pela forma pedida |

Lição: em peça low poly de partes encostadas, o chanfro só vai nas arestas que ficam à vista, e a peça de canto contínuo sai de uma casca só; a lição está no [guia das peças low poly](../../../guias/modelar-pecas-low-poly.md).
