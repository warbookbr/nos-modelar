/* medir.mjs — o que a imagem não prova: as medidas finais contra as pedidas, os triângulos por grupo, o tempo, a casca fechada, as faces finas e
   viradas, a peça solta ou atravessada, a simetria, o quanto a malha se afasta da chapa e o afundamento das linhas que deviam ser convexas.
   `node medir.mjs [perfil] [versão]`; sem argumentos mede as quatro versões do sedã, e no fim passa cada medida por uma forma errada de propósito. */
import { facesFinas } from '../../../../procedural/familias/carro-lowpoly/solido.js';
import { noCaminho } from './campo.mjs';
import { afundamento, linhaDaMalha } from './ondulacao.mjs';
import { espelhar } from './solidos.mjs';
import { DEPOIS, VERSOES, versao } from './versoes.mjs';

/* abaixo disto, em mm³, o volume comum é arredondamento da Manifold; e a folga a partir da qual a peça está solta, em mm */
const RUIDO = 20;
const SOLTA = 0.05;
const produto = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const toca = (a, b, d) => { const [p, q] = [a.boundingBox(), b.boundingBox()]; return [0, 1, 2].every((e) => p.min[e] <= q.max[e] + d && q.min[e] <= p.max[e] + d); };

export const abertas = ({ triangulos }) => { const n = new Map(); for (const t of triangulos) t.forEach((a, k) => { const c = `${a},${t[(k + 1) % 3]}`; n.set(c, (n.get(c) ?? 0) + 1); }); return [...n].filter(([c, q]) => n.get(c.split(',').reverse().join(',')) !== q).length; };
/** As faces viradas para dentro, contra a normal do campo de que a chapa saiu, com mais de 1 mm² para não contar lasca sem direção. */
export const viradas = ({ vertices, triangulos, normais, donas }) => triangulos.filter((t, i) => { if (!donas?.[i].campo) return false; const [a, b, c] = t.map((k) => vertices[k]); const n = produto(b.map((v, k) => v - a[k]), c.map((v, k) => v - a[k])); if (Math.hypot(...n) < 2) return false; const g = [0, 1, 2].map((k) => normais[3 * i][k] + normais[3 * i + 1][k] + normais[3 * i + 2][k]); return n[0] * g[0] + n[1] * g[1] + n[2] * g[2] < 0; }).length;
export function medidasFinais(pecas) {
  const semEspelho = pecas.filter((p) => p.grupo !== 'retrovisores').flatMap((p) => p.malha.vertices);
  const faixa = (k) => { let [a, b] = [Infinity, -Infinity]; for (const v of semEspelho) { if (v[k] < a) a = v[k]; if (v[k] > b) b = v[k]; } return b - a; };
  return [2, 0, 1].map(faixa);
}
/** As peças que não se ligam à lataria, de contato em contato, e os pares com volume comum. A roda fica no vão dela, sem encostar. */
export function contatos(pecas) {
  const pares = []; const folga = new Map();
  pecas.forEach((a, i) => pecas.slice(i + 1).forEach((b) => {
    if (!toca(a.m, b.m, 60)) return;
    folga.set(`${a.nome}|${b.nome}`, a.m.minGap(b.m, 60));
    if (toca(a.m, b.m, 0)) { const v = a.m.intersect(b.m).volume(); if (v > RUIDO) pares.push(`${a.nome} e ${b.nome} ${Math.round(v)}`); }
  }));
  const entre = (a, b) => folga.get(`${a.nome}|${b.nome}`) ?? folga.get(`${b.nome}|${a.nome}`) ?? 60;
  const presas = new Set([pecas.find((p) => p.nome === 'lataria')]);
  for (const p of presas) for (const q of pecas) if (!presas.has(q) && entre(p, q) <= SOLTA) presas.add(q);
  const soltas = pecas.filter((p) => !presas.has(p) && p.grupo !== 'rodas').map((p) => `${p.nome} a ${Math.min(...[...presas].map((q) => entre(p, q))).toFixed(1)} mm`);
  return { soltas, pares };
}
/** A distância da malha à chapa no meio de cada triângulo grande, em mm: a pior e a que 99% não passam. */
export function longeDaChapa({ vertices, triangulos }, f) {
  const d = triangulos.map((t) => { const p = [0, 1, 2].map((k) => t.reduce((s, v) => s + vertices[v][k], 0) / 3); const h = 0.5; const g = Math.hypot(...[0, 1, 2].map((k) => { const [a, b] = [[...p], [...p]]; a[k] += h; b[k] -= h; return f(...a) - f(...b); })) / (2 * h); return Math.abs(f(...p)) / Math.max(g, 0.3); }).sort((a, b) => a - b);
  return [d.at(-1), d[Math.floor(d.length * 0.99)]];
}
/** As linhas em que ninguém pediu vale: o teto ao comprido e de través, o para-brisa e o vidro de trás de través, a tampa e a porta. */
export function linhasConvexas(E, C) {
  const { A } = E;
  const meio = (a, b, t) => a + (b - a) * t;
  const [f, t] = [E.topoD[0], E.topoT[0]];
  const saida = {
    'teto ao comprido': { eixo: 0, valor: 1, ao: 2, fora: 1, de: t + 60, ate: f - 60 },
    'teto de través': { eixo: 2, valor: E.pico[0], ao: 0, fora: 1, de: -0.62 * A.meiaLargura, ate: 0.62 * A.meiaLargura },
    'para-brisa de través': { eixo: 1, valor: meio(E.basePB[1], A.altura, 0.5), ao: 0, fora: 2, de: -0.6 * A.meiaLargura, ate: 0.6 * A.meiaLargura },
    'capô ao comprido': { eixo: 0, valor: 1, ao: 2, fora: 1, de: E.basePB[0] + 90, ate: E.luzes.frente.zFace - 120 },
    'porta, no alto dela': { eixo: 1, valor: C.yLinha(0) - 30, ao: 2, fora: 0, de: A.zT + A.raioDoArco + 280, ate: A.zD - A.raioDoArco - 280 },
    'ombro ao comprido': { eixo: 1, valor: E.corpo.at(-1)[1] - 50, ao: 2, fora: 0, de: A.zT + 100, ate: A.zD - 100 },
  };
  if (!C.semTampa) saida['tampa de través'] = { eixo: 2, valor: meio(E.baseTampa[0], E.linhaTraseira[0][0], 0.6), ao: 0, fora: 1, de: -0.6 * A.meiaLargura, ate: 0.6 * A.meiaLargura };
  return saida;
}

