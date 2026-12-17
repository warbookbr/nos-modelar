/* descrever-materiais.test.mjs — `descrever --materiais` mostra o material efetivo de cada material usado, com a origem de cada campo,
   e sem a bandeira a saída não traz a tabela (plano da ferramenta de material, fatia 1). */
import { describe, expect, it } from 'vitest';
import { comoCLI } from './descrever-peca.mjs';

describe('descrever --materiais', () => {
  it('com a bandeira, a tabela do material efetivo com a origem; sem ela, nada', async () => {
    const com = await comoCLI(['balcao-liso', '--materiais', '--sem-cache']);
    expect(com.codigo).toBe(0);
    expect(com.stdout).toMatch(/MATERIAL EFETIVO/);
    expect(com.stdout).toMatch(/^material \S+/m);
    expect(com.stdout).toMatch(/\breceita$/m);
    expect(com.stdout).toMatch(/\bpadrao$/m);
    const sem = await comoCLI(['balcao-liso', '--sem-cache']);
    expect(sem.stdout).not.toMatch(/MATERIAL EFETIVO/);
  }, 60000);

  it('a ajuda cita a bandeira', async () => {
    const r = await comoCLI(['--ajuda']);
    expect(r.stdout).toMatch(/--materiais/);
  });
});
