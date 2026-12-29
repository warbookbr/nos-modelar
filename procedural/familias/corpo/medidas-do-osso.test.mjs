/* medidas-do-osso.test.mjs — a pele ao longo do osso: a ficha de membro fino e junta grossa passa, cada defeito plantado é recusado pela medida dele, com o osso e a altura,
 * e as medidas servem outro esqueleto. As fichas salvas são conferidas em `ficha.test.mjs`.
 * ---
 * defeito: peso solto, anel estrangulado ou diferente do par, pele dobrada sobre si ou membro achatado no meio do osso que a conferência da ficha deixa passar
 * escopo: [procedural/familias/corpo/]
 * camada: lento
 * teto: 120
 * origem: a pele do meio do braço formava um degrau no correr e no golpe, e nenhuma medida de junta a olhava, 2026-12-29
 * prova: procedural/familias/corpo/medidas-do-osso.test.mjs, casos "acusa: ..."
 * --- */
import { describe, expect, it } from 'vitest';
import { clipesDoZumbi } from '../../../tools/corpo/biblioteca.mjs';
import { lerSalva, nomesSalvos } from '../../../tools/corpo/fichas.mjs';
import { conferirFicha, conferirMalha } from './conferencia.js';
import { ESQUELETO_DO_CORPO as E } from './esqueleto.js';
import { VERSOES, comEstado, malhaDaFicha } from './ficha.js';
import { recusasDoOsso, recusasDoPeso } from './limites.js';
import { pesoSolto } from './medidas-do-osso.js';
import { prepararEsqueleto } from './medidas.js';

const prep = prepararEsqueleto(E); const CLIPES = clipesDoZumbi().map((r) => r.clipe); const POUCOS = CLIPES.filter((c) => ['correr-b', 'golpe-c', 'trote-c'].includes(c.id));
const teto = { timeout: 120000 };

/* os defeitos */
const pivo = (n) => E.ossos.find((o) => o.nome === n).pivo.map((x) => x * 1000), entre = (a, b, u) => pivo(a).map((x, e) => x + (pivo(b)[e] - x) * u);
const dist = (p, q) => Math.hypot(...p.map((x, e) => x - q[e])); const maisPerto = (m, p) => m.vertices.reduce((b, v, i) => (dist(v, p) < dist(m.vertices[b], p) ? i : b), 0);
const pesar = (m, vs, l) => { const s = new Set([vs].flat()); return { ...m, pesos: m.pesos.map((w, i) => (s.has(i) ? new Map(l) : w)) }; };
const centro = (m, a) => [0, 1, 2].map((e) => a.vs.reduce((s, v) => s + m.vertices[v][e], 0) / a.vs.length);
/* o anel do membro cujo centro fica mais perto do lugar, e ele com o raio multiplicado */
const anel = (m, p) => m.aneis.filter((a) => a.vs.length >= 8).reduce((b, a) => (dist(centro(m, a), p) < dist(centro(m, b), p) ? a : b));
const raio = (m, a, k) => { const c = centro(m, a), s = new Set(a.vs); return { ...m, vertices: m.vertices.map((p, i) => (s.has(i) ? p.map((x, e) => c[e] + (x - c[e]) * k) : p)) }; };
/* os pesos trocados nos pontos em que `serve`, pela fração `t` do caminho de um osso ao seguinte */
const aoLongo = (m, de, ate, serve, novo) => { const a = pivo(de), d = pivo(ate).map((x, e) => x - a[e]), q = d.reduce((s, x) => s + x * x, 0); return { ...m, pesos: m.pesos.map((w, i) => (serve(w, m.vertices[i].reduce((s, x, e) => s + (x - a[e]) * d[e], 0) / q) ? new Map(novo) : w)) }; };

