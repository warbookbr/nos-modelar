/* carro-quadrado/lataria — lataria completa da perua quadrada de duas portas (3.962 × 1.670 × 1.390 mm).
 * As medidas vêm de `../../andaime.json` e das quatro fotos em `../../referencias/locais/`.
 * Referencial: x para a direita, y para cima com o chão em 0, z para a frente (-1980,5 a +1981,5: os balanços da frente e de trás são 90 e 85 mm menores que os de antes, que a foto de lado mostrava longos demais). */
import { m, derivarChapa, projetarVista, contornoComFilete } from './receita/chapa.js';
import { rebaixoPorContorno } from '../../../../nucleo/rebaixo-por-contorno.js';
import { derivarParachoques, passosParachoques } from './receita/parachoques.js';
import { ALIASES_FRENTE_TRASEIRA, passosFrenteTraseira, recortesDoPiscaNaChapa } from './receita/frente-traseira.js';
import { derivarCapo, passosCapo, passoVaoCapoNaChapa, passosVedacaoDoCapo } from './receita/capo.js';
import { passosAcabamentos } from './receita/acabamentos.js';
import { passosTeto } from './receita/teto.js';
import { peleDaChapa, contornosDaPorta, naPeleDeTras } from './receita/coluna.js';
import { passosRetrovisores } from './receita/retrovisor.js';
import { derivarForros, passosRodas } from './receita/rodas.js';
import { bordasLivresDaGaiola } from '../../../../nucleo/moldura-do-vao.js';

