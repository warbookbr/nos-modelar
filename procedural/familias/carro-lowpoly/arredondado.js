/* arredondado.js — o carro com `raioDosCantos` acima de zero, em mm: as quinas da lataria arredondadas em faces planas, pelas `quinas` de
   `solidoPelasVistas` (procedural/nucleo/quinas-arredondadas.js), e o que acompanha a curva: a cintura, a moldura das janelas, as luzes e os
   para-choques.

   UMA FAIXA SÓ. O corpo de baixo vira um bloco convexo: o capô desce do pé do para-brisa, que passa à altura da cintura, e a cintura segue
   reta até a face de trás, sem o degrau do para-brisa, o chanfro do ombro nem a quebra da tampa. A quina entre o lado e o alto é uma faixa contínua, do bico à
   traseira, com o mesmo raio das quinas em pé e das dos bicos, e nos quatro vértices as três se fecham no remendo do ajudante. No ensaio de
   2026-12-26 cada trecho tinha a sua faixa, de raio próprio: elas se cruzavam em lascas no bico, acabavam em ponta embaixo do para-choque e
   morriam uma contra a outra no pé das colunas.
   A CABINE pousa no plano de cima do corpo: a face lateral dela nasce na linha de dentro da faixa da cintura, que passa inteira por fora, e toda
   linha de coluna acaba nessa linha ou no plano. Até 2026-12-26 ela pousava no meio da curva, e as linhas das colunas acabavam em dente dentro
   da faixa. O pé da cabine, canto para dentro, fica vivo.
   O RAIO é um só no carro: o pedido, ou o que cabe em volta da roda (`raioQueCabe`).
   A TRASEIRA EM PÉ (hatch, perua, SUV, van) ganha uma prateleira de um raio entre o vidro e a face de trás (`PRATELEIRA_MINIMA`).
   A PICAPE e o CONVERSÍVEL deixam a borda plana e a curva inteiras em volta da caçamba e do vão (`meiaAbertura`), que têm os cantos vivos. A
   moldura do para-brisa arredonda os dois cantos de cima, com as colunas vivas, e a barra e a capota (`cabine-aberta.js`) usam o mesmo raio.

   Referencial do ajudante: [x lateral, y altura, z comprimento]; lado em [z, y], frente em [x, y] e planta em [x, z]. Função pura e
   determinística. */
import { cantoArredondado } from '../../nucleo/quinas-arredondadas.js';
import { ladoDaMoldura } from './cabine-aberta.js';
import { arcoNaQuina } from './contornos.js';

/** Quantas faces planas tem cada curva. */
export const FACES_DA_CURVA = 2;
/* numa quina de 90 graus, o recuo da aresta do meio da curva, nos dois eixos, em raios */
const NO_MEIO = 1 - Math.SQRT1_2 / Math.cos(Math.PI / 12);
/* a moldura das janelas em raios: a largura que a curva da coluna toma, 0,73 numa de 90 graus e menos na que gira menos, e a folga até o vidro */
const MOLDURA = 0.745;
const FOLGA_DO_VIDRO = 0.06;
/* e na da nuca do vidro em pé, onde a tira tem a largura do carro */
const FOLGA_NA_NUCA = 0.08;
/* quanto a cabine desce dentro do corpo, em raios, abaixo do plano em que pousa */
const DENTRO_DO_CORPO = 0.2;
/* a menor prateleira entre o pé do vidro traseiro e a face de trás, em raios: a curva e uma faixa plana. O carro de traseira em pé, que quase
   não tem prateleira, recebe esta, com a nuca indo para a frente junto. A cabine pousada também na curva de trás punha o pé da coluna em cima do
   remendo do vértice; com o vidro na linha de dentro da curva, a 0,73, sobra entre a coluna e o vértice um triângulo plano cercado de faixas */
