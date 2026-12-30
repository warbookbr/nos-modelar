/* realista-nivel-celular.js — o robô realista no nível de celular, e de longe no computador: os 24 ossos comuns, um motor por eixo de 4 a 10 lados e cada volume refeito com poucas
   seções, medidas do mesmo arranjo e das mesmas superfícies do realista. Sem parafuso, cabo, linha de painel nem luz. Dois materiais, que o pacote junta num só com a cor no vértice:
   a pintura prata, que inclui a gola, o foco do visor, os dedos e as tampas do quadril, e o preto, que fica com os motores, o visor, a cintura, o pescoço, o pé, o polegar, as peças pequenas do tornozelo, as cápsulas da cabeça e as solas. Milímetro no repouso, lado esquerdo (+x); o direito é o espelho. */
import { arranjoDoRealista } from './realista-arranjo.js';
import { casca, espelhar, faixa, prisma } from './carcaca-solidos.js';
import { oval, perfil } from './realista-pernas-loft.js';
import { loft } from './realista-tronco-casca.js';
import { corpoDoTronco } from './realista-tronco-peito.js';
import { montarRobo } from './robo.js';

/* os lados de cada motor: 10 no do joelho, 8 nos que ficam à vista na silhueta, 6 nos pequenos e 4 nos que a carcaça cobre */
export const LADOS_DO_NIVEL = Object.freeze({
  canela: 10,
  tronco: 8, 'quadril-abrir': 8, antebraco: 8, coxa: 8,
  braco: 6, 'ombro-inclinar': 6, mao: 6, 'quadril-inclinar': 4, tornozelo: 6, pe: 6, 'ombro-abrir': 4,
});
export const TETO = Object.freeze({ triangulos: 1800, vertices: 2250 });

const RAD = Math.PI / 180;
const mistura = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const soma = (a, b) => a.map((v, i) => v + b[i]);
/* o anel no plano horizontal à altura `h`, a partir de pontos (x, z) */
const deitado = (h, pontos) => pontos.map(([x, z]) => [x, h, z]);
/* os `n` pontos de uma volta oval deitada: o primeiro em +x */
const roda = (h, n, q) => deitado(h, oval({ e: 2, ...q }, n));

/** Os motores do arranjo, cada um no osso pai do que gira, no mesmo centro, eixo, diâmetro e espessura do realista. */
function motoresDoNivel(arranjo, ossos) {
  return ossos.filter((o) => o.pai !== null).map((o) => {
    const q = arranjo.motores[o.nome], lados = LADOS_DO_NIVEL[o.nome.split('.')[0]];
    return { nome: `motor-${o.nome}`, osso: o.pai, material: 'preto', motor: { osso: o.nome, ...q }, ...disco(q.centro, q.eixo, q.diametro, q.espessura, lados) };
  });
}
/* o disco de `lados` faces, com o lado liso e um vértice no primeiro eixo do plano */
function disco(centro, eixo, diametro, espessura, lados, fase = 0) {
  const anel = (s) => Array.from({ length: lados }, (_, i) => {
    const t = (2 * Math.PI * (i + fase)) / lados, p = [...centro];
    p[eixo] += (s * espessura) / 2; p[(eixo + 1) % 3] += (diametro / 2) * Math.cos(t); p[(eixo + 2) % 3] += (diametro / 2) * Math.sin(t);
    return p;
  });
  return casca([anel(-1), anel(1)], 65);
}

/* ---------------- o meio: bacia, cintura, tronco, pescoço e cabeça ---------------- */

/* a bacia em quatro seções da tabela do realista: estreita embaixo, o miolo dos motores e a mesa larga no alto */
function bacia(um, { p, motores }) {
  const cintura = motores.tronco, inclinar = motores['quadril-inclinar.E'];
  const teto = cintura.centro[1] - cintura.espessura / 2 + 0.3, miolo = inclinar.centro[0] + inclinar.espessura / 2 + 0.5, q = p.quadril;
  /* altura, meia largura, trás, frente, canto */
  const secoes = [[q - 48, 30, 42, 46, 2.6], [q + 44, miolo, 57, 59, 3.2], [teto, 91.5, 58.8, 60.8, 3.6]];
  um('bacia', 'bacia', 'prata', casca(secoes.map(([h, w, tras, frente, e]) => roda(h, 6, { u: 0, v: 0, um: w, ua: w, vm: tras, va: frente, e })), 80));
}

