/* arredondado.js — o carro com `raioDosCantos` acima de zero, em mm: as quinas da lataria arredondadas em faces planas, pelas `quinas` de
   `solidoPelasVistas` (procedural/nucleo/quinas-arredondadas.js), e o que acompanha a curva: a cintura, a moldura das janelas, as luzes e os
   para-choques.

   UMA FAIXA SÓ. O corpo de baixo vira um bloco convexo: o capô desce do pé do para-brisa, que passa à altura da cintura, e a cintura segue
   reta até a face de trás, sem o degrau do para-brisa, o chanfro do ombro nem a quebra da tampa. A quina entre o lado e o alto é uma faixa contínua, do bico à
   traseira, com o mesmo raio das quinas em pé e das dos bicos, e nos quatro vértices as três se fecham no remendo do ajudante. No ensaio de
   2026-12-26 cada trecho tinha a sua faixa, de raio próprio: elas se cruzavam em lascas no bico, acabavam em ponta embaixo do para-choque e
   morriam uma contra a outra no pé das colunas.
   A CABINE pousa na faixa da cintura, na aresta entre as duas faces da curva: ao lado dela só se vê a primeira, onde era o chanfro do ombro,
   e à frente e atrás dela a segunda aparece inteira. O pé da cabine, canto para dentro, fica vivo.

   Referencial do ajudante: [x lateral, y altura, z comprimento]; lado em [z, y], frente em [x, y] e planta em [x, z]. Função pura e
   determinística. */
import { cantoArredondado } from '../../nucleo/quinas-arredondadas.js';

/** Quantas faces planas tem cada curva. */
export const FACES_DA_CURVA = 2;
/* numa quina de 90 graus, o recuo da aresta do meio da curva, nos dois eixos, em raios */
const NO_MEIO = 1 - Math.SQRT1_2 / Math.cos(Math.PI / 12);
/* a moldura das janelas em raios: a curva da coluna, que passa um pouco de 90 graus, e a folga até o vidro */
const MOLDURA = 0.745;
/* quanto o pé da cabine passa da aresta do meio da curva para fora, em raios: ela fica embaixo dele. Com 2 mm, a curva da coluna acabava a
   7 mm daquela aresta, em faces finas */
const SOBRE_A_CURVA = 0.06;
/* quanto a luz precisa passar do fim da curva, em raios, para seguir pela lateral; a que passaria menos acaba no meio da segunda face, porque
   os 26 mm da lanterna do sedã saíam como uma lasca escura */
const PASSA_DO_CANTO = 0.5;
/* quanto a cabine desce dentro do corpo, em raios, abaixo da aresta em que pousa */
const DENTRO_DO_CORPO = 0.2;
const LADOS = Object.freeze({ Esq: 1, Dir: -1 });
const naAltura = ([xa, ya], [xb, yb], y) => [xa + ((xb - xa) * (y - ya)) / (yb - ya), y];
const espelho = (pts) => pts.map(([x, y]) => [-x, y]).reverse();
const retangulo = (nomes, [u0, u1], [v0, v1]) => ({ [nomes[0]]: [[u0, v0], [u1, v0]], [nomes[1]]: [[u1, v0], [u1, v1]], [nomes[2]]: [[u1, v1], [u0, v1]], [nomes[3]]: [[u0, v1], [u0, v0]] });

/** Os parâmetros com a moldura das janelas que o raio pede, quando ela é maior que a do pedido. */
export function molduraComRaio(p) {
  const pede = MOLDURA * (p.raioDosCantos ?? 0);
  return pede > p.molduraDaJanela ? { ...p, molduraDaJanela: pede } : p;
}

