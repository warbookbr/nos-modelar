# Dossiê: jogo-gondola

Gerado por `npm run dossie -- jogo-gondola` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- jogo-gondola --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

Sem `ALINHAMENTO.md` na pasta: o aceite da pessoa ao alinhamento não está gravado.

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.

## O alvo

- Objeto: gôndola de supermercado de um lado só, de 1200 por 1600 por 500 mm, com três prateleiras de seis posições de produto
- Escala: altura da gôndola, 1600 mm
- Referências: `referencias/alvo.md`
- Partes do plano:
  - `base`: placa de 1200 por 100 por 500 mm com os quatro cantos verticais chanfrados e faces de cima e de baixo planas. Técnica declarada: extrusao
  - `rodape`: faixa de 1120 por 80 por 30 mm sobre a base, recuada 20 mm da frente. Técnica declarada: chamferBox
  - `lateralesq`: painel liso de 40 por 1440 por 500 mm na esquerda, sem chanfro. Técnica declarada: cubo
  - `lateraldir`: painel liso de 40 por 1440 por 500 mm na direita, sem chanfro. Técnica declarada: cubo
  - `painel`: painel de fundo de 1120 por 1440 por 24 mm entre as laterais. Técnica declarada: chamferBox
  - `topo`: tampo de 1200 por 60 por 500 mm com os quatro cantos verticais chanfrados e faces planas. Técnica declarada: extrusao
  - `faixabase`: faixa verde folha de 1168 por 68 por 8 mm colada na frente da base, sobre a face plana da frente da base. Técnica declarada: extrusao
  - `faixalateralesq`: faixa verde folha de 24 por 1424 por 8 mm colada na frente da lateral esquerda. Técnica declarada: extrusao
  - `faixalateraldir`: faixa verde folha de 24 por 1424 por 8 mm colada na frente da lateral direita. Técnica declarada: extrusao
  - `tabuleiro1`: tabuleiro de 1120 por 30 mm com topo em y 400. Técnica declarada: chamferBox
  - `borda1`: borda frontal de 55 mm de altura e 24 mm de espessura, em laranja. Técnica declarada: chamferBox
  - `tabuleiro2`: tabuleiro de 1120 por 30 mm com topo em y 800. Técnica declarada: chamferBox
  - `borda2`: borda frontal de 55 mm de altura e 24 mm de espessura, em laranja. Técnica declarada: chamferBox
  - `tabuleiro3`: tabuleiro de 1120 por 30 mm com topo em y 1200. Técnica declarada: chamferBox
  - `borda3`: borda frontal de 55 mm de altura e 24 mm de espessura, em laranja. Técnica declarada: chamferBox
- Critérios de reprovação:
  - altura, largura ou fundo diferentes de 1600, 1200 e 500 mm
  - vão acima de um tabuleiro menor que 300 mm
  - menos de três prateleiras ou de 18 âncoras
  - uma âncora fora da superfície do tabuleiro
  - mais de quatro cores, ou cor fora da paleta
  - faixa verde folha ausente na base ou nas laterais, ou fora da frente
  - marca, texto ou logotipo

### Operações

Passos da receita: 45. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `base` | extrusao ×1, parte ×1, material ×1 |
| `rodape` | chamferBox ×1, parte ×1, material ×1 |
| `lateralesq` | cubo ×1, parte ×1, material ×1 |
| `lateraldir` | cubo ×1, parte ×1, material ×1 |
| `painel` | chamferBox ×1, parte ×1, material ×1 |
| `topo` | extrusao ×1, parte ×1, material ×1 |
| `faixabase` | extrusao ×1, parte ×1, material ×1 |
| `faixalateralesq` | extrusao ×1, parte ×1, material ×1 |
| `faixalateraldir` | extrusao ×1, parte ×1, material ×1 |
| `tabuleiro1` | chamferBox ×1, parte ×1, material ×1 |
| `borda1` | chamferBox ×1, parte ×1, material ×1 |
| `tabuleiro2` | chamferBox ×1, parte ×1, material ×1 |
| `borda2` | chamferBox ×1, parte ×1, material ×1 |
| `tabuleiro3` | chamferBox ×1, parte ×1, material ×1 |
| `borda3` | chamferBox ×1, parte ×1, material ×1 |

### Rodadas

| Rodada | Registrada | Medidas | Faces | Segundos da guarda | Nota | Defeitos | Decisão da pessoa |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-10 | passou | 312 | 0.05 (cache: recomeçou do passo 0 de 36) | 8 | 2 | sem decisão gravada |
| 2 | 2026-12-10 | passou | 330 | 0.24 (cache: recomeçou do passo 0 de 45) | 7 | 2 | sem decisão gravada |
| 3 | 2026-12-10 | passou | 258 | 0.2 (cache: recomeçou do passo 0 de 45) | 8 | 0 | sem decisão gravada |

Faces é o total de faces da malha. Segundos da guarda é o tempo da guarda do acervo na rodada, a primeira execução da receita na medição, e não o custo da receita: depende do cache por passo, que o registro mostra quando o gravou (recomeçou do passo n de total: com n acima de zero o cache estava quente e o tempo é só dos passos que mudaram; zero, a receita executou inteira); a rodada sem a nota do cache não diz o estado dele, e as rodadas sem o número são anteriores à gravação e não foram reescritas.

Atrito e nota de passagem de cada rodada, condensados (o texto inteiro está na rodada gravada):

- rodada 1: nota: Prateleiras a 400, 800 e 1200 mm de topo, vao de 300 mm para o produto de 250. Tabuleiro e borda separados para a borda ter cor de destaque. Produtos… | atrito: o descrever acusou 8 contatos nao declarados (bordas e rodape com as laterais) que a receita so passou a decl…; o manifesto grava o hash do commit-base e nao o do commit que contem a peca
- rodada 2: nota: Cada faixa verde cobre exatamente a face plana da frente que o chanfro deixa (base 1168 por 68, laterais 24 por 1424), com 8 mm de saliência, para en… | atrito: a extrusão com eixo z inverte o eixo v do perfil para -y, e a ficha da operação não diz
- rodada 3: nota: Base e topo em extrusão de planta chanfrada e laterais em cubo, como o carrinho fez nos montantes, para o V sair das juntas sem mexer nas faixas nem…

Defeitos da rodada 3, a última com veredito:

- nenhum

Observação do crítico: Sem alvo, só vi conformidade com o pedido (proporção, vãos acima de 300 mm, faixas na frente, partes prometidas); as 18 âncoras não aparecem em nenhuma imagem e não dá para confirmar.

A pasta não tem `decisoes-da-pessoa.json`: o julgamento da pessoa sobre as rodadas anteriores não está gravado como decisão.

### Escolhas de técnica, à mão

<!-- dossie:a-mao:peca:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- base e topo em extrusão de planta chanfrada só nos cantos verticais e laterais em cubo: as juntas em `chamferBox` mostravam fresta de 8 a 20 mm (rodadas 1 e 2), e sem o chanfro na face que encosta a fresta sumiu (rodada 3, nota 8)
- tabuleiro e borda como partes separadas: a borda leva a cor de destaque sem textura (rodada 1)
- faixas verdes de 8 mm sobre a face plana da frente: pedidas pela sessão do jogo para a leitura de longe (rodada 2)
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

nenhuma
<!-- dossie:a-mao:peca.divida:fim -->