export const TABELA = {
  /* `cantosSuaves`: só o nó de cintura da frente; o de trás (t_cintura) deixou de ser canto com a traseira inclinada (a dobra para a face de trás ficou abaixo de `anguloMax`) */
  chapa: { espessura: 8, passo: 200, niveis: 1, refinos: 1, anguloMax: 20, liso: false, cantosSuaves: ['f_cintura'] },
  estacoes: [1820, 1720, 832, 310, -300, -620, -1620, -1700, -1850],
  /* a soleira das estações à frente do arco da frente (1.820 e 1.720, e a da frente) fica em y 300 e a das de trás do arco de trás (-1.620, -1.700, -1.850, e a da traseira) em 330, acima da base de cada para-choque (282 e 314), para não sobrar lataria à vista embaixo deles; o x é o da pele entre a soleira e o nível de baixo de antes (eram y 263 a 295) */
  /* cada seção tem 7 níveis: soleira, baixo, meio (Curva 3), vinco (lateral), cintura (topo do chanfro), quina (coluna A / borda do teto), eixo */
  secoes: {
    1820:    [[762.6, 300], [795, 425], [810, 610], [806, 736], [768, 774], [696, 782], 786],
    1720:    [[778.3, 300], [803, 425], [818, 613], [812, 750], [767, 798], [702, 807], 812],
    832:     [[795, 255], [825, 425], [840, 625], [816, 782], [776, 909], [728, 924], 934],
    310:     [[795, 255], [825, 425], [840, 630], [816, 794], [775, 945], [612, 1362], 1380],
    '-300':  [[795, 255], [825, 425], [840, 632], [814, 809], [775, 945], [612, 1382], 1398],
    '-620':  [[795, 255], [825, 425], [840, 632], [812, 815.5], [775, 945], [612, 1381], 1397],
    '-1620': [[797.9, 330], [815, 426], [830, 630], [826, 833.5], [772, 944], [634, null], null],
    '-1700': [[789.2, 330], [806, 428], [821, 628], [822, 834.5], [764, 942], [664, null], null],
    '-1850': [[770.4, 330], [789, 430], [799, 625], [799, 836.5], [748, 931], [708, null], null],
  },
  /* estações intermediárias preservadas nas curvas superiores (apoio..eixo) acima dos vãos dos arcos para manter alinhamento exato com o capô */
  secoesIntermediarias: {
    1550:    [[780, 255], [810, 425], [825, 615], [814, 762], [766, 818], [708, 828], 834],
    1235:    [[790, 255], [820, 425], [835, 620], [818, 772], [774, 858], [718, 868], 876],
    /* na reta entre 1235 e 832: sem ela a curva longitudinal afundava o para-lama até 15 mm abaixo da borda reta do capô em z 1000, puxada pela subida da coluna A logo depois de 832 (medido em 2026-11-28) */
    1000:    [[792.9, 255], [822.9, 425], [837.9, 622.9], [814, 778], [775.2, 887.7], [723.8, 900.7], 909.8],
    '-1125': [[795, 255], [825, 425], [840, 632], [810, 826], [775, 945], [612, 1380], 1396],
    /* o teto fica alto até aqui e a dobra para a traseira e para a coluna D fica entre esta estação e -1620: sem ela o teto descia 100 mm desde -1125, numa rampa larga acima do vidro traseiro, e a borda do teto deixava de correr paralela ao topo do vidro lateral antes do canto dele (z -1435) */
    '-1480': [[787.8, 257.2], [817.8, 425.7], [832.8, 630.6], [822, 832], [773, 944.3], [618, null], null],
  },
  /* a frente erguida: a cintura, a quina e o eixo das seções (o topo do para-lama e o capô), a cintura do contorno da frente e o capô sobem `mm` de z `plenaAte` para a frente, e linearmente menos até `pe.mm` na estação do pé do para-brisa (`pe.z`), sem mexer no vinco; atrás dela nada sobe; o farol, a grade, o pisca e o topo do para-choque da frente sobem o mesmo nas suas alturas (item (3) da decisão de 2026-12-02: na foto de lado a fresta do capô, a moldura do pisca, o canto do capô e o topo do para-choque ficam 41 a 51 mm acima dos do modelo) */
  /* `pe`: o pé do para-brisa e o fim do capô sobem 20 mm (era zero), para a borda de baixo da janela da porta, que fica onde estava, ficar a uns 21 mm do pé, contra 27 na foto de lado e 41,5 antes (medidas D69 de `comparar-lado.json`; decisão de 2026-12-02); a coluna, interpolada entre esta estação e a do teto, vai junto, e a ponta do capô não muda */
  /* `pe.bordaDoCapoMm`: a borda do capô desce em z 852 e 1.000, porque junto do pé a parede da chapa sobe uns 16 mm, e não os 20,7 e 25,8 da subida, e o degrau do capô sobre ela foi de 1,5 a 4,7 mm em z 855 */
  frenteErguida: { mm: 45, plenaAte: 1550, pe: { z: 832, mm: 20, bordaDoCapoMm: { 852: -3.2, 1000: -0.6 } } },
  /* a ponta do capô vista de lado é redonda: do lábio, 2 mm acima do farol, a frente do capô sobe num quarto de elipse até a estação de z 1.820, `comprimentoMm` atrás da ponta, com estações a mais nos ângulos `angulos`; o canto da frente da chapa ao lado (`f_canto`) segue a mesma elipse. Na foto de lado o nariz começa uns 93 mm atrás da ponta; o raio de lá (uns 140 mm no plano central) não cabe na altura que o capô tem acima do farol (uns 50 mm), e a curva fica mais fechada embaixo */
  /* `labioSobeMm`: o lábio sobe esse tanto além dos 2 mm sobre o farol que já tinha: com a ponta redonda, a face de dentro do capô (6 mm para dentro da curva) descia 0,8 mm dentro do farol junto do lábio */
  /* `quinaNaElipse`: a borda da chapa junto do capô desce pela mesma elipse até o lábio, para a dobra do para-lama ao lado ficar alinhada com a da ponta do capô (item (4) da decisão de 2026-12-02) */
  /* a vedação da fresta lateral do capô: tira escura sob a fenda de 4 mm entre o capô e a chapa, da ponta do lábio ao pé do para-brisa, com uma alma dentro da fenda (de 2,5 a 17 mm abaixo da pele do capô, 0,6 mm longe de cada parede), uma aba de 5 mm sob a borda do capô (de 7,5 a 10 mm) e outra sob a borda da chapa (de 15 a 17 mm, abaixo da face de dentro dela; eram 13 a 15, e com o pé do para-brisa subido, que leva o capô junto da parede 2 a 3 mm mais que a borda da chapa, a aba entrava 0,9 mm na chapa em z 880); fecha a vista do chão de cima e do interior oco de frente (item (4) da decisão de 2026-12-02) */
  vedacaoCapo: { folgaMm: 0.6, almaTopoMm: 2.5, abaTopoMm: 7.5, abaFundoMm: 10, abaDeForaTopoMm: 15, fundoMm: 17, abaMm: 5, passoMm: 10 },
  /* `raioMm` e `comprimentoMm` 108 (eram o quarto de elipse de 88): o nariz é um arco de círculo de 127 mm que chega na horizontal ao capô 108 mm atrás da ponta e sai inclinado do lábio, com a altura de cada nível escalada; a estação de cima é a interpolação das do capô de 1.820 e 1.550, e o lábio sobe 9 mm (eram 3), uns 6 mm a mais, como a pessoa decidiu em 2026-12-02 (item 1 da frente: a curva aberta para perto de 142 mm e o nariz uns 6 mm mais alto). O círculo ajustado aos 100 mm da frente do perfil do plano central foi de 72,5 a 90,5 mm (foto 121,2); um nariz mais longo ou mais aberto (130 e 160, 108 e 150, 112 e 130) baixa a quina da chapa ao lado sobre o pisca, e a face dele deixa de achar a pele. `cantoMm`: o canto do para-lama (f_canto) segue o quarto de elipse de antes, de 88 */
  narizDoCapo: { comprimentoMm: 108, raioMm: 127, cantoMm: 88, angulos: [15, 30, 45, 60, 75], labioSobeMm: 9, quinaNaElipse: { aFrenteMm: 1 } },
  frente: [
    [0, 300, 1859.1],
    [0, 425, 1910],
    [0, 610, 1928],
    [0, 738, 1928],
    [0, 780, 1910],
  ],
  /* a face de trás: uma reta inclinada 5 graus da vertical (a base 26 mm à frente do topo, como a borda de trás da lanterna na foto de lado), com o topo fixo na dobra com a rampa do vidro, que fica em y 919 (z -1897; a borda de baixo do vidro traseiro cai nela), sem barriga; abaixo de y 599 o para-choque a esconde, e o recuo dele (36 mm, de `zTras` -1.908) leva a borda de dentro até ela */
  traseira: [
    [0, 330, -1845.5],
    [0, 430, -1854.2],
    [0, 625, -1871.3],
    [0, 848, -1890.8],
    [0, 919, -1897],
  ],
  /* a traseira vista de lado: o eixo e a quina das estações de trás caem numa reta paralela à borda de trás do vidro lateral traseiro, `faixaMm` para fora da borda de fora da borracha dele (a da foto de lado tem uns 100 mm, de 95 a 102, de largura igual de cima a baixo), com o canto do teto num arco de `canto.raio` e duas estações a mais nele; a quina fica `quinaAbaixoMm` abaixo do eixo em cada estação, como antes, e as duas do canto têm valor próprio; com o raio de 150 a faixa em que a normal vira do lado para trás (de 20 a 70 graus) estreitava de 54 mm em y 1.300 a 25 em y 1.370 e saltava para 170 em 1.380, onde a zebra juntava as listras; com 250 ela fica de 50 a 32 mm de y 1.250 a 1.360 e 45 em 1.370; quina 25 e 30 mm abaixo nas estações do canto deixava a faixa em zigue-zague (39, 52, 67 e 50 mm de y 1.300 a 1.340), e 18 e 20 ou 20 e 18 também, menos (medido em 2026-12-02); os y da quina e do eixo dessas estações nas seções ficam nulos, porque saem daqui (`comTraseiraInclinada` em `receita/chapa.js`) */
  traseiraInclinada: { faixaMm: 100, borrachaMm: 4.4, quinaAbaixoMm: { '-1400': 16, '-1440': 16, '-1480': 16, '-1620': 15, '-1700': 10, '-1850': 6 }, canto: { raio: 250, teto: -1125, estacoes: [-1400, -1440] }, tampa: { anguloGraus: 29 } },
  /* os níveis de baixo da estação de trás (soleira, baixo e meio) andam para a frente com a face: a distância até ela fica 5, 49 e 55 mm, a de antes */
  zEstacaoFinalInferior: [-1837.4, -1805.2, -1816.3],
  /* o teto (quina e eixo) é uma curva monótona a partir desta estação (índice em `estacoes`: a dobra do para-brisa) */
  tetoMonotono: { de: 3 },
  /* estações (índices de `estacoes`) cuja seção do teto chega horizontal ao plano de simetria */
  coroaDoTeto: { de: 3, ate: 7 },
  /* o vinco lateral (o nível `vinco` das seções, y do terceiro ponto de cada uma) é uma reta que sobe 1,4 grau para trás: y 797 em z 199 (a porta) e 772 em z 1.235 (o para-lama), do topo do farol (y 736) ao topo da lanterna (y 848), uns 85 mm abaixo da maçaneta; a seção sobe em três curvas (soleira a apoio, a faceta do apoio ao vinco e vinco a cintura) com dobra viva no apoio e no vinco; a quebra de uns 21 graus virou uma faceta de 24 mm a uns 29 graus para dentro (`T.apoio`) entre a pele de baixo (uns 6 graus) e a de cima (uns 15), e o nível `vinco` entra até 26 mm (x 810 a 818 na porta e no para-lama, era 832 a 836) para que a pele em y 850 fique em x 795 a 803 e não passe da de antes (809 a 824) */
  vincos: { lateral: 1, cintura: 0.28, quina: 0.14, apoio: 1 },
  /* o vinco lateral é uma faceta de 24 mm (do apoio ao vinco), reta e inclinada uns 30 graus para dentro, com a pele de baixo e a de cima quase no mesmo plano: o apoio sai 10 mm para fora da reta do meio ao vinco e é uma dobra viva, como o vinco; abaixo de uns 20 mm a espessura de 8 mm inverte as faces da faixa (o raio local no vinco vivo é a largura da faixa e cai pela metade a cada nível) */
  apoio: { abaixoMm: 24, foraMm: 10, faceta: true, foraPorEstacao: { 1820: 0, 1720: 0, 1550: 3, 1235: 8, '-1480': 6, '-1620': 3, '-1700': 0, '-1850': 0 } },
  arcos: {
    /* o ombro: a chapa alarga em volta do arco (o deslocamento para fora, em mm, na borda e em cada faixa), com a aba dobrada para dentro; `anelMm` é o anel neutro fora do ombro, 12 mm (eram 24): com o raio 380 o anel de 24 chegava ao apoio do vinco (y 748 sobre a roda da frente) e a espessura invertia as faces entre os dois */
    ombro: { baseMm: 12, anelMm: 12, faixas: [{ larguraMm: 24, deslocamentoMm: 20 }, { larguraMm: 30, deslocamentoMm: 0, vinco: 0.5 }], aba: { profundidadeMm: 26, anguloGraus: 60, vinco: 0.6 } },
    /* o raio do contorno do vão: 380 (era 320) para a abertura ter os 352 a 371 mm da foto de lado em volta do centro da roda (a aba tira uns 11 mm), com o ombro junto, a mesma largura fora do contorno (análise de 2026-12-01, decidido pela pessoa em 2026-12-02) */
    /* `yBase`: a altura da ponta da frente e da de trás do contorno; do lado em que o para-choque encosta no arco, ela é a da soleira da estação vizinha (1.720 e -1.620), acima da base do para-choque, para não sobrar lataria à vista embaixo dele. `modulacaoDoOmbro`: o fator do deslocamento do ombro ao longo do contorno (s de 0, a ponta da frente, a 1, a de trás); ele vai a zero por baixo do para-choque, e o ombro termina no topo dele, como na foto de lado (item (2) da decisão de 2026-12-02) */
    /* o do arco da frente vai a zero em s 0,19 e volta inteiro em 0,25, onde o contorno cruza o topo do para-choque da frente (y 569, a 47 graus do centro da roda; com o topo em 524 era 0,14 e 0,20) */
    dianteiro: { z: 1235, y: 290, raio: 380, lados: 32, yBase: [300, 255], modulacaoDoOmbro: [[0, 0], [0.19, 0], [0.25, 1], [0.82, 1], [1, 0.30]] },
    traseiro: { z: -1125, y: 290, raio: 380, lados: 32, yBase: [255, 330], modulacaoDoOmbro: [[0, 0.30], [0.18, 1], [0.74, 1], [0.80, 0], [1, 0]] },
  },
  /* as quatro rodas do `andaime.json` (centro em x ±682,5, raio 290 e largura 205 mm, nos centros dos arcos) e o forro preto de cada arco, entre o pneu e a aba da chapa */
  rodas: {
    x: 682.5, raio: 290, largura: 205, assento: 207, calota: 52,
    /* o forro fica 14 mm dentro do raio do contorno do arco (`arcos.*.raio`), entre o pneu e a aba */
    /* a parede de dentro do forro: 10 mm por dentro de `xDentro`, do forro até o raio 150, atrás do aro; sem ela a vista de lado via o fundo pelo vão entre o pneu e o arco (decidido pela pessoa em 2026-12-02) */
    forro: { raioMedio: 366, espessura: 10, xDentro: 575, xFora: 828, yDoChao: 255, parede: { espessura: 10, raioDentro: 150 } },
  },
  /* a coluna do para-brisa: sobe reta de 832 a 310; as estações de 690, 560 e 430 são a interpolação linear das duas (a aresta da coluna era uma curva em S de uns 25 mm vista de lado) */
  coluna: {
    entre: [832, 310], estacoes: [690, 560, 430],
    /* a faixa de lataria da coluna, entre a borracha do para-brisa e a do vidro da porta, tem a largura da faixa acima da janela (uns 65 mm vista de lado, da borracha da porta à beira do teto): a frente do vidro da porta e a do vão da porta correm paralelas à borda de fora do vão do para-brisa posta na pele (a reta ajustada de yDe a yAte, vista de lado), recuadas `vidroMm` e `portaMm` na perpendicular; a diferença das duas (28 mm) é a do vidro ao vão em cima da porta, e a lataria da porta fica com os mesmos 19,5 mm visíveis na coluna e no teto (era uma faixa de 68 a 87 mm que alargava para cima, porque a porta corria 3 graus mais em pé que o para-brisa) */
    /* `yAte` 1.220 (era 1.300): a reta da borda do para-brisa se ajusta abaixo do arco do canto do teto (`cantoDoTetoNaFrente`, que começa em y 1.270 a 1.295); com 1.300 o arco girava a frente da janela uns 0,9 grau, 2,7 mm para a frente na base e 7 para trás no topo, e com 1.220 ela fica a menos de 1 mm de onde estava */
    faixa: { yDe: 1000, yAte: 1220, vidroMm: 67.6, portaMm: 39.5 },
  },
  /* o canto da frente do teto visto de lado: a quina e o eixo da coluna viram teto num arco de `raio` tangente às duas retas (a da coluna e a do teto até a estação seguinte), com a estação de cima da coluna (310) e as de `estacoes` postas nele; sem ele a dobra saía uns 18 mm para fora do arco do canto do vidro da porta, que ela acompanha na foto de lado (medidas D69 da faixa da silhueta ao vidro: 88,6, 106,8 e 88,2 mm na coluna, no canto e no teto, contra 121,7, 116,2 e 99,4 na foto; decisão de 2026-12-02). As estações de 250 e 170 seguram o teto atrás do arco (a de 170 fica na tangência): só com a de 310 o teto sobre a porta descia 12 mm */
  cantoDoTetoNaFrente: { raio: 370, estacoes: [250, 170] },
  vidros: {
    /* A borda de cima do vidro da porta sobe 18 mm da frente para trás (1300 a 1318), a do quadro (o topo da porta) também (1328 a 1346) e a do vidro traseiro desce 9 mm de z -900 a -1560 (1312 a 1303), para a faixa de lataria acima dos vidros laterais, até a calha, ter a mesma espessura (52 a 57 mm, era de 44 a 58) ao longo da porta e do vidro traseiro; Coluna A fixa intacta no para-brisa + quadro completo da porta + coluna do meio larga como na foto (179 mm de vidro a vidro a meia altura; era 56) */
    /* a frente do vidro sai de `coluna.faixa`: o pé em y `frente.yPe` e o canto no encontro com a reta de cima (`topo`, dois pontos dela); `tras` são os cantos de trás; o canto de cima da frente é uma curva aberta de r 280 (era 38, e antes 18; a pessoa pediu em 2026-11-30 um raio na ordem de 250 a 300 mm, para a borracha, o quadro da porta e o vidro correrem paralelos com a calha e a borda do teto; a simulação dava 63,3 a 63,6 mm de faixa mínima no canto com r 250 a 300, contra 57 com r 38) */
    /* `segmentosArco`: segmentos por quarto de volta nas concordâncias do vidro e do vão da porta; com o padrão (4) o canto de r 280, que vira só uns 39 graus, saía em dois segmentos e a borracha mostrava duas quinas */
    porta: { segmentosArco: 24, frente: { yPe: 962, raioPe: 18, raioCanto: 280 }, topo: [[252, 1300], [-360, 1318]], tras: [[-360, 1318, 10], [-370, 962, 16]] },
    /* o vidro lateral traseiro, vista x, pela linha do meio da borracha: a frente fica a 181 mm de vidro a vidro do vidro da porta a meia altura (y 1168), como na foto de lado, e se inclina 11,7 graus para trás de cima para baixo (a coluna do meio alarga para baixo); a borda de trás desce a 48,5 graus da vertical (era 15), com o canto de cima numa curva larga de r 150 e o de baixo de r 30, e o ponto mais atrás dele fica em z -1702, 12 mm à frente de onde a foto o põe (presa pelas rodas), porque com o canto de baixo em z -1762,5 a booleana do vão via a chapa inteira (passa até -1755) */
    lateralTraseiro: [[-507.7, 1312, 18], [-900, 1312, 0], [-1359.2, 1305.7, 150], [-1750, 960, 30], [-580.6, 960, 24]],
    paraBrisaVista: [0, 0.77, 0.63],
    /* os cantos de baixo do para-brisa sobem 20 mm pela reta do vidro (eram y 948 em z 830), com o pé (`frenteErguida.pe`) */
    paraBrisa: [[-678, 968, 806.6, 34], [678, 968, 806.6, 34], [548, 1344, 365, 38], [-548, 1344, 365, 38]],
    /* o vidro traseiro: a vista dele é a normal da traseira inclinada (a borda de trás do vidro lateral, de lado), derivada em `gerarPassos`; os z saem da pele, olhando de trás; a borda de baixo fica em y 965, no meio da dobra para a face de trás (era 941, na dobra viva de antes, em y 919) */
    traseiroVista: null,
    traseiro: [[-548, 1312, null, 110], [548, 1312, null, 110], [616, 965, null, 24], [-616, 965, null, 24]],
  },
  aberturas: {
    /* contorno real da porta (vista x): soleira contínua em y = 255..328, a borda da frente sobe da base curvando para a frente (`pe`) e depois reta e em pé até a linha da janela (y = 936), onde vira a coluna do para-brisa, e esta segue reta até o teto, com o quadro de cima reto na calha do teto e os cantos de cima quase vivos (r = 10 mm atrás; o da frente, junto do teto, tem r 308, o do vidro mais os 28 mm do vidro ao vão, para os dois arcos terem o mesmo centro e o quadro da porta a mesma largura no canto; era 30), calha do teto em y = 1342 e coluna B fixa atrás */
    /* a frente do vão sobe pela coluna paralela à do vidro (`coluna.faixa`): o pé é o encontro com a reta da borda da frente (`frente`, dois pontos dela) e o canto o encontro com a reta de cima (`topo`) */
    /* `pe`: o pé da frente da porta curva para trás, como na foto de lado: a borda desce reta pela `frente` até `alturaMm` acima da base, onde vira uma reta até `recuoMm` atrás, na base, com o canto num arco de `raio` que começa uns 200 mm acima da soleira; o z de `inicio` sai daí (análise de 2026-12-01: 47 mm na foto 1 e 40 na foto 3) */
    porta: { inicio: [null, 338, 16], pe: { recuoMm: 50, alturaMm: 102, raio: 425 }, frente: [[820, 338], [818, 920]], raioPe: 16, topo: [[280, 1328], [-388, 1346]], raioCanto: 308, tras: [[-388, 1346, 10], [-398, 945, 14], [-390, 338, 16]] },
    /* contorno real do porta-malas, em pontos sobre a pele (x, y, z, raio do filete): a aresta de cima acompanha a coroa do teto (1.372 mm no centro, 1.357 mm em x = 570) e fica em z -1.522, no começo da dobra do teto para a traseira (29 graus). O recorte olha de trás e de cima a 30 graus (tampaTraseiraVista): olhando só de trás (vista z) o teto ficava rasante ao corte, e os 4 mm de recuo viravam 15 mm de fenda sobre a pele, com a parede do corte numa cunha de 31 mm. Os z de baixo saem da pele medida em 2026-11-29; os da aresta de cima (nulos aqui) saem da traseira inclinada (`traseiraInclinada.tampa`, o ponto do arco do canto que desce 29 graus), e os y dela da pele, olhando de cima. */
    tampaTraseira: [[-631.5, 556, -1861, 12], [631.5, 556, -1861, 12], [631.5, 588, -1864, 0], [661.5, 900, -1895.5, 18], [570, null, null, 28], [380, null, null, 0], [190, null, null, 0], [0, null, null, 0], [-190, null, null, 0], [-380, null, null, 0], [-570, null, null, 28], [-661.5, 900, -1895.5, 18], [-631.5, 588, -1864, 0]],
    tampaTraseiraVista: [0, 0.5, -0.866],
    /* vão frontal para grade + faróis; o recorte do capô (topo + lábio até y = 732) entra via subtrair dedicado */
    frontal: [[-742, 635, 12], [742, 635, 12], [742, 777, 12], [-742, 777, 12]],
    /* Curva 4: borda interna acompanha o trapézio da tampa (634 embaixo subindo para 664 em cima) */
    /* o topo do vão sobe de y 870 a 900, pelas mesmas retas dos lados: a lente de cima da lanterna vai a y 903 e a carcaça a 905 (o topo da foto de lado, item 3 de `comparar-lado.json`), e com o vão em 870 os 33 mm de cima da lente ficavam sobre a chapa fechada */
    /* a borda de dentro do vão anda 2 mm para fora (era x 634 em y 588 e 664,5 em 900): ficava a 2,5 a 3 mm da borda da tampa traseira, e quando a malha do teto mudava a costura deste vão fundia um vértice da borda do vão da tampa; a lente, de x 632,4 a 663,4 na borda de dentro, cobre o vão e a faixa, e a chapa vista de trás fica a mesma */
    lanternaTraseira: [[636, 588, 8], [756, 588, 10], [730.5, 900, 16], [666.5, 900, 10]],
    /* portinhola real do tanque de combustível na lateral traseira direita (+x) com cantos arredondados */
    tampaTanque: [[-1436, 600, 16], [-1586, 600, 16], [-1586, 740, 16], [-1436, 740, 16]],
  },
  parachoqueDianteiro: {
    /* y1 569 (era 524): o topo sobe com a frente, à altura da foto de lado (+279 a +283 sobre o centro da roda), e a base fica, de modo que ele cresce para baixo em relação ao resto da frente; o friso claro sobe junto (+239, como na foto) */
    y0: 282, y1: 569, xTrilho: 785, zFrente: 1932, zLateral: 1400, raioCanto: 98,
    /* o corpo corre até z 1400, dentro do arco, e o cilindro do arco (raio + folga) o corta; a folga de 20 mm leva a ponta até a crista do ombro do arco; a ponta era uma tampa reta em z 1635 */
    /* folga 0 (era 20): a ponta encosta na borda do contorno do arco, e não na crista do ombro, que fica por baixo dele */
    corteDoArco: { folgaMm: 0 },
    avanco: 46, saia: 4, recuo: 25, frisoY: 529, frisoAlt: 7, frisoSaida: 3.5,
  },
  parachoqueTraseiro: {
    /* faixa fina e baixa: 249 mm sob as lanternas (o topo em 599, a 1 mm dentro da base da lente em 598) e 208 mm entre elas (topo em 558, um degrau de 41 mm
       de x -636 a 636, a borda de baixo da lanterna); a parte de baixo recolhe 36 mm da face de fora até a borda de baixo, em 0,75 da meia-altura; o filete claro fica a 30 mm do topo de cada trecho */
    /* y0 314 (era 350): a base desce 36 mm, a +24 sobre o centro da roda, como na foto de lado */
    /* zTras -1.908 e recuo 36 (eram -1.940 e 68): de lado, a ponta do para-choque ficava 94 a 104 mm atrás da borda de trás da lanterna, contra uns 65 na foto; a face de fora e a ponta andam 32 mm para a frente, a borda de dentro do topo fica onde estava (z -1.872, junto da face de trás), e a boca do escapamento anda junto (`z0` -1.980; a ponta de dentro fica em -1.862, porque mais à frente ela entrava 8 mm na face de trás da chapa) */
    y0: 314, y1: 599, yDegrau: 558, xDegrau: 636, xTrilho: 802, zTras: -1908, zLateral: -1260, raioCanto: 150,
    /* como o da frente: o corpo corre até z -1260, dentro do arco, e o cilindro do arco (raio + folga de 20 mm, até a crista do ombro) o corta; a ponta era uma tampa reta em z -1525, a 50 mm da borda do arco */
    corteDoArco: { folgaMm: 0 },
    avanco: 38, saia: 2, recuo: 36, recolhe: 4, frisoDoTopo: 30, frisoAlt: 7, frisoSaida: 3.5,
  },
  frisoLateral: {
    /* faixa de 62,5 mm em y 493 a 555, no terço de baixo da porta com 150 mm de lataria até a soleira (era uma faixa larga em y 390 a 524, 134 mm); as pontas ficam em z 870 na frente e -777 atrás (eram 960 e -850 com o arco de raio 320; em 887 a da frente dobrava a seção na pele do pé do ombro), que é até onde a seção cabe antes do ombro do arco (mais perto o raio local passa a ser de 10 mm, menor que a meia-largura), e o cilindro do arco com 20 mm de folga as corta onde alcança */
    yCentro: 524, largura: 62.5, altura: 14, chanfro: 3, deslocamentoMm: -2,
    pontaDianteira: 870, pontaTraseira: -777, suavizarNormalNasPontas: 12,
    /* com a faixa em y 493 a 555 o cilindro de folga 20 mm (raio 340) já não alcança as pontas, que ficam retas (o corte ficava sem efeito, e o núcleo avisa); com 50 mm (raio 370, o pé do ombro) ele corta a quina de baixo de cada ponta em arco */
    corteDoArco: { folgaMm: 50 },
  },
  /* saia plástica de baixo: y 258 a 330 (a soleira da chapa vai de 255 a 328), 72 mm de altura, de arco a arco; as pontas entram no arco (z 838 na frente, -730 atrás; eram 898 e -790 com o arco de raio 320) e o cilindro com 20 mm de folga as corta */
  saiaLateral: {
    yCentro: 294, largura: 72, altura: 14, chanfro: 3, deslocamentoMm: -2,
    pontaDianteira: 838, pontaTraseira: -730, suavizarNormal: 12,
    corteDoArco: { folgaMm: 20 },
  },
  frentePecas: {
    grade: { meiaLarg: 446, y0: 632, y1: 779, zFundo0: 1860, zFundo1: 1898, zMoldura: 1919, zLamina: 1922, laminas: 7, lamY0: 645, lamY1: 765, lamAlt: 4.8 },
    /* a vedação do canto do farol: tira preta atrás da fenda de 5 mm entre o farol e o pisca, de x 697,6 a 709,5 (1,4 mm por trás da borda do farol e 5,5 por trás da do pisca, o bastante para passar por trás do começo da vedação de cima do pisca, em x 709,3), de y 632 (3 abaixo da base do vão frontal) a 782 (sob o lábio do capô) e de z 1.872 a 1.888 */
    /* a fresta escura de baixo do farol e do pisca, de frente, como na foto (de 1 a 1,5 px a 2,8 mm por pixel, uns 3 mm; o modelo não tinha nenhuma): o vão frontal desce `mm` abaixo deles, com uma tira preta atrás, de `x0` a `x1` (sob o pisca, a vedação de baixo dele já fecha a vista), `abaixoMm` abaixo da fresta até `folgaMm` abaixo do farol, de z0 a z1, que é a face de dentro da chapa, em que ela assenta (o farol deixou de encostar na borda do vão); a grade desce junto (`grade.y0` 632, era 635) e continua encostada nela (item 6 da decisão de 2026-12-02 sobre a frente) */
    frestaDeBaixo: { mm: 3, x0: 440, x1: 700, abaixoMm: 6, folgaMm: 1, z0: 1866, z1: 1917 },
    /* a fresta de cima do farol (decisão de 2026-12-03, item 3): entre o topo da moldura (y 778,2) e o lábio do capô (y 786 em z 1.900) a fresta ficava aberta, e de frente mostrava o para-brisa pelo carro oco, de y 785 (o topo do fundo do farol) ao capô; uma tira preta da parte `farol`, de `x0` a `x1`, de `folgaMm` acima do farol a `alturaMm` acima dele e de z0 a z1, fecha a vista sem encostar em nada: a grade acaba em x 446, a vedação do capô começa em x 695 com y 794 em z 1.875, e a vedação do canto, em x 697,6; com 13 mm de altura, de frente a 150 mm ainda passava um fio de 1 mm do para-brisa sobre ela */
    frestaDeCima: { x0: 448, x1: 694, folgaMm: 0, alturaMm: 16, z0: 1864, z1: 1874 },
    vedacaoCanto: { abaixoMm: 3, sobreFarolMm: 1.4, sobrePiscaMm: 5.5, y1: 782, z0: 1872, z1: 1888 },
    /* a vedação das frestas do pisca: duas tiras escuras atrás das frestas de 1 a 2 mm entre a moldura do pisca e a borda do vão da chapa, uma em cima e outra embaixo, que de frente mostravam o forro dos arcos e a lanterna de trás pelo carro oco; cada uma corre o caminho do pisca inteiro (da face da frente ao fim da lateral), entra `sobrePiscaMm` por trás da moldura e passa `sobreChapaMm` (de cada uma) por trás da borda da chapa, o bastante para tapar também a fresta vista de três quartos, em que o olhar entra pela fresta e desce ou sobe por trás da chapa, e fica de `offFrenteMm` a `offTrasMm` pela normal do caminho, atrás da moldura (-6), fora da altura da carcaça (que começa 3 mm dentro da lente) e atrás da face de dentro da chapa, sem encostar em nada; embaixo a tira fica mais rasa (-7), porque na lateral ela precisa chegar a x 802 para tapar a fresta vista de frente junto do canto, e em cima mais funda (-11), porque ali a chapa sobre o pisca tem até 11,5 mm e a face de dentro dela fica em -9; abaixo da moldura (até `degrau.folgaMm` dela) a tira de baixo sai até `degrau.offMm`, entre a moldura (-6) e a face de dentro da chapa na lateral (-4,5), porque de frente, junto do canto, a fresta mostrava o carro oco entre a tira (x 798,5) e a chapa (x 803); a de cima começa `comecaMm` depois da borda de dentro do pisca (a 1,3 mm da aba da vedação do capô, que vai até x 708 em z 1.892 a 1.895, com a vedação do canto do farol passando por trás do começo dela) */
    vedacaoPisca: { sobrePiscaMm: 3, cima: { sobreChapaMm: 4, offFrenteMm: -11, offTrasMm: -13, comecaMm: 5.5 }, baixo: { sobreChapaMm: 10, offFrenteMm: -7, offTrasMm: -10, degrau: { offMm: -5.5, folgaMm: 0.8 } } },
    /* a moldura do farol vai de `moldura.foraMm` a `moldura.dentroMm` para dentro do contorno dele (negativo é para fora): um filete de 2 mm, como na foto de frente (decisão de 2026-12-03, item 2); era de -1 a 2,8 (3,8 mm), e a borda de fora entra 1,8 mm, que alargam a fresta escura em volta; a de dentro fica junto da lente, que começa em 3; a parte clara vai só `moldura.profundidadeMm` para trás da frente, e o resto do anel, até a carcaça, é escuro: de três quartos, a parede de fora da moldura, de 56 mm, aparecia como faixa clara larga sobre o farol, e agora lê como a fresta escura (item 3) */
    /* `refletor` e `bulbo` (decisão de 2026-12-03, "Sim aprovado"): na foto de frente o refletor ocupa o retângulo inteiro por trás do vidro, com manchas claras e escuras irregulares, e o bulbo quase não aparece; o refletor é uma grade de 56 por 30 de 5 mm para dentro do contorno, a borda 7 mm atrás da face, uma bacia de 26 mm no meio e um relevo irregular de 12 mm; o bulbo tem 9 mm de raio (era 13) e a ponta 1 mm à frente do refletor (era uns 6 mm). No miolo, na vista de frente da bancada, o desvio do L* foi de 14,8 a 13,6 (foto 14,3), com as manchas espalhadas pelo retângulo em vez do reflexo de uma bacia redonda */
    /* o refletor e o bulbo pelas fotos reais de 2026-12-03 (fora do repositório): por trás do vidro cristal o refletor aparece liso, uma bacia, e a lâmpada com o defletor nítida no meio; a bacia foi de 26 a 30 mm, o relevo irregular de 12 a 4 mm (o desenho de manchas vinha da imagem gerada por IA), e o bulbo de 9 a 12 mm de raio, com a ponta 14 mm à frente do refletor (era 1) */
    farol: { x0Base: 432, x0Topo: 444, x1: 696, y0: 635, y1: 779, zCarc0: 1858, zCarc1: 1908, zLente0: 1904, zLente1: 1918, moldura: { foraMm: 0.8, dentroMm: 2.8, profundidadeMm: 4 }, refletor: { recuoMm: 5, frenteMm: 7, profundidadeMm: 30, relevoMm: 4, colunas: 56, linhas: 30 }, bulbo: { raioMm: 12, saiMm: 14 } },
    /* o pisca: a lente vai de x0 na face da frente (em `zFrente`) até encontrar a pele, dobra o canto seguindo a pele `lado.recuoDaPeleMm` para dentro dela e corre pela lateral até `lado.comprimentoMm` atrás de `zFrente`, como na foto de lado (lente de 105,7 mm à vista, medida por `comparar-lado.json`, item F6-P; com a borda de trás uns 65 mm mais perto da câmera que a frente, a perspectiva encurta o modelo 5 a 16 mm com a câmera de 8 a 25 m, e o comprimento é a leitura ortográfica mais o meio dessa faixa, como no bagageiro); de lado, a borda de trás é reta e os cantos dela são arredondados com `lado.raioCimaMm` e `lado.raioBaixoMm`, e a chapa abre na lateral, com `lado.folgaMm` em volta da lente e das tiras da moldura; até 2026-11-30 a lente dobrava 31 mm num canto de raio 14 e a pele da chapa a escondia de lado, de modo que só uns 8 mm dela se viam */
    /* os cantos de trás, de lado, têm os raios da parte clara do pisca da foto de lado (26 em cima e 21 embaixo, ajustados aos recuos da borda de trás linha a linha; eram 20 e 10); o âmbar fica `ambar.molduraMm` mais `ambar.lenteClaraMm` dentro da borda do pisca em cima e embaixo, com 110 mm de altura (era 128,4 só com a moldura de 5,5; a foto de lado mede 106 a 112 por cor, e a pessoa aprovou uns 110 em 2026-12-02), com a moldura clara fina em anel em volta e, entre ela e o âmbar, uma faixa de lente clara com o material da lente do farol (decisão de 2026-12-02: a moldura de 14,7 mm virou 5,5 de moldura e 9,2 de lente), e tem os próprios cantos (`ambar.cantos`, em mm: de lado, o de trás de cima e o de trás de baixo; na face da frente, os da ponta de dentro), os do âmbar da foto de lado (24 a 33 e 16 a 23 atrás, 12 a 17 na frente, conforme o limiar de cor) */
    /* a face da frente do pisca fica em z 1.910 (era 1.914), com a borda de trás onde estava (o comprimento de lado cai os mesmos 4 mm): a moldura dele fica rente à do farol (z 1.907) e a pele da chapa sobre ele, que o pisca pede 3,5 mm à frente da face, rente ao lábio do capô, sem a lasca de chapa que ficava 5 a 8 mm à frente do capô e do farol no canto (item (4) da decisão de 2026-12-02) */
    /* `lado.comprimentoMm` 102 (era 113): o pisca visto de lado tinha 116,5 mm na meia altura, contra 105,7 na foto (medida F6-P), e passou a 105,5; a borda de trás anda 11 mm para a frente (item 5 da decisão de 2026-12-02 sobre a frente) */
    /* `ambar.molduraMm` 0,5 (era 5,5) e `ambar.lenteClaraMm` 14,2 (era 9,2): a moldura do pisca vai ao mínimo, em cima, embaixo e na parte que dobra para a lateral, e a lente clara ocupa o que ela deixa, com o âmbar nos mesmos 110 mm (decisão de 2026-12-03, item 2) */
    /* `ambar.lenteClaraMm` 9,2 (era 14,2): o âmbar sobe de 110 para 120 mm de altura, e a faixa clara de cima e a de baixo vão de 14,7 a 9,7 mm; na foto de frente o âmbar ocupa uns 113 dos 132 mm do pisca (0,86 dos 139,4 daqui são 119,3), e a pessoa decidiu em 2026-12-03 aumentá-lo para uns 120 ("pode aumentar o âmbar") */
    /* `ambar.quina` e `ambar.lado` (decisão de 2026-12-03, "Sim aprovado"): na foto de lado a quina da frente do pisca é de vidro claro e o âmbar é um retângulo menor e mais para trás; medido no recorte da foto de lado (0,56 mm por pixel, pela altura do pisca com a moldura), o âmbar começa uns 38 mm atrás da frente e acaba uns 11 antes da borda de trás, com 21 mm de lente clara em cima e 14 embaixo, da borda de fora da moldura; na foto de frente ele chega a uns 6 mm da borda de fora. O âmbar vira duas peças, a da frente (120 mm de altura, até `quina.claroMm` antes de onde a face, em planta, vira `quina.anguloGraus` para a lateral) e a do lado (de `lado.inicioMm` atrás da face a `lado.fimMm` antes do fim, de y0 + `lado.baixoMm` a y1 - `lado.cimaMm`, 108 mm), e entre elas e acima e abaixo da do lado fica lente clara */
    /* `ambar.ponta` (fotos reais da pessoa de 2026-12-03, fora do repositório; a imagem gerada por IA passa a valer só como caráter da forma): de frente a face do pisca é de lente clara com frisos finos e o âmbar fica na ponta de fora, a que dobra para a lateral; na foto de frente ele começa a 0,63 da largura do pisca vista de frente, e de lado ocupa a lateral quase até a borda de trás, com uns 12 a 14% da altura de lente clara em cima e 6 a 8% embaixo; uma peça só, de y0 + 10 a y1 - 14 (115 mm), da fração 0,63 a 8 mm antes do fim. Substitui `ambar.lenteClaraMm`, `ambar.quina` e `ambar.lado`, que punham o âmbar na face da frente inteira e uma segunda peça na lateral */
    /* `interior` (decisão de 2026-12-03, "Pode mandar sim"): nas fotos reais 80 a 82 o pisca é oco, e pelas lentes vê-se a caixa de dentro; o fundo fica `fundoMm` atrás da pele, com o refletor nele, uma peça âmbar de dentro na metade de baixo da face e a lâmpada; a lente clara fica sem a máscara prateada que a tapava, e os prismas da `lenteFarol` vão de 0,12 a 0,22, para a grade de quadradinhos das fotos aparecer (com a `lanternaRe`, de prismas a 0,48, a lente lia branca e opaca e escondia a caixa), e o âmbar de fora fica mais fino (de 3,2 a 0,5 mm pela normal, era a -4) e translúcido */
    seta: { x0: 704, y0: 637.3, y1: 776.7, zFrente: 1910, lado: { comprimentoMm: 102, recuoDaPeleMm: 3.5, raioCimaMm: 26, raioBaixoMm: 21, folgaMm: 2 }, ambar: { molduraMm: 0.5, cantos: { trasCima: 28, trasBaixo: 20, frenteCima: 14, frenteBaixo: 14 }, ponta: { inicioFracao: 0.45, cimaMm: 14, baixoMm: 10, fimMm: 8, raioFrenteMm: 8 } }, interior: { fundoMm: 14, assentoU: 0.06, ambarDeDentro: { u: [0.05, 0.5], baixoMm: 8, cimaMm: 10, recuoMm: 5 }, lampada: { u: 0.4, ladoMm: 16, alturaMm: 10 } } },
    /* `avanco`: o pisca, o farol e a grade andam `mm` para a frente, para a face da lataria abaixo do pisca, vista de lado, ficar rente a ele, como na foto (decisão de 2026-12-03); de lado a lataria em y 600 a 632 ficava 13,5 mm à frente do pisca em x 700 e 12 em x 720. A face do pisca anda o que a pele da chapa em x0 deixa, `seta.lado.recuoDaPeleMm` mais `margemMm` atrás dela, porque o caminho do pisca dobra o canto pela pele: embaixo isso dá 11,8 mm, no meio os 13, e em cima, onde a pele dobra para o lábio, uns 4; o farol e a grade andam, em cada altura, o mesmo que o pisca, e o fundo da grade o que ela anda no topo */
    avanco: { mm: 13, margemMm: 0.5 },
    placa: { larg: 356, alt: 120, yCentro: 394, z0: 1964, z1: 1980 },
    neblina: { xCentro: 510, yCentro: 332, larg: 158, alt: 44, z0: 1934, z1: 1968 },
  },
  /* o quebra-vento: o vidro triangular da frente da janela ocupa o triângulo inteiro entre a coluna, a borda de baixo e o poste, com uma moldura de borracha de `molduraMm` (a largura da borracha do vidro da porta) na frente e embaixo e o poste de `largura` atrás, com o centro `atrasDoCantoMm` atrás do canto de baixo da frente; na foto de lado, num recorte ampliado 8 vezes, o poste tem uns 26 mm e fica uns 419 mm atrás do canto (41% da borda de baixo da janela) e sobe até a borda de cima, em uns 1.290 mm; a borda da frente da moldura segue a do vidro em `amostras` pontos (a reta e o arco do canto). A primeira versão desta rodada tinha o poste 190 mm atrás do canto e a moldura de 14 mm, lidos errado na foto (o que ficava a 190 mm era o espelho interno, visto pelo vidro), e a pessoa a reprovou como pequena e grossa */
  /* `espessura`: a moldura vai de `foraMm` por fora a `dentroMm` por dentro da face de fora do vidro, que é a pele da porta em cada ponto (o vidro tem uns 9 mm), e as bordas dela seguem as do vidro, com o canto de baixo da frente no arco de r 18 do vão; até 2026-11-30 ela seguia um plano que só dependia de y, e ficava 10 mm fora do vidro no canto de baixo, com o vidro 2 mm por cima dela no topo do poste */
  quebraVento: { dentroDoVaoMm: 3.5, atrasDoCantoMm: 419, largura: 24, molduraMm: 9, amostras: 24, espessura: { foraMm: 4, dentroMm: 9 } },
  /* o retrovisor fica no canto de baixo da frente do triângulo do quebra-vento, como na foto de lado, e centrado na base, como a pessoa pediu em 2026-11-30: a base é a placa preta por dentro da moldura do quebra-vento, com o canto de baixo da frente no arco do vão (r 18 do vidro; a borda dela é a de dentro da moldura, r 5,5) e a borda de trás reta, `base.atrasDoCantoMm` atrás do canto de baixo da frente do vidro, sobre o vidro, de `assentoMm` a `foraMm` por fora dele; o pé do pedestal fica no centróide da base e entra `pedestalEntraMm` nela, e o centro da concha, onde ele entra, fica no z do pé. Com 140 mm o anel do pé do pedestal fica 2,5 mm por dentro da borda da base (com 130, 0,3 mm), o nariz da concha 77 mm atrás do canto (na foto, 57,6; antes, 74) e a concha de 2,6 a 90,8 mm acima da borda de baixo do vidro (na foto, de 12,8 a 111; antes, de 22,4 a 110,4): centrada na base, ela desceu 20 mm e ficou uns 20 mm mais atrás e uns 10 a 20 mm mais baixa que na foto. Com `concha.sobeMm` 20, medida na malha, a base da concha fica 19,2 mm acima da borda de baixo da janela (foto: 12,8; centrada, 0,8 abaixo), o topo 107,2 (foto: 111) e o nariz 78 mm atrás do canto (foto: 57,6) */
  /* a pessoa decidiu em 2026-11-30 que o pé continua no centróide da base e a concha sobe `concha.sobeMm` sobre o pedestal, que passa a subir em linha reta do pé até ela: centrada, a base da concha ficava 0,8 mm abaixo da borda de baixo da janela, medida na malha (na foto, 12,8 acima) */
  retrovisor: { base: { atrasDoCantoMm: 140, assentoMm: 0.3, foraMm: 3, pedestalEntraMm: 1.5 }, concha: { sobeMm: 20 } },
  /* a calha preta: da coluna do para-brisa, na altura do retrovisor, até o começo do canto de trás do teto; 26 mm de largura (era 16), uns 20 mm vistos de lado, como a borracha da beira do teto na foto (uns 21 mm); pontos (x, y, z) sobre a pele, vistos de fora e de cima a 45 graus, e os do teto 4 mm abaixo dos de antes, para a tira de fora ficar com os 7 a 10 mm de antes */
  calhaTeto: {
    vista: [1, 1, 0], largura: 26, altura: 6, chanfro: 2, deslocamentoMm: -2, suavizarNormal: 3,
    /* a parte da frente: da altura do retrovisor (`yDe`) a z `zAte`, paralela ao vão da porta (a frente dele, o canto de r `aberturas.porta.raioCanto` e o topo), `afastamentoMm` para fora dele, vista de lado, posta na pele um ponto a cada `passoMm` (`pontosDaCalha` em `receita/coluna.js`); antes subia da altura 1.090, recuada da borda do para-brisa, e fazia o canto pelos pontos da tabela; `pontos` atrás de `zAte` seguem a beira do teto */
    coluna: { yDe: 1010, afastamentoMm: 22, passoMm: 20, zAte: -150 },
    pontos: [[604, 1341, 300], [604, 1357, 100], [604, 1362, -300], [604, 1361, -700], [604, 1360, -1100], [604, 1357, -1400]],
  },
  /* o bagageiro, como nas fotos: em cada lado (x ±440) uma moldura de tubo com o trilho de cima 103 mm acima do teto e as pontas descendo em diagonal até os pés, um poste no meio, e entre os lados três travessas e quatro ripas longitudinais por cima delas, uns 40 mm abaixo do topo do trilho, como as barras de dentro que a foto de lado mostra sob ele; as posições em z saem da foto de lado pela comparação (`comparar-lado.json`, itens F6-B), cada uma a leitura ortográfica corrigida pelo meio da faixa de perspectiva (câmera de 8 a 25 m), porque o bagageiro fica entre o plano das rodas e o centro do carro: o pé da frente em z -164 (perto do meio da porta; era a barra a z 190), o fim do trilho em -1.258,5 e o pé de trás em -1.386 (era -1.230) */
  bagageiroTeto: {
    x: 440,
    trilho: { zFrente: -322, zTras: -1258.5, alturaMm: 103, largura: 24, altura: 22, chanfro: 4, raioCanto: 40 },
    pes: { zFrente: -164, zMeio: -773, zTras: -1386, comp: 36, embutirMm: 4 },
    travessas: { z: [-322, -773, -1258.5], abaixoMm: 52, largura: 22, altura: 14 },
    ripas: { x: [-264, -88, 88, 264], largura: 30, altura: 10 },
  },
  traseiraPecas: {
    /* as faixas da lente da lanterna, em y, lidas na foto de lado (perfil de cor junto da borda de trás, x 1.214 da foto, a 3,2 mm/px e do centro da roda de trás): a base em 613 (era 588), o topo da faixa de baixo (ré e freio) em 691 (era 677), o da do meio (freio) em 777 (era 792), o sulco entre as duas âmbar em 833 a 839, na altura do vinco da lateral (era 852 a 858), e o topo em 903, como antes; a lente tinha 315 mm de altura, contra 290 na foto (item (5) do pedido de 2026-12-02); a carcaça preta continua de 586, e entre o topo do para-choque (599) e a base da lente ela aparece escura, como a faixa escura de uns 13 mm da foto */
    lanterna: { faixas: { base: 613, reTopo: 691, freioTopo: 777, sulco: [833, 839], topo: 903 } },
    /* a região da placa, de cima para baixo: a faixa preta de lanterna a lanterna (y 888 a 904, o topo das lanternas), o puxador largo de pontas redondas pendurado nela
       (y 866 a 904), que é a borda de cima do rebaixo; o rebaixo em trapézio mais estreito embaixo (y 708 a 870), com a placa na metade de cima das lanternas (y 733 a 853),
       e a fechadura retangular logo abaixo do rebaixo (y 659 a 693); tudo isso sobe 58 mm e acompanha a face de trás inclinada 5 graus (a foto de lado tem a lanterna 55 a 72 mm mais alta) */
    placa: { larg: 420, alt: 120, yCentro: 793, z0: -1899.2, z1: -1881.2 },
    rebaixo: { y0: 708, y1: 870, meiaLarg0: 300, meiaLarg1: 350, raio: 14 },
    /* tira atrás da fenda de 4 mm (chapa até y 582, tampa a partir de y 586): cobre a fenda em x ±631 (de 8 mm abaixo da borda da chapa a 10 mm acima da tampa) e entra 1 mm na parede da chapa; fecha a vista pela fenda até 31 graus de cima */
    vedacaoTampa: { meiaLarg: 629, y0: 558.2, y1: 568, z0: -1850.3, z1: -1796.3 },
    /* o fundo do puxador em z -1889,5 (era -1870,2, que atravessava a tampa de 8 mm e saía 20 mm por dentro dela): a face de fora da tampa sob a faixa
       e o puxador fica entre z -1892 e -1895,8, e a de dentro entre -1883,9 e -1887,7, e o fundo entra de 2,5 a 6,3 mm sem chegar à face de dentro
       (decisão da pessoa de 2026-12-06, medida por raios em z na malha) */
    puxador: { meiaLarg: 372, y0: 866, y1: 904, raioPonta: 16, faixaMeiaLarg: 652, faixaY0: 888, z0: -1898.2, z1: -1889.5, bisel: 2 },
    fechadura: { larg: 74, alt: 34, yCentro: 676, z0: -1883.8, z1: -1863.8, chanfro: 4 },
    /* o tubo nasce dentro do para-choque (z1, o pivô), 8 mm acima da base dele (y 322, era 358 com a base em 350), e sai por baixo dele, 14 graus para baixo, até z -2085 */
    escapamento: { x: 540, y: 322, raio: 26, z0: -1980, z1: -1862, graus: 14 },
  },
};

