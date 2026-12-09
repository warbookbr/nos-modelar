/* armazem-das-medidas.test.mjs — o armazém em disco da memória das medidas: o processo seguinte lê o que o anterior mediu, a versão do
 * código no nome e na chave separa os dois, e a versão muda com o código das medidas. */
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { armazemDasMedidas, versaoDasMedidas } from './armazem-das-medidas.mjs';
import { assinaturaDaEntrada } from './importar-receita.mjs';

const pasta = mkdtempSync(join(tmpdir(), 'armazem-das-medidas-'));
afterAll(() => rmSync(pasta, { recursive: true, force: true }));
const RECEITA = '/repo/procedural/pecas/ensaio/receita.js';

describe('o armazém das medidas em disco', () => {
  it('o armazém aberto depois lê o que o anterior guardou, e só grava quando mediu algo novo', () => {
    const a = armazemDasMedidas(RECEITA, { pasta, versao: 'v1' });
    a.gravar('v1|par|x|y', { valor: { estado: 'encostam', zero: -0 } });
    expect(a.guardar()).toBe(true);
    const b = armazemDasMedidas(RECEITA, { pasta, versao: 'v1' });
    const lido = b.ler('v1|par|x|y');
    expect(lido.valor.estado).toBe('encostam');
    expect(Object.is(lido.valor.zero, -0)).toBe(true);
    expect(b.guardar()).toBe(false);
  });

  it('a versão do código separa os arquivos: a de outra versão não lê nada, e a gravação dela tira o arquivo velho', () => {
    const outra = armazemDasMedidas(RECEITA, { pasta, versao: 'v2' });
    expect(outra.ler('v1|par|x|y')).toBeUndefined();
    outra.gravar('v2|par|x|y', { valor: 1 });
    outra.guardar();
    expect(readdirSync(pasta).filter((n) => n.startsWith('medidas-'))).toEqual([expect.stringMatching(/-v2\.v8$/)]);
  });

  it('a versão é a assinatura do código das medidas, com o contato dos sólidos, a memória e a forma da parte', () => {
    const versao = versaoDasMedidas();
    expect(versao).toMatch(/^[0-9a-f]{32}$/);
    const raiz = join(import.meta.dirname, '../..');
    const { marcas } = assinaturaDaEntrada(join(raiz, 'src/autoria/contatos-da-peca.js'), ['src/autoria/descrever-partes.js', 'src/autoria/forma-da-parte.js', 'src/autoria/contato-de-solidos.js', 'src/autoria/memoria-das-medidas.js', 'tools/modelar/armazem-das-medidas.mjs'], {});
    for (const f of ['contato-de-solidos.js', 'memoria-das-medidas.js', 'forma-da-parte.js', 'descrever-partes.js', 'topologia.js']) expect([...marcas.keys()].some((m) => m.endsWith(`/${f}`))).toBe(true);
  });
});