/* a cintura sobre o motor: o tambor preto */
function cintura(um, { p, motores }) {
  const motor = motores.tronco, de = motor.centro[1] + motor.espessura / 2 + 3.2, c = p.cintura;
  /* oval: um pouco mais largo de lado que de frente, para acompanhar a carenagem dos dois rumos */
  const volta = (h, lado, atras, frente) => roda(h, 8, { u: 0, v: 0, um: lado, ua: lado, vm: atras, va: frente });
  um('cintura', 'tronco', 'preto', casca([volta(de, 67.3, 65.4, 64.4), volta(c + 87, 63.9, 62.2, 61.4)], 70));
}

/* as voltas do tronco, na fração da superfície do realista: 0 na frente, 0,25 no lado +x, 0,5 atrás */
const VOLTAS = [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88];

/* o peito em V: a beirada de baixo do peitoral vira um degrau no próprio tronco, baixo no meio e subindo para os flancos */
function tronco(um, { p }) {
  const L = corpoDoTronco(p), c = p.cintura, o = p.ombro;
  const v = (u) => {
    const k = Math.min(1, Math.abs(L.ponto(u, c + 200)[0]) / 100);
    return c + 172 + 52 * k ** 1.25;
  };
  const frente = (u) => Math.cos(2 * Math.PI * u);
  const anel = (h, fora) => VOLTAS.map((u) => L.afastado(u, typeof h === 'function' ? h(u) : h, fora(frente(u))));
  um('tronco', 'tronco', 'prata', casca([
    anel(c + 84, (k) => (k < -0.5 ? 0 : 2.4)),
    anel((u) => v(u) - 12, (k) => (k > 0.5 ? -0.5 : k < -0.5 ? 2 : 3.6)),
    anel(v, (k) => (k > 0.5 ? 10 : k > 0 ? 6 : k > -0.5 ? 5.6 : 4)),
    anel(o + 20, (k) => (k > 0.5 ? 12 : k > -0.5 ? 5.6 : 4)),
    anel(o + 49, (k) => (k > 0 ? 5 : 4)),
  ], 70));
  /* a caixa lombar, que marca o perfil de lado; polígono em (x, y) */
  um('caixa-lombar', 'tronco', 'prata', prisma(2, [[-68.5, c + 88], [68.5, c + 88], [68, c + 142], [-68, c + 142]], -99, -52, 50));
}

/* a gola clara no alto do tronco e o pescoço preto, curto e largo, até a cabeça; os dois presos ao tronco, porque no nível não há osso de pescoço */
function pescoco(um, a) {
  const volta = (h, rx, frente, tras) => roda(h, 6, { u: 0, v: -5, um: rx, ua: rx, vm: tras, va: frente });
  um('gola', 'tronco', 'prata', casca([volta(a.topoDoTronco - 10, 72, 62, 56), volta(a.topoDoTronco + 22, 55, 55, 45)], 100));
  um('pescoco', 'tronco', 'preto', casca([volta(a.topoDoTronco + 12, 45, 46, 40), volta(a.cabeca + 24, 40, 36, 31)], 100));
}

