/* O comando do robô novo: a prova acha o que não passa e diz o que mudar na ficha.
 * ---
 * defeito: ficha ruim que passa na prova, recusa sem dizer o que mudar, par de peças com o conselho errado
 * escopo: [tools/corpo-robo/, procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: o pedido da pessoa de facilitar robôs humanoides novos, 2027-01-02
 * prova: tools/corpo-robo/porte.test.mjs, caso "no braço e na perna compridos ao mesmo tempo, a prova acha os dedos na caixa e diz o que mudar"
 * --- */
import { describe, expect, it } from 'vitest';
import { fichaDoPorte } from '../../procedural/familias/corpo-robo/ficha-do-porte.js';
import { NOMES_DAS_PARTES, conselho, provar } from './porte.mjs';

describe('o robô novo', () => {
  it('cada par de peças leva ao ajuste dele, nas duas ordens', () => {
    for (const [a, b, diz] of [['coxa.E', 'medio-2.E', /--ombros/], ['antebraco.D', 'caixa', /--bracos/], ['medio-2-ponta.E', 'caixa', /--pernas/], ['motor-quadril-inclinar.E', 'quadril.E', /--quadris/], ['gola', 'peito', /--robustez/]]) {
      expect(conselho(a, b)).toMatch(diz); expect(conselho(b, a)).toBe(conselho(a, b));
    }
    expect(NOMES_DAS_PARTES).toContain('nível longe');
  });
  it('no braço e na perna compridos ao mesmo tempo, a prova acha os dedos na caixa e diz o que mudar', async () => {
    /* a perna passa da faixa das escolhas, como quem ajusta a ficha à mão */
    const torto = { ...fichaDoPorte({ nome: 'torto', altura: 1150, robustez: 1.1, bracos: 1.05 }), coxa: 283, canela: 283 };
    const ruim = await provar(torto, ['contato 1'], ['pegar']);
    expect(ruim.some((x) => /caixa/.test(x.falha) && /--bracos, --pernas/.test(x.ajuste))).toBe(true);
  });
});
