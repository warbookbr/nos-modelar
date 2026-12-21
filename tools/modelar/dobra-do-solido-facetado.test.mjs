/* O aviso de dobra não declarada não sai na `subdivisao` de `niveis: 0` com `liso: false`, em que toda aresta é desenho, e continua saindo
 * na mesma malha alisada.
 * ---
 * defeito: aviso de dobra em todo corpo de faces planas, que pede ao modelador um campo do PLANO que ele não pode gravar
 * escopo: [tools/modelar/descrever-peca.mjs]
 * camada: rapido
 * teto: 12
 * origem: reflexão da folha intersecao-pelas-vistas, 2026-12-21
 * prova: tools/modelar/dobra-do-solido-facetado.test.mjs, caso "plantado: sem liso false o mesmo corpo volta a avisar"
 * --- */
import { describe, expect, it } from 'vitest';
import { descreverPecaReutilizavel } from './descrever-peca.mjs';

const vertices = [[0, 0, 0], [0.1, 0, 0], [0.1, 0, 0.1], [0, 0, 0.1], [0, 0.1, 0], [0.1, 0.1, 0], [0.1, 0.1, 0.1], [0, 0.1, 0.1]];
const faces = [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]];
const descrever = (mais) => descreverPecaReutilizavel({ peca: 'facetado', modulo: { default: { meta: { nome: 'facetado' }, PASSOS: [
  ['subdivisao', { origemId: 1, vertices, faces, niveis: 0, ...mais }], ['parte', { nome: 'corpo', sel: { tudo: true } }],
] } } });

describe('dobra do sólido de faces planas', () => {
  it('niveis 0 com liso false não avisa', async () => {
    const r = await descrever({ liso: false });
    expect(r.ok).toBe(true);
    expect(r.stdout + r.stderr).not.toMatch(/DOBRA\(S\)/);
  });
  it('plantado: sem liso false o mesmo corpo volta a avisar', async () => {
    expect((await descrever({})).stdout).toMatch(/DOBRA\(S\) E VINCO\(S\) NÃO DECLARADO\(S\)/);
  });
});