/** O esqueleto com a cintura arredondada: o corpo de baixo como bloco convexo, a cabine pousada na curva e as luzes dobrando com ela. */
export function cinturaArredondada(E) {
  const { A, p } = E;
  const raio = p.raioDosCantos;
  const ML = A.meiaLargura;
  const yTopo = E.corpo.at(-1)[1];
  /* a seção: a lateral sobe reta até o alto */
  const corpo = [...E.corpo.slice(0, 2), [ML, yTopo]];
  /* a face lateral da cabine passa pela aresta do meio da curva e sobe à borda de antes */
  const naCurva = [ML - (NO_MEIO - SOBRE_A_CURVA) * raio, yTopo - NO_MEIO * raio];
  const yFundo = naCurva[1] - DENTRO_DO_CORPO * raio;
  const estufa = [naAltura(naCurva, E.bordaLateral, yTopo), naAltura(naCurva, E.bordaLateral, A.altura)];
  /* as retas do para-brisa e do vidro traseiro, estendidas à altura pedida, em [z, y] */
  const descer = (pe, alto) => (y) => naAltura(pe, alto, y).slice();
  const doParaBrisa = descer(E.basePB, E.topoD);
  const doVidroTraseiro = descer(E.baseTampa, E.topoT);
  /* o perfil do bloco: as saias embaixo dos para-choques, as duas faces em pé e o capô. O bloco do para-choque é peça à parte */
  const zFrente = E.daFrente.nariz[0];
  const zTras = E.deTras.altoDaFaceTraseira[0];
  /* a saia dobra na altura em que a lateral dobra, e a linha dá a volta no carro */
  const yDobra = corpo[1][1];
  const perfil = {
    zFrente,
    saiaD: [E.linhaFrente[0], [zFrente, yDobra]],
    nariz: E.daFrente.nariz,
    capo: E.linhaFrente.slice(E.linhaFrente.findIndex((q) => q[0] === E.daFrente.nariz[0] && q[1] === E.daFrente.nariz[1]) + 1),
    zTras,
    saiaT: [[zTras, yDobra], E.linhaTraseira.at(-1)],
  };
  /* as luzes: a que dobra o canto segue a curva, da face ao meio da segunda face dela, ou mais adiante, se já ia */
  const canto = (ponta) => {
    const z = ponta === 'frente' ? zFrente : zTras;
    const s = ponta === 'frente' ? 1 : -1;
    return cantoArredondado([0, z], [ML, z], [ML, z - s * Math.abs(zFrente - zTras) / 2], { raio, faces: FACES_DA_CURVA });
  };
  const luzes = Object.fromEntries(Object.entries(E.luzes).map(([ponta, luz]) => {
    if (!luz) return [ponta, luz];
    const curva = canto(ponta);
    const s = luz.sentido;
    const [, meio, fim] = curva;
    const pecas = luz.pecas.map((peca) => {
      if (!peca.dobra) return peca;
      const zMeio = (meio[1] + fim[1]) / 2;
      const alem = s * (fim[1] - peca.dobra.z) > PASSA_DO_CANTO * raio;
      const z = alem ? peca.dobra.z : zMeio;
      return { ...peca, dobra: { ...peca.dobra, z, contorno: curva, x: ML } };
    });
    return [ponta, { ...luz, pecas }];
  }));
  return {
    ...E,
    raio,
    corpo,
    estufa,
    perfil,
    luzes,
    basePB: doParaBrisa(yTopo),
    baseTampa: doVidroTraseiro(yTopo),
    noFundoDaEstufa: { paraBrisa: doParaBrisa(yFundo), vidroTraseiro: doVidroTraseiro(yFundo) },
    yFundoDaEstufa: yFundo,
    xCinturaDaEstufa: naAltura(naCurva, E.bordaLateral, yFundo)[0],
  };
}

/* as quinas em pé de uma ponta com um lado: a face reta com a lateral e, embaixo, a saia com o pé da lateral */
const daPonta = (nome, saia, face, lado) => [
  { nome: `${nome}${lado}`, entre: [`lado.${face}`, `frente.lateral${lado}`] },
  { nome: `${nome}Saia${lado}`, entre: [`lado.${saia}`, `frente.peDaLateral${lado}`] },
];
const comRaio = (raio, quinas) => quinas.map((q) => ({ ...q, raio, faces: FACES_DA_CURVA }));

/** As vistas do corpo de baixo arredondado. */
export function corpoArredondado({ A, raio, corpo, perfil, arcoD, arcoT, basePB, baseTampa }) {
  const ML = A.meiaLargura;
  const yTopo = corpo.at(-1)[1];
  const { saiaD, saiaT, capo, nariz, zFrente, zTras } = perfil;
  const [quinaD, quinaT] = [saiaD.at(-1), saiaT[0]];
  const cantoDeTras = [zTras, yTopo];
  const zs = [zTras - 1, zFrente + 1];
  return {
    lado: {
      trechos: {
        beiraDoArcoDianteiro: [arcoD.at(-1), saiaD[0]],
        saiaDianteira: saiaD,
        frente: [quinaD, nariz],
        capo: [nariz, ...capo, basePB],
        alto: [basePB, baseTampa, cantoDeTras],
        traseira: [cantoDeTras, quinaT],
        saiaTraseira: saiaT,
        beiraDoArcoTraseiro: [saiaT.at(-1), arcoT[0]],
        arcoTraseiro: arcoT,
        soleira: [arcoT.at(-1), arcoD[0]],
        arcoDianteiro: arcoD,
      },
    },
    frente: {
      trechos: {
        fundo: [[-corpo[0][0], corpo[0][1]], corpo[0]],
        peDaLateralEsq: corpo.slice(0, 2),
        lateralEsq: [corpo[1], [ML, yTopo + 1]],
        topo: [[ML, yTopo + 1], [-ML, yTopo + 1]],
        lateralDir: espelho([corpo[1], [ML, yTopo + 1]]),
        peDaLateralDir: espelho(corpo.slice(0, 2)),
      },
    },
    planta: { trechos: retangulo(['tras', 'ladoEsq', 'diante', 'ladoDir'], [-ML - 1, ML + 1], zs) },
    quinas: comRaio(raio, [
      { nome: 'bico', entre: ['lado.frente', 'lado.capo'] },
      { nome: 'fimDoAlto', entre: ['lado.alto', 'lado.traseira'] },
      ...Object.keys(LADOS).flatMap((l) => [
        { nome: `capo${l}`, entre: ['lado.capo', `frente.lateral${l}`] },
        { nome: `alto${l}`, entre: ['lado.alto', `frente.lateral${l}`] },
        ...daPonta('cantoDianteiro', 'saiaDianteira', 'frente', l),
        ...daPonta('cantoTraseiro', 'saiaTraseira', 'traseira', l),
      ]),
    ]),
  };
}

