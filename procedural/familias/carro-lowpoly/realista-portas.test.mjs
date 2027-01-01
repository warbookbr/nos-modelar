/* As portas em peças do carro realista, no perfil de base: abrem até o fim do curso sem atravessar nada, em qualquer combinação com a vizinha, e a receita
   feita só com a tabela tem os contatos e as formas que declara. A dobradiça errada e a porta justa demais reprovam. Os outros perfis têm cada um o arquivo dele.
 * ---
 * defeito: porta que atravessa a lataria, a vizinha ou o retrovisor em algum ângulo, dobradiça em lugar errado que a conferência deixa passar, porta
 *   furada ou em pedaços, folga abaixo de 0,9 mm, fresta desigual, aresta aberta, porta aberta que a receita não põe no ângulo pedido, ou contato e forma declarados que a
 *   malha desmente
 * escopo: [procedural/familias/carro-lowpoly/realista-portas.js, procedural/familias/carro-lowpoly/conferencia-das-portas.js, procedural/familias/carro-lowpoly/realista-articulacao.js, procedural/familias/carro-lowpoly/realista-montagem.js, procedural/familias/carro-lowpoly/extensao.js, procedural/familias/carro-lowpoly/conferencia-do-vao.js]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-28 a pessoa pediu as portas em peças, com o vidro nelas, para poderem abrir
 * prova: procedural/familias/carro-lowpoly/realista-portas.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { conferirArticulacao } from '../../../src/autoria/conferir-articulacao.js';
import { conferirPortas } from './conferencia-das-portas.js';
import { carroRealistaDe } from './index.js';
import { carroDesmentido, comPecas, mexer, receitaDesmentida } from './provas-do-realista.mjs';
import { articulacoesDasPortas } from './realista-articulacao.js';

const TEMPO = 400_000;
/* o farol de menos triângulos: um carro só serve ao arquivo inteiro */
const BASE = { construcao: 'portas', farol: 'regua' };
const ESQUERDAS = ['dianteiraEsq', 'traseiraEsq'];
const mudarEixo = (carro, mudar) => ({ ...carro.eixos, dianteira: { ...carro.eixos.dianteira, ...mudar(carro.eixos.dianteira) } });

