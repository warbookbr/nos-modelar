/* esqueleto.mjs — a tabela de medidas e os pontos nomeados do carro low poly de base, lidos pelas cinco folhas da
 * prancha (lateral, frontal, traseira, superior e a seção frontal pelo eixo dianteiro).
 *
 * A prancha é DERIVADA da tabela de medidas que a pessoa fixou em 2026-12-18 ("Vamos com suas medidas", seção
 * "Medidas fixadas pela pessoa" do ALINHAMENTO.md): divergiu, a tabela manda. A imagem lateral gerada por IA
 * (referencias/lateral.jpg) vale como caráter: dela vêm só as posições que a tabela não fixa, lidas em milímetro pela
 * calibração por rodas de tools/modelar/prancha/prancha-referencia.mjs (entre-eixos 2.420 entre as manchas de contato,
 * resíduo de -0,03% no comprimento e +0,14% na altura).
 *
 * Os nomes são os do esqueleto do motor (docs/modelar/banco-de-provas/carro-lowpoly-base-2026-12-18/REVISAO-DO-MOTOR.md),
 * para o plano 2 tirar os parâmetros por conta direta (`parametrosDoMotor`).
 *
 * Referencial: y para cima com o chão em y = 0, frente em +z, origem no meio do entre-eixos (a convenção de
 * `criarAncoras` e de `paraMilimetros`), simétrico em x. x positivo é o lado esquerdo do carro (mão direita com y para
 * cima e z para a frente).
 */

/* ------------------------------------------------------------ tabela da pessoa, em mm */
export const M = {
  comprimento: 4000,
  altura: 1420,
  largura: 1650, // lataria nas portas, sem ombro
  entreEixos: 2420,
  balancoDianteiro: 730,
  balancoTraseiro: 850,
  diametroPneu: 620,
  alturaDaCintura: 910, // base das janelas laterais
  picoDoTeto: 30, // acima das bordas do para-brisa e do vidro traseiro
  inclinacaoDoParaBrisa: 40, // graus, em relação ao chão
  /* não fixadas pela pessoa: lidas na imagem (caráter) ou do padrão da revisão do motor */
  larguraPneu: 205, // padrão da revisão, 0,33 do diâmetro
  recuoDaRoda: 20, // padrão da revisão: a face de fora do pneu 20 mm para dentro da lataria
  alturaDaSoleira: 225, // imagem
  raioDoArco: 360, // imagem: a borda escura do arco 50 mm acima do pneu, sem o lábio
  salienciaDoOmbro: 60, // padrão da revisão, só para marcar a região; o carro de base não tem ombro
  alturaDoOmbro: 0.5, // padrão da revisão, do topo do arco à cintura
};

/* Calibração antes do traçado (skill, passo 2). */
if (M.balancoDianteiro + M.entreEixos + M.balancoTraseiro !== M.comprimento) throw new Error('balanços + entre-eixos ≠ comprimento');
export const zD = M.entreEixos / 2; // eixo dianteiro, 1210
export const zT = -M.entreEixos / 2; // eixo traseiro, -1210
export const zFrente = zD + M.balancoDianteiro; // 1940
export const zTras = zT - M.balancoTraseiro; // -2060
export const R = M.diametroPneu / 2; // 310
export const meiaLargura = M.largura / 2; // 825
export const xPneuFora = meiaLargura - M.recuoDaRoda; // 805
export const xPneuDentro = xPneuFora - M.larguraPneu; // 600
export const meiaBitola = (xPneuFora + xPneuDentro) / 2; // 702,5
if (!(meiaBitola + M.larguraPneu / 2 < meiaLargura)) throw new Error('o pneu passa da lataria sem ombro');
if (zD + M.raioDoArco >= zFrente || zT - M.raioDoArco <= zTras) throw new Error('arco fora do balanço');
if (M.raioDoArco <= R) throw new Error('arco menor que o pneu');

/* Alturas da estufa: as bordas do para-brisa e do vidro traseiro no teto ficam 30 mm abaixo do pico. */
export const yBordaDoTeto = M.altura - M.picoDoTeto; // 1390
export const yTopoDoArco = R + M.raioDoArco; // 670
export const yTopoDoOmbro = yTopoDoArco + M.alturaDoOmbro * (M.alturaDaCintura - yTopoDoArco); // 790
export const raioDoOmbro = yTopoDoOmbro - R; // 480
export const xOmbro = meiaLargura + M.salienciaDoOmbro; // 885
/* O pé do ombro na lateral: a altura do fundo da porta, a mais baixa em que o arco de raio 480 fica dentro da silhueta
   nas duas pontas (atrás, o fundo do balanço sobe para 272 mm na ponta do ombro). */
