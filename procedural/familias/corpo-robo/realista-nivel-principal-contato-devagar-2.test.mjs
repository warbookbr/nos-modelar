/* A peça contra peça do nível principal ao andar devagar, no fim do giro de cada junta, nos instantes ímpares; os pares ficam em `...-devagar`, e os 60 quadros por movimento ficam com a medida à mão.
 * ---
 * defeito: peça de um osso entrando noutra no movimento ou no fim do giro de uma junta
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: o nível principal do robô humanoide, aprovado pela pessoa em 2026-12-30; repartido por movimento, e este em dois, para cada arquivo ficar abaixo do teto
 * prova: procedural/familias/corpo-robo/realista-nivel-principal-inteiro.test.mjs, caso "o aro do joelho alargado é achado dentro da canela"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { montarNivelPrincipal } from './realista-nivel-principal.js';
import { contatoDoRealista } from './realista.js';

const robo = montarNivelPrincipal(JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8')));

describe('o nível principal ao andar devagar, nos instantes ímpares', () => {
  it('não tem peça dentro de outra', () => {
    expect(contatoDoRealista(robo, { quadros: 1, extremos: true, movimentos: ['andar-lento'], parte: [1, 2] })).toEqual([]);
  });
});