const PRATELEIRA_MINIMA = 1;
/* a largura da borda plana e da curva juntas em volta do que se abre no alto da lataria (a caçamba), em raios */
const BORDA_DA_ABERTURA = 1.1;
/* quanto a dobra de baixo da lateral fica abaixo dos para-choques, em raios, ou então ela sobe à linha deles */
const DOBRA_EMBAIXO = 0.15;
/** A tira de lataria em volta dos vidros, em raios pedidos: embaixo das janelas do lado, a que a cabine mostrava ali quando pousava no meio da
    curva, e a menor entre cada vidro e a curva das colunas e do teto. Pelo raio que coube, a dos carros pequenos afinava, e o trecho dela entre
    duas janelas saía em triângulos finos. */
export const TIRA_DOS_VIDROS = 0.33;
/** Quanto o capô pode mudar de inclinação, em graus. O da van e o da minivan mudavam 26 e 18 a dois raios da ponta, e a faixa dobrava junto do
    vértice; os outros mudam até 12, a três raios ou mais. */
export const QUEBRA_DO_CAPO = 15;
const LADOS = Object.freeze({ Esq: 1, Dir: -1 });
const naAltura = ([xa, ya], [xb, yb], y) => [xa + ((xb - xa) * (y - ya)) / (yb - ya), y];
const espelho = (pts) => pts.map(([x, y]) => [-x, y]).reverse();
const retangulo = (nomes, [u0, u1], [v0, v1]) => ({ [nomes[0]]: [[u0, v0], [u1, v0]], [nomes[1]]: [[u1, v0], [u1, v1]], [nomes[2]]: [[u1, v1], [u0, v1]], [nomes[3]]: [[u0, v1], [u0, v0]] });

/* a menor lateral lisa entre o alto do arco da roda e a curva da cintura, e entre o alto do farol e a do bico, em raios */
const ACIMA_DO_ARCO = 0.15;
const ACIMA_DO_FAROL = 0.2;
/* a de cima do farol, também em larguras do carro: a tira vai de um lado ao outro, e com 1,1% da largura saía em triângulos finos */
const ACIMA_DO_FAROL_NA_LARGURA = 0.0125;
/* até onde o acerto leva o vértice do arco para a dobra da lateral, em raios */
const ALCANCE_DO_ARCO = 0.07;
/* o que uma curva de `giro` graus toma de cada face vizinha, em raios */
const toma = (giro) => { const g = (giro * Math.PI) / 180; return Math.tan(g / 2) - Math.tan(g / (2 * (FACES_DA_CURVA + 1))); };

/* A linha em que o farol, a lanterna e o para-choque acabam, em [x, z]: a aresta do meio da curva do canto em pé, com `zFace` a face da ponta. No
   fim da curva, o para-choque de 19 das 38 pontas ficaria a menos de `TIRA_ANTES_DO_ARCO` (`contornos.js`) do arco da roda */
const linhaDoCanto = (ML, zFace, raio) => [ML - NO_MEIO * raio, zFace - Math.sign(zFace) * NO_MEIO * raio];

/* a linha do capô, do nariz ao pé do para-brisa, em [z, y]: a da folha, ou reta quando ela quebra mais que `QUEBRA_DO_CAPO` */
function linhaDoCapo({ daFrente: { nariz }, linhaFrente }, pe) {
  const capo = [...linhaFrente.slice(linhaFrente.findIndex((q) => q[0] === nariz[0] && q[1] === nariz[1])), pe];
  const graus = capo.slice(1).map((q, i) => (Math.atan2(q[1] - capo[i][1], capo[i][0] - q[0]) * 180) / Math.PI);
  return graus.some((g, i) => i && graus[i - 1] - g > QUEBRA_DO_CAPO) ? [nariz, pe] : capo;
}

/** O raio dos cantos do carro: o pedido, ou o menor dos dois que a lataria deixa em volta da roda. A curva em pé cabe na tira entre a face da
    ponta e o arco, na altura em que a lateral dobra, e a da cintura, no que sobra entre o alto do arco e o do capô ou da lataria. */
