/* O robô pesado nos cinco movimentos de poses: sai só da ficha dele e passa nas mesmas medidas do primeiro, do módulo, da repartição e da família.
 * ---
 * defeito: conta de movimento presa às medidas do primeiro robô, que no outro porte passa do curso, derruba, atravessa a caixa ou solta a palma
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: a fatia 2 do plano do robô humanoide, 2026-12-29
 * prova: procedural/familias/corpo-robo/pesado.test.mjs, caso "passa nas medidas do módulo, na repartição e nas da família"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ACOES } from './acoes.js';
import { medirMovimento } from './medidas.js';
import { montarRobo } from './robo.js';

const robo = montarRobo(JSON.parse(readFileSync(new URL('./fichas/pesado.json', import.meta.url), 'utf8')));

describe('o robô pesado nos cinco movimentos', () => {
  it('passa nas medidas do módulo, na repartição e nas da família', () => {
    for (const id of Object.keys(ACOES)) {
      const m = robo.movimentos.find((x) => x.id === id);
      expect(m.medidas.recusas, id).toEqual([]); expect(m.medidasDosMotores.recusas, id).toEqual([]); expect(m.reparticao.recusas, id).toEqual([]); expect(m.reparticao.avisos, id).toEqual([]);
      expect(medirMovimento(robo, m).recusas, id).toEqual([]);
    }
  });
});
