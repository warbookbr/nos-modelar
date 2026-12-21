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
 * Em 2026-12-19 a pessoa levou a roda traseira e toda a traseira 120 mm para trás (comprimento 4.120, entre-eixos 2.540),
 * com a frente e a cabine no mesmo lugar em relação à roda dianteira. As posições lidas na imagem continuam escritas como
 * a imagem as dá (entre-eixos de 2.420, origem no meio dele) e passam por `naFrente` ou `atras`, que as prendem ao eixo
 * de que fazem parte.
 *
 * Referencial: y para cima com o chão em y = 0, frente em +z, origem no meio do entre-eixos (a convenção de
 * `criarAncoras` e de `paraMilimetros`), simétrico em x. x positivo é o lado esquerdo do carro (mão direita com y para
 * cima e z para a frente).
 */

/* ------------------------------------------------------------ tabela da pessoa, em mm */
export const M = {
  comprimento: 4120, // era 4000; a traseira foi 120 mm para trás (pessoa, 2026-12-19)
  altura: 1420,
  largura: 1650, // lataria nas portas, sem ombro
  entreEixos: 2540, // era 2420
  balancoDianteiro: 730,
  balancoTraseiro: 850,
  diametroPneu: 620,
  alturaDaCintura: 910, // base das janelas laterais
  picoDoTeto: 30, // acima das bordas do para-brisa e do vidro traseiro
  inclinacaoDoParaBrisa: 38, // graus, em relação ao chão (era 40; a pessoa mudou ao aprovar a prancha, 2026-12-19)
  /* não fixadas pela pessoa: lidas na imagem (caráter) ou do padrão da revisão do motor */
  larguraPneu: 205, // padrão da revisão, 0,33 do diâmetro
  recuoDaRoda: 20, // padrão da revisão: a face de fora do pneu 20 mm para dentro da lataria
  alturaDaSoleira: 225, // imagem
  raioDoArco: 360, // imagem: a borda escura do arco 50 mm acima do pneu, sem o lábio
  salienciaDoOmbro: 60, // padrão da revisão, só para marcar a região; o carro de base não tem ombro
  alturaDoOmbro: 1 / 3, // do topo do arco à cintura; era 0,5 (padrão da revisão), reduzido em 2026-12-19 a pedido da pessoa ("reduz um pouco o tamanho dos ombros"), para o raio do ombro dar 440
};

/* Calibração antes do traçado (skill, passo 2). */
if (M.balancoDianteiro + M.entreEixos + M.balancoTraseiro !== M.comprimento) throw new Error('balanços + entre-eixos ≠ comprimento');
export const zD = M.entreEixos / 2; // eixo dianteiro, 1270
export const zT = -M.entreEixos / 2; // eixo traseiro, -1270
export const zFrente = zD + M.balancoDianteiro; // 2000
export const zTras = zT - M.balancoTraseiro; // -2120

/* Uma posição z lida na imagem (eixos em ±1210) presa ao eixo dianteiro (frente e cabine) ou ao traseiro (a traseira,
   do vidro traseiro ao para-choque). Com o entre-eixos de 2.540, a frente e a cabine vão 60 mm para +z e a traseira
   60 mm para -z: a traseira fica 120 mm mais longe da cabine. */
const EIXO_NA_IMAGEM = 1210;
export const naFrente = (zImagem) => zD + (zImagem - EIXO_NA_IMAGEM);
export const atras = (zImagem) => zT + (zImagem + EIXO_NA_IMAGEM);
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
export const yTopoDoOmbro = Math.round(yTopoDoArco + M.alturaDoOmbro * (M.alturaDaCintura - yTopoDoArco)); // 750, 80 mm acima do arco
export const raioDoOmbro = yTopoDoOmbro - R; // 440
export const xOmbro = meiaLargura + M.salienciaDoOmbro; // 885
/* O pé do ombro na lateral: a altura do fundo da porta, a mais baixa em que o arco do ombro fica dentro da silhueta
   nas duas pontas (atrás, o fundo do balanço segue reto em 285 mm). */
export const yFundoDaPorta = 290;
export const Y_PE_DO_OMBRO = yFundoDaPorta;

/* ------------------------------------------------------------ pontos nomeados, em [z, y] na lateral */
/* A estufa sobe em duas faces de cada lado: o vidro (para-brisa ou vidro traseiro), da base direto até a borda do teto, e
   a face do teto até o pico. As bordas do teto ficam em 1390, 30 mm abaixo do pico, como manda a tabela. A aba chanfrada
   entre os vidros e o teto, com os pontos topoPB e topoTras, saiu em 2026-12-19 a pedido da pessoa ("eu prefiro o carro
   sem esse topotras e topoPb"). O para-brisa sobe a 38° da tabela; o vidro traseiro, na inclinação da imagem (41°). */
const tanPB = Math.tan((M.inclinacaoDoParaBrisa * Math.PI) / 180);
const basePB = [naFrente(860), 930]; // imagem: o pé do para-brisa no capô
/* imagem: pé do vidro traseiro, onde a estufa acaba e a tampa do porta-malas começa. Preso à cabine: com a traseira 120 mm
   para trás, o tampo do porta-malas fica 120 mm mais longo. */
const baseTampa = [naFrente(-1410), 990];
/* O capô cai do pé do para-brisa (930) até o nariz, que a imagem põe em 745. Em 2026-12-19 a pessoa achou "a parte
   frontal do capô muito baixa": o nariz sobe SUBIDA_DO_NARIZ, e o vinco sobe na proporção da queda, de modo que as duas
   faces do capô guardam a razão de inclinação da imagem. */