const PLANTADOS = [
  ['ponto da panturrilha preso na coxa', /repouso, canela\.E a \d+% do comprimento: no ponto \d+, 1 ponto pesa 1\.00 em coxa\.E, separados/, (m) => { const p = entre('canela.E', 'pe.E', 0.35); return pesar(m, maisPerto(m, [p[0], p[1], -80]), [['coxa.E', 1]]); }],
  ['ponto da barriga com 25% na mão', /repouso, [a-z]+ a \d+% do comprimento: o ponto \d+ pesa 0\.25 em mao\.E, a 5 ossos de lombar/, (m) => pesar(m, maisPerto(m, [40, 1080, 130]), [['mao.E', 0.25], ['lombar', 0.75]])],
  ['ponto do antebraço preso no braço', /repouso, antebraco\.E a \d+% do comprimento: no ponto \d+, 1 ponto pesa 1\.00 em braco\.E, separados/, (m) => pesar(m, maisPerto(m, entre('antebraco.E', 'mao.E', 0.5)), [['braco.E', 1]])],
  ['anel da coxa 15% mais fino', /repouso, coxa\.E a \d+% do comprimento: 1\d% mais fino que o par/, (m) => raio(m, m.aneis.filter((a) => a.tubo === 'perna').find((a) => m.vertices[a.vs[0]][1] < 720), 0.85)],
  ['ponto da frente da coxa com 40% na canela', /repouso, coxa\.D a \d+% do comprimento: no ponto \d+, 1 ponto pesa 0\.40 em canela\.D/, (m) => { const p = entre('coxa.D', 'canela.D', 0.55); return pesar(m, maisPerto(m, [p[0], p[1], 90]), [['coxa.D', 0.6], ['canela.D', 0.4]]); }],
  ['quatro pontos juntos das costas no braço', /4 pontos pesam 1\.00 em braco\.D, separados/, (m) => pesar(m, m.vertices.map((p, i) => [dist(p, [60, 1330, -120]), i]).sort((a, b) => a[0] - b[0]).slice(0, 4).map(([, i]) => i), [['braco.D', 1]])],
  ['anel do meio do braço todo no antebraço', /12 pontos pesam 1\.00 em antebraco\.D, separados/, (m) => pesar(m, anel(m, entre('braco.D', 'antebraco.D', 0.5)).vs, [['antebraco.D', 1]])],
  ['troca de peso do cotovelo no meio do braço', /cotovelo-90, braco\.E a \d+% do comprimento: largura 0\.\d\d da do repouso/, (m) => aoLongo(m, 'braco.E', 'antebraco.E', (w, t) => (w.has('braco.E') || w.has('meio-braco.E')) && t > 0.45, [['antebraco.E', 1]])],
  ['meio da canela torcido com o pé', /canela\.E a \d+% do comprimento: pele dobrada sobre si, \d\.\d\d seções \(\d+ mm²\), acima de 0\.25/, (m) => aoLongo(m, 'canela.E', 'pe.E', (w, t) => w.has('canela.E') && t > 0.4 && t < 1, [['pe.E', 1]])],
  ['anel do antebraço 35% mais fino, dos dois lados', /repouso, antebraco\.E a \d+% do comprimento: estrangulado \d+%/, (m) => ['E', 'D'].reduce((x, l) => raio(x, anel(x, entre(`antebraco.${l}`, `mao.${l}`, 0.5)), 0.65), m)],
  ['coxa direita 12% mais grossa num anel', /repouso, coxa\.E a \d+% do comprimento: \d+% mais fino que o par/, (m) => raio(m, anel(m, entre('coxa.D', 'canela.D', 0.6)), 1.12)],
  ['antebraço todo com 45% do peso no braço', /antebraco\.D a \d+% do comprimento: pele dobrada sobre si/, (m) => ({ ...m, pesos: m.pesos.map((w) => (w.size === 1 && w.has('antebraco.D') ? new Map([['antebraco.D', 0.55], ['braco.D', 0.45]]) : w)) })],
];

/* o ponto preso inteiro no osso errado tão junto dele que a distância não o acusa: só a altura da ilha */
const DE_PERTO = [
  ['ponto do joelho por dentro, da coxa.E, preso na coxa.D', /repouso, [a-z.ED]+ a \d+% do comprimento: no ponto \d+, 1 ponto pesa 1\.00 em coxa\.D, separados/, [38, 525, 4], 'coxa.D'],
  ['ponto da cabeça preso no tórax', /repouso, [a-z.ED]+ a \d+% do comprimento: no ponto \d+, 1 ponto pesa 1\.00 em torax, separados/, [-76, 1720, -49], 'torax'],
];
/* dentro da faixa declarada: membro fino com junta grossa, que é o caráter do zumbi */
const FINAS = [
  ['pernas 0,8', 'pessoa-1', { 'coxa-alta': 0.85, coxa: 0.8, joelho: 1.1, panturrilha: 0.8, canela: 0.8, tornozelo: 1.1 }],
  ['antebraço 0,75', 'pessoa-1', { cotovelo: 1.05, antebraco: 0.75, mao: 1, polegar: 1 }],
  ['pernas 0,75', 'pessoa-2', { 'coxa-alta': 0.8, coxa: 0.75, joelho: 1.1, panturrilha: 0.75, canela: 0.75, tornozelo: 1.1 }],
];
const fina = (nome, regioes) => { const { malha: _, cores: __, imagem: ___, repouso: ____, aceites: _____, aprovacao: ______, ...f } = structuredClone(lerSalva(nome)); Object.assign(f.camadas.compleicao.regioes, regioes); return comEstado({ ...f, forma: 'sem-aprovacao' }, 'zumbi'); };

