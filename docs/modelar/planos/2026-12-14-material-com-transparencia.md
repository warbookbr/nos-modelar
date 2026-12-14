# Material com transparência

**Estado:** rascunho

**Núcleo:** não

**Território:** a declarar ao ativar. Previsto: `modulos/exportador-gltf/`, `modulos/textura/` se precisar, as paletas em `tools/fixtures/` e `docs/modelar/banco-de-provas/material-transparencia-2026-12-14/`.

**Responsável:** a definir

**Repositório e base:** este repositório, a partir do ramo `rascunho/jogo` (`tela-sombreamento`, `plastico-estufa` e `parede-translucida`). Conversa com o rascunho [Ferramenta de material](2026-11-08-ferramenta-de-material.md), que não trata de transparência.

## Problema observado

O projeto só admite material novo com plano, e transparência não tinha plano. No jogo, três materiais entraram como exceção aprovada pela pessoa: a tela da horta (alfa 0,55), o plástico da estufa (0,6) e as divisórias do banheiro (0,3), todos com alphaMode BLEND e face dupla. O exportador já aceitava `mistura: 'transparente'` com `opacidade`, mas a paleta não carrega o campo, o renderizador de revisão ignorava o alfa até ser corrigido, e não há regra de quando a transparência é permitida.

## Resultado

Uma receita declara um material transparente pela paleta, o exportador o grava de forma conferida, a revisão o mostra como o destino vai ver, e a regra diz quando ele é permitido.

## Filtro Agent-First

- Campo de opacidade na paleta: REFATORAR, para a paleta carregar o que hoje vem da receita.
- Gravação no GLB: USAR DIRETO o que o exportador já faz, com teste de alphaMode, alfa e face dupla.
- Renderização de revisão: USAR DIRETO a correção feita no renderizador de pranchas (opacidade mantida, sem escrita de profundidade, sem sombra).
- Regra de uso: ENVOLVER como critério declarado (o que fica atrás precisa ser visto, e há um teto de peças transparentes sobrepostas na mesma vista).

## Incluído

- O campo de opacidade e a mistura na paleta, com validação de faixa.
- O teste do exportador para os três materiais do jogo.
- A regra de uso e a sua conferência, ao lado da exceção registrada nos guias.
- A migração das três exceções do jogo para o formato oficial.

## Excluído

- PBR completo, transmissão, refração e vidro físico.
- A ferramenta de material por parâmetros, que tem rascunho próprio.

## Gate de saída

1. `npm run gates` verde, com os testes de paleta e exportador.
2. As três peças do jogo exportadas pelo formato oficial, iguais às atuais.
3. A prancha de revisão com os três materiais, aprovada pela pessoa.

## Fatias

1. Paleta e exportador.
2. Revisão e regra de uso.
3. Migração do jogo e fechamento.

## Riscos e parada

Parar se a transparência exigir ordenação de desenho que dependa do destino, porque isso é do motor, não da peça.

## Fechamento

A preencher.
