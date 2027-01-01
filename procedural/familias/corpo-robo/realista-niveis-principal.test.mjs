/* O nível principal do robô, tirado da carcaça lisa: tetos, 56 ossos, peças fechadas, motores no lugar, luz, nada solto e emendas sem vão. A peça contra peça nos movimentos fica em `realista-nivel-principal-contato-*`.
 * ---
 * defeito: nível acima do teto, peça aberta, solta ou acesa por trás, motor fora do lugar, vão na emenda
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: o nível principal do robô humanoide, refeito sobre a carcaça lisa em 2027-01-01
 * prova: procedural/familias/corpo-robo/realista-niveis-principal.test.mjs, caso "o travessão da cintura 140 mm para trás é achado"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pecasSoltas } from './realista-conferencia.js';
import { conferirNivel } from './realista-niveis-conferencia.js';
import { montarNivel } from './realista-niveis.js';
import { montarRealista } from './realista.js';

const ficha = JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8')), robo = montarNivel(ficha, 'principal');

describe('o nível principal', () => {
  it('cumpre os tetos e as regras de forma', () => {
    expect(conferirNivel(robo, 'principal', montarRealista(ficha))).toEqual([]);
  });

  it('o travessão da cintura 140 mm para trás é achado', () => {
    const pecas = robo.blocos.map((q) => (q.nome === 'travessao-da-cintura' ? { ...q, vertices: q.vertices.map(([x, y, z]) => [x, y, z - 140]) } : q));
    expect(pecasSoltas(pecas.filter((q) => q.osso === 'tronco' || q.osso === 'bacia'), { encosto: 1.4 }).map((x) => x.peca)).toContain('travessao-da-cintura');
  });
});
