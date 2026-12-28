/* O interior do carro realista: nos cinco perfis de sedã e nos três faróis a cabine tem tudo, ninguém vê a lataria de dentro, uma pessoa senta e
   dirige, nada se atravessa nem fica solto com as portas em qualquer ângulo, e a receita feita só com a tabela diz a verdade. O defeito plantado reprova.
 * ---
 * defeito: banco, volante, pedal ou painel fora do alcance ou dentro da carroceria, da porta ou do vidro, peça solta, lataria à vista de quem está
 *   sentado, forro que bate no banco ou no painel ao abrir a porta, vidro opaco, ou contato e forma declarados que a malha desmente
 * escopo: [procedural/familias/carro-lowpoly/realista-interior.js, procedural/familias/carro-lowpoly/conferencia-do-interior.js, procedural/familias/carro-lowpoly/realista-portas.js, procedural/familias/carro-lowpoly/realista-montagem.js]
 * camada: lento
 * teto: 1500
 * origem: em 2026-12-28 o plano da lataria curva chegou à construção com interior, depois da inteira e da de portas
 * prova: procedural/familias/carro-lowpoly/realista-interior.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { receitaComTabela } from '../../../modulos/esboco-nucleo/src/variantes.js';
import { contatosDaPeca } from '../../../src/autoria/contatos-da-peca.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { formasDaPeca } from '../../../src/autoria/forma-da-parte.js';
import receita, { MATERIAIS } from '../../pecas/carro-lowpoly-base/receita.js';
import { conferirInterior } from './conferencia-do-interior.js';
import { conferirPortas } from './conferencia-das-portas.js';
import { conferirRealista } from './conferencia-do-realista.js';
import { carroRealistaDe } from './index.js';

const TEMPO = 500_000;
const NOMES = ['bancoDaFrenteEsq', 'bancoDaFrenteDir', 'bancoDeTras', 'painel', 'volante', 'saidaDeArEsq', 'saidaDeArDir', 'saidaDeArDoMeioEsq', 'saidaDeArDoMeioDir', 'radio', 'cambio', 'freioDeMao', 'embreagem', 'freio', 'acelerador', 'espelhoDeDentro', 'velocimetro', 'contaGiros', 'combustivel', 'tapete'];
/* o carro com um corpo mexido */
const mexer = (carro, nome, mudar) => ({ ...carro, corpos: carro.corpos.map((c) => (c.nome === nome ? { ...c, vertices: c.vertices.map(mudar) } : c)) });

describe('o interior do carro realista', () => {
  it.each([['compacto', { farol: 'refletor' }], ['alto', {}], ['baixo', { aberturaDianteiraEsq: 'aberta' }], ['grande', { farol: 'regua' }], ['base', {}]])('no perfil %s a cabine serve a quem senta, e nada se atravessa nem fica solto', (perfil, mais) => {
    const pedido = { perfil, construcao: 'interior', ...mais };
    const daVez = receitaComTabela(receita, { detalhe: 'realista', ...pedido });
    const { neutro } = executarReceita(daVez);
    expect(neutro.orfaos).toEqual([]);
    const faces = [...neutro.F.values()];
    expect(faces.filter((f) => !f.parte || !MATERIAIS[f.material]?.cor)).toHaveLength(0);
    expect(faces.length).toBeLessThanOrEqual(250_000);
    /* na parte dos vidros só a borracha da junta é opaca */
    expect(MATERIAIS.vidroClaro.mistura).toBe('transparente');
    expect(new Set(faces.filter((f) => f.parte === 'vidros').map((f) => f.material))).toEqual(new Set(['vidroClaro', 'borracha']));
    const c = contatosDaPeca(neutro, daVez);
    expect([c.naoDeclarados, c.declaradosSemContato, c.atravessados].map((l) => l.map(({ par }) => par.join(' e ')))).toEqual([[], [], []]);
    expect(formasDaPeca(neutro, daVez).divergentes).toEqual([]);

    const carro = carroRealistaDe(pedido);
    expect(carro.corpos.map(({ nome }) => nome)).toEqual(expect.arrayContaining(NOMES));
    expect(conferirInterior(carro).defeitos).toEqual([]);
    expect(conferirRealista(carro).defeitos).toEqual([]);
    expect(conferirPortas(carro).defeitos).toEqual([]);
  }, TEMPO);

  it('defeito plantado: o banco na porta, o volante no vidro, o pedal solto, o apoio largo e a chapa à vista reprovam', () => {
    const carro = carroRealistaDe({ construcao: 'interior' });
    const banco = mexer(carro, 'bancoDaFrenteEsq', ([x, y, z]) => [x + 60, y, z]);
    expect(conferirInterior(banco).defeitos.join('\n')).toMatch(/^forro: a porta dianteiraEsq chega/m);
    expect(conferirRealista(banco).defeitos.join('\n')).toMatch(/cruzada: .*bancoDaFrenteEsq/);
    const comVolante = conferirRealista(mexer(carro, 'volante', ([x, y, z]) => [x, y + 190, z + 160])).defeitos.join('\n');
    expect(comVolante).toMatch(/cruzada: .*(paraBrisa e volante|volante e paraBrisa)/);
    expect(conferirRealista(mexer(carro, 'freio', ([x, y, z]) => [x, y, z - 40])).defeitos.join('\n')).toMatch(/solta: .*freio/);
    /* o volante do outro lado, e o motorista sem espaço */
    expect(conferirInterior(mexer(carro, 'volante', ([x, y, z]) => [-x, y, z])).defeitos.join('\n')).toMatch(/^uso: o volante está em x -/m);
    expect(conferirInterior({ ...carro, usoDoInterior: { ...carro.usoDoInterior, doEncostoAoVolante: 380 } }).defeitos.join('\n')).toMatch(/^uso: doEncostoAoVolante é 380/m);
    /* o apoio de braço 60 mm mais para dentro, na altura dele */
    const apoio = mexer(carro, 'portaDianteiraEsq', ([x, y, z]) => (x < 745 && y < 850 ? [x - 60, y, z] : [x, y, z]));
    expect(conferirInterior(apoio).defeitos.join('\n')).toMatch(/^forro: a porta dianteiraEsq chega/m);
    /* a porta sem forro e sem miolo claro: a mesma malha, toda na cor da chapa */
    const pintada = { ...carro, corpos: carro.corpos.map((c) => (c.nome === 'portaTraseiraDir' ? { ...c, etiquetas: c.etiquetas.map((e) => ({ ...e, material: 'lataria' })) } : c)) };
    expect(conferirInterior(pintada).defeitos.join('\n')).toMatch(/^à vista: de .*portaTraseiraDir/m);
    const semVidro = { ...carro, corpos: carro.corpos.filter((c) => c.nome !== 'paraBrisa') };
    expect(conferirInterior(semVidro).defeitos.join('\n')).toMatch(/^à vista: de motorista.*/m);
  }, TEMPO);
});
