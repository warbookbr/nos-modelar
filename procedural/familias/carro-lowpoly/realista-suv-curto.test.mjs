/* O SUV curto realista inteiro: os três faróis passam na conferência da superfície, e a receita feita só com a tabela diz a verdade, e os defeitos que o SUV curto
   mostrou ao sair pela primeira vez reprovam. As portas em peças e o interior dele têm os arquivos deles.
 * ---
 * defeito: maçaneta em cima da linha da porta, vidro de trás dobrado no pé, linha da porta que ondula por cima da roda, chapa ondulada, peça solta ou
 *   cruzada, carro fora da medida, ou contato e forma declarados que a malha desmente
 * escopo: [procedural/familias/carro-lowpoly/realista.js, procedural/familias/carro-lowpoly/realista-contornos.js, procedural/familias/carro-lowpoly/conferencia-do-realista.js, procedural/familias/carro-lowpoly/provas-do-realista.mjs]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-29 o SUV passou a sair realista, depois do hatch
 * prova: procedural/familias/carro-lowpoly/realista-suv-curto.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { conferirRealista } from './conferencia-do-realista.js';
import { carroRealistaDe } from './index.js';
import { receitaDesmentida } from './provas-do-realista.mjs';

const TEMPO = 300_000;
const pedido = (farol) => ({ perfil: 'suv-curto', farol });

describe('o SUV curto realista', () => {
  it.each(['projetores', 'refletor', 'regua'])('o farol %s passa na conferência, e a receita diz a verdade', (farol) => {
    expect(conferirRealista(carroRealistaDe(pedido(farol))).defeitos).toEqual([]);
    if (farol === 'regua') expect(receitaDesmentida(pedido(farol))).toEqual([]);
  }, TEMPO);

  /* o vizinho 5: com a curva inteira no vidro o pé dele ia para trás, e o alto virava 16,2 graus até o teto */
  it('o vidro de trás em pé, num tamanho vizinho, não dobra no alto nem leva a tampa para trás', () => {
    const { defeitos } = conferirRealista(carroRealistaDe({ ...pedido('refletor'), comprimento: 4232.3, largura: 1789.4, altura: 1846.9, entreEixos: 0.63013, comprimentoDoTeto: 0.58266, inclinacaoDoParaBrisa: 22.771, alturaDaCintura: 0.60852, diametroPneu: 0.42574 }));
    expect(defeitos).toEqual([]);
  }, TEMPO);
});