/* a cabeça sobre o mesmo loft do crânio do realista */
function cabeca(um, H, a) {
  const piso = a.cabeca + 12, alto = H - 5 - piso, em = (t) => piso + alto * t;
  const L = loft([
    { h: em(0), a: 40, b: 44, r: 18, c: 4 }, { h: em(0.1), a: 52, b: 58, r: 24, c: 5 }, { h: em(0.28), a: 61, b: 68, r: 30, c: 3 }, { h: em(0.48), a: 65, b: 72, r: 40, c: 0 },
    { h: em(0.66), a: 63, b: 71, r: 46, c: -3 }, { h: em(0.82), a: 55, b: 62, r: 46, c: -5 }, { h: em(0.93), a: 40, b: 46, r: 36, c: -6 }, { h: em(0.98), a: 24, b: 28, r: 23, c: -6 }, { h: em(1), a: 11, b: 13, r: 11, c: -6 }]);
  const voltas = [0, 0.09, 0.2, 0.35, 0.5, 0.65, 0.8, 0.91];
  /* o rosto: o preto que vira para os lados, com o vidro saliente na frente */
  const vidro = (u) => { const k = Math.min(u, 1 - u); return k < 0.1 ? 4 : k < 0.25 ? 2.6 : -3; };
  const aneis = [0.19, 0.74].map((t) => voltas.map((u) => L.afastado(u, em(t), vidro(u))));
  um('visor', 'tronco', 'preto', casca(aneis, 60));
  /* o foco: uma faixa clara curta, só nas duas faces da frente, assentada na corda do vidro e sem dar a volta */
  const faces = [voltas.length - 1, 0, 1];
  const fita = (s, fora) => faces.map((i) => soma(mistura(aneis[0][i], aneis[1][i], s), [0, 0, fora]));
  um('foco-do-visor', 'tronco', 'prata', faixa([0.6, 0.8].map((s) => fita(s, 2.2)), [0.6, 0.8].map((s) => fita(s, -2)), 100));
  /* o queixo claro, que dá a beirada de baixo ao visor */
  um('queixo', 'tronco', 'prata', casca([0.05, 0.19].map((t) => voltas.map((u) => L.afastado(u, em(t), vidro(u) + (t > 0.1 ? 0.8 : -1)))), 60));
  /* a beirada da calota: alta na testa, baixando para os lados e, atrás, até a nuca */
  const beira = perfil([[0, em(0.7)], [0.09, em(0.695)], [0.2, em(0.58)], [0.35, em(0.34)], [0.5, em(0.1)]]);
  const borda = (u) => beira(Math.min(u, 1 - u))[0];
  const calota = (t, fora) => voltas.map((u) => L.afastado(u, borda(u) + (L.h1 - borda(u)) * t, fora));
  /* o alto termina num anel pequeno na altura da ficha */
  const topo = voltas.map((u) => [19 * Math.sin(2 * Math.PI * u), H, -6 + 22 * Math.cos(2 * Math.PI * u)]);
  /* atrás, o anel do meio sai 3 mm a mais, até a beirada do filete da cabeça */
  const meia = calota(0.48, 7.6).map((q, i) => (voltas[i] === 0.5 ? soma(q, [0, 0, -3]) : q));
  um('calota', 'tronco', 'prata', casca([calota(0, 6.6), meia, calota(0.85, 6), topo], 65));
  /* as cápsulas laterais, que fazem a largura da cabeça */
  for (const [lado, s] of [['E', 1], ['D', -1]]) {
    const c = L.afastado(s * 0.2512, em(0.34), 0);
    um(`capsula.${lado}`, 'tronco', 'preto', disco([c[0] + s * 2, c[1], c[2]], 0, 50, 14, 4, 0.5));
  }
}

/* ---------------- a perna esquerda ---------------- */

