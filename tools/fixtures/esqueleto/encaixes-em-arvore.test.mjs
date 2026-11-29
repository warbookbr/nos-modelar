/* encaixes-em-arvore.test.mjs — as juntas que levam outras cadeias (a revisão da fatia 2 dos encaixes): o tronco com atuador leva a cadeia do braço, e girá-lo na montagem gerada põe o cotovelo onde o
 * esqueleto de bolas o põe; o pacote gerado tem leitor; o arquivo de montagem que ficou sem encaixes é recusado; a junta sem curso é fixa. */
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { posarEsqueleto } from '../../../src/autoria/esqueleto-de-bolas.js';
import { resolverPortasDeMontagem } from '../../../src/autoria/interfaces-montagem.js';
import { posarMontagem } from '../../../src/autoria/pose-de-montagem.js';
import { gerarEsqueleto, lerMontagemDoEsqueleto } from '../../modelar/esqueleto.mjs';

const BASE = 'procedural/pecas/esqueleto-humanoide/proporcoes.json';
const at = () => ({ familia: 'atuador-de-junta', parametros: { diametro: 100 } });
const ch = () => ({ familia: 'elo-entre-juntas', parametros: { forma: 2 } });
function copia(mudar) {
  const pasta = mkdtempSync(join(tmpdir(), 'encaixes-arvore-'));
  const doc = JSON.parse(readFileSync(BASE, 'utf8'));
  mudar(doc);
  const caminho = join(pasta, 'proporcoes.json');
  writeFileSync(caminho, `${JSON.stringify(doc, null, 2)}\n`);
  return caminho;
}
/* atuadores no tronco e no pescoço (um elo entre eles) e no braço direito, com os eixos de x para a cadeia ficar fora do eixo */
const comTroncoEBraco = (d) => {
  d.medidas.comprimentoDoPescoco = 300;
  d.esqueleto.juntas.find((j) => j.id === 'pescoco').eixo = [1, 0, 0];
  d.esqueleto.juntas.find((j) => j.id === 'cotovelo-direito').eixo = [1, 0, 0];
  Object.assign(d.esqueleto.encaixes.juntas, { tronco: at(), pescoco: at(), 'ombro-direito': at(), 'cotovelo-direito': at(), 'punho-direito': at() });
  Object.assign(d.esqueleto.encaixes.segmentos, { pescoco: ch(), 'cotovelo-direito': ch(), 'punho-direito': ch() });
};
const portasDe = (r) => resolverPortasDeMontagem(r.instancias.map((i) => ({ id: i.id, neutro: i.definicao.neutro, escala: 1, rotacao: i.poseMundo.rotacao, deslocamento: i.poseMundo.deslocamento })));

describe('a junta leva as cadeias que pendem dela', () => {
  const g = gerarEsqueleto(copia(comTroncoEBraco));
  const { arquivo, resolvida } = g.montagem;
  it('o moveis e o acompanham do tronco incluem as instâncias da cadeia do braço', () => {
    const tronco = arquivo.juntas.find((j) => j.id === 'tronco');
    expect(tronco.moveis).toContain('carcaca-cotovelo-direito');
    expect(tronco.moveis).toContain('saida-punho-esquerdo');
    const art = arquivo.articulacoes.find((a) => a.id === 'tronco');
    expect(art.acompanham).toContainEqual(['carcaca-cotovelo-direito']);
  });
  it('as juntas vêm da raiz para a ponta, e a conta de pose única aceita', () => {
    const p0 = portasDe(resolvida);
    const juntas = arquivo.juntas.map((j) => { const p = p0.get(`${j.carcaca}.eixo`); return { id: j.id, tipo: 'revolucao', eixo: p.eixo, centro: p.centro, moveis: j.moveis }; });
    expect(juntas.findIndex((j) => j.id === 'tronco')).toBeLessThan(juntas.findIndex((j) => j.id === 'ombro-direito'));
    expect(() => posarMontagem(resolvida, juntas, { tronco: Math.PI / 6 })).not.toThrow();
  });
  it('girar o tronco 30° leva o cotovelo e o pescoço onde posarEsqueleto os põe, em y e z (em x só o deslize ao longo do eixo)', () => {
    const p0 = portasDe(resolvida);
    const juntas = arquivo.juntas.map((j) => { const p = p0.get(`${j.carcaca}.eixo`); return { id: j.id, tipo: 'revolucao', eixo: p.eixo, centro: p.centro, moveis: j.moveis }; });
    const p1 = portasDe(posarMontagem(resolvida, juntas, { tronco: Math.PI / 6 }));
    const alvo = posarEsqueleto(g.arvore, { tronco: 30 });
    for (const id of ['pescoco', 'ombro-direito', 'cotovelo-direito', 'punho-direito']) {
      const c = p1.get(`carcaca-${id}.eixo`).centro.map((v) => v * 1000);
      const e = alvo.get(id);
      expect(Math.abs(c[1] - e[1]), `${id} y`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(c[2] - e[2]), `${id} z`).toBeLessThanOrEqual(0.01);
      const antes = p0.get(`carcaca-${id}.eixo`).centro.map((v) => v * 1000);
      expect(Math.abs(c[0] - antes[0]), `${id} x`).toBeLessThanOrEqual(0.01);
    }
  });
}, 120000);