export const SUBIDA_DO_NARIZ = 80;
const NARIZ_DA_IMAGEM = 745;
const VINCO_DA_IMAGEM = [1440, 855];
export const P = {
  pontaDianteira: [zFrente, 465], // face do para-choque dianteiro
  nariz: [naFrente(1873), 745 + SUBIDA_DO_NARIZ], // canto de cima da frente, onde o capô começa, na mesma vertical da face do farol
  basePB,
  bordaDoTetoDianteira: [Math.round(basePB[0] - (yBordaDoTeto - basePB[1]) / tanPB), yBordaDoTeto], // topo do para-brisa, começo da face do teto
  bordaDoTetoTraseira: [Math.round(baseTampa[0] + ((yBordaDoTeto - baseTampa[1]) * 383) / 334), yBordaDoTeto], // topo do vidro traseiro
  baseTampa,
  cauda: [atras(-1955), 905], // imagem: fim de trás da tampa, antes do chanfro da face traseira
  pontaTraseira: [zTras, 485], // face do para-choque traseiro
};
/* O pico fica no meio da cabine, entre as duas bordas do teto (decisão do alinhamento). */
P.pico = [Math.round((P.bordaDoTetoDianteira[0] + P.bordaDoTetoTraseira[0]) / 2), M.altura];
/* Teto em três faces no comprimento (escolha da pessoa em 2026-12-19, mais perto de um teto real): uma face central
   plana na altura do pico, de COMPRIMENTO_DA_FACE_CENTRAL centrada nele (perto da metade do vão entre as bordas), e
   duas faces curtas que descem até as bordas do para-brisa e do vidro traseiro, sem vinco no meio. */
export const COMPRIMENTO_DA_FACE_CENTRAL = 600;
P.frenteDaFaceCentral = [P.pico[0] + COMPRIMENTO_DA_FACE_CENTRAL / 2, M.altura];
P.trasDaFaceCentral = [P.pico[0] - COMPRIMENTO_DA_FACE_CENTRAL / 2, M.altura];
P.centroDaRodaDianteira = [zD, R];
P.centroDaRodaTraseira = [zT, R];
P.topoDoArcoDianteiro = [zD, yTopoDoArco];
P.topoDoArcoTraseiro = [zT, yTopoDoArco];
P.soleira = [0, M.alturaDaSoleira];
P.cintura = [0, M.alturaDaCintura];

/* Para-choques: blocos que saem da lataria (imagem), com a lataria da frente na vertical do nariz e a de trás em -1996 da
   imagem. Como na imagem, cada um envolve o canto por fora: a face tem `meiaLargura`, um chanfro a 45° leva ao flanco, e
   no flanco o para-choque corre rente à lataria (`meiaLarguraNoFlanco`, 825) até `zDe`. A lateral, a frontal, a traseira e
   a planta desenham esse mesmo bloco. O retorno da frente no flanco é curto, como nos sedãs da época: termina antes do
   ombro do arco, a FOLGA_DO_PARACHOQUE da ponta dele (zD + raioDoOmbro), e o ombro dianteiro fica inteiro, sem corte. */
const FOLGA_DO_PARACHOQUE = 20; // a de RESTRICOES.ombroForaDoParaChoque, declarada abaixo
export const PARACHOQUE = {
  dianteiro: { zDe: zD + raioDoOmbro + FOLGA_DO_PARACHOQUE, zAte: zFrente, yDe: 400, yAte: 530, zLataria: naFrente(1873), meiaLargura: 760, meiaLarguraNoFlanco: meiaLargura },
  traseiro: { zDe: atras(-1750), zAte: zTras, yDe: 410, yAte: 560, zLataria: atras(-1996), meiaLargura: 765, meiaLarguraNoFlanco: meiaLargura },
};
/* z do canto do chanfro no flanco; e, para a restrição do ombro, a faixa da lateral que o para-choque ocupa, do chão ao
   alto dele: o ombro para antes da borda de trás do para-choque em qualquer altura, sem passar por baixo dele */
/* A lataria acima dos para-choques afunila nos cantos, vista de cima, numa face vertical inclinada: na frente, da borda de trás do
   retorno curto do para-choque, na meia largura, até a borda do nariz, na meia largura da face do para-choque; atrás, de atras(-1650)
   até a emenda do para-choque traseiro, em 785. Em [z, x], do flanco à face. A folha de cima a desenha (`afunilamentoDa...`), e os
   faróis e as lanternas que dobram o canto (`detalhes.mjs`) correm nela. */
export const AFUNILAMENTO = {
  frente: [[PARACHOQUE.dianteiro.zDe, meiaLargura], [P.nariz[0], PARACHOQUE.dianteiro.meiaLargura]],
  traseira: [[atras(-1650), meiaLargura], [PARACHOQUE.traseiro.zLataria, 785]],
};
/* Os cantos da lataria acima dos para-choques, a escolha `cantos` da família carro-lowpoly, que só vale na ponta que tem luz: as folhas
   que desenham o canto (a frontal e a traseira, pela luz que o dobra, e a de cima, pelo afunilamento) a recebem como opção declarada
   (`especDaFolha({ cantos })`), com o carro de hoje, `chanfro-inteiro`, no padrão. As três chanfradas têm o mesmo afunilamento visto de
   cima e de frente, e mudam só a altura até onde o corte sobe (até o alto, até a linha do ombro ou até o alto das luzes); no `reto` não
   há afunilamento, a face da ponta vai até a meia largura e a luz dobra o canto em 90 graus, pela lateral (pedido da pessoa,
   2026-12-21). */
export const CANTOS = Object.freeze(['chanfro-inteiro', 'chanfro-ate-o-ombro', 'reto', 'chanfro-nas-luzes']);
export const conferirCantos = (cantos, folha) => {
  if (!CANTOS.includes(cantos)) throw new Error(`${folha}: cantos ${JSON.stringify(cantos)}; os que existem são ${CANTOS.join(', ')}`);
};
/* O chanfro do ombro no capô, a escolha `ombroNaFrente` da família carro-lowpoly: as folhas a recebem como opção declarada
   (`especDaFolha({ ombroNaFrente })`), com o carro de hoje, `afinando`, no padrão, em que nada se desenha. No `constante` (pedido pelo
   crítico da rodada 7, 2026-12-21), a linha do ombro fica na altura dela até o nariz e a borda do capô entra na planta para o chanfro
   manter a largura que tem na seção (`bordaDoCapoConstante`): a de cima desenha a borda do capô e a frontal, a borda do nariz até ela
   e o chanfro dela à linha do ombro; a lateral e a traseira não mudam. */
