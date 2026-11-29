# Mesma malha em qualquer motor: medir se a malha do acervo sai igual em outro motor de JavaScript e com outra versão da Manifold

**Estado:** ativo

**Núcleo:** não

**Território:** `tools/modelar/malha-entre-motores.mjs`, `tools/modelar/malha-entre-motores.test.mjs`, `docs/modelar/banco-de-provas/malha-entre-motores-2026-11-29/`.

Ativado pela pessoa em 2026-11-29 ("pode escrever e ativar"), sobre a recomendação de uma análise independente do núcleo de ensaiar a reprodução da malha antes de qualquer mudança.

**Responsável:** a IA da sessão mede; a pessoa decide, pela medida, se abre plano de correção.

**Repositório e base:** `warbookbr/nos-modelar`, main de 2026-11-29 (463a97f).

## Problema observado

O núcleo promete a mesma malha bit a bit para a mesma receita, e a impressão digital da malha sustenta aprovações, cache e retratos do acervo. Duas coisas podem quebrar essa promessa sem que a receita mude. O núcleo usa `Math.sin`, `Math.cos` e outras funções cujo último dígito a especificação do JavaScript não fixa, e a malha roda no Node (gates, ferramentas) e no navegador (bancada). E a identidade dos pedaços novos de uma booleana segue a ordem em que a Manifold devolve os triângulos (comentário de `procedural/nucleo/operacoes/booleanas.js`, perto da linha 47), de modo que uma versão nova dela pode renumerar pedaços. Ninguém mediu se alguma das duas acontece hoje.

## Resultado

Uma tabela no banco de provas dizendo, peça por peça do acervo, se a impressão da malha bate entre o Node atual, outra versão do Node, o navegador da bancada e a versão seguinte da Manifold, com o comando que a reproduz, para a pessoa decidir se a correção vale um plano.

## Filtro Agent-First

ADIAR: nada muda no núcleo neste plano; a medida decide se a correção vale o custo.

## Incluído

- a ferramenta que gera as impressões das malhas do acervo num motor e compara dois conjuntos de impressões, dizendo a peça e a parte que divergem e o maior desvio de posição;
- o ensaio no Node atual, numa outra versão do Node e no Chromium da bancada, e o ensaio com a versão seguinte da Manifold instalada numa pasta temporária, sem mudar o `package.json`;
- a tabela e a recomendação no banco de provas.

## Excluído

- trocar as funções matemáticas, atualizar a Manifold ou mudar a numeração dos pedaços: qualquer correção é plano próprio, aberto pela pessoa;
- Firefox e Safari, que não estão instalados no ambiente; entram se a pessoa quiser e houver onde rodar.

## Invariantes

Nenhum arquivo do núcleo, das receitas ou das dependências muda.

## Gate de saída

1. A ferramenta com teste de defeito plantado (uma malha com um vértice deslocado em um bit é acusada) e a mesma saída em duas execuções.
2. A tabela dos ensaios no banco de provas, com o comando de cada um.
3. A recomendação levada à pessoa, com a decisão dela registrada.
4. `npm run gates` verde e o CI verde.

## Fatias

1. A ferramenta e os ensaios, com a tabela.
2. A decisão da pessoa e o fechamento.

## Riscos e parada

Se a outra versão do Node não puder ser instalada no ambiente, o ensaio fica com o Node atual, o navegador e a Manifold, e o plano diz o que faltou.

## Decisão da pessoa

## Andamento

## Fechamento
