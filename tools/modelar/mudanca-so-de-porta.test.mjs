/* mudanca-so-de-porta.test.mjs — a mudança só de porta, provada pela execução das receitas na base e agora, e a isenção que ela dá em
   `rodadas:check` e `dossie:check`, com defeito plantado num repositório de ensaio: a mudança só de porta passa, a de malha junto com a de
   porta reprova, e a regra desligada volta a cobrar. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { hostname } from 'node:os';
import { comTrava, execucoesFeitas, objetosSoDePorta, receitasDoObjeto, refixacaoSoDePorta } from './mudanca-so-de-porta.mjs';
import { impressaoDasFontes } from './rodada-de-modelagem.mjs';
import { partesSemRodadaNoEnvio } from './fluxo-do-objeto.mjs';
import { dossiesQueFaltamNoEnvio, isentosDoEnvio, problemasDoEnvio } from './dossie-do-objeto.mjs';

const pastas = [];
afterAll(() => { for (const p of pastas) rmSync(p, { recursive: true, force: true }); });
const git = (cwd, ...a) => execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', ...a], { cwd, encoding: 'utf8' });
const escrever = (arquivo, texto) => { mkdirSync(dirname(arquivo), { recursive: true }); writeFileSync(arquivo, texto); };

/* uma parte de cubo com uma porta de plano: `lado` muda a malha, `y` só a porta, e os outros os dados fora de PASSOS (um alias que os
   passos não usam e um ponto do TOPO que eles não citam não mudam a malha) */
const parte = ({ lado = 0.1, y = 0, criterio = 'lado diferente de 100 mm', contato = 'nenhum', desc = 'cubo de ensaio', topo = 'canto', alias = 'sobra' } = {}) => `export default { nome: 'p',
  meta: { nome: 'p', desc: '${desc}' },
  PARAMS: {},
  TOPO: { ['${topo}']: [0, 0, 0] },
  ALIASES: [['${alias}', { origem: { op: 'cubo', id: 1 } }]],
  PLANO: { objeto: 'cubo', criteriosDeReprovacao: ['${criterio}'] },
  contatos: [{ par: ['a', 'b'], motivo: '${contato}' }],
  PASSOS: [
  ['cubo', { origemId: 1, lado: ${lado} }],
  ['publicarPorta', { id: 'apoio', rotulo: 'Apoio', de: { op: 'cubo', id: 1 },
    interface: { forma: 'plano', papel: 'apoia', ponto: [0, ${y}, 0], normal: [0, -1, 0], extensao: [0.1, 0.1], classeAjuste: 'folgado' } }],
] };\n`;

/* o registro das etapas da base: a etapa `a` aceita, com a porta `apoio` de `b` citada */
const aceite = ({ forma = 'sha256:f', y = 0, defeitos = [], pose = 0 } = {}) => ({
  tipo: 'aceite', instancia: 'a', aceite: { por: 'Ana, 2026-12-04: pode', defeitosAceitos: defeitos, analise: 'feita' },
  impressao: { forma, parametros: [], pose: { rotacao: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], deslocamento: [0, pose, 0] }, juntas: [],
    citadas: [{ etapa: 'b', porta: 'apoio', por: ['posição aEmB'], interface: { forma: 'plano', ponto: [0, y, 0] } }] },
});
const reabertura = { tipo: 'reabertura', instancia: 'a', por: 'Ana', quando: '2026-12-04', motivo: 'a porta mudou' };
const registro = (...eventos) => `${JSON.stringify({ formato: 'mecanifica.registro-de-etapas', versao: 3, montagem: 'objeto', eventos }, null, 2)}\n`;

