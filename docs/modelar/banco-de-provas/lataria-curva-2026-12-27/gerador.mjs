/* gerador.mjs — o carro realista do gerador ao lado do desenho aprovado. `node gerador.mjs desenhar` grava `sedan-do-gerador.png`, e
   `node gerador.mjs medir [farol]` escreve, para um farol ou para os três, até onde a superfície que se vê de um se afasta da do outro. A malha do gerador entra
   com a normal que a bancada calcula da peça salva, e não com a do campo. */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { carroRealistaDe } from '../../../../procedural/familias/carro-lowpoly/index.js';
import { LISOS_DO_REALISTA, grupoDoLiso } from '../../../../procedural/familias/carro-lowpoly/realista-pedido.js';
import { anguloDoCanto, fatorDaFaceLisa, normalLisaDoCanto } from '../../../../procedural/nucleo/liso-por-angulo.js';
import { ateOTriangulo } from '../../../../procedural/familias/carro-lowpoly/realista-enxugar.js';
import { abrir } from './folha.mjs';
import { versao } from './versoes.mjs';
import { CORES, vistas } from './vistas.mjs';

const FAROIS = [['projetores', 'A'], ['regua', 'B'], ['refletor', 'C']];
const milhar = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');

/** Um corpo do gerador no formato de `folha.mjs`, com a normal de cada canto lida das faces vizinhas. */
export function paraAFolha({ vertices, triangulos, etiquetas }) {
  const de = vertices.map(() => []);
  const us = triangulos.map((t, i) => {
    const p = t.map((v) => vertices[v]);
    const [a, b] = [1, 2].map((k) => p[k].map((c, q) => c - p[0][q]));
    const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const L = Math.hypot(...n) || 1;
    const u = n.map((c) => c / L);
    if (etiquetas[i].liso) t.forEach((v, k) => { const w = anguloDoCanto(p[(k + 2) % 3], p[k], p[(k + 1) % 3]) * fatorDaFaceLisa(p); de[v].push({ u, n: u.map((c) => c * w) }); });
    return u;
  });
  return { vertices, triangulos, materiais: etiquetas.map((e) => e.material), normais: triangulos.flatMap((t, i) => t.map((v) => (etiquetas[i].liso ? normalLisaDoCanto(us[i], LISOS_DO_REALISTA[grupoDoLiso(etiquetas[i])], de[v]) : null) ?? us[i])) };
}

/* de onde se olha o carro para saber o que se vê: os eixos, menos o chão, e as diagonais de cima e de baixo rente */
const DIRECOES = [[0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], ...[-1, 1].flatMap((x) => [-1, 1].flatMap((z) => [[x, 0.25, z], [x, 1, z]])), [0, 0.5, 1], [0, 0.5, -1]];
const PASSO = 2;

/** Os pontos de `corpos` que se veem de alguma direção, com a peça de cada um: os vértices e o meio de cada triângulo que ficam a menos de 1 mm da
    primeira superfície que a direção encontra. As lentes não tapam nada. */
function oQueSeVe(corpos) {
  const pontos = corpos.flatMap(({ nome, vertices, triangulos }) => [...vertices, ...triangulos.map((t) => [0, 1, 2].map((k) => (vertices[t[0]][k] + vertices[t[1]][k] + vertices[t[2]][k]) / 3))].map((p) => ({ p, nome, visto: false })));
  for (const dir of DIRECOES) {
    const L = Math.hypot(...dir); const w = dir.map((v) => v / L);
    const u = Math.abs(w[1]) > 0.99 ? [1, 0, 0] : [w[2] / Math.hypot(w[0], w[2]), 0, -w[0] / Math.hypot(w[0], w[2])];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const naTela = (p) => [u, v, w].map((e, k) => (e[0] * p[0] + e[1] * p[1] + e[2] * p[2]) / (k < 2 ? PASSO : 1) + (k < 2 ? 1600 : 0));
    const fundo = new Float32Array(3200 * 3200).fill(-Infinity);
    for (const { nome, vertices, triangulos } of corpos) if (!nome.startsWith('lente')) {
      const q = vertices.map(naTela);
      for (const t of triangulos) {
        const [a, b, c] = t.map((k) => q[k]);
        const D = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
        if (Math.abs(D) < 1e-9) continue;
        for (let y = Math.ceil(Math.min(a[1], b[1], c[1])); y <= Math.max(a[1], b[1], c[1]); y += 1) for (let x = Math.ceil(Math.min(a[0], b[0], c[0])); x <= Math.max(a[0], b[0], c[0]); x += 1) {
          const s = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / D; const r = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / D;
          if (s >= 0 && r >= 0 && s + r <= 1) fundo[y * 3200 + x] = Math.max(fundo[y * 3200 + x], a[2] + s * (b[2] - a[2]) + r * (c[2] - a[2]));
        }
      }
    }
    for (const o of pontos) if (!o.visto) {
      const [x, y, z] = naTela(o.p);
      /* os quatro pontos da tela em volta: visto só o que nenhum deles tapa, para a borda não deixar passar o que está atrás dela */
      o.visto = [[0, 0], [1, 0], [0, 1], [1, 1]].every(([i, j]) => fundo[(Math.floor(y) + j) * 3200 + Math.floor(x) + i] <= z + 1);
    }
  }
  return pontos.filter((o) => o.visto);
}

