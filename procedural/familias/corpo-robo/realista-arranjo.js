/* realista-arranjo.js — o contrato do nível realista: onde cada um dos 23 motores fica no próprio eixo, com diâmetro e espessura, os ossos a mais, os seis materiais, o volume de cada
   parte, as emendas entre elas e o orçamento de triângulos. Milímetro no repouso, lado esquerdo (+x); o direito é o espelho. As partes leem daqui e não mudam os motores. */
import { cruz, unitario } from '../../../modulos/movimento/src/vetor.js';
import { posicoesDaFicha } from './esqueleto.js';
import { cilindro, juntar, revolucao } from './realista-solidos.js';

export const MATERIAIS = Object.freeze({
  prata: { cor: '#a6abb4', metal: 0.85, aspereza: 0.4, luz: 0 },
  usinado: { cor: '#c9c6c1', metal: 1, aspereza: 0.2, luz: 0 },
  vidro: { cor: '#0a1a2c', metal: 0.6, aspereza: 0.05, luz: 0 },
  preto: { cor: '#08090c', metal: 0.3, aspereza: 0.13, luz: 0 },
  borracha: { cor: '#2c2b2b', metal: 0, aspereza: 0.96, luz: 0 },
  luz: { cor: '#ffb45a', metal: 0, aspereza: 0.4, luz: 2.2 },
});

/* a cota de cada parte; a soma é o teto do robô inteiro */
export const ORCAMENTO = Object.freeze({ motores: 16000, pernas: 32000, bracos: 32000, tronco: 20000 });

/* quanto cada um dos quatro dedos pende para trás, em graus, do indicador ao mínimo, e quanto a palma deles vira para trás: ao fechar, as pontas vão por baixo do que se pega */
const PENDENTES = { graus: [10, 11, 12, 13], vira: 0.15 };

