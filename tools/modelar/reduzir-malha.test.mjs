/* reduzir-malha.test.mjs — o redutor de malha, nos dois sentidos: o que ele reduz e o que ele recusa, medido pela conferência independente. */
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { conferirReducao } from '../../docs/modelar/banco-de-provas/reduzir-poligonos-2026-11-27/conferir-reducao.mjs';
import { exportarArquivoObj, parseArgs } from './exportar-obj.mjs';
import { reduzirMalha } from './reduzir-malha.mjs';

/* A malha de prova: uma grade de (nx x ny) quadriláteros; `pos(i, j)` dá o canto em milímetro, `parteDe(i, j)` a parte do quadrilátero. */
function grade({ nx, ny, pos, parteDe = () => 'chapa', V = new Map(), F = new Map(), prefixo = 'g', invertida = false }) {
  const id = (i, j) => `${prefixo}${i}_${j}`;
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const [x, y, z] = pos(i, j); V.set(id(i, j), [x / 1000, y / 1000, z / 1000]); }
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const vs = [id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)]; if (invertida) vs.reverse();
    const fid = `${prefixo}f${i}_${j}`; F.set(fid, { id: fid, vs, parte: parteDe(i, j), material: 'aco', liso: 30 });
  }
  return { V, F };
}
/* a casca de um cubo de `n` divisões por face e de lado L mm, de cantos compartilhados pelo id; a tampa é outra parte */
function cubo(n, L = 20) {
  const V = new Map(), F = new Map();
  const chave = (x, y, z) => `c${x}_${y}_${z}`;
  const no = (x, y, z) => { const k = chave(x, y, z); if (!V.has(k)) V.set(k, [x * L / n / 1000, y * L / n / 1000, z * L / n / 1000]); return k; };
  const face = (nome, parte, f) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const vs = f(i, j).map((p) => no(...p)); F.set(`${nome}${i}_${j}`, { id: `${nome}${i}_${j}`, vs, parte, material: 'aco', liso: 30 }); } };
  face('x0', 'corpo', (i, j) => [[0, i, j], [0, i, j + 1], [0, i + 1, j + 1], [0, i + 1, j]]);
  face('x1', 'corpo', (i, j) => [[n, i, j], [n, i + 1, j], [n, i + 1, j + 1], [n, i, j + 1]]);
  face('y0', 'corpo', (i, j) => [[i, 0, j], [i + 1, 0, j], [i + 1, 0, j + 1], [i, 0, j + 1]]);
  face('y1', 'tampa', (i, j) => [[i, n, j], [i, n, j + 1], [i + 1, n, j + 1], [i + 1, n, j]]);
  face('z0', 'corpo', (i, j) => [[i, j, 0], [i, j + 1, 0], [i + 1, j + 1, 0], [i + 1, j, 0]]);
  face('z1', 'corpo', (i, j) => [[i, j, n], [i + 1, j, n], [i + 1, j + 1, n], [i, j + 1, n]]);
  return { V, F };
}
const assinatura = (r) => createHash('sha256').update(JSON.stringify([[...r.V], [...r.F], [...r.mapa]])).digest('hex');
const area = (m, parte) => {
  let a = 0;
  for (const f of m.F.values()) {
    if (f.parte !== parte) continue;
    const P = f.vs.map((v) => m.V.get(v).map((c) => c * 1000));
    for (let k = 1; k + 1 < P.length; k++) { const u = [0, 1, 2].map((q) => P[k][q] - P[0][q]), w = [0, 1, 2].map((q) => P[k + 1][q] - P[0][q]); a += Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2; }
  }
  return a;
};
const caixa = (m) => { const c = [[Infinity, -Infinity], [Infinity, -Infinity], [Infinity, -Infinity]]; for (const p of m.V.values()) p.forEach((x, k) => { c[k][0] = Math.min(c[k][0], x); c[k][1] = Math.max(c[k][1], x); }); return c; };

