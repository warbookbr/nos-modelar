/* As pernas da carcaça lisa: o joelho e o tornozelo dobram o que os movimentos pedem, com reserva, nada fica solto e a sola apoia no chão.
 * ---
 * defeito: coxa, canela ou pé da carcaça lisa que trava o joelho ou o tornozelo, peça da perna solta, peito do pé que passa por baixo da sola
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: a canela e o pé da carcaça lisa, em 2027-01-01; a parede da coxa que desce na frente do joelho pode prender a canela, e a conferência de 3 graus fora da pose não percorre o giro
 * prova: procedural/familias/corpo-robo/realista-lisa-pernas.test.mjs, caso "o joelho dobra até 105 graus e o tornozelo o curso inteiro, e com a canela 6 mm mais alta o joelho trava"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cursoLivre, pecasSoltas } from './realista-conferencia.js';
import { mover } from './realista-solidos.js';
import { montarRealista } from './realista.js';

const robo = montarRealista(JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8')), { carcaca: 'lisa' });
const perna = robo.blocos.filter((q) => /^(quadril-abrir|coxa|canela|tornozelo|pe)\.E$/.test(q.osso));
const com = (nome, d) => perna.map((q) => (q.nome === nome ? { ...q, ...mover(q, d) } : q));
const curso = (junta, pecas = perna) => { const { de, ate } = cursoLivre(robo, junta, { passo: 15, pecas }); return [de.graus, ate.graus]; };

describe('as pernas da carcaça lisa', () => {
  it('o joelho dobra até 105 graus e o tornozelo o curso inteiro, e com a canela 6 mm mais alta o joelho trava', () => {
    expect(curso('canela.E')[1]).toBeGreaterThanOrEqual(105);
    expect(curso('tornozelo.E')).toEqual([-45, 25]);
    expect(curso('canela.E', com('canela.E', [0, 6, 0]))[1]).toBeLessThan(105);
  });

  it('o pé tomba 10 graus para cada lado sem bater', () => {
    const { de, ate } = cursoLivre(robo, 'pe.E', { passo: 5, pecas: perna });
    expect(de.graus).toBeLessThanOrEqual(-10);
    expect(ate.graus).toBeGreaterThanOrEqual(10);
  });

  it('nada fica solto, e a tampa de fora do joelho 6 mm para fora é achada', () => {
    expect(pecasSoltas(perna)).toEqual([]);
    expect(pecasSoltas(com('tampa-de-fora-do-joelho.E', [6, 0, 0])).map((x) => x.peca)).toContain('tampa-de-fora-do-joelho.E');
  });

  it('só a sola toca o chão', () => {
    const baixo = (nome) => Math.min(...robo.blocos.find((q) => q.nome === nome).vertices.map((v) => v[1]));
    expect(Math.abs(baixo('sola.E'))).toBeLessThan(0.1);
    expect(baixo('peito-do-pe.E')).toBeGreaterThan(3);
  });
});
