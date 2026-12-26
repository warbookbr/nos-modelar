/* O hatch (`perfilDaTraseira: 'hatch'`), a traseira em pé que a pessoa escolheu: a malha fechada e dentro do orçamento, a estufa que não
   passa da face de trás da lataria (a aba que ela apontou no esboço), as medidas do perfil, as luzes e o para-choque de trás no lugar, os
   extremos de faixa a partir do perfil e as recusas da estufa além da traseira, do vidro longe da face de trás e da porta da frente sobre o
   arco, no hatch e no três volumes, com a conta conferida contra o esqueleto.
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
import { LIMITE_DE_FACE_FINA } from '../../nucleo/topologia.js';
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
    const pecas = [s.vidros, s.rodas, s.paraChoques, s.farois, s.grade, s.lanternas].flatMap((c) => Object.values(c));
    expect(pecas).toHaveLength(6 + 4 + 2 + 2 + 1 + 2);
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
    expect(construidos).toBeGreaterThan(55);
  });

  it('a conta de cada recusa é a distância do esqueleto, no hatch e no três volumes, e o valor dito constrói o carro', () => {
    const daFace = (E) => E.baseTampa[0] - E.deTras.altoDaFaceTraseira[0];
    const daCauda = (E) => E.baseTampa[0] - E.deTras.cauda[0];
    const daPorta = (E) => E.A.zD - E.portas.dianteira[0][0] - E.A.raioDoArco;
    const seda = { perfilDaTraseira: 'tres-volumes' };
    for (const [id, folga, limite, nome, pedido] of [
      ['estufa-antes-da-face-de-tras', daFace, 20, 'fimDaEstufa', { fimDaEstufa: -0.21 }],
      ['estufa-antes-da-face-de-tras', daFace, 20, 'fimDaEstufa', { altura: 1350 }],
      ['vidro-perto-da-face-de-tras', daFace, 150, 'fimDaEstufa', { fimDaEstufa: -0.13 }],
      ['porta-da-frente-atras-do-arco', daPorta, 20, 'baseDoParaBrisa', { baseDoParaBrisa: 0.09, inclinacaoDoParaBrisa: 58 }],
      ['porta-da-frente-atras-do-arco', daPorta, 20, 'baseDoParaBrisa', { perfil: 'base', baseDoParaBrisa: 0.09 }],
      ['estufa-antes-da-cauda', daCauda, 20, 'fimDaEstufa', { ...seda, fimDaEstufa: -0.21 }],
      ['estufa-antes-da-cauda', daCauda, 20, 'fimDaEstufa', { perfil: 'base', fimDaEstufa: -0.225 }],
    ]) {
      const rotulo = `${id} ${JSON.stringify(pedido)}`;
      const erro = recusa(pedido);
      expect(erro?.restricao, rotulo).toBe(id);
      expect(erro.message, rotulo).toContain(`${nome} ${erro.servem[nome]} (veio `);
      const { perfil = 'hatch', ...trocas } = pedido;
      const violada = folga(esqueletoDaFamilia({ ...parametrosDoCarro({ perfil }), ...trocas }));
      const s = hatch({ ...pedido, [nome]: erro.servem[nome] });
      const servida = folga(s.esqueleto);
      const sentido = id === 'vidro-perto-da-face-de-tras' ? -1 : 1;
      expect(sentido * (violada - limite), rotulo).toBeLessThan(0);
      expect(sentido * (servida - limite), rotulo).toBeGreaterThan(-0.05);
      expect(Math.abs(servida - limite), rotulo).toBeLessThan(1);
      expect(s.carroceria.fechado, rotulo).toBe(true);
      expect(abaDaEstufa(s), rotulo).toEqual([]);
    }
    /* sobre o carro de base, nenhum fim da estufa sozinho dá o hatch: o que chega à face de trás deita o vidro, e a mensagem o diz e aponta o perfil */
    const sobreOBase = recusa({ perfil: 'base', perfilDaTraseira: 'hatch' });
    expect(sobreOBase?.restricao).toBe('vidro-perto-da-face-de-tras');
    expect(sobreOBase.message).toMatch(/-0\.1798\d*, cai em 'vidro-traseiro-ate-42-graus'.*use o perfil 'hatch'/s);
  });

  it('no três volumes, a tampa acima do pé da estufa não faz aba até o menor fim da estufa que o contrato aceita', () => {
    /* o balanço dianteiro longo encurta o de trás e põe o limite dentro da faixa */
    const base = { perfil: 'grande', entreEixos: 0.6, balancoDianteiro: 0.25 };
    for (const portaMalas of ['com-quebra', 'sem-quebra', 'tampa-no-pe']) {
      const erro = recusa({ ...base, portaMalas, fimDaEstufa: -0.225 });
      expect(erro?.restricao, portaMalas).toBe(portaMalas === 'tampa-no-pe' ? 'estufa-antes-da-cauda' : 'vidro-traseiro-antes-da-cauda');
      expect(abaDaEstufa(hatch({ ...base, portaMalas, fimDaEstufa: erro.servem.fimDaEstufa })), portaMalas).toEqual([]);
    }
    /* no mínimo da faixa, o grande de comprimento e entre-eixos do perfil não deixa lasca de tampa: a face mais fina e
       a contagem das finas são as do perfil assinado (a soleira e o pé do vidro). O mínimo de -0,23 deixava 1,2 mm de tampa. Medido no
       desenho, sem o acerto que tira as faces finas dele; com ele, no mínimo não sobra nenhuma */
    const semAcerto = (parametros) => solidoDoCarro(parametrosDoCarro({ perfil: 'grande', ...parametros }), { acertar: false });
    const razoes = ({ vertices, triangulos }) => triangulos.map((t) => {
      const [a, b, c] = t.map((k) => vertices[k]);
      const [ab, ac, bc] = [[a, b], [a, c], [b, c]].map(([p, q]) => p.map((v, i) => q[i] - v));
      const area = Math.hypot(ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]) / 2;
      return area / Math.max(...[ab, ac, bc].map((l) => Math.hypot(...l))) ** 2;
    });
    const finas = (s) => { const r = razoes(s.carroceria); return { menor: Math.min(...r), quantas: r.filter((x) => x < LIMITE_DE_FACE_FINA).length }; };
    const doPerfil = finas(semAcerto());
    const minimo = -0.225; /* o menor fim da estufa do três volumes no perfil; a faixa vai além pela perua */
    const noMinimo = finas(semAcerto({ fimDaEstufa: minimo }));
    expect(finas(hatch({ perfil: 'grande', fimDaEstufa: minimo })).quantas).toBe(0);
    expect(noMinimo.quantas).toBe(doPerfil.quantas);
    expect(noMinimo.menor).toBeCloseTo(doPerfil.menor, 6);
    const comLasca = finas(solidoDoCarro({ ...parametrosDoCarro({ perfil: 'grande' }), fimDaEstufa: -0.23 }, { acertar: false }));
    expect(comLasca.quantas).toBeGreaterThan(doPerfil.quantas);
    expect(comLasca.menor).toBeLessThan(doPerfil.menor / 5);
    /* defeito plantado: o fim da estufa que serve à tampa com a quebra, posto na tampa no pé sem passar pelo contrato */
    const { fimDaEstufa } = recusa({ ...base, portaMalas: 'com-quebra', fimDaEstufa: -0.225 }).servem;
    expect(abaDaEstufa(solidoDoCarro({ ...parametrosDoCarro(base), portaMalas: 'tampa-no-pe', fimDaEstufa })).length).toBeGreaterThan(0);
  });
});