describe('a pele ao longo do osso', () => {
  const certo = malhaDaFicha(lerSalva('zumbi-b'), VERSOES.perto);
  it.each(FINAS)('passa o zumbi de junta grossa e %s, nas poses e nos 13 movimentos', teto, (_, nome, regioes) => { expect(conferirFicha(fina(nome, regioes), { clipes: CLIPES })).toEqual([]); });
  it.each(DE_PERTO)('acusa: %s', teto, (_, recusa, p, errado) => { const m = malhaDaFicha(lerSalva('pessoa-1'), VERSOES.perto); expect(recusasDoPeso(pesoSolto(pesar(m, maisPerto(m, p), [[errado, 1]]), E))).toEqual(expect.arrayContaining([expect.stringMatching(recusa)])); });
  it.each(PLANTADOS)('acusa: %s', teto, (_, recusa, planta) => { expect(conferirMalha(planta(certo), prep, { perto: true, clipes: POUCOS })).toEqual(expect.arrayContaining([expect.stringMatching(recusa)])); });
  it('a recusa do clipe diz o osso, a altura, o clipe e o instante', () => {
    const pior = { osso: 'braco.E', area: 3793, dobra: 0.62, ondeDobra: 0.45, emDobra: 0.125, largura: 0.55, ondeLargura: 0.4, emLargura: 0.25 };
    expect(recusasDoOsso('correr-a', [pior])).toEqual(['correr-a, braco.E a 45% do comprimento: pele dobrada sobre si, 0.62 seções (3793 mm²), acima de 0.25, em 0.13 s', 'correr-a, braco.E a 40% do comprimento: largura 0.55 da do repouso, abaixo de 0.65, em 0.25 s']);
  });
  it('a exceção da dobra vale só na pose braco-190 e nos braços', () => {
    const dobra = (onde, osso, d = 0.3) => recusasDoOsso(onde, [{ osso, area: 1, dobra: d, ondeDobra: 0.2, largura: null }]).length;
    expect([dobra('braco-190', 'braco.E'), dobra('braco-190', 'braco.D'), dobra('braco-190', 'coxa.E'), dobra('ombro-150', 'braco.E'), dobra('braco-190', 'braco.E', 0.4)]).toEqual([0, 0, 1, 1, 1]);
  });
  it('serve outro esqueleto: um cano de dois ossos com nomes quaisquer', () => {
    const e = { ossos: [{ nome: 'x', pai: null, pivo: [0, 0, 0] }, { nome: 'y', pai: 'x', pivo: [0, 1, 0] }, { nome: 'z', pai: 'y', pivo: [0, 2, 0] }] }; const V = [], F = [], n = 8, k = 21;
    for (let i = 0; i < k; i += 1) for (let j = 0; j < n; j += 1) V.push([50 * Math.cos((j * Math.PI) / 4), i * 100, 50 * Math.sin((j * Math.PI) / 4)]); for (let i = 0; i + 1 < k; i += 1) for (let j = 0; j < n; j += 1) { const a = i * n + j, b = i * n + ((j + 1) % n); F.push([a, a + n, b], [b, a + n, b + n]); }
    const pesos = V.map((p) => new Map(p[1] < 900 ? [['x', 1]] : p[1] > 1100 ? [['y', 1]] : [['x', 0.5], ['y', 0.5]])); expect(pesoSolto({ vertices: V, faces: F, pesos }, e).ilhas).toEqual([]);
    pesos[4 * n] = new Map([['y', 0.3], ['x', 0.7]]); const [i] = pesoSolto({ vertices: V, faces: F, pesos }, e).ilhas; expect([i.osso, i.vertice, i.pontos, i.lugar.osso]).toEqual(['y', 4 * n, 1, 'x']); expect(i.alto).toBeCloseTo(0.3); expect(i.lugar.t).toBeCloseTo(0.4);
  });
  it('as medidas não nomeiam osso, corpo nem clipe', async () => {
    const { readFileSync } = await import('node:fs'); const s = readFileSync(new URL('./medidas-do-osso.js', import.meta.url), 'utf8'); for (const n of [...E.ossos.map((o) => o.nome), ...CLIPES.map((c) => c.id), ...nomesSalvos()]) expect(s.includes(`'${n}'`), n).toBe(false);
  });
});
