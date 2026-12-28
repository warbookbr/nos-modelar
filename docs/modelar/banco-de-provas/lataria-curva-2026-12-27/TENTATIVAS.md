# Tentativas: lataria curva no gerador de carro

O [plano](../../planos/2026-12-27-lataria-curva-no-gerador-de-carro.md) começa pelo desenho do sedã em três versões de lataria, a suavizada, a intermediária e a realista, ao lado do detalhado de hoje. A pessoa aprovou: "sim, pode abrir o plano e começar pelos desenhos do sedã" (por: brigsd, 2026-12-27).

As versões estão em `versoes-lado-a-lado.png`, `versoes-de-perto.png` e `versoes-reflexo.png`. O mesmo código com outro pedido está em `mesmo-pedido-outros-carros.png`. Tudo sai de `node desenhar.mjs`, e os números saem de `node medir.mjs`, `node todos-os-perfis.mjs` e `node ensaio-dos-caminhos.mjs`.

## O que se tentou

| Hipótese | Ensaio | Resultado medido | Destino |
| --- | --- | --- | --- |
| Uma gaiola tirada do esqueleto e subdividida dá a chapa curva. | Painel do lado com o arco, 97 pontos de gaiola, `caminhos.png`. | 9.472 triângulos em 28 ms. A subdivisão encolhe a borda do arco 13,0 mm. Presa nas medidas, a borda fica a 10,5 mm, a meia largura passa 1,87 mm do pedido e a chapa afunda 1,19 mm acima do arco. | Descartada. |
| A mesma gaiola, posta sobre a forma curva, corrige o erro. | O mesmo painel. | A borda continua a 10,5 mm, a largura passa 2,05 mm e o afundamento sobe a 1,77 mm. | Descartada. |
| A chapa é uma função do espaço, montada com as medidas do esqueleto, e a malha é projetada nela. | O mesmo painel. | 7.470 triângulos em 188 ms. A borda do arco fica a 0,0 mm, a meia largura a 0,59 mm do pedido e a porta afunda 0,05 mm. Acima do arco são 1,89 mm, que incluem o volume pedido ao para-lama. | Escolhida. |
| Os cortes de vidro, luz e fresta podem usar a normal das faces vizinhas, como a bancada faz. | A mesma malha com as duas leituras, `normais.png`. | As listras do reflexo se quebram ao longo dos cortes e na porta. Com a normal da forma elas seguem por cima do corte. | A normal vem da forma. |
| Simplificar a malha depois dos cortes baixa os triângulos sem custo. | Tolerância de 0,3 a 1,5 mm. | A suavizada caiu de 36.122 para 21.444 triângulos a 0,5 mm, e a intermediária de 48.396 para 32.438 a 0,3 mm, em malhas anteriores à final, com riscos no reflexo. | Fora. A redução precisa vir antes do corte. |

## As medidas do sedã

O pedido é 4.120,0 x 1.650,0 x 1.420,0 mm, sem contar os retrovisores.

| Medida | 0. Hoje | 1. Suavizada | 2. Intermediária | 3. Realista |
| --- | --- | --- | --- | --- |
| Comprimento, largura e altura, em mm | 4.120,0 x 1.650,0 x 1.420,0 | 4.119,8 x 1.649,0 x 1.419,8 | 4.119,8 x 1.650,0 x 1.419,9 | 4.120,0 x 1.650,0 x 1.420,0 |
| Triângulos | 3.736 | 65.918 | 112.442 | 204.452 |
| Lataria | 1.304 | 39.616 | 64.706 | 153.164 |
| Rodas | 1.368 | 6.200 | 11.496 | 16.272 |
| Vidros | 88 | 4.634 | 7.122 | 11.028 |
| Para-choques | 60 | 7.556 | 16.390 | na lataria |
| Faróis, grade e lanternas | 420 | 4.360 | 4.348 | 12.146 |
| Entrada de ar | com a grade | 1.778 | 1.550 | 2.628 |
| Retrovisores, maçanetas, limpadores, placas e escapamento | 496 | 1.774 | 6.830 | 9.214 |
| Tempo de geração | 0,5 s | 7,4 s | 13,1 s | 39,4 s |
| Arestas abertas, em todos os corpos | 0 | 0 | 0 | 0 |
| Faces viradas na pele, antes dos cortes | não se aplica | 0 | 0 | 0 |
| Faces finas, no carro e na lataria | 0 e 0 | 899 e 591 | 1.963 e 1.211 | 3.455 e 2.260 |
| Peças soltas e pares com volume comum | 0 e 0 | 0 e 0 | 0 e 0 | 0 e 0 |
| Maior distância da malha à forma, em mm | não se aplica | 3,00 | 1,62 | 1,05 |
| Maior afundamento no teto, para-brisa, capô e tampa, em mm | não medido | 0,00 | 0,02 | 0,00 |
| Afundamento no alto da porta, em mm | não medido | 1,38 | 0,64 | 0,43 |
| Afundamento no ombro, em mm | não medido | 2,00 | 1,48 | 0,48 |

