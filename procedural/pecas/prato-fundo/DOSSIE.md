# Dossiê: prato-fundo

Gerado por `npm run dossie -- prato-fundo` do que já está gravado; não edite fora dos marcadores `a-mao`, porque `npm run dossie -- prato-fundo --check` recusa o arquivo diferente do gerado. A seção entre os marcadores é escrita à mão e o gerador a preserva.

## Aceite da pessoa ao alinhamento

Sem `ALINHAMENTO.md` na pasta: o aceite da pessoa ao alinhamento não está gravado.

## Planos que cobrem a pasta

Nenhum plano na árvore cobre a pasta deste objeto.

## O alvo

- Objeto: prato fundo de cerâmica branca de 230 mm de diâmetro e 45 mm de altura, aba de 35 mm, poço de 155 mm e anel de apoio de 95 mm
- Escala: diâmetro total da peça, 230 mm
- Referências: `referencias/alvo.md`
- Partes do plano:
  - `prato`: casca de 5 mm de revolução: aba de 35 mm inclinada para cima com borda de fora redonda, poço de 155 mm e 35 mm de fundo, fundo plano, transição em curva, anel de apoio de 95 mm e 5 mm de altura por baixo. Técnica declarada: lathe de perfil fechado (lista [raio, altura] em derivar, arcos concêntricos para a espessura) com liso
- Critérios de reprovação:
  - prato maciço, sem a cavidade do poço entre as faces de dentro e de baixo
  - aba plana, sem inclinação ou sem borda de fora arredondada
  - sem anel de apoio por baixo
  - transição aba-poço em degrau

### Operações

Passos da receita: 4. Operações por parte, lidas do grafo dos passos (uma operação que serve a mais de uma parte aparece em todas):

| Parte | Operações (nome ×vezes) |
| --- | --- |
| `prato` | lathe ×1, parte ×1, material ×1, liso ×1 |

### Rodadas

Nenhuma rodada registrada.

### Escolhas de técnica, à mão

<!-- dossie:a-mao:peca:inicio -->
_Escolhas de técnica e o porquê. Um item por escolha, no modelo `escolha: porquê (a rodada, o plano ou a medida que a mostrou)`. Sem rodada nem medida que a sustente, a frase não entra._

- casca por perfil fechado, com os arcos da face de baixo concêntricos aos de dentro: mantém os 5 mm de espessura (cabeçalho da receita)
- faces para fora: o perfil do `lathe` era escrito da face de dentro para a de baixo, que é o sentido contrário ao que a operação pede, e a peça inteira saía com as faces para dentro; o conserto de 2026-12-22 inverte a lista no fim de `derivar`, com a mesma superfície, só o sentido das faces trocado (comparação da malha antes e depois e `guarda:acervo`, 2026-12-22)
<!-- dossie:a-mao:peca:fim -->

### Dívida conhecida, à mão

<!-- dossie:a-mao:peca.divida:inicio -->
_Dívida conhecida: o que a peça ainda não cumpre e foi aceito, e por quem. Um item por dívida, no modelo `defeito: por que ficou (a rodada, a decisão da pessoa ou a medida que o mostra)`. Sem dívida, escreva "nenhuma"._

- nenhuma registrada: a pessoa aprovou a peça na bancada (commit `f2e5cbe40`, 2026-11-13), e nenhum arquivo do repositório cita defeito aceito
<!-- dossie:a-mao:peca.divida:fim -->
