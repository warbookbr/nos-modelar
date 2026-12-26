/* deformacao.test.mjs — o corpo medido nas poses extremas e nos 13 clipes, de perto e de longe: nenhuma junta abaixo do piso, e o que se atravessa é acusado. O estado zumbi
 * sobre outra pessoa passa pelas mesmas medidas.
 * ---
 * defeito: medida que não sai, junta abaixo do piso que passa em alguma pose ou clipe, na versão de perto ou na de longe
 * escopo: [tools/corpo/, procedural/familias/corpo/, procedural/movimentos/]
 * camada: lento
 * teto: 120
 * origem: a varredura dos clipes passou do teto da camada rápida no CI, 24,5 s contra 20 s, 2026-12-26
 * prova: tools/corpo/deformacao.test.mjs, caso "mede os clipes dos dois lados, acusa a mão que entra na coxa e escolhe os piores instantes"
 * --- */
import { describe, expect, it } from 'vitest';
import { clipesDoZumbi } from './biblioteca.mjs';
import { medirClipes, medirCorpo, pioresInstantes, tabela, tabelaDosClipes } from './corpo.mjs';
import { comEstado } from '../../procedural/familias/corpo/ficha.js';
import { lerSalva } from './fichas.mjs';

describe('a deformação do corpo', () => {
  it('mede as poses, com 2 e 4 ossos por vértice, sem nenhuma abaixo do piso', () => {
    const m = medirCorpo('zumbi'); expect(m.poses).toHaveLength(17); expect(m.poses.flatMap((p) => p.recusas)).toEqual([]); expect(tabela(m)).toMatch(/joelho-130.*canela\.E 130° 0\.\d\d\/0\.\d\d\/0\.\d\d \(0\.\d\d/);
  });
  it('a versão de longe também fica acima do piso, nas poses e nos 13 clipes dos dois corpos', () => {
    for (const qual of ['neutro', 'zumbi']) { expect(medirCorpo(qual, { detalhe: 'longe' }).poses.flatMap((p) => p.recusas), qual).toEqual([]); expect(medirClipes(qual, clipesDoZumbi(), { detalhe: 'longe', atravessa: false }).flatMap((c) => c.recusas), qual).toEqual([]); }
  });
  it('os 13 clipes ficam acima do piso nos dois corpos', () => {
    for (const qual of ['neutro', 'zumbi']) { const l = medirClipes(qual, clipesDoZumbi(), { atravessa: false }); expect(l).toHaveLength(13); expect(l.flatMap((c) => c.recusas), qual).toEqual([]); }
  });
  it('mede os clipes dos dois lados, acusa a mão que entra na coxa e escolhe os piores instantes', () => {
    const l = medirClipes('zumbi', clipesDoZumbi().filter((r) => r.clipe.id === 'trote-c')); expect(l[0].recusas).toEqual([]); expect(l[0].juntas.map((j) => j.osso)).toEqual(expect.arrayContaining(['canela.E', 'canela.D', 'braco.E', 'braco.D']));
    const a = l[0].atravessa.find((x) => x.ossos.join() === 'coxa.D,mao.D'); expect(a.profundidade).toBeGreaterThan(20); expect(a.instante).toBeGreaterThan(0.1); expect(tabelaDosClipes('zumbi', l)).toMatch(/atravessa: coxa\.D x mao\.D, \d+ mm em 0\.\d\d s/);
    const p = pioresInstantes(l); expect(p.some((x) => /ombro com \d+% do volume/.test(x.titulo))).toBe(true); expect(p.some((x) => /mão entra \d+ mm em/.test(x.titulo))).toBe(true); expect(p.every((x) => x.posicao >= 0 && x.posicao <= 1)).toBe(true);
  });
  it.each(['pessoa-1', 'pessoa-2'])('o zumbi sobre a %s fica acima do piso nas 17 poses e nos 13 clipes, de perto e de longe', (nome) => {
    const z = comEstado(lerSalva(nome), 'zumbi');
    for (const detalhe of ['perto', 'longe']) {
      const { poses } = medirCorpo(z, { detalhe }), clipes = medirClipes(z, clipesDoZumbi(), { detalhe, atravessa: false }); expect([poses.length, clipes.length]).toEqual([17, 13]);
      expect([...poses, ...clipes].flatMap((x) => x.recusas), detalhe).toEqual([]);
    }
  });
});