/** As vistas da cabine arredondada, que desce dentro do corpo pelas retas das quatro faces dela. */
export function estufaArredondada({ A, raio, estufa, topoD, topoT, noFundoDaEstufa: { paraBrisa, vidroTraseiro }, xCinturaDaEstufa: xFundo, yFundoDaEstufa: yFundo }) {
  const xAlto = estufa.at(-1)[0];
  const ladoEsq = [[xFundo, yFundo], [xAlto, A.altura]];
  return {
    lado: { trechos: { paraBrisa: [paraBrisa, topoD], teto: [topoD, topoT], vidroTraseiro: [topoT, vidroTraseiro], fundo: [vidroTraseiro, paraBrisa] } },
    frente: { trechos: { vidroLateralEsq: ladoEsq, teto: [ladoEsq[1], [-xAlto, A.altura]], vidroLateralDir: espelho(ladoEsq), fundo: [[-xFundo, yFundo], ladoEsq[0]] } },
    planta: { trechos: retangulo(['tras', 'ladoEsq', 'diante', 'ladoDir'], [-xFundo - 1, xFundo + 1], [vidroTraseiro[0] - 1, paraBrisa[0] + 1]) },
    quinas: comRaio(raio, [
      { nome: 'testeira', entre: ['lado.paraBrisa', 'lado.teto'] },
      { nome: 'nuca', entre: ['lado.teto', 'lado.vidroTraseiro'] },
      ...Object.keys(LADOS).flatMap((l) => [
        { nome: `colunaDianteira${l}`, entre: ['lado.paraBrisa', `frente.vidroLateral${l}`] },
        { nome: `colunaTraseira${l}`, entre: ['lado.vidroTraseiro', `frente.vidroLateral${l}`] },
        { nome: `beiral${l}`, entre: ['lado.teto', `frente.vidroLateral${l}`] },
      ]),
    ]),
  };
}

/** As vistas de um para-choque, com a curva do canto paralela à da lataria atrás dele. */
export function paraChoqueArredondado(nome, pc, { A, raio, corpo, perfil }) {
  const ML = A.meiaLargura;
  const s = Math.sign(pc.zAte);
  const saliencia = Math.abs(pc.zAte - (s > 0 ? perfil.zFrente : perfil.zTras));
  const curva = cantoArredondado([0, pc.zAte], [ML, pc.zAte], [ML, 0], { raio: raio + saliencia, faces: FACES_DA_CURVA });
  const fundo = pc.zDe - s;
  const planta = [...curva, [ML, fundo], [-ML, fundo], ...curva.map(([x, z]) => [-x, z]).reverse()];
  const [z0, z1] = [Math.min(pc.zDe, pc.zAte + s), Math.max(pc.zDe, pc.zAte + s)];
  const secao = [...corpo.slice(0, 2), [ML, pc.yAte + 1]];
  return {
    lado: { trechos: retangulo([`${nome}Baixo`, `${nome}Z1`, `${nome}Cima`, `${nome}Z0`], [z0, z1], [pc.yDe, pc.yAte]) },
    frente: { trechos: { [`${nome}Secao`]: [...secao, ...espelho(secao), secao[0]] } },
    planta: { trechos: { [`${nome}Planta`]: [...planta, planta[0]] } },
  };
}

/** O contorno de fora da luz na planta, em [x, z], de `x0` na face da ponta ao fim da dobra, pela curva do canto. */
export function contornoDaLuz(x0, { contorno, z }) {
  const s = Math.sign(contorno[0][1]);
  const pts = [[x0, contorno[0][1]], ...contorno, [contorno.at(-1)[0], contorno.at(-1)[1] - s * 1000]];
  /* até 5 mm além do fim, que o lado corta */
  const k = pts.findIndex(([, zz]) => s * (z - s * 5 - zz) > 0);
  const [a, b] = [pts[k - 1], pts[k]];
  const t = (z - s * 5 - a[1]) / (b[1] - a[1]);
  return [...pts.slice(0, k), [a[0] + t * (b[0] - a[0]), z - s * 5]];
}