describe('o redutor de malha', () => {
  it('o plano exato reduz quase tudo, sem desvio, e mantém a borda e os cantos', () => {
    const m = grade({ nx: 20, ny: 20, pos: (i, j) => [i, j, 0] });
    const r = reduzirMalha(m);
    const c = conferirReducao(m, r);
    expect(r.estatisticas.triangulosAntes).toBe(800);
    expect(r.estatisticas.triangulosDepois).toBeLessThanOrEqual(8);
    expect(c.todos.desvioMaxMm).toBeLessThan(1e-9);
    expect(c.todos.normalMaxGraus).toBeLessThan(1e-6);
    expect(c.problemas).toEqual([]);
    expect(c.ok).toBe(true);
    for (const canto of ['g0_0', 'g20_0', 'g0_20', 'g20_20']) expect(r.V.has(canto)).toBe(true);
    expect(caixa(r)).toEqual(caixa(m));
  });

  it('o colapso que passaria do teto é recusado, e o que cabe no teto passa', () => {
    const comRelevo = (h) => grade({ nx: 10, ny: 10, pos: (i, j) => [i, j, i === 5 && j === 5 ? h : 0] });
    const alto = comRelevo(0.2); /* 0,2 mm: quatro vezes o teto */
    const rAlto = reduzirMalha(alto);
    expect(rAlto.V.has('g5_5')).toBe(true);
    expect(conferirReducao(alto, rAlto).ok).toBe(true);
    const baixo = comRelevo(0.01); /* 0,01 mm: cabe */
    const rBaixo = reduzirMalha(baixo);
    const cBaixo = conferirReducao(baixo, rBaixo);
    expect(cBaixo.ok).toBe(true);
    expect(cBaixo.todos.desvioMaxMm).toBeLessThanOrEqual(0.05);
    expect(rBaixo.estatisticas.triangulosDepois).toBeLessThan(rAlto.estatisticas.triangulosDepois);
    /* o teto é parâmetro: com 0,3 mm o relevo de 0,2 mm cabe */
    const rFolgado = reduzirMalha(alto, { toleranciaMm: 0.3, normalGraus: 40 });
    expect(rFolgado.estatisticas.triangulosDepois).toBeLessThan(rAlto.estatisticas.triangulosDepois);
    expect(conferirReducao(alto, rFolgado, { toleranciaMm: 0.3, normalGraus: 40 }).ok).toBe(true);
  });

  it('o teto de normal é parâmetro: o apertado recusa o que o folgado reduz, e a conferência mede abaixo de cada um', () => {
    const passo = 0.5 * Math.PI / 180, R = 100;
    const faixa = grade({ nx: 120, ny: 3, pos: (i, j) => [R * Math.sin(i * passo), j, R * Math.cos(i * passo)] });
    const apertado = reduzirMalha(faixa, { toleranciaMm: 1, normalGraus: 0.3 });
    const folgado = reduzirMalha(faixa, { toleranciaMm: 1, normalGraus: 5 });
    expect(apertado.estatisticas.triangulosDepois).toBeGreaterThan(folgado.estatisticas.triangulosDepois);
    expect(conferirReducao(faixa, apertado, { toleranciaMm: 1, normalGraus: 0.3 }).todos.normalMaxGraus).toBeLessThanOrEqual(0.3);
    expect(conferirReducao(faixa, folgado, { toleranciaMm: 1, normalGraus: 5 }).todos.normalMaxGraus).toBeLessThanOrEqual(5);
    expect(conferirReducao(faixa, folgado, { toleranciaMm: 1, normalGraus: 5 }).todos.desvioMaxMm).toBeLessThanOrEqual(1);
  });

  it('a divisa de parte fica: nenhum triângulo cruza a divisa, a área de cada parte é a de antes e as pontas da divisa ficam', () => {
    const m = grade({ nx: 16, ny: 16, pos: (i, j) => [i, j, 0], parteDe: (i) => (i < 8 ? 'esquerda' : 'direita') });
    const r = reduzirMalha(m);
    const c = conferirReducao(m, r);
    expect(c.ok).toBe(true);
    expect(r.estatisticas.triangulosDepois).toBeLessThan(40);
    for (const f of r.F.values()) { const xs = f.vs.map((v) => r.V.get(v)[0] * 1000); expect(f.parte === 'esquerda' ? Math.max(...xs) <= 8 + 1e-9 : Math.min(...xs) >= 8 - 1e-9).toBe(true); }
    for (const p of ['esquerda', 'direita']) expect(area(r, p)).toBeCloseTo(area(m, p), 6);
    for (const ponta of ['g8_0', 'g8_16']) expect(r.V.has(ponta)).toBe(true);
    for (const f of r.F.values()) expect(['esquerda', 'direita']).toContain(f.parte);
  });

  it('a quina fica: o cubo reduz as faces, mantém os oito cantos, a casca fechada e as duas partes', () => {
    const m = cubo(8);
    const r = reduzirMalha(m);
    const c = conferirReducao(m, r);
    expect(r.estatisticas.triangulosAntes).toBe(768);
    expect(r.estatisticas.triangulosDepois).toBeLessThanOrEqual(60);
    expect(c.ok).toBe(true);
    expect(c.todos.fechada).toBe(true);
    expect(c.todos.borda).toBe(0);
    for (const x of [0, 8]) for (const y of [0, 8]) for (const z of [0, 8]) expect(r.V.has(`c${x}_${y}_${z}`)).toBe(true);
    expect(caixa(r)).toEqual(caixa(m));
    expect(area(r, 'tampa')).toBeCloseTo(400, 6);
    expect(area(r, 'corpo')).toBeCloseTo(2000, 6);
  });

  it('os ids e os campos sobrevivem e o mapa leva cada triângulo removido a um sobrevivente da mesma parte', () => {
    const m = grade({ nx: 12, ny: 12, pos: (i, j) => [i, j, 0], parteDe: (i) => (i < 6 ? 'a' : 'b') });
    const r = reduzirMalha(m);
    expect(conferirReducao(m, r).problemas).toEqual([]);
    expect(r.mapa.size + r.F.size).toBe(2 * 144);
    for (const [de, para] of r.mapa) { expect(r.F.has(de)).toBe(false); expect(r.F.has(para)).toBe(true); }
    for (const [id, p] of r.V) expect(m.V.get(id)).toEqual(p);
    for (const f of r.F.values()) { expect(f.vs).toHaveLength(3); expect(f.liso).toBe(30); expect(f.material).toBe('aco'); expect(m.F.has(f.origem)).toBe(true); }
    expect(m.F.size).toBe(144); /* a entrada não muda */
  });

  it('a saída repete: duas execuções dão o mesmo sha256, e a entrada não é tocada', () => {
    const m = cubo(6);
    const antes = JSON.stringify([[...m.V], [...m.F]]);
    const a = assinatura(reduzirMalha(m));
    const b = assinatura(reduzirMalha(m));
    expect(a).toBe(b);
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify([[...m.V], [...m.F]])).toBe(antes);
  });

  it('a conferência acusa uma redução que passa do teto', () => {
    const m = grade({ nx: 10, ny: 10, pos: (i, j) => [i, j, i === 5 && j === 5 ? 0.1 : 0] });
    const frouxa = reduzirMalha(m, { toleranciaMm: 1, normalGraus: 60 });
    const c = conferirReducao(m, frouxa, { toleranciaMm: 0.05 });
    expect(c.ok).toBe(false);
    expect(c.todos.desvioMaxMm).toBeGreaterThan(0.05);
  });

  it('o teto de normal vale para a face original que fica longe dos vértices absorvidos: o recorte do refletor da lanterna', () => {
    /* Recorte (566 faces, a menos de 40 mm de um ponto) do refletor da lanterna esquerda do furgão, onde as faixas de 0,4 mm de largura
       têm normais que diferem até 4 graus entre vizinhas. O colapso era aceito porque a normal do triângulo novo mais perto do VÉRTICE
       absorvido ficava a 1 grau das faces dele, enquanto o centro de uma dessas faces ficava mais perto da faixa vizinha, 3,7 graus
       adiante: a conferência independente media 3,9 graus. */
    const j = JSON.parse(gunzipSync(readFileSync(new URL('../../docs/modelar/banco-de-provas/reduzir-poligonos-2026-11-27/recorte-refletor-esquerdo.json.gz', import.meta.url))).toString());
    const m = { V: new Map(j.V), F: new Map(j.F) };
    const r = reduzirMalha(m);
    const c = conferirReducao(m, r);
    expect(r.estatisticas.triangulosDepois).toBeLessThan(r.estatisticas.triangulosAntes);
    expect(c.todos.normalMaxGraus).toBeLessThanOrEqual(2);
    expect(c.todos.desvioMaxMm).toBeLessThanOrEqual(0.05);
    expect(c.problemas).toEqual([]);
    expect(c.ok).toBe(true);
  });

  it.each([2, 3, 4, 6])('o teto de normal vale também perto da aresta, com %i graus: o recorte do refletor, conferido pelas amostras de dentro das faces', (normalGraus) => {
    const j = JSON.parse(gunzipSync(readFileSync(new URL('../../docs/modelar/banco-de-provas/reduzir-poligonos-2026-11-27/recorte-refletor-esquerdo.json.gz', import.meta.url))).toString());
    const m = { V: new Map(j.V), F: new Map(j.F) };
    const r = reduzirMalha(m, { normalGraus });
    const c = conferirReducao(m, r, { normalGraus });
    expect(c.todos.normalMaxGraus).toBeLessThanOrEqual(normalGraus);
    expect(c.ok).toBe(true);
  });

  it('a conferência mede a normal perto da aresta e reprova o derivado que passa do teto', () => {
    const j = JSON.parse(gunzipSync(readFileSync(new URL('../../docs/modelar/banco-de-provas/reduzir-poligonos-2026-11-27/recorte-refletor-esquerdo.json.gz', import.meta.url))).toString());
    const m = { V: new Map(j.V), F: new Map(j.F) };
    const frouxo = reduzirMalha(m, { normalGraus: 6 }); /* o derivado de 6 graus, medido contra o teto de 2 */
    const c = conferirReducao(m, frouxo, { normalGraus: 2 });
    expect(c.todos.normalMaxGraus).toBeGreaterThan(2);
    expect(c.ok).toBe(false);
  });

  it('a ida é medida na grade: o derivado que passa do teto de normal só entre a malha reduzida e a original é reprovado, e o que cabe passa', () => {
    /* um quadrilátero de 1 mm com um canto 0,045 mm acima do plano; a malha reduzida traz a outra diagonal, com os mesmos vértices (a posição fica a menos de 0,05 mm) */
    const mk = (h, tris) => {
      const V = new Map([[1, [0, 0, 0]], [2, [0.001, 0, 0]], [3, [0.001, 0.001, h / 1000]], [4, [0, 0.001, 0]]]);
      const F = new Map(); tris.forEach((vs, i) => F.set(i + 1, { id: i + 1, vs, parte: 'q', material: 'a' }));
      return { V, F };
    };
    const original = (h) => mk(h, [[1, 2, 3, 4]]);
    const mesma = [[1, 2, 3], [1, 3, 4]], outra = [[1, 2, 4], [2, 3, 4]];
    expect(conferirReducao(original(0.045), mk(0.045, mesma)).todos.normalMaxGraus).toBeLessThan(1e-6);
    const reprovado = conferirReducao(original(0.045), mk(0.045, outra));
    expect(reprovado.todos.normalMaxGraus).toBeGreaterThan(2);
    expect(reprovado.todos.desvioMaxMm).toBeLessThanOrEqual(0.05);
    expect(reprovado.partes[0].piorNormal.sentido).toBe('ida');
    expect(reprovado.ok).toBe(false);
    expect(conferirReducao(original(0.02), mk(0.02, outra)).todos.normalMaxGraus).toBeLessThan(2);
  });

  it('o retrovisor direito do furgão não dá falso alarme na ida, e o redutor o mantém sob o teto nas amostras de dentro da face', () => {
    /* recorte de 365 faces do retrovisor: uma faixa de 0,13 mm entre uma quina de 76,5 graus e uma face de 9,8 graus dava 9,85 graus na ida, em amostra a 0,007 mm do original */
    const j = JSON.parse(gunzipSync(readFileSync(new URL('../../docs/modelar/banco-de-provas/reduzir-poligonos-2026-11-27/recorte-retrovisor-direito.json.gz', import.meta.url))).toString());
    const m = { V: new Map(j.V), F: new Map(j.F) };
    const r = reduzirMalha(m);
    const c = conferirReducao(m, r);
    expect(r.estatisticas.triangulosDepois).toBeLessThan(r.estatisticas.triangulosAntes);
    expect(c.todos.normalMaxGraus).toBeLessThanOrEqual(2);
    expect(c.ok).toBe(true);
  });

  it('o enrolamento trocado numa malha aberta é reprovado (a casca aberta não tem aresta inconsistente a contar)', () => {
    const V = new Map([[1, [0, 0, 0]], [2, [0.01, 0, 0]], [3, [0.01, 0.01, 0]], [4, [0, 0.01, 0]]]);
    const F = (a, b) => new Map([[1, { id: 1, vs: a, parte: 'q', material: 'a', origem: 1 }], [2, { id: 2, vs: b, parte: 'q', material: 'a', origem: 2 }]]);
    const o = { V, F: F([1, 2, 3], [1, 3, 4]) };
    const igual = conferirReducao(o, { V, F: F([1, 2, 3], [1, 3, 4]), mapa: new Map() });
    expect(igual.ok).toBe(true);
    const trocada = conferirReducao(o, { V, F: F([1, 4, 3], [1, 3, 2]), mapa: new Map() });
    expect(trocada.todos.normalMaxGraus).toBe(180);
    expect(trocada.ok).toBe(false);
    const uma = conferirReducao(o, { V, F: F([1, 2, 3], [1, 4, 3]), mapa: new Map() });
    expect(uma.partes[0].invertidasReduzida).toBeGreaterThan(0);
    expect(uma.ok).toBe(false);
  });

  it('o teto vale entre as amostras da ida do redutor e as da conferência: o recorte do retrovisor a 0,2 mm e 2 graus', () => {
    const j = JSON.parse(gunzipSync(readFileSync(new URL('../../docs/modelar/banco-de-provas/reduzir-poligonos-2026-11-27/recorte-retrovisor-direito.json.gz', import.meta.url))).toString());
    const m = { V: new Map(j.V), F: new Map(j.F) };
    const r = reduzirMalha(m, { toleranciaMm: 0.2, normalGraus: 2 });
    const c = conferirReducao(m, r, { toleranciaMm: 0.2, normalGraus: 2 });
    expect(c.todos.normalMaxGraus).toBeLessThanOrEqual(2);
    expect(c.todos.desvioMaxMm).toBeLessThanOrEqual(0.2);
    expect(c.ok).toBe(true);
  });

  it('recusa teto que não é número finito (Infinity, NaN) chamando o redutor direto', () => {
    for (const opcoes of [{ toleranciaMm: Infinity }, { normalGraus: Infinity }, { quinaGraus: Infinity }, { toleranciaMm: NaN }]) expect(() => reduzirMalha(cubo(2), opcoes)).toThrow(/finitos e positivos/);
  });

  it('recusa parâmetro inválido', () => {
    expect(() => reduzirMalha(cubo(2), { toleranciaMm: 0 })).toThrow(/finitos e positivos/);
  });

  it('o teto vem como número inteiro do texto: `0.05abc`, vazio e Infinity são recusados', async () => {
    const m = grade({ nx: 4, ny: 4, pos: (i, j) => [i, j, 0] });
    const carregada = { receita: {}, nome: 'chapa', neutro: m };
    for (const texto of ['0.05abc', '', 'Infinity', '-1', 'abc']) {
      const o = parseArgs(['--arquivo=a.js', '--reduzir', `--tolerancia-mm=${texto}`, `--normal-graus=${texto}`]);
      await expect(exportarArquivoObj({ carregada, saida: join(tmpdir(), 'nao-grava.obj'), reduzir: true, toleranciaMm: o.toleranciaMm, normalGraus: 2 })).rejects.toThrow(/finitos e positivos/);
      await expect(exportarArquivoObj({ carregada, saida: join(tmpdir(), 'nao-grava.obj'), reduzir: true, toleranciaMm: 0.05, normalGraus: o.normalGraus })).rejects.toThrow(/finitos e positivos/);
    }
  });
});