export const MATERIAIS = {
  /* cinza-grafite escuro com um toque violeta, ajustado contra a porta da foto de lado (2026-12-02: matiz 240, saturação 0,036, luminância 0,249 na foto; era #585c61, que na bancada dava matiz 200 e luminância 0,302), com a aspereza baixa que deixa o reflexo nítido nas dobras; só a cor e os valores que o material já tem */
  lataria: { cor: '#4e4f56', metalicidade: 0.3, aspereza: 0.2 },
  plasticoFosco: { cor: '#1b1e22', metalicidade: 0.05, aspereza: 0.8 },
  plasticoPreto: { cor: '#22262b', metalicidade: 0.05, aspereza: 0.72 },
  frisoClaro: { cor: '#b8bec6', metalicidade: 0.55, aspereza: 0.35 },
  /* a parte clara do farol e do pisca contra a foto de frente (decisão de 2026-12-02, item 7 da frente): só as cores mudaram, da lente (#eef5fb), da máscara prateada (#e4ecf4) e do refletor (#dce6f0) para cinzas neutros; o miolo da lente do farol, na vista de frente da bancada, foi de L* 61,5 a 53,1, contra 46,6 na foto, que a luz da bancada mostra uns 7 L* mais clara (a faixa da frente sob a grade: 30,3 no modelo e 23,1 na foto) */
  /* o farol e o pisca contra a foto de frente (decisão de 2026-12-03, "Sim aprovado"): a cor da lente fica a aprovada em 2026-12-02; o vidro passa a transmitir (`transmissao` 0,85, com tom quase branco), e o refletor e a máscara, de espelho escuro (metalicidade 0,96 e 0,85, aspereza 0,06 e 0,10), a prata clara e acetinada (0,7, 0,22 e 0,2, cor #d6d5d2 e #d8d7d4); no miolo do farol, na vista de frente da bancada, o L* foi de 53,3 com desvio de 5,8 (do p5 ao p95, 48 a 62) a 56,6 com desvio de 14,7 (41 a 93), contra 47 com desvio de 14,3 (27 a 75) na foto, que a luz da bancada mostra uns 7 L* mais clara. O âmbar passa a transmitir (0,6) e fica mais claro e amarelado: L* de 55,8 a 65,1, croma de 53,7 a 57,0 e matiz de 69,8 a 63,6, contra 58,2, 47,3 e 62,4 na foto (o croma fica uns 10 acima: mais claro e menos saturado ele lia rosado) */
  /* os frisos (decisão de 2026-12-03, "Sim aprovado"): o vidro do farol tem, além das estrias em pé da malha, o relevo de prismas fino (2,5 mm, intensidade 0,18), que marca as linhas em pé e as deitadas da foto; o âmbar, prismas de 4 mm a 0,3, a grade de frisos deitados e em pé da foto de frente; com 3,5 mm a 0,5 e 4,5 mm a 0,55 o vidro lia como vidro martelado em pontas de diamante. O desvio do L* do âmbar foi de 2,9 a 4,4 (foto 9,1), e o do miolo do farol ficou em 14,8 (foto 14,3) */
  /* o pisca visto de frente, que a pessoa achou estranho depois do âmbar em duas peças (2026-12-03): na foto o âmbar é mais amarelado, translúcido e claro, e os frisos são linhas finas, quase planas; o âmbar passou a transmitir 0,8 (era 0,6), com emissivo 0,2 (era 0,12) e cor #f6a24a (era #ea8644), e o relevo a prismas de 2,5 mm a 0,12 (era 4 mm a 0,3); na vista de frente da bancada o âmbar foi a L* 68,8, croma 56,7 e matiz 73,6 (antes 65,1, 57,0 e 63,6; foto 58,2, 47,3 e 62,4, com a bancada uns 7 L* mais clara) */
  /* o âmbar contra as fotos reais de 2026-12-03 (fora do repositório), que a pessoa achou "clara e amarelada demais, puxando para pêssego": laranja forte e saturado, L* 54 a 57, croma 64 a 68 e matiz 61 a 63 nas fotos de três quartos e de lado; o âmbar passou a #e86a00 (era #f6a24a), com transmissão 0,35 (era 0,8), opacidade 0,85 e emissivo 0,1 (era 0,2); na vista de lado da bancada, isolado, foi de L* 66,6, croma 57,7 e matiz 71,9 a 63,6, 76,1 e 60,5, com a bancada uns 7 L* mais clara que a foto */
  /* o vidro pelas fotos reais de 2026-12-03 (fora do repositório): cristal transparente, com os frisos em pé finos e bem marcados no farol e a grade fina no pisca; a cor foi de #aaa9a7 (a aprovada contra a imagem gerada por IA, que agora vale só como caráter da forma) a #e4e4e1, a transmissão de 0,85 a 0,9 e os prismas de 0,18 a 0,12, para os frisos em pé da malha do farol, mais fundos, pesarem mais que a grade */
  lenteFarol: {
    cor: '#e4e4e1', metalicidade: 0.0, aspereza: 0.02, mistura: 'transparente', opacidade: 0.32,
    verniz: 1.0, asperezaDoVerniz: 0.01, indiceDeRefracao: 1.52, transmissao: 0.9, tomDoVidro: '#f6f6f4',
    relevo: { tipo: 'prismas', escala: 2.5, intensidade: 0.22, projecao: 'caixa' },
  },
  lenteNeblina: {
    cor: '#e8f0f6', metalicidade: 0.02, aspereza: 0.04, mistura: 'transparente', opacidade: 0.34,
    verniz: 0.98, asperezaDoVerniz: 0.02, indiceDeRefracao: 1.52,
  },
  setaAmbar: {
    cor: '#e86a00', metalicidade: 0.0, aspereza: 0.03, mistura: 'transparente', opacidade: 0.6, emissivo: 0.1,
    verniz: 1.0, asperezaDoVerniz: 0.02, indiceDeRefracao: 1.49, transmissao: 0.6, tomDoVidro: '#e87000',
    relevo: { tipo: 'prismas', escala: 2.5, intensidade: 0.12, projecao: 'caixa' },
  },
  mascaraPrataFarol: { cor: '#d8d7d4', metalicidade: 0.7, aspereza: 0.2, verniz: 0.90 },
  refletorFarol: { cor: '#d6d5d2', metalicidade: 0.7, aspereza: 0.22 },
  refletorNucleo: { cor: '#f4f8fc', metalicidade: 0.96, aspereza: 0.05 },
  calotaLampada: { cor: '#c9ced3', metalicidade: 0.90, aspereza: 0.14 },
  /* a moldura do farol e a do pisca, no cinza-bege da foto de frente (decisão de 2026-12-03, item 1): era #b4bec8, que na vista de frente da bancada dava L* 80,9 azulado (matiz 205); ficou em 48,6, matiz 67 e saturação 0,028, contra 38 a 43 na foto (matiz 55 a 59, 0,03), que a luz da bancada mostra uns 7 L* mais clara; só a cor mudou */
  /* a moldura clara pelas fotos reais de 2026-12-03 (fora do repositório): na foto de três quartos a moldura de baixo do farol mede uns rgb 150, 155, 153 (L* 63), e não o cinza-bege escuro (L* 38 a 43) lido na imagem gerada por IA; a cor foi de #6b6a65 a #a09f9a */
  bordaVidroFarol: { cor: '#a09f9a', metalicidade: 0.30, aspereza: 0.16, verniz: 0.92 },
  lanternaRe: {
    cor: '#e6ecf2', metalicidade: 0.04, aspereza: 0.10,
    verniz: 0.95, asperezaDoVerniz: 0.04, transmissao: 0.66, tomDoVidro: '#dfe6ee', indiceDeRefracao: 1.49,
    relevo: { tipo: 'prismas', escala: 2.8, intensidade: 0.48, projecao: 'caixa' },
  },
  lanternaFreio: {
    cor: '#9c0c14', metalicidade: 0.04, aspereza: 0.08,
    verniz: 0.96, asperezaDoVerniz: 0.03, transmissao: 0.60, tomDoVidro: '#b80c16', indiceDeRefracao: 1.49,
    relevo: { tipo: 'prismas', escala: 3.0, intensidade: 0.45, projecao: 'caixa' },
  },
  lanternaSeta: {
    cor: '#e27806', metalicidade: 0.04, aspereza: 0.08,
    verniz: 0.96, asperezaDoVerniz: 0.03, transmissao: 0.62, tomDoVidro: '#ee8208', indiceDeRefracao: 1.49,
    relevo: { tipo: 'prismas', escala: 3.0, intensidade: 0.45, projecao: 'caixa' },
  },
  lanternaSulco: {
    cor: '#3a1b04', metalicidade: 0.06, aspereza: 0.35, verniz: 0.6, asperezaDoVerniz: 0.12,
  },
  refletorLanterna: { cor: '#cfd6de', metalicidade: 0.92, aspereza: 0.14 },
  placa: { cor: '#e8eaed', metalicidade: 0.1, aspereza: 0.35 },
  escapamento: { cor: '#8c929a', metalicidade: 0.75, aspereza: 0.3 },
  borrachaVidro: { cor: '#181b1f', metalicidade: 0.03, aspereza: 0.85 },
  espelhoRetrovisor: { cor: '#dce6ee', metalicidade: 0.98, aspereza: 0.04 },
  vidroAutomotivo: {
    cor: '#8cb4ae', metalicidade: 0.04, aspereza: 0.03, mistura: 'transparente', opacidade: 0.28,
    verniz: 1.0, asperezaDoVerniz: 0.015, indiceDeRefracao: 1.52,
  },
};

