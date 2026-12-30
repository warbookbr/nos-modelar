/* realista-nivel-perto-abaixado.test.mjs — a peça contra peça do nível de computador ao agachar, pegar, medir e desligar.
 * ---
 * defeito: peça de um osso que entra noutra nos instantes do meio de um movimento de braço ou de agachar
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: o contato do nível de computador levava 12 s num arquivo só, 2026-12-30, e foi dividido por movimento sem perder instante
 * prova: procedural/familias/corpo-robo/realista-nivel-perto.test.mjs, caso "o pescoço da mão subido 4 mm entra no motor do punho e é achado"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { montarNivelPerto } from './realista-nivel-perto.js';
import { contatoDoRealista } from './realista.js';

const robo = montarNivelPerto(JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8')));

describe('o nível de computador abaixado e com os braços ocupados', () => {
  it('não tem peça de um osso entrando noutra ao agachar, pegar, medir e desligar', () => {
    expect(contatoDoRealista(robo, { quadros: 6, movimentos: ['agachar', 'pegar', 'medir', 'desligar'] })).toEqual([]);
  });

  it('os quatro movimentos somados aos do outro arquivo são os oito do robô', () => {
    expect(robo.movimentos.map((m) => m.id).sort()).toEqual(['agachar', 'andar', 'andar-lento', 'desligar', 'medir', 'parado', 'pegar', 'virar']);
  });
});