function perna(um, { p, folga: g, motores }) {
  const x = p.ladoDoQuadril, abrir = motores['quadril-abrir.E'], girar = motores['coxa.E'], joelho = motores['canela.E'], tornozelo = motores['tornozelo.E'], lado = motores['pe.E'];
  const zf = abrir.espessura / 2 + g;

  /* quadril: o colar em volta do motor de girar e, na frente do motor de abrir, a tampa clara */
  const baixo = girar.centro[1] - girar.espessura / 2 + 4, alto = p.quadril - abrir.diametro / 2 - g + 0.5;
  um('colar-do-quadril', 'quadril-abrir', 'prata', casca([[baixo, 48, 42.4], [alto, 49, 40]].map(([h, ua, um_]) => roda(h, 6, { u: x, v: 0, um: um_, ua, vm: ua, va: ua + 6, e: 2.4 })), 80));
  /* o flange que leva o motor de abrir, no vão entre ele e o de inclinar */
  const inclinar = motores['quadril-inclinar.E'], saida = inclinar.centro[0] + inclinar.espessura / 2 + 2.4, chega = x - abrir.diametro / 2 + 4;
  um('flange-do-quadril', 'quadril-inclinar', 'prata', disco([(saida + chega) / 2, p.quadril, 0], 0, 66, chega - saida, 3));
  /* a tampa clara na frente do motor de abrir, do tamanho dele e da cor da capa do nível de perto: escura, lia como dois furos, e menor que o motor muda o contorno */
  um('disco-do-quadril', 'quadril-abrir', 'prata', disco([x, p.quadril, zf + 4.75], 2, 87, 10.5, 8, 0));

  /* coxa: três seções da tabela do realista; o alto encosta no motor de girar com a folga da ficha e o pé dela entra no motor do joelho */
  const cimo = girar.centro[1] - girar.espessura / 2 - 0.1;
  /* altura, dentro, fora, trás, frente, canto */
  um('coxa', 'coxa', 'prata', casca([[p.joelho + 40, 24, 24, 31, 37, 3], [p.joelho + 150, 37, 42, 45, 48, 2.4], [cimo, 42, 43.4, 43.5, 44, 2.15]]
    .map(([h, um_, ua, vm, va, e]) => roda(h, 6, { u: x, v: 0, um: um_, ua, vm, va, e })), 80));

  /* canela: as bochechas que abraçam o motor do joelho, a casca com a barriga atrás e o garfo */
  const topo = p.joelho - joelho.diametro / 2 - g - 1, face = joelho.espessura / 2 + g;
  for (const [nome, s] of [['fora', 1], ['dentro', -1]]) {
    um(`bochecha-${nome}`, 'canela', 'prata', prisma(0, [[p.joelho + 30, 0], [p.joelho + 4, 34], [topo - 46, 0], [p.joelho + 4, -34]],
      x + Math.min(s * face, s * (face + 8)), x + Math.max(s * face, s * (face + 8)), 50));
  }
  /* altura, meia largura, trás, frente: a crista na frente e atrás dá as duas águas, e a barriga de trás é a panturrilha */
  um('canela', 'canela', 'prata', casca([[100, 35, -18, 17], [205, 36, -46, 28], [292, 46, -54, 33], [topo, 34, -31, 27]]
    .map(([h, w, tras, frente]) => { const m = (frente + tras) / 2, d = (frente - tras) / 2;
      return deitado(h, [[x + w, m + d * 0.5], [x, frente], [x - w, m + d * 0.5], [x - w, m - d * 0.55], [x, tras], [x + w, m - d * 0.55]]); }), 80));
  const garfo = [[p.tornozelo - 13, -18], [p.tornozelo - 13, 18], [180, 19], [180, -29]];
  for (const [nome, s] of [['fora', 1], ['dentro', -1]]) um(`garfo-${nome}`, 'canela', 'prata', prisma(0, garfo, Math.min(x + s * 34.5, x + s * 42), Math.max(x + s * 34.5, x + s * 42), 50));

  /* o cubo que prende o motor de lado ao de inclinar, no osso do tornozelo */
  const de = x + lado.diametro / 2 - 3, ate = tornozelo.centro[0] - tornozelo.espessura / 2 - 1.5;
  um('cubo-do-tornozelo', 'tornozelo', 'preto', disco([(de + ate) / 2, p.tornozelo, 0], 0, 18, ate - de, 3));

  /* as orelhas do pé, que seguram o motor de lado; polígono em (x, y) */
  const z0 = lado.espessura / 2 + g;
  for (const [nome, s] of [['frente', 1], ['tras', -1]]) {
    um(`orelha-${nome}`, 'pe', 'preto', prisma(2, [[x - 17, 30], [x + 17, 30], [x, p.tornozelo + 12]], Math.min(s * z0, s * (z0 + 6.5)), Math.max(s * z0, s * (z0 + 6.5)), 50));
  }
  /* a sola chata no chão e, por cima, o peito do pé. z, meia largura, altura */
  const planta = [[p.calcanhar, 27], [p.calcanhar + 20, 39.5], [55, 40.5], [p.ponta, 26]];
  um('sola', 'pe', 'preto', casca([0, 16].map((y) => [[1, 0], [1, 1], [1, 2], [1, 3], [-1, 3], [-1, 2], [-1, 1], [-1, 0]].map(([k, i]) => [x + k * planta[i][1], y, planta[i][0]])), 60));
  um('peito-do-pe', 'pe', 'preto', casca([[p.calcanhar + 9, 27, 36], [16, 37, 44], [96, 29, 26]]
    .map(([z, w, h]) => [[1, 12], [0.82, h * 0.72], [0.38, h], [-0.38, h], [-0.82, h * 0.72], [-1, 12]].map(([k, y]) => [x + k * w, y, z])), 90));
}

