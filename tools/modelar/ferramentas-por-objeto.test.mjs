/* ferramentas-por-objeto.test.mjs — a conferência do mapa de ferramentas recusa o estado fora de não, parcial e tem. */
import { describe, expect, it } from 'vitest';
import { conferir, paraOObjeto } from './ferramentas-por-objeto.mjs';

const dados = (aqui) => ({ ferramentas: { x: { aqui } }, objetos: { Grupo: { objeto: ['x'] } } });
const familias = { Grupo: ['objeto'] };

describe('o estado "aqui" de cada ferramenta', () => {
  it('aceita não, parcial e tem', () => {
    for (const aqui of ['não', 'parcial', 'tem']) expect(conferir(dados(aqui), familias)).toEqual([]);
  });
  it('recusa outro valor, dizendo a ferramenta e o que veio', () => {
    expect(conferir(dados('sim'), familias)).toEqual(['ferramenta x: "aqui" é não, parcial, tem (veio "sim")']);
  });
});

describe('o que serve a um tipo de objeto', () => {
  it('traz as ferramentas de forma e as famílias que têm uma delas, sem depender de acento', () => {
    const [titulo, ferramentas, familias] = paraOObjeto('bicicleta');
    expect(titulo).toMatch(/^objeto "bicicleta" \(/);
    expect(ferramentas).toMatch(/\((tem|parcial|não)\)/);
    expect(familias).toContain('roda-pneu');
    expect(paraOObjeto('onibus')).toEqual(paraOObjeto('ônibus'));
  });
  it('o tipo que casa com vários lista os tipos, e o que não existe diz os grupos, sem erro', () => {
    const [varios] = paraOObjeto('carr');
    expect(varios).toMatch(/^"carr" casa com \d+ tipos/);
    expect(varios).toContain('carro de passeio');
    const [nenhum] = paraOObjeto('xqzw');
    expect(nenhum).toContain('"xqzw" não é tipo de objeto');
    expect(nenhum).toContain('Veículos terrestres');
  });
  it('o nome do grupo lista todos os tipos dele, sem esconder nenhum atrás de uma contagem', () => {
    const [texto] = paraOObjeto('Utensílios e objetos do dia a dia');
    const total = Number(texto.match(/casa com (\d+) tipos/)[1]);
    expect(total).toBeGreaterThan(12);
    expect(texto.split('escolha um: ')[1].split(', ')).toHaveLength(total);
  });
});
