/* O apoio da peça pousada: acusa a que fica no ar ou só de um lado, e pousa o rolo no vão entre os de baixo.
 * ---
 * defeito: peça que não toca em nada embaixo, ou que toca de um lado só e tombaria, dada como apoiada
 * escopo: [procedural/familias/tecido/apoio.js]
 * camada: rapido
 * teto: 8
 * origem: a toalha azul sem apoio do lado esquerdo, vista pela pessoa em 2026-12-25
 * prova: procedural/familias/tecido/apoio.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { apoio, assentar } from './apoio.js';
import { dobrar, enrolar } from './formas.js';

const move = (m, d) => ({ ...m, vertices: m.vertices.map((v) => v.map((c, e) => c + d[e])) });
const bloco = ([x0, y0, z0], [x1, y1, z1]) => ({ vertices: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], faces: [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 4, 7, 3]].flatMap(([a, b, c, d]) => [[a, b, c], [a, c, d]]) });
const mesa = bloco([-500, -20, -500], [500, 0, 500]);
/* o rolo com o eixo em z, centrado em x */
const crua = enrolar({ comprimentoDoRolo: 318, diametroDoRolo: 118, voltas: 2, triangulos: 150 });
const rolo = { vertices: crua.vertices.map(([x, y, z]) => [z - 59, y, x]), faces: crua.faces.map(([a, b, c]) => [a, c, b]) };

describe('o apoio da peça pousada', () => {
  it('a toalha na mesa está apoiada; a 10 mm dela, não', () => {
    const toalha = dobrar({ larguraDobrada: 250, profundidadeDobrada: 305, alturaDobrada: 74, vezesAoMeio: 2, triangulos: 150 });
    expect(apoio(toalha, [mesa]).emPe).toBe(true); expect(apoio(move(toalha, [0, 10, 0]), [mesa])).toMatchObject({ emPe: false, contatos: 0, falta: null });
  });
  it('o rolo sai deitado num lado plano, em qualquer número de voltas e de lados', () => {
    for (const [voltas, triangulos] of [[1, 132], [1, 400], [2, 150], [2, 400], [3, 400]]) expect(apoio(enrolar({ comprimentoDoRolo: 318, diametroDoRolo: 118, voltas, triangulos }), [mesa], { tolerancia: 0.1 }).emPe, `${voltas} voltas, ${triangulos}`).toBe(true);
  });
  it('o bloco com o centro fora da beira tomba para fora, e com o centro dentro fica', () => {
    expect(apoio(bloco([420, 0, -50], [620, 40, 50]), [mesa]).falta[0]).toBeGreaterThan(0.9); expect(apoio(bloco([380, 0, -50], [580, 40, 50]), [mesa]).emPe).toBe(true);
  });
  it('o rolo que toca só o vizinho da direita tomba para a esquerda, e assentado toca os dois', () => {
    const [a, b] = [move(rolo, [-64, 0, 0]), move(rolo, [64, 0, 0])]; const torto = assentar(move(rolo, [15, 300, 0]), [b]);
    const solto = apoio(torto, [a, b]); expect(solto.emPe).toBe(false); expect(solto.falta[0]).toBeLessThan(-0.5);
    const posto = assentar(move(rolo, [20, 300, 0]), [a, b], { rola: 60 }); const r = apoio(posto, [a, b], { tolerancia: 0.5 }); expect(r.emPe).toBe(true); expect(apoio(posto, [a], { tolerancia: 0.5 }).contatos).toBeGreaterThan(0); expect(apoio(posto, [b], { tolerancia: 0.5 }).contatos).toBeGreaterThan(0);
  });
  it('recusa pousar onde não há nada embaixo', () => { expect(() => assentar(move(rolo, [2000, 0, 0]), [mesa])).toThrow(/nada embaixo/); });
});
