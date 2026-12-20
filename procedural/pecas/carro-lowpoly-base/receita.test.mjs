/* A receita do carro low poly de base: o PLANO passa pela normalização com a família, as VARIANTES são os cinco perfis do contrato
   da família, nem mais nem menos, e cada variante, executada pelo registro da receita (o da bancada e da guarda do acervo), sai sem órfão, com toda face na carroceria,
   nas rodas ou nos vidros, cada parte fechada (toda aresta em duas faces), a variante base é a receita sem troca e o sólido da família, e
   o bolsão de cada roda (teto, parede do fundo e fundo da caixa) sai no material escuro próprio da receita, mais escuro que o pneu, e só ele.
 * ---
 * defeito: VARIANTES sem um perfil do contrato ou com perfil que o contrato não tem, o grupo ombro, teto, traseira ou vidroTraseiro sem uma opção do contrato, a TABELA fora das opções escolhidas pela pessoa, PLANO recusado, variante com órfão, face sem
 *   parte ou parte aberta, a receita de base diferente do sólido da família, o bolsão da roda na cor da lataria, que de lado
 *   esconde o arco (rodada 2 do carro de base), ou na cor do pneu, que de lado não se separa dele
 * escopo: [procedural/pecas/carro-lowpoly-base/receita.js, tools/modelar/variantes.mjs]
 * camada: rapido
 * teto: 10
 * origem: plano 2 do carro low poly, a receita do carro de base pela família, 2026-12-19
 * prova: procedural/pecas/carro-lowpoly-base/receita.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { normalizarPlanoDeModelagem } from '../../../src/autoria/plano-de-modelagem.js';
import { aplicarTrocas, lerVariantes, receitaComTabela } from '../../../modulos/esboco-nucleo/src/variantes.js';
import { CONTRATO_LIDO, carroLowpoly } from '../../familias/carro-lowpoly/index.js';
import { bolsoesDasRodas, noBolsao } from '../../familias/carro-lowpoly/camadas.js';
import { moduloDoGrupo } from '../../../tools/modelar/variantes.mjs';
import * as modulo from './receita.js';

const receita = modulo.default;
/* as escolhas da TABELA que saem do padrão da família: o sólido da família com elas é a receita sem troca */
const DA_TABELA = { ombro: modulo.TABELA.ombro, teto: modulo.TABELA.teto, topoDoParaBrisa: modulo.TABELA.topoDoParaBrisa };

/* Os perfis do contrato que faltam nas variantes e os das variantes que o contrato não tem. */
function perfisForaDoContrato(variantes, perfis) {
  const nas = variantes.map((v) => v.tabela.perfil);
  return { faltam: perfis.filter((p) => !nas.includes(p)).sort(), sobram: nas.filter((p) => !perfis.includes(p)).sort() };
}

/* Arestas de uma parte que não estão em exatamente duas faces dela. */
function arestasAbertas(neutro, parte) {
  const conta = new Map();
  for (const f of neutro.F.values()) {
    if (f.parte !== parte) continue;
    f.vs.forEach((a, i) => {
      const b = f.vs[(i + 1) % f.vs.length];
      const chave = a < b ? `${a}_${b}` : `${b}_${a}`;
      conta.set(chave, (conta.get(chave) ?? 0) + 1);
    });
  }
  return [...conta.values()].filter((n) => n !== 2).length;
}