export const OMBROS_NA_FRENTE = Object.freeze(['afinando', 'constante']);
export const conferirOmbroNaFrente = (ombroNaFrente, folha) => {
  if (!OMBROS_NA_FRENTE.includes(ombroNaFrente)) throw new Error(`${folha}: ombroNaFrente ${JSON.stringify(ombroNaFrente)}; os que existem são ${OMBROS_NA_FRENTE.join(', ')}`);
};
export const zDoCantoDoParaChoque = (pc) => pc.zAte - Math.sign(pc.zAte) * (pc.meiaLarguraNoFlanco - pc.meiaLargura);
export const caixaLateralDoParaChoque = (pc) => [[pc.zDe, 0], [pc.zAte, 0], [pc.zAte, pc.yAte], [pc.zDe, pc.yAte]];

/* Estufa vista de frente: o pé dela a 775 do centro, em y 905, a borda do teto a 650 e o alto do teto, no pico, a 580. O pé
   da estufa é a mesma medida na frontal, na traseira e na de cima (a cintura da planta): era 760 na de cima e 775 na
   frontal, e a interseção das vistas resolvia os 15 mm com uma prateleira e uma parede na carroceria (2026-12-19). */
export const ESTUFA = { xCintura: 775, yPe: 905, xBordaDoTeto: 650, yBordaLateral: 1360, xTeto: 580 };

/* Meia silhueta de frente (x > 0), que a frontal e a traseira projetam igual: o corpo de baixo, da soleira à cintura,
   com a lataria reta em x 825 entre y 330 e 800 e o chanfro do ombro da cintura; e a estufa, que afunila até o teto.

   O ombro da cintura é a escolha `ombro` da família carro-lowpoly, e cada folha que o desenha (a frontal, a traseira e a superior)
   o recebe como opção declarada (`especDaFolha({ ombro })`), com o carro de base, `duplo`, no padrão: `duplo` tem o chanfro a 800
   em y 880 e outro ao pé da estufa, 775 em y 905; `simples`, um chanfro só, de 825 em y 800 ao pé; `reto`, nenhum, com a lataria
   reta até y 905 e a estufa nascendo na meia largura. */
export const OMBROS = Object.freeze(['duplo', 'simples', 'reto']);
export const TETOS = Object.freeze(['tres-faces', 'plano', 'plano-sem-chanfro']);
const conferirTeto = (teto) => { if (!TETOS.includes(teto)) throw new Error(`teto ${JSON.stringify(teto)}; os que existem são ${TETOS.join(', ')}`); };
const OMBRO_DA_CINTURA = {
  duplo: { corpo: [[meiaLargura, 800], [800, 880]], xPe: ESTUFA.xCintura },
  simples: { corpo: [[meiaLargura, 800]], xPe: ESTUFA.xCintura },
  reto: { corpo: [], xPe: meiaLargura },
};
/** A borda do capô no chanfro de largura constante (`ombroNaFrente: 'constante'`), com o ombro dado, ou `null` no ombro sem chanfro:
    `{ linha: { x, y }, borda: [[z, x, y], ...], nariz }`, a linha do ombro, a borda do capô do ponto em que o capô (do pé do para-brisa
    pela quebra ao nariz) passa 8 mm acima do pé da estufa até o nariz, e a seção do ombro no nariz, em [x, y], da linha à borda. Em cada
    estação, a seção do ombro (da linha ao pé) gira em volta da linha até o pé ficar na altura do capô: cada chanfro guarda a largura. */
/* a primeira estação fica onde o capô passa 8 mm acima do pé da estufa, a mesma entrada da família (`ENTRADA_DO_CHANFRO_NO_CAPO`) */
const ENTRADA_NO_CAPO = 8;
export function bordaDoCapoConstante(ombro = 'simples') {
  if (!OMBROS.includes(ombro)) throw new Error(`ombro ${JSON.stringify(ombro)}; os que existem são ${OMBROS.join(', ')}`);
  const { corpo, xPe } = OMBRO_DA_CINTURA[ombro];
  if (!corpo.length) return null;
  const [[xO, yO], ...meio] = corpo;
  const doOmbro = [...meio, [xPe, ESTUFA.yPe]];
  const [dx, dy] = [xPe - xO, ESTUFA.yPe - yO];
  const largura = Math.hypot(dx, dy);
  const capo = [P.basePB, QUEBRA_DO_CAPO, P.nariz];
  const estacoes = [];
  for (let k = 1; k < capo.length; k += 1) {
    const [[za, ya], [zb, yb]] = [capo[k - 1], capo[k]];
    const yEntrada = ESTUFA.yPe + Math.min(ENTRADA_NO_CAPO, 0.75 * (largura - dy));
    if (ya > yEntrada && yb < ESTUFA.yPe) estacoes.push([za + ((zb - za) * (ya - yEntrada)) / (ya - yb), yEntrada]);
    if (yb < ESTUFA.yPe) estacoes.push([zb, yb]);
  }
  const r1 = (v) => Number(v.toFixed(1));
  const secoes = estacoes.map(([, y]) => {
    const giro = Math.PI - Math.asin((y - yO) / largura) - Math.atan2(dy, dx);
    const [c, s] = [Math.cos(giro), Math.sin(giro)];
    return [[xO, yO], ...doOmbro.map(([x, yy]) => [r1(xO + c * (x - xO) - s * (yy - yO)), r1(yO + s * (x - xO) + c * (yy - yO))])];
  });
  return { linha: { x: xO, y: yO }, borda: estacoes.map(([z, y], k) => [r1(z), secoes[k].at(-1)[0], y]), nariz: secoes.at(-1) };
}
/** A estufa vista de frente com o ombro dado: `ESTUFA`, com o pé (`xCintura`) na meia largura no `reto`. */
export function estufaDoOmbro(ombro = 'duplo') {
  if (!OMBROS.includes(ombro)) throw new Error(`ombro ${JSON.stringify(ombro)}; os que existem são ${OMBROS.join(', ')}`);
  return { ...ESTUFA, xCintura: OMBRO_DA_CINTURA[ombro].xPe };
}
/** A meia silhueta de frente com o ombro e o teto dados: sem o chanfro do teto, a estufa sobe do pé ao alto pela reta do pé à borda
    lateral. */
