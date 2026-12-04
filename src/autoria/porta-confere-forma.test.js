/* porta-confere-forma.test.js — a porta no lugar passa, a porta deslocada do
   plano e a de raio errado reprovam, a porta de referência fica de fora e é
   listada, e as portas das partes fixas do braço passam. */
import { describe, expect, it } from 'vitest';
import { nucleo } from '../../procedural/nucleo/nucleo.js';
import { conferirPortasNaForma, portasDeReferencia } from './porta-confere-forma.js';
import { executarReceita } from './executar-receita.js';

const cilindro = (interfaceDaPorta) => [
  ['lathe', { origemId: 1, lados: 24, perfil: [[0, 0], [0.05, 0], [0.05, 0.03], [0, 0.03]] }],
  ['publicarPorta', { nome: 'topo', de: { op: 'lathe', id: 1 }, interface: interfaceDaPorta }],
];
const anel = (y, raio) => ({ forma: 'anel', papel: 'recebe', eixo: [0, 1, 0], centro: [0, y, 0], raioInterno: 0, raioExterno: raio, inicio: -0.005, fim: 0 });
const codigos = (passos) => {
  const n = nucleo(passos, {}, {}, {}, null, []);
  expect(n.orfaos).toEqual([]);
  return conferirPortasNaForma(n).map((a) => a.codigo);
};