export function raioQueCabe(E) {
  const { A, p, corpo, basePB, daFrente: { nariz }, deTras } = E;
  const meiaCorda = Math.sqrt(Math.max(0, A.raioDoArco ** 2 - (corpo[1][1] - A.R) ** 2));
  const capo = linhaDoCapo(E, basePB).reverse();
  const k = Math.max(1, capo.findIndex(([z]) => z >= A.zD));
  const [, yCapo] = basePB[0] >= A.zD ? basePB : [A.zD, capo[k - 1][1] + ((capo[k][1] - capo[k - 1][1]) * (A.zD - capo[k - 1][0])) / (capo[k][0] - capo[k - 1][0])];
  const sobreOArco = Math.min(yCapo, corpo.at(-1)[1]) - A.R - A.raioDoArco;
  return Math.min(p.raioDosCantos, nariz[0] - A.zD - meiaCorda, A.zT - meiaCorda - deTras.altoDaFaceTraseira[0], sobreOArco / (toma(90) + ACIMA_DO_ARCO));
}

/** Os parâmetros do carro arredondado: a moldura das janelas que a curva das colunas pede, quando é maior que a do pedido, e as escolhas de
    forma que ele não lê, na opção que ele constrói: o bloco não tem chanfro de ombro, quebra da tampa, corte de canto nem teto de três faces. */
export function parametrosComRaio(E, raio) {
  const { p, basePB, topoD, baseTampa, topoT, estufa } = E;
  const inclinada = ([u0, v0], [u1, v1]) => (u0 - u1) / Math.hypot(u1 - u0, v1 - v0);
  const doLado = inclinada(estufa[0], estufa.at(-1));
  const giro = (sobe) => (Math.acos(doLado * sobe) * 180) / Math.PI;
  const colunas = E.cabineAberta ? [90] : [giro(inclinada(basePB, topoD)), giro(-inclinada(baseTampa, topoT))];
  const nuca = E.cabineAberta ? 0 : (Math.acos(inclinada(topoT, baseTampa)) * 180) / Math.PI;
  const pede = raio * Math.max(MOLDURA, ...colunas.map((g) => toma(g) + FOLGA_DO_VIDRO), toma(nuca) + FOLGA_NA_NUCA);
  return { ...p, molduraDaJanela: Math.max(pede, p.molduraDaJanela), ombro: 'simples', portaMalas: 'tampa-no-pe', teto: 'plano-sem-chanfro', cantos: 'reto', ombroNaFrente: 'afinando' };
}

/* as larguras de lataria em volta dos vidros, da linha de cada coluna ou do teto ao vidro, em mm: a curva e a tira, ou a moldura, se maior. A
   coluna gira o mesmo dos dois lados dela */
function margensDosVidros({ p, basePB, topoD, topoT, estufa }, baseTampa, raio) {
  const inclinada = ([u0, v0], [u1, v1]) => (u0 - u1) / Math.hypot(u1 - u0, v1 - v0);
  const doLado = inclinada(estufa[0], estufa.at(-1));
  const margem = (cosseno) => Math.max(p.molduraDaJanela, toma((Math.acos(cosseno) * 180) / Math.PI) * raio + TIRA_DOS_VIDROS * p.raioDosCantos);
  const [frente, tras] = [inclinada(basePB, topoD), -inclinada(baseTampa, topoT)];
  return { paraBrisa: { lado: margem(doLado * frente), alto: margem(frente) }, vidroTraseiro: { lado: margem(doLado * tras), alto: margem(tras) } };
}

