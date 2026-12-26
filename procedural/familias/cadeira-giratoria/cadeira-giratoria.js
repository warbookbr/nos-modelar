/* cadeira-giratoria.js — dos parâmetros da família às partes da cadeira de coluna, em milímetro: a coluna no eixo y, com x = 0 e z = 0,
   y para cima, com o chão em zero, e +z para a frente. Cada parte é `{ nome, liso, vertices, faces }`; o assento de concha e o encosto
   de tela trazem ainda `tom2`, os índices das faces do segundo tom. São três corpos independentes: a base (estrela de pés de tubo,
   estrela de pés achatados ou disco), a coluna com o que segura o assento, e o assento com o encosto, os braços e o aro para os pés. */
import { caixa, gomo, torneado } from '../estofado/formas.js';
import { aneis, argola, tubo } from './formas.js';

export const LISO = Object.freeze({ macio: 80, torneado: 50, caixa: 20 });
/** Onde a coluna entra na base: um pouco abaixo do alto do cubo, do miolo ou do disco. */
export const ENCAIXE = Object.freeze({ tubo: 96, chata: 100, disco: 28 });
const parte = (nome, liso, M) => ({ nome, liso: LISO[liso], vertices: M.vertices, faces: M.faces, ...(M.tom2?.length ? { tom2: M.tom2 } : {}) });
const contar = (n) => Array.from({ length: n }, (_, i) => i);

/* a estrela de pés de tubo, com o rodízio em tambor, em pé */
function estrelaDeTubo(p) {
  const partes = [parte('cubo', 'torneado', torneado([[42, 50], [42, 80], [28, 104]], [0, 0], 10))];
  for (const i of contar(p.pes)) {
    const w = 2 * Math.PI * i / p.pes; const [s, c] = [Math.sin(w), Math.cos(w)]; const R = p.raioDaBase;
    partes.push(parte(`pe${i}`, 'macio', tubo([[34 * s, 72, 34 * c], [R * s, 58, R * c]], 12, { lados: 4, u: [c, 0, -s] })));
    partes.push(parte(`roda${i}`, 'torneado', torneado([[14, 0], [24, 12], [24, 40], [12, 54]], [R * s, R * c], 8)));
  }
  return partes;
}

/* a estrela de pés achatados, que afinam e descem, com a roda deitada de seis lados apoiada numa face */
function estrelaChata(p) {
  const R = p.raioDaBase; const roda = 25;
  const partes = [parte('miolo', 'macio', aneis(34, 34, [[0, 0], [0, 38], [10, 50]], (u, v, h) => [u, 58 + h, v], { lados: 10, quina: 2 }))];
  for (const k of contar(p.pes)) {
    const a = 2 * Math.PI * k / p.pes + Math.PI / 10; const [C, S] = [Math.cos(a), Math.sin(a)]; const em = (r, l, y) => [r * C - l * S, y, r * S + l * C];
    partes.push(parte(`pe${k}`, 'macio', aneis(88, 15, [[0, 0], [0, 14], [6, 24]], (u, v, h) => { const f = (u + 88) / 176; return em(18 + f * (R - 6), v * (1.2 - 0.4 * f), 78 - 36 * f + h * (1 - 0.3 * f)); }, { lados: 6, quina: 4 })));
    partes.push(parte(`rodinha${k}`, 'macio', tubo([em(R, -17, roda), em(R, 17, roda)], roda / Math.cos(Math.PI / 6), { lados: 6, u: [0, 1, 0] })));
  }
  return partes;
}

const BASES = {
  tubo: estrelaDeTubo,
  chata: estrelaChata,
  disco: (p) => [parte('base', 'torneado', torneado([[p.raioDaBase, 0], [p.raioDaBase, 14], [p.raioDaBase * 60 / 165, 32]], [0, 0], 14))],
};

/** O fundo do assento na caixa e no meio dele, que é onde o apoio encosta: a concha desce na frente, e o meio fica acima. */
export function fundoDoAssentoEm(p) {
  const baixo = p.alturaDoAssento - p.espessuraDoAssento;
  return p.assento === 'concha' ? baixo + p.espessuraDoAssento * 0.228 : baixo;
}

