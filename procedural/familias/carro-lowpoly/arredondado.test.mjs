/* O carro com `raioDosCantos`, no sedã de brinquedo: fechado, sem face fina, no teto de triângulos, e com as faixas arredondadas inteiras depois
   da união da cabine com o corpo de baixo, que o ajudante das quinas não vê.
 * ---
 * defeito: faixa arredondada que acaba em ponta ou é cortada em lasca onde a cabine, o para-choque e o corpo de baixo se encontram
 * escopo: [procedural/familias/carro-lowpoly/arredondado.js, procedural/familias/carro-lowpoly/camadas.js, procedural/familias/carro-lowpoly/detalhes.js, procedural/nucleo/quinas-arredondadas.js, procedural/nucleo/encontro-das-faixas.js]
 * camada: rapido
 * teto: 5
 * origem: em 2026-12-26 a pessoa viu conflito entre os cantos do sedã num desenho fechado e com 0 face fina; nele a conferência acusa quatro dos seis pontos
 * prova: procedural/familias/carro-lowpoly/arredondado.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { solidoPelasVistas } from '../../nucleo/lacos-pelas-vistas.js';
import { conferirFaixas, largurasDasFaixas } from '../../nucleo/encontro-das-faixas.js';
import { planosDaQuina } from '../../nucleo/quinas-arredondadas.js';
import { camadasDaFamilia } from './camadas.js';
import { parametrosDoCarro } from './index.js';
import { facesFinas, solidoDoCarro } from './solido.js';

const RAIO = 110;
const seda = (mais = {}) => parametrosDoCarro({ perfil: 'base', estilo: 'brinquedo', raioDosCantos: RAIO, ...mais });
const partes = (s) => [s.carroceria, ...['vidros', 'paraChoques', 'farois', 'grade', 'lanternas', 'rodas'].flatMap((k) => Object.values(s[k]))];

const conferir = (s) => conferirFaixas(s.carroceria, largurasDasFaixas({ 'corpoDeBaixo:': s.camadas.corpoDeBaixo.quinas, 'estufa:': s.camadas.estufa.quinas }));

describe('o sedã de brinquedo com os cantos arredondados', () => {
  it('sai fechado, sem face fina e no teto de triângulos do estilo', () => {
    const s = solidoDoCarro(seda());
    expect(partes(s).every((c) => c.fechado)).toBe(true);
    expect(partes(s).map(facesFinas).reduce((a, b) => a + b)).toBe(0);
    expect(s.numeroDeTriangulos).toBeLessThanOrEqual(2000);
  });

  it('depois da união nenhuma faixa acaba em ponta, sai estreita, morre no meio de uma face nem deixa sobra', () => {
    expect(conferir(solidoDoCarro(seda()))).toEqual([]);
  });

  it('o defeito plantado: sem as quinas da saia, o corpo de baixo é recusado, e o corte sem conferência acaba em ponta', () => {
    const { corpoDeBaixo } = camadasDaFamilia(seda()).camadas;
    const semSaia = { ...corpoDeBaixo, quinas: corpoDeBaixo.quinas.filter((q) => !/Saia/.test(q.nome)) };
    expect(() => solidoPelasVistas(semSaia)).toThrow(/acaba em ponta/);
    const { quinas, ...vistas } = corpoDeBaixo;
    const zFrente = vistas.lado.trechos.frente[0][0];
    const x = vistas.frente.trechos.lateralEsq[0][0];
    /* os planos do mesmo raio, retos até o chão, como cortes de três pontos, que nada conferem */
    const cortes = planosDaQuina([{ normal: [0, 0, 1], d: zFrente }, { normal: [1, 0, 0], d: x }], RAIO, 2).planos.map(({ normal: [nx, , nz], d }, k) => {
      const em = (y, t) => [nx * d + nz * t, y, nz * d - nx * t];
      return { nome: `reta${k}`, pontos: [['a', em(0, 0)], ['b', em(0, 50)], ['c', em(500, 0)]] };
    });
    const reto = solidoPelasVistas({ ...vistas, cortes });
    expect(quinas.length).toBeGreaterThan(0);
    expect(conferirFaixas(reto, (n) => (n.startsWith('corte.reta') ? 2 * RAIO * Math.tan(Math.PI / 12) : null)).map((d) => d.tipo)).toContain('ponta');
  });
});
