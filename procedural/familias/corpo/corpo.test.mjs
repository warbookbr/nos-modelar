/* A família `corpo`: a malha dos dois corpos nos dois níveis e nos dois detalhes, os pesos, o .glb com movimento e as medidas da deformação, num corpo certo e em corpos com defeito plantado.
 * ---
 * defeito: malha gerada ao importar a família, zona declarada que a malha não tem, malha aberta ou que se atravessa em repouso, vértice sem peso ou com ossos demais, triângulos fora do teto, zona ou osso sem parte, junta abaixo do piso que passa, malha que muda com o último bit, e medida da deformação que não acusa o defeito
 * escopo: [procedural/familias/corpo/, procedural/nucleo/nucleo.js]
 * camada: lento
 * teto: 45
 * origem: plano de corpo com ossos e movimento, fatia 3, 2026-12-26
 * prova: procedural/familias/corpo/corpo.test.mjs, casos "acusa"
 * --- */
import { spawnSync } from 'node:child_process';
import validador from 'gltf-validator';
import { describe, expect, it } from 'vitest';
import { exportarGltf } from '../../../modulos/exportador-gltf/src/index.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { golpeErguido } from '../../../tools/corpo/golpe-erguido.mjs';
import { escolher, resolver } from '../../../tools/movimento/biblioteca.mjs';
import { corpoDoPerfil, corpoRigidoDoPerfil } from './cabeca-no-corpo.js';
import { ESQUELETO_DO_CORPO, corpo, gruposDoCorpo } from './corpo.js';
import { GRUPOS } from './grupos.js';
import { EXCECOES, PISOS, abaixoDoPiso, acimaDoEsticao } from './limites.js';
import { atravessamentos, conferirPele, deformar, diferencaDePeso, facesCruzadas, juntasDaMalha, lerClipeDoCorpo, medirPostura, ossosDasFaces, posturaDosGiros, prepararEsqueleto } from './medidas.js';
import { PERFIS } from './perfis.js';
import { POSES_EXTREMAS } from './poses-extremas.js';
import { receitaDoCorpo } from './receita.js';
import { corpoContinuo } from './tubos.js';

const prep = prepararEsqueleto(ESQUELETO_DO_CORPO);
const CORPOS = ['neutro', 'zumbi'];
const malha = (qual, extra = {}) => corpo({ corpo: qual, nivel: 1, transicao: 1, ossosPorVertice: 2, ...extra });
const pose = (id) => posturaDosGiros(prep, POSES_EXTREMAS.find((p) => p.id === id).giros);
const junta = (r, osso) => r.juntas.find((j) => j.osso === osso);