describe('a receita carro-lowpoly-base', () => {
  it('o PLANO passa pela normalização, com a família de objeto veículo e a família procedural carro-lowpoly', () => {
    const plano = normalizarPlanoDeModelagem(receita.PLANO);
    expect(plano.familia).toBe('veiculo');
    expect(plano.familiaProcedural).toBe('carro-lowpoly');
    expect(plano.partes.map((p) => p.nome)).toEqual(['carroceria', 'rodas', 'vidros']);
  });

  it('as VARIANTES são os cinco perfis do contrato, e a conferência acusa o perfil que falta e o que sobra', () => {
    const perfis = Object.keys(CONTRATO_LIDO.perfis);
    const variantes = lerVariantes(modulo);
    expect(perfisForaDoContrato(variantes, perfis)).toEqual({ faltam: [], sobram: [] });
    /* defeito plantado: sem o alto e com um perfil inventado */
    const plantadas = [...variantes.filter((v) => v.nome !== 'alto'), { nome: 'perua', tabela: { perfil: 'perua' } }];
    expect(perfisForaDoContrato(plantadas, perfis)).toEqual({ faltam: ['alto'], sobram: ['perua'] });
  });

  it('o grupo ombro das variantes tem as três opções do contrato, a da TABELA (o simples, escolhido pela pessoa) é a receita sem troca, e o grupo que não existe é recusado', () => {
    const opcoes = CONTRATO_LIDO.parametros.ombro.opcoes;
    const doGrupo = lerVariantes(moduloDoGrupo(modulo, 'ombro'));
    expect(doGrupo.map((v) => v.tabela.ombro)).toEqual(opcoes);
    expect(lerVariantes(moduloDoGrupo(modulo, 'perfis'))).toEqual(lerVariantes(modulo));
    expect(moduloDoGrupo(modulo, null)).toBe(modulo);
    expect(() => moduloDoGrupo(modulo, 'rodas')).toThrow(/os grupos são perfis, ombro/);
    const faces = (tabela) => executarReceita(receitaComTabela(receita, aplicarTrocas(receita.PARAMS, tabela))).neutro.F.size;
    expect(modulo.TABELA.ombro).toBe('simples');
    const daTabela = doGrupo.find((v) => v.tabela.ombro === modulo.TABELA.ombro);
    expect(faces(daTabela.tabela)).toBe(executarReceita(receita).neutro.F.size);
    expect(faces(doGrupo[0].tabela)).not.toBe(executarReceita(receita).neutro.F.size);
    /* defeito plantado: o grupo sem o reto não cobre as opções do contrato */
    expect(doGrupo.filter((v) => v.nome !== 'reto').map((v) => v.tabela.ombro)).not.toEqual(opcoes);
  });

  it('o grupo teto das variantes tem as três opções do contrato, e a da TABELA (o plano sem chanfro, escolhido pela pessoa) é a receita sem troca', () => {
    const opcoes = CONTRATO_LIDO.parametros.teto.opcoes;
    const doGrupo = lerVariantes(moduloDoGrupo(modulo, 'teto'));
    expect(doGrupo.map((v) => v.tabela.teto)).toEqual(opcoes);
    expect(modulo.TABELA.teto).toBe('plano-sem-chanfro');
    const impressao = (tabela) => carroLowpoly({ ...modulo.TABELA, ...tabela }).impressao;
    const daReceita = carroLowpoly(DA_TABELA).impressao;
    expect(impressao(doGrupo.find((v) => v.tabela.teto === modulo.TABELA.teto).tabela)).toBe(daReceita);
    /* defeito plantado: as outras duas opções são outro sólido */
    for (const v of doGrupo.filter((x) => x.tabela.teto !== modulo.TABELA.teto)) expect(impressao(v.tabela), v.nome).not.toBe(daReceita);
  });

  it('o grupo traseira das variantes tem as três opções do porta-malas do contrato, e a padrão (com-quebra) é a receita sem troca', () => {
    const opcoes = CONTRATO_LIDO.parametros.portaMalas.opcoes;
    const doGrupo = lerVariantes(moduloDoGrupo(modulo, 'traseira'));
    expect(doGrupo.map((v) => v.tabela.portaMalas)).toEqual(opcoes);
    const impressao = (tabela) => carroLowpoly({ ...modulo.TABELA, ...tabela }).impressao;
    const daReceita = carroLowpoly(DA_TABELA).impressao;
    expect(modulo.TABELA.portaMalas).toBe('com-quebra');
    expect(impressao(doGrupo[0].tabela)).toBe(daReceita);
    /* defeito plantado: as outras duas opções são outro sólido */
    for (const v of doGrupo.slice(1)) expect(impressao(v.tabela), v.nome).not.toBe(daReceita);
    for (const v of doGrupo) {
      const { neutro } = executarReceita(receitaComTabela(receita, aplicarTrocas(receita.PARAMS, v.tabela)));
      for (const parte of ['carroceria', 'rodas', 'vidros']) expect(arestasAbertas(neutro, parte), `${v.nome} ${parte}`).toBe(0);
    }
  });

  it('o grupo vidroTraseiro tem as duas opções do alto do vidro traseiro, com o para-brisa da TABELA nas janelas, e a padrão (no-teto) é a receita sem troca', () => {
    const opcoes = CONTRATO_LIDO.parametros.topoDoVidroTraseiro.opcoes;
    const doGrupo = lerVariantes(moduloDoGrupo(modulo, 'vidroTraseiro'));
    expect(doGrupo.map((v) => v.tabela.topoDoVidroTraseiro)).toEqual(opcoes);
    expect(modulo.TABELA.topoDoParaBrisa).toBe('nas-janelas');
    expect(modulo.TABELA.topoDoVidroTraseiro).toBe('no-teto');
    const daReceita = carroLowpoly(DA_TABELA).impressao;
    const solido = (tabela) => carroLowpoly({ ...modulo.TABELA, ...tabela });
    expect(solido(doGrupo[0].tabela).impressao).toBe(daReceita);
    /* defeito plantado: o vidro traseiro nas janelas é outro sólido, e o para-brisa no teto também */
    expect(solido(doGrupo[1].tabela).impressao).not.toBe(daReceita);
    expect(carroLowpoly({ ...DA_TABELA, topoDoParaBrisa: 'no-teto' }).impressao).not.toBe(daReceita);
    /* o para-brisa das duas está nas janelas, e o vidro traseiro só no nas-janelas */
    const alto = (s, nome) => Math.max(...s.vidros[nome].vertices.map((q) => q[1]));
    for (const v of doGrupo) {
      const s = solido(v.tabela);
      expect(alto(s, 'paraBrisa'), v.nome).toBeCloseTo(s.esqueleto.yTopoDasJanelas, 3);
      expect(alto(s, 'vidroTraseiro') - s.esqueleto.yTopoDasJanelas > 50, v.nome).toBe(v.nome === 'no-teto');
      const { neutro } = executarReceita(receitaComTabela(receita, aplicarTrocas(receita.PARAMS, v.tabela)));
      for (const parte of ['carroceria', 'rodas', 'vidros']) expect(arestasAbertas(neutro, parte), `${v.nome} ${parte}`).toBe(0);
    }
  });

  it('cada variante, pelo registro da receita, sai sem órfão, com toda face numa parte e cada parte fechada', () => {
    for (const v of lerVariantes(modulo)) {
      const copia = receitaComTabela(receita, aplicarTrocas(receita.PARAMS, v.tabela));
      const { neutro } = executarReceita(copia);
      expect(neutro.orfaos ?? [], v.nome).toEqual([]);
      const faces = [...neutro.F.values()];
      expect(faces.filter((f) => !['carroceria', 'rodas', 'vidros'].includes(f.parte)), v.nome).toEqual([]);
      for (const parte of ['carroceria', 'rodas', 'vidros']) expect(arestasAbertas(neutro, parte), `${v.nome} ${parte}`).toBe(0);
      expect(faces.filter((f) => f.parte === 'vidros').every((f) => f.material === 'vidro'), v.nome).toBe(true);
    }
  });

  it('a receita sem troca é o sólido da família com a TABELA dela, com o número de triângulos dele', () => {
    const { neutro } = executarReceita(receita);
    const s = carroLowpoly(DA_TABELA);
    expect(neutro.F.size).toBe(s.numeroDeTriangulos);
  });

  it('o bolsão de cada roda sai no material escuro da receita, e só ele; sem os passos do bolsão, a carroceria sai inteira na lataria', () => {
    /* as faces da carroceria, em mm, com o material de cada uma */
    const daCarroceria = (passos) => {
      const { neutro } = executarReceita({ ...receita, get PASSOS() { return passos; } });
      return [...neutro.F.values()].filter((f) => f.parte === 'carroceria').map((f) => ({
        material: f.material, centro: [0, 1, 2].map((e) => (f.vs.reduce((soma, v) => soma + neutro.V.get(v)[e], 0) / f.vs.length) * 1000),
      }));
    };
    for (const v of lerVariantes(modulo)) {
      const copia = receitaComTabela(receita, aplicarTrocas(receita.PARAMS, v.tabela));
      const bolsoes = bolsoesDasRodas(carroLowpoly(v.tabela).esqueleto.A);
      const faces = daCarroceria(copia.PASSOS);
      const pintadas = faces.filter((f) => f.material === modulo.MATERIAL_DOS_BOLSOES).length;
      expect(pintadas, v.nome).toBeGreaterThan(100);
      for (const f of faces) expect(f.material === modulo.MATERIAL_DOS_BOLSOES, `${v.nome} ${f.centro}`).toBe(noBolsao(f.centro, bolsoes));
    }
    /* o bolsão tem material próprio, mais escuro que o pneu, para o anel dele em volta do pneu se separar de lado */
    const cor = modulo.MATERIAIS[modulo.MATERIAL_DOS_BOLSOES].cor;
    expect(cor).not.toBe(modulo.MATERIAIS[modulo.MATERIAL_DA_PARTE.rodas].cor);
    const luz = (hex) => [1, 3, 5].reduce((soma, i) => soma + parseInt(hex.slice(i, i + 2), 16), 0);
    expect(luz(cor)).toBeLessThan(luz(modulo.MATERIAIS[modulo.MATERIAL_DA_PARTE.rodas].cor));
    /* defeito plantado: a receita sem os passos de material do bolsão */
    const sem = receita.PASSOS.filter(([op, a]) => !(op === 'material' && a.usa === modulo.MATERIAL_DOS_BOLSOES && a.sel?.onde));
    expect(daCarroceria(sem).every((f) => f.material === 'lataria')).toBe(true);
  });
});
