/* cama.js — dos parâmetros da família às partes da cama, em milímetro: x na largura, com o meio em zero, y para cima, com o chão em zero, e
   z da cabeceira (zero) para os pés. Com `eixo` igual a `x`, a peça inteira é girada no fim, e o comprimento passa a correr em x, com a
   cabeça em -x e a parede em z = 0. Cada parte é `{ nome, liso, vertices, faces }`; `liso` é o ângulo até onde o sombreado dela é macio. */
import { assentar } from '../tecido/apoio.js';
import { almofada, caixa, gomo, torneado } from '../estofado/formas.js';

export const LISO = Object.freeze({ gomo: 80, travesseiro: 100, caixa: 20, torneado: 50 });
/** O quanto o travesseiro afunda no colchão: com menos, o assento dele e o alto abaulado do colchão ficam quase no mesmo plano. */
export const AFUNDA = 10;
/* a coberta é um gomo que veste o colchão: o quanto ela fica para dentro da largura e do comprimento da cama, o quanto sobe acima do colchão
   com cabeceira de madeira e sem ela, e a borda dela. A dobra e a manta são gomos iguais por fora, mais altos. Os números são os do jogo. */
export const COBERTA = Object.freeze({ recuo: 5, sobeNaMadeira: 47, sobe: 32, raio: 44, estufa: 8, lados: 16, quina: 22 });
const ACIMA = 17;

const parte = (nome, tipo, M) => ({ nome, liso: LISO[tipo], vertices: M.vertices, faces: M.faces });
const mover = (M, f) => ({ ...M, vertices: M.vertices.map(f) });
const contorno = (lista) => lista.map(([nome, x0, x1, z0, z1]) => ({ nome, x0, x1, z0, z1 }));

/** Onde o colchão começa e acaba no comprimento. */
export function vaoDoColchao(p) {
  const [z0, sobra] = { madeira: [77, 32], estofada: [89, 17], nenhuma: [23, 23] }[p.cabeceira];
  return [z0, p.comprimento - sobra];
}

function pes(p) {
  const h = p.largura / 2; const C = p.comprimento; const topo = p.alturaDoPe + 8;
  if (p.apoio === 'plataforma') return [parte('base', 'caixa', caixa([-h + 90, h - 90, 0, p.alturaDoPe + 2, 120, C - 120]))];
  if (p.apoio === 'parede') return [[60, 120], [C - 120, C - 60]].map(([z0, z1], i) => parte(`pe${i}`, 'caixa', caixa([-h + 50, -h + 110, 0, p.alturaDoPe + 4, z0, z1])));
  /* a cabeceira de madeira vai até o chão e segura a cabeça: bastam os dois pés de baixo */
  const lugares = p.cabeceira === 'madeira'
    ? contorno([['peEsq', -h + 50, -h + 140, C - 150, C - 60], ['peDir', h - 140, h - 50, C - 150, C - 60]])
    : contorno([['pe0', -h + 50, -h + 140, 60, 150], ['pe1', h - 140, h - 50, 60, 150], ['pe2', -h + 50, -h + 140, C - 150, C - 60], ['pe3', h - 140, h - 50, C - 150, C - 60]]);
  return lugares.map(({ nome, x0, x1, z0, z1 }) => {
    if (p.pe === 'bloco') return parte(nome, 'torneado', caixa([x0, x1, 0, topo, z0, z1]));
    const x = x0 < 0 ? -h + 80 : h - 80; const z = z0 < C / 2 ? 100 : C - 120;
    return parte(nome, 'torneado', torneado([[13, 0], [18, p.alturaDoPe + 6]], [x, z]));
  });
}

function estrutura(p) {
  const h = p.largura / 2; const C = p.comprimento; const partes = [];
  if (p.cabeceira === 'madeira') partes.push(parte('cabeceira', 'caixa', caixa([-h, h, 0, p.altura, 0, 70], 18)));
  if (p.cabeceira === 'estofada') {
    const vaos = p.paineis === 2 ? [['cabeceiraEsq', -h, -1], ['cabeceiraDir', 1, h]] : [['cabeceira', -h, h]];
    for (const [nome, x0, x1] of vaos) partes.push(parte(nome, 'gomo', gomo([x0, x1, p.alturaDoEstrado - 8, p.altura, 0, 96], { face: 'z', raio: 44, estufa: 14, quina: 8 })));
  }
  const recuado = p.cabeceira === 'madeira' && p.apoio === 'pes';
  const vao = recuado ? [-h + 20, h - 20, 66] : [-h, h, p.cabeceira === 'madeira' ? 66 : 0];
  /* sob a coberta vestida, o estrado de madeira acaba antes dela, como no jogo */
  const fim = p.cabeceira === 'madeira' && p.coberta === 'cama' ? C - 17 : C;
  partes.push(parte('estrado', 'caixa', caixa([vao[0], vao[1], p.alturaDoPe, p.alturaDoEstrado, vao[2], fim], p.apoio === 'parede' ? 0 : p.cabeceira === 'madeira' ? 10 : 8)));
  if (p.apoio === 'parede') partes.push(parte('aba', 'caixa', caixa([h - 20, h, p.alturaDoEstrado - 4, p.alturaDoEstrado + 30, 0, C])));
  return [...partes, ...pes(p)];
}

