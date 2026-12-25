/* estofado.js — dos parâmetros da família às partes do móvel, em milímetro: x na largura, com o meio em zero, y para cima, com o chão em zero, e z da
   parede para a frente. Cada parte é `{ nome, liso, vertices, faces }`; `liso` é o ângulo até onde o sombreado dela é macio. */
import { assentar } from '../tecido/apoio.js';
import { almofada, caixa, gomo, torneado, vies } from './formas.js';

export const LISO = Object.freeze({ gomo: 80, almofada: 100, caixa: 20, torneado: 50 });
/** O quanto a almofada solta afunda no assento e no encosto em que descansa. */
export const AFUNDA = 3;
const RAIO_DO_VIES = 6;
const parte = (nome, tipo, M) => ({ nome, liso: LISO[tipo], vertices: M.vertices, faces: M.faces });
const mover = (M, f) => ({ ...M, vertices: M.vertices.map(f) });
const giro = (graus) => [Math.cos(graus * Math.PI / 180), Math.sin(graus * Math.PI / 180)];

/* A almofada solta em pé, com o lado plano para o encosto: tombada para trás, encosta no encosto e pousa no assento, e afunda um pouco nos dois. */
function encostar(M, { x, meia, tomba, rola, assentos, costas }) {
  const [c, s] = giro(tomba); const [C, S] = giro(rola);
  let A = mover(M, ([u, h, v]) => { const [U, V] = [C * u - S * v, meia - C * v - S * u]; return [x + U, 5000 + c * V + s * h, 5000 - s * V + c * h]; });
  /* para trás é a mesma conta de para baixo, com o encosto deitado de costas: z faz o papel da altura */
  const deitar = (Q) => ({ vertices: Q.vertices.map(([p, y, z]) => [p, z, -y]), faces: Q.faces }); const desdeitar = (Q) => ({ vertices: Q.vertices.map(([p, y, z]) => [p, -z, y]), faces: Q.faces });
  const topo = Math.max(...assentos.flatMap((Q) => Q.vertices.map((p) => p[1]))); const baixo = Math.min(...A.vertices.map((p) => p[1])); A = mover(A, ([p, y, z]) => [p, y - baixo + topo, z]);
  for (let volta = 0; volta < 4; volta += 1) A = assentar(desdeitar(assentar(deitar(A), costas.map(deitar))), assentos);
  return mover(A, ([p, y, z]) => [p, y - AFUNDA, z - AFUNDA]);
}

function sofa(p) {
  const h = p.largura / 2; const dentro = h - p.larguraDoBraco; const topoDaBase = p.alturaDoAssento - p.espessuraDoAssento + 6; const partes = [];
  const pes = [[-1, 80], [1, 80], [-1, p.profundidade - 80], [1, p.profundidade - 80]];
  pes.forEach(([lado, z], i) => partes.push(parte(`pe${i + 1}`, 'torneado', torneado([[p.raioDoPe * 0.66, 0], [p.raioDoPe, p.alturaDoPe + 8]], [lado * (h - p.larguraDoBraco / 2), z]))));
  partes.push(parte('base', 'caixa', caixa([-dentro - 22, dentro + 22, p.alturaDoPe, topoDaBase, 6, p.profundidade - 22], 14)));
  partes.push(parte('costas', 'gomo', gomo([-dentro - 3, dentro + 3, topoDaBase - 10, p.altura, 0, p.espessuraDoEncosto], { face: 'z', raio: 60, estufa: 10 })));
  for (const [nome, x0, x1] of [['bracoEsq', -h, -dentro], ['bracoDir', dentro, h]]) partes.push(parte(nome, 'gomo', gomo([x0, x1, p.alturaDoPe + 8, p.alturaDoBraco, 0, p.profundidade], { raio: 62, estufa: 12, lados: 14, quina: 5 })));
  const passo = 2 * dentro / p.lugares; const vao = 2; const lugar = (k) => [-dentro + k * passo + vao, -dentro + (k + 1) * passo - vao];
  for (let k = 0; k < p.lugares; k += 1) partes.push(parte(`assento${k + 1}`, 'gomo', gomo([...lugar(k), p.alturaDoAssento - p.espessuraDoAssento, p.alturaDoAssento, p.espessuraDoEncosto - 6, p.profundidade - 5])));
  if (p.encosto === 'solto') for (let k = 0; k < p.lugares; k += 1) partes.push(parte(`encosto${k + 1}`, 'gomo', gomo([...lugar(k), p.alturaDoAssento - 18, p.altura - 34, p.espessuraDoEncosto - 14, p.espessuraDoEncosto + 150], { face: 'z', raio: 58, estufa: 26, quina: 5 })));
  const de = (r) => partes.filter((q) => r.test(q.nome)); const lado = p.tamanhoDaAlmofada; const x = p.lugares === 1 && p.almofadas === 1 ? 0 : dentro - lado / 2 - 34;
  const solta = p.almofadas ? almofada({ largura: lado, profundidade: lado * 0.95, altura: lado * 0.36 }) : null;
  for (let k = 0; k < p.almofadas; k += 1) partes.push(parte(`almofada${k + 1}`, 'almofada', encostar(solta, { x: k ? -x : x, meia: lado * 0.475, tomba: 15, rola: (k ? -1 : 1) * (x ? 9 : 6), assentos: de(/^assento/), costas: de(/^(costas|encosto)/) })));
  return partes;
}

