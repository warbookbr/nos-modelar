/* As portas em peças do carro realista: nos cinco perfis de sedã a porta fechada deixa o carro igual por fora, abre até o fim do curso sem atravessar
   nada, em qualquer combinação com a vizinha, e a receita feita só com a tabela tem os contatos e as formas que declara. A dobradiça errada reprova.
 * ---
 * defeito: porta que atravessa a lataria, a vizinha ou o retrovisor em algum ângulo, dobradiça em lugar errado que a conferência deixa passar, porta
 *   furada ou em pedaços, fresta desigual, aresta aberta, porta aberta que a receita não põe no ângulo pedido, ou contato e forma declarados que a
 *   malha desmente
 * escopo: [procedural/familias/carro-lowpoly/realista-portas.js, procedural/familias/carro-lowpoly/conferencia-das-portas.js, procedural/familias/carro-lowpoly/realista-articulacao.js, procedural/familias/carro-lowpoly/realista-montagem.js, procedural/familias/carro-lowpoly/extensao.js]
 * camada: lento
 * teto: 1200
 * origem: em 2026-12-28 a pessoa pediu as portas em peças, com o vidro nelas, para poderem abrir
 * prova: procedural/familias/carro-lowpoly/realista-portas.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { receitaComTabela } from '../../../modulos/esboco-nucleo/src/variantes.js';
import { conferirAberturasSimultaneas, conferirArticulacao } from '../../../src/autoria/conferir-articulacao.js';
import { contatosDaPeca } from '../../../src/autoria/contatos-da-peca.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { formasDaPeca } from '../../../src/autoria/forma-da-parte.js';
import receita, { MATERIAIS } from '../../pecas/carro-lowpoly-base/receita.js';
import { conferirPortas } from './conferencia-das-portas.js';
import { conferirRealista } from './conferencia-do-realista.js';
import { carroRealistaDe } from './index.js';
import { articulacoesDasPortas } from './realista-articulacao.js';

const TEMPO = 400_000;
const ESQUERDAS = ['dianteiraEsq', 'traseiraEsq'];
const mudarEixo = (carro, mudar) => ({ ...carro.eixos, dianteira: { ...carro.eixos.dianteira, ...mudar(carro.eixos.dianteira) } });

describe('as portas em peças do carro realista', () => {
  /* a abertura de cada pedido é a da receita, e a conferência mede sempre o carro fechado e o curso inteiro */
  it.each([['compacto', {}], ['alto', {}], ['baixo', { aberturaDianteiraEsq: 'aberta', aberturaTraseiraDir: 'meia' }], ['grande', { farol: 'refletor' }], ['base', { farol: 'regua' }]])('o perfil %s abre as quatro portas livre, e a receita dele diz a verdade', (perfil, abertura) => {
    const pedido = { perfil, construcao: 'portas', ...abertura };
    const { neutro } = executarReceita(receitaComTabela(receita, { detalhe: 'realista', ...pedido }));
    const daVez = receitaComTabela(receita, { detalhe: 'realista', ...pedido });
    expect(neutro.orfaos).toEqual([]);
    const faces = [...neutro.F.values()];
    expect(faces.filter((f) => !f.parte || !MATERIAIS[f.material]?.cor)).toHaveLength(0);
    expect(new Set(faces.map((f) => f.parte))).toEqual(new Set(daVez.PLANO.partes.map(({ nome }) => nome)));
    const c = contatosDaPeca(neutro, daVez);
    expect([c.naoDeclarados, c.declaradosSemContato, c.atravessados].map((l) => l.map(({ par }) => par.join(' e ')))).toEqual([[], [], []]);
    expect(formasDaPeca(neutro, daVez).divergentes).toEqual([]);

    const carro = carroRealistaDe(pedido);
    expect(conferirRealista(carro).defeitos).toEqual([]);
    const { medidas, defeitos } = conferirPortas(carro);
    expect(defeitos).toEqual([]);
    for (const { folga } of Object.values(medidas.livre)) expect(folga).toBeGreaterThan(0.9);
    expect(faces.length).toBeLessThanOrEqual(200_000);
  }, TEMPO);

  it('as quatro articulações correm livres na régua de contato da montagem, com passo fino perto do fechado, e abertas juntas', () => {
    const carro = carroRealistaDe({ construcao: 'portas' });
    for (const opcoes of [{ passos: 17 }, { passos: 12, ate: 3 }]) {
      const { montagem, articulacoes } = articulacoesDasPortas(carro, opcoes);
      expect(articulacoes).toHaveLength(4);
      for (const a of articulacoes) expect(conferirArticulacao(montagem, a).recusa, a.id).toEqual([]);
      if (!opcoes.ate) expect(conferirAberturasSimultaneas(montagem, articulacoes).recusa).toEqual([]);
    }
  }, TEMPO);

  it('defeito plantado: a dobradiça no lugar errado, a porta cortada e a furada reprovam', () => {
    const carro = carroRealistaDe({ construcao: 'portas' });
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
  }, TEMPO);

  it('o ângulo pedido gira só o que é da porta, e o `inteiro` não tem porta que abre', () => {
    const fechado = carroRealistaDe({ construcao: 'portas' });
    const aberto = carroRealistaDe({ construcao: 'portas' }, { dianteiraEsq: 33.3 });
    const mudaram = aberto.corpos.filter((c, i) => c.vertices !== fechado.corpos[i].vertices).map((c) => c.nome).sort();
    expect(mudaram).toEqual(['colunaDianteiraEsq', 'dobradicaMovelDianteiraDeBaixoEsq', 'dobradicaMovelDianteiraDeCimaEsq', 'espelhoEsq', 'janelaDianteiraEsq', 'macanetaDianteiraEsq', 'peDoRetrovisorEsq', 'portaDianteiraEsq', 'retrovisorEsq', 'trianguloEsq']);
    /* a borda de trás da porta anda a corda do arco: 2 R sen(33,3/2), R do eixo a ela */
    const { centro } = fechado.eixos.dianteira;
    const [a, b] = [fechado, aberto].map((c) => c.corpos.find((q) => q.nome === 'portaDianteiraEsq').vertices);
    const longe = a.reduce((m, p, i) => (p[2] < a[m][2] ? i : m), 0);
    const R = Math.hypot(a[longe][0] - centro[0], a[longe][2] - centro[2]);
    expect(Math.hypot(...a[longe].map((v, k) => v - b[longe][k])) / (2 * R * Math.sin((33.3 * Math.PI) / 360))).toBeCloseTo(1, 2);
    expect(b[longe][0]).toBeGreaterThan(a[longe][0] + 400);
    expect(carroRealistaDe({ construcao: 'portas', aberturaDianteiraEsq: 'aberta' }).corpos.find((c) => c.nome === 'portaDianteiraEsq').vertices).toEqual(carroRealistaDe({ construcao: 'portas' }, { dianteiraEsq: 68 }).corpos.find((c) => c.nome === 'portaDianteiraEsq').vertices);
    expect(() => carroRealistaDe({}, { dianteiraEsq: 10 })).toThrow(/só as construcoes 'portas' e 'interior'/);
  }, TEMPO);
});
