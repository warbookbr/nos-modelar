/* A peça contra peça do nível principal ao agachar, no fim do giro de cada junta; os 60 quadros por movimento ficam com a medida à mão.
 * ---
 * defeito: peça de um osso entrando noutra no movimento ou no fim do giro de uma junta
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: o nível principal do robô humanoide, aprovado pela pessoa em 2026-12-30; repartido por movimento para cada arquivo ficar abaixo do teto
 * prova: procedural/familias/corpo-robo/realista-nivel-principal-contato-abaixando.test.mjs, caso "a canela 5 mm acima é achada dentro da coxa"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { montarNivel } from './realista-niveis.js';
import { contatoDoNivel } from './realista-niveis-conferencia.js';

const robo = montarNivel(JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8')), 'principal');

describe('o nível principal ao agachar', () => {
  it('não tem peça dentro de outra', () => {
    expect(contatoDoNivel(robo, 'principal', { quadros: 1, extremos: true, movimentos: ['agachar'] })).toEqual([]);
  });

  it('a canela 5 mm acima é achada dentro da coxa', () => {
    const pecas = robo.blocos.map((q) => (q.nome === 'canela.E' ? { ...q, vertices: q.vertices.map(([x, y, z]) => [x, y + 5, z]) } : q));
    const achados = contatoDoNivel(robo, 'principal', { quadros: 1, extremos: true, movimentos: ['agachar'], pecas });
    expect(achados.map((x) => `${x.a} ${x.b}`).join()).toMatch(/coxa\.E canela\.E/);
  });
});
