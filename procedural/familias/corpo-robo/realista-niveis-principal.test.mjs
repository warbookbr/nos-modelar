/* O nível principal do robô, tirado da carcaça lisa: tetos, 56 ossos, peças fechadas, motores no lugar, luz, nada solto e emendas sem vão. A peça contra peça nos movimentos fica em `realista-nivel-principal-contato-*`.
 * ---
 * defeito: nível acima do teto, peça aberta, solta ou acesa por trás, motor fora do lugar, vão na emenda, peça de um osso dentro de outra
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: o nível principal do robô humanoide, refeito sobre a carcaça lisa em 2027-01-01
 * prova: procedural/familias/corpo-robo/realista-niveis-principal.test.mjs, caso "a canela 5 mm acima é achada dentro da coxa"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { conferirNivel, contatoDoNivel } from './realista-niveis-conferencia.js';
import { montarNivel } from './realista-niveis.js';
import { montarRealista } from './realista.js';

const ficha = JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8')), robo = montarNivel(ficha, 'principal');

describe('o nível principal', () => {
  it('cumpre os tetos e as regras de forma', () => {
    expect(conferirNivel(robo, 'principal', montarRealista(ficha))).toEqual([]);
  });

  it('a canela 5 mm acima é achada dentro da coxa', () => {
    const pecas = robo.blocos.map((q) => (q.nome === 'canela.E' ? { ...q, vertices: q.vertices.map(([x, y, z]) => [x, y + 5, z]) } : q));
    const achados = contatoDoNivel(robo, 'principal', { quadros: 1, extremos: true, movimentos: ['agachar'], pecas });
    expect(achados.map((x) => `${x.a} ${x.b}`).join()).toMatch(/coxa\.E canela\.E/);
  });
});