export function meiaSilhuetaDeFrente(ombro = 'duplo', teto = 'tres-faces') {
  conferirTeto(teto);
  const estufa = estufaDoOmbro(ombro);
  const pe = [estufa.xCintura, estufa.yPe];
  const borda = [estufa.xBordaDoTeto, estufa.yBordaLateral];
  const semChanfro = [pe[0] + ((borda[0] - pe[0]) * (M.altura - pe[1])) / (borda[1] - pe[1]), M.altura];
  return {
    corpoDeBaixo: [[790, M.alturaDaSoleira], [meiaLargura, 330], ...OMBRO_DA_CINTURA[ombro].corpo, pe],
    estufa: teto === 'plano-sem-chanfro' ? [pe, semChanfro] : [pe, borda, [estufa.xTeto, M.altura]],
  };
}

/** O x do corpo de baixo de frente (`meiaSilhuetaDeFrente`) na altura y, com o ombro dado: no canto reto, onde a borda do nariz encontra
    a silhueta, que na altura dele (825) passa no chanfro do ombro. */
export function xDoCorpoEm(y, ombro = 'duplo') {
  const corpo = meiaSilhuetaDeFrente(ombro).corpoDeBaixo;
  const k = corpo.findIndex(([, yy], i) => i > 0 && yy >= y);
  if (k < 1) throw new Error(`xDoCorpoEm: a altura ${y} fica fora do corpo de baixo, de ${corpo[0][1]} a ${corpo.at(-1)[1]}`);
  const [[x0, y0], [x1, y1]] = [corpo[k - 1], corpo[k]];
  return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
}

/** O contorno de fora do para-brisa ou do vidro traseiro nos tetos planos, de frente, em [x, y], anti-horário a partir do canto de
    baixo à direita do desenho (x < 0): a borda de fora da face da rampa (a estufa de frente, com o chanfro) deslocada
    `MOLDURA_DA_JANELA` para dentro na perpendicular, no plano da rampa, e as bordas de cima e de baixo a uma moldura do alto e do pé,
    na rampa. `zNaRampa(y)` dá o z de cada ponto, para a vista de cima. Com o alto `nas-janelas` (`topo`), a borda de cima fica na
    altura do alto das janelas laterais (`yTopoDasJanelas`), e com o `no-corte-das-portas`, na do alto das portas (`yAltoDaPorta`); a
    lataria entre ela e o alto fica mais larga. */
export function vidroComMoldura(nome, { ombro = 'duplo', teto = 'plano', portaMalas = 'com-quebra', topo = 'no-teto' } = {}) {
  if (teto === 'tres-faces') throw new Error('vidroComMoldura: o tres-faces não tem moldura; o vidro é VIDROS');
  conferirTopoDoVidro(topo, 'vidroComMoldura');
  const pe = nome === 'paraBrisa' ? P.basePB : baseDaTampa(portaMalas);
  const alto = topoDosVidros(teto)[nome];
  const yPe = pe[1];
  const k = Math.hypot(alto[0] - pe[0], alto[1] - pe[1]) / (alto[1] - yPe);
  const yAlto = yDoAltoDoVidro(topo);
  const sTopo = yAlto === null ? (alto[1] - yPe) * k - MOLDURA_DA_JANELA : (yAlto - yPe) * k;
  const sBaixo = MOLDURA_DA_JANELA;
  /* a borda de fora em [x, s], s no comprimento da rampa a partir do pé; cada reta deslocada para dentro (-x), e os cantos onde se
     cruzam */
  const borda = meiaSilhuetaDeFrente(ombro, teto).estufa.map(([x, y]) => [x, (y - yPe) * k]);
  const retas = borda.slice(1).map((b, i) => {
    const a = borda[i];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
    return { p: [a[0] + n[0] * MOLDURA_DA_JANELA, a[1] + n[1] * MOLDURA_DA_JANELA], d: [(b[0] - a[0]) / L, (b[1] - a[1]) / L] };
  });
  const xEm = ({ p, d }, sAlvo) => p[0] + (d[0] * (sAlvo - p[1])) / d[1];
  const cruza = (r, q) => {
    const t = ((q.p[0] - r.p[0]) * q.d[1] - (q.p[1] - r.p[1]) * q.d[0]) / (r.d[0] * q.d[1] - r.d[1] * q.d[0]);
    return [r.p[0] + t * r.d[0], r.p[1] + t * r.d[1]];
  };
  const todos = retas.slice(1).map((q, i) => cruza(retas[i], q));
  const cantos = todos.filter(([, sc]) => sc > sBaixo && sc < sTopo);
  /* cada ponta na reta da altura dela: a de cima abaixo do canto do chanfro (o alto nas janelas) fica na reta de baixo */
  const naAltura = (sAlvo) => xEm(retas[todos.filter(([, sc]) => sc < sAlvo).length], sAlvo);
  const lado = [[naAltura(sBaixo), sBaixo], ...cantos, [naAltura(sTopo), sTopo]].map(([x, sc]) => [Number(x.toFixed(2)), Number((yPe + sc / k).toFixed(2))]);
  return [...espelharX(lado).slice(0, 1), ...lado, ...espelharX(lado).reverse().slice(0, -1)];
}
/** O z de um y sobre a reta do vidro dado. */
export const zNaRampa = (nome, y) => (nome === 'paraBrisa' ? zNoParaBrisa(y) : zNoVidroTraseiro(y));
export const MEIA_SILHUETA_DE_FRENTE = meiaSilhuetaDeFrente();

/* a meia largura da estufa de frente na altura y, pela reta do pé à borda lateral do teto */
export const xDaEstufaEm = (y, ombro = 'duplo') => {
  const [[x0, y0], [x1, y1]] = meiaSilhuetaDeFrente(ombro).estufa;
  return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
};

/* A quebra do capô (o vinco), entre o nariz e a base do para-brisa: a queda do pé do para-brisa ao vinco é a da imagem
   (75 de 185 mm), na mesma razão da queda total, que encolhe com a subida do nariz. */
