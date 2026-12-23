/* O hatch (`perfilDaTraseira: 'hatch'`), a traseira em pé que a pessoa escolheu: a malha fechada e dentro do orçamento, a estufa que não
   passa da face de trás da lataria (a aba que ela apontou no esboço), as medidas do perfil, as luzes e o para-choque de trás no lugar, os
   extremos de faixa a partir do perfil e as duas recusas, da estufa e da porta da frente, com a conta conferida contra o esqueleto.
 * ---
 * defeito: aba da estufa além da face de trás, hatch com malha aberta ou acima de 2.000 triângulos, tampa de porta-malas no hatch,
 *   lanterna ou para-choque fora da lataria, extremo de faixa que quebra o hatch sem recusa, e conta de restrição que se afasta da
 *   geometria
 * escopo: [procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/familia.json]
 * camada: lento
 * teto: 40
 * origem: a pessoa circulou a aba no esboço do hatch, 2026-12-23
 * prova: procedural/familias/carro-lowpoly/hatch.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { ErroChamadaDeFamilia } from '../../../src/autoria/chamar-familia.js';
import { esqueletoDaFamilia } from './contornos.js';
import { CONTRATO_LIDO, carroLowpoly, parametrosDoCarro } from './index.js';
import { solidoDoCarro } from './solido.js';

const hatch = (parametros = {}) => carroLowpoly({ perfil: 'hatch', ...parametros });
const verticesDa = (s, face) => face.triangulos.flatMap((t) => s.carroceria.triangulos[t].map((k) => s.carroceria.vertices[k]));
const menorZ = (vertices) => Math.min(...vertices.map(([, , z]) => z));
/* as faces da estufa com algum ponto atrás do ponto mais de trás do corpo de baixo, medidas na malha. O corpo se mede abaixo do pé da
   estufa: no hatch, o pé do vidro é ponto dos dois, e o corpo medido até ele andava junto com a aba plantada */
function abaDaEstufa(s) {
  const faces = s.carroceria.faces;
  const fim = menorZ(faces.filter((f) => f.intersecao === 'corpoDeBaixo').flatMap((f) => verticesDa(s, f)).filter(([, y]) => y < s.esqueleto.estufa[0][1] - 1));
  return faces.filter((f) => f.intersecao === 'estufa' && menorZ(verticesDa(s, f)) < fim - 0.01);
}
const recusa = (pedido) => { try { parametrosDoCarro({ perfil: 'hatch', ...pedido }); } catch (e) { return e; } return null; };

describe('o hatch da família carro-lowpoly', () => {
  it('fecha em até 2.000 triângulos, na medida do perfil, com as luzes e os para-choques dentro da lataria', () => {
    const s = hatch();
    expect(s.carroceria.fechado).toBe(true);
    expect(s.numeroDeTriangulos).toBeLessThanOrEqual(2000);
    const pecas = [s.vidros, s.rodas, s.paraChoques, s.farois, s.grade, s.lanternas, s.calotas].flatMap((c) => Object.values(c));
    expect(pecas).toHaveLength(6 + 4 + 2 + 2 + 1 + 2 + 4);
    for (const peca of pecas) expect(peca.fechado).toBe(true);
    const todos = [s.carroceria, ...pecas].flatMap((c) => c.vertices);
    const vao = (e) => Math.max(...todos.map((v) => v[e])) - Math.min(...todos.map((v) => v[e]));
    expect([vao(0), vao(1), vao(2)].map(Math.round)).toEqual([1650, 1450, 3750]);
    /* cada lanterna com a face de fora na face de trás */
    for (const lanterna of Object.values(s.lanternas)) expect(menorZ(lanterna.vertices)).toBeCloseTo(s.esqueleto.deTras.altoDaFaceTraseira[0], 2);
    /* sem cauda: do pé do vidro, a lataria desce ao alto da face de trás */
    expect(s.esqueleto.deTras.cauda).toBeUndefined();
    expect(hatch({ portaMalas: 'com-quebra' }).impressao).toBe(s.impressao);
  });

  it('nenhuma face da estufa passa da face de trás, e a medida acusa a aba plantada', () => {
    expect(abaDaEstufa(hatch())).toEqual([]);
    /* defeito plantado: o fim da estufa do esboço 1, posto sem passar pelo contrato, no hatch e no três volumes de onde o esboço saiu */
    const p = parametrosDoCarro({ perfil: 'hatch' });
    for (const perfilDaTraseira of ['hatch', 'tres-volumes']) expect(abaDaEstufa(solidoDoCarro({ ...p, perfilDaTraseira, fimDaEstufa: -0.21 })).length, perfilDaTraseira).toBeGreaterThan(0);
  });

  it('cada extremo de faixa a partir do perfil fecha sem aba ou é recusado por restrição', () => {
    let construidos = 0;
    for (const [nome, p] of Object.entries(CONTRATO_LIDO.parametros)) for (const valor of p.tipo === 'escolha' ? p.opcoes : [p.minimo, p.maximo]) {
      const rotulo = `${nome}=${valor}`;
      const erro = recusa({ [nome]: valor });
      if (erro) { expect(erro, rotulo).toBeInstanceOf(ErroChamadaDeFamilia); expect(erro.restricao, rotulo).toBeTruthy(); continue; }
      const s = hatch({ [nome]: valor });
      construidos += 1;
      expect(s.carroceria.fechado, rotulo).toBe(true);
      expect(abaDaEstufa(s), rotulo).toEqual([]);
    }
    expect(construidos).toBeGreaterThan(60);
  });

  it('a conta de cada recusa é a distância do esqueleto, e o valor dito constrói o carro', () => {
    const folgaDaEstufa = (E) => E.baseTampa[0] - E.deTras.altoDaFaceTraseira[0];
    const folgaDaPorta = (E) => E.A.zD - E.portas.dianteira[0][0] - E.A.raioDoArco;
    for (const [id, folga, nome, pedido] of [
      ['hatch-estufa-antes-da-face-de-tras', folgaDaEstufa, 'fimDaEstufa', { fimDaEstufa: -0.21 }],
      ['hatch-estufa-antes-da-face-de-tras', folgaDaEstufa, 'fimDaEstufa', { altura: 1100 }],
      ['hatch-porta-da-frente-atras-do-arco', folgaDaPorta, 'baseDoParaBrisa', { baseDoParaBrisa: 0.08, inclinacaoDoParaBrisa: 58 }],
    ]) {
      const erro = recusa(pedido);
      expect(erro?.restricao, JSON.stringify(pedido)).toBe(id);
      const p = { ...parametrosDoCarro({ perfil: 'hatch' }), ...pedido };
      expect(folga(esqueletoDaFamilia(p))).toBeLessThan(20);
      const valor = erro.servem[nome];
      expect(valor).not.toBeNull();
      expect(erro.message).toContain(`${nome} ${valor} (veio `);
      const s = hatch({ ...pedido, [nome]: valor });
      expect(folga(s.esqueleto)).toBeGreaterThanOrEqual(20 - 1e-2);
      expect(folga(s.esqueleto)).toBeLessThan(21);
    }
  });
});
