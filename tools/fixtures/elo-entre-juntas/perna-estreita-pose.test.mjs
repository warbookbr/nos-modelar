/* perna-estreita-pose.test.mjs — a conta de pose única (src/autoria/pose-de-montagem.js) contra a do esqueleto de bolas: a posição do eixo de cada junta da perna estreita
 * na pose zero e na pose "sentado" do esqueleto humanoide (a declarada em procedural/pecas/esqueleto-humanoide/proporcoes.json) é a que `posarEsqueleto` dá para a mesma junta.
 * O joelho da perna fica 57 mm fora do x do esqueleto (a junta desliza ao longo do eixo, que é paralelo a x, para as faces de apoio ficarem no mesmo plano),
 * então a comparação é em y e z, e em x só o quanto a junta se afasta do x que tinha na pose zero (as juntas giram em torno de eixos paralelos a x, então esse afastamento é zero nos dois), relativa ao quadril, que a perna não desloca com a raiz do esqueleto. */
import { describe, expect, it } from 'vitest';
import { resolverPortasDeMontagem } from '../../../src/autoria/interfaces-montagem.js';
import { posarEsqueleto } from '../../../src/autoria/esqueleto-de-bolas.js';
import esqueleto from '../../../procedural/pecas/esqueleto-humanoide/esqueleto.json' with { type: 'json' };
import { resolvidaNaPose } from './perna-de-prova.mjs';
import { resolverPernaEstreita } from './perna-estreita.mjs';

/** Tolerância declarada (mm) entre a posição da junta na perna e no esqueleto: a conta é a mesma rotação, e o que sobra é o arredondamento de 5 casas dos eixos gravados no esqueleto. */
const TOLERANCIA_MM = 0.01;
const JUNTAS = [['quadril', 'carcacaQuadril', 'quadril-direito'], ['joelho', 'carcacaJoelho', 'joelho-direito'], ['tornozelo', 'carcacaTornozelo', 'tornozelo-direito']];
const sentado = esqueleto.poses.find((p) => p.nome === 'sentado');

/** O centro do eixo de cada junta da perna na pose (mm, no referencial do esqueleto), relativo ao do quadril, nas três coordenadas. */
function juntasDaPerna(graus) {
  const { resolvida, portas, paraEsqueleto } = resolverPernaEstreita();
  const na = resolvidaNaPose(resolvida, portas, graus);
  const portasNaPose = resolverPortasDeMontagem(na.instancias.map((i) => ({ id: i.id, neutro: i.definicao.neutro, escala: 1, rotacao: i.poseMundo.rotacao, deslocamento: i.poseMundo.deslocamento })));
  const em = (id) => paraEsqueleto.aplicar(portasNaPose.get(`${id}.eixo`).centro.map((v) => v * 1000));
  const q = em('carcacaQuadril');
  return Object.fromEntries(JUNTAS.map(([nome, instancia]) => [nome, em(instancia).map((v, k) => v - q[k])]));
}

/** O mesmo no esqueleto de bolas, com os ângulos em graus por id de junta do esqueleto (a raiz fica onde está: só vale a posição relativa ao quadril). */
function juntasDoEsqueleto(graus) {
  const angulos = Object.fromEntries(JUNTAS.map(([nome, , id]) => [id, graus[nome] ?? 0]));
  const pos = posarEsqueleto(esqueleto, angulos);
  const q = pos.get('quadril-direito');
  return Object.fromEntries(JUNTAS.map(([nome, , id]) => [nome, pos.get(id).map((v, k) => v - q[k])]));
}

describe('a pose da perna estreita contra a do esqueleto de bolas', () => {
  const poses = {
    zero: {},
    sentado: Object.fromEntries(JUNTAS.map(([nome, , id]) => [nome, sentado.angulos[id] ?? 0])),
    'quadril, joelho e tornozelo no curso': { quadril: 125, joelho: 140, tornozelo: 25 },
    'quadril para trás': { quadril: -30, joelho: 0, tornozelo: -45 },
  };
  it('a pose sentado do esqueleto dobra o quadril e o joelho a 90°', () => {
    expect(poses.sentado).toEqual({ quadril: 90, joelho: 90, tornozelo: 0 });
  });
  for (const [nome, graus] of Object.entries(poses)) {
    it(`pose ${nome}: cada junta fica onde posarEsqueleto a põe, a menos de ${TOLERANCIA_MM} mm`, () => {
      const perna = juntasDaPerna(graus); const bolas = juntasDoEsqueleto(graus);
      const perna0 = juntasDaPerna({}); const bolas0 = juntasDoEsqueleto({});
      /* y e z absolutos; x menos o x da pose zero de cada um */
      const em = (r, r0, junta, k) => (k === 0 ? r[junta][0] - r0[junta][0] : r[junta][k]);
      for (const [junta] of JUNTAS) for (let k = 0; k < 3; k += 1) expect(Math.abs(em(perna, perna0, junta, k) - em(bolas, bolas0, junta, k)), `${junta} ${'xyz'[k]}: perna ${em(perna, perna0, junta, k)}, esqueleto ${em(bolas, bolas0, junta, k)}`).toBeLessThanOrEqual(TOLERANCIA_MM);
    });
  }
  it('a medida enxerga o defeito: um joelho a 80° em vez de 90° passa da tolerância', () => {
    const perna = juntasDaPerna({ quadril: 90, joelho: 80 }); const bolas = juntasDoEsqueleto({ quadril: 90, joelho: 90 });
    expect(Math.max(...perna.tornozelo.map((v, k) => Math.abs(v - bolas.tornozelo[k])))).toBeGreaterThan(10 * TOLERANCIA_MM);
  });
}, 120000);