export function derivar(T) {
  const { rede, zs } = derivarChapa(T);
  const varridos = derivarParachoques(T);
  const capo = derivarCapo(T);
  const forros = derivarForros(T);
  return { rede, zs, varridos, capo, forros };
}

export const ALIASES = [...ALIASES_FRENTE_TRASEIRA];

export function gerarPassos(T) {
  const { rede, varridos, capo, forros } = derivar(T);
  const { medidas: _, cantos: cantosChapa, ...passoRede } = rede.passo;

  let nid = 16;
  const proxId = () => { const atual = nid; nid += 1; return atual; };

  const passoPele = ['subdivisao', { origemId: 1, ...passoRede, cantos: cantosChapa, borda: 'cantos', niveis: T.chapa.niveis, espessura: m(T.chapa.espessura), costuraExata: true }];
  /* os contornos do vidro e do vão da porta, com a frente paralela à borda do para-brisa posta na pele */
  const pele = peleDaChapa(T, passoPele, rede.pontos);
  const porta = contornosDaPorta(T, pele);
  /* a tampa e o vidro traseiro na traseira inclinada: a aresta de cima da tampa no z que a chapa deriva, e os y e z nulos completados na pele; a vista do vidro traseiro é a normal da reta da traseira (a borda de trás do vidro lateral, de lado) */
  const zAresta = derivarChapa(T).traseira.zArestaDaTampa;
  const contornoTampa = naPeleDeTras(pele, T.aberturas.tampaTraseira.map(([x, y, z, r]) => [x, y, z === null ? +zAresta.toFixed(1) : z, r]));
  const [, , cimaLat, baixoLat] = T.vidros.lateralTraseiro;
  const angTras = Math.atan2(cimaLat[0] - baixoLat[0], cimaLat[1] - baixoLat[1]);
  const vistaTraseiro = T.vidros.traseiroVista ?? [0, +Math.sin(angTras).toFixed(4), -(+Math.cos(angTras).toFixed(4))];
  const contornoTraseiro = naPeleDeTras(pele, T.vidros.traseiro);

  const vaoCapo = passoVaoCapoNaChapa(T, proxId, { op: 'aberturaPorContorno', id: 15 }, recortesDoPiscaNaChapa(T, proxId));
  const selFinal = { origem: vaoCapo.origem };

  const rb = T.traseiraPecas.rebaixo;
  const rebaixoPlaca = rebaixoPorContorno({
    corpo: { origem: { op: 'aberturaPorContorno', id: 14 } },
    vista: 'z',
    sentido: '-',
    profundidade: 5.5,
    centroDaVista: -1873.2,
    comprimento: 600,
    contorno: contornoComFilete([
      [-rb.meiaLarg0, rb.y0, rb.raio],
      [rb.meiaLarg0, rb.y0, rb.raio],
      [rb.meiaLarg1, rb.y1, rb.raio],
      [-rb.meiaLarg1, rb.y1, rb.raio],
    ]),
    ids: { copia: proxId(), prisma: proxId(), ferramenta: proxId(), subtrair: proxId() },
  });

  /* borrachas de vedação (friso nativo sobre cada aberturaPorContorno) + vidros translúcidos (lente: true) */
  const perfBorracha = { retangulo: { largura: m(22), profundidade: m(9), centro: [0, m(-1.5)], cantos: m(2) } };
  const perfBorrachaPorta = { retangulo: { largura: m(9), profundidade: m(8.5), centro: [0, m(-1.5)], cantos: m(2) } };
  /* a borracha do vidro lateral traseiro é fina como a do vidro da porta (era a de 22 mm do para-brisa); com ela o recuo do vidro fica em 3 mm, como na porta, para a borracha cobrir a fresta */
  const perfBorrachaLateral = perfBorrachaPorta;
  const idFrLat = proxId();
  const idFrPb = proxId();
  const idFrPd = proxId();
  const idFrPe = proxId();
  const idFrTr = proxId();
  const idVedTampa = proxId();
  const idVedPd = proxId();
  const idVedPe = proxId();
  /* vedação da fenda: borracha dentro da fenda de 4 mm, rente à pele e 6 mm para dentro, que fecha a vista do interior oco pela fenda (na coluna, com a porta recuada para a faixa ficar da largura da de cima, a fenda mostrava o fundo da cena como uma linha clara) */
  const perfVedacao = { retangulo: { largura: m(4), profundidade: m(6.2), centro: [m(-2.3), m(-2.9)] } };
  /* o vão da esquerda é aberto olhando de -x, e a borda corre no outro sentido: o perfil fica do outro lado da linha */
  const perfVedacaoEsq = { retangulo: { largura: m(4), profundidade: m(6.2), centro: [m(2.3), m(-2.9)] } };

  const passosChapa = [
    passoPele,
    /* recorta as duas portas como peças próprias (lente: true com recuoDaLente: 4 mm = fenda física real preservando 100% da curvatura da lataria) */
    ['aberturaPorContorno', { origemId: 6, chapa: { origem: { op: 'subdivisao', id: 1 } }, vista: 'x', sentido: '+', lente: true, recuoDaLente: m(4), segmentosArco: T.vidros.porta.segmentosArco, contorno: contornoComFilete(porta.porta) }],
    ['friso', { origemId: idVedPd, superficie: { op: 'aberturaPorContorno', id: 6 }, linha: { nome: 'vedacaoPortaDireita' }, perfil: perfVedacao }],
    ['aberturaPorContorno', { origemId: 7, chapa: { origem: { op: 'aberturaPorContorno', id: 6 } }, vista: 'x', sentido: '-', lente: true, recuoDaLente: m(4), segmentosArco: T.vidros.porta.segmentosArco, contorno: contornoComFilete(porta.porta) }],
    ['friso', { origemId: idVedPe, superficie: { op: 'aberturaPorContorno', id: 7 }, linha: { nome: 'vedacaoPortaEsquerda' }, perfil: perfVedacaoEsq }],
    /* abre os demais vãos na carroceria fixa (chapa) + recorta o porta-malas como peça separada (id: 10) */
    ['aberturaPorContorno', { origemId: 8, chapa: { origem: { op: 'aberturaPorContorno', id: 7 } }, vista: 'x', sentido: '+', simetria: 'x', lente: true, recuoDaLente: m(3), contorno: contornoComFilete(T.vidros.lateralTraseiro) }],
    ['aberturaPorContorno', { origemId: 9, chapa: { origem: { op: 'aberturaPorContorno', id: 8 } }, vista: T.vidros.paraBrisaVista, sentido: '+', lente: true, recuoDaLente: m(7), contorno: contornoComFilete(projetarVista(T.vidros.paraBrisaVista, T.vidros.paraBrisa)) }],
    /* gera a borracha do para-brisa logo após a abertura 9, antes de vaoCapo tocar as faces vizinhas */
    ['friso', { origemId: idFrPb, superficie: { op: 'aberturaPorContorno', id: 9 }, linha: { nome: 'borrachaParaBrisa' }, perfil: perfBorracha }],
    ['aberturaPorContorno', { origemId: 10, chapa: { origem: { op: 'aberturaPorContorno', id: 9 } }, vista: T.aberturas.tampaTraseiraVista, sentido: '+', lente: true, recuoDaLente: m(4), contorno: contornoComFilete(projetarVista(T.aberturas.tampaTraseiraVista, contornoTampa)) }],
    /* vedação da fenda da tampa: borracha dentro da fenda, rente à pele (0,2 mm acima dela) e 6 mm para dentro, ao longo da borda inteira do vão, que fecha a vista do interior oco pela fenda de 4 mm (de cima ela mostrava o fundo da cena) */
    ['friso', { origemId: idVedTampa, superficie: { op: 'aberturaPorContorno', id: 10 }, linha: { nome: 'vedacaoTampaTraseira' }, perfil: { retangulo: { largura: m(4), profundidade: m(6.2), centro: [m(-2.3), m(-2.9)] } } }],
    ['aberturaPorContorno', { origemId: 11, chapa: { origem: { op: 'aberturaPorContorno', id: 10 } }, vista: 'z', sentido: '-', simetria: 'x', contorno: contornoComFilete(T.aberturas.lanternaTraseira) }],
    ['aberturaPorContorno', { origemId: 15, chapa: { origem: { op: 'aberturaPorContorno', id: 11 } }, vista: 'x', sentido: '+', lente: true, recuoDaLente: m(2.5), contorno: contornoComFilete(T.aberturas.tampaTanque) }],
    ...vaoCapo.passos,
  ];

  /* abre o vão do vidro dentro de cada porta independente (quadro completo) + vidro traseiro e rebaixo da placa na tampaTraseira + portinhola do tanque */
  const passosPortas = [
    ['aberturaPorContorno', { origemId: 12, chapa: { origem: { op: 'aberturaPorContorno', id: 6, parte: 'lente' } }, vista: 'x', sentido: '+', lente: true, recuoDaLente: m(3), segmentosArco: T.vidros.porta.segmentosArco, contorno: contornoComFilete(porta.vidro) }],
    ['parte', { nome: 'portaDireita', material: 'lataria', sel: { origem: { op: 'aberturaPorContorno', id: 12 } } }],
    ['parte', { nome: 'portaDireita', material: 'vidroAutomotivo', sel: { origem: { op: 'aberturaPorContorno', id: 12, parte: 'lente' } } }],
    ['friso', { origemId: idFrPd, superficie: { op: 'aberturaPorContorno', id: 12 }, linha: { nome: 'borrachaPortaDireita' }, perfil: perfBorrachaPorta }],
    ['parte', { nome: 'portaDireita', material: 'borrachaVidro', sel: { origem: { op: 'friso', id: idFrPd } } }],

    /* vista [-1, 0, 0] tem exatamente u=+z, v=+y e eixo apontando para -x (fora da porta esquerda!), garantindo borda.fora na pele externa */
    ['aberturaPorContorno', { origemId: 13, chapa: { origem: { op: 'aberturaPorContorno', id: 7, parte: 'lente' } }, vista: [-1, 0, 0], sentido: '+', lente: true, recuoDaLente: m(3), segmentosArco: T.vidros.porta.segmentosArco, contorno: contornoComFilete(porta.vidro) }],
    ['parte', { nome: 'portaEsquerda', material: 'lataria', sel: { origem: { op: 'aberturaPorContorno', id: 13 } } }],
    ['parte', { nome: 'portaEsquerda', material: 'vidroAutomotivo', sel: { origem: { op: 'aberturaPorContorno', id: 13, parte: 'lente' } } }],
    ['friso', { origemId: idFrPe, superficie: { op: 'aberturaPorContorno', id: 13 }, linha: { nome: 'borrachaPortaEsquerda' }, perfil: perfBorrachaPorta }],
    ['parte', { nome: 'portaEsquerda', material: 'borrachaVidro', sel: { origem: { op: 'friso', id: idFrPe } } }],

    ['aberturaPorContorno', { origemId: 14, chapa: { origem: { op: 'aberturaPorContorno', id: 10, parte: 'lente' } }, vista: vistaTraseiro, lente: true, recuoDaLente: m(7), contorno: contornoComFilete(projetarVista(vistaTraseiro, contornoTraseiro)) }],
    ...rebaixoPlaca.passos,
    ['parte', { nome: 'tampaTraseira', material: 'lataria', sel: { origem: rebaixoPlaca.origem } }],
    ['parte', { nome: 'tampaTraseira', material: 'vidroAutomotivo', sel: { origem: { op: 'aberturaPorContorno', id: 14, parte: 'lente' } } }],
    ['friso', { origemId: idFrTr, superficie: { op: 'aberturaPorContorno', id: 14 }, linha: { nome: 'borrachaVidroTraseiro' }, perfil: perfBorracha }],
    ['parte', { nome: 'tampaTraseira', material: 'borrachaVidro', sel: { origem: { op: 'friso', id: idFrTr } } }],

    ['parte', { nome: 'tampaTanque', material: 'lataria', sel: { origem: { op: 'aberturaPorContorno', id: 15, parte: 'lente' } } }],

    /* vidros e borrachas fixos na carroceria (para-brisa e laterais traseiros) */
    ['parte', { nome: 'vidros', material: 'vidroAutomotivo', sel: { origem: { op: 'aberturaPorContorno', id: 8, parte: 'lente' } } }],
    ['parte', { nome: 'vidros', material: 'vidroAutomotivo', sel: { origem: { op: 'aberturaPorContorno', id: 9, parte: 'lente' } } }],
    ['friso', { origemId: idFrLat, superficie: { op: 'aberturaPorContorno', id: 8 }, linha: { nome: 'borrachaLateralTraseiro' }, perfil: perfBorrachaLateral }],
    ['parte', { nome: 'borrachaVidros', material: 'borrachaVidro', sel: { origem: { op: 'friso', id: idFrLat } } }],
    ['parte', { nome: 'borrachaVidros', material: 'borrachaVidro', sel: { origem: { op: 'friso', id: idFrPb } } }],
    ['parte', { nome: 'tampaTraseira', material: 'borrachaVidro', sel: { origem: { op: 'friso', id: idVedTampa } } }],
    ['parte', { nome: 'portaDireita', material: 'borrachaVidro', sel: { origem: { op: 'friso', id: idVedPd } } }],
    ['parte', { nome: 'portaEsquerda', material: 'borrachaVidro', sel: { origem: { op: 'friso', id: idVedPe } } }],
  ];

  const aliasesChapa = [];

  return [
    ...passosChapa,
    ['parte', { nome: 'chapa', sel: selFinal }],
    ['material', { usa: 'lataria', sel: selFinal }],
    ...passosPortas,
    ...passosCapo(capo, proxId),
    ...passosVedacaoDoCapo(T, capo, proxId),
    ...passosParachoques(T, varridos, proxId, passosChapa, rede.pontos, aliasesChapa),
    ...passosFrenteTraseira(T, proxId, pele),
    ...passosRodas(T, forros, proxId),
    ...passosAcabamentos(T, porta, proxId, pele),
    ...passosTeto(T, passosChapa, rede.pontos, proxId),
    ...passosRetrovisores(T, porta, proxId, pele),
  ];
}

