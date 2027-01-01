/* ensaio-dos-caminhos.mjs — os dois caminhos de construção no mesmo pedaço, a lateral da frente do sedã com o arco da roda, antes do carro
   inteiro: a gaiola que sai dos pontos do esqueleto, subdividida pelo núcleo, e o campo de `campo.mjs`. Mede onde a chapa passa das medidas,
   quanto ela afunda acima do arco e na porta, e grava `caminhos.png`. `node ensaio-dos-caminhos.mjs [arquivo]`. */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { solidoDoCarro } from '../../../../procedural/familias/carro-lowpoly/solido.js';
import { parametrosDoCarro } from '../../../../procedural/familias/carro-lowpoly/index.js';
import { ajustarGaiolaAsMedidas, limitesDaGaiola, subdividirCatmullClark } from '../../../../procedural/nucleo/subdivisao.js';
import { VERSOES, campoDoCarro, noCaminho, normal } from './campo.mjs';
import { afundamento, linhaDaMalha } from './ondulacao.mjs';
import { abrir } from './folha.mjs';

const E = solidoDoCarro(parametrosDoCarro({ perfil: 'base', detalhe: 'detalhado' })).esqueleto;
const { A } = E;
const campo = campoDoCarro(E, VERSOES.intermediaria);
const noLado = (y, z) => noCaminho(campo.corpo, [A.meiaLargura + 60, y, z], [0, y, z])[0];
const zs = [300, 480, 660, 820, 910, 1000, 1140, 1271, 1400, 1540, 1631, 1665, 1700];
const ys = [262, 330, 440, 565, 690, 730, 770, 800];
/* a meia largura dos pontos retos do esqueleto, com o afunilamento da frente dele, e a do campo no mesmo ponto */
const doEsqueleto = (y, z) => { const c = E.corpo; const k = c.findIndex((p, i) => i && y <= p[1]); const x = c[k - 1][0] + ((c[k][0] - c[k - 1][0]) * (y - c[k - 1][1])) / (c[k][1] - c[k - 1][1]); return x - Math.max(0, ((A.meiaLargura - E.faceF) * (z - A.zD)) / (E.zCantoD - A.zD)); };
const doCampo = (y, z) => noLado(y, z);