export const QUEBRA_DO_CAPO = [naFrente(VINCO_DA_IMAGEM[0]), Number((P.basePB[1] - ((P.basePB[1] - VINCO_DA_IMAGEM[1]) * (P.basePB[1] - P.nariz[1])) / (P.basePB[1] - NARIZ_DA_IMAGEM)).toFixed(1))];
export const yDoCapoEm = (z) => QUEBRA_DO_CAPO[1] + ((P.basePB[1] - QUEBRA_DO_CAPO[1]) * (QUEBRA_DO_CAPO[0] - z)) / (QUEBRA_DO_CAPO[0] - P.basePB[0]);

/* Para-brisa e vidro traseiro ocupam a rampa inteira, do pé ao topo: as alturas são as dos pontos nomeados, para a
   frontal, a traseira e a planta não desenharem o vidro numa altura que a lateral não tem. */
export const VIDROS = {
  paraBrisa: { yDe: P.basePB[1], yAte: P.bordaDoTetoDianteira[1], xBase: 690, xTopo: 590 },
  vidroTraseiro: { yDe: P.baseTampa[1], yAte: P.bordaDoTetoTraseira[1], xBase: 680, xTopo: 590 },
};
/* z de um y sobre a reta do para-brisa e do vidro traseiro */
export const zNoParaBrisa = (y) => P.basePB[0] + ((P.bordaDoTetoDianteira[0] - P.basePB[0]) * (y - P.basePB[1])) / (P.bordaDoTetoDianteira[1] - P.basePB[1]);
export const zNoVidroTraseiro = (y) => P.baseTampa[0] + ((P.bordaDoTetoTraseira[0] - P.baseTampa[0]) * (y - P.baseTampa[1])) / (P.bordaDoTetoTraseira[1] - P.baseTampa[1]);

/* O porta-malas é a escolha `portaMalas` da família carro-lowpoly, e cada folha que ele muda o recebe como opção declarada
   (`especDaFolha({ portaMalas })`), com o carro de base, `com-quebra`, no padrão: no `sem-quebra`, a lateral perde a faceta entre o
   vidro traseiro e a tampa (`QUEBRA_DA_TAMPA` da folha lateral); no `tampa-no-pe`, o vidro traseiro desce pela reta dele até o pé da
   estufa (y 905), e a tampa fica nessa altura até a cauda, sem a quebra, na lateral, na traseira e na de cima. As portas não mudam. */
export const PORTAS_MALAS = Object.freeze(['com-quebra', 'sem-quebra', 'tampa-no-pe']);
export const conferirPortaMalas = (portaMalas, folha) => {
  if (!PORTAS_MALAS.includes(portaMalas)) throw new Error(`${folha}: portaMalas ${JSON.stringify(portaMalas)}; os que existem são ${PORTAS_MALAS.join(', ')}`);
};
/** O pé do vidro traseiro na lateral, em [z, y], com o porta-malas dado: `P.baseTampa`, ou, no `tampa-no-pe`, a reta do vidro na
    altura do pé da estufa. */
export function baseDaTampa(portaMalas = 'com-quebra') {
  conferirPortaMalas(portaMalas, 'baseDaTampa');
  return portaMalas === 'tampa-no-pe' ? [Number(zNoVidroTraseiro(ESTUFA.yPe).toFixed(1)), ESTUFA.yPe] : P.baseTampa;
}
/** O vidro traseiro do tres-faces de frente com o porta-malas dado: `VIDROS.vidroTraseiro`, ou, no `tampa-no-pe`, o pé dele descido pela
    reta da borda até a altura do pé novo. */
export function vidroTraseiroDoPortaMalas(portaMalas = 'com-quebra') {
  const v = VIDROS.vidroTraseiro;
  const yDe = baseDaTampa(portaMalas)[1];
  if (yDe === v.yDe) return v;
  return { ...v, yDe, xBase: Number((v.xBase + ((v.xBase - v.xTopo) * (v.yDe - yDe)) / (v.yAte - v.yDe)).toFixed(1)) };
}

/* O alto do para-brisa e o do vidro traseiro são as escolhas `topoDoParaBrisa` e `topoDoVidroTraseiro` da família carro-lowpoly, e a
   folha que desenha cada vidro (a frontal e a superior o para-brisa, a traseira e a superior o vidro traseiro) o recebe como opção
   declarada (`especDaFolha({ topoDoParaBrisa, topoDoVidroTraseiro })`), com `no-teto` no padrão: no `nas-janelas`, a borda de cima do
   vidro fica na altura do alto das janelas laterais (1305), e a lataria acima dele vai até o teto; no `no-corte-das-portas` (pedido da
   pessoa em 2026-12-21), na altura do alto das portas (1345), o corte delas. */
export const TOPOS_DOS_VIDROS = Object.freeze(['no-teto', 'nas-janelas', 'no-corte-das-portas']);
export const conferirTopoDoVidro = (topo, folha) => {
  if (!TOPOS_DOS_VIDROS.includes(topo)) throw new Error(`${folha}: alto do vidro ${JSON.stringify(topo)}; os que existem são ${TOPOS_DOS_VIDROS.join(', ')}`);
};
/** A altura da borda de cima do vidro de rampa com o alto dado: `yTopoDasJanelas` no `nas-janelas`, `yAltoDaPorta` no
    `no-corte-das-portas`, e `null` no `no-teto`, em que o vidro vai até o teto. */
export function yDoAltoDoVidro(topo) {
  conferirTopoDoVidro(topo, 'yDoAltoDoVidro');
  return { 'no-teto': null, 'nas-janelas': yTopoDasJanelas, 'no-corte-das-portas': yAltoDaPorta }[topo];
}
/** O vidro de rampa do tres-faces de frente ({ yDe, yAte, xBase, xTopo }) com o alto dado: o mesmo, ou, nos outros, cortado na
    altura do alto dele (`yDoAltoDoVidro`) pela reta da borda dele. */
export function vidroNoTopo(v, topo = 'no-teto') {
  conferirTopoDoVidro(topo, 'vidroNoTopo');
  if (topo === 'no-teto') return v;
  const yAte = yDoAltoDoVidro(topo);
  return { ...v, yAte, xTopo: Number((v.xBase + ((v.xTopo - v.xBase) * (yAte - v.yDe)) / (v.yAte - v.yDe)).toFixed(1)) };
}

