/* A receita do carro de base faz o carro detalhado trocando só a TABELA: toda face tem parte e material com cor, e o que a receita declara
   por `montagemDoCarro` (montagem.js), as partes, os contatos e as formas, é o que a malha mede.
 * ---
 * defeito: parte do carro detalhado sem material na receita ou com material sem cor, aro ou fundo da roda na cor do pneu, contato que a
 *   família não declara ou declara e não acontece, parte que entra na outra além do engaste, ou forma prometida diferente da malha
 * escopo: [procedural/familias/carro-lowpoly/montagem.js, procedural/familias/carro-lowpoly/index.js, procedural/familias/carro-lowpoly/detalhado.js, procedural/pecas/carro-lowpoly-base/receita.js]
 * camada: rapido
 * teto: 12
 * origem: em 2026-12-27 a receita que a skill manda copiar não tinha material para as partes do carro detalhado, e 22 contatos e 2 formas dele tinham de ser escritos à mão
 * prova: procedural/familias/carro-lowpoly/montagem.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { contatosDaPeca } from '../../../src/autoria/contatos-da-peca.js';
import { formasDaPeca } from '../../../src/autoria/forma-da-parte.js';
import { receitaComTabela } from '../../../modulos/esboco-nucleo/src/variantes.js';
import receita, { MATERIAIS, MATERIAL_DA_PARTE } from '../../pecas/carro-lowpoly-base/receita.js';
import { montagemDoCarro } from './index.js';
import { PARTES_DO_DETALHADO } from './detalhado.js';

const carro = (tabela) => receitaComTabela(receita, tabela);
/* as partes com face sem material, ou com material que a receita não colore */
const semCor = (neutro, materiais = MATERIAIS) => [...new Set([...neutro.F.values()].filter((f) => !f.parte || !materiais[f.material]?.cor).map((f) => f.parte))].sort();
/* o que a declaração diz e a malha não confirma, ou o contrário */
function desmentidos(neutro, { contatos, formas }) {
  const c = contatosDaPeca(neutro, { contatos });
  const pares = (lista) => lista.map(({ par }) => par.join(' e '));
  return { naoDeclarados: pares(c.naoDeclarados), semContato: pares(c.declaradosSemContato), atravessados: pares(c.atravessados), formas: formasDaPeca(neutro, { formas }).divergentes.map(({ parte }) => parte) };
}
const NADA = { naoDeclarados: [], semContato: [], atravessados: [], formas: [] };
/* o de base trocando só o detalhe, um fechado de outras medidas, a picape, e o conversível com todas as partes que a cabine aberta tem */
const DETALHADOS = {
  base: { ...receita.PARAMS, detalhe: 'detalhado' },
  hatch: { perfil: 'hatch', comprimento: 4050, largura: 1720, altura: 1480, detalhe: 'detalhado' },
  picape: { perfil: 'picape-dupla', detalhe: 'detalhado' },
  conversivel: { perfil: 'conversivel-compacto', detalhe: 'detalhado' },
};

describe('a receita do carro no nível detalhado', () => {
  it.each(Object.entries(DETALHADOS))('%s: toda parte tem material, e as partes, os contatos e as formas declarados são os da malha', (_, tabela) => {
    const daVez = carro(tabela);
    const { neutro } = executarReceita(daVez);
    expect(neutro.orfaos).toEqual([]);
    expect(semCor(neutro)).toEqual([]);
    const partes = [...new Set([...neutro.F.values()].map((f) => f.parte))].sort();
    expect(partes).toEqual(expect.arrayContaining([...PARTES_DO_DETALHADO]));
    expect([...montagemDoCarro(tabela).partes].sort()).toEqual(partes);
    expect(daVez.PLANO.partes.map(({ nome }) => nome).sort()).toEqual(partes);
    expect(desmentidos(neutro, daVez)).toEqual(NADA);
    /* a roda tem três materiais, e a boca do escapamento, o escuro do bolsão */
    const materiaisDe = (parte) => [...new Set([...neutro.F.values()].filter((f) => f.parte === parte).map((f) => f.material))].sort();
    expect([materiaisDe('rodas'), materiaisDe('escapamento')]).toEqual([['aro', 'bolsao', 'pneu'], ['aro', 'bolsao']]);
  });

  it('o carro simples e o conversível simples também têm a declaração conferida pela malha, e o de base não ganha parte', () => {
    for (const tabela of [receita.PARAMS, { perfil: 'conversivel' }]) {
      const daVez = carro(tabela);
      const { neutro } = executarReceita(daVez);
      expect(semCor(neutro)).toEqual([]);
      expect(desmentidos(neutro, daVez)).toEqual(NADA);
    }
    expect(montagemDoCarro(receita.PARAMS).partes).toEqual(['carroceria', 'rodas', 'vidros', 'paraChoques', 'farois', 'grade', 'lanternas']);
  });

  it('defeito plantado: a parte sem material, o material sem cor, o contato e a forma que faltam ou sobram são acusados', () => {
    const daVez = carro(DETALHADOS.base);
    const guardado = MATERIAL_DA_PARTE.espelhos;
    try {
      delete MATERIAL_DA_PARTE.espelhos;
      expect(() => daVez.PASSOS).toThrow(/a parte 'espelhos' da família não tem material/);
    } finally { MATERIAL_DA_PARTE.espelhos = guardado; }
    const passos = daVez.PASSOS;
    const dasPlacas = passos.findIndex(([op, a]) => op === 'material' && a.usa === 'placa');
    expect(dasPlacas).toBeGreaterThan(0);
    expect(semCor(executarReceita({ MATERIAIS, PASSOS: passos.toSpliced(dasPlacas, 1) }).neutro)).toEqual(['placas']);
    const { neutro } = executarReceita(daVez);
    const { espelho, ...semEspelho } = MATERIAIS;
    expect([espelho.cor, semCor(neutro, semEspelho)]).toEqual(['#a9b6bd', ['espelhos']]);
    const { contatos, formas } = daVez;
    const trocados = [...contatos.filter(({ par }) => par.join() !== 'espelhos,retrovisores'), { par: ['espelhos', 'rodas'], motivo: 'contato que não existe, plantado' }];
    expect(desmentidos(neutro, { contatos: trocados, formas: { ...formas, molduras: 'solido' } })).toEqual({ naoDeclarados: ['espelhos e retrovisores'], semContato: ['espelhos e rodas'], atravessados: [], formas: ['molduras'] });
  });
});
