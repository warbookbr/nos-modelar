/* comparacao.test.mjs — a comparação entre duas versões do corpo dá zero em versões iguais, mesmo renumeradas, acusa a medida parada que surgiu, acusa na forma parada um ponto deslocado 1 mm, com os mesmos
 * triângulos e com outros, e aponta, entre o antes e o depois do conserto do ombro, a pele dobrada no meio do braço. O antes e o depois estão gravados em
 * `docs/modelar/banco-de-provas/corpo-por-nivel-2026-12-26/corpo-reprovado/`.
 * ---
 * defeito: comparação que dá diferença entre versões iguais, deixa passar ponto ou peso mexido, ou não aponta a junta que piorou
 * escopo: [tools/corpo/, procedural/familias/corpo/]
 * camada: lento
 * teto: 240
 * origem: corpo reprovado em 2026-12-29 por um degrau no meio do braço que nenhuma medida acusava; fatia 10 do plano de corpo por nível, ferramenta 1
 * prova: tools/corpo/comparacao.test.mjs, caso "do antes para o depois do conserto do ombro, a pele passa a dobrar no meio do braço"
 * --- */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { plantar } from '../../procedural/familias/corpo/defeitos.js';
import defeitos from '../../procedural/familias/corpo/defeitos-plantados.json' with { type: 'json' };
import { agrupar, compararVersoes, gravarVersao, lerVersao, relatorio, semDiferenca } from './comparacao.mjs';
import { lerArgumentos } from './corpo.mjs';

const GRAVADOS = 'docs/modelar/banco-de-provas/corpo-por-nivel-2026-12-26/corpo-reprovado';
const depois = lerVersao(`${GRAVADOS}/malhas.json.gz#forte`), antes = lerVersao(`${GRAVADOS}/antes-do-conserto.json.gz#forte`);
const pasta = mkdtempSync(join(tmpdir(), 'comparacao-'));
afterAll(() => rmSync(pasta, { recursive: true, force: true }));

/* só as de perto, para o caso que não precisa das duas */
const perto = (v, mexer = (m) => m) => ({ ...v, malhas: { perto: mexer(structuredClone(v.malhas.perto)) } });
const sub = (a, b) => a.map((x, i) => x - b[i]);
const normal = (V, [a, b, c]) => { const [u, v] = [sub(V[b], V[a]), sub(V[c], V[a])]; const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; return n.map((x) => x / Math.hypot(...n)); };
/* o ponto novo no meio de uma face, empurrado `mm` para fora: outros triângulos, a mesma forma quando `mm` é zero */
function comPontoNaFace(m, i, mm) {
  const [a, b, c] = m.faces[i], n = normal(m.vertices, m.faces[i]), v = m.vertices.length;
  m.vertices.push([0, 1, 2].map((e) => (m.vertices[a][e] + m.vertices[b][e] + m.vertices[c][e]) / 3 + n[e] * mm)); m.pesos.push(new Map(m.pesos[a]));
  m.faces.splice(i, 1, [a, b, v], [b, c, v], [c, a, v]); return m;
}