export const CONTATOS = [
  { par: ['chapa', 'parachoqueDianteiro'], motivo: 'para-choque dianteiro envolve e apoia na chapa frontal e lateral, e a borda de baixo da chapa desce para dentro dele, coberta, até 16,6 mm (decisão da pessoa de 2026-12-06)', penetracaoMaxima: 0.0175 },
  { par: ['chapa', 'parachoqueTraseiro'], motivo: 'para-choque traseiro envolve e apoia na chapa traseira e lateral, e a borda de baixo da chapa entra pelo topo dele, coberta, até 11,3 mm (decisão da pessoa de 2026-12-06)', penetracaoMaxima: 0.012 },
  { par: ['chapa', 'forroDosArcos'], motivo: 'o forro preto de cada arco encosta na aba da chapa em volta do arco' },
  { par: ['chapa', 'frisoLateral'], motivo: 'friso lateral embute na chapa da lateral' },
  { par: ['chapa', 'saiaLateral'], motivo: 'a saia plástica de baixo embute na soleira da chapa, de um arco ao outro' },
  { par: ['chapa', 'calhaTeto'], motivo: 'a calha preta embute 2 mm na chapa, da coluna do para-brisa à beira do teto' },
  { par: ['chapa', 'bagageiroTeto'], motivo: 'os pés e os postes do bagageiro entram na chapa do teto (o centro do tubo 4 mm abaixo dela; no pé de trás, sobre o começo da curva da traseira, a ponta do tubo inclinado entra uns 9 mm) e o trilho, as travessas e as ripas correm erguidos sobre ela', penetracaoMaxima: 0.012 },
  { par: ['chapa', 'gradeFrontal'], motivo: 'fundo da grade encosta na borda interna do vão frontal' },
  { par: ['chapa', 'farol'], motivo: 'carcaça do farol encosta na borda interna do vão frontal' },
  { par: ['gradeFrontal', 'farol'], motivo: 'a grade frontal encosta na borda interna inclinada dos faróis' },
  { par: ['chapa', 'setaDianteira'], motivo: 'seta dianteira assenta no canto externo do vão frontal' },
  { par: ['parachoqueDianteiro', 'placaDianteira'], motivo: 'placa dianteira apoia na face frontal do para-choque, com a moldura preta de trás entrando 18 mm no corpo maciço dele (decisão da pessoa de 2026-12-06)', penetracaoMaxima: 0.019 },
  { par: ['parachoqueDianteiro', 'farolNeblina'], motivo: 'faróis de neblina embutem num nicho da saia inferior do para-choque dianteiro, com a caixa de trás 24 mm dentro do corpo maciço dele (decisão da pessoa de 2026-12-06)', penetracaoMaxima: 0.025 },
  { par: ['chapa', 'lanternaTraseira'], motivo: 'lanternas traseiras assentam nos vãos traseiros da chapa' },
  { par: ['chapa', 'borrachaVidros'], motivo: 'guarnições de borracha abraçam as bordas dos vãos do para-brisa e vidros laterais traseiros' },
  { par: ['borrachaVidros', 'vidros'], motivo: 'vidros fixos assentam dentro das guarnições de borracha preta' },
  { par: ['portaDireita', 'retrovisorDireito'], motivo: 'a base do retrovisor direito assenta no vidro do quebra-vento, por dentro da moldura dele, no canto de baixo da frente da janela da porta direita' },
  { par: ['portaEsquerda', 'retrovisorEsquerdo'], motivo: 'a base do retrovisor esquerdo assenta no vidro do quebra-vento, por dentro da moldura dele, no canto de baixo da frente da janela da porta esquerda' },
  { par: ['parachoqueTraseiro', 'lanternaTraseira'], motivo: 'o topo do para-choque, mais alto sob as lanternas, encosta na base delas e entra 15 mm na carcaça', penetracaoMaxima: 0.016 },
  { par: ['parachoqueTraseiro', 'escapamento'], motivo: 'o tubo do escapamento nasce dentro do para-choque e sai por baixo dele, inclinado para baixo', penetracaoMaxima: 0.05 },
  { par: ['tampaTraseira', 'placaTraseira'], motivo: 'placa traseira assenta no fundo do rebaixo da tampa traseira e entra 3,4 mm nele (decisão da pessoa de 2026-12-06)', penetracaoMaxima: 0.0036 },
  { par: ['tampaTraseira', 'puxadorTampa'], motivo: 'faixa e puxador apoiam na tampa traseira, o puxador na borda de cima do rebaixo da placa' },
  { par: ['tampaTraseira', 'fechaduraTampa'], motivo: 'fechadura embute na tampa traseira abaixo do rebaixo da placa e atravessa a chapa dela, como o miolo de uma fechadura real, até 4,6 mm (decisão da pessoa de 2026-12-06)', penetracaoMaxima: 0.005 },
];

