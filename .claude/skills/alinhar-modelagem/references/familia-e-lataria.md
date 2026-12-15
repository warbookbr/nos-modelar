# Regras da família e lataria

Apoio da skill [`alinhar-modelagem`](../SKILL.md). Abra-o ao rodar `node tools/modelar/perguntas-do-alinhamento.mjs`.

O comando lê as regras de desenho da família declarada e imprime a pergunta de cada uma, já filtrada pelas partes. Antes de a receita existir, passe `--familia` (e `--partes` quando as partes já estiverem decididas). A regra literal vem impressa junto, com a conferência que a mede quando houver, e a resposta vai para o `PLANO` ou para os `criteriosDeReprovacao`.

Objeto sem família recebe o conjunto geral curto do mesmo comando. As regras moram em `procedural/criterios/<família>.json`: uma regra nova que a pessoa pedir depois de ver as imagens entra lá, e o pedido é registrado com `node tools/modelar/rodada-de-modelagem.mjs <peça> --pedidos <arquivo.json>`.

Quando o objeto é de uma família com critérios (`assento`, `veiculo`, `movel-de-caixa`, em `procedural/criterios/`), declare `familia` no `PLANO`, e `familiaProcedural` quando ele nasce de uma família de `procedural/familias/`: o brief do crítico passa a trazer as perguntas de forma delas.

A peça de chapa de superfície livre feita por outra técnica que a subdivisão (uma carroceria por loft, por exemplo) declara `lataria: { partes: [...] }` no `PLANO`, com as partes que são a chapa, e a peça de subdivisão que não é chapa declara `lataria: { dispensa: '<motivo>' }`, com o sim da pessoa: a peça de lataria leva a luz rasante e a curvatura da lataria ao crítico.