describe('a porta confere com a forma', () => {
  it('passa com a porta na face e no raio', () => {
    expect(codigos(cilindro(anel(0.03, 0.05)))).toEqual([]);
  });

  it('reprova a porta 3 mm fora do plano da face', () => {
    expect(codigos(cilindro(anel(0.033, 0.05)))).toEqual(['porta-fora-do-plano']);
  });

  it('reprova a porta com raio 2 mm maior que a peça', () => {
    expect(codigos(cilindro(anel(0.03, 0.052)))).toEqual(['porta-com-raio-errado']);
  });

  it('a face que uma booleana parte continua inteira para a porta: o pedaço novo entra nas faces dela, com a parte da face', () => {
    /* um friso de 2 cm abre a face da frente do cubo em duas; a face fica com o id no pedaço maior (empate: o primeiro) e o outro
       pedaço ganha id novo, que a origem do cubo não cita */
    const passos = [
      ['cubo', { origemId: 1, larg: 0.1, alt: 0.1, prof: 0.1 }],
      ['cubo', { origemId: 2, larg: 0.02, alt: 0.2, prof: 0.06, em: [0, -0.05, 0.05] }],
      ['parte', { nome: 'caixa', sel: { origem: { op: 'cubo', id: 1 } } }],
      ['subtrair', { origemId: 3, solidos: [{ origem: { op: 'cubo', id: 1 } }, { origem: { op: 'cubo', id: 2 } }] }],
      ['publicarPorta', { id: 'frente', de: { op: 'cubo', id: 1, face: 'frente' }, interface: { forma: 'plano', papel: 'apoia', ponto: [0, 0.05, 0.05], normal: [0, 0, 1], extensao: [0.1, 0.1] } }],
    ];
    const n = nucleo(passos, {}, {}, {}, null, []);
    expect(n.orfaos).toEqual([]);
    const daFrente = n.facesDasPortas.get('frente');
    expect(daFrente).toHaveLength(2);
    for (const f of daFrente) {
      expect(n.F.get(f).parte).toBe('caixa');
      expect(n.F.get(f).vs.every((v) => Math.abs(n.V.get(v)[2] - 0.05) < 1e-9)).toBe(true);
    }
    expect(conferirPortasNaForma(n)).toEqual([]);
  });

  it('peça em T: o tubo rente à face e o filete do encontro não entram na medida do raio da porta', () => {
    /* pé redondo de raio 5 cm com a face de cima em y=0,1 e um tubo de mesmo raio deitado rente a essa face (o eixo dele em y=0,05), unido */
    const passos = [
      ['lathe', { origemId: 1, lados: 24, perfil: [[0, 0], [0.05, 0], [0.05, 0.1], [0, 0.1]] }],
      ['lathe', { origemId: 2, lados: 24, perfil: [[0, 0], [0.05, 0], [0.05, 0.12], [0, 0.12]], eixo: 'x', em: [0, 0.05, 0] }],
      ['unir', { origemId: 3, solidos: [{ origem: { op: 'lathe', id: 1 } }, { origem: { op: 'lathe', id: 2 } }] }],
      ['publicarPorta', { id: 'topo', de: { op: 'lathe', id: 1 }, interface: anel(0.1, 0.05) }],
    ];
    const n = nucleo(passos, {}, {}, {}, null, []);
    expect(n.orfaos).toEqual([]);
    expect(conferirPortasNaForma(n)).toEqual([]);
  });

  /* placa de 100 × 20 × 100 mm (y de 0 a 20) com um furo de raio 10 mm passando de lado a lado no eixo y */
  const placaFurada = (interfaceDaPorta) => [
    ['cubo', { origemId: 1, larg: 0.1, alt: 0.02, prof: 0.1 }],
    ['lathe', { origemId: 2, lados: 24, perfil: [[0, -0.05], [0.01, -0.05], [0.01, 0.05], [0, 0.05]] }],
    ['subtrair', { origemId: 3, solidos: [{ origem: { op: 'cubo', id: 1 } }, { origem: { op: 'lathe', id: 2 } }] }],
    ['publicarPorta', { id: 'furo', de: { op: 'subtrair', id: 3 }, interface: interfaceDaPorta }],
  ];
  const furo = (raio, extra = {}) => ({ forma: 'cilindro', papel: 'interna', eixo: [0, 1, 0], centro: [0, 0.02, 0], raio, inicio: -0.02, fim: 0, ...extra });

  it('o furo: a face de cima da placa vai até 71 mm do eixo e a porta do furo de 10 mm passa', () => {
    expect(codigos(placaFurada(furo(0.01)))).toEqual([]);
  });

  it('o furo declarado 2 mm maior ou 2 mm menor que o da placa reprova', () => {
    expect(codigos(placaFurada(furo(0.012)))).toEqual(['porta-com-raio-errado']);
    expect(codigos(placaFurada(furo(0.008)))).toEqual(['porta-com-raio-errado']);
  });

  it('o fundo do poço: o cilindro interno com a face do plano dentro do círculo se mede como o anel', () => {
    const poco = (raio) => ({ forma: 'cilindro', papel: 'interna', eixo: [0, 1, 0], centro: [0, 0.03, 0], raio, inicio: 0, fim: 0.01 });
    expect(codigos(cilindro(poco(0.05)))).toEqual([]);
    expect(codigos(cilindro(poco(0.052)))).toEqual(['porta-com-raio-errado']);
  });

  it('o cilindro com o centro fora da peça vale pela ponta da faixa que está na face, e reprova se nenhuma ponta está', () => {
    /* o centro 20 mm acima da placa, e a faixa de 20 a 40 mm para baixo dele, que é a espessura da placa */
    expect(codigos(placaFurada(furo(0.01, { centro: [0, 0.04, 0], inicio: -0.04, fim: -0.02 })))).toEqual([]);
    expect(codigos(placaFurada(furo(0.01, { centro: [0, 0.04, 0], inicio: -0.045, fim: -0.025 })))).toEqual(['porta-fora-do-plano']);
  });

  /* prisma de 100 mm de cateto com a face inclinada x + y = 0,1, que nenhum vértice tem a meia altura */
  const rampa = (ponto) => [
    ['extrusao', { origemId: 1, eixo: 'z', altura: 0.05, perfil: [[0, 0], [0.1, 0], [0, -0.1]] }],
    ['publicarPorta', { id: 'apoio', de: { op: 'extrusao', id: 1 }, interface: { forma: 'plano', papel: 'recebe', ponto, normal: [0, 1, 0], extensao: [0.02, 0.02] } }],
  ];

  it('o plano de apoio no ponto da face inclinada passa, e 1 mm acima dele reprova', () => {
    expect(codigos(rampa([0.04, 0.06, 0.025]))).toEqual([]);
    const n = nucleo(rampa([0.04, 0.061, 0.025]), {}, {}, {}, null, []);
    const achados = conferirPortasNaForma(n);
    expect(achados.map((a) => a.codigo)).toEqual(['porta-fora-do-plano']);
    expect(achados[0].mensagem).toMatch(/a 1\.000 mm dele/);
  });

  /* a porta de referência: o plano de pose 20 mm acima do topo do cilindro, fora da forma de propósito */
  const planoDePose = { forma: 'plano', papel: 'apoia', ponto: [0, 0.05, 0], normal: [0, -1, 0], extensao: [0.1, 0.1] };
  const comPlano = (extra) => [cilindro(anel(0.03, 0.05))[0], ['publicarPorta', { nome: 'pose', de: { op: 'lathe', id: 1 }, interface: planoDePose, ...extra }]];

  it('a porta comum fora da forma continua reprovando', () => {
    expect(codigos(comPlano({}))).toEqual(['porta-fora-do-plano']);
  });

  it('a porta de referência não é conferida contra a forma, e sai listada com o motivo', () => {
    const n = nucleo(comPlano({ deReferencia: { motivo: 'plano de pose do encaixe' } }), {}, {}, {}, null, []);
    expect(n.orfaos).toEqual([]);
    expect(conferirPortasNaForma(n)).toEqual([]);
    expect(portasDeReferencia(n)).toEqual([{ porta: 'pose', motivo: 'plano de pose do encaixe' }]);
  });

  it('a porta de referência sem motivo é recusada', () => {
    for (const deReferencia of [{}, { motivo: '' }, { motivo: '   ' }, { motivo: 3 }, true, 'pose', { motivo: 'x', outro: 1 }]) {
      const n = nucleo(comPlano({ deReferencia }), {}, {}, {}, null, []);
      expect(n.orfaos.map((o) => o.campo ?? o.mensagem ?? o), JSON.stringify(deReferencia)).toEqual([expect.anything()]);
      expect(JSON.stringify(n.orfaos), JSON.stringify(deReferencia)).toMatch(/deReferencia/);
      expect(n.portas.has('pose')).toBe(false);
    }
  });

  it('as portas das partes fixas do braço passam', async () => {
    /* pela execução da receita, com TOPO, aliases e materiais, como a guarda confere desde 2026-12-04: a execução só com os passos
       perdia o dicionário de pontos do ombro e conferia a peça sem a porta `apoio` */
    for (const parte of ['base', 'anel-cintura', 'ombro']) {
      const receita = (await import(`../../procedural/pecas/braco-robotico/partes/${parte}/receita.js`)).default;
      const { neutro } = executarReceita(receita);
      expect(neutro.orfaos, parte).toEqual([]);
      expect(conferirPortasNaForma(neutro), parte).toEqual([]);
    }
  });
});
