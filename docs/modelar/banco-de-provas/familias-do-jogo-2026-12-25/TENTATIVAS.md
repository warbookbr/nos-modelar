# Tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| as 46 peças separadas pelo nome cabem nas cinco famílias | abrir cada `.glb`, listar as partes com `medir.mjs` e desenhar todas, por família | 44 cabem; `jp-mesa-de-aco` e `jp-mesa-vitrine` não têm tampo sobre pés, coluna ou gaveteiro | ficou (parcial): a lista passa a 44 |
| a almofada em pé pode ser posta por medida fixa, como na receita do jogo | pousá-la com `assentar` duas vezes, para trás contra o encosto e para baixo contra o assento, e afundar 3 mm | a folga até os dois, antes de afundar, fica abaixo de 0,5 mm em 4 perfis, e o controle 20 mm acima é acusado (`estofado.test.mjs`) | ficou |
| `vestir --pousado` confere a almofada do sofá | rodar nos 6 `.glb` com almofada solta | acusa as 7 como sem apoio, porque só conta o que está embaixo, e não o encosto | descartada para a almofada em pé; o teste da família mede os dois apoios |
| a almofada do jogo assenta no chão | medir o ponto mais baixo de `jp-almofada` | fica 9 mm acima do chão, e o lado de baixo é um leque até um ponto só | ficou: a da família tem um assento plano de oito pontos em y = 0 |
| `redondo` e `travessa` da mesa como escolhas com restrição que proíbe a combinação errada | ler o contrato | recusado: uma restrição condicionada que nenhuma chamada satisfaz não passa na leitura; aconteceu também com o tipo de folha da porta | descartada: na mesa viraram inteiros, e na porta o `modelo` já junta peça e tipo |
| o raio que acha a parte sai do centro de uma face | aprovar a `porta-e-vao` com grade de ripas | reprovada: a ripa cobre o centro do vidro e do papel | `raioParaAParte` passou a provar treze pontos por face, e a geometria do estofado não mudou |
| guarnição do marco sem sobrepor o batente | `sobreposicao` = 0 | a guarnição encosta só por uma aresta | o mínimo da faixa é 2 mm |
| a coberta da cama é o pano que cai da família `tecido`, com aba no pé | `vestir` com 150 mm de aba, de 300 a 1400 triângulos | com limite de parede, de 42 a 131 pares de faces se atravessando; sem limite, as quinas abrem de 118 a 198 mm | descartada: a coberta é um `gomo` que envolve o colchão, como no jogo |
| a mesma coberta sem aba no pé | olhar a imagem lado a lado | o colchão aparece no pé e o pano sobra em ponta dos dois lados | descartada |
