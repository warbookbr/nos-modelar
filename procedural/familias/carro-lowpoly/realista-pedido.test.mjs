/* O pedido do carro realista: o que ainda não sai é recusado com o motivo e com o que serve, as escolhas dele não mudam os outros carros, e a malha
   que perde triângulos continua fechada e perto da de origem.
 * ---
 * defeito: construção ou perfil que ainda não sai aceito calado, escolha do realista aceita e ignorada no carro simples, identidade dos carros de
 *   antes trocada pelas escolhas novas, porta que abre para dentro ou além do curso, material de face sem cor, ou malha enxuta que abre, foge da de origem ou perde a quina
 * escopo: [procedural/familias/carro-lowpoly/realista-pedido.js, procedural/familias/carro-lowpoly/realista-portas.js, procedural/familias/carro-lowpoly/realista-interior.js, procedural/familias/carro-lowpoly/realista-enxugar.js, procedural/familias/carro-lowpoly/composicoes.js, procedural/pecas/carro-lowpoly-base/receita.js]
 * camada: rapido
 * teto: 20
 * origem: em 2026-12-28 o gerador passou a fazer o carro de chapa curva, só no sedã e só com as portas riscadas; no mesmo dia vieram as portas em peças
 * prova: procedural/familias/carro-lowpoly/realista-pedido.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { MATERIAIS } from '../../pecas/carro-lowpoly-base/receita.js';
import { origemDoCarro } from './composicoes.js';
import { abertas } from './conferencia-do-realista.js';
import { montagemDoCarro, parametrosDoCarro } from './index.js';
import { ateOTriangulo, enxugarMalha } from './realista-enxugar.js';
import { USO } from './conferencia-do-interior.js';
import { esqueletoDaFamilia } from './contornos.js';
import { campoDoCarro } from './realista-campo.js';
import { medidasDoInterior } from './realista-interior.js';
import { MATERIAL_DO_REALISTA, materiaisDoRealista } from './realista-pedido.js';
import { abrirPortas, eixoDaPorta, eixosDasPortas, girarCorpo } from './realista-portas.js';

const pedir = (t) => () => parametrosDoCarro({ detalhe: 'realista', ...t });

describe('o pedido do carro realista', () => {
  it('aceita os perfis de sedã, o hatch, os três SUVs e as três picapes com os três faróis', () => {
    for (const perfil of ['base', 'compacto', 'alto', 'baixo', 'grande', 'hatch', 'suv', 'suv-longo', 'suv-curto', 'picape', 'picape-estendida', 'picape-dupla']) for (const farol of ['projetores', 'regua', 'refletor']) expect(pedir({ perfil, farol })().farol).toBe(farol);
  });
  it('recusa o que ainda não sai, dizendo o que serve', () => {
    expect(pedir({ aberturaDianteiraEsq: 'aberta' })).toThrow(/peça detalhe 'realista' com construcao 'portas' ou 'interior'/);
    expect(() => parametrosDoCarro({ aberturaTraseiraDir: 'meia' })).toThrow(/pede as portas em peças/);
    for (const perfil of ['perua', 'van']) expect(pedir({ perfil }), perfil).toThrow(/só sai como sedã, hatch, SUV e picape/);
    /* a picape estendida tem a janela de trás, e porta só na frente */
    expect(pedir({ perfil: 'picape-estendida', construcao: 'portas', aberturaTraseiraEsq: 'meia' })).toThrow(/só tem as duas da frente/);
    /* o SUV curto tem duas portas */
    expect(pedir({ perfil: 'suv-curto', construcao: 'portas', aberturaTraseiraEsq: 'meia' })).toThrow(/só tem as duas da frente/);
    expect(pedir({ perfil: 'suv-curto', construcao: 'portas', aberturaDianteiraEsq: 'meia' })().aberturaDianteiraEsq).toBe('meia');
    expect(pedir({ fresta: 'nenhuma' })).toThrow(/tire o fresta do pedido/);
    expect(pedir({ estilo: 'brinquedo' })).toThrow();
    expect(() => parametrosDoCarro({ farol: 'regua' })).toThrow(/peça detalhe 'realista'/);
    expect(() => parametrosDoCarro({ detalhe: 'detalhado', construcao: 'portas' })).toThrow(/peça detalhe 'realista'/);
  });
  it('a picape em que ninguém cabe é recusada com a medida e o que mudar', () => {
    const curta = { comprimento: 4000, comprimentoDoTeto: 0.13 };
    expect(pedir({ perfil: 'picape', construcao: 'interior', ...curta })).toThrow(/encosto à parede de trás da cabine é de -?\d+ mm, e o mínimo é 8; aumente o comprimentoDoTeto/);
    expect(pedir({ perfil: 'picape', construcao: 'portas', ...curta })().comprimento).toBe(4000);
    expect(pedir({ perfil: 'picape-dupla', construcao: 'interior', comprimento: 4400, comprimentoDoTeto: 0.259, fimDaEstufa: 0.1268 })).toThrow(/quem vai atrás ao banco da frente é de \d+ mm, e o mínimo é 460/);
  });
  it('as escolhas dele não entram na identidade dos carros de antes, e entram na dele', () => {
    const { construcao, farol, ...deAntes } = parametrosDoCarro({ detalhe: 'detalhado' });
    expect([construcao, farol]).toEqual(['inteiro', 'projetores']);
    expect(origemDoCarro({ ...deAntes, construcao, farol })).toBe(origemDoCarro({ ...deAntes, construcao, farol: 'regua' }));
    expect(origemDoCarro(pedir({})())).not.toBe(origemDoCarro(pedir({ farol: 'regua' })()));
    /* a abertura só entra na identidade de quem tem porta em peça: o carro `inteiro` guarda a de antes dela */
    const inteiro = pedir({})();
    expect(origemDoCarro({ ...inteiro, aberturaDianteiraEsq: 'aberta' })).toBe(origemDoCarro(inteiro));
    expect(origemDoCarro(pedir({ construcao: 'portas', aberturaDianteiraEsq: 'aberta' })())).not.toBe(origemDoCarro(pedir({ construcao: 'portas' })()));
  });
  it('todo material de face tem cor na receita, e a montagem só cita partes que existem', () => {
    for (const farol of ['projetores', 'regua', 'refletor']) for (const construcao of ['inteiro', 'portas', 'interior']) for (const usa of materiaisDoRealista({ farol, construcao })) expect(MATERIAIS[usa]?.cor, usa).toMatch(/^#/);
    const PORTAS = ['portas', 'dobradicas', 'paraChoques'];
    const INTERIOR = ['bancos', 'painel', 'comandos', 'mostradores', 'tapetes'];
    for (const [construcao, sem] of [['inteiro', [...PORTAS, ...INTERIOR]], ['portas', INTERIOR], ['interior', []]]) {
      const m = montagemDoCarro({ detalhe: 'realista', construcao });
      expect(m.partes).toEqual(Object.keys(MATERIAL_DO_REALISTA).filter((nome) => !sem.includes(nome)));
      for (const { par } of m.contatos) for (const nome of par) expect(m.partes).toContain(nome);
    }
  });
  it('o interior tem as medidas de quem senta e dirige nos perfis que saem, e a cabine curta demais acusa', () => {
    const medir = (perfil, mudar = (E) => E) => { const E = mudar(esqueletoDaFamilia(pedir({ perfil })())); return medidasDoInterior(E, campoDoCarro(E)).uso; };
    const fora = (uso) => Object.entries(USO).filter(([nome, [de, ate]]) => !(uso[nome] >= de && uso[nome] <= ate)).map(([nome]) => nome);
    for (const perfil of ['base', 'compacto', 'alto', 'baixo', 'grande', 'hatch', 'suv', 'suv-longo', 'suv-curto']) expect(fora(medir(perfil)), perfil).toEqual([]);
    /* o teto 200 mm mais baixo sobre as mesmas janelas */
    const baixar = (E) => ({ ...E, A: { ...E.A, altura: E.A.altura - 200 }, estufa: E.estufa.map(([x, y], i) => [x, i ? y - 200 : y]), topoD: [E.topoD[0], E.topoD[1] - 200], topoT: [E.topoT[0], E.topoT[1] - 200] });
    expect(fora(medir('baixo', baixar)).length).toBeGreaterThan(0);
  });
  it('o eixo da porta fica perto da chapa e recuado da borda, e girar uma porta pelo eixo a leva para fora', () => {
    /* uma porta reta de 1 m numa chapa em pé a 800 mm do meio */
    const eixos = eixosDasPortas({ dianteira: [[0, 300], [1000, 300], [1000, 1300], [0, 1300]] }, () => [800, 0, 0], 900);
    const { centro, eixo, recuo, entra } = eixos.dianteira;
    expect(centro).toEqual([785, 450, 1000 - recuo]);
    expect(eixo).toEqual([0, 1, 0]);
    expect(entra).toBeCloseTo(15 + recuo * Math.sin((68 * Math.PI) / 180) - 15 * Math.cos((68 * Math.PI) / 180), 6);
    const [atras] = girarCorpo({ vertices: [[800, 600, 0]] }, eixoDaPorta(eixos, 'dianteiraEsq'), 40).vertices;
    const [doOutroLado] = girarCorpo({ vertices: [[-800, 600, 0]] }, eixoDaPorta(eixos, 'dianteiraDir'), 40).vertices;
    expect(atras[0]).toBeGreaterThan(1300);
    expect(doOutroLado.map((v, k) => (k ? v : -v))).toEqual(atras.map((v) => expect.closeTo(v, 9)));
    expect(() => abrirPortas([], eixos, { dianteiraEsq: 69 })).toThrow(/abre de 0 a 68 graus/);
    expect(() => abrirPortas([], eixos, { traseira: 10 })).toThrow(/não há porta 'traseira'/);
  });
});

