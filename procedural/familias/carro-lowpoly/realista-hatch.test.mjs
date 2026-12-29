/* O hatch realista inteiro: os três faróis passam na conferência da superfície, a receita feita só com a tabela diz a verdade, e os defeitos que o hatch
   mostrou ao sair pela primeira vez reprovam. As portas em peças e o interior dele têm os arquivos deles.
 * ---
 * defeito: maçaneta em cima da linha da porta, vidro de trás dobrado no pé, linha da porta que ondula por cima da roda, chapa ondulada, peça solta ou
 *   cruzada, carro fora da medida, ou contato e forma declarados que a malha desmente
 * escopo: [procedural/familias/carro-lowpoly/realista.js, procedural/familias/carro-lowpoly/realista-contornos.js, procedural/familias/carro-lowpoly/conferencia-do-realista.js, procedural/familias/carro-lowpoly/provas-do-realista.mjs]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-29 o hatch saiu com a maçaneta de trás a 1,3 mm da linha da porta e o vidro dobrado 30 graus no pé, e só a imagem os mostrou
 * prova: procedural/familias/carro-lowpoly/realista-hatch.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { conferirRealista } from './conferencia-do-realista.js';
import { carroRealistaDe } from './index.js';
import { comPecas, mexer, receitaDesmentida } from './provas-do-realista.mjs';

const TEMPO = 300_000;
const pedido = (farol) => ({ perfil: 'hatch', farol });

describe('o hatch realista', () => {
  it.each(['projetores', 'refletor', 'regua'])('o farol %s passa na conferência, e a receita diz a verdade', (farol) => {
    expect(conferirRealista(carroRealistaDe(pedido(farol))).defeitos).toEqual([]);
    if (farol === 'regua') expect(receitaDesmentida(pedido(farol))).toEqual([]);
  }, TEMPO);

  it('defeito plantado: a maçaneta na linha da porta, o vidro dobrado no pé e a linha que ondula por cima da roda', () => {
    const carro = carroRealistaDe(pedido('regua'));
    const pe = Math.min(...carro.corpos.find((c) => c.nome === 'vidroTraseiro').vertices.map((p) => p[1]));
    const plantado = comPecas(carro, {
      /* a borda da porta passa em diagonal: 60 mm para trás deixam a maçaneta a 6 da linha */
      macanetaTraseiraEsq: mexer(([x, y, z]) => [x, y, z - 60]),
      vidroTraseiro: mexer(([x, y, z]) => [x, y, y < pe + 60 ? z + (pe + 60 - y) : z]),
    });
    const texto = conferirRealista(plantado).defeitos.join('\n');
    const ondulado = { ...carro, linhasDasPortas: { ...carro.linhasDasPortas, traseira: carro.linhasDasPortas.traseira.map(([x, y, z]) => [x + 8 * Math.sin(y / 30 + z / 60), y, z]) } };
    for (const acusa of [/^maçaneta: macanetaTraseiraEsq fica a/m, /^vidro: vidroTraseiro vira/m]) expect(texto).toMatch(acusa);
    expect(conferirRealista(ondulado).defeitos.join('\n')).toMatch(/^dobrada: porta traseira, borda de fora, na seção/m);
  }, TEMPO);
});
