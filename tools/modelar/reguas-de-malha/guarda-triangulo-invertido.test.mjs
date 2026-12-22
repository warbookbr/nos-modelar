/* O `guarda:acervo` cobra zero face com triângulo invertido na triangulação do núcleo (fatia 4 do plano "gaiola rala na origem"); a face de volta cruzada vira aviso. */
import { describe, expect, it } from 'vitest';
import { avisoDeFaceCruzada, motivoDeFaceDegenerada, motivoDeTrianguloInvertido } from '../guardas/guarda-acervo.mjs';
import { medirTrianguloInvertido } from './triangulo-invertido.mjs';

const forma = (pontos) => ({ V: new Map(pontos.map((p, i) => [i + 1, p])), F: new Map([[7, { id: 7, vs: pontos.map((_, i) => i + 1), parte: 'chapa' }]]) });

describe('triângulo invertido no guarda:acervo', () => {
  it('a face de área zero diz a parte, a posição e o conserto na receita', () => {
    expect(motivoDeFaceDegenerada(forma([[0, 0, 0], [0.01, 0, 0], [0.02, 0, 0], [0.03, 0, 0]]))).toMatch(/face 7 \(chapa, 4 cantos, dobro da área 0\.00e\+0 m², em \[15; 0; 0\] mm\)\n.*espace por igual/);
  });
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
    expect(motivoDeTrianguloInvertido(seta, { triangular: leque0 })).toMatch(/1 FACE\(S\) COM TRIÂNGULO INVERTIDO NA TRIANGULAÇÃO\n {2}face 7 \(chapa, 4 cantos, 1 triângulo\(s\) invertido\(s\), 2000000,0 mm² fora da face, em \[0; 250; 0\] mm\)/);
    /* o conserto que cabe na receita vem antes da operação, e a área mínima não se lê como nada */
    const pequena = { ...seta, V: new Map([...seta.V].map(([id, p]) => [id, p.map((x) => x / 1e5)])) };
    expect(motivoDeTrianguloInvertido(pequena, { triangular: leque0 })).toMatch(/2,0e-4 mm² fora da face.*\n.*espace por igual os pontos.*`limparLascas`.*Se a face ali é larga/);
  });
});