/* um domo sobre uma caixa: a curva em cima, a quina viva em volta e as paredes retas, com muito mais pontos que a forma pede */
function domo(n = 24) {
  const vertices = []; const triangulos = []; const etiquetas = [];
  const [cima, lado] = [{ material: 'cima' }, { material: 'lado' }];
  const alto = (i, j) => 60 - ((i - n / 2) ** 2 + (j - n / 2) ** 2) * 0.05;
  const k = (i, j) => i * (n + 1) + j;
  for (let i = 0; i <= n; i += 1) for (let j = 0; j <= n; j += 1) vertices.push([i * 10, alto(i, j), j * 10]);
  const baixo = vertices.length;
  for (let i = 0; i <= n; i += 1) for (let j = 0; j <= n; j += 1) vertices.push([i * 10, 0, j * 10]);
  const quadro = (a, b, c, d, e) => { triangulos.push([a, b, c], [a, c, d]); etiquetas.push(e, e); };
  for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) { quadro(k(i, j), k(i, j + 1), k(i + 1, j + 1), k(i + 1, j), cima); quadro(baixo + k(i, j), baixo + k(i + 1, j), baixo + k(i + 1, j + 1), baixo + k(i, j + 1), lado); }
  for (let i = 0; i < n; i += 1) { quadro(k(i, 0), k(i + 1, 0), baixo + k(i + 1, 0), baixo + k(i, 0), lado); quadro(k(i, n), baixo + k(i, n), baixo + k(i + 1, n), k(i + 1, n), lado); quadro(k(0, i), baixo + k(0, i), baixo + k(0, i + 1), k(0, i + 1), lado); quadro(k(n, i), k(n, i + 1), baixo + k(n, i + 1), baixo + k(n, i), lado); }
  return { vertices, triangulos, etiquetas };
}
const longe = (de, para) => Math.max(...de.vertices.map((p) => Math.min(...para.triangulos.map((t) => ateOTriangulo(p, ...t.map((v) => para.vertices[v]))[0]))));