export const Y_PE_DO_OMBRO = 290;

/* ------------------------------------------------------------ pontos nomeados, em [z, y] na lateral */
/* A estufa sobe em três faces de cada lado: a rampa do vidro (para-brisa ou vidro traseiro), a aba chanfrada do teto e a
   face do teto até o pico. As bordas do teto (fim das abas) ficam em 1390, 30 mm abaixo do pico, como manda a tabela; as
   rampas param 55 mm abaixo delas, em 1335, onde a imagem põe o topo dos vidros sob a aba. A aba tem a inclinação da
   imagem (39 mm para trás a cada 48 mm de altura na frente, 34 a cada 44 atrás). */
export const yTopoDosVidros = 1335;
const tanPB = Math.tan((M.inclinacaoDoParaBrisa * Math.PI) / 180);
const basePB = [860, 930]; // imagem: o pé do para-brisa no capô
const topoPB = [Math.round(basePB[0] - (yTopoDosVidros - basePB[1]) / tanPB), yTopoDosVidros]; // rampa a 40° da tabela: z 377
const baseTampa = [-1410, 990]; // imagem: pé do vidro traseiro, onde a estufa acaba e a tampa do porta-malas começa
const topoTras = [Math.round(baseTampa[0] + ((yTopoDosVidros - baseTampa[1]) * 383) / 334), yTopoDosVidros]; // rampa da imagem (41°)
const aba = (p, dzPorDy) => [Math.round(p[0] + (yBordaDoTeto - p[1]) * dzPorDy), yBordaDoTeto];
export const P = {
  pontaDianteira: [zFrente, 465], // face do para-choque dianteiro
  nariz: [1873, 745], // canto de cima da frente, onde o capô começa, na mesma vertical da face do farol
  basePB,
  topoPB, // topo da rampa do para-brisa, sob a aba do teto
  bordaDoTetoDianteira: aba(topoPB, -39 / 48), // fim da aba da frente, começo da face do teto
  bordaDoTetoTraseira: aba(topoTras, 34 / 44), // fim da aba de trás
  topoTras, // topo da rampa do vidro traseiro, sob a aba
  baseTampa,
  cauda: [-1955, 905], // imagem: fim de trás da tampa, antes do chanfro da face traseira
  pontaTraseira: [zTras, 485], // face do para-choque traseiro
};
/* O pico fica no meio da cabine, entre as duas bordas do teto (decisão do alinhamento). */
P.pico = [Math.round((P.bordaDoTetoDianteira[0] + P.bordaDoTetoTraseira[0]) / 2), M.altura];
P.centroDaRodaDianteira = [zD, R];
P.centroDaRodaTraseira = [zT, R];
P.topoDoArcoDianteiro = [zD, yTopoDoArco];
P.topoDoArcoTraseiro = [zT, yTopoDoArco];
P.soleira = [0, M.alturaDaSoleira];
P.cintura = [0, M.alturaDaCintura];

/* Para-choques: blocos que saem da lataria (imagem), com a lataria da frente em z 1873 e a de trás em -1996. */
export const PARACHOQUE = {
  dianteiro: { zDe: 1610, zAte: zFrente, yDe: 400, yAte: 530, zLataria: 1873, meiaLargura: 760 },
  traseiro: { zDe: -1750, zAte: zTras, yDe: 410, yAte: 560, zLataria: -1996, meiaLargura: 765 },
};

/* Estufa vista de frente: a cintura a 760 do centro, a borda do teto a 650 e o alto do teto, no pico, a 580. */
export const ESTUFA = { xCintura: 760, xBordaDoTeto: 650, yBordaLateral: 1360, xTeto: 580 };

/* Meia silhueta de frente (x > 0), que a frontal e a traseira projetam igual: o corpo de baixo, da soleira à cintura,
   com a lataria reta em x 825 entre y 330 e 800 e o chanfro do ombro da cintura; e a estufa, que afunila até o teto. */
export const MEIA_SILHUETA_DE_FRENTE = {
  corpoDeBaixo: [[790, M.alturaDaSoleira], [meiaLargura, 330], [meiaLargura, 800], [800, 880], [775, 905]],
  estufa: [[775, 905], [ESTUFA.xBordaDoTeto, ESTUFA.yBordaLateral], [ESTUFA.xTeto, M.altura]],
};

