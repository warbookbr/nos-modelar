/* produto-guardado.test.mjs — a chave do produto guardado muda com tudo o que o produto lê: a receita, a pasta do objeto e as
 * referências do plano fora dela. */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { importarReceita } from './importar-receita.mjs';
import { chaveDoProduto } from './produto-guardado.mjs';

/* dentro do repositório: a assinatura das fontes só segue o import de arquivo de dentro dele */
mkdirSync(join(import.meta.dirname, '../../tmp'), { recursive: true });
const area = mkdtempSync(join(import.meta.dirname, '../../tmp/produto-guardado-'));
afterAll(() => rmSync(area, { recursive: true, force: true }));

describe('a chave do produto guardado', () => {
  it('defeito plantado da revisão: a referência do plano fora da pasta do objeto muda a chave quando muda ou some', async () => {
    const pasta = join(area, 'objeto');
    mkdirSync(pasta, { recursive: true });
    mkdirSync(join(area, 'fora'), { recursive: true });
    writeFileSync(join(area, 'fora', 'ref.png'), 'imagem 1');
    writeFileSync(join(pasta, 'receita.js'), "export default { PLANO: { referencias: ['../fora/ref.png'] }, PARAMS: {}, PASSOS: [] };\n");
    const abs = join(pasta, 'receita.js');
    const receita = (await importarReceita(abs)).default;
    const chave = () => chaveDoProduto({ abs, receita, produto: 'descricao', versao: 'v1' });
    const antes = chave();
    expect(antes).toMatch(/^[0-9a-f]{40}$/);
    expect(chave()).toBe(antes);
    writeFileSync(join(area, 'fora', 'ref.png'), 'imagem 2 maior');
    const mudada = chave();
    expect(mudada).not.toBe(antes);
    rmSync(join(area, 'fora', 'ref.png'));
    expect(chave()).not.toBe(mudada);
  });

  it('a receita com REFINA não tem produto guardado, e a versão das ferramentas entra na chave', async () => {
    const pasta = join(area, 'refina');
    mkdirSync(pasta, { recursive: true });
    writeFileSync(join(pasta, 'receita.js'), "export default { REFINA: { andaime: 'x' }, PARAMS: {}, PASSOS: [] };\n");
    const abs = join(pasta, 'receita.js');
    expect(chaveDoProduto({ abs, receita: (await importarReceita(abs)).default, produto: 'descricao', versao: 'v1' })).toBeNull();
    const outra = join(area, 'objeto', 'receita.js');
    const r = (await importarReceita(outra)).default;
    expect(chaveDoProduto({ abs: outra, receita: r, produto: 'descricao', versao: 'v1' })).not.toBe(chaveDoProduto({ abs: outra, receita: r, produto: 'descricao', versao: 'v2' }));
  });
});
