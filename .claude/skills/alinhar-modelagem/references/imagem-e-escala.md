# A imagem de referência e a escala

Apoio da skill [`alinhar-modelagem`](../SKILL.md). Abra-o ao abrir a primeira imagem de referência do objeto.

Quando houver imagem, abra com `Read` e diga em voz alta o que vê, corpo por corpo, e peça à pessoa que corrija e complete. Todo corpo que se distingue na referência vira parte declarada, inclusive o que não é estrutura (cabo, tampa, caixa colada). Confira a orientação de cada extremidade contra a imagem, e não contra o que parece natural.

Antes de modelar cada parte, confira a referência dela por medida (pixels da parte, descrição escrita confirmada pela pessoa, vistas que faltam, mesma peça), como diz [`referencia-e-rodadas.md`](../../criar-peca/references/referencia-e-rodadas.md).

As imagens viram `referencias`, com a vista de cada uma. Sem imagem, o alvo é a descrição funcional do passo 2, e isso fica escrito.

A medida que dá a escala é uma medida real em milímetros que todo o resto herda. Com mais de uma vista, meça em cada uma a razão entre as medidas da tabela que ela mostra (largura sobre comprimento, altura sobre largura) antes de modelar: imagem gerada por IA erra a proporção entre vistas, e a da empilhadeira dava a carcaça uns 25% mais larga que a ficha. Divergência acima de 5% vai à pessoa, com a medida da tabela como recomendação.

Para mecanismo, pergunte também o curso de cada movimento e o que não pode se tocar em nenhuma posição, e o eixo de cada junta dito em relação ao da junta anterior, paralelo ou perpendicular, conferido contra o movimento que ela deve fazer e não contra a direção que a imagem sugere: no braço robótico, a saída do cotovelo tirada da prancha girava o antebraço em torno dele mesmo, e o braço não dobrava.

O grau de realismo se oferece em duas opções concretas: silhueta com volumes simples, ou todos os corpos com aresta trabalhada. A técnica de cada parte tem de corresponder à escolha, dizendo se é revolução ou perfil varrido, onde a seção varia e onde a aresta é quebrada. Corpo que se repete é família, dita uma vez com o número de instâncias.

Os pares que se tocam viram `contatos`, cobrados por medida. O que NÃO pode se tocar (a roda e o garfo, a porta e o batente que ela precisa varrer) vira um item de `separados`, com `folgaMinima` em metros e o motivo, e o `descrever` reprova abaixo da folga.
