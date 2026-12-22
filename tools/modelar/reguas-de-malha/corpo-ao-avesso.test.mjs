/* O `guarda:acervo` reprova o corpo fechado de volume negativo, e deixa passar o oco fechado, que também tem volume negativo e está certo.
 * ---
 * defeito: sólido ao avesso que passa em toda a medição, ou oco fechado e casca aberta reprovados como avesso
 * escopo: [tools/modelar/reguas-de-malha/corpo-ao-avesso.mjs, tools/modelar/guardas/guarda-acervo.mjs]
 * camada: rapido
 * teto: 12
 * origem: reflexão da ficha de modelar uma parte, 2026-12-21
 * prova: tools/modelar/reguas-de-malha/corpo-ao-avesso.test.mjs, caso "plantado: o perfil escrito descendo reprova, dizendo a parte"
 * --- */
import { describe, expect, it } from 'vitest';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { vereditoDoAvesso } from '../guardas/guarda-acervo.mjs';
import { medirCorpoAoAvesso } from './corpo-ao-avesso.mjs';

const SOBE = [[0, 0], [0.01, 0], [0.01, 0.02], [0, 0.02]];
const torneado = (perfil, mais = {}, id = 1, nome = 'punho') => [['lathe', { origemId: id, perfil, lados: 24, ...mais }], ['parte', { nome, sel: { origem: { op: 'lathe', id } } }]];
const forma = (...PASSOS) => { const { neutro } = executarReceita({ meta: { nome: 'prova' }, PASSOS }); expect(neutro.orfaos).toEqual([]); return neutro; };

describe('corpo ao avesso', () => {
  it('o perfil que sobe por fora, a casca por `espessura` nos dois sentidos e a casca aberta passam', () => {
    const fora = [[0, 0], [0.03, 0], [0.03, 0.06]];
    for (const passos of [torneado(SOBE), torneado(fora, { espessura: 0.003 }), torneado([...fora].reverse(), { espessura: 0.003 }), torneado([...fora].reverse(), { superficie: true })]) {
      expect(vereditoDoAvesso('nova', forma(...passos))).toEqual({ reprova: null, aviso: null });
    }
  });

  it('plantado: o perfil escrito descendo reprova, dizendo a parte', () => {
    const { reprova } = vereditoDoAvesso('nova', forma(...torneado(SOBE, {}, 1, 'base'), ...torneado([...SOBE].reverse(), { em: [0.1, 0, 0] }, 2)));
    expect(reprova).toMatch(/^1 CORPO\(S\) AO AVESSO\n {2}parte punho: volume de -6212 mm³ em 72 faces, com o centro em \[100; 10; 0\] mm\n/);
  });

  it('o oco fechado de uma parte não é avesso; o mesmo corpo com o nome de outra parte é', () => {
    const cubo = ['cubo', { origemId: 1, lado: 0.1 }];
    const dentro = ['cubo', { origemId: 2, larg: 0.02, alt: 0.02, prof: 0.02, em: [0, 0.04, 0] }];
    const oco = forma(cubo, dentro, ['subtrair', { origemId: 3, solidos: [{ origem: { op: 'cubo', id: 1 } }, { origem: { op: 'cubo', id: 2 } }] }], ['parte', { nome: 'caixa', sel: { tudo: true } }]);
    expect(medirCorpoAoAvesso(oco)).toMatchObject({ corpos: 2, avesso: [], ocos: [{ partes: ['caixa'], faces: 6 }] });
    const outra = forma(cubo, ['parte', { nome: 'caixa', sel: { origem: { op: 'cubo', id: 1 } } }], ...torneado([...SOBE].reverse(), { em: [0, 0.04, 0] }, 2));
    expect(medirCorpoAoAvesso(outra).avesso.map((c) => c.partes)).toEqual([['punho']]);
  });

  it('a parte já entregue ao avesso fica no aviso, a nova da mesma peça reprova, e a consertada tem de sair da lista', () => {
    const lista = { antiga: ['punho'] };
    const virado = [...SOBE].reverse();
    const so = vereditoDoAvesso('antiga', forma(...torneado(virado)), lista);
    expect(so).toEqual({ reprova: null, aviso: expect.stringContaining('Não reprova') });
    expect(vereditoDoAvesso('antiga', forma(...torneado(virado), ...torneado(virado, { em: [0.1, 0, 0] }, 2, 'tampa')), lista).reprova).toMatch(/^1 CORPO\(S\) AO AVESSO\n {2}parte tampa/);
    expect(vereditoDoAvesso('antiga', forma(...torneado(SOBE)), lista).reprova).toContain('tire-a de');
  });
});
