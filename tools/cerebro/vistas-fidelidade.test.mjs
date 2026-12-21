/* A ferramenta que mostra o desvio de cada vista: na folha `intersecao-pelas-vistas` certa ela não acusa desvio, e a
 * vista errada que o `semFace` não vê aparece.
 * ---
 * defeito: vista mais alta ou mais estreita que as outras que a receita aceita e a ferramenta deixa de mostrar, ou receita sem `vistas` que passa calada
 * escopo: [tools/cerebro/vistas-fidelidade.mjs, docs/modelar/cerebro/tecnicas/intersecao-pelas-vistas.md]
 * camada: rapido
 * teto: 12
 * origem: reflexão da folha intersecao-pelas-vistas, 2026-12-21
 * prova: tools/cerebro/vistas-fidelidade.test.mjs, caso "a frente mais alta que o lado aparece, e o semFace fica igual"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { solidoPelasVistas } from '../../procedural/nucleo/lacos-pelas-vistas.js';
import { rodar } from './vistas-fidelidade.mjs';

const folha = readFileSync(new URL('../../docs/modelar/cerebro/tecnicas/intersecao-pelas-vistas.md', import.meta.url), 'utf8');
const trecho = /```js\n([\s\S]*?)```/.exec(folha)[1].replace(/^import .*$/m, '').replaceAll('export ', '');
/* o derivar da folha, com uma troca de texto plantada */
const derivarCom = (de = '', para = '') => { expect(trecho).toContain(de); return new Function('solidoPelasVistas', `${trecho.replace(de, para)}; return derivar;`)(solidoPelasVistas); };
const medir = (derivar) => rodar(['x'], { resolver: (p) => p, importar: async () => ({ default: { PARAMS: undefined, PASSOS: [] }, derivar }) });
const VIRADA = ['base: [[-z, 0], [z, 0]], frente: [[z, 0], [z, f]], tampa: [[z, f], [-z, h]], costas: [[-z, h], [-z, 0]]', 'base: [[z, 0], [-z, 0]], frente: [[-z, 0], [-z, f]], tampa: [[-z, f], [z, h]], costas: [[z, h], [z, 0]]'];

describe('vistas:fidelidade', () => {
  it('na folha como está, nenhum traço tem desvio e só o topo da frente fica sem face', async () => {
    const r = await medir(derivarCom());
    expect(r.codigo).toBe(0);
    expect(r.texto).toMatch(/^\d+ triângulos; traço sem nenhuma face: frente\.topo\n/);
    expect(r.texto).toContain('todo traço das vistas está a até 1 mm');
  });

  it('a frente mais alta que o lado aparece, e o semFace fica igual', async () => {
    const r = await medir(derivarCom());
    const errada = await medir(derivarCom('direita: [[x, 0], [x, h]], topo: [[x, h], [-x, h]], esquerda: [[-x, h], [-x, 0]]', 'direita: [[x, 0], [x, h + 60]], topo: [[x, h + 60], [-x, h + 60]], esquerda: [[-x, h + 60], [-x, 0]]'));
    expect(errada.texto.split('\n')[0]).toBe(r.texto.split('\n')[0]);
    expect(errada.texto).toContain('frente.direita: desvio de 60 mm');
  });

  it('a largura errada aparece, vários corpos saem cada um com o nome, e a receita que não devolve as vistas é recusada com o conserto', async () => {
    const certo = derivarCom()();
    const dois = await medir(() => ({ altura: 3, base: certo, tampa: derivarCom('const x = T.largura / 2', 'const x = 200')() }));
    expect(dois.texto).toMatch(/^base: \d+ triângulos[\s\S]*^tampa: \d+ triângulos/m);
    expect(await medir(() => ({ altura: 3 }))).toMatchObject({ codigo: 2, texto: expect.stringContaining('return { vistas, ...solidoPelasVistas(vistas) }') });
    /* o lado virado só se denuncia onde a planta não é simétrica: aqui os cantos cortados ficam na altura maior */
    expect((await medir(derivarCom(...VIRADA))).texto).toContain('frente.topo: desvio de 21.07 mm');
    expect((await rodar(['--ajuda'])).codigo).toBe(0);
    expect((await rodar([])).codigo).toBe(2);
  });
});
