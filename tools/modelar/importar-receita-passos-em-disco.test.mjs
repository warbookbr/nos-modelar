/* importar-receita-passos-em-disco.test.mjs — os passos gerados guardados em disco entre processos (plano do laço mais rápido, fatia 5):
 * a receita lida com a assinatura das fontes gera os passos uma vez por estado da tabela e das fontes, e o processo seguinte os lê do
 * disco com a mesma serialização exata. O processo novo é simulado por um objeto de receita novo, com o mesmo getter. */
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { chaveExata } from '../../procedural/nucleo/memoria-de-pura.js';
import { receitaLida } from './importar-receita.mjs';

const area = mkdtempSync(join(tmpdir(), 'passos-em-disco-'));
afterAll(() => rmSync(area, { recursive: true, force: true }));

/* uma receita nova a cada chamada, como a de um processo novo; `gerados` conta as gerações */
function fabrica(gerar) {
  const contagem = { gerados: 0 };
  const nova = (PARAMS) => ({ PARAMS, get PASSOS() { contagem.gerados += 1; return gerar(this.PARAMS); } });
  return { contagem, nova };
}
// eslint-disable-next-line no-sparse-arrays
const comBuraco = (T) => [['cubo', { origemId: 1, lado: T.lado, em: [0, -0, 0], extra: undefined, lista: [1, , 3] }], ['cubo', { origemId: 2, lado: NaN }]];

describe('os passos gerados em disco', () => {
  it('o segundo processo lê os passos do disco, iguais pela serialização exata, com o buraco, o zero negativo, o NaN e o indefinido', () => {
    const pasta = mkdtempSync(join(area, 'a-'));
    const { contagem, nova } = fabrica(comBuraco);
    const opcoes = { chaveDasFontes: 'fontes-1', arquivo: '/receita/a.js', pasta };
    const primeira = receitaLida(nova({ lado: 1 }), opcoes).PASSOS;
    expect(contagem.gerados).toBe(1);
    const segunda = receitaLida(nova({ lado: 1 }), opcoes).PASSOS;
    expect(contagem.gerados).toBe(1);
    expect(chaveExata(segunda)).toBe(chaveExata(primeira));
    expect(chaveExata(segunda)).toBe(chaveExata(comBuraco({ lado: 1 })));
    expect(1 in segunda[0][1].lista).toBe(false);
  });

  it('a tabela mudada ou as fontes mudadas geram de novo, e só o último estado de cada receita fica na pasta', () => {
    const pasta = mkdtempSync(join(area, 'b-'));
    const { contagem, nova } = fabrica(comBuraco);
    receitaLida(nova({ lado: 1 }), { chaveDasFontes: 'fontes-1', arquivo: '/receita/b.js', pasta }).PASSOS;
    const outraTabela = receitaLida(nova({ lado: 2 }), { chaveDasFontes: 'fontes-1', arquivo: '/receita/b.js', pasta }).PASSOS;
    expect(contagem.gerados).toBe(2);
    expect(outraTabela[0][1].lado).toBe(2);
    receitaLida(nova({ lado: 2 }), { chaveDasFontes: 'fontes-2', arquivo: '/receita/b.js', pasta }).PASSOS;
    expect(contagem.gerados).toBe(3);
    expect(readdirSync(pasta).filter((n) => n.endsWith('.v8'))).toHaveLength(1);
  });

  it('sem a assinatura das fontes, nada vai ao disco', () => {
    const pasta = mkdtempSync(join(area, 'c-'));
    const { contagem, nova } = fabrica(comBuraco);
    receitaLida(nova({ lado: 1 }), { arquivo: '/receita/c.js', pasta }).PASSOS;
    receitaLida(nova({ lado: 1 }), { arquivo: '/receita/c.js', pasta }).PASSOS;
    expect(contagem.gerados).toBe(2);
    expect(readdirSync(pasta)).toHaveLength(0);
  });

  it('o passo com função num argumento não vai ao disco, e o processo seguinte gera de novo', () => {
    const pasta = mkdtempSync(join(area, 'd-'));
    const { contagem, nova } = fabrica(() => [['cubo', { origemId: 1, lado: 1, aoGerar: () => 1 }]]);
    const opcoes = { chaveDasFontes: 'fontes-1', arquivo: '/receita/d.js', pasta };
    receitaLida(nova({ lado: 1 }), opcoes).PASSOS;
    const segunda = receitaLida(nova({ lado: 1 }), opcoes).PASSOS;
    expect(contagem.gerados).toBe(2);
    expect(typeof segunda[0][1].aoGerar).toBe('function');
    expect(readdirSync(pasta).filter((n) => n.endsWith('.v8'))).toHaveLength(0);
  });

  it('defeito plantado: o passo que se grava e não se confere pela serialização exata (um Map num argumento) não é gravado', () => {
    const pasta = mkdtempSync(join(area, 'e-'));
    const { contagem, nova } = fabrica(() => [['cubo', { origemId: 1, lado: 1, tabela: new Map([[1, 2]]) }]]);
    const opcoes = { chaveDasFontes: 'fontes-1', arquivo: '/receita/e.js', pasta };
    receitaLida(nova({ lado: 1 }), opcoes).PASSOS;
    const segunda = receitaLida(nova({ lado: 1 }), opcoes).PASSOS;
    expect(contagem.gerados).toBe(2);
    expect(segunda[0][1].tabela).toBeInstanceOf(Map);
    expect(readdirSync(pasta).filter((n) => n.endsWith('.v8'))).toHaveLength(0);
  });
});