/* A borda livre da soleira: o fundo da carroceria é aberto, e a volta de borda livre da gaiola da chapa que passa pela soleira é a borda
   dele. A gaiola é a metade de x positivo (simetria em x): a volta dela tem a costura no plano x 0 e a borda de baixo; o vão é a borda de
   baixo, de um ponto do plano ao outro, e a simetria a fecha com a metade espelhada. */
export function bordaDaSoleira(rede) {
  const { vertices, faces } = rede.passo;
  const indice = new Map(vertices.map((n, i) => [n, i]));
  const volta = bordasLivresDaGaiola({ faces: faces.map((f) => f.map((n) => indice.get(n))) })
    .find((b) => b.arestas.some((e) => vertices[e.a] === 'e0_soleira'));
  if (!volta) throw new Error('bordaDaSoleira: nenhuma volta de borda livre da chapa passa por e0_soleira');
  const nomes = volta.arestas.map((e) => vertices[e.a]);
  const noPlano = nomes.map((n) => Math.abs(rede.pontos[n][0]) < 1e-9);
  const inicios = nomes.map((_, k) => k).filter((k) => !noPlano[k] && noPlano[(k - 1 + nomes.length) % nomes.length]);
  if (inicios.length !== 1) throw new Error(`bordaDaSoleira: a volta da soleira tem ${inicios.length} trechos fora do plano de simetria; esperado um`);
  const borda = [nomes[(inicios[0] - 1 + nomes.length) % nomes.length]];
  for (let k = inicios[0]; !noPlano[k % nomes.length]; k += 1) borda.push(nomes[k % nomes.length]);
  const fim = nomes[(inicios[0] + borda.length - 1) % nomes.length];
  borda.push(fim);
  return borda;
}

