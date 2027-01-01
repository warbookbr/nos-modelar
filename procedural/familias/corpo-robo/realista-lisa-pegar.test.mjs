/* Pegar a caixa com a carcaça lisa passa nas medidas de peso nos pés, de palma e de reserva das juntas.
 * ---
 * defeito: pele da carcaça lisa que muda a palma ou a sola e faz o movimento de pegar ser recusado
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: a carcaça lisa pedida pela pessoa em 2026-12-31, no plano do robô humanoide; saiu de `realista-lisa-movimentos.test.mjs`, que passava do teto com vários testes ao mesmo tempo
 * prova: procedural/familias/corpo-robo/realista-lisa-pegar.test.mjs, a palma esquerda 12 mm para fora como defeito
 * --- */
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { palmaNaCaixa } from './medidas.js';
import { mover } from './realista-solidos.js';
import { medirRealista, montarRealista } from './realista.js';

const robo = montarRealista(JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8')), { carcaca: 'lisa' });
const pegar = robo.movimentos.find((m) => m.id === 'pegar');

it('pegar passa nas medidas, e com a palma 12 mm para fora é recusado', () => {
  /* o pegar é o que deixa o peso mais perto da borda dos pés */
  expect(medirRealista(robo, pegar).recusas).toEqual([]);
  expect(palmaNaCaixa({ ...robo, blocos: robo.blocos.map((q) => (q.nome === 'mao.E' ? { ...q, ...mover(q, [12, 0, 0]) } : q)) }, pegar).recusa).toBeTruthy();
});