describe('a malha com menos triângulos', () => {
  const inteira = domo();
  const enxuta = enxugarMalha(inteira, { desvio: 0.1, reflexo: 1 });
  it('perde triângulos sem abrir, sem sair do desvio e sem mover a quina', () => {
    expect(enxuta.triangulos.length).toBeLessThan(inteira.triangulos.length * 0.6);
    expect(abertas(enxuta)).toBe(0);
    expect(Math.max(longe(inteira, enxuta), longe(enxuta, inteira))).toBeLessThan(0.12);
    expect(new Set(enxuta.etiquetas.map((e) => e.material))).toEqual(new Set(['cima', 'lado']));
    expect(enxugarMalha(inteira, { desvio: 0.1, reflexo: 1 })).toEqual(enxuta);
  });
  it('defeito plantado: a lasca solta que se reduz a duas faces de costas uma para a outra não fica na malha', () => {
    const n = inteira.vertices.length;
    const lasca = [[0, 100, 0], [0.12, 100, 0], [0, 100.2, 0], [0.03, 100.05, 0.0004]];
    const faces = [[0, 2, 1], [0, 1, 3], [1, 2, 3], [2, 0, 3]].map((t) => t.map((v) => v + n));
    const comLasca = { vertices: [...inteira.vertices, ...lasca], triangulos: [...inteira.triangulos, ...faces], etiquetas: [...inteira.etiquetas, ...faces.map(() => inteira.etiquetas[0])] };
    expect(enxugarMalha(comLasca, { desvio: 0.1, reflexo: 1 })).toEqual(enxuta);
  });
  it('defeito plantado: a folga de forma e a de reflexo soltas deixam a malha fugir, e a medida acusa', () => {
    const solta = enxugarMalha(inteira, { desvio: 3, reflexo: 30, giro: 30 });
    expect(solta.triangulos.length).toBeLessThan(enxuta.triangulos.length);
    expect(longe(inteira, solta)).toBeGreaterThan(0.3);
    expect(abertas({ triangulos: enxuta.triangulos.slice(1) })).toBe(3);
  });
});
