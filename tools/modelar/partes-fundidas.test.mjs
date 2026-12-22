/* As partes que são fatias de uma malha só não têm borda livre, e o `descrever` não manda fechá-las.
 * ---
 * defeito: ordem de fechar a parte que a família fundiu com a vizinha, ou parte de borda livre que deixa de ser citada
 * escopo: [tools/modelar/casca-aberta-por-parte.mjs, tools/modelar/descrever-peca.mjs]
 * camada: rapido
 * teto: 12
 * origem: plano cérebro por etapa e técnica, reflexão das folhas, 2026-12-21
 * prova: tools/modelar/partes-fundidas.test.mjs, caso "a parte de borda livre continua com a ordem de fechar, com as arestas dela só"
 * --- */
import { describe, expect, it } from 'vitest';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { partesComCascaAberta } from './casca-aberta-por-parte.mjs';
import { descreverPecaReutilizavel } from './descrever-peca.mjs';

/* um cilindro só, com a faixa de cima em outra parte; sem o polo de baixo, o corpo fica com borda livre também */
const secao = (y, raio) => ({ pos: [0, y, 0], raio });
const lata = (comFundo) => ({
  meta: { nome: 'lata' }, PARAMS: {}, contatos: [],
  PASSOS: [
    ['loft', { origemId: 1, secoes: [...(comFundo ? [secao(0, 0)] : []), secao(0.001, 0.03), secao(0.05, 0.03), secao(0.051, 0)] }],
    ['parte', { nome: 'corpo', sel: { origem: { op: 'loft', id: 1 } } }],
    ['parte', { nome: 'tampa', substituir: true, sel: { origem: { op: 'loft', id: 1, faixa: 'ultima' } } }],
  ],
});
const medir = (comFundo) => descreverPecaReutilizavel({ peca: 'lata-de-prova', modulo: lata(comFundo) });

describe('as partes fundidas numa malha só', () => {
  it('saem numa linha, sem a ordem de fechar', async () => {
    expect(partesComCascaAberta(executarReceita(lata(true)).neutro)).toEqual([{ parte: 'corpo', arestas: 8, livres: 0 }, { parte: 'tampa', arestas: 8, livres: 0 }]);
    const { stderr } = await medir(true);
    expect(stderr).toMatch(/^partes fundidas numa malha só \(corpo, tampa\): não se conserta, e o contato delas não se mede, em 1 par\(es\)$/m);
    expect(stderr).not.toMatch(/casca aberta|feche a parte|NÃO conseguiu decidir/);
  });

  it('a parte de borda livre continua com a ordem de fechar, com as arestas dela só', async () => {
    const { stderr } = await medir(false);
    expect(stderr).toMatch(/parte corpo tem casca aberta \(8 arestas soltas\)\n.*feche a parte/);
    expect(stderr).toMatch(/1 par\(es\) que a medida NÃO conseguiu decidir/);
    expect(stderr).not.toMatch(/parte tampa tem casca aberta|partes fundidas/);
  });
});