/* um polígono convexo em [z, y] cortado a `d` mm para dentro de cada reta [p, q], que tem o carro à direita; o que já está dentro sai igual */
function recuada(pol, retas, d) {
  return retas.reduce((anel, [p, q]) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const n = [(q[1] - p[1]) / L, -(q[0] - p[0]) / L];
    const s = ([z, y]) => n[0] * (z - p[0]) + n[1] * (y - p[1]) - d;
    if (anel.every((v) => s(v) >= -1e-9)) return anel;
    return anel.flatMap((a, i) => {
      const b = anel[(i + 1) % anel.length];
      const [sa, sb] = [s(a), s(b)];
      return [...(sa >= 0 ? [a] : []), ...((sa >= 0) !== (sb >= 0) ? [[a[0] + ((b[0] - a[0]) * sa) / (sa - sb), a[1] + ((b[1] - a[1]) * sa) / (sa - sb)]] : [])];
    });
  }, pol);
}

/* a janela afastada `d` mm da reta de uma coluna: o lado dela que passa em parte anda inteiro, sem mudar de inclinação, porque o corte só do
   pedaço que passa deixava uma quebra no alto dele, de 85 mm na perua; nos outros casos ela é cortada */
function afastada(janela, reta, d) {
  const [p, q] = reta;
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const porMm = (q[1] - p[1]) / L;
  const s = ([z, y]) => porMm * (z - p[0]) - ((q[0] - p[0]) / L) * (y - p[1]) - d;
  const passam = janela.filter((v) => s(v) < -1e-9);
  const n = janela.length;
  const lado = janela.findIndex((a, i) => { const b = janela[(i + 1) % n]; return Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]) && passam.every((v) => v === a || v === b); });
  if (passam.length !== 1 || lado < 0) return recuada(janela, [reta], d);
  const anda = -s(passam[0]) / porMm;
  return janela.map((v, i) => (i === lado || i === (lado + 1) % n ? [v[0] + anda, v[1]] : v));
}

/* a janela cortada na altura do peitoril, com os cantos de baixo inteiros: o lado que acabaria nele num trecho mais curto que a moldura some, e
   o vizinho de cima, paralelo à coluna, desce reto até lá */
function noPeitoril(janela, y, moldura) {
  const anel = recuada(janela, [[[1, y], [0, y]]], 0);
  const embaixo = (q) => Math.abs(q[1] - y) < 1e-6;
  const n = anel.length;
  return anel.flatMap((q, i) => {
    if (embaixo(q)) {
      const passo = embaixo(anel[(i + 1) % n]) ? -1 : 1;
      const [a, b] = [1, 2].map((k) => anel[(i + passo * k + 2 * n) % n]);
      return [a[1] - y < moldura && b[1] > a[1] ? naAltura(a, b, y) : q];
    }
    const lado = [1, -1].some((d) => embaixo(anel[(i + d + n) % n]));
    return lado && q[1] - y < moldura ? [] : [q];
  });
}

/** A meia largura do que se abre no alto da lataria, com a borda plana e a curva em volta. */
export const meiaAbertura = (A, raio) => A.meiaLargura - BORDA_DA_ABERTURA * raio;

/* onde a curva do bico começa na face da frente, em y */
function yDaCurvaDoBico({ nariz, capo }, pe, raio) {
  const [z, y] = capo[0] ?? pe;
  return nariz[1] - toma(90 - (Math.atan2(y - nariz[1], nariz[0] - z) * 180) / Math.PI) * raio;
}

/* as seções por onde passam as linhas das portas, meio lado, em [x, y]: a do corpo sozinho, com a curva da cintura inteira, e a com a cabine,
   que sai do fim dela */
function secoesDoLado(corpo, altoDaCabine, raio) {
  const secaoDoCorpo = [...corpo.slice(0, 2), ...cantoArredondado(corpo[1], corpo.at(-1), [0, corpo.at(-1)[1]], { raio, faces: FACES_DA_CURVA })];
  return { secaoDoCorpo, secaoComACabine: [...secaoDoCorpo, altoDaCabine] };
}