/* ---------------- o braço esquerdo ---------------- */

function braco(um, { p, folga: g, motores, mao }) {
  const xo = p.ladoDoOmbro, abrir = motores['ombro-abrir.E'], giro = motores['braco.E'], cotovelo = motores['antebraco.E'], punho = motores['mao.E'], face = abrir.centro[0] - abrir.diametro / 2;

  /* o flange que vem do motor de inclinar, no vão até o de abrir */
  const inclinar = motores['ombro-inclinar.E'], doTronco = inclinar.centro[0] + inclinar.espessura / 2;
  um('flange-do-ombro', 'ombro-inclinar', 'prata', disco([(doTronco + 1.5 + face) / 2, p.ombro, 0], 0, 60, face - doTronco - 1.5, 4));

  /* a carcaça do ombro, oca em volta do motor de abrir: a ponte por cima e por fora e as duas faces de oito lados, na frente e atrás */
  const R = abrir.diametro / 2 + g, meia = abrir.espessura / 2 + g, passo = 130 / 3;
  /* a corda entre dois pontos do arco de dentro passa por fora do motor */
  const dentro = (R + 0.3) / Math.cos((passo / 2) * RAD);
  const arco = (raio, z) => [0, 1, 2, 3].map((i) => (-10 + passo * i) * RAD).map((t) => [xo + raio * Math.cos(t), p.ombro + raio * Math.sin(t), z]);
  um('ponte-do-ombro', 'ombro-abrir', 'prata', faixa([-meia - 1, meia + 1].map((z) => arco(dentro + 7, z)), [-meia - 1, meia + 1].map((z) => arco(dentro, z)), 75));
  for (const [nome, z] of [['frente', 1], ['atras', -1]]) um(`tampa-do-ombro-${nome}`, 'ombro-abrir', 'prata', disco([xo, p.ombro - 3, z * (meia + 4.5)], 2, 2 * (dentro + 3.4), 9, 6, 0.5));

  /* braço e antebraço: o músculo cheio junto ao motor e fino embaixo */
  const topo = giro.centro[1] - giro.espessura / 2 - 0.1;
  const secao = ([h, a, b, ca, cb]) => roda(h, 6, { u: ca, v: cb, um: a, ua: a, vm: b, va: b, e: 2.3 });
  um('braco', 'braco', 'prata', casca([[p.cotovelo + 6, 20, 21, xo, -3], [topo - 32, 34, 37, xo + 1, 1], [topo, 31, 33, xo, 0]].map(secao), 80));
  const anel = p.cotovelo - cotovelo.diametro / 2 - g - 3, fundo = punho.centro[1] + punho.espessura / 2 - 0.5;
  um('antebraco', 'antebraco', 'prata', casca([[fundo, 23, 23, xo, 0], [anel - 52, 31, 34, xo + 1.2, 1], [anel, 29, 29, xo + 1, 0]].map(secao), 80));
  /* a face de fora do cotovelo, que leva o antebraço; polígono em (y, z) */
  const porFora = cotovelo.centro[0] + cotovelo.espessura / 2 + g;
  um('face-do-cotovelo', 'antebraco', 'prata', prisma(0, [[p.cotovelo - 56, 0], [p.cotovelo, 31], [p.cotovelo + 29, 0], [p.cotovelo, -31]], porFora, porFora + 13, 80));

  maoEsquerda(um, p, g, punho, mao);
}

