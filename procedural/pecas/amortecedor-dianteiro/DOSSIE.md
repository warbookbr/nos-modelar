# Dossiê: amortecedor-dianteiro

Gerado por `npm run dossie -- amortecedor-dianteiro` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- amortecedor-dianteiro --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

Sem `ALINHAMENTO.md` na pasta: o aceite da pessoa ao alinhamento não está gravado.

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.

## O alvo

- Objeto: conjunto de amortecedor dianteiro McPherson com mola, peça inteira de 560 mm, em pé: eixo em y, garra de chapa em U embaixo aberta para +x, mola helicoidal entre os pratos e coxim com pino no topo
- Escala: comprimento total, da ponta de baixo da garra ao topo do pino do coxim, 560 mm
- Referências: `referencias/alvo.md`
- Partes do plano:
  - `corpo`: tubo de 50 mm de diâmetro e 330 mm (y 30 a 360), tampado, com a manga de 65 mm e 60 mm de comprimento no meio, chanfrada. Técnica declarada: lathe de perfil fechado no eixo, com o chanfro da manga no perfil e sombreamento liso
  - `suporteInferior`: garra de chapa de 3 mm em U, 120 mm de altura, aberta para +x, com dois furos de parafuso passantes pelos braços e a orelha lateral do cabo de freio, furada. Técnica declarada: extrusao do perfil em U e da orelha, unir, e furoPassante em z para os dois furos dos braços
  - `pratoInferior`: prato de mola estampado, de chapa de 3 mm: cubo na manga, rampa, assento plano e aba de 10 mm, com furo central do diâmetro do tubo. Técnica declarada: lathe de perfil fechado que não toca o eixo, com o cubo assentado no topo da manga
  - `haste`: haste cromada de 22 mm de diâmetro, de y 360 a 500, no eixo do corpo. Técnica declarada: lathe de perfil fechado, mesmo número de lados do corpo
  - `coifa`: sanfona de borracha preta de 10 dobras em volta da haste, do topo do corpo ao prato superior, bem dentro da mola. Técnica declarada: lathe de perfil em zigue-zague que acompanha a haste por dentro
  - `mola`: mola helicoidal de aço, fio de 12 mm, 140 mm de diâmetro médio, 6 espiras de uma hélice contínua e destra, de um prato ao outro. Técnica declarada: loft de seções circulares amostradas ao longo da hélice, com um polo em cada ponta; o passo vem da altura entre os assentos
  - `pratoSuperior`: prato de cima estampado, espelho do inferior: cubo sob a base do coxim com furo da haste, assento plano para a mola e aba voltada para baixo. Técnica declarada: lathe de perfil fechado, o mesmo perfil do prato inferior espelhado em y
  - `coxim`: base triangular de cantos redondos com um prisioneiro em cada vértice e o pino central que fecha os 560 mm. Técnica declarada: extrusao do triângulo com deslocar redondo, três lathe de prisioneiro e um de pino, unidos por unir
- Critérios de reprovação:
  - a mola não é uma hélice contínua de 6 espiras, ou atravessa a coifa ou os pratos
  - a haste sai do eixo do corpo
  - a garra inferior não tem os dois furos de parafuso
  - duas partes se interpenetram fora dos encaixes

### Operações

Passos da receita: 38. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `corpo` | lathe ×1, liso ×1, parte ×1, material ×1 |
| `suporteInferior` | extrusao ×2, unir ×1, subtrair ×2, limparLascas ×2, parte ×1, material ×1 |
| `pratoInferior` | lathe ×1, parte ×1, material ×1 |
| `haste` | lathe ×1, parte ×1, material ×1 |
| `coifa` | lathe ×1, parte ×1, material ×1 |
| `mola` | loft ×1, parte ×1, material ×1 |
| `pratoSuperior` | lathe ×1, parte ×1, material ×1 |
| `coxim` | extrusao ×1, lathe ×4, unir ×1, parte ×1, material ×1 |

### Rodadas

Nenhuma rodada registrada.

### Escolhas de técnica, à mão

<!-- dossie:a-mao:peca:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- mola por `loft` de seções circulares numa hélice amostrada: o motor não tinha operação de hélice (cabeçalho da receita)
- corpo, haste, coifa e furos dos pratos com o mesmo número de lados: as faces encostadas coincidem em vez de se cruzarem (cabeçalho da receita)
- faces para fora: o perfil do `pratoSuperior` era o do inferior espelhado em y sem inverter a ordem dos pontos, e o corpo saía com as faces para dentro; o conserto de 2026-12-22 inverte a ordem junto com o espelho, com a mesma superfície, só o sentido das faces trocado (comparação da malha antes e depois e `guarda:acervo`, 2026-12-22)
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- facetado de acabamento apontado pelo crítico cego: ficou em aberto quando a pessoa aprovou a peça por imagem em 2026-11-26 (`referencias/alvo.md`)
- mola feita à mão, sem a família `mola`: a troca muda forma aprovada e está no BACKLOG (resgate dos ramos, 2026-11-26)
<!-- dossie:a-mao:peca.divida:fim -->