describe('a comparação entre duas versões do corpo', () => {
  it('duas versões iguais dão zero nas duas contas', async () => {
    const igual = await compararVersoes(perto(antes), perto(antes), { clipes: [] }); expect(semDiferenca(igual)).toBe(true); expect(relatorio(igual)).toMatch(/nenhuma diferença/);
    /* a malha repetida é medida uma vez só; com os anéis em outra ordem são duas medidas em separado da mesma forma, e também dão zero */
    const outra = await compararVersoes(perto(antes), perto(antes, (m) => ({ ...m, aneis: [...m.aneis].reverse() })), { clipes: [] });
    expect(outra.malhas[0].mudancas).toEqual([]); expect(outra.malhas[0].forma.pontos).toBe(0);
  }, 120000);

  it('o mesmo corpo com os vértices renumerados não dá diferença, e a pele diz que não se compara', async () => {
    const renumerar = (m) => {
      const novo = (i) => m.vertices.length - 1 - i;
      return { ...m, vertices: [...m.vertices].reverse(), pesos: [...m.pesos].reverse(), faces: m.faces.map((f) => f.map(novo)).reverse(), aneis: m.aneis.map((a) => ({ ...a, vs: a.vs.map(novo) })) };
    };
    const r = await compararVersoes(perto(antes), perto(antes, renumerar), { clipes: [] });
    expect(r.malhas[0].forma).toMatchObject({ porPonto: false, pontos: 0 }); expect(r.malhas[0].pele).toBeNull(); expect(r.malhas[0].mudancas).toEqual([]); expect(r.malhas[0].parado).toEqual([]);
    expect(semDiferenca(r)).toBe(true); expect(relatorio(r)).toMatch(/pele em movimento não se compara[\s\S]*nenhuma diferença nas medidas/);
  }, 120000);

  it('a junta dura e o caroço, com um vértice a mais, saem como piora na forma parada', async () => {
    const versao = lerVersao('zumbi-b'), planta = (id) => (m) => comPontoNaFace(plantar(m, versao.esqueleto, defeitos.find((d) => d.id === id)), 100, 0);
    const paradas = async (mexer) => (await compararVersoes(perto(versao), perto(versao, mexer), { clipes: [] }));
    expect((await paradas((m) => comPontoNaFace(m, 100, 0))).malhas[0].parado.filter((x) => x.piora)).toEqual([]);
    const duro = await paradas(planta('joelho-sem-peso-dividido'));
    expect(duro.malhas[0].parado).toEqual(expect.arrayContaining([expect.objectContaining({ lugar: 'junta canela.E', medida: 'semDivisao', piora: true })]));
    expect(relatorio(duro)).toMatch(/surgiu: junta sem peso dividido em canela\.E/); expect(relatorio(await compararVersoes(perto(versao, planta('joelho-sem-peso-dividido')), perto(versao), { clipes: [] }))).toMatch(/sumiu: junta sem peso dividido em canela\.E/);
    expect((await paradas(planta('caroco-na-nadega'))).malhas[0].parado).toEqual(expect.arrayContaining([expect.objectContaining({ medida: 'salto', piora: true })]));
  }, 240000);

  it('um ponto deslocado 1 mm é acusado, ponto a ponto e à pele da outra', async () => {
    const forma = async (mexer) => (await compararVersoes(perto(antes), perto(antes, mexer), { clipes: [] })).malhas[0].forma;
    const movido = await forma((m) => { m.vertices[10][0] += 1; return m; }); expect(movido.porPonto).toBe(true); expect(movido.pontos).toBe(1); expect(movido.maior).toBeCloseTo(1, 6); expect(movido.onde).toHaveLength(1);
    /* fora dos vértices: um ponto no miolo de uma face muda os triângulos e não muda a forma, até sair 1 mm */
    const plano = await forma((m) => comPontoNaFace(m, 100, 0)); expect(plano.porPonto).toBe(false); expect(plano.pontos).toBe(0);
    const saliente = await forma((m) => comPontoNaFace(m, 100, 1)); expect(saliente.maior).toBeCloseTo(1, 6); expect(saliente.pontos).toBeGreaterThan(0);
  }, 120000);

  it('o peso mexido sem mexer na forma aparece na pele em movimento', async () => {
    const r = await compararVersoes(perto(antes), perto(antes, (m) => { const v = m.pesos.findIndex((w) => w.has('canela.E') && w.size === 1); m.pesos[v] = new Map([['coxa.E', 1]]); return m; }), { clipes: [] });
    expect(r.malhas[0].forma.pontos).toBe(0); expect(r.malhas[0].pele[0].osso).toBe('coxa.E'); expect(r.malhas[0].pele[0].mm).toBeGreaterThan(5); expect(semDiferenca(r)).toBe(false);
  }, 120000);

  it('do antes para o depois do conserto do ombro, a pele passa a dobrar no meio do braço', async () => {
    const r = await compararVersoes(perto(antes), perto(depois)); const dobra = agrupar(r).find((x) => x.chave === 'osso braco dobra');
    expect(dobra.piora.antes).toBeLessThan(0.25); expect(dobra.piora.depois).toBeGreaterThan(0.5); expect(dobra.piora.onde).toBeGreaterThan(0.3); expect(dobra.piora.onde).toBeLessThan(0.7);
    expect(relatorio(r)).toMatch(/piorou[\s\S]*osso braco dobra/); expect(r.malhas[0].forma.pontos).toBe(0);
  }, 240000);

  it('o corpo gravado em ensaio volta igual, e o que não serve é recusado com o campo', async () => {
    const arquivo = gravarVersao(lerVersao('zumbi-b'), join(pasta, 'zumbi.json.gz')), lido = lerVersao(arquivo); expect(Object.keys(lido.malhas)).toEqual(['perto', 'longe']);
    const r = await compararVersoes(perto(lerVersao('zumbi-b')), perto(lido), { clipes: [] }); expect(semDiferenca(r)).toBe(true);
    const torto = (mexer, nome) => gravarVersao(perto(lido, (m) => { mexer(m); return m; }), join(pasta, `${nome}.json`));
    expect(() => lerVersao(torto((m) => { m.pesos[3] = new Map([['rabo', 1]]); }, 'osso'))).toThrow(/pesos\[3\] tem o osso 'rabo'/);
    expect(() => lerVersao(torto((m) => { m.pesos[3] = new Map([['torax', 0.5]]); }, 'soma'))).toThrow(/pesos\[3\] soma 0.5/);
    expect(() => lerVersao(torto((m) => { m.vertices[2] = [0, null, 0]; }, 'numero'))).toThrow(/vertices\[2\]/);
    expect(() => lerVersao(torto((m) => { delete m.aneis; }, 'aneis'))).toThrow(/campo 'aneis'/);
    expect(() => lerVersao('gato')).toThrow(/não é ficha salva .* perfil .* nem arquivo/);
    await expect(compararVersoes(antes, lerVersao('zumbi'), { clipes: [] })).resolves.toMatchObject({ malhas: [{ nome: 'perto' }, { nome: 'longe' }] });
    await expect(compararVersoes(lerVersao(`${GRAVADOS}/malhas.json.gz`), lido, { clipes: [] })).rejects.toThrow(/nenhuma malha com o mesmo nome/);
  }, 120000);

  it('a linha de comando recusa a opção incompleta ou fora de lugar', () => {
    for (const [a, diz] of [
      [['medir', '--contra=zumbi'], /--contra pede o corpo/], [['medir', 'zumbi', '--contra'], /--contra pede a versão de antes/], [['medir', 'zumbi', '--contra=neutro', '--detalhe=longe'], /tire --detalhe/],
      [['medir', 'zumbi', '--contra=neutro', '--gravar=a.json'], /um de cada vez/], [['imagens', '--contra=neutro'], /imagens não usa --contra/],
    ]) expect(() => lerArgumentos(a), a.join(' ')).toThrow(diz);
    expect(lerArgumentos(['medir', 'tmp/b.json.gz#forte', '--contra=zumbi-b'])).toMatchObject({ quais: ['tmp/b.json.gz#forte'], contra: 'zumbi-b' });
  });
});