describe('o pacote gerado tem leitor, e a montagem de um esqueleto sem encaixes é recusada', () => {
  const real = gerarEsqueleto(BASE).montagem.arquivo;
  it('lê o pacote gerado', () => expect(lerMontagemDoEsqueleto(JSON.parse(JSON.stringify(real)))).toBeTruthy());
  it('recusa o formato errado, a instância sem receita e a articulação que cita instância que não existe', () => {
    const clone = () => JSON.parse(JSON.stringify(real));
    expect(() => lerMontagemDoEsqueleto({ ...clone(), formato: 'mecanifica.montagem@1' })).toThrow(/o formato "mecanifica.montagem@1"/);
    const semReceita = clone(); delete semReceita.receitas[semReceita.montagem.instancias[0].alvo.ref];
    expect(() => lerMontagemDoEsqueleto(semReceita)).toThrow(/com a receita '.*', que o pacote não tem/);
    const orfa = clone(); orfa.articulacoes[0].acompanham.push(['fantasma']);
    expect(() => lerMontagemDoEsqueleto(orfa)).toThrow(/cita a instância 'fantasma', que a montagem não tem/);
  });
  it('saidas.montagem sem encaixes é recusado, e encaixes vazios também', () => {
    expect(() => gerarEsqueleto(copia((d) => { delete d.esqueleto.encaixes; }))).toThrow(/esqueleto\.saidas\.montagem sem esqueleto\.encaixes/);
    expect(() => gerarEsqueleto(copia((d) => { d.esqueleto.encaixes = {}; }))).toThrow(/esqueleto\.encaixes sem nenhuma junta com atuador/);
  });
});

describe('nits da revisão', () => {
  it('um encaixe nulo é nada: sem o atuador do quadril e o elo da coxa, o joelho e o tornozelo ficam numa cadeia de duas juntas em cada lado', () => {
    const g = gerarEsqueleto(copia((d) => { d.esqueleto.encaixes.juntas['quadril-direito'] = null; d.esqueleto.encaixes.segmentos['joelho-direito'] = null; }));
    expect(g.montagem.arquivo.conferencia.cadeias.map((c) => c.id)).toEqual(['cadeia-joelho-direito', 'cadeia-joelho-esquerdo']);
  });

  it('a junta com atuador e sem curso é fixa: não gera articulação, e a cadeia segue montada', () => {
    const g = gerarEsqueleto(copia((d) => { delete d.esqueleto.juntas.find((j) => j.id === 'tornozelo-direito').curso; }));
    expect(g.montagem.arquivo.articulacoes.map((a) => a.id)).not.toContain('tornozelo-direito');
    expect(g.montagem.arquivo.juntas.map((j) => j.id)).not.toContain('tornozelo-direito');
    expect(g.montagem.arquivo.montagem.instancias.map((i) => i.id)).toContain('saida-tornozelo-direito');
  });
  it('o elo sai da raiz: a mensagem manda remover o elo, e não declarar atuador na raiz', () => {
    expect(() => gerarEsqueleto(copia((d) => { d.esqueleto.encaixes.segmentos['quadril-direito'] = ch(); }))).toThrow(/o pai 'bacia' é a raiz, que não leva atuador.*remova o elo/s);
  });
  it('o elo reto de forma 1 diz por que a pose da cadeia não se define', () => {
    expect(() => gerarEsqueleto(copia((d) => { for (const k of Object.keys(d.esqueleto.encaixes.segmentos)) d.esqueleto.encaixes.segmentos[k].parametros.forma = 1; }))).toThrow(/última junta sobre o eixo executado da primeira/);
  });
});