describe('a malha', () => {
  it('importar a família não gera malha nenhuma, e pedir um corpo gera uma', () => {
    const conta = (extra) => { const r = spawnSync(process.execPath, ['--input-type=module', '-e', `import { malhasFeitas, corpo } from './procedural/familias/corpo/corpo.js'; await import('./procedural/familias/index.js'); ${extra} console.log(malhasFeitas());`], { cwd: process.cwd(), encoding: 'utf8' }); expect(r.stderr).toBe(''); return Number(r.stdout); };
    expect(conta('')).toBe(0); expect(conta("corpo({ corpo: 'neutro', nivel: 0, transicao: 1, ossosPorVertice: 2 });")).toBe(1);
  });
  it.each(CORPOS.flatMap((c) => [0, 1].flatMap((n) => ['perto', 'longe'].map((d) => [c, n, d]))))('os grupos declarados de %s, nível %i, %s, são os da malha', (c, n, d) => { expect(GRUPOS[c][n][d]).toEqual(gruposDoCorpo(c, n, d)); });
  it.each(CORPOS.flatMap((c) => [[c, 'perto', 2500, 3500], [c, 'longe', 1500, 2000]]))('%s contínuo, %s: fechado, sem cruzar em repouso, de %i a %i triângulos e até 2 ossos por vértice', (qual, detalhe, de, ate) => {
    const m = malha(qual, { detalhe }); conferirPele(m, ESQUELETO_DO_CORPO); expect(facesCruzadas(m.vertices, m.faces)).toEqual([]);
    expect(m.faces.length).toBeGreaterThanOrEqual(de); expect(m.faces.length).toBeLessThanOrEqual(ate);
    for (const p of m.pesos) { expect(p.size).toBeLessThanOrEqual(2); expect([...p.values()].reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9); }
    const y = m.vertices.map((v) => v[1]); expect(Math.min(...y)).toBeCloseTo(0, 6); expect(Math.max(...y)).toBeGreaterThan(1780); expect(Math.max(...y)).toBeLessThan(1820);
  });
  it.each(CORPOS)('%s em partes: fechado e com um osso só por vértice', (qual) => {
    const m = malha(qual, { nivel: 0 }); conferirPele(m, ESQUELETO_DO_CORPO, { encaixes: true }); expect(m.pesos.every((p) => p.size === 1 && !/^meio/.test([...p.keys()][0]))).toBe(true);
  });
  it('é a mesma em duas construções, e o zumbi é outro corpo', () => {
    const [a, b] = [0, 1].map(() => corpoContinuo(PERFIS.zumbi, ESQUELETO_DO_CORPO)); expect(a).toEqual(b); expect(a.vertices).not.toEqual(malha('neutro').vertices);
  });
  it('não muda com o último bit do seno, do cosseno e da raiz, em nenhum corpo, nível e detalhe', () => {
    const texto = () => Object.values(PERFIS).flatMap((P) => [corpoDoPerfil, corpoRigidoDoPerfil].flatMap((f) => ['perto', 'longe'].map((detalhe) => { const m = f(P, ESQUELETO_DO_CORPO, { detalhe }); return JSON.stringify([m.vertices, m.faces, m.pesos.map((p) => [...p])]); })));
    const certo = texto(); const reais = ['sin', 'cos', 'hypot'].map((n) => [n, Math[n]]); let k = 0;
    try { for (const [n, f] of reais) Math[n] = (...a) => { k += 1; return f(...a) * (1 + [-1, 0, 1][k % 3] * Number.EPSILON); }; expect(texto()).toEqual(certo); } finally { for (const [n, f] of reais) Math[n] = f; }
    expect(k).toBeGreaterThan(1000);
  });
  it('quem mexe na malha devolvida não muda a próxima', () => {
    const m = malha('neutro'); const certo = m.vertices[0][0]; m.vertices[0][0] = 999; m.pesos[0].clear(); expect(malha('neutro').vertices[0][0]).toBe(certo); expect(malha('neutro').pesos[0].size).toBeGreaterThan(0);
  });
  it('recusa o perfil com defeito e diz o que consertar; o mesmo perfil sem ele passa', () => {
    const com = (muda, op) => () => { const P = structuredClone(PERFIS.neutro); muda(P, (id) => P.tubos.find((t) => t.id === id)); return corpoContinuo(P, ESQUELETO_DO_CORPO, op); };
    expect(com(() => {})).not.toThrow();
    for (const [muda, diz] of [
      [(P, t) => { t('braco').inicio.janela.tubo = 'asa'; }, /'braco' sai do tubo 'asa', que não existe/], [(P) => { P.tubos.reverse(); }, /vem depois dele; troque a ordem/],
      [(P, t) => { t('perna').secoes[1].largura = 0; }, /seção 1 do tubo 'perna' tem largura 0; use um número maior que zero/], [(P, t) => { t('perna').secoes[2].frente = NaN; }, /frente NaN/],
      [(P, t) => { delete t('braco').secoes[1].zona; }, /não tem zona/], [(P, t) => { t('braco').secoes[0].pesos = { asa: 1 }; }, /peso 1 ao osso 'asa'/], [(P) => { delete P.esqueleto; }, /para que esqueleto foi medido/],
    ]) expect(com(muda)).toThrow(diz);
    expect(com(() => {}, { ossosPorVertice: 0 })).toThrow(/inteiro de 1 a 4/); expect(com(() => {}, { transicao: 0 })).toThrow(/transicao é 0/);
    const outro = { ...ESQUELETO_DO_CORPO, ossos: ESQUELETO_DO_CORPO.ossos.map((o) => (o.nome === 'cabeca' ? { ...o, pivo: [0, 1.7, 0] } : o)) }; expect(() => corpoContinuo(PERFIS.neutro, outro)).toThrow(/'cabeca' não está no lugar/);
  });
});

