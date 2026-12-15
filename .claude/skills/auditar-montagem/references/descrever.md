# Descrever e olhar a montagem

Apoio da skill `auditar-montagem`. Abra ao rodar `descrever:montagem:persistida` ou `olhar:montagem`.

## O que a skill cobre

Use esta skill quando o alvo for uma árvore de composição pronta: no fim da construção, ou numa montagem que já existe. A unidade geométrica editável continua sendo a peça; a montagem organiza peças e relações. O laço de modelagem usa as mesmas medidas de relação, interseção e impacto em cada junta. O contrato que ela aplica é [`MONTAGENS-SEMANTICAS.md`](../../../../docs/modelar/usar/MONTAGENS-SEMANTICAS.md): distinção entre peça e montagem, composição recursiva, relações, propagação de alteração, invariantes e níveis de maturidade. O que conta como erro está definido lá, não na skill.

## A descrição

Exemplo com raízes explícitas:

```bash
npm run descrever:montagem:persistida -- \
  --arquivo=montagens/conjunto.json \
  --raiz-montagens=montagens \
  --raiz-pecas=pecas-resolvidas
```

Use `--caminho=freio/disco`, `--profundidade=N` e `--incluir-relacionados` para reduzir o contexto semântico. O arquivo raiz deve estar dentro de `--raiz-montagens` e as peças dentro de `--raiz-pecas`. Traversal, symlink, JSON inválido e referência ausente devem falhar sem saída parcial. O JSON descreve dados persistidos; não executa shell, receitas, renderizador ou escrita.

## As vistas

Exemplo da captura:

```bash
npm run olhar:montagem -- \
  --arquivo=montagens/conjunto.json \
  --raiz-montagens=montagens \
  --raiz-pecas=pecas-resolvidas \
  --saida=tools/bancadas/out/revisao-conjunto \
  --vistas=isometrica,direita
```

Imagem é evidência visual, não substitui relação mensurável nem prova global. Além das vistas iniciais, a captura de montagem aceita `frontal`, `traseira`, `esquerda`, `superior` e `inferior`. Escolha até quatro por chamada conforme o defeito investigado; não use a frontal como substituta silenciosa do verso.