/** A folga entre o motor e o que gira em volta dele é a `folgaDeGiro` da ficha. `leque` troca a direção dos quatro dedos: graus para trás de cada um, negativo para o lado do polegar. */
export function arranjoDoRealista(f, { leque = PENDENTES } = {}) {
  const p = posicoesDaFicha(f), g = f.folgaDeGiro, x = p.ladoDoQuadril, xo = p.ladoDoOmbro;
  const m = (eixo, centro, diametro, espessura) => ({ eixo, centro, diametro, espessura });
  /* as razões sobre os três tamanhos da ficha */
  const G = f.motorGrande, M = f.motorMedio, P = f.motorPequeno;

  /* quadril: o de inclinar fica dentro da bacia; o de abrir, centrado no ponto da junta e comprido, para aparecer atrás do bloco do quadril; o de girar, logo abaixo */
  const abrir = m(2, [x, p.quadril, 0], 0.8 * G.diametro, 1.4 * G.espessura);
  const inclinar = m(0, [(x - abrir.diametro / 2 - 2 * g) / 2 + 1, p.quadril, 0], 0.88 * G.diametro, x - abrir.diametro / 2 - 2 * g - 2);
  /* 77% do motor grande: com 80% ele furava o colar do quadril por dentro, onde o colar não pode alargar sem bater na bacia */
  const girar = m(1, [x, p.quadril - abrir.diametro / 2 - g - 0.36 * G.espessura, 0], 0.77 * G.diametro, 0.72 * G.espessura);
  /* joelho: o motor no meio do garfo da canela, que o abraça pelos dois lados; a coxa o envolve pela borda, entre as duas faces */
  const joelho = m(0, [x, p.joelho, 0], 0.86 * G.diametro, 0.96 * G.espessura);
  /* tornozelo: tudo dentro da largura do pé e entre as duas chapas do garfo. O de lado fica centrado no ponto, e o de inclinar, chato, encosta na chapa de fora */
  const lado = m(2, [x, p.tornozelo, 0], 0.41 * M.diametro, 0.82 * M.espessura);
  const tornozelo = m(0, [x + lado.diametro / 2 + g + 0.17 * M.espessura, p.tornozelo, 0], 0.52 * M.diametro, 0.34 * M.espessura);
  /* ombro: o de inclinar fica recolhido no colar do tronco, e o flange vence o vão até o de abrir */
  const ombroAbrir = m(2, [xo, p.ombro, 0], 0.9 * M.diametro, 1.36 * M.espessura);
  const ombroInclinar = m(0, [xo - ombroAbrir.diametro / 2 - 9 - 0.42 * M.espessura, p.ombro, 0], 0.96 * M.diametro, 0.84 * M.espessura);
  const braco = m(1, [xo, p.ombro - ombroAbrir.diametro / 2 - g - 0.38 * M.espessura, 0], 0.86 * M.diametro, 0.76 * M.espessura);
  const cotovelo = m(0, [xo, p.cotovelo, 0], 0.84 * M.diametro, M.espessura);
  const punho = m(1, [xo, p.punho + 0.45 * P.espessura, 0], 0.96 * P.diametro, 0.9 * P.espessura);
  /* cintura: o motor largo, assentado acima do ponto da junta para a bacia subir por cima dos quadris; no eixo de girar a altura é livre */
  const cintura = m(1, [0, p.cintura + 12, 0], 1.5 * M.diametro, 0.88 * M.espessura);
  const pisoDaCintura = cintura.centro[1] - cintura.espessura / 2, tetoDaCintura = cintura.centro[1] + cintura.espessura / 2;

  const esquerdos = { 'quadril-inclinar': inclinar, 'quadril-abrir': abrir, coxa: girar, canela: joelho, tornozelo, pe: lado, 'ombro-inclinar': ombroInclinar, 'ombro-abrir': ombroAbrir, braco, antebraco: cotovelo, mao: punho };
  const motores = { tronco: cintura };
  for (const [nome, q] of Object.entries(esquerdos)) {
    motores[`${nome}.E`] = q;
    motores[`${nome}.D`] = { ...q, centro: [-q.centro[0], q.centro[1], q.centro[2]] };
  }

  /* ---- os ossos a mais, depois dos 24 ---- */
  const topoDoTronco = p.ombro + 50;
  const pescoco = topoDoTronco + 24, cabeca = pescoco + 34;
  const extras = [
    { nome: 'pescoco', pai: 'tronco', pivo: [0, pescoco, 0], eixo: [0, 1, 0], limite: [-60, 60] },
    { nome: 'cabeca', pai: 'pescoco', pivo: [0, cabeca, -6], eixo: [1, 0, 0], limite: [-25, 30] },
  ];
  /* a mão: a palma plana a `palmaAoEixo` do eixo, para dentro; os dedos saem dela para baixo e o positivo fecha a mão */
  const mao = {
    topo: p.punho - g, raiz: p.punho - g - 68, face: xo - f.palmaAoEixo, grossura: 21, meioFundo: 33,
    dedos: [['indicador', 23, [30, 21, 18]], ['medio', 6, [32, 23, 18]], ['anelar', -11, [30, 21, 18]], ['minimo', -28, [25, 18, 17]]].map(([nome, z, falanges]) => ({ nome, raiz: [xo - f.palmaAoEixo + 10, p.punho - g - 70, z], direcao: [0, -1, 0], falanges, secao: [13.5, 14.6] })),
  };
  for (const [i, graus] of leque.graus.entries()) Object.assign(mao.dedos[i], { direcao: [0, -Math.cos((graus * Math.PI) / 180), -Math.sin((graus * Math.PI) / 180)], normal: unitario([-1, 0, -leque.vira]) });
  mao.dedos.push({ nome: 'polegar', raiz: [xo - f.palmaAoEixo + 11, p.punho - g - 44, mao.meioFundo + 7], direcao: unitario([0, -0.927, 0.375]), falanges: [27, 23, 24], secao: [14, 15.4], oposicao: 0.9 });
  for (const [L, s] of [['E', 1], ['D', -1]]) for (const d of mao.dedos) {
    let pai = `mao.${L}`, anda = 0;
    d.falanges.forEach((comprimento, i) => {
      const nome = `${d.nome}-${i + 1}.${L}`, pivo = d.raiz.map((v, e) => v + d.direcao[e] * anda), dir = [s * d.direcao[0], d.direcao[1], d.direcao[2]];
      /* a primeira junta do polegar roda de viés: fecha para dentro e para trás, por cima da palma */
      extras.push({ nome, pai, pivo: [s * pivo[0], pivo[1], pivo[2]], eixo: unitario(cruz(dir, d.normal ? [s * d.normal[0], d.normal[1], d.normal[2]] : [-s, 0, i ? 0 : -(d.oposicao ?? 0)])), limite: [-5, 90] });
      pai = nome; anda += comprimento;
    });
  }

  /* o volume de cada parte: por osso, a caixa [mínimo, máximo] do lado esquerdo onde a peça dele cabe */
  const caixa = (de, ate) => [de, ate];
  const livreDoInclinar = inclinar.centro[0] + inclinar.espessura / 2 + g, plano = (q) => q.centro[0] + q.espessura / 2;
  const volumes = {
    pernas: {
      bacia: caixa([-145, p.quadril - 62, -70], [145, pisoDaCintura + 0.5, 70]),
      'quadril-inclinar': caixa([livreDoInclinar - 1, p.quadril - 50, -50], [x + 57, p.quadril + 50, 50]),
      'quadril-abrir': caixa([livreDoInclinar, girar.centro[1] - 25, -50], [x + 55, p.quadril + 45, 50]),
      coxa: caixa([livreDoInclinar, p.joelho - 48, -68], [xo - f.palmaAoEixo - 4, p.quadril + 40, 68]),
      canela: caixa([x - 44, p.tornozelo - 20, -68], [x + 54, p.joelho + 40, 62]),
      tornozelo: caixa([x - 25, p.tornozelo - 24, -24], [tornozelo.centro[0] - tornozelo.espessura / 2, p.tornozelo + 24, 24]),
      pe: caixa([x - f.pe.largura / 2 - 4, 0, p.calcanhar - 6], [x + f.pe.largura / 2 + 4, p.tornozelo + 20, p.ponta + 4]),
    },
    bracos: {
      'ombro-inclinar': caixa([ombroInclinar.centro[0] + ombroInclinar.espessura / 2 + 1.5, p.ombro - 45, -48], [xo + 52, p.ombro + 52, 48]),
      'ombro-abrir': caixa([xo - 42, braco.centro[1] - 25, -48], [xo + 48, p.ombro + 48, 48]),
      braco: caixa([xo - f.palmaAoEixo - 5, p.cotovelo - 20, -48], [xo + 48, braco.centro[1] - braco.espessura / 2 - g + 5, 48]),
      antebraco: caixa([xo - f.palmaAoEixo - 2, p.punho, -48], [xo + 48, p.cotovelo + 38, 48]),
      mao: caixa([mao.face, mao.raiz - 8, -mao.meioFundo - 6], [mao.face + 60, punho.centro[1] - punho.espessura / 2 - g + 5, mao.meioFundo + 14]),
      dedos: caixa([mao.face - 1, mao.raiz - 82, -54], [mao.face + 26, mao.raiz + 46, mao.meioFundo + 48]),
    },
    tronco: {
      tronco: caixa([-(xo - f.palmaAoEixo - 8), tetoDaCintura - 5.5, -f.espessuraDoTronco / 2 - 40], [xo - f.palmaAoEixo - 8, pescoco - 3, f.espessuraDoTronco / 2 + 6]),
      pescoco: caixa([-55, pescoco - 5, -60], [55, cabeca + 12, 50]),
      cabeca: caixa([-78, cabeca - 26, -82], [78, f.altura, 82]),
    },
  };

  /* as emendas: o que separa uma parte da vizinha, e quem desenha o quê */
  const emendas = {
    'pernas|tronco': `plano y = ${Math.round(tetoDaCintura + g)}: as pernas levam a bacia, que assenta o motor da cintura; o tronco começa ${g} mm acima dele, com a saia por fora`,
    'bracos|tronco': `plano x = ${Math.round(plano(ombroInclinar) * 10) / 10}: o tronco fica antes dele (o flange do motor de ombro pode aparecer); o braço começa 1,5 mm depois, no osso ombro-inclinar, com o espigão do flange dentro do aro do tronco`,
    'bracos|pernas': `parado, a face da palma em x = ${mao.face} é o limite da coxa`,
  };

  return { p, folga: g, motores, extras, mao, volumes, emendas, pescoco, cabeca, topoDoTronco };
}