/* O teto é a escolha `teto` da família carro-lowpoly, e cada folha que o desenha (a lateral, a frontal, a traseira e a superior) o
   recebe como opção declarada (`especDaFolha({ teto })`), com o carro de base, `tres-faces`, no padrão: o para-brisa e o vidro
   traseiro até a borda do teto (1390), as três faces do teto e o canto cortado. Nos dois planos, `plano` e `plano-sem-chanfro`, o
   para-brisa e o vidro traseiro sobem pela reta deles até o alto (1420), e o teto é uma face só, plana, de um ao outro; o
   `plano-sem-chanfro` não tem o chanfro lateral do teto, e a estufa sobe de frente pela reta do pé à borda lateral até o alto. Nos
   planos, o vidro sai da face da rampa pela moldura da janela (`MOLDURA_DA_JANELA`), na perpendicular e no plano da rampa, com a
   lataria da mesma largura em volta, em cima e embaixo (rodada 4: o vidro que encostava no pé deixava o pé da coluna em lasca). */
/** O alto do para-brisa e do vidro traseiro na lateral, em [z, y], com o teto dado: a borda do teto no `tres-faces`, o alto nos planos. */
export function topoDosVidros(teto = 'tres-faces') {
  conferirTeto(teto);
  if (teto === 'tres-faces') return { paraBrisa: P.bordaDoTetoDianteira, vidroTraseiro: P.bordaDoTetoTraseira };
  return { paraBrisa: [zNoParaBrisa(M.altura), M.altura], vidroTraseiro: [zNoVidroTraseiro(M.altura), M.altura] };
}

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

/* ------------------------------------------------------------ portas e a restrição do ombro do arco */
/* As portas, por sulco, em [z, y] na lateral, presas à cabine (eixo dianteiro). As duas têm o alto reto em y 1345. A
   dianteira começa em z 745 da imagem, atrás do arco dianteiro, e sobe paralela ao para-brisa; a coluna B fica em -250 da
   imagem. A traseira contorna o arco (pedido da pessoa, 2026-12-19: "o ideal é a porta contorna o arco"): a borda de trás
   segue a coluna traseira da imagem, de (-840, 1335) a (-1105, 935), desce até y 745 e vai reta, tangente, até o recorte
   em volta do arco, que é concêntrico a ele no raio do ombro mais a folga de ombroForaDaPorta (440 + 20 = 460). Assim a
   região do ombro cabe inteira, como faixa de largura constante em volta do arco, e o recorte fica a 20 mm dela. O
   recorte é um polígono circunscrito ao círculo de 460: nenhum lado entra nele. */
export const yAltoDaPorta = 1345;
const zColunaB = naFrente(-250);
/* A borda dianteira da porta dianteira sobe vertical em z 745 da imagem até o joelho em y 960 e dali segue paralela ao
   para-brisa até o alto da porta, à mesma distância dele do joelho ao canto de cima (pedido da pessoa, 2026-12-19: o
   espaço entre a porta e a coluna do para-brisa estava "pouco linear" do alto para baixo). */
const Y_JOELHO_DA_PORTA = 960;
export const AFASTAMENTO_DA_COLUNA_DIANTEIRA = zNoParaBrisa(Y_JOELHO_DA_PORTA) - naFrente(745); // na horizontal, 76,6
const naColunaTraseira = (y) => naFrente(-840 + ((-1105 + 840) * (y - 1335)) / (935 - 1335));
const FOLGA_DO_OMBRO = 20; // a de RESTRICOES.ombroForaDaPorta, declarada abaixo
export const raioDoRecorteDaPorta = raioDoOmbro + FOLGA_DO_OMBRO; // 460
function recorteEmVoltaDoArco(de, { lados = 10 } = {}) {
  const C = [zT, R];
  const v = [de[0] - C[0], de[1] - C[1]];
  const d = Math.hypot(...v);
  const aDe = Math.atan2(v[1], v[0]);
  /* do ponto de tangência, do lado da frente, até o fundo da porta; os vértices num raio um pouco maior, para os lados do
     polígono não entrarem no círculo do recorte */
  const a0 = aDe - Math.acos(raioDoRecorteDaPorta / d);
  const a1 = Math.asin((yFundoDaPorta - R) / raioDoRecorteDaPorta);
  const r = raioDoRecorteDaPorta / Math.cos((a0 - a1) / lados / 2);
  const b0 = aDe - Math.acos(r / d);
  const b1 = Math.asin((yFundoDaPorta - R) / r);
  return Array.from({ length: lados + 1 }, (_, i) => {
    const a = b0 + ((b1 - b0) * i) / lados;
    return [Number((C[0] + r * Math.cos(a)).toFixed(2)), i === lados ? yFundoDaPorta : Number((C[1] + r * Math.sin(a)).toFixed(2))];
  });
}
const PE_DA_COLUNA_TRASEIRA = [naFrente(-1100), 745];
export const PORTAS = {
  dianteira: [[naFrente(745), yFundoDaPorta], [naFrente(745), Y_JOELHO_DA_PORTA], [Number((zNoParaBrisa(yAltoDaPorta) - AFASTAMENTO_DA_COLUNA_DIANTEIRA).toFixed(1)), yAltoDaPorta], [zColunaB, yAltoDaPorta], [zColunaB, yFundoDaPorta]],
  traseira: [[zColunaB, yAltoDaPorta], [Number(naColunaTraseira(yAltoDaPorta).toFixed(1)), yAltoDaPorta], [naFrente(-1105), 935], PE_DA_COLUNA_TRASEIRA, ...recorteEmVoltaDoArco(PE_DA_COLUNA_TRASEIRA), [zColunaB, yFundoDaPorta]],
};

/* Janelas laterais, pela borda de fora. A regra, para o motor do plano 2: a janela sai da porta por deslocamento. O
   contorno da janela é o contorno da porta acima da cintura deslocado para dentro pela mesma distância em todos os lados
   (`MOLDURA_DA_JANELA`, medida na perpendicular de cada lado), com os cantos onde as linhas deslocadas se cruzam; embaixo,
   a janela encosta na cintura onde a linha deslocada a cruza. Assim a moldura tem a mesma largura em volta de toda a
   janela, e a borda de cima das duas janelas fica numa reta só, 40 mm abaixo do alto reto das portas. */