/* o que liga a base ao assento. Devolve as partes e as alturas em que o poste do encosto e os braços saem do apoio. */
function coluna(p) {
  const de = ENCAIXE[p.base]; const y = fundoDoAssentoEm(p);
  /* o alto do miolo tem 24 mm de raio: nele a coluna é um pouco mais grossa, para atravessar a borda */
  const grossura = p.base === 'chata' ? 26 : 24;
  if (p.coluna === 'fixa') return {
    poste: { nome: 'haste', y: y - 7, z: -100, dobra: 40 }, braco: y - 6,
    partes: [parte('coluna', 'torneado', torneado([[grossura, de], [grossura, y - 12]], [0, 0], 10)), parte('prato', 'caixa', caixa([-110, 110, y - 20, y + 7, -110, 110], 6))],
  };
  if (p.coluna === 'gas') {
    const meio = (de + y - 20) / 2;
    return {
      poste: { nome: 'coluna', y: y - 16, z: -60, dobra: 60 }, braco: y - 22,
      partes: [
        parte('camisa', 'macio', tubo([[0, de, 0], [0, meio, 0]], 25, { lados: 8 })),
        parte('pistao', 'macio', tubo([[0, meio - 10, 0], [0, y - 25, 0]], 15, { lados: 8 })),
        parte('mecanismo', 'macio', aneis(85, 105, [[8, 0], [0, 12], [0, 40]], (u, v, h) => [u, y - 34 + h, v - 5], { lados: 8, quina: 5 })),
        parte('alavanca', 'macio', tubo([[70, y - 18, 40], [180, y - 24, 44]], 5, { lados: 4 })),
      ],
    };
  }
  const disco = Math.min(p.larguraDoAssento / 2, (p.assento === 'redondo' ? p.larguraDoAssento : p.fundoDoAssento) / 2 - Math.abs(p.avancoDoAssento)) - 8;
  return {
    poste: { nome: 'coluna', y: y - 9, z: -60, dobra: 40 }, braco: y - 8,
    partes: [
      parte('haste', 'torneado', torneado([[grossura, de], [grossura, y - 12]], [0, 0], 8)),
      parte('aro', 'torneado', torneado([[disco - 18, y - 22], [disco, y - 16], [disco, y + 4]], [0, 0], 14)),
    ],
  };
}

/* leva a malha à caixa pedida, eixo a eixo */
function naCaixa(M, caixaPedida) {
  const lim = [0, 1, 2].map((e) => { const v = M.vertices.map((q) => q[e]); return [Math.min(...v), Math.max(...v)]; });
  return { ...M, vertices: M.vertices.map((q) => q.map((c, e) => caixaPedida[e][0] + (c - lim[e][0]) / (lim[e][1] - lim[e][0]) * (caixaPedida[e][1] - caixaPedida[e][0]))) };
}

const ASSENTOS = {
  gomo: (p, caixaDele) => parte('assento', 'macio', gomo(caixaDele.flat(), { raio: 44, estufa: 16, lados: 12, quina: 5 })),
  /* a concha: casco por baixo no primeiro anel, estofado no segundo tom, cavado no meio e caído na frente */
  concha: (p, caixaDele) => {
    const [a, b] = [p.larguraDoAssento / 2, p.fundoDoAssento / 2]; const k = b / 186;
    const cava = (u, v) => 16 * Math.max(0, 1 - (u / a) ** 2) * Math.max(0, 1 - ((v + 30 * k) / b) ** 2);
    const cai = (v) => 26 * Math.max(0, (v - 70 * k) / (b - 70 * k)) ** 2;
    const M = aneis(a, b, [[14, 0], [0, 14], [0, 48], [18, 70], [90, 76]], (u, v, h) => [u, h - (h > 30 ? cava(u, v) : 0) - cai(v), v], { lados: 14, quina: 5, dePara: [1, 4] });
    return parte('assento', 'macio', naCaixa(M, caixaDele));
  },
  redondo: (p) => {
    const R = p.larguraDoAssento / 2; const y = p.alturaDoAssento - p.espessuraDoAssento; const h = p.espessuraDoAssento / 72;
    return parte('assento', 'torneado', torneado([[166, 0], [176, 18], [172, 44], [140, 64], [70, 72]].map(([r, v]) => [r * R / 176, y + v * h]), [0, p.avancoDoAssento], 14));
  },
};

function assento(p) {
  const x = p.larguraDoAssento / 2; const z = p.fundoDoAssento / 2;
  return ASSENTOS[p.assento](p, [[-x, x], [p.alturaDoAssento - p.espessuraDoAssento, p.alturaDoAssento], [p.avancoDoAssento - z, p.avancoDoAssento + z]]);
}