O afundamento da porta e do ombro é da malha. A mesma linha lida na forma, sem malha, dá no máximo 0,07 mm. As faces finas nascem nos cortes, e a conferência que a família tem hoje as contaria. A largura das frestas é constante por construção, e não foi medida à parte.

Cada medida passou por uma forma errada. O retrovisor afastado foi acusado como solto, e o enterrado deu 38.887 mm³ de volume comum. Um triângulo tirado deu 3 arestas abertas, e dez triângulos virados deram 10. O teto com onda de 1 mm afundou 0,66 mm contra 0,00, e o carro 0,2% maior passou 8,0 mm do pedido. No ensaio dos caminhos, o arco liso deu 0,000 mm e o ondulado 1,538.

A primeira conferência de peça solta não acusou o retrovisor solto, porque o espelho e a concha, soltos juntos, contavam como apoio um do outro. A que ficou parte da lataria e segue os contatos.

## O mesmo código em outros carros

O hatch, o sedã grande e a SUV saíram nas versões 2 e 3 trocando só o perfil do pedido, com 0 aresta aberta, 0 peça solta e 0 volume comum. A maior diferença de medida foi 1,0 mm, no comprimento do sedã grande realista. As gerações levaram de 12,9 a 14,6 s na versão 2 e de 30,2 a 36,8 s na 3.

Dois defeitos apareceram nesses carros e foram corrigidos no código geral. No hatch, a cabine passava da traseira. No sedã grande, a janela de trás se cruzava e ocupava 7,6 milhões de mm³ da lataria.

A versão 2 foi tentada nos 19 perfis. Dezesseis saíram fechados, sem peça solta e a até 0,9 mm das medidas, em 11 a 17 s. Os três conversíveis (`conversivel`, `conversivel-compacto` e `roadster`) quebraram, porque o campo só conhece cabine com teto. As três picapes passam nas medidas e estão erradas na forma: a caçamba sai tampada, como um porta-malas, porque o desenho não a abre. Assim, 13 dos 19 saem inteiros do código de hoje, e deles só se olharam em imagem o sedã, o hatch, o sedã grande, a SUV, a van, a minivan e o `baixo`.

## O que cada versão pede do gerador

As três usam o mesmo código e mudam os números de curvatura e de malha. Todas pedem a caçamba, a cabine aberta e a normal que acompanha a malha. O núcleo não tem operação que faça malha a partir de uma função do espaço, nem forma de levar no corpo salvo a normal da superfície de origem. A primeira pode viver na família. A segunda toca o que a bancada e o produto leem, e falta verificar se a família a resolve sozinha.

A suavizada pede o menos e tem o risco menor. Continua com 18 vezes os triângulos de hoje, e o ganho de realismo é pequeno: a frente e os faróis ainda são retos. Não serve como carro de poucos triângulos sem outra malha.

A intermediária pede para-lamas com volume, contornos de luz arredondados e para-choque separado que segue a chapa. O risco está nos perfis que ninguém olhou e no peso dos para-choques, que gastam 16.390 triângulos.

A realista pede ainda vincos no capô, soleira, para-choque integrado e luzes com peças internas. O risco é o tempo, de 30 a 40 s no computador do ensaio contra o limite de 60, e o número de triângulos. Cada linha a mais é uma relação que precisa valer nos 19 perfis, e ela só foi provada em quatro.

## O que ainda não está bom

O reflexo da suavizada e da intermediária tem listras serrilhadas no para-lama e na porta, porque a malha é grossa para a curva; na cor vermelha isso quase não aparece. As rodas são iguais em todos os carros, e o pneu é liso. As duas saídas do escapamento passam por baixo do para-choque sem recorte. Na realista vista de lado, as barras da entrada de ar aparecem como dentes na silhueta de baixo. O farol dela ainda lembra um bloco encaixado, e a lateral da porta é pouco marcada. Os retrovisores da suavizada seguem facetados. O tempo e os triângulos vêm antes de qualquer detalhe novo.
