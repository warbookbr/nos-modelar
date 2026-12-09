/* superficie-em-funcao.test.mjs — o gate da superfície de retalho em código: a receita nova com superfície em função reprova sem a declaração da
 * pessoa, a declarada passa, o uso novo numa receita declarada reprova, a declaração com `por` de papel de agente ou sem `provisorio` não
 * vale, a receita com a superfície como dado passa sem declaração, e o gate está na bateria e no CI. */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { ARQUIVO_DA_DECLARACAO, chegaARede, conferirSuperficiesEmFuncao } from './superficie-em-funcao.mjs';
import { GATES, GATES_CURTOS } from '../../gates.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
mkdirSync(join(REPO, 'tmp'), { recursive: true });
const AREA = mkdtempSync(join(REPO, 'tmp', 'teste-superficie-em-funcao-'));
afterAll(() => rmSync(AREA, { recursive: true, force: true }));

let contador = 0;
/* uma receita numa pasta própria, com a rede de dois retalhos; `comFuncao` diz quais retalhos levam a superfície em função */
function receita(comFuncao, { dado = false } = {}) {
  contador += 1;
  const pasta = join(AREA, `peca-${contador}`);
  mkdirSync(pasta, { recursive: true });
  const rede = relative(pasta, join(REPO, 'procedural/nucleo/gaiola-por-rede.js')).split('\\').join('/');
  const sup = (nome) => (comFuncao.includes(nome) ? 'superficie: (p) => [p[0], -0.001 * p[0] * p[0] / 100, p[2]],' : dado ? "superficie: { tipo: 'secoesPorGuias', eixos: { parametro: 'x', saida: 'y', altura: 'z' }, guias: [[[400, 0, 0], [0, -5, 0]], [[400, 0, 200], [0, -6, 200]]] }," : '');
  writeFileSync(join(pasta, 'receita.js'), `import { gaiolaPorRede } from '${rede}';
const rede = () => gaiolaPorRede({
  passo: 50, fora: [0, 1, 0],
  nos: { A: [0, 0, 0], B: [200, 0, 0], C: [200, 0, 200], D: [0, 0, 200], E: [400, 0, 0], F: [400, 0, 200] },
  curvas: [{ nome: 'b1', pontos: ['A', 'B'] }, { nome: 'b2', pontos: ['B', 'E'] }, { nome: 'dir', pontos: ['E', 'F'] }, { nome: 'c2', pontos: ['F', 'C'] }, { nome: 'c1', pontos: ['C', 'D'] }, { nome: 'esq', pontos: ['D', 'A'] }, { nome: 'meio', pontos: ['B', 'C'] }],
  retalhos: [{ nome: 'p1', borda: ['b1', 'meio', 'c1', 'esq'], ${sup('p1')} }, { nome: 'p2', borda: ['b2', 'dir', 'c2', 'meio'], ${sup('p2')} }],
});
export default { get PASSOS() { const r = rede(); return [['subdivisao', { origemId: 1, ...r.passo, niveis: 0 }]]; } };
`);
  return { pasta, arquivo: join(pasta, 'receita.js') };
}
const declarar = (pasta, dado) => writeFileSync(join(pasta, ARQUIVO_DA_DECLARACAO), JSON.stringify(dado));
const decisao = { provisorio: true, por: 'Fulana, 2026-12-06: "pode seguir assim por enquanto"', motivo: 'a forma ainda não tem tipo no motor' };
const AGORA = '2026-12-06T12:00:00.000Z';
const conferir = (r) => conferirSuperficiesEmFuncao({ receitas: [r.arquivo], agora: AGORA });

