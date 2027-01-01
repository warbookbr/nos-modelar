# Exportador de receita

O módulo classifica cada operação de uma receita executada contra o vocabulário do contrato versão 0 do consumidor, o `nos`, e lista o que a IA precisa reescrever na receita para ela caber. É a fatia 1 do plano [exportar a receita para o nos](../../docs/modelar/planos/rascunhos/2026-12-21-exportar-receita-para-o-nos.md): só lê e classifica, e não grava receita nenhuma.

A porta pública é `src/index.js`. `classificarReceita({ passos, faces, procedencia, categoriaDe, tecnicaDaParte })` recebe os passos já expandidos, as faces da malha final, a procedência do núcleo, a categoria de cada operação no registro e a técnica que o `PLANO` declara para cada parte, e devolve, por passo, a classe (`cabe-direto`, `traducao-automatica` ou `pendencia`), a parte e os triângulos que ele gerou, o total por classe e a lista de pendências, cada uma com a operação, a parte, o motivo e a reescrita sugerida. Os triângulos de cada face final contam para o primeiro passo que a criou. A operação que a tabela não conhece grita com `ErroOperacaoDesconhecida`, com o nome e os passos.

A tabela (`src/tabela.js`) é dado declarado e geral, por operação do registro, com uma entrada por categoria para a extensão nativa, que é código do repositório e fica fora do vocabulário. Ela classifica só as operações que a primeira peça medida usa e cresce quando outra peça trouxer operação nova. As sugestões de reescrita pela técnica declarada no `PLANO` são ajuda para a IA; quem decide a reescrita é ela, com rodada e crítico.

A linha de comando é `npm run exportar:receita -- <peça> --leitura` (`tools/modelar/exportar-receita.mjs`), e o teste, `tools/modelar/exportar-receita.test.mjs`, com a fixture `tools/fixtures/exportar-receita/`.