/* a mesma linha lida na forma, sem a malha */
function linhaDoCampo(f, { eixo, valor, ao, fora, de, ate, passo = 10 }) {
  const ponto = (u, w) => { const p = [0, 0, 0]; p[eixo] = valor; p[ao] = u; p[fora] = w; return p; };
  return Array.from({ length: Math.round((ate - de) / passo) + 1 }, (_, i) => { const u = de + i * passo; const p = noCaminho(f, ponto(u, 4000), ponto(u, fora === 1 ? 300 : 0), 0, 400); return p && [u, p[fora]]; }).filter(Boolean);
}

if (process.argv[1]?.endsWith('medir.mjs')) {
  const [perfil = 'base', so] = process.argv.slice(2);
  const f1 = (v) => v.toFixed(1);
  for (const [nome, titulo] of [...VERSOES, DEPOIS].filter(([n]) => !so || n === so)) {
    const c = versao(nome, { perfil });
    const { A } = c.E;
    const pedidas = [A.zFrente - A.zTras, 2 * A.meiaLargura, A.altura];
    const grupos = {};
    for (const p of c.pecas) grupos[p.grupo] = (grupos[p.grupo] ?? 0) + p.malha.triangulos.length;
    const lataria = c.pecas.find((p) => p.nome === 'lataria');
    console.log(`\n${titulo}, ${perfil}: ${c.triangulos} triângulos em ${c.pecas.length} peças, ${(c.ms / 1000).toFixed(1)} s`);
    console.log(`  medidas ${medidasFinais(c.pecas).map(f1).join(' x ')}, pedidas ${pedidas.map(f1).join(' x ')}`);
    console.log(`  ${Object.entries(grupos).map(([g, n]) => `${g} ${n}`).join(', ')}`);
    console.log(`  arestas abertas ${c.pecas.reduce((s, p) => s + abertas(p.malha), 0)}; pedaços da lataria ${lataria.m.decompose().length}; faces finas ${c.pecas.reduce((s, p) => s + facesFinas(p.malha), 0)}, na lataria ${facesFinas(lataria.malha)}`);
    const { soltas, pares } = contatos(c.pecas);
    console.log(`  soltas: ${soltas.join('; ') || 'nenhuma'}\n  volume comum, em mm³: ${pares.join('; ') || 'nenhum'}`);
    const outro = espelhar(lataria.m);
    console.log(`  simetria da lataria: ${Math.round(lataria.m.subtract(outro).volume() + outro.subtract(lataria.m).volume())} mm³ de diferença`);
    if (!c.pele) continue;
    const [pior, quase] = longeDaChapa(c.pele, c.C.carro);
    console.log(`  a pele tem ${c.pele.triangulos.length} triângulos, a até ${pior.toFixed(2)} mm da chapa, 99% a até ${quase.toFixed(2)}; viradas ${viradas(comCampo(c))}`);
    console.log(`  afundamento, em mm: ${Object.entries(linhasConvexas(c.E, c.C)).map(([n, l]) => `${n} ${afundamento(linhaDaMalha(c.pele, l)).toFixed(2)} (${afundamento(linhaDoCampo(c.C.carro, l)).toFixed(2)} na forma)`).join(', ')}`);
    if (nome !== 'suavizada' || so) continue;
    controles(c, pedidas);
  }
}
/* a pele com a normal do campo em cada canto, para a conferência das viradas */
function comCampo({ pele, C }) {
  const h = 0.5;
  const n = pele.vertices.map(([x, y, z]) => [C.carro(x + h, y, z) - C.carro(x - h, y, z), C.carro(x, y + h, z) - C.carro(x, y - h, z), C.carro(x, y, z + h) - C.carro(x, y, z - h)]);
  return { ...pele, normais: pele.triangulos.flatMap((t) => t.map((k) => n[k])), donas: pele.triangulos.map(() => ({ campo: C.carro })) };
}
/* cada medida numa forma errada de propósito: ela tem de acusar */
function controles(c, pedidas) {
  const q = c.pecas.find((p) => p.nome === 'retrovisorEsq');
  const com = (anda) => c.pecas.map((p) => (/^(retrovisor|espelho)Esq$/.test(p.nome) ? { ...p, m: p.m.translate(anda) } : p));
  const [solto, enterrado] = [contatos(com([150, 60, 0])), contatos(com([-40, -30, 0]))];
  console.log(`\nCONTROLES, na versão suavizada\n  retrovisor solto: ${solto.soltas.join('; ') || 'NÃO ACUSOU'}\n  retrovisor enterrado: ${enterrado.pares.join('; ') || 'NÃO ACUSOU'}`);
  console.log(`  um triângulo a menos: ${abertas({ triangulos: q.malha.triangulos.slice(1) })} arestas abertas`);
  const pele = comCampo(c);
  console.log(`  dez triângulos virados: ${viradas({ ...pele, triangulos: pele.triangulos.map(([a, b, d], i) => (i % Math.ceil(pele.triangulos.length / 10) ? [a, b, d] : [a, d, b])) })} acusados`);
  const ondulada = { ...c.pele, vertices: c.pele.vertices.map(([x, y, z]) => [x, y > 1200 ? y + Math.sin(z / 40) : y, z]) };
  const linha = linhasConvexas(c.E, c.C)['teto ao comprido'];
  console.log(`  teto com onda de 1 mm: afunda ${afundamento(linhaDaMalha(ondulada, linha)).toFixed(2)} mm, contra ${afundamento(linhaDaMalha(c.pele, linha)).toFixed(2)}; longe da chapa ${longeDaChapa(ondulada, c.C.carro)[0].toFixed(2)} mm`);
  console.log(`  carro 0,2% maior: comprimento ${(medidasFinais(c.pecas)[0] * 1.002 - pedidas[0]).toFixed(1)} mm além do pedido`);
}
