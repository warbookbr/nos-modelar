# Estilos do carro low poly

O [rascunho](rascunho-quatro-estilos.png) de 2026-12-26 mostrou o mesmo sedã em quatro estilos, feitos só com os parâmetros da família e outras cores. A pessoa escolheu: "sim, pode abrir o plano com Brinquedo e Mínimo" (por: brigsd, 2026-12-26).

## As tentativas

| Hipótese | Ensaio | Resultado medido | Destino |
|---|---|---|---|
| Os parâmetros de hoje bastam para um estilo | sedã de base em brinquedo, mínimo e cunha | mínimo com 768 faces e cunha com 1.826, de primeira; brinquedo com 1.416, depois de 2 recusas, sem frestas e com menos exagero | o mínimo sai dos parâmetros; o brinquedo pede faixas próprias |
| Com as faixas e as restrições soltas numa cópia à parte, o brinquedo exagera sem quebrar | sedã de 2.700, SUV de 2.900 e van de 3.100 mm | 1.428, 1.420 e 1.450 faces; com o entre-eixos em 0,6 o para-choque de trás sumia, e com o teto em 0,34 o vidro de trás do sedã ficava em pé e as janelas, espremidas | os valores abaixo |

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