export const PONTOS = [
  { nome: 'nariz', parte: 'chapa', medida: 'maximo', em: [835, 1390, 1935], toleranciaMm: 20 },
  { nome: 'fundo-traseiro', parte: 'chapa', medida: 'minimo', em: [-835, 255, -1940], toleranciaMm: 20 },
];

const receita = {
  meta: { nome: 'carro-quadrado/lataria', desc: 'Lataria, capô, frente, traseira, para-choques e friso lateral da perua quadrada' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS,
  get TOPO() {
    const d = derivar(this.PARAMS);
    return {
      origem: 'centro do carro no chão: x para a direita, y para cima, frente em +z',
      ...d.rede.pontos,
      ...d.capo.rede.pontos,
      ...d.varridos.pcD.pontos,
      ...d.varridos.pcDFriso.pontos,
      ...d.varridos.pcT.pontos,
      ...d.varridos.pcTFrisoD.pontos,
      ...d.varridos.pcTFrisoM.pontos,
      ...d.varridos.pcTFrisoE.pontos,
      ...Object.assign({}, ...Object.values(d.forros).map((f) => f.pontos)),
    };
  },
  PLANO: {
    objeto: 'Lataria, capô separado, frente, traseira, para-choques e friso lateral da perua quadrada (3962 x 1670 x 1390 mm)',
    referencias: [
      '../../referencias/frontal.prancha.svg',
      '../../referencias/lateral.prancha.svg',
      '../../referencias/superior.prancha.svg',
      '../../referencias/traseira.prancha.svg',
    ],
    escala: { medida: 'comprimento total da lataria, do para-choque de trás ao da frente, de z -1980,5 a +1981,5 mm', milimetros: 3962 },
    partes: [
      { nome: 'chapa', forma: 'Casco contínuo com arcos de roda, vãos das portas, vãos dos vidros, vão do capô, vão frontal e vãos das lanternas', tecnica: 'Subdivisão de gaiolaPorRede com furoPassante, aberturaPorContorno e subtrair' },
      { nome: 'portaDireita', forma: 'Porta direita de quadro completo recortada da chapa com fenda física de 4 mm, friso lateral e maçaneta', tecnica: 'lente de aberturaPorContorno (+x, recuoDaLente 4 mm) com vão do vidro recortado, friso conformado e maçaneta' },
      { nome: 'portaEsquerda', forma: 'Porta esquerda de quadro completo recortada da chapa com fenda física de 4 mm, friso lateral e maçaneta', tecnica: 'lente de aberturaPorContorno (-x, recuoDaLente 4 mm) com vão do vidro recortado, friso conformado e maçaneta' },
      { nome: 'tampaTraseira', forma: 'Tampa traseira (porta-malas) separada com fenda física de 4 mm, vão do vidro traseiro e rebaixo trapezoidal da placa', tecnica: 'lente de aberturaPorContorno (-z, recuoDaLente 4 mm) com vão do vidro traseiro e rebaixoPorContorno da placa' },
      { nome: 'tampaTanque', forma: 'Portinhola real do tanque de combustível recortada na lateral traseira direita com cantos arredondados e fenda de 2,5 mm', tecnica: 'lente de aberturaPorContorno (+x, recuoDaLente 2,5 mm)' },
      { nome: 'borrachaVidros', forma: 'Guarnições de borracha preta fosca contornando o para-brisa e os vidros laterais traseiros', tecnica: 'friso nativo sobre aberturaPorContorno com perfil retangular arredondado' },
      { nome: 'vidros', forma: 'Para-brisa e vidros laterais traseiros translúcidos levemente esverdeados', tecnica: 'lente de aberturaPorContorno em material vidroAutomotivo' },
      { nome: 'retrovisorDireito', forma: 'Retrovisor direito: base de placa preta no canto de baixo da frente do quebra-vento, por dentro da moldura, com o canto no arco do vão e a borda de trás reta; pedestal reto do centróide da base até a concha oca, 20 mm acima do pé', tecnica: 'Malha paramétrica superelíptica em subdivisao + espelho recuado na cavidade' },
      { nome: 'retrovisorEsquerdo', forma: 'Retrovisor externo esquerdo espelhado: a mesma base no canto de baixo da frente do quebra-vento, por dentro da moldura, com o canto no arco do vão, o pé do pedestal centrado nela e a concha 20 mm acima dele', tecnica: 'Espelho em x do retrovisorDireito' },
      { nome: 'capo', forma: 'Capô como peça separada com dois vincos longitudinais, dobra frontal de lombada e 24 rasgos reais de respiro', tecnica: 'Subdivisão própria de gaiolaPorRede com espessura e subtrair dos rasgos de ventilação' },
      { nome: 'parachoqueDianteiro', forma: 'Corpo envolvente preto na frente com friso claro horizontal', tecnica: 'Subdivisão de gaiolaVarrida fechada contornando a frente até o arco dianteiro' },
      { nome: 'parachoqueTraseiro', forma: 'Faixa preta fina na traseira, alta sob as lanternas e com um degrau mais baixo entre elas, parte de baixo recolhida, cantos redondos até o arco, com filete claro perto do topo a volta toda', tecnica: 'Subdivisão de gaiolaVarrida fechada contornando a traseira até o arco traseiro, degrau subtraído por uma caixa e filete em três trechos' },
      { nome: 'forroDosArcos', forma: 'Forro preto de cada um dos quatro arcos: uma casca de revolução em volta do eixo da roda, só na metade de cima, entre o pneu e a aba da chapa, fechada por dentro por uma parede plana do forro até atrás do aro', tecnica: 'gaiolaVarrida fechada com trilho em arco em volta do eixo x, uma para a casca e outra para a parede' },
      { nome: 'rodas', forma: 'As quatro rodas do andaime (raio 290, largura 205 mm): pneu com ombro redondo, aro de prato rebaixado e calota', tecnica: 'lathe em x com três perfis por roda, em materiais da receita' },
      { nome: 'saiaLateral', forma: 'Faixa plástica preta na parte de baixo da lateral, entre os arcos, y 258 a 330, com as pontas cortadas pelos arcos', tecnica: 'conformarNaChapa em trilho sobre a soleira da chapa, com simetria em x, e subtrair pelo cilindro de cada arco' },
      { nome: 'frisoLateral', forma: 'Barras pretas laterais em y 515 entre os arcos', tecnica: 'conformarNaChapa em trilho sobre a chapa com simetria em x' },
      { nome: 'calhaTeto', forma: 'Calha preta de 26 mm que começa na coluna do para-brisa, na altura do retrovisor, faz o canto paralela ao vão da porta e corre pela beira do teto até o começo da dobra para a traseira', tecnica: 'conformarNaChapa em trilho sobre a chapa, com simetria em x, vista de fora e de cima a 45 graus' },
      { nome: 'bagageiroTeto', forma: 'Bagageiro preto em moldura: em cada lado um trilho 103 mm acima do teto, com as pontas em diagonal até os pés e um poste no meio, e entre os lados travessas e ripas longitudinais mais baixas, do meio da porta à traseira', tecnica: 'tubos de seção retangular chanfrada varridos por gaiolaVarrida (trilho com raio nos cantos), postos sobre a altura do teto tirada da pele' },
      { nome: 'gradeFrontal', forma: 'Caixa escura recuada com 7 lâminas horizontais no centro do vão frontal', tecnica: 'Subdivisão trapezoidal acompanhando a inclinação dos faróis' },
      { nome: 'farol', forma: 'Par de faróis trapezoidais com máscara prata, parábola refletora 3D e lente estriada vertical', tecnica: 'Subdivisão espelhada em x com lente transparente estriada' },
      { nome: 'setaDianteira', forma: 'Par de setas âmbar curvas nos cantos externos da frente com estrias horizontais', tecnica: 'Subdivisão curva envolvente espelhada em x' },
      { nome: 'placaDianteira', forma: 'Placa retangular clara com cantos arredondados apoiada no para-choque dianteiro', tecnica: 'Subdivisão com cantos arredondados e moldura preta fina' },
      { nome: 'farolNeblina', forma: 'Par de faróis de neblina trapezoidais com bacia refletora 3D e lente estriada', tecnica: 'Subdivisão trapezoidal espelhada em x' },
      { nome: 'lanternaTraseira', forma: 'Par de lanternas envolventes de faixas empilhadas nos cantos traseiros', tecnica: 'Subdivisão curva envolvente 3D com lentes prismáticas translúcidas' },
      { nome: 'placaTraseira', forma: 'Placa retangular clara de 420 por 120 mm no rebaixo da tampa traseira, na altura da metade de cima das lanternas', tecnica: 'chamferBox centrada em y 735' },
      { nome: 'puxadorTampa', forma: 'Faixa preta de lanterna a lanterna no topo das lanternas, com o puxador largo de pontas redondas pendurado nela, borda de cima do rebaixo da placa', tecnica: 'prisma de contorno arredondado com bisel, em subdivisao' },
      { nome: 'fechaduraTampa', forma: 'Peça preta retangular com o miolo da chave, logo abaixo do rebaixo da placa', tecnica: 'chamferBox com miolo de 12 lados' },
      { nome: 'escapamento', forma: 'Tubo metálico que sai por baixo do para-choque traseiro, inclinado 14 graus para baixo, no lado esquerdo', tecnica: 'Cilindro em z em x +540, girado em x a partir de dentro do para-choque' },
    ],
    criteriosDeReprovacao: [
      'Dimensões da chapa fora de 3962 x 1670 x 1390 mm além da tolerância',
      'Peças de frente, traseira, para-choques ou friso flutuando ou atravessando errado',
    ],
  },
  contatos: CONTATOS,
  ilhas: [
    { contem: 'portaDireita', motivo: 'porta direita é peça móvel separada com fenda física real de 4 mm em relação à carroceria' },
    { contem: 'portaEsquerda', motivo: 'porta esquerda é peça móvel separada com fenda física real de 4 mm em relação à carroceria' },
    { contem: 'tampaTraseira', motivo: 'tampa traseira é peça móvel separada com fenda física real de 4 mm em relação à carroceria' },
    { contem: 'tampaTanque', motivo: 'portinhola do tanque é peça móvel separada com fenda física real de 2,5 mm no lado direito' },
    { contem: 'rodas', motivo: 'as quatro rodas ficam dentro dos arcos, rente ao forro, e assentam no eixo e no chão, que são de outras peças' },
    { contem: 'capo', motivo: 'capô é peça móvel separada com fenda física real de 4 mm em relação à lataria' },
  ],
  PONTOS,
  get vaos() {
    return [
      { nome: 'vaoPortaDireita', superficie: { op: 'aberturaPorContorno', id: 6 }, frisos: ['vedacaoPortaDireita'] },
      { nome: 'vaoPortaEsquerda', superficie: { op: 'aberturaPorContorno', id: 7 }, frisos: ['vedacaoPortaEsquerda'] },
      { nome: 'vidroLateralTraseiro', superficie: { op: 'aberturaPorContorno', id: 8 }, frisos: ['borrachaLateralTraseiro'] },
      { nome: 'paraBrisa', superficie: { op: 'aberturaPorContorno', id: 9 }, frisos: ['borrachaParaBrisa'] },
      { nome: 'vaoTampaTraseira', superficie: { op: 'aberturaPorContorno', id: 10 }, frisos: ['vedacaoTampaTraseira'] },
      { nome: 'vaoLanternaTraseira', superficie: { op: 'aberturaPorContorno', id: 11 }, semMoldura: { motivo: 'as lanternas traseiras fecham o vão diretamente' } },
      { nome: 'vidroPortaDireita', superficie: { op: 'aberturaPorContorno', id: 12 }, frisos: ['borrachaPortaDireita'] },
      { nome: 'vidroPortaEsquerda', superficie: { op: 'aberturaPorContorno', id: 13 }, frisos: ['borrachaPortaEsquerda'] },
      { nome: 'vidroTraseiro', superficie: { op: 'aberturaPorContorno', id: 14 }, frisos: ['borrachaVidroTraseiro'] },
      { nome: 'vaoTampaTanque', superficie: { op: 'aberturaPorContorno', id: 15 }, semMoldura: { motivo: 'a portinhola separada fecha o vão do tanque com fenda física real de 2,5 mm' } },
      { nome: 'fundoAberto', borda: bordaDaSoleira(derivar(this.PARAMS).rede), superficie: { op: 'subdivisao', id: 1 }, semMoldura: { motivo: 'o fundo da carroceria é aberto: a lataria é casca sem assoalho, e a borda livre da soleira, de um para-choque ao outro, fica sem moldura (decisão da pessoa de 2026-12-06)' } },
    ];
  },
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