/** O esqueleto com a cintura arredondada: o corpo de baixo como bloco convexo, a cabine pousada na linha de dentro da curva e as luzes dobrando com ela. */
export function cinturaArredondada(E, raio) {
  const { A } = E;
  const ML = A.meiaLargura;
  const yTopo = E.corpo.at(-1)[1];
  const zTras = E.deTras.altoDaFaceTraseira[0];
  /* a seção: a lateral sobe reta até o alto. Ela dobra embaixo dos para-choques, ou na linha de baixo deles: a dobra no meio de um cortava a curva em pé em ponta */
  const [pe, dobra] = E.corpo;
  const yBaixo = Math.min(E.paraChoques.dianteiro.yDe, E.paraChoques.traseiro.yDe);
  const naLinha = dobra[1] > yBaixo - DOBRA_EMBAIXO * raio;
  const yDobra = naLinha ? yBaixo : dobra[1];
  const corpo = [pe, [ML, yDobra], [ML, yTopo]];
  const caixas = naLinha ? Object.fromEntries(Object.entries(E.paraChoques).map(([k, pc]) => [k, { ...pc, yDe: yBaixo }])) : E.paraChoques;
  /* o para-choque acaba na linha do canto, com a curva dele fechando nela, sem parede na ponta */
  const paraChoques = Object.fromEntries(Object.entries(caixas).map(([k, pc]) => {
    const [xDe, zDe] = linhaDoCanto(ML, pc.zAte > 0 ? E.daFrente.nariz[0] : zTras, raio);
    return [k, { ...pc, xDe, zDe }];
  }));
  /* a face lateral da cabine nasce onde a curva da cintura encontra o plano de cima, e sobe à borda de antes */
  const peDaCabine = [ML - toma(90) * raio, yTopo];
  const yFundo = yTopo - DENTRO_DO_CORPO * raio;
  /* o vidro traseiro, com o pé e a nuca indo juntos para a frente até caber a prateleira */
  const falta = E.cabineAberta ? 0 : Math.max(0, zTras + PRATELEIRA_MINIMA * raio - E.baseTampa[0]);
  const topoT = falta ? [E.topoT[0] + falta, E.topoT[1]] : E.topoT;
  const estufa = [peDaCabine, naAltura(peDaCabine, E.bordaLateral, A.altura)];
  /* as retas do para-brisa e do vidro traseiro, estendidas à altura pedida, em [z, y] */
  const descer = (pe, alto) => (y) => naAltura(pe, alto, y).slice();
  const doParaBrisa = descer(E.basePB, E.topoD);
  /* o perfil do bloco: as saias embaixo dos para-choques, as duas faces em pé e o capô. O bloco do para-choque é peça à parte */
  const zFrente = E.daFrente.nariz[0];
  const doVidroTraseiro = descer([E.baseTampa[0] + falta, E.baseTampa[1]], topoT);
  /* a saia dobra na altura em que a lateral dobra, e a linha dá a volta no carro. Ela desce até o fundo da lateral: a folha a deixa até 64 mm
     acima, e por baixo dela aparecia a parede da caixa de roda, uma tira escura */
  const ateOFundo = (de, ate) => naAltura(de, ate, pe[1]);
  const perfil = {
    zFrente,
    saiaD: [ateOFundo([zFrente, yDobra], E.linhaFrente[0]), [zFrente, yDobra]],
    nariz: E.daFrente.nariz,
    capo: linhaDoCapo(E, doParaBrisa(yTopo)).slice(1, -1),
    zTras,
    saiaT: [[zTras, yDobra], ateOFundo([zTras, yDobra], E.linhaTraseira.at(-1))],
  };
  /* as luzes: a que dobra o canto segue a curva e acaba na linha do canto, como o para-choque */
  const canto = (ponta) => {
    const z = ponta === 'frente' ? zFrente : zTras;
    const s = ponta === 'frente' ? 1 : -1;
    return cantoArredondado([0, z], [ML, z], [ML, z - s * Math.abs(zFrente - zTras) / 2], { raio, faces: FACES_DA_CURVA });
  };
  const luzes = Object.fromEntries(Object.entries(E.luzes).map(([ponta, luz]) => {
    if (!luz) return [ponta, luz];
    const curva = canto(ponta);
    const s = luz.sentido;
    /* na frente baixa, as luzes descem até sobrar lataria entre elas e a curva do bico */
    const yCurva = ponta === 'frente' ? yDaCurvaDoBico(perfil, doParaBrisa(yTopo), raio) : yTopo - toma(90) * raio;
    const desce = Math.max(0, Math.max(...luz.pecas.map((q) => q.y[1])) - (yCurva - Math.max(ACIMA_DO_FAROL * raio, ACIMA_DO_FAROL_NA_LARGURA * 2 * ML)));
    const pecas = luz.pecas.map((q) => (desce ? { ...q, y: q.y.map((y) => y - desce) } : q)).map((peca) => {
      if (!peca.dobra) return peca;
      return { ...peca, dobra: { ...peca.dobra, z: linhaDoCanto(ML, curva[0][1], raio)[1], contorno: curva, x: ML } };
    });
    return [ponta, { ...luz, pecas }];
  }));
  /* as janelas do lado param antes da curva das colunas e do teto, e deixam o peitoril embaixo */
  const yPeitoril = yTopo + TIRA_DOS_VIDROS * E.p.raioDosCantos;
  const margens = E.cabineAberta ? null : margensDosVidros({ ...E, topoT, estufa }, [E.baseTampa[0] + falta, E.baseTampa[1]], raio);
  const cortada = (janela) => [
    [afastada, [E.topoD, doParaBrisa(yFundo)], margens.paraBrisa.lado],
    [(anel, reta, d) => recuada(anel, [reta], d), [topoT, E.topoD], E.p.molduraDaJanela],
    [afastada, [doVidroTraseiro(yFundo), topoT], margens.vidroTraseiro.lado],
  ].reduce((anel, [como, reta, d]) => como(anel, reta, d), janela);
  const janelas = Object.fromEntries(Object.entries(E.janelas).map(([nome, janela]) => [nome, noPeitoril(cortada(janela), yPeitoril, E.p.molduraDaJanela)]));
  const cacamba = E.cacamba && (() => {
    const x = Math.min(E.cacamba.x, meiaAbertura(A, raio));
    /* a linha da tampa sobe pela curva de trás */
    const linhaDaTampa = { ...E.cacamba.linhaDaTampa, pts: [[zTras, E.cacamba.linhaDaTampa.pts[0][1]], ...cantoArredondado([zTras, yDobra], [zTras, yTopo], [zTras + 10 * raio, yTopo], { raio, faces: FACES_DA_CURVA })] };
    return { ...E.cacamba, x, linhaDaTampa, zTras: zTras + ML - x, volume: { ...E.cacamba.volume, x: Math.min(E.cacamba.volume.x, x - (E.cacamba.x - E.cacamba.volume.x)) } };
  })();
  /* o arco também desce até o fundo da lateral nas duas pontas do carro. Com o acerto, ele é alinhado com a dobra da lateral, que é outra */
  const alinhado = (arco, z) => (E.acerto ? arcoNaQuina(arco, z, A, yDobra, ALCANCE_DO_ARCO * raio) : arco);
  const noFundo = (arco) => [...arco.slice(0, -1), arco.at(-1)[1] > pe[1] ? naAltura(arco.at(-2), arco.at(-1), pe[1]) : arco.at(-1)];
  return {
    ...E,
    raio,
    arcoD: noFundo(alinhado(E.arcoD, A.zD)),
    arcoT: noFundo([...alinhado(E.arcoT, A.zT)].reverse()).reverse(),
    margensDosVidros: margens,
    topoT,
    janelas,
    cacamba,
    paraChoques,
    corpo,
    estufa,
    perfil,
    luzes,
    ...secoesDoLado(corpo, estufa.at(-1), raio),
    basePB: doParaBrisa(yTopo),
    baseTampa: doVidroTraseiro(yTopo),
    noFundoDaEstufa: { paraBrisa: doParaBrisa(yFundo), vidroTraseiro: doVidroTraseiro(yFundo) },
    yFundoDaEstufa: yFundo,
    xCinturaDaEstufa: naAltura(peDaCabine, E.bordaLateral, yFundo)[0],
  };
}