describe('o redutor na exportação OBJ', () => {
  const bytesDe = (caminho) => readFileSync(caminho);
  const sha = (b) => createHash('sha256').update(b).digest('hex');
  /* os sha256 do .obj que a exportação gravava ANTES da opção (commit 2ed82fe e anteriores), por receita */
  const ANTES = {
    'tools/modelar/fixtures/fixture-cubo.js': '3cedc3e34756f9aebd6d05f6abc8d44d20e90854fd0f3fd1fa73fc194eba62ab',
  };
  let pasta;
  const exporta = async (arquivo, extra = {}) => {
    pasta ??= mkdtempSync(join(tmpdir(), 'reduzir-obj-'));
    const saida = join(pasta, `${sha(arquivo + JSON.stringify(extra)).slice(0, 8)}.obj`);
    const res = await exportarArquivoObj({ arquivo, saida, sobrescrever: true, ...extra });
    return { ...res, bytes: bytesDe(saida) };
  };
  it('sem a opção a saída é igual byte a byte à de antes, e com `reduzir: false` também', async () => {
    for (const [arquivo, esperado] of Object.entries(ANTES)) {
      const a = await exporta(arquivo);
      expect(sha(a.bytes)).toBe(esperado);
      expect(a.reducao).toBeNull();
      expect(sha((await exporta(arquivo, { reduzir: false })).bytes)).toBe(esperado);
    }
    rmSync(pasta, { recursive: true, force: true }); pasta = undefined;
  });

  it('o triângulo que sobra de uma face de quatro lados (id `n#1`) também se exporta', async () => {
    const g = grade({ nx: 8, ny: 8, pos: (i, j) => [i, j, i === 4 && j === 4 ? 0.2 : 0] });
    const num = new Map([...g.V.keys()].map((k, i) => [k, i + 1]));
    const m = { V: new Map([...g.V].map(([k, p]) => [num.get(k), p])), F: new Map([...g.F].map(([k, f], i) => [i + 1, { ...f, id: i + 1, vs: f.vs.map((v) => num.get(v)) }])) };
    expect([...reduzirMalha(m).F.keys()].some((id) => String(id).includes('#'))).toBe(true);
    const r = await exporta('x', { carregada: { receita: {}, nome: 'chapa', neutro: m }, reduzir: true });
    expect(r.reducao.triangulosDepois).toBe(r.diagnostico.totalTriangulos);
    expect(r.reducao.triangulosDepois).toBeLessThan(128);
    rmSync(pasta, { recursive: true, force: true }); pasta = undefined;
  });

  it('a opção grava menos triângulos, repete o mesmo arquivo e não toca a malha que o núcleo mede', async () => {
    const g = grade({ nx: 20, ny: 20, pos: (i, j) => [i, j, 0] });
    /* a exportação pede id inteiro */
    const num = new Map([...g.V.keys()].map((k, i) => [k, i + 1]));
    const m = { V: new Map([...g.V].map(([k, p]) => [num.get(k), p])), F: new Map([...g.F].map(([k, f], i) => [i + 1, { ...f, id: i + 1, vs: f.vs.map((v) => num.get(v)) }])) };
    const antes = JSON.stringify([[...m.V], [...m.F]]);
    const carregada = { receita: {}, nome: 'chapa', neutro: m };
    const sem = await exporta('x', { carregada });
    const com = await exporta('x', { carregada, reduzir: true });
    const outra = await exporta('x', { carregada, reduzir: true });
    expect(sem.diagnostico.totalTriangulos).toBe(800);
    expect(com.diagnostico.totalTriangulos).toBeLessThanOrEqual(8);
    expect(com.reducao.triangulosAntes).toBe(800);
    expect(com.reducao.triangulosDepois).toBe(com.diagnostico.totalTriangulos);
    expect(sha(com.bytes)).toBe(sha(outra.bytes));
    expect(sha((await exporta('x', { carregada, reduzir: false })).bytes)).toBe(sha(sem.bytes));
    expect(JSON.stringify([[...m.V], [...m.F]])).toBe(antes);
    rmSync(pasta, { recursive: true, force: true }); pasta = undefined;
  });

  it('o teto vem do comando e a opção recusa teto que não é número positivo', async () => {
    const o = parseArgs(['--arquivo=a.js', '--reduzir', '--tolerancia-mm=0.02', '--normal-graus=1.5']);
    expect([o.reduzir, o.toleranciaMm, o.normalGraus]).toEqual([true, 0.02, 1.5]);
    expect(parseArgs(['--arquivo=a.js']).reduzir).toBe(false);
    const m = grade({ nx: 4, ny: 4, pos: (i, j) => [i, j, 0] });
    await expect(exportarArquivoObj({ carregada: { receita: {}, nome: 'chapa', neutro: m }, reduzir: true, toleranciaMm: -1, saida: join(tmpdir(), 'nao-grava.obj') })).rejects.toThrow(/finitos e positivos/);
  });

  it('a conferência recusa duas malhas com os mesmos ids de vértice em posições diferentes, que mediriam 0 mm', () => {
    const quadro = (z) => ({
      V: new Map([['a', [0, 0, z]], ['b', [1, 0, z]], ['c', [0, 1, z]]]),
      F: new Map([['t', { vs: ['a', 'b', 'c'], parte: 'p' }]]),
    });
    expect(() => conferirReducao(quadro(0), quadro(0.5))).toThrow(/vértice a existe nas duas malhas em posições diferentes/);
    expect(conferirReducao(quadro(0), quadro(0)).todos.desvioMaxMm).toBe(0);
  });
});