export const MOLDURA_DA_JANELA = 40;
export const yTopoDasJanelas = yAltoDaPorta - MOLDURA_DA_JANELA; // 1305

/* corta um polígono pelo semiplano a·p ≥ c (Sutherland–Hodgman) */
function cortarPorSemiplano(pol, [az, ay], c) {
  const dentro = (p) => az * p[0] + ay * p[1] >= c - 1e-9;
  const saida = [];
  for (let i = 0; i < pol.length; i += 1) {
    const p = pol[i];
    const q = pol[(i + 1) % pol.length];
    if (dentro(p)) saida.push(p);
    if (dentro(p) !== dentro(q)) {
      const t = (c - az * p[0] - ay * p[1]) / (az * (q[0] - p[0]) + ay * (q[1] - p[1]));
      saida.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
    }
  }
  return saida;
}
const area2 = (pol) => pol.reduce((s, p, i) => { const q = pol[(i + 1) % pol.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
/* A janela de uma porta (polígono em [z, y]; a parte acima da cintura precisa ser convexa). */
export function janelaDaPorta(porta, { moldura = MOLDURA_DA_JANELA, yCintura = M.alturaDaCintura } = {}) {
  const acima = cortarPorSemiplano(porta, [0, 1], yCintura);
  const sentido = Math.sign(area2(acima)); // +1 anti-horário: o lado de dentro fica à esquerda de cada lado
  let janela = acima;
  for (let i = 0; i < acima.length; i += 1) {
    const p = acima[i];
    const q = acima[(i + 1) % acima.length];
    if (Math.abs(p[1] - yCintura) < 1e-6 && Math.abs(q[1] - yCintura) < 1e-6) continue; // o corte da cintura não se desloca
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 1e-6) continue;
    const n = [(-sentido * (q[1] - p[1])) / L, (sentido * (q[0] - p[0])) / L]; // normal para dentro
    janela = cortarPorSemiplano(janela, n, n[0] * p[0] + n[1] * p[1] + moldura);
  }
  /* tira vértices repetidos e colineares que o corte deixa */
  const limpa = [];
  for (const v of janela.map(([z, y]) => [Number(z.toFixed(1)), Number(y.toFixed(1))])) {
    if (!limpa.length || Math.hypot(v[0] - limpa.at(-1)[0], v[1] - limpa.at(-1)[1]) > 0.05) limpa.push(v);
  }
  if (limpa.length > 1 && Math.hypot(limpa[0][0] - limpa.at(-1)[0], limpa[0][1] - limpa.at(-1)[1]) <= 0.05) limpa.pop();
  return limpa.filter((v, i) => {
    const a = limpa[(i - 1 + limpa.length) % limpa.length];
    const b = limpa[(i + 1) % limpa.length];
    return Math.abs((v[0] - a[0]) * (b[1] - a[1]) - (v[1] - a[1]) * (b[0] - a[0])) > 1e-3 * Math.hypot(b[0] - a[0], b[1] - a[1]); // desvio maior que 0,001 mm
  });
}
/* a largura da moldura em cada lado da janela: a distância, na perpendicular, do meio de cada lado à borda da porta */
export function moldurasDaJanela(janela, porta, { yCintura = M.alturaDaCintura } = {}) {
  const dist = (p, a, b) => { const ab = [b[0] - a[0], b[1] - a[1]]; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / (ab[0] ** 2 + ab[1] ** 2))); return Math.hypot(p[0] - a[0] - t * ab[0], p[1] - a[1] - t * ab[1]); };
  return janela.map((p, i) => {
    const q = janela[(i + 1) % janela.length];
    if (Math.abs(p[1] - yCintura) < 0.1 && Math.abs(q[1] - yCintura) < 0.1) return null;
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    return { de: p, ate: q, moldura: Number(Math.min(...porta.map((a, k) => dist(m, a, porta[(k + 1) % porta.length]))).toFixed(1)) };
  }).filter(Boolean);
}
export const JANELAS = { dianteira: janelaDaPorta(PORTAS.dianteira), traseira: janelaDaPorta(PORTAS.traseira) };

/* Restrições nomeadas que o motor do plano 2 cumpre ao gerar a peça. `ombroForaDaPorta`: o ombro do arco é chapa do
   para-lama, e a porta abre; então o ombro lê a posição da porta vizinha e nunca chega a menos de `folga` mm dela. Onde o
   raio do ombro passaria da porta, o contorno do ombro segue a linha da porta, afastado da folga; no resto, é o arco de
   raio `raioDoOmbro`. `regiaoDoOmbro` é a conta, e o carregamento deste módulo recusa a região que fura a folga. */
export const RESTRICOES = {
  ombroForaDaPorta: {
    folga: FOLGA_DO_OMBRO,
    portaDoArco: { dianteiro: 'dianteira', traseiro: 'traseira' },
    regra: 'o ombro do arco lê a posição da porta vizinha e nunca chega a menos de folga mm dela',
  },
  /* o mesmo para o para-choque, peça à parte que o ombro não invade */
  ombroForaDoParaChoque: {
    folga: FOLGA_DO_PARACHOQUE,
    paraChoqueDoArco: { dianteiro: 'dianteiro', traseiro: 'traseiro' },
    regra: 'o ombro do arco lê a caixa do para-choque vizinho e nunca chega a menos de folga mm dela',
  },
};

