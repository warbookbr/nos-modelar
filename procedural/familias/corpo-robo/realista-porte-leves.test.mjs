/* Os níveis leves de um robô de outra ficha: os mesmos triângulos do de referência, com as peças fechadas, os motores no lugar e nada solto.
 * ---
 * defeito: robô de outra ficha com mais triângulos no nível leve, peça do avesso ou solta no porte novo, motor fora do lugar
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 20
 * origem: a fatia 11 do plano do robô humanoide, 2027-01-02
 * prova: procedural/familias/corpo-robo/realista-porte-leves.test.mjs, caso "o de celular do pesado passa em tudo, e com o motor do joelho 2 mm fora ou a gola do avesso é recusado"
 * --- */
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { conferirNivel } from './realista-niveis-conferencia.js';
import { TETOS_DOS_NIVEIS, montarNivel } from './realista-niveis.js';
import { montarRealista } from './realista.js';

it('o de celular do pesado passa em tudo, e com o motor do joelho 2 mm fora ou a gola do avesso é recusado', () => {
  const ficha = JSON.parse(readFileSync(new URL('./fichas/pesado.json', import.meta.url), 'utf8')), cheio = montarRealista(ficha), robo = montarNivel(ficha, 'longe', cheio);
  expect(conferirNivel(robo, 'longe', cheio)).toEqual([]);
  expect(robo.blocos.reduce((s, q) => s + q.faces.length, 0)).toBeLessThanOrEqual(TETOS_DOS_NIVEIS.longe.triangulos);
  /* só os motores, ou só a gola: o resto já passou acima */
  const com = (nome, muda) => conferirNivel(robo, 'longe', cheio, robo.blocos.filter((q) => q.nome === nome || (nome.startsWith('motor') && q.motor)).map((q) => (q.nome === nome ? { ...q, ...muda(q) } : q))).join();
  expect(com('motor-canela.E', (q) => ({ vertices: q.vertices.map(([x, y, z]) => [x, y + 2, z]) }))).toMatch(/motor fora do lugar: motor-canela.E/);
  expect(com('gola', (q) => ({ faces: q.faces.map(([a, b, c]) => [a, c, b]) }))).toMatch(/do avesso: gola/);
});