/* o encosto e o poste que o prende no apoio do assento */
function encosto(p, poste) {
  if (p.encosto === 'nenhum') return [];
  const [a, b, baixo] = [p.larguraDoEncosto / 2, p.alturaDoEncosto / 2, p.altura - p.alturaDoEncosto];
  const tela = p.encosto === 'tela'; const zPoste = -p.recuoDoEncosto - (tela ? 30 : 8);
  const corpo = tela
    ? aneis(a, b, [[10, 0], [0, 12], [8, 29], [18, 29], [24, 21], [100, 19]],
      (u, v, h) => [u * (1 - 0.1 * Math.max(0, v / b)), baixo + b + v, -p.recuoDoEncosto - 28 + h + 30 * (u / a) ** 2 + 14 * Math.cos((v + 60) / 70)], { lados: 14, quina: 4, dePara: [4, 5] })
    : gomo([-a, a, baixo, p.altura, -p.recuoDoEncosto, -p.recuoDoEncosto + 78], { face: 'z', raio: 40, estufa: 16, lados: 12, quina: 5 });
  const topo = baixo + p.alturaDoEncosto * (tela ? 0.5 : 0.4);
  return [parte(poste.nome, 'macio', tubo([[0, poste.y, poste.z], [0, poste.y, zPoste], [0, topo, zPoste]], 15, { lados: 6, dobra: poste.dobra })), parte('encosto', 'macio', corpo)];
}

/* os braços saem do apoio do assento, sobem por fora dele e levam um apoio macio */
function bracos(p, y) {
  if (!p.bracos) return [];
  const x = p.vaoDosBracos / 2; const topo = p.alturaDoBraco - 18;
  return [[-1, 'E'], [1, 'D']].flatMap(([s, k]) => [
    parte(`braco${k}`, 'macio', tubo([[s * 60, y, 20], [s * x, y, 20], [s * x, topo, 0]], 10, { lados: 5, dobra: 26, u: [0, 0, 1] })),
    parte(`apoio${k}`, 'macio', aneis(19, 105, [[4, 0], [0, 16], [7, 26]], (u, v, h) => [s * x + u, topo - 8 + h, 10 + v], { lados: 8, quina: 5 })),
  ]);
}

/* a argola dos pés, com dois raios cruzados até a coluna */
function aroDosPes(p) {
  if (!p.aro) return [];
  const y = p.alturaDoAro; const r = p.raioDoAro - 3;
  return [
    parte('anel', 'macio', argola(y, p.raioDoAro, 10)),
    ...[[[-r, y, 0], [r, y, 0]], [[0, y, -r], [0, y, r]]].map((c, i) => parte(`raio${i}`, 'macio', tubo(c, 7, { lados: 4, u: [0, 1, 0] }))),
  ];
}

function montar(p) {
  const apoio = coluna(p);
  return [...BASES[p.base](p), ...apoio.partes, assento(p), ...encosto(p, apoio.poste), ...bracos(p, apoio.braco), ...aroDosPes(p)];
}

const guardados = new Map();
/** As partes da cadeira, pelos parâmetros completos da família. A receita, a semente e a exportação pedem a mesma, e a última fica guardada. */
export function cadeiraGiratoria(p) {
  const chave = JSON.stringify(p);
  if (!guardados.has(chave)) { if (guardados.size >= 16) guardados.delete(guardados.keys().next().value); guardados.set(chave, montar(p)); }
  return guardados.get(chave);
}

/** Os nomes das partes, na ordem em que saem, que só dependem das escolhas e das contagens. */
export function partesDaCadeira({ base, pes, coluna: tipo, encosto: costas, bracos: comBracos, aro }) {
  return [
    ...(base === 'disco' ? ['base'] : [base === 'tubo' ? 'cubo' : 'miolo', ...contar(pes).flatMap((i) => [`pe${i}`, `${base === 'tubo' ? 'roda' : 'rodinha'}${i}`])]),
    ...({ fixa: ['coluna', 'prato'], gas: ['camisa', 'pistao', 'mecanismo', 'alavanca'], haste: ['haste', 'aro'] })[tipo],
    'assento',
    ...(costas === 'nenhum' ? [] : [tipo === 'fixa' ? 'haste' : 'coluna', 'encosto']),
    ...(comBracos ? ['bracoE', 'apoioE', 'bracoD', 'apoioD'] : []),
    ...(aro ? ['anel', 'raio0', 'raio1'] : []),
  ];
}
