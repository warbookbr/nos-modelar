# Conferências de montagem vindas da cena do jogo

**Estado:** rascunho

**Núcleo:** não

**Território:** a declarar ao ativar. Previsto: as conferências da auditoria de montagem em `tools/modelar/` (ao lado de `auditar-intersecoes-montagem`), os testes delas e `docs/modelar/banco-de-provas/conferencias-de-montagem-2026-12-14/`.

**Responsável:** a definir

**Repositório e base:** este repositório, a partir do ramo `rascunho/jogo` (`rascunho-jogo/gerar-cena.mjs`, commit 63bcb6e4e e seguintes).

## Problema observado

Na cena do jogo, cada defeito que a pessoa viu na imagem virou uma conferência no `gerar-cena.mjs`, com um caso proposital que a reprova. São elas: árvore que parece atravessar o carro só na projeção da câmera; pisos no mesmo plano, que cintilam; móvel na faixa de passagem de uma porta ou vão; peça apoiada sobre outra, com o contato esperado declarado; e peça pequena que aparece dentro de uma construção. Elas moram num script do jogo, com nomes de casa, e a auditoria de montagem do projeto não as tem. Outro conjunto de peças cometeria os mesmos erros sem ninguém acusar.

## Resultado

A auditoria de montagem acusa, para qualquer conjunto de peças, os cinco tipos de defeito acima, cada um com a regra declarada na montagem e um caso de teste que reprova.

## Filtro Agent-First

- Sobreposição na projeção de uma câmera declarada: REFATORAR do `gerar-cena.mjs` para a auditoria, com a câmera como dado.
- Pisos coplanares: REFATORAR, com a tolerância como parâmetro.
- Faixa livre diante de um vão: ENVOLVER como declaração na montagem (vão, profundidade e o que não pode entrar).
- Apoio esperado: ENVOLVER como relação declarada entre duas peças, que dispensa a interseção só para o par e confere que a base está na superfície.
- Peça dentro de outra: REFATORAR com as pegadas, sem conhecer grama nem casa.

## Incluído

- As cinco conferências, com mensagem que diz a peça, a regra e a medida.
- O formato da declaração na montagem para faixa livre e apoio esperado.
- Um caso proposital por conferência, rodando nos testes.
- A cena do jogo reproduzida como prova, com as mesmas reprovações e a mesma aprovação.

## Excluído

- Regras do jogo, como orçamento e níveis, que vão para o plano de entrega.
- Física, colisão dinâmica e articulação.

## Gate de saída

1. `npm run gates` verde, com os cinco casos propositais reprovando.
2. A cena do jogo passando pela auditoria do projeto com o mesmo resultado do `gerar-cena.mjs`.
3. O registro de como declarar faixa e apoio, para outra IA.

## Fatias

1. Projeção na câmera e pisos coplanares.
2. Faixa livre e apoio esperado, com o formato da declaração.
3. Peça dentro de peça e a prova com a cena do jogo.
4. Fechamento.

## Riscos e parada

Parar se alguma conferência precisar saber o que é casa, móvel ou grama para funcionar.

## Fechamento

A preencher.
