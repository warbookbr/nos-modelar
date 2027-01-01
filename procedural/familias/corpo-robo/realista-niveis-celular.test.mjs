/* O nível leve de celular, tirado da carcaça lisa: tetos, ossos, peças fechadas, motores no lugar, luz e nada solto; e o que a montagem de um nível recusa.
 * ---
 * defeito: nível acima do teto, peça aberta, solta ou acesa por trás, motor fora do lugar, peças de ossos diferentes num volume só, geração que muda de uma vez para outra
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: os níveis leves tirados da carcaça lisa em 2027-01-01, a pedido da pessoa; saiu de `realista-niveis.test.mjs`, que passou do teto no servidor
 * prova: procedural/familias/corpo-robo/realista-niveis-celular.test.mjs, casos "a saia da cintura 60 mm abaixo é achada" e "peças de ossos diferentes não viram um volume"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { conferirNivel } from './realista-niveis-conferencia.js';
import { NIVEIS_LEVES, montarNivel, pecasDoNivel } from './realista-niveis.js';
import { montarRealista } from './realista.js';

const ficha = JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8')), cheio = montarRealista(ficha), robo = montarNivel(ficha, 'longe');

describe('o nível leve de celular', () => {
  it('cumpre os tetos e as regras de forma', () => {
    expect(conferirNivel(robo, 'longe', cheio)).toEqual([]);
  });

  it('a saia da cintura 60 mm abaixo é achada', () => {
    const pecas = robo.blocos.map((q) => (q.nome === 'saia-da-cintura' ? { ...q, vertices: q.vertices.map(([x, y, z]) => [x, y - 60, z]) } : q));
    expect(conferirNivel(robo, 'longe', cheio, pecas).join()).toMatch(/solta: saia-da-cintura/);
  });

  it('peças de ossos diferentes não viram um volume, e o nome de nível errado é recusado', () => {
    expect(() => pecasDoNivel(cheio, cheio.deMotores, { ...NIVEIS_LEVES.longe, juntos: { punho: 'pescoco-da-mao|manga-do-punho' } })).toThrow(/"punho" junta peças de ossos diferentes/);
    expect(() => montarNivel(ficha, 'medio')).toThrow(/nível desconhecido "medio"/);
  });

  it('a mesma ficha dá sempre as mesmas peças', () => {
    expect(JSON.stringify(montarNivel(ficha, 'longe').blocos)).toBe(JSON.stringify(robo.blocos));
  });
});