function dentroDoPoligono([z, y], pol) {
  let dentro = false;
  for (let i = 0, j = pol.length - 1; i < pol.length; j = i, i += 1) {
    const [zi, yi] = pol[i];
    const [zj, yj] = pol[j];
    if (yi > y !== yj > y && z < ((zj - zi) * (y - yi)) / (yj - yi) + zi) dentro = !dentro;
  }
  return dentro;
}
/* distância de um ponto à região da porta (zero dentro dela) */
export function distanciaAPorta(p, pol) {
  if (dentroDoPoligono(p, pol)) return 0;
  let melhor = Infinity;
  for (let i = 0; i < pol.length; i += 1) {
    const a = pol[i];
    const b = pol[(i + 1) % pol.length];
    const ab = [b[0] - a[0], b[1] - a[1]];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / (ab[0] ** 2 + ab[1] ** 2 || 1)));
    melhor = Math.min(melhor, Math.hypot(p[0] - a[0] - t * ab[0], p[1] - a[1] - t * ab[1]));
  }
  return melhor;
}
function simplificar(pts, tol) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts.at(-1)];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  let iMax = 0;
  let dMax = 0;
  for (let i = 1; i < pts.length - 1; i += 1) {
    const d = Math.abs((b[0] - a[0]) * (a[1] - pts[i][1]) - (a[0] - pts[i][0]) * (b[1] - a[1])) / L;
    if (d > dMax) [iMax, dMax] = [i, d];
  }
  if (dMax <= tol) return [a, b];
  return [...simplificar(pts.slice(0, iMax + 1), tol).slice(0, -1), ...simplificar(pts.slice(iMax), tol)];
}
/* A região do ombro do arco de centro zc na lateral, de pé a pé (y = Y_PE_DO_OMBRO), de trás para a frente pelo alto: em
   cada direção a partir do centro da roda, o raio do ombro até onde as peças vizinhas (a porta e o para-choque), mais a
   folga, deixam. `vizinhas` é um polígono ou uma lista deles. */
export function regiaoDoOmbro(zc, vizinhas, { folga = RESTRICOES.ombroForaDaPorta.folga, passoGraus = 0.5 } = {}) {
  const lista = typeof vizinhas[0][0] === 'number' ? [vizinhas] : vizinhas;
  const distancia = (p) => Math.min(...lista.map((pol) => distanciaAPorta(p, pol)));
  const livre = (p) => distancia(p) >= folga - 1e-6;
  const pts = [];
  for (let g = 190; g >= -10; g -= passoGraus) {
    const a = (g * Math.PI) / 180;
    const em = (r) => [zc + r * Math.cos(a), R + r * Math.sin(a)];
    let r = M.raioDoArco;
    while (r < raioDoOmbro && livre(em(Math.min(r + 1, raioDoOmbro)))) r = Math.min(r + 1, raioDoOmbro);
    if (r < raioDoOmbro) { // afina o último milímetro
      let [ok, nao] = [r, r + 1];
      for (let k = 0; k < 12; k += 1) { const m = (ok + nao) / 2; if (livre(em(m))) ok = m; else nao = m; }
      r = ok;
    }
    pts.push(em(r));
  }
  /* corta nos pés, interpolando onde o contorno cruza y = Y_PE_DO_OMBRO */
  const corte = [];
  for (let i = 0; i < pts.length; i += 1) {
    const [p, q] = [pts[i], pts[i + 1]];
    if (p[1] >= Y_PE_DO_OMBRO) corte.push(p);
    if (q && (p[1] - Y_PE_DO_OMBRO) * (q[1] - Y_PE_DO_OMBRO) < 0) {
      const t = (Y_PE_DO_OMBRO - p[1]) / (q[1] - p[1]);
      corte.push([p[0] + t * (q[0] - p[0]), Y_PE_DO_OMBRO]);
    }
  }
  const regiao = simplificar(corte, 0.5).map(([z, y]) => [Number(z.toFixed(1)), Number(y.toFixed(1))]);
  /* a restrição conferida no contorno que sai, vértices e meios de lado, com 0,5 mm do arredondamento */
  for (let i = 0; i < regiao.length; i += 1) {
    const amostras = [regiao[i], ...(regiao[i + 1] ? [[(regiao[i][0] + regiao[i + 1][0]) / 2, (regiao[i][1] + regiao[i + 1][1]) / 2]] : [])];
    for (const p of amostras) {
      const d = distancia(p);
      if (d < folga - 0.5) throw new Error(`ombroForaDaPorta: o ombro de centro z ${zc} chega a ${d.toFixed(1)} mm da porta ou do para-choque em [${p.map((v) => v.toFixed(1))}]; esperado ao menos ${folga} mm. Corrija em regiaoDoOmbro ou nas PORTAS de esqueleto.mjs.`);
    }
  }
  return regiao;
}
export const OMBRO = {
  dianteiro: regiaoDoOmbro(zD, [PORTAS[RESTRICOES.ombroForaDaPorta.portaDoArco.dianteiro], caixaLateralDoParaChoque(PARACHOQUE[RESTRICOES.ombroForaDoParaChoque.paraChoqueDoArco.dianteiro])]),
  traseiro: regiaoDoOmbro(zT, [PORTAS[RESTRICOES.ombroForaDaPorta.portaDoArco.traseiro], caixaLateralDoParaChoque(PARACHOQUE[RESTRICOES.ombroForaDoParaChoque.paraChoqueDoArco.traseiro])]),
};
/* o intervalo em z de cada região, que a planta usa */
export const extensaoDoOmbroEmZ = (regiao) => [Math.min(...regiao.map((p) => p[0])), Math.max(...regiao.map((p) => p[0]))];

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
    faceCentralDoTeto: r3(COMPRIMENTO_DA_FACE_CENTRAL / (P.bordaDoTetoDianteira[0] - P.bordaDoTetoTraseira[0])), // do vão entre as bordas, centrada no pico
    fimDaEstufa: r3((P.baseTampa[0] - zT) / M.entreEixos),
    afunilamentoDaEstufa: meiaLargura - ESTUFA.xBordaDoTeto,
    salienciaDoOmbro: M.salienciaDoOmbro,
    alturaDoOmbro: Number(M.alturaDoOmbro.toFixed(3)),
    extensaoDoOmbro: r3(dz(raioDoOmbro, Y_PE_DO_OMBRO) / M.raioDoArco), // nominal, antes da restrição da porta
    folgaDoOmbroAPorta: RESTRICOES.ombroForaDaPorta.folga,
    folgaDoOmbroAoParaChoque: RESTRICOES.ombroForaDoParaChoque.folga,
    raioDoRecorteDaPortaTraseira: raioDoRecorteDaPorta, // concêntrico ao arco: raio do ombro + folga
  };
}