describe('a receita e o .glb', () => {
  it.each(['neutro', 'zumbi', 'neutro-longe', 'zumbi-longe', 'neutro-rigido', 'zumbi-rigido'])('%s sai com pele, cor em toda zona e movimento, sem erro no validador do glTF', async (perfil) => {
    const r = receitaDoCorpo({ perfil }); const { neutro } = executarReceita(r); expect(neutro.orfaos ?? []).toEqual([]);
    expect(Object.values(r.MATERIAIS).every((m) => /^#[0-9A-F]{6}$/i.test(m.cor))).toBe(true);
    const { json, bytes } = exportarGltf({ nome: perfil, neutro, materiais: r.MATERIAIS, esqueleto: r.ESQUELETO, clipes: resolver(escolher(['parado', 'golpe-c'])).map((x) => x.clipe) });
    expect(json.skins[0].joints).toHaveLength(ESQUELETO_DO_CORPO.ossos.length); expect(json.animations).toHaveLength(2); expect(json.nodes.filter((n) => n.mesh !== undefined && n.skin === undefined)).toEqual([]);
    const { issues } = await validador.validateBytes(new Uint8Array(bytes)); expect(issues.numErrors).toBe(0);
  });
});

describe('as medidas da deformação', () => {
  it('o corpo certo em repouso não acusa nada, e dobrado perde volume no lado de dentro', () => {
    const m = malha('neutro'); const r = medirPostura(m, prep, posturaDosGiros(prep, {})); expect(r).toMatchObject({ juntas: [], virados: [], sumidos: [], longe: [], perto: 0 });
    deformar(m, prep, posturaDosGiros(prep, {})).forEach((p, v) => p.forEach((c, e) => expect(c).toBeCloseTo(m.vertices[v][e], 6)));
    const j = junta(medirPostura(m, prep, pose('joelho-90')), 'canela.E'); expect(j.graus).toBeCloseTo(90, 6); expect(j.volume).toBeGreaterThan(0.75); expect(j.volume).toBeLessThan(1); expect(j.secao).toBeGreaterThan(0.75);
  });
  it('acusa a junta que estrangula: um anel só no joelho, com metade do peso de cada osso', () => {
    const P = structuredClone(PERFIS.neutro); const perna = P.tubos.find((t) => t.id === 'perna'); const k = perna.secoes.findIndex((s) => s.osso === 'canela.E');
    perna.secoes.splice(k - 1, 2, { ...perna.secoes[k], em: 0, pesos: { 'coxa.E': 0.5, 'canela.E': 0.5 } });
    const [ruim, certo] = [corpoContinuo(P, ESQUELETO_DO_CORPO), malha('neutro')].map((m) => junta(medirPostura(m, prep, pose('joelho-130')), 'canela.E')); expect(ruim.secao).toBeLessThan(0.5); expect(certo.secao).toBeGreaterThan(0.75); expect(ruim.volume).toBeLessThan(certo.volume - 0.05);
  });
  it('acusa a face virada e a que sumiu, plantadas pelo peso de um vértice', () => {
    const m = malha('neutro'); const alvo = m.vertices.findIndex((p, v) => m.pesos[v].get('canela.E') === 1); const pesos = m.pesos.slice(); pesos[alvo] = new Map([['mao.D', 1]]);
    const p = posturaDosGiros(prep, { 'braco.D': { flexao: 90 } }); const r = medirPostura({ ...m, pesos }, prep, p), certo = medirPostura(m, prep, p); expect(r.virados.length).toBeGreaterThan(certo.virados.length);
    /* um triângulo no plano da coxa, com um canto preso a ela: dobrada para um dos lados, o canto cai na reta dos outros dois */
    const [x, y] = ESQUELETO_DO_CORPO.ossos.find((o) => o.nome === 'coxa.E').pivo.map((q) => q * 1000); const preso = (osso) => new Map([[osso, 1]]);
    const t = { vertices: [[x, y, 100], [x, y, 200], [x, y - 100, 0]], faces: [[0, 1, 2]], aneis: [], pesos: [preso('quadril'), preso('quadril'), preso('coxa.E')] };
    expect([0, 90, -90].map((g) => medirPostura(t, prep, posturaDosGiros(prep, { 'coxa.E': { flexao: g } }), []).sumidos.length)).toEqual([0, 1, 1]);
  });
  it('acusa a malha que se atravessa longe da junta: a mão dentro da coxa', () => {
    const r = medirPostura(malha('neutro'), prep, posturaDosGiros(prep, { 'braco.E': { abertura: -60 } })); expect(r.longe.length).toBeGreaterThan(0);
  });
  it('mede a diferença entre 2 e 4 ossos por vértice, que é zero no repouso', () => {
    const [a, b] = [2, 4].map((ossosPorVertice) => malha('neutro', { ossosPorVertice })); expect(diferencaDePeso(a, b, prep, posturaDosGiros(prep, {})).maior).toBeCloseTo(0, 6); expect(diferencaDePeso(a, b, prep, pose('quadril-90')).maior).toBeGreaterThan(2);
  });
  it('recusa a malha que não serve para pele, e aceita a certa', () => {
    const m = malha('neutro'); const confere = (muda) => () => conferirPele({ ...m, ...muda }, ESQUELETO_DO_CORPO); const peso = (l) => ({ pesos: m.pesos.map((p, v) => (v === 7 ? new Map(l) : p)) });
    expect(confere({})).not.toThrow();
    for (const [muda, diz] of [
      [peso([]), /1 de \d+ vértices sem peso \(o primeiro é o 7\)/], [peso([['coxa.E', 0.5], ['canela.E', 0.4]]), /vértice 7 somam 0\.9/], [peso([['asa', 1]]), /osso 'asa', que o esqueleto não tem/], [peso([['coxa.E', NaN]]), /peso NaN/],
      [{ vertices: m.vertices.map((p, v) => (v === 7 ? [0, Infinity, 0] : p)) }, /vértice 7 está em/], [{ faces: m.faces.slice(1) }, /aberta/], [{ faces: m.faces.map(([a, b, c]) => [a, c, b]) }, /viradas para dentro/],
      [{ vertices: m.vertices.map((p, v) => (m.pesos[v].has('mao.E') ? [p[0] - 520, p[1], p[2]] : p)) }, /se atravessam em repouso/],
    ]) expect(confere(muda)).toThrow(diz);
    expect(juntasDaMalha(m, ESQUELETO_DO_CORPO).length).toBeGreaterThan(12);
  });
});

describe('o ombro e os pisos', () => {
  const golpe = golpeErguido(); const ombro = (m) => junta(medirPostura(m, prep, lerClipeDoCorpo(prep, golpe).postura(0.4), undefined, { cruzamento: false }), 'braco.D');
  it('o osso auxiliar segura o golpe, e o braço sem ele estrangula e é recusado', () => {
    const P = structuredClone(PERFIS.zumbi); P.tubos.find((t) => t.id === 'braco').secoes[0].pesos = { 'ombro.E': 0.6, 'braco.E': 0.4 };
    const certo = ombro(malha('zumbi')), ruim = ombro(corpoContinuo(P, ESQUELETO_DO_CORPO)); expect(certo.volume).toBeGreaterThan(0.7); expect(certo.cintura).toBeGreaterThan(0.6); expect(ruim.volume).toBeLessThan(0.6);
    expect(abaixoDoPiso('golpe-a', [certo])).toEqual([]); expect(abaixoDoPiso('golpe-a', [ruim])[0]).toMatch(/golpe-a, braco\.D: volume 0\.\d\d, abaixo de 0\.70/);
  });
  it('a garganta acompanha a cabeça girada, e a que fica no pescoço estica e é recusada', () => {
    const m = malha('zumbi'), presa = { ...m, pesos: m.pesos.map((p) => (p.has('pescoco') && p.has('cabeca') ? new Map([['pescoco', 1]]) : p)) };
    const [certo, ruim] = [m, presa].map((x) => medirPostura(x, prep, pose('cabeca-girada'), undefined, { cruzamento: false }).esticao); expect(acimaDoEsticao('cabeca-girada', certo)).toEqual([]);
    expect(acimaDoEsticao('cabeca-girada', ruim)[0]).toMatch(/cabeca-girada, pescoço: a pele estica \d\.\d\d vezes, acima de 1\.80/); expect(acimaDoEsticao('x', NaN)).toHaveLength(1);
  });
  it('a cintura acusa a torção que os anéis não mostram, e a dobra sozinha não a baixa', () => {
    const anel = (x) => Array.from({ length: 12 }, (_, i) => [x, 50 * Math.cos(i * Math.PI / 6), 50 * Math.sin(i * Math.PI / 6)]); const E = { id: 'dois', ossos: [{ nome: 'a', pai: null, pivo: [0, 0, 0], eixos: {} }, { nome: 'b', pai: 'a', pivo: [0, 0, 0], eixos: { torcao: [1, 0, 0], flexao: [0, 0, 1] } }] };
    const vs = [0, 1].map((k) => Array.from({ length: 12 }, (_, i) => k * 12 + i)); const faces = vs[0].flatMap((a, i) => { const b = vs[0][(i + 1) % 12]; return [[a, b, b + 12], [a, b + 12, a + 12]]; });
    const m = { vertices: [...anel(-40), ...anel(40)], faces, pesos: [...vs[0].map(() => new Map([['a', 1]])), ...vs[1].map(() => new Map([['b', 1]]))], aneis: vs.map((v) => ({ tubo: 't', vs: v })) }; const pr = prepararEsqueleto(E);
    const [torcido, dobrado] = [{ torcao: 120 }, { flexao: 60 }].map((g) => junta(medirPostura(m, pr, posturaDosGiros(pr, { b: g }), undefined, { cruzamento: false }), 'b'));
    expect(torcido.secao).toBeCloseTo(1, 6); expect(torcido.cintura).toBeCloseTo(0.25, 2); expect(dobrado.cintura).toBeGreaterThan(0.95);
  });
  it('a exceção vale só para a pose e o osso com nome, e valor que não é número é recusado', () => {
    const j = (osso, volume) => [{ osso, volume, secao: 1, cintura: 1 }]; const [e] = EXCECOES; expect(abaixoDoPiso(e.onde, j(e.ossos[0], 0.65))).toEqual([]); expect(abaixoDoPiso(e.onde, j(e.ossos[0], 0.5))).toHaveLength(1);
    expect(abaixoDoPiso(e.onde, j('canela.E', 0.65))).toHaveLength(1); expect(abaixoDoPiso('golpe-a', j(e.ossos[0], 0.65))).toHaveLength(1); expect(abaixoDoPiso('x', j('a', NaN))).toHaveLength(1); expect(abaixoDoPiso('x', j('a', PISOS.volume))).toEqual([]);
  });
  it('a profundidade é a do vértice que mais entrou: um cubo com o canto 20 mm dentro do outro', () => {
    const cubo = (x) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [x + 100 * (i & 1), (x ? 20 : 0) + (x ? 60 : 100) * ((i >> 1) & 1), (x ? 20 : 0) + (x ? 60 : 100) * (i >> 2)]); const f = [[0, 2, 3], [0, 3, 1], [4, 5, 7], [4, 7, 6], [0, 1, 5], [0, 5, 4], [2, 6, 7], [2, 7, 3], [0, 4, 6], [0, 6, 2], [1, 3, 7], [1, 7, 5]];
    const V = [...cubo(0), ...cubo(70)], F = [...f, ...f.map((t) => t.map((v) => v + 8))], donos = F.map((_, i) => (i < 12 ? 'a' : 'b')); const [r] = atravessamentos(V, F, donos, facesCruzadas(V, F)); expect(r.ossos).toEqual(['a', 'b']); expect(r.profundidade).toBeCloseTo(20, 6);
    expect(new Set(ossosDasFaces(malha('neutro'), ESQUELETO_DO_CORPO)).has('meio-braco.E')).toBe(false);
  });
});

describe('o que a família pediu ao núcleo', () => {
  it('a extensão que pesa em osso inexistente é recusada, e a zona que não existe também', () => {
    const r = receitaDoCorpo({ perfil: 'neutro' }); const semMao = { ...r.ESQUELETO, ossos: r.ESQUELETO.ossos.filter((o) => o.nome !== 'mao.E') };
    expect(() => { const { neutro } = executarReceita({ ...r, ESQUELETO: semMao }); if (neutro.orfaos?.length) throw new Error(JSON.stringify(neutro.orfaos)); }).toThrow(/mao\.E/);
    const PASSOS = [...r.PASSOS, ['material', { usa: 'pele', sel: { origem: { op: 'gruposDaExtensao', id: 1, grupo: 'zona.capa' } } }]];
    expect(() => { const { neutro } = executarReceita({ ...r, PASSOS }); if (neutro.orfaos?.length) throw new Error(JSON.stringify(neutro.orfaos)); }).toThrow(/capa/);
  });
  it('sem ESQUELETO os pesos saem com aviso, também no .glb, e com ele não há aviso', () => {
    const { ESQUELETO, ...r } = receitaDoCorpo({ perfil: 'neutro' }); const { neutro } = executarReceita(r); expect(neutro.avisos.filter((a) => a.ref === 'pesosSemEsqueleto')).toMatchObject([{ op: 'corpoDeTubos', vertices: neutro.V.size }]);
    expect(exportarGltf({ neutro, materiais: r.MATERIAIS }).diagnostico.avisos[0]).toMatch(/pesos de \d+ vértices foram descartados/);
    expect((executarReceita({ ...r, ESQUELETO }).neutro.avisos ?? []).filter((a) => a.ref === 'pesosSemEsqueleto')).toEqual([]);
  });
  it('a receita recusa o esqueleto com o cotovelo noutro lugar', () => {
    const r = receitaDoCorpo({ perfil: 'neutro' }); const ESQUELETO = { ...r.ESQUELETO, ossos: r.ESQUELETO.ossos.map((o) => (o.nome === 'antebraco.E' ? { ...o, pivo: o.pivo.map((x, k) => x + (k === 1 ? 0.03 : 0)) } : o)) };
    expect(() => { const { neutro } = executarReceita({ ...r, ESQUELETO }); if (neutro.orfaos?.length) throw new Error(JSON.stringify(neutro.orfaos)); }).toThrow(/antebraco\.E.*a malha foi feita para/);
  });
});