function banco(p) {
  const h = p.largura / 2; const n = p.lugares; const cheio = (p.largura - (n - 1) * p.vaoEntreLugares) / n; const fundo = p.alturaDoAssento - p.espessuraDoAssento; const w = p.raioDoPe; const partes = [];
  /* a trave passa sob os assentos, e os postes ficam a um terço da largura para cada lado, no meio dela */
  const meio = p.espessuraDoEncosto / 2 + p.profundidade * 0.36; const sapata = [p.profundidade * 0.02, p.profundidade * 0.94];
  partes.push(parte('trave', 'caixa', caixa([-h + 20, h - 20, fundo - 44, fundo + 6, meio - 32, meio + 32])));
  [-0.34, 0.34].forEach((f, i) => {
    const x = f * p.largura;
    partes.push(parte(`poste${i + 1}`, 'caixa', caixa([x - w, x + w, 36, fundo - 40, meio - 28, meio + 28])));
    partes.push(parte(`sapata${i + 1}`, 'caixa', caixa([x - w, x + w, 0, 40, ...sapata], 7)));
  });
  for (let k = 0; k < n; k += 1) {
    const x0 = -h + k * (cheio + p.vaoEntreLugares); const jeito = { estufa: 14, lados: 14, quina: 5 };
    partes.push(parte(`assento${k + 1}`, 'gomo', gomo([x0, x0 + cheio, fundo, p.alturaDoAssento, p.espessuraDoEncosto * 0.55, p.profundidade], { ...jeito, raio: 42 })));
    partes.push(parte(`encosto${k + 1}`, 'gomo', gomo([x0, x0 + cheio, p.alturaDoAssento - 45, p.altura, 0, p.espessuraDoEncosto], { ...jeito, face: 'z', raio: 38 })));
  }
  return partes;
}

function solta(p) {
  const jeito = { divisoes: 8, puxa: 0.05, baixo: 0.32, botao: p.botao ? 0.3 : 0, cheia: 0.27 }; const r = p.vies ? RAIO_DO_VIES : 0; const fazer = (sobra) => almofada({ largura: p.largura - 2 * sobra, profundidade: p.profundidade - 2 * sobra, altura: p.altura }, jeito);
  /* o viés passa da ponta da almofada; o pano encolhe esse tanto, para a medida de fora ser a pedida */
  const passa = r ? Math.max(...vies(fazer(0).borda, r).vertices.map((v) => v[0])) - p.largura / 2 : 0; const M = fazer(passa); const z = ([x, y, w]) => [x, y, w + p.profundidade / 2];
  const partes = [parte('estofado', 'almofada', mover(M, z))];
  if (r) partes.push(parte('vies', 'almofada', mover(vies(M.borda, r), z)));
  if (p.botao) partes.push(parte('botao', 'torneado', torneado([[22, M.meioDoAlto - 6], [24, M.meioDoAlto], [15, M.meioDoAlto + 5]], [0, p.profundidade / 2])));
  return partes;
}

const MODELOS = { sofa, banco, almofada: solta };
const guardados = new Map();
/** As partes do estofado, pelos parâmetros completos da família. A receita, a semente e a exportação pedem a mesma, e a última fica guardada. */
export function estofado(p) {
  const chave = JSON.stringify(p);
  if (!guardados.has(chave)) { if (guardados.size >= 16) guardados.delete(guardados.keys().next().value); guardados.set(chave, MODELOS[p.modelo](p)); }
  return guardados.get(chave);
}

const contar = (n, nome) => Array.from({ length: n }, (_, k) => `${nome}${k + 1}`);
/** Os nomes das partes, que só dependem do modelo, do encosto e das contagens. */
export function partesDoEstofado({ modelo, encosto, lugares, almofadas, vies: v, botao }) {
  if (modelo === 'almofada') return ['estofado', ...(v ? ['vies'] : []), ...(botao ? ['botao'] : [])];
  if (modelo === 'banco') return ['trave', 'poste1', 'sapata1', 'poste2', 'sapata2', ...Array.from({ length: lugares }, (_, k) => [`assento${k + 1}`, `encosto${k + 1}`]).flat()];
  return [...contar(4, 'pe'), 'base', 'costas', 'bracoEsq', 'bracoDir', ...contar(lugares, 'assento'), ...(encosto === 'solto' ? contar(lugares, 'encosto') : []), ...contar(almofadas, 'almofada')];
}
