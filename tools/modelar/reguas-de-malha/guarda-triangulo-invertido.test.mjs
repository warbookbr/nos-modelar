/* O `guarda:acervo` cobra zero face com triângulo invertido na triangulação do núcleo (fatia 4 do plano "gaiola rala na origem"); a face de volta cruzada vira aviso. */
import { describe, expect, it } from 'vitest';
import { avisoDeFaceCruzada, motivoDeTrianguloInvertido } from '../guardas/guarda-acervo.mjs';
import { medirTrianguloInvertido } from './triangulo-invertido.mjs';

const forma = (pontos) => ({ V: new Map(pontos.map((p, i) => [i + 1, p])), F: new Map([[7, { id: 7, vs: pontos.map((_, i) => i + 1), parte: 'chapa' }]]) });

describe('triângulo invertido no guarda:acervo', () => {
  it('a face côncava que o leque do canto 0 partia invertida passa, porque o núcleo a parte certo', () => {
    expect(motivoDeTrianguloInvertido(forma([[-2, -1, 0], [0, 0, 0], [2, -1, 0], [0, 3, 0]]))).toBeNull();
  });
  it('a face de volta cruzada não reprova e sai como aviso, com a face e a parte', () => {
    const gravata = forma([[0, 0, 0], [3, 2, 0], [3, 0, 0], [0, 1, 0]]);
    expect(motivoDeTrianguloInvertido(gravata)).toBeNull();
    expect(avisoDeFaceCruzada(gravata)).toMatch(/1 FACE\(S\) COM A VOLTA CRUZADA\n {2}face 7 \(chapa, 4 cantos/);
    expect(avisoDeFaceCruzada(forma([[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]]))).toBeNull();
  });

  it('plantado: com o leque do canto 0 antigo a mesma face côncava reprova, com a face, a parte e a área fora', () => {
    const seta = forma([[-2, -1, 0], [0, 0, 0], [2, -1, 0], [0, 3, 0]]);
    const leque0 = (pts) => pts.slice(2).map((_, k) => [0, k + 1, k + 2]);
    const medida = medirTrianguloInvertido(seta, { triangular: leque0 });
    expect(medida.total).toBe(1);
    expect(motivoDeTrianguloInvertido(seta, { triangular: leque0 })).toMatch(/1 FACE\(S\) COM TRIÂNGULO INVERTIDO NA TRIANGULAÇÃO\n {2}face 7 \(chapa, 4 cantos, 1 triângulo\(s\) invertido\(s\)/);
  });
});