/** Até onde o que se vê de `daqui` se afasta da superfície de `dela`. Os triângulos entram numa grade de 25 mm, e a busca cresce de anel em anel até
    o achado caber nela. */
export function distancias(daqui, dela) {
  const LADO = 25;
  const grade = new Map();
  const casa = (x, y, z) => (x + 200) * 160000 + (y + 200) * 400 + z + 200;
  const alvo = dela.flatMap(({ vertices, triangulos }) => triangulos.map((t) => t.map((v) => vertices[v])));
  alvo.forEach((p, i) => { const [a, b] = [Math.min, Math.max].map((qual) => [0, 1, 2].map((k) => Math.floor(qual(p[0][k], p[1][k], p[2][k]) / LADO))); for (let x = a[0]; x <= b[0]; x += 1) for (let y = a[1]; y <= b[1]; y += 1) for (let z = a[2]; z <= b[2]; z += 1) { const c = casa(x, y, z); if (!grade.has(c)) grade.set(c, []); grade.get(c).push(i); } });
  const ate = (p) => {
    const c = p.map((v) => Math.floor(v / LADO));
    let menor = Infinity;
    for (let r = 0; r < 12 && menor > (r - 1) * LADO; r += 1) for (let x = -r; x <= r; x += 1) for (let y = -r; y <= r; y += 1) for (let z = -r; z <= r; z += 1) if (Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) === r) for (const i of grade.get(casa(c[0] + x, c[1] + y, c[2] + z)) ?? []) menor = Math.min(menor, ateOTriangulo(p, ...alvo[i])[0]);
    return menor;
  };
  return oQueSeVe(daqui).map(({ p, nome }) => ({ d: ate(p), p, nome })).sort((a, b) => b.d - a.d);
}

/* só quando chamado direto: `com-portas.mjs` importa daqui */
const pedido = process.argv[1] === fileURLToPath(import.meta.url) ? process.argv[2] : null;
if (pedido === 'desenhar') {
  const carros = {};
  const pagina = await abrir(CORES);
  for (const [farol, letra] of FAROIS) {
    const d = versao('realista', { perfil: 'base' }, { luzes: letra });
    const g = carroRealistaDe({ farol });
    await pagina.carregar(`d${letra}`, d.pecas.map((p) => p.malha));
    await pagina.carregar(`g${letra}`, g.corpos.map(paraAFolha));
    carros[letra] = { E: d.E, d: d.triangulos, g: g.corpos.reduce((s, c) => s + c.triangulos.length, 0) };
  }
  const { E } = carros.A;
  const imagens = [];
  for (const [vista, legenda, letra] of [['frente', 'De frente', 'A'], ['tras', 'De trás', 'A'], ['lado', 'De lado', 'A'], ['farolDePerto', 'Farol A', 'A'], ['farolDePerto', 'Farol B', 'B'], ['farolDePerto', 'Farol C', 'C'], ['lanternaDePerto', 'Lanterna A', 'A'], ['retrovisor', 'Retrovisor', 'A']]) for (const lado of ['d', 'g']) imagens.push({ url: await pagina.desenhar(lado + letra, vistas(E)[vista]), legenda });
  const AQUI = path.dirname(fileURLToPath(import.meta.url));
  await pagina.montar(path.join(AQUI, 'sedan-do-gerador.png'), 'O sedã aprovado e o que o gerador faz', [{ nome: 'Desenho aprovado', nota: `(${milhar(carros.A.d)} triângulos)` }, { nome: 'Gerador', nota: `(${milhar(carros.A.g)} triângulos)` }], imagens, 40);
  await pagina.fechar();
}
if (pedido === 'medir') for (const [farol, letra] of FAROIS.filter(([f]) => !process.argv[3] || f === process.argv[3])) {
  const d = versao('realista', { perfil: 'base' }, { luzes: letra });
  const g = carroRealistaDe({ farol });
  const daqui = d.pecas.map(({ nome, malha }) => ({ ...malha, nome }));
  console.log(`farol ${letra} (${farol}), ${milhar(d.triangulos)} e ${milhar(g.corpos.reduce((s, c) => s + c.triangulos.length, 0))} triângulos`);
  for (const [qual, a, b] of [['do desenho ao gerador', daqui, g.corpos], ['do gerador ao desenho', g.corpos, daqui]]) {
    const ds = distancias(a, b);
    const porPeca = new Map(); for (const o of ds) if (!porPeca.has(o.nome)) porPeca.set(o.nome, o);
    console.log(`  ${qual}: ${ds.length} pontos à vista, 99% até ${ds[Math.floor(ds.length * 0.01)].d.toFixed(2)} mm, 99,9% até ${ds[Math.floor(ds.length * 0.001)].d.toFixed(2)}; as peças que mais se afastam: ${[...porPeca.values()].slice(0, 9).map((o) => `${o.nome.trim()} ${o.d.toFixed(2)} em ${o.p.map(Math.round)}`).join('; ')}`);
  }
}
