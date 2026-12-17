/* risco.test.mjs — a separação por risco da bateria local, nos dois sentidos: o envio que toca o núcleo ou o formato salvo roda a
   bateria inteira, e o que não toca roda só as conferências rápidas. */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONFERENCIAS_RAPIDAS, classificarRisco, listarAlterados, relatarRisco, separarPorRisco } from './risco.mjs';
import { GATES, PESADOS_PARA_O_CI } from '../gates.mjs';

/* montados por partes para o gate de links não tomar os caminhos de ensaio por citação */
const DOC = ['docs', 'x.md'].join('/');
const ALVO = ['procedural/pecas/trator', 'alvo.md'].join('/');

describe('separação por risco', () => {
  it('o envio que toca o núcleo ou o formato salvo roda a bateria inteira e diz com quais arquivos', () => {
    const alterados = [DOC, 'procedural/nucleo/friso.js', 'procedural/pecas/trator/receita.js', 'procedural/pecas/aviao/montagem.json',
      'modulos/ficha-do-objeto/esquemas/ficha.schema.json', 'docs/modelar/gerado/schemas-operacoes.json'];
    const risco = classificarRisco(alterados);
    expect(risco.toca).toBe(true);
    expect(risco.arquivos.map((a) => a.tipo)).toEqual(['núcleo', 'receita', 'montagem', 'schema de pacote', 'contrato gerado']);
    expect(separarPorRisco(GATES, risco)).toEqual({ bateria: GATES, paraOCi: [] });
    expect(relatarRisco(risco)).toContain('procedural/nucleo/friso.js (núcleo)');
  });

  it('o envio de documento, ferramenta auxiliar ou peça sem receita roda só as conferências rápidas e deixa o resto ao CI', () => {
    const risco = classificarRisco([DOC, 'tools/gates.mjs', ALVO, 'procedural/pecas/trator/rodada-01.json']);
    expect(risco.toca).toBe(false);
    const { bateria, paraOCi } = separarPorRisco(GATES, risco);
    expect(bateria.every((g) => CONFERENCIAS_RAPIDAS.includes(g))).toBe(true);
    expect(bateria).toContain('territorio:check');
    for (const pesado of [...PESADOS_PARA_O_CI, 'test:rapidos', 'build']) expect(paraOCi).toContain(pesado);
    expect(relatarRisco(risco)).toMatch(/não toca o núcleo nem o formato salvo.*fica para o CI/);
  });

  it('o código compartilhado de família e o de extensão contam como formato salvo, e a peça sem receita não', () => {
    for (const f of ['procedural/familias/mola/geometria.js', 'procedural/familias/roda-dentada/derivar.js', 'procedural/familias/mola/familia.json']) {
      expect(classificarRisco([f]).toca, f).toBe(true);
    }
    expect(classificarRisco(['procedural/extensoes/x/manifesto.js']).toca).toBe(true);
    expect(classificarRisco(['procedural/pecas/trator/rodada-01.json']).toca).toBe(false);
  });

  it('sem saber o que mudou, conta como tocando', () => {
    const risco = classificarRisco(null);
    expect(risco.toca).toBe(true);
    expect(separarPorRisco(GATES, risco).bateria).toEqual(GATES);
  });

  it('toda conferência rápida é um gate da bateria', () => {
    for (const g of CONFERENCIAS_RAPIDAS) expect(GATES).toContain(g);
  });
});

describe('o formato salvo contra a árvore real e as renomeações', () => {
  const rastreados = execFileSync('git', ['ls-files', '-z', 'procedural'], { encoding: 'utf8' }).split('\0').filter(Boolean);

  it('todo arquivo rastreado em pasta receita/ ou chamado montagem* em procedural toca; os vizinhos dele, não', () => {
    const doFormato = rastreados.filter((f) => /\/receita\//.test(f) || /\/montagem[^/]*$/.test(f.replace(/\.etapas\.json$/, '.json')) && /\.(js|json)$/.test(f) && !f.includes('.test.'));
    expect(doFormato.length).toBeGreaterThan(27);
    for (const f of doFormato) expect(classificarRisco([f]).toca, f).toBe(true);
    const vizinhos = rastreados.filter((f) => /(alvo\.md|rodada-\d+\.json|vistas\.png)$/.test(f));
    expect(vizinhos.length).toBeGreaterThan(0);
    for (const f of vizinhos) expect(classificarRisco([f]).toca, f).toBe(false);
  });

  function repositorio() {
    const raiz = mkdtempSync(join(tmpdir(), 'risco-'));
    const git = (...a) => execFileSync('git', a, { cwd: raiz });
    git('init', '-q'); git('config', 'user.email', 'x@x'); git('config', 'user.name', 'x');
    mkdirSync(join(raiz, 'procedural/pecas/pá'), { recursive: true });
    writeFileSync(join(raiz, 'procedural/pecas/pá/receita.js'), 'export default 1;\n');
    writeFileSync(join(raiz, 'procedural/pecas/pá/notas.md'), 'texto\n');
    git('add', '-A'); git('commit', '-qm', 'base');
    const rodar = (args) => { try { return { status: 0, stdout: execFileSync('git', args, { cwd: raiz, encoding: 'utf8' }) } } catch { return { status: 1, stdout: '' }; } };
    return { raiz, git, rodar };
  }

  it('a receita renomeada para fora do formato salvo toca, pelo nome antigo, commitada ou não, com caminho acentuado', () => {
    const { raiz, git, rodar } = repositorio();
    git('mv', 'procedural/pecas/pá/receita.js', 'procedural/pecas/pá/rascunho.js');
    const solto = listarAlterados(rodar, 'HEAD');
    expect(solto).toContain('procedural/pecas/pá/receita.js');
    expect(classificarRisco(solto).toca).toBe(true);
    git('commit', '-qm', 'renomeia');
    const commitado = listarAlterados(rodar, 'HEAD~1');
    expect(commitado).toContain('procedural/pecas/pá/receita.js');
    expect(classificarRisco(commitado).toca).toBe(true);
    rmSync(raiz, { recursive: true, force: true });
  });

  it('o documento renomeado não toca', () => {
    const { raiz, git, rodar } = repositorio();
    git('mv', 'procedural/pecas/pá/notas.md', 'procedural/pecas/pá/leia.md');
    const solto = listarAlterados(rodar, 'HEAD');
    expect(solto.sort()).toEqual(['procedural/pecas/pá/leia.md', 'procedural/pecas/pá/notas.md']);
    expect(classificarRisco(solto).toca).toBe(false);
    rmSync(raiz, { recursive: true, force: true });
  });
});
