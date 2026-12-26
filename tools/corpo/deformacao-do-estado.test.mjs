/* deformacao-do-estado.test.mjs — o estado zumbi sobre cada pessoa salva, medido nas poses extremas e nos 13 clipes, de perto e de longe: nenhuma junta abaixo do piso e
 * nenhuma pele do pescoço acima do teto. Os corpos da família são de `deformacao.test.mjs`.
 * ---
 * defeito: estado que serve ao zumbi salvo e deforma outra pessoa, com junta abaixo do piso ou pescoço esticado em alguma pose ou clipe
 * escopo: [tools/corpo/, procedural/familias/corpo/, procedural/movimentos/]
 * camada: lento
 * teto: 60
 * origem: junto dos corpos da família, os dois passavam de 75 s, perto do teto de 120 s no CI, 2026-12-26
 * prova: tools/corpo/deformacao-do-estado.test.mjs, caso "o cotovelo grosso demais para o antebraço é recusado"
 * --- */
import { describe, expect, it } from 'vitest';
import { clipesDoZumbi } from './biblioteca.mjs';
import { medirClipes, medirCorpo } from './corpo.mjs';
import { comEstado } from '../../procedural/familias/corpo/ficha.js';
import { lerSalva } from './fichas.mjs';

describe('a deformação do estado zumbi', () => {
  it.each(['pessoa-1', 'pessoa-2'])('o zumbi sobre a %s fica acima do piso nas 17 poses e nos 13 clipes, de perto e de longe', (nome) => {
    const z = comEstado(lerSalva(nome), 'zumbi');
    for (const detalhe of ['perto', 'longe']) {
      const { poses } = medirCorpo(z, { detalhe }), clipes = medirClipes(z, clipesDoZumbi(), { detalhe, atravessa: false }); expect([poses.length, clipes.length]).toEqual([17, 13]);
      expect([...poses, ...clipes].flatMap((x) => x.recusas), detalhe).toEqual([]);
    }
  });
  it('o cotovelo grosso demais para o antebraço é recusado', () => {
    const z = comEstado(lerSalva('pessoa-1'), 'zumbi'); Object.assign(z.camadas.compleicao.regioes, { cotovelo: 1.25, antebraco: 0.9 });
    expect(medirCorpo(z).poses.flatMap((x) => x.recusas).join('\n')).toMatch(/cotovelo-130, antebraco\.E: volume 0\.\d\d, abaixo de 0\.70/);
  });
});