/* A quebra do capô, entre o nariz e a base do para-brisa (imagem). */
export const QUEBRA_DO_CAPO = [1440, 855];
export const yDoCapoEm = (z) => QUEBRA_DO_CAPO[1] + ((P.basePB[1] - QUEBRA_DO_CAPO[1]) * (QUEBRA_DO_CAPO[0] - z)) / (QUEBRA_DO_CAPO[0] - P.basePB[0]);

/* Para-brisa e vidro traseiro ocupam a rampa inteira, do pé ao topo: as alturas são as dos pontos nomeados, para a
   frontal, a traseira e a planta não desenharem o vidro numa altura que a lateral não tem. */
export const VIDROS = {
  paraBrisa: { yDe: P.basePB[1], yAte: P.topoPB[1], xBase: 690, xTopo: 590 },
  vidroTraseiro: { yDe: P.baseTampa[1], yAte: P.topoTras[1], xBase: 680, xTopo: 590 },
};
/* meia largura da aresta de cima das abas do teto, vista de frente e de trás, sobre a estufa */
export const xBordaDoTetoDeFrente = 610;
/* z de um y sobre a reta do para-brisa e do vidro traseiro */
export const zNoParaBrisa = (y) => P.basePB[0] + ((P.topoPB[0] - P.basePB[0]) * (y - P.basePB[1])) / (P.topoPB[1] - P.basePB[1]);
export const zNoVidroTraseiro = (y) => P.baseTampa[0] + ((P.topoTras[0] - P.baseTampa[0]) * (y - P.baseTampa[1])) / (P.topoTras[1] - P.baseTampa[1]);

/* ------------------------------------------------------------ geometria comum */
/* arco da roda, da ponta de trás à da frente, pelo alto; as pontas nas alturas dadas */
export function arco(zc, raio, yTras, yFrente, n = 40) {
  const a0 = Math.PI - Math.asin((yTras - R) / raio);
  const a1 = Math.asin((yFrente - R) / raio);
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [Number((zc + raio * Math.cos(a)).toFixed(2)), Number((R + raio * Math.sin(a)).toFixed(2))];
  });
}
/* z da borda de um círculo de raio `raio`, centrado na roda, na altura y */
export const dz = (raio, y) => Math.sqrt(raio ** 2 - (y - R) ** 2);

/* polígono regular centrado, com um vértice embaixo (o pneu toca o chão num vértice) */
export function poligonoRegular([zc, yc], raio, lados) {
  return Array.from({ length: lados }, (_, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / lados;
    return [Number((zc + raio * Math.cos(a)).toFixed(2)), Number((yc + raio * Math.sin(a)).toFixed(2))];
  });
}

export const espelharX = (pts) => pts.map((p) => [-p[0], ...p.slice(1)]);
export const mil = (v) => Math.round(v).toLocaleString('pt-BR');

/* ------------------------------------------------------------ parâmetros do motor, por conta direta */
/* As razões da tabela da revisão do motor, tiradas dos pontos nomeados, sem nada digitado de novo. */
export function parametrosDoMotor() {
  const r3 = (v) => Number(v.toFixed(3));
  return {
    comprimento: M.comprimento,
    largura: M.largura,
    altura: M.altura,
    entreEixos: r3(M.entreEixos / M.comprimento),
    balancoDianteiro: r3(M.balancoDianteiro / M.comprimento),
    diametroPneu: r3(M.diametroPneu / M.altura),
    larguraPneu: r3(M.larguraPneu / M.diametroPneu),
    recuoDaRoda: M.recuoDaRoda,
    alturaDaSoleira: r3(M.alturaDaSoleira / R),
    alturaDaCintura: r3(M.alturaDaCintura / M.altura),
    folgaDoArco: r3((M.raioDoArco - R) / R),
    alturaDoNariz: r3(P.nariz[1] / M.alturaDaCintura),
    alturaDaCauda: r3(P.cauda[1] / M.alturaDaCintura),
    baseDoParaBrisa: r3((zD - P.basePB[0]) / M.entreEixos),
    inclinacaoDoParaBrisa: 90 - M.inclinacaoDoParaBrisa, // a revisão mede da vertical
    comprimentoDoTeto: r3((P.bordaDoTetoDianteira[0] - P.bordaDoTetoTraseira[0]) / M.comprimento),
    fimDaEstufa: r3((P.baseTampa[0] - zT) / M.entreEixos),
    afunilamentoDaEstufa: meiaLargura - ESTUFA.xBordaDoTeto,
    salienciaDoOmbro: M.salienciaDoOmbro,
    alturaDoOmbro: M.alturaDoOmbro,
    extensaoDoOmbro: r3(dz(raioDoOmbro, Y_PE_DO_OMBRO) / M.raioDoArco),
  };
}