/* as quinas em pé de uma ponta com um lado: a face reta com a lateral e, embaixo, a saia com o pé da lateral */
const daPonta = (nome, saia, face, lado) => [
  { nome: `${nome}${lado}`, entre: [`lado.${face}`, `frente.lateral${lado}`] },
  { nome: `${nome}Saia${lado}`, entre: [`lado.${saia}`, `frente.peDaLateral${lado}`] },
];
const comRaio = (raio, quinas) => quinas.map((q) => ({ ...q, raio, faces: FACES_DA_CURVA }));

/** As vistas do corpo de baixo arredondado. */
export function corpoArredondado({ A, raio, corpo, perfil, arcoD, arcoT, basePB, baseTampa, cabineAberta }) {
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
        alto: cabineAberta ? [basePB, cantoDeTras] : [basePB, baseTampa, cantoDeTras],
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
    planta: { trechos: retangulo(['tras', 'ladoEsq', 'diante', 'ladoDir'], [-xFundo - 1, xFundo + 1], [Math.min(vidroTraseiro[0], topoT[0]) - 1, paraBrisa[0] + 1]) },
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

/** As vistas da moldura do para-brisa do conversível: a cabine sem o que fica atrás dela, com o canto de cima arredondado na frente. As
    colunas, de menos de um raio de espessura, ficam vivas. */
export function molduraArredondada({ A, raio, estufa, cabineAberta: M, noFundoDaEstufa: { paraBrisa: pe }, xCinturaDaEstufa: xFundo, yFundoDaEstufa: yFundo }) {
  const { paraBrisa: [, topo], travessa, trasDaMoldura: [topoDeTras, noPeDoVidro] } = ladoDaMoldura(M, yFundo);
  const ladoEsq = [[xFundo, yFundo], [estufa.at(-1)[0], A.altura]];
  const peDeTras = [noPeDoVidro[0], yFundo];
  return {
    lado: { trechos: { paraBrisa: [pe, topo], travessa, trasDaMoldura: [topoDeTras, noPeDoVidro, peDeTras], fundo: [peDeTras, pe] } },
    frente: { trechos: { vidroLateralEsq: ladoEsq, teto: [ladoEsq[1], [-ladoEsq[1][0], A.altura]], vidroLateralDir: espelho(ladoEsq), fundo: [[-xFundo, yFundo], ladoEsq[0]] } },
    planta: { trechos: retangulo(['tras', 'ladoEsq', 'diante', 'ladoDir'], [-xFundo - 1, xFundo + 1], [Math.min(topoDeTras[0], peDeTras[0]) - 1, pe[0] + 1]) },
    quinas: comRaio(raio, Object.keys(LADOS).map((l) => ({ nome: `beiral${l}`, entre: ['lado.travessa', `frente.vidroLateral${l}`] }))),
  };
}

/** As vistas de um para-choque, com a curva do canto dele, das mesmas faces da lataria, da frente à linha em que ele acaba (`xDe`, `zDe`). */
export function paraChoqueArredondado(nome, pc, { A, corpo }) {
  const ML = A.meiaLargura;
  const s = Math.sign(pc.zAte);
  const curva = cantoArredondado([0, pc.zAte], [pc.xDe, pc.zAte], [pc.xDe, 0], { raio: Math.abs(pc.zAte - pc.zDe) / toma(90), faces: FACES_DA_CURVA });
  const fundo = pc.zDe - s;
  const planta = [...curva, [pc.xDe, fundo], [-pc.xDe, fundo], ...curva.map(([x, z]) => [-x, z]).reverse()];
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
