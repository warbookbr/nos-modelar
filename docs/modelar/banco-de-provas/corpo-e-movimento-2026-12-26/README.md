# Corpo com ossos e movimento

Estudo de 2026-12-26 que sustenta o plano de corpo com ossos e movimento. Nada aqui foi rodado dentro da Unity. Os relatórios separam o que foi verificado do que é opinião, e parte das fontes foi lida só pelo resumo.

- [Inventário](1-inventario.md): o que o repositório tem e o que falta.
- [Corpo e pele](2-corpo-e-pele.md): geração do corpo, pesos e níveis de detalhe.
- [Movimento e física](3-movimento-e-fisica.md): como criar o movimento e o que fica no jogo.
- [Auditoria e agentes](4-auditoria-e-agentes.md): medidas, crítico e página de revisão.
- [Revisão adversária](5-revisao.md): o que mudou na primeira proposta.

Os scripts dos ensaios estão em `ensaios/`.

## Decisões

O movimento é descrito por contatos e poses-chave, e os ângulos são calculados para cada corpo. A saída é glTF com pele, com mistura linear de ossos. A primeira prova de movimento é em palitos, antes do corpo, porque a qualidade do movimento é o maior risco.