describe('as portas em peças do carro realista', () => {
  it('o perfil base abre as quatro portas livre, e a receita dele diz a verdade', () => {
    expect(receitaDesmentida(BASE)).toEqual([]);
    expect(carroDesmentido(BASE)).toEqual([]);
  }, TEMPO);

  it('defeito plantado: a dobradiça no lugar errado, a porta cortada e a furada reprovam', () => {
    const carro = carroRealistaDe(BASE);
    /* sem as dobradiças, é a própria porta que bate: o pino fora do furo não responde por ela */
    const semDobradicas = { ...carro, corpos: carro.corpos.filter((c) => c.parte !== 'dobradicas') };
    expect(conferirPortas(semDobradicas, { portas: ESQUERDAS }).defeitos).toEqual([]);
    const recuada = ({ centro: [x, y, z] }) => ({ centro: [x, y, z - 60] });
    const funda = ({ centro: [x, y, z] }) => ({ centro: [x - 40, y, z] });
    /* quatro graus de eixo torto cabem na folga da porta, e quem acusa é o pino no furo do olhal */
    const torta = ({ eixo: [a, b] }) => ({ eixo: [a, b * Math.cos(0.07), Math.sin(0.07)] });
    for (const [nome, errar] of [['recuada', recuada], ['funda', funda]]) expect(conferirPortas(semDobradicas, { portas: ESQUERDAS, eixos: mudarEixo(carro, errar) }).defeitos.join('\n'), nome).toMatch(/^curso: a porta dianteiraEsq a .* graus atravessa a carroceria/m);
    expect(conferirPortas(carro, { portas: ['dianteiraEsq'], eixos: mudarEixo(carro, torta) }).defeitos.join('\n')).toMatch(/^curso: a porta dianteiraEsq a/m);
    const { montagem, articulacoes } = articulacoesDasPortas(carro, { eixos: mudarEixo(carro, torta) });
    expect(conferirArticulacao(montagem, articulacoes[0]).recusa.join('\n')).toMatch(/^articulação 'abrir-dianteiraEsq'.*penetra/m);

    const porta = carro.corpos.find((c) => c.nome === 'portaTraseiraEsq');
    const dentro = carro.corpos.find((c) => c.nome === 'espelhoEsq');
    const comPedaco = { ...porta, vertices: [...porta.vertices, ...dentro.vertices.map(([x, y, z]) => [x + 900, y, z])], triangulos: [...porta.triangulos, ...dentro.triangulos.map((t) => t.map((v) => v + porta.vertices.length))], etiquetas: [...porta.etiquetas, ...dentro.etiquetas] };
    const alargada = carro.corpos.find((c) => c.nome === 'portaDianteiraEsq');
    const plantado = { ...carro, corpos: carro.corpos.map((c) => (c === porta ? comPedaco : c === alargada ? { ...c, vertices: c.vertices.map(([x, y, z]) => [x, y - 2, z]) } : c)) };
    const { defeitos } = conferirPortas(plantado, { portas: ESQUERDAS });
    expect(defeitos.join('\n')).toMatch(/^porta: portaTraseiraEsq tem 2 pedaço/m);
    expect(defeitos.join('\n')).toMatch(/^fresta: a da porta dianteira vai de/m);
    /* a porta da frente 1,1 mm mais para dentro não encosta em nada nem muda a fresta, e fica justa demais */
    const justa = conferirPortas(comPecas(semDobradicas, { portaDianteiraEsq: mexer(([x, y, z]) => [x - 1.1, y, z]) }), { portas: ['dianteiraEsq'] }).defeitos;
    expect(justa).toEqual([expect.stringMatching(/^folga: a porta dianteiraEsq chega a 0\.[5-8]\d mm/)]);
  }, TEMPO);

  it('o ângulo pedido gira só o que é da porta, e o `inteiro` não tem porta que abre', () => {
    const fechado = carroRealistaDe(BASE);
    const aberto = carroRealistaDe(BASE, { dianteiraEsq: 33.3 });
    const mudaram = aberto.corpos.filter((c, i) => c.vertices !== fechado.corpos[i].vertices).map((c) => c.nome).sort();
    expect(mudaram).toEqual(['colunaDianteiraEsq', 'dobradicaMovelDianteiraDeBaixoEsq', 'dobradicaMovelDianteiraDeCimaEsq', 'espelhoEsq', 'fitaDianteiraEsq', 'janelaDianteiraEsq', 'macanetaDianteiraEsq', 'peDoRetrovisorEsq', 'portaDianteiraEsq', 'retrovisorEsq', 'trianguloEsq']);
    /* a borda de trás da porta anda a corda do arco: 2 R sen(33,3/2), R do eixo a ela */
    const { centro } = fechado.eixos.dianteira;
    const [a, b] = [fechado, aberto].map((c) => c.corpos.find((q) => q.nome === 'portaDianteiraEsq').vertices);
    const longe = a.reduce((m, p, i) => (p[2] < a[m][2] ? i : m), 0);
    const R = Math.hypot(a[longe][0] - centro[0], a[longe][2] - centro[2]);
    expect(Math.hypot(...a[longe].map((v, k) => v - b[longe][k])) / (2 * R * Math.sin((33.3 * Math.PI) / 360))).toBeCloseTo(1, 2);
    expect(b[longe][0]).toBeGreaterThan(a[longe][0] + 400);
    expect(carroRealistaDe({ ...BASE, aberturaDianteiraEsq: 'aberta' }).corpos.find((c) => c.nome === 'portaDianteiraEsq').vertices).toEqual(carroRealistaDe(BASE, { dianteiraEsq: 68 }).corpos.find((c) => c.nome === 'portaDianteiraEsq').vertices);
    expect(() => carroRealistaDe({}, { dianteiraEsq: 10 })).toThrow(/só as construcoes 'portas' e 'interior'/);
  }, TEMPO);
});
