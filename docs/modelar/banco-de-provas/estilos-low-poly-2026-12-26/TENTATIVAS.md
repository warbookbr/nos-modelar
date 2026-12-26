# Estilos do carro low poly

O [rascunho](rascunho-quatro-estilos.png) de 2026-12-26 mostrou o mesmo sedã em quatro estilos, feitos só com os parâmetros da família e outras cores. A pessoa escolheu: "sim, pode abrir o plano com Brinquedo e Mínimo" (por: brigsd, 2026-12-26).

## As tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
|---|---|---|---|
| Os parâmetros de hoje bastam para um estilo | sedã de base em brinquedo, mínimo e cunha | mínimo com 768 faces e cunha com 1.826, de primeira; brinquedo com 1.416, depois de 2 recusas, sem frestas e com menos exagero | o mínimo sai dos parâmetros; o brinquedo pede faixas próprias |
| Com as faixas e as restrições soltas numa cópia à parte, o brinquedo exagera sem quebrar | sedã de 2.700, SUV de 2.900 e van de 3.100 mm | 1.428, 1.420 e 1.450 faces; com o entre-eixos em 0,6 o para-choque de trás sumia, e com o teto em 0,34 o vidro de trás do sedã ficava em pé e as janelas, espremidas | os valores abaixo |
| Os cinco valores do mínimo servem aos 19 perfis | os 19 com `ladosDoPneu` 8, `ladosDoArco` 6, sem fresta, aro liso e ombro reto | 672 a 800 faces, 1.524 a 1.752 nos conversíveis; 0 recusa, 0 face fina, todos fechados | entrou como está |
| Os valores do desenho servem de estilo sem ajuste | os três desenhos com as faixas e as restrições de volta | sedã com 8 faces finas e 2.700 mm abaixo da faixa de 2.720; SUV com 4 finas e recusado por `farol-cabe-na-frente` e pela porta de trás estreita; van recusada pela traseira deitada e pela porta da frente estreita | o alto do arco ficava 1,7 mm abaixo da linha do ombro: a cintura subiu e a roda encolheu 2 a 3%; o teto da van encurtou 3,5% |
| Um fator só por medida cobre os 19 perfis | brinquedo com fatores gerais, sem ajuste | hatch e perua com o vidro de trás na ponta, picape com a caçamba curta, conversível sem lugar para as pernas | ajuste por traseira, por cabine e por lugares, e um acerto por perfil em 7 deles |
| O conversível encolhe com os bancos no tamanho de gente | comprimentos de 0,87 a 0,96 do perfil | não descia de 3.900 mm sem recusa, com rodas pequenas para o corpo | parâmetro `escalaDaCabine`, 0,6 no estilo: 2.755 a 3.156 mm, 0 recusa |
| A picape estendida sai com a faixa clara do ombro, como as outras | varredura de cintura, moldura, ombro, teto e parede da cabine | a faixa ficava com 2 a 6 faces finas entre as duas janelas estreitas, em todas as combinações | ombro reto só nela |
| Os tamanhos vizinhos do estilo se constroem | 10 pedidos por perfil e estilo, a até 7% das medidas | brinquedo: 0 recusa em 190 e 8 com face fina; mínimo: 16 recusas em 190, dizendo a altura, a janela ou o banco que não coube, e 0 com face fina | sem ajuste |

## Os carros construídos

Os 19 perfis em [brinquedo](brinquedo-19.png) e em [mínimo](minimo-19.png), e o sedã, o SUV e a van [ao lado dos desenhos](desenho-e-familia.png). A pessoa aceitou os 38, sabendo da janela pequena da picape simples, da janela estreita e da falta da faixa clara na estendida e da caçamba curta da dupla: "sim, aceito os dois estilos e pode fechar e enviar" (por: brigsd, 2026-12-26).

## A prova com um agente novo

Pedidos um SUV brinquedo de 3.000 por 1.800 por 1.900 mm e um hatch mínimo de 3.850 por 1.680 por 1.470 mm, um agente novo, só com a ficha e a skill, [fez os dois](prova-dois-estilos.png) com as medidas exatas, 1.452 e 764 triângulos, na primeira chamada do gerador e sem recusa. O crítico deu nota 9 ao SUV e 8 ao hatch, sem defeito estrutural. Apontou nos dois a cunha fina entre o fim do capô e a linha da cintura; no SUV, o farol curto de lado; no hatch, a coluna de trás que engrossa para baixo, o arco de seis lados fora do centro da roda e o degrau no canto das janelas. As peças são prova e ficam fora do acervo, no commit 847bdbc6f.

O agente achou por conta própria o que a instrução não dizia, e isso foi corrigido: `npm run familia -- ver` ignorava `--estilo` e agora mostra os valores e as faixas dele, e recusa opção que não conhece; a ficha lista os estilos e a faixa que cada um muda; a skill diz de onde vêm as cores; e a pergunta ao crítico não fixa mais o arco em 12 lados.

A lição: o estilo cabe como uma camada sobre o perfil, com fatores e poucos ajustes por forma, e o que ele precisa de próprio são as faixas e as restrições, que valem só com ele.

## Os desenhos

Os [três modelos](desenhos-tres-modelos.png) no estilo atual, em brinquedo e em mínimo. A pessoa aprovou: "sim, aprovo os desenhos dos dois estilos e pode construir" (por: brigsd, 2026-12-26). Os valores trocados sobre o perfil:

```js
const min=(c)=>({lataria:c,vidro:'#3b4a4f',farol:'#f1ecd6',grade:'#4c5a55',pneu:'#2f3436',lanterna:'#c0584a',paraChoque:'#5d6b66'});
const bri=(c)=>({lataria:c,vidro:'#2b5f78',paraChoque:'#e8e2d0',farol:'#ffe27a',grade:'#3a3a3a',aro:'#f0ead8',lanterna:'#b3122a'});
const M={ladosDoPneu:8,ladosDoArco:6,fresta:'nenhuma',aro:'liso',ombro:'reto'};
const B={larguraPneu:0.5,fresta:'nenhuma',molduraDaJanela:65,folgaDoArco:0.1,ladosDoArco:12};
const E=[
 ['Sedã, atual','base',{},{}],
 ['Sedã, brinquedo','base',{...B,comprimento:2700,largura:1620,altura:1620,diametroPneu:0.52,entreEixos:0.545,balancoDianteiro:0.225,inclinacaoDoParaBrisa:30,baseDoParaBrisa:0.12,comprimentoDoTeto:0.31,fimDaEstufa:-0.1,molduraDaJanela:50,alturaDaCintura:0.6},bri('#d9421f')],
 ['Sedã, mínimo','base',M,min('#7fa08a')],
 ['SUV, atual','suv',{},{}],
 ['SUV, brinquedo','suv',{...B,comprimento:2900,largura:1760,altura:1880,diametroPneu:0.5,entreEixos:0.545,balancoDianteiro:0.225,inclinacaoDoParaBrisa:24,baseDoParaBrisa:0.2,alturaDaCintura:0.6},bri('#2f9e63')],
 ['SUV, mínimo','suv',M,min('#b98f5a')],
 ['Van, atual','van',{},{}],
 ['Van, brinquedo','van',{...B,comprimento:3100,largura:1800,altura:2080,diametroPneu:0.42,entreEixos:0.58,balancoDianteiro:0.21,inclinacaoDoParaBrisa:24},bri('#f2b21b')],
 ['Van, mínimo','van',M,min('#7d93b8')]];
```