function travesseiros(p, colchao, meia) {
  const [z0] = vaoDoColchao(p); const L = p.larguraDoTravesseiro; const P = p.profundidadeDoTravesseiro;
  const lado = Math.min(L / 2 + 30, meia - L / 2 - 14);
  const lugares = p.travesseiros === 2 ? [['travesseiroEsq', -lado, 3], ['travesseiroDir', lado, -4]] : p.travesseiros === 1 ? [['travesseiro', 0, 4]] : [];
  const molde = lugares.length ? almofada({ largura: L, profundidade: P, altura: p.alturaDoTravesseiro }, { divisoes: 6, baixo: 0.18, cheia: 0.42 }) : null;
  return lugares.map(([nome, x, giro]) => {
    const [c, s] = [Math.cos(giro * Math.PI / 180), Math.sin(giro * Math.PI / 180)];
    const posto = mover(molde, ([u, h, v]) => [x + c * u + s * v, h + p.alturaDoColchao + 200, z0 + P / 2 + 28 - s * u + c * v]);
    return parte(nome, 'travesseiro', mover(assentar(posto, [colchao]), ([a, b, d]) => [a, b - AFUNDA, d]));
  });
}

/* a coberta dobrada da cela: dois gomos, um sobre o outro, atravessados nos pés */
function dobrada(p) {
  const h = p.largura / 2; const C = p.comprimento; const y = p.alturaDoColchao; const jeito = { raio: 16, lados: 12, quina: 10 };
  return [
    parte('manta', 'gomo', gomo([-h + 102, h - 112, y - 6, y + 29, C - 471, C - 69], { ...jeito, estufa: 2 })),
    parte('mantaDobra', 'gomo', gomo([-h + 108, h - 118, y + 28, y + 60, C - 465, C - 75], { ...jeito, estufa: 4 })),
  ];
}

function cobertas(p) {
  if (p.coberta === 'nenhuma') return [];
  if (p.coberta === 'dobrada') return dobrada(p);
  const h = p.largura / 2; const C = p.comprimento; const { recuo, raio, estufa, lados, quina } = COBERTA;
  const baixo = p.alturaDoColchao - p.caimentoDaCoberta; const alto = p.alturaDoColchao + (p.cabeceira === 'madeira' ? COBERTA.sobeNaMadeira : COBERTA.sobe);
  const jeito = { raio, estufa, lados, quina };
  const partes = [parte('coberta', 'gomo', gomo([-h + recuo, h - recuo, baixo, alto, p.inicioDaCoberta, C - 1], jeito))];
  if (p.faixa === 'dobra') partes.push(parte('dobra', 'gomo', gomo([-h + 3, h - 3, baixo + ACIMA - 1, alto + ACIMA, p.inicioDaCoberta - 42, p.inicioDaCoberta + 146], { ...jeito, raio: 46, estufa: 6 })));
  if (p.faixa === 'manta') partes.push(parte('manta', 'gomo', gomo([-h, h, baixo + ACIMA + 1, alto + ACIMA + 1, 0.72 * C, 0.9 * C], { ...jeito, raio: 40, estufa: 6 })));
  return partes;
}

function montar(p) {
  const h = p.largura / 2; const meia = h - p.folgaDoColchao; const [z0, z1] = vaoDoColchao(p);
  const colchao = parte('colchao', 'gomo', gomo([-meia, meia, p.alturaDoEstrado - 6, p.alturaDoColchao, z0, z1], { raio: 38, estufa: 4, quina: 12 }));
  const partes = [...estrutura(p), colchao, ...cobertas(p), ...travesseiros(p, colchao, meia)];
  /* deitada ao comprido: a cabeça vai para -x e o lado +x de antes para a parede, em z = 0 */
  return p.eixo === 'x' ? partes.map((q) => mover(q, ([x, y, z]) => [z - p.comprimento / 2, y, h - x])) : partes;
}

const guardados = new Map();
export { montar as montarCama };

/** As partes da cama, pelos parâmetros completos da família. A receita, a semente e a exportação pedem a mesma, e a última fica guardada. */
export function cama(p) {
  const chave = JSON.stringify(p);
  if (!guardados.has(chave)) { if (guardados.size >= 16) guardados.delete(guardados.keys().next().value); guardados.set(chave, montar(p)); }
  return guardados.get(chave);
}

/** Os nomes das partes, na ordem em que saem, que só dependem das escolhas e das contagens. */
export function partesDaCama({ cabeceira, paineis, apoio, travesseiros: n, coberta, faixa: tira }) {
  return [
    ...(cabeceira === 'madeira' ? ['cabeceira'] : cabeceira === 'estofada' ? (paineis === 2 ? ['cabeceiraEsq', 'cabeceiraDir'] : ['cabeceira']) : []),
    'estrado', ...(apoio === 'parede' ? ['aba', 'pe0', 'pe1'] : apoio === 'plataforma' ? ['base'] : cabeceira === 'madeira' ? ['peEsq', 'peDir'] : ['pe0', 'pe1', 'pe2', 'pe3']),
    'colchao', ...(coberta === 'dobrada' ? ['manta', 'mantaDobra'] : coberta === 'cama' ? ['coberta', ...(tira === 'nenhuma' ? [] : [tira])] : []),
    ...(n === 2 ? ['travesseiroEsq', 'travesseiroDir'] : n === 1 ? ['travesseiro'] : []),
  ];
}