/* o mínimo de lados de um motor; os de raio a partir de 38 mm levam 40 */
export const LADOS_DO_MOTOR = 32;

/* o motor desenhado: o corpo redondo de borda chanfrada com o rego perto de cada face, o aro que separa as duas metades e o miolo de cada face */
function desenharMotor({ eixo, centro, diametro, espessura }) {
  const e = [0, 0, 0]; e[eixo] = 1;
  const r = diametro / 2, h = espessura / 2, b = Math.min(3, h * 0.25);
  const perfil = [
    [r * 0.5, -h], [r - b, -h], [r, -h + b],
    [r, -1.6], [r - 1.6, 0], [r, 1.6],
    [r, h - b], [r - b, h], [r * 0.5, h],
  ];
  return revolucao(perfil, { centro, eixo: e, n: r >= 38 ? 40 : LADOS_DO_MOTOR, vinco: 40 });
}

/** As peças dos 23 motores, cada uma no osso pai do motor que gira; `ossos` é o esqueleto de motores. */
export function pecasDosMotores(arranjo, ossos) {
  return ossos.filter((o) => o.pai !== null).map((o) => {
    const q = arranjo.motores[o.nome];
    return { nome: `motor-${o.nome}`, osso: o.pai, material: 'preto', motor: { osso: o.nome, ...q }, ...desenharMotor(q) };
  });
}

export { juntar, cilindro };
