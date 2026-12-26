# Tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| ampliar `movel-de-caixa` atende os armários do jogo | contar os triângulos dos 9 perfis dele, por parte | o gaveteiro de 5 gavetas tem 984, uns 170 por gaveta; o `jp-gaveteiro-parafusos` tem 42 gavetas em 1.044 | descartada: a `armario` é família nova, só com a frente desenhada |
| as 38 peças separadas pela imagem e pelos nomes das partes cabem nas quatro famílias | medir e desenhar cada uma sem os objetos | as 38 têm a construção prevista | ficou |
| a parte `pe` do `jp-rack-moderno` é o pé da televisão | refazer a peça e ler a receita do jogo | é a base do rack, de 140 mm; sem ela a altura saía 305 em vez de 445 mm | corrigido em `medir.mjs` |
| a frente do armário tem uma composição por conjunto de partes, como no `balcao` | contar as combinações de três faixas com colunas e linhas | combinações demais; uma por quantidade de partes, até 240, dá 10,2 MB no registro | ficou uma por quantidade, com teto de 136 e 24 frentes quando a porta tem frestas ou corre: 3,4 MB |
| a `cadeira` com almofada e com zero ripas dobra as composições | medir o registro | 24,5 MB; as combinações de assento de tábuas sem saia nos lados são recusadas por restrição e eram montadas à toa | sem elas, 11,3 MB |
| o gomo do `estofado` serve aos assentos giratórios | comparar com os quatro | chega ao da `jp-cadeira-escritorio`; não faz o assento cavado de dois tons nem o encosto de moldura e tela | ficou no primeiro; os outros têm corpo de anéis próprio em `formas.js` |
| cinco armários do jogo que faltam cabem nos 25 parâmetros | listar o que cada receita pede | `jp-tv-rack` e `jp-armario-fraldas` têm divisões diferentes lado a lado; `jp-armario-cozinha` e `jp-aparador-cafe`, bancada no meio e alto mais raso; `jp-armario-correr`, moldura e folhas de papel | ficaram de fora |