function repositorio({ comRegistro = false } = {}) {
  const r = mkdtempSync(join(tmpdir(), 'so-de-porta-'));
  pastas.push(r);
  const obj = join(r, 'procedural/pecas/objeto');
  escrever(join(obj, 'partes/a/receita.js'), parte());
  escrever(join(obj, 'partes/b/receita.js'), parte({ lado: 0.2 }));
  if (comRegistro) escrever(join(obj, 'montagem.etapas.json'), registro(aceite()));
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
    expect(veredito).toMatchObject({ soDePorta: true, motivo: expect.stringMatching(/1 receita\(s\) executada\(s\).*sem portas e facesDasPortas e os mesmos dados fora de PASSOS/) });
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

  it('o arquivo que não é fonte de receita (a montagem) reprova, e a refixação da etapa pela porta no registro das etapas não', async () => {
    const { r, obj } = repositorio({ comRegistro: true });
    escrever(join(obj, 'partes/b/receita.js'), parte({ lado: 0.2, y: 0.01 }));
    escrever(join(obj, 'montagem.etapas.json'), registro(aceite(), reabertura, aceite({ y: 0.01, pose: 0.01 })));
    expect((await objetosSoDePorta(r, semCache)).get('objeto').soDePorta).toBe(true);
    /* a refixação de hoje grava as fontes no aceite, e a auditoria que a segue, a conferência */
    const comFontes = aceite({ y: 0.01, pose: 0.01 });
    escrever(join(obj, 'montagem.etapas.json'), registro(aceite(), reabertura, { ...comFontes, aceite: { ...comFontes.aceite, fontes: { receita: 'sha256:a', encaixe: 'sha256:b' } } }));
    escrever(join(obj, 'montagem.conferencia.json'), '{"aceites":{}}\n');
    expect((await objetosSoDePorta(r, semCache)).get('objeto').soDePorta).toBe(true);
    escrever(join(obj, 'montagem.json'), '{"instancias":[{"id":"y"}]}\n');
    expect((await objetosSoDePorta(r, semCache)).get('objeto')).toMatchObject({ soDePorta: false, motivo: expect.stringMatching(/não é fonte de receita \(montagem\.json\)/) });
  });

  it('o registro das etapas mudado sozinho, sem receita executada, não é só de porta', async () => {
    const { r, obj } = repositorio({ comRegistro: true });
    escrever(join(obj, 'montagem.etapas.json'), registro(aceite(), reabertura, aceite({ y: 0.01, pose: 0.01 })));
    const res = (await objetosSoDePorta(r, semCache)).get('objeto');
    expect(res).toMatchObject({ soDePorta: false, motivo: expect.stringMatching(/0 receitas executadas/), receitas: [] });
  });

  it('o aceite forjado no registro das etapas reprova, com a porta mudada junto', async () => {
    const { r, obj } = repositorio({ comRegistro: true });
    escrever(join(obj, 'partes/b/receita.js'), parte({ lado: 0.2, y: 0.01 }));
    /* o aceite novo de outra forma, depois da reabertura */
    escrever(join(obj, 'montagem.etapas.json'), registro(aceite(), reabertura, aceite({ forma: 'sha256:outra', y: 0.01 })));
    expect((await objetosSoDePorta(r, semCache)).get('objeto')).toMatchObject({ soDePorta: false, motivo: expect.stringMatching(/montagem\.etapas\.json: o evento 2 aceita de novo a etapa 'a' com outra impressão: o campo forma mudou/) });
    /* o registro que entra no envio */
    rmSync(join(obj, 'montagem.etapas.json'));
    expect((await objetosSoDePorta(r, semCache)).get('objeto')).toMatchObject({ soDePorta: false, motivo: expect.stringMatching(/o registro das etapas entrou ou saiu/) });
  });

  it('a refixação pela porta: só reabertura e o aceite com a mesma impressão fora a pose e a interface citada', () => {
    const base = registro(aceite());
    expect(refixacaoSoDePorta(base, registro(aceite(), reabertura, aceite({ y: 0.01, pose: 0.01 })))).toBeNull();
    expect(refixacaoSoDePorta(base, registro(aceite(), reabertura))).toBeNull();
    expect(refixacaoSoDePorta(base, registro(aceite(), aceite({ y: 0.01 })))).toMatch(/aceita a etapa 'a' sem a reabertura dela logo antes/);
    expect(refixacaoSoDePorta(base, registro(aceite(), reabertura, aceite({ defeitos: ['casca aberta'] })))).toMatch(/outros defeitos aceitos/);
    expect(refixacaoSoDePorta(base, registro(aceite(), reabertura, { ...aceite(), origem: { tipo: 'migração' } }))).toMatch(/origem de migração/);
    const outraPorta = aceite(); outraPorta.impressao.citadas[0].porta = 'outra';
    expect(refixacaoSoDePorta(base, registro(aceite(), reabertura, outraPorta))).toMatch(/outras portas citadas/);
    expect(refixacaoSoDePorta(base, registro(aceite({ y: 0.5 })))).toMatch(/mudou ou apagou evento da base/);
    expect(refixacaoSoDePorta(base, registro())).toMatch(/mudou ou apagou evento da base/);
    expect(refixacaoSoDePorta(base, registro(aceite(), { ...reabertura, instancia: 'c' }))).toMatch(/reabre a etapa 'c', que não estava aceita/);
    expect(refixacaoSoDePorta(base, registro(aceite(), { tipo: 'fixou', instancia: 'a' }))).toMatch(/é 'fixou'/);
    expect(refixacaoSoDePorta(base, base.replace('"versao": 3', '"versao": 4'))).toMatch(/mudou fora dos eventos/);
  });

  it('os dados da receita fora de PASSOS que mudam junto com a porta reprovam, cada um', async () => {
    for (const [campo, mudanca] of [['PLANO', { criterio: 'lado diferente de 99 mm' }], ['contatos', { contato: 'encosta' }], ['meta', { desc: 'outro cubo' }],
      ['TOPO', { topo: 'quina' }], ['ALIASES', { alias: 'resto' }]]) {
      const { r, obj } = repositorio();
      escrever(join(obj, 'partes/a/receita.js'), parte({ y: 0.01, ...mudanca }));
      const veredito = (await objetosSoDePorta(r, semCache)).get('objeto');
      expect(veredito, campo).toMatchObject({ soDePorta: false, motivo: `partes/a/receita.js: os dados da receita fora de PASSOS mudaram (${campo})` });
      expect(veredito.receitas[0].antes, `${campo}: a malha é a mesma`).toBe(veredito.receitas[0].depois);
    }
  });

  it('o envio que muda a malha e registra a rodada de cada parte mudada não executa receita nenhuma nos dois gates', async () => {
    const { r, obj } = repositorio();
    escrever(join(obj, 'partes/a/receita.js'), parte({ lado: 0.15 }));
    for (const p of ['a', 'b']) {
      const receita = join(obj, `partes/${p}/receita.js`);
      escrever(join(obj, `partes/${p}/rodadas/rodada-01.json`), JSON.stringify({ numero: 1, receita: { fontes: impressaoDasFontes(receita).sha256 }, medidas: { passou: true } }));
    }
    const antes = execucoesFeitas();
    expect(await partesSemRodadaNoEnvio(r)).toEqual([]);
    expect(execucoesFeitas() - antes).toBe(0);
    /* sem as rodadas, o gate pergunta pela isenção, executa a parte mudada na base e agora, e cobra as duas partes */
    for (const p of ['a', 'b']) rmSync(join(obj, `partes/${p}/rodadas`), { recursive: true });
    expect((await partesSemRodadaNoEnvio(r)).map((a) => `${a.objeto}/${a.peca}`)).toEqual(['objeto/a', 'objeto/b']);
    expect(execucoesFeitas() - antes).toBe(2);
  });

  it('o objeto com o dossiê e a porta mudada não executa receita no dossie:check, e o sem dossiê executa e fica isento', async () => {
    const { r, obj } = repositorio();
    escrever(join(obj, 'partes/a/receita.js'), parte({ y: 0.01 }));
    const antes = execucoesFeitas();
    /* sem o dossiê, o gate cobraria o objeto: pergunta a isenção, executa a parte mudada na base e agora, e o isenta */
    const sem = await problemasDoEnvio(r, []);
    expect([sem.problemas, [...sem.isentos.keys()]]).toEqual([[], ['objeto']]);
    expect(execucoesFeitas() - antes).toBe(2);
    /* com o dossiê na raiz, não há o que cobrar, e nada executa (sem as impressões guardadas da pergunta de cima) */
    rmSync(join(r, 'tmp/mudanca-so-de-porta/impressoes'), { recursive: true, force: true });
    const com = await problemasDoEnvio(r, ['objeto']);
    expect([com.problemas, [...com.isentos.keys()]]).toEqual([[], []]);
    expect(execucoesFeitas() - antes).toBe(2);
  });

  it('os dois gates frios ao mesmo tempo: a trava faz o segundo ler as impressões do primeiro', async () => {
    const { r, obj } = repositorio();
    escrever(join(obj, 'partes/a/receita.js'), parte({ y: 0.01 }));
    const antes = execucoesFeitas();
    const [um, dois] = await Promise.all([objetosSoDePorta(r), objetosSoDePorta(r)]);
    expect([um.get('objeto').soDePorta, dois.get('objeto').soDePorta]).toEqual([true, true]);
    expect(execucoesFeitas() - antes).toBe(2);
    expect([um, dois].map((v) => v.get('objeto').receitas[0].guardadas).sort()).toEqual([0, 2]);
  });

  it('a cópia de outra base só sai com a trava: com a trava de outro processo vivo, ela fica', async () => {
    const { r, obj } = repositorio();
    escrever(join(obj, 'partes/a/receita.js'), parte({ y: 0.01 }));
    const copias = join(r, 'tmp/mudanca-so-de-porta');
    const outra = join(copias, 'base-000000000000-000000000000');
    escrever(join(outra, '.pronta'), 'outra\n');
    /* a trava de um processo vivo (este) : quem pergunta espera o máximo e segue sem ela, sem apagar a outra cópia */
    escrever(join(copias, '.trava/dono'), JSON.stringify({ pid: process.pid, maquina: hostname() }));
    expect((await objetosSoDePorta(r, { ...semCache, esperaPelaTrava: 300 })).get('objeto').soDePorta).toBe(true);
    expect(existsSync(outra)).toBe(true);
    /* sem a trava de ninguém, quem pergunta a pega e apaga a outra cópia */
    rmSync(join(copias, '.trava'), { recursive: true });
    expect((await objetosSoDePorta(r, semCache)).get('objeto').soDePorta).toBe(true);
    expect(existsSync(outra)).toBe(false);
    expect(existsSync(join(copias, '.trava'))).toBe(false);
  });

  it('a trava de um processo que já não existe sai, e a de um vivo segura', async () => {
    const pasta = mkdtempSync(join(tmpdir(), 'trava-'));
    pastas.push(pasta);
    escrever(join(pasta, '.trava/dono'), JSON.stringify({ pid: 2 ** 22 + 12345, maquina: hostname() }));
    expect(await comTrava(pasta, async (minha) => minha, { esperaMaxima: 300 })).toBe(true);
    escrever(join(pasta, '.trava/dono'), JSON.stringify({ pid: process.pid, maquina: hostname() }));
    expect(await comTrava(pasta, async (minha) => minha, { esperaMaxima: 300 })).toBe(false);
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