/* A mão rígida, numa pose só para o parado, o pegar e o medir. A face da palma é o plano da caixa (`face + 1`, como no realista). Os dedos, num volume só, descem em gancho
   até a altura do medidor, que fica 472 mm acima do chão no repouso deste porte: mais compridos entrariam nele, e curvados mais para dentro no lado da frente entrariam na caixa. */
function maoEsquerda(um, p, g, punho, mao) {
  const F = mao.face, palma = F + 1, base = punho.centro[1] - punho.espessura / 2 - 0.1, nos = base - 45, ponta = mao.raiz - 27;
  /* o contorno da palma em (y, z) e o quanto ele encolhe no dorso */
  const volta = [[base, -18], [base, 17], [base - 18, 30], [nos, 29], [nos, -34], [base - 18, -34]];
  const meio = [0, 1].map((e) => volta.reduce((s, q) => s + q[e] / volta.length, 0));
  um('mao', 'mao', 'prata', casca([[palma, 1], [F + 34, 0.72]].map(([x, k]) => volta.map(([y, z]) => [x, y === base ? y : meio[0] + (y - meio[0]) * k, meio[1] + (z - meio[1]) * k])), 80));
  /* o gancho em (x, y): o dorso desce abaulado e a polpa volta para a palma; `dentro` é quanto a ponta passa do plano da palma */
  const gancho = (z, dentro) => [[F + 7, nos + 3], [F + 25, nos + 2], [F + 22, nos - 30], [F + 12, ponta], [palma - dentro, ponta + 2]].map(([x, y]) => [x, y, z]);
  um('dedos', 'mao', 'prata', casca([gancho(-33, 7), gancho(27, -3.5)], 75));
  /* o polegar, para a frente e para baixo, por fora do plano da palma */
  const elo = (y, z, r) => [[F + 5, y, z - r], [F + 5 + 2 * r, y, z - r], [F + 5 + r, y, z + r]];
  um('polegar', 'mao', 'preto', casca([elo(base - 33, 24, 11), elo(base - 95, 50, 6)], 45));
}

/* o lado direito é o espelho do esquerdo, no osso do outro lado */
const doisLados = (esquerdo) => [
  ...esquerdo.map((q) => ({ ...q, nome: `${q.nome}.E`, osso: `${q.osso}.E` })),
  ...esquerdo.map((q) => ({ ...q, ...espelhar(q), nome: `${q.nome}.D`, osso: `${q.osso}.D` })),
];

/* o que as medidas dos movimentos leem: a cor diz a densidade e quem é a sola */
const cor = (q) => (q.motor ? 'motor' : q.nome.startsWith('sola') ? 'sola' : 'carcaca');

/** As peças do nível: os 23 motores, o meio e os dois lados. `motores` é o esqueleto de 24 ossos. */
export function pecasDoNivelCelular(ficha, motores, arranjo = arranjoDoRealista(ficha)) {
  const meio = [], esquerdo = [];
  const em = (lista) => (nome, osso, material, q) => lista.push({ nome, osso, material, vertices: q.vertices, faces: q.faces, normais: q.normais });
  bacia(em(meio), arranjo);
  cintura(em(meio), arranjo);
  tronco(em(meio), arranjo);
  pescoco(em(meio), arranjo);
  cabeca(em(meio), ficha.altura, arranjo);
  perna(em(esquerdo), arranjo);
  braco(em(esquerdo), arranjo);
  return [...motoresDoNivel(arranjo, motores.ossos), ...meio, ...doisLados(esquerdo)].map((q) => ({ ...q, cor: cor(q) }));
}

/** O robô do nível de celular, no formato de `montarRobo`: os mesmos 24 ossos e os mesmos clipes; `materiais` pede ao exportador os materiais do realista que as peças usam. */
export function montarNivelCelular(ficha) {
  const robo = montarRobo(ficha), arranjo = arranjoDoRealista(ficha);
  return { ...robo, arranjo, deMotores: robo.motores, blocos: pecasDoNivelCelular(ficha, robo.motores, arranjo), materiais: true };
}
