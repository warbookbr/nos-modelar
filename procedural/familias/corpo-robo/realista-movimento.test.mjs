/* O robô realista em movimento: nada atravessa em repouso, com a mão solta nem em instantes do andar, do virar e do agachar, e a mesma medida acha a peça que a virada leva contra outra.
 * ---
 * defeito: peça de um osso que entra na de outro no repouso, com a mão solta ou em instante do andar, do virar ou do agachar
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: o nível realista do plano do robô humanoide; separado de realista.test.mjs para cada arquivo ficar abaixo de 12 s
 * prova: procedural/familias/corpo-robo/realista-movimento.test.mjs, o segundo caso, com o defeito plantado
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { instantesExtremos } from './realista-contato.js';
import { mover } from './realista-solidos.js';
import { contatoDoRealista, montarRealista } from './realista.js';

const ficha = JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8'));
const robo = montarRealista(ficha, { carcaca: 'placas' });

describe('o robô realista em movimento', () => {
  it('nada atravessa em repouso, com a mão solta nem em instantes do andar, do virar e do agachar', () => {
    expect(contatoDoRealista(robo, { quadros: 2, movimentos: ['andar', 'virar', 'agachar'] })).toEqual([]);
  });

  it('a conferência passa pelo fim do giro de cada junta, que os instantes iguais pulam', () => {
    const giro = (x) => [x, 0, 0, Math.sqrt(1 - x * x)];
    const canais = [{ osso: 'coxa.E', caminho: 'rotacao', tempos: [0, 1.97, 3], valores: [giro(0), giro(0.3), giro(0)] }, { osso: 'pe.E', caminho: 'rotacao', tempos: [0, 1], valores: [giro(0), giro(0.01)] }];
    expect(instantesExtremos({ duracao: 3, canais })).toEqual([0, 1.97]);
  });

  it('o apoio do joelho 12 mm para trás só bate na canela com a virada', () => {
    const pecas = robo.blocos.filter((q) => q.nome === 'canela.E' || q.nome === 'apoio-do-joelho.E').map((q) => (q.nome === 'canela.E' ? q : { ...q, ...mover(q, [0, 0, -12]) }));
    expect(contatoDoRealista(robo, { quadros: 1, movimentos: [], pecas })).toEqual([]);
    expect(contatoDoRealista(robo, { quadros: 4, movimentos: ['virar'], pecas }).map((x) => x.a)).toContain('apoio-do-joelho.E');
  });
});