/* a gaiola em grade; com `vao`, as células do arco saem e os pontos em volta vão para a borda dele */
function gaiola(largura, vao) {
  const R = A.raioDoArco;
  const dentro = (y, z) => Math.hypot(z - A.zD, y - A.R) < R;
  const vertices = [];
  const de = ys.map((y) => zs.map((z) => {
    let [q, w] = [y, z];
    if (vao && dentro(y, z)) { const r = Math.hypot(z - A.zD, y - A.R) || 1; w = A.zD + ((z - A.zD) * R) / r; q = Math.max(262, A.R + ((y - A.R) * R) / r); }
    return vertices.push([largura(q, w) / 1000, q / 1000, w / 1000]) - 1;
  }));
  const faces = [];
  for (let j = 0; j + 1 < ys.length; j += 1) for (let k = 0; k + 1 < zs.length; k += 1) {
    if (vao && [[j, k], [j + 1, k], [j + 1, k + 1], [j, k + 1]].every(([a, b]) => dentro(ys[a], zs[b]))) continue;
    faces.push([de[j][k], de[j + 1][k], de[j + 1][k + 1], de[j][k + 1]]);
  }
  const usados = [...new Set(faces.flat())].sort((a, b) => a - b); const novo = new Map(usados.map((v, i) => [v, i]));
  return { vertices: usados.map((v) => vertices[v]), faces: faces.map((f) => f.map((v) => novo.get(v))), borda: 'cantos' };
}
function subdividida(largura, { vao, medidas }) {
  const t = performance.now();
  let g = gaiola(largura, vao);
  if (medidas) g = { ...g, vertices: ajustarGaiolaAsMedidas(g, g.vertices.map((_, i) => i)).vertices };
  const s = subdividirCatmullClark({ ...g, niveis: 3 });
  const vertices = s.vertices.map((p) => p.map((v) => v * 1000));
  const triangulos = s.faces.flatMap(([a, b, c, d]) => [[a, b, c], [a, c, d]]);
  const soma = vertices.map(() => [0, 0, 0]);
  for (const tr of triangulos) { const [a, b, c] = tr.map((i) => vertices[i]); const [u, w] = [b, c].map((q) => q.map((v, k) => v - a[k])); const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const i of tr) n.forEach((v, k) => { soma[i][k] += v; }); }
  return { vertices, triangulos, normais: triangulos.flatMap((tr) => tr.map((i) => soma[i])), pontos: g.vertices.length, ms: Math.round(performance.now() - t) };
}
function peloCampo() {
  const t = performance.now();
  const [nz, ny] = [96, 56];
  const vertices = []; const ns = []; const triangulos = [];
  for (let j = 0; j <= ny; j += 1) for (let k = 0; k <= nz; k += 1) { const [y, z] = [ys[0] + ((ys.at(-1) - ys[0]) * j) / ny, zs[0] + ((zs.at(-1) - zs[0]) * k) / nz]; const p = [noLado(y, z), y, z]; vertices.push(p); ns.push(normal(campo.corpo, p)); }
  for (let j = 0; j < ny; j += 1) for (let k = 0; k < nz; k += 1) { const a = j * (nz + 1) + k; const q = [a, a + nz + 1, a + nz + 2, a + 1]; if (q.every((i) => Math.hypot(vertices[i][2] - A.zD, vertices[i][1] - A.R) < A.raioDoArco)) continue; triangulos.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]); }
  /* a borda cai no círculo do arco: o ponto de dentro que ficou numa célula de fora anda até ele, e a largura é lida de novo */
  for (const i of new Set(triangulos.flat())) { const [, y, z] = vertices[i]; const r = Math.hypot(z - A.zD, y - A.R); if (r < A.raioDoArco) { const [w, q] = [A.zD + ((z - A.zD) * A.raioDoArco) / r, Math.max(ys[0], A.R + ((y - A.R) * A.raioDoArco) / r)]; vertices[i] = [noLado(q, w), q, w]; ns[i] = normal(campo.corpo, vertices[i]); } }
  return { vertices, triangulos, normais: triangulos.flatMap((tr) => tr.map((i) => ns[i])), pontos: 0, ms: Math.round(performance.now() - t) };
}
const casos = [
  ['Gaiola do esqueleto, vão nas células', subdividida(doEsqueleto, { vao: true })],
  ['Gaiola do esqueleto, presa nas medidas', subdividida(doEsqueleto, { vao: true, medidas: true })],
  ['Gaiola na forma do campo, presa nas medidas', subdividida(doCampo, { vao: true, medidas: true })],
  ['Campo pelas medidas do perfil', peloCampo()],
];
const linhas = { 'na porta, a 560 mm': [560, 320, 820], 'acima do arco, a 740 mm': [740, 320, 1640] };
for (const [nome, m] of casos) {
  const X = Math.max(...m.vertices.map((p) => p[0]));
  const usados = [...new Set(m.triangulos.flat())].map((i) => m.vertices[i]);
  const doArco = usados.filter((p) => p[1] > 300 && p[1] < 690).map((p) => Math.hypot(p[2] - A.zD, p[1] - A.R));
  console.log(`${nome}: ${m.pontos} pontos de gaiola, ${m.triangulos.length} triângulos, ${m.ms} ms; meia largura ${X.toFixed(2)} de ${A.meiaLargura}; borda do arco a ${(Math.min(...doArco) - A.raioDoArco).toFixed(1)} mm; afunda ${Object.entries(linhas).map(([n, [y, de, ate]]) => `${n} ${afundamento(linhaDaMalha(m, { eixo: 1, valor: y, ao: 2, fora: 0, de, ate })).toFixed(2)} mm`).join(', ')}`);
}
/* o controle da medida: um arco de 4 m de raio, que tem de dar 0, e o mesmo arco com 1 mm de onda */
const arco = (onda) => Array.from({ length: 101 }, (_, i) => { const u = i * 10 - 500; return [u, Math.sqrt(4000 ** 2 - u * u) + onda * Math.sin(u / 20)]; });
console.log(`controle: arco liso ${afundamento(arco(0)).toFixed(3)} mm, com onda de 1 mm ${afundamento(arco(1)).toFixed(3)} mm`);

const pagina = await abrir({ lataria: '#8c423f' });
const imagens = [];
for (const zebra of [false, true]) for (const [nome, m] of casos) {
  await pagina.carregar(nome, [{ ...m, materiais: m.triangulos.map(() => 'lataria') }]);
  imagens.push({ url: await pagina.desenhar(nome, { olho: [3000, 1150, 2350], alvo: [780, 520, 1010], campo: 27, l: 760, a: 520, zebra }), legenda: zebra ? 'Reflexo em listras' : 'A lateral da frente' });
}
await pagina.montar(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), 'caminhos.png'), 'O mesmo pedaço de chapa por dois caminhos', casos.map(([nome]) => ({ nome, nota: '' })), imagens);
await pagina.fechar();
