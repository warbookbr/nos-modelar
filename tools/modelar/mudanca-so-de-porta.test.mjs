/* mudanca-so-de-porta.test.mjs — a mudança só de porta, provada pela execução das receitas na base e agora, e a isenção que ela dá em
   `rodadas:check` e `dossie:check`, com defeito plantado num repositório de ensaio: a mudança só de porta passa, a de malha junto com a de
   porta reprova, e a regra desligada volta a cobrar. */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { objetosSoDePorta, receitasDoObjeto } from './mudanca-so-de-porta.mjs';
import { partesSemRodadaNoEnvio } from './fluxo-do-objeto.mjs';
import { dossiesQueFaltamNoEnvio, isentosDoEnvio } from './dossie-do-objeto.mjs';

const pastas = [];
afterAll(() => { for (const p of pastas) rmSync(p, { recursive: true, force: true }); });
const git = (cwd, ...a) => execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', ...a], { cwd, encoding: 'utf8' });
const escrever = (arquivo, texto) => { mkdirSync(dirname(arquivo), { recursive: true }); writeFileSync(arquivo, texto); };

/* uma parte de cubo com uma porta de plano: `lado` muda a malha, `y` só a porta */
const parte = ({ lado = 0.1, y = 0 } = {}) => `export default { nome: 'p', PASSOS: [
  ['cubo', { origemId: 1, lado: ${lado} }],
  ['publicarPorta', { id: 'apoio', rotulo: 'Apoio', de: { op: 'cubo', id: 1 },
    interface: { forma: 'plano', papel: 'apoia', ponto: [0, ${y}, 0], normal: [0, -1, 0], extensao: [0.1, 0.1], classeAjuste: 'folgado' } }],
] };\n`;

function repositorio() {
  const r = mkdtempSync(join(tmpdir(), 'so-de-porta-'));
  pastas.push(r);
  const obj = join(r, 'procedural/pecas/objeto');
  escrever(join(obj, 'partes/a/receita.js'), parte());
  escrever(join(obj, 'partes/b/receita.js'), parte({ lado: 0.2 }));
  escrever(join(r, 'procedural/pecas/outro/receita.js'), parte());
  git(r, 'init', '-q'); git(r, 'add', '.'); git(r, 'commit', '-qm', 'base'); git(r, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  return { r, obj };
}
const semCache = { cache: false };

describe('a mudança só de porta', () => {
  it('a porta que muda sem a malha é só de porta, e as duas partes do objeto, sem rodada, deixam de ser cobradas', async () => {
    const { r, obj } = repositorio();
    escrever(join(obj, 'partes/a/receita.js'), parte({ y: 0.01 }));
    const veredito = (await objetosSoDePorta(r, semCache)).get('objeto');
    expect(veredito).toMatchObject({ soDePorta: true, motivo: expect.stringMatching(/1 receita\(s\) executada\(s\).*sem portas e facesDasPortas/) });
    expect(veredito.receitas.map((x) => x.receita)).toEqual(['partes/a/receita.js']);
    expect(veredito.receitas[0].antes).toBe(veredito.receitas[0].depois);
    expect(await partesSemRodadaNoEnvio(r)).toEqual([]);
    /* a regra desligada cobra as duas partes do objeto mudado, como antes da decisão */
    expect((await partesSemRodadaNoEnvio(r, { soDePorta: false })).map((a) => `${a.objeto}/${a.peca}`)).toEqual(['objeto/a', 'objeto/b']);
    const isentos = await isentosDoEnvio(r);
    expect([...isentos.keys()]).toEqual(['objeto']);
    expect(dossiesQueFaltamNoEnvio(r, [], isentos)).toEqual([]);
    expect(dossiesQueFaltamNoEnvio(r, [])).toEqual([expect.stringMatching(/procedural\/pecas\/objeto\/ mudou neste envio e não tem DOSSIE\.md/)]);
    /* os dois gates já executaram: a terceira pergunta lê as impressões guardadas pela assinatura das fontes, e a cópia da base é a mesma */
    const guardado = (await objetosSoDePorta(r)).get('objeto');
    expect(guardado).toMatchObject({ soDePorta: true });
    expect(guardado.receitas[0].guardadas).toBe(2);
    expect(readdirSync(join(r, 'tmp/mudanca-so-de-porta')).filter((n) => n.startsWith('base-'))).toHaveLength(1);
  });

  it('a malha que muda junto com a porta reprova, com o motivo, e as partes voltam a ser cobradas nos dois gates', async () => {
    const { r, obj } = repositorio();
    escrever(join(obj, 'partes/a/receita.js'), parte({ y: 0.01, lado: 0.11 }));
    const veredito = (await objetosSoDePorta(r, semCache)).get('objeto');
    expect(veredito).toMatchObject({ soDePorta: false, motivo: expect.stringMatching(/partes\/a\/receita\.js: a impressão sem as portas mudou/) });
    expect((await partesSemRodadaNoEnvio(r)).map((a) => `${a.objeto}/${a.peca}`)).toEqual(['objeto/a', 'objeto/b']);
    expect([...(await isentosDoEnvio(r)).keys()]).toEqual([]);
  });

  it('a porta com a malha de outra parte mudada reprova pelo objeto', async () => {
    const { r, obj } = repositorio();
    escrever(join(obj, 'partes/a/receita.js'), parte({ y: 0.01 }));
    escrever(join(obj, 'partes/b/receita.js'), parte({ lado: 0.3 }));
    expect((await objetosSoDePorta(r, semCache)).get('objeto')).toMatchObject({ soDePorta: false, motivo: expect.stringMatching(/partes\/b\/receita\.js: a impressão sem as portas mudou/) });
  });

  it('o arquivo que não é fonte de receita (a montagem) reprova, e o registro das etapas não', async () => {
    const { r, obj } = repositorio();
    escrever(join(obj, 'partes/a/receita.js'), parte({ y: 0.01 }));
    escrever(join(obj, 'montagem.etapas.json'), '{"etapas":[{"id":"x"}]}\n');
    expect((await objetosSoDePorta(r, semCache)).get('objeto').soDePorta).toBe(true);
    escrever(join(obj, 'montagem.json'), '{"instancias":[{"id":"y"}]}\n');
    expect((await objetosSoDePorta(r, semCache)).get('objeto')).toMatchObject({ soDePorta: false, motivo: expect.stringMatching(/não é fonte de receita \(montagem\.json\)/) });
  });

  it('a receita nova, o objeto novo e a receita que não executa não são só de porta', async () => {
    const { r, obj } = repositorio();
    escrever(join(obj, 'partes/c/receita.js'), parte());
    escrever(join(r, 'procedural/pecas/novo/receita.js'), parte());
    const v = await objetosSoDePorta(r, semCache);
    expect(v.get('objeto')).toMatchObject({ soDePorta: false, motivo: expect.stringMatching(/as receitas mudaram \(base: 2, agora: 3\)/) });
    expect(v.get('novo')).toMatchObject({ soDePorta: false, motivo: 'o objeto não existe na base' });
    rmSync(join(obj, 'partes/c'), { recursive: true });
    escrever(join(obj, 'partes/a/receita.js'), "throw new Error('quebrou');\n");
    expect((await objetosSoDePorta(r, semCache)).get('objeto')).toMatchObject({ soDePorta: false, motivo: expect.stringMatching(/partes\/a\/receita\.js não executa agora \(quebrou\)/) });
  });

  it('lista as receitas do objeto na ordem', () => {
    const { obj } = repositorio();
    expect(receitasDoObjeto(obj)).toEqual(['partes/a/receita.js', 'partes/b/receita.js']);
  });
});