describe('o gate da superfície em função', () => {
  it('defeito plantado: a receita nova com superfície em função reprova sem a declaração da pessoa, e passa com ela', async () => {
    const r = receita(['p1', 'p2']);
    expect(chegaARede(r.arquivo)).toBe(true);
    const sem = await conferir(r);
    expect(sem.receitas[0].retalhos).toEqual(['p1', 'p2']);
    expect(sem.reprovadas).toHaveLength(1);
    expect(sem.reprovadas[0]).toMatch(/2 retalho\(s\) com a superfície em função sem decisão da pessoa registrada \(p1, p2\)/);
    declarar(r.pasta, { ...decisao, retalhos: ['p1', 'p2'] });
    expect((await conferir(r)).reprovadas).toEqual([]);
  });

  it('defeito plantado: o uso novo numa receita declarada reprova, e a declaração com retalho a mais também', async () => {
    const r = receita(['p1', 'p2']);
    declarar(r.pasta, { ...decisao, retalhos: ['p1'] });
    const novo = await conferir(r);
    expect(novo.reprovadas[0]).toMatch(/1 retalho\(s\) .* \(p2\)/);
    const s = receita(['p1']);
    declarar(s.pasta, { ...decisao, retalhos: ['p1', 'p2'] });
    const sobra = await conferir(s);
    expect(sobra.reprovadas).toHaveLength(1);
    expect(sobra.reprovadas[0]).toMatch(/lista 1 retalho\(s\) que não usam superfície em função \(p2\)/);
  });

  /* a receita escrita à mão, com a rede de `redeCom(superficie)` montada onde o caso pede */
  const redeCom = (sup, nucleo) => `gaiolaPorRede({ passo: 50, fora: [0, 1, 0], nos: { A: [0, 0, 0], B: [200, 0, 0], C: [200, 0, 200], D: [0, 0, 200] }, curvas: [{ nome: 'b', pontos: ['A', 'B'] }, { nome: 'd', pontos: ['B', 'C'] }, { nome: 'c', pontos: ['C', 'D'] }, { nome: 'e', pontos: ['D', 'A'] }], retalhos: [{ nome: 'q', borda: ['b', 'd', 'c', 'e'], ${sup} }] })`;
  const FUNCAO = 'superficie: (p) => [p[0], -0.001 * p[0], p[2]]';
  function escrita(arquivos) {
    contador += 1;
    const pasta = join(AREA, `escrita-${contador}`);
    mkdirSync(pasta, { recursive: true });
    for (const [nome, texto] of Object.entries(arquivos)) writeFileSync(join(pasta, nome), texto(pasta));
    return { pasta, arquivo: join(pasta, 'receita.js') };
  }
  const nucleoDe = (pasta) => relative(pasta, join(REPO, 'procedural/nucleo/gaiola-por-rede.js')).split('\\').join('/');

  it('defeito plantado: a rede montada só num getter que ninguém lê aparece', async () => {
    const r = escrita({ 'receita.js': (p) => `import { gaiolaPorRede } from './${nucleoDe(p)}';
export default { PASSOS: [], get vaos() { ${redeCom(FUNCAO)}; return []; } };
` });
    expect((await conferir(r)).receitas[0].retalhos).toEqual(['q']);
  });

  it('defeito plantado: a receita que importa a rede por caminho absoluto entra', async () => {
    const r = escrita({ 'receita.js': () => `import { gaiolaPorRede } from '${join(REPO, 'procedural/nucleo/gaiola-por-rede.js')}';
export default { get PASSOS() { ${redeCom(FUNCAO)}; return []; } };
` });
    const v = await conferir(r);
    expect(v.receitas).toHaveLength(1);
    expect(v.receitas[0].retalhos).toEqual(['q']);
  });

  it('defeito plantado: o ajudante comum que guarda a rede não a esconde da segunda receita', async () => {
    const comum = escrita({ 'comum.js': (p) => `import { gaiolaPorRede } from './${nucleoDe(p)}';
let guardada = null;
export const rede = () => (guardada ??= ${redeCom(FUNCAO)});
`, 'receita.js': () => "import { rede } from './comum.js';\nexport default { get PASSOS() { rede(); return []; } };\n" });
    const outra = escrita({ 'receita.js': () => `import { rede } from '${join(comum.pasta, 'comum.js')}';\nexport default { get PASSOS() { rede(); return []; } };\n` });
    const v = await conferirSuperficiesEmFuncao({ receitas: [comum.arquivo, outra.arquivo], agora: AGORA });
    expect(v.receitas.map((x) => x.retalhos)).toEqual([['q'], ['q']]);
  });

  it('defeito plantado: a superfície em função que só aparece numa variante declarada aparece', async () => {
    const r = escrita({ 'receita.js': (p) => `import { gaiolaPorRede } from './${nucleoDe(p)}';
export const VARIANTES = [{ nome: 'com funcao', tabela: { funcao: true } }];
export default { PARAMS: { funcao: false }, get PASSOS() { if (this.PARAMS.funcao) ${redeCom(FUNCAO)}; return []; } };
` });
    expect((await conferir(r)).receitas[0].retalhos).toEqual(['q']);
  });

  it('a declaração sem provisorio, sem motivo, de papel de agente ou com data futura não vale', async () => {
    const r = receita(['p1']);
    for (const [mudanca, texto] of [
      [{ provisorio: false }, /'provisorio' recebido false/],
      [{ motivo: '' }, /falta o 'motivo'/],
      [{ por: 'o modelador, 2026-12-06: "pode"' }, /não nomeia quem decidiu/],
      [{ por: 'Fulana, 2027-01-01: "pode"' }, /é futura/],
    ]) {
      declarar(r.pasta, { ...decisao, retalhos: ['p1'], ...mudanca });
      const v = await conferir(r);
      expect(v.reprovadas).toHaveLength(1);
      expect(v.reprovadas[0]).toMatch(texto);
    }
  });

  it('a receita com a superfície como dado passa sem declaração', async () => {
    const r = receita([], { dado: true });
    const v = await conferir(r);
    expect(v.receitas[0].retalhos).toEqual([]);
    expect(v.reprovadas).toEqual([]);
  });

  it('defeito plantado: o gate está na bateria completa, na curta e no CI', () => {
    expect(GATES).toContain('superficie:check');
    expect(GATES_CURTOS).toContain('superficie:check');
    expect(readFileSync(join(REPO, '.github/workflows/ci.yml'), 'utf8')).toMatch(/run: npm run superficie:check/);
    expect(JSON.parse(readFileSync(join(REPO, 'package.json'), 'utf8')).scripts['superficie:check']).toBe('node tools/modelar/guardas/superficie-em-funcao.mjs');
  });
});
