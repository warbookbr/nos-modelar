# Seleção, orientação e armadilhas da receita

Apoio da skill `criar-peca`. Abra antes da primeira seleção por `sel`, da primeira rotação, do primeiro `loft` ou antes de copiar a receita para testar outro valor de `PARAMS`. A regra fica no corpo da skill; aqui estão a cardinalidade de cada operação, a tabela do sentido da rotação e as armadilhas de código. O teste `tools/bancadas/skill-criar-peca.test.ts` mede o parágrafo da cardinalidade e a tabela contra o núcleo.

## Seleção no lugar do id

ID LITERAL: nenhuma operação de edição exige id numérico, e `sel` ocupa o
lugar dele em cada uma, com a cardinalidade da forma por id: `moveV` pede
exatamente um vértice (uma `regiao` em volta do canto), `moveF`, `extruda` e
`apagaFace` pedem exatamente uma face, `moveA`, `filete` e `arredondarAresta`
pedem exatamente uma aresta (só `sel: {onde: {alvo: 'aresta', ...}}` produz
aresta), `vira` e `pesar` aceitam uma ou mais faces ou vértices, e `mescla`
usa `sel` para os vértices que somem (um ou mais) e `selPara` para o que fica
(exatamente um). A seleção de tamanho errado falha com `sel` e a contagem que
resolveu, id junto com `sel` na mesma operação também falha, e `sel: {onde:
...}` escolhe por propriedade (normal, posição extrema, tipo) sem citar id. O
id literal continua aceito, mas é dívida posicional e é relatada. `apagaFace`
é a forma semântica de abrir um vão.

## Orientação

Rotação usa a regra destrógira medida pelo núcleo. Com pivô em `[0,0,0]`:

| eixo | `graus` | leva | para |
|---|---:|---|---|
| `x` | `+90` | `+Y` | `+Z` |
| `x` | `-90` | `+Y` | `-Z` |
| `y` | `+90` | `+X` | `-Z` |
| `y` | `-90` | `+X` | `+Z` |
| `z` | `+90` | `+Y` | `-X` |
| `z` | `-90` | `+Y` | `+X` |

`cilindro`, `cone` e `lathe` nascem em torno de Y; para o eixo X, prefira `eixo:'x'` no gerador.

O pivô padrão é o centroide da seleção. No `loft`, `orientacao` diz para onde aponta o `+u` de cada seção, e não o eixo do caminho: confira frente, lateral e superior, porque trocar `u` e `w` preserva uma vista e estraga as outras.

## Duas armadilhas de código

`PASSOS` é getter. Para testar outro valor, copie a receita por descritores (`Object.defineProperties({}, Object.getOwnPropertyDescriptors(receita))`) e só então troque `PARAMS`; `{...receita}` avalia o getter com a tabela velha e o número novo não tem efeito.

Quando a peça exporta `ALIASES`, eles vão para `colisaoDe` e para `executar`.

Para curva bilateral contínua, `criarCaminhoSimetrico()` em `src/autoria/caminho-simetrico.js` garante a simetria sem fresta nas pontas.
