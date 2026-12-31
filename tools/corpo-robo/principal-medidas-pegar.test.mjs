/* As medidas dos movimentos sobre as peças do nível principal, ao pegar e ao virar: as que o realista atende, o nível também atende.
 * ---
 * defeito: peso fora dos pés, palma longe da caixa ou medidor fora da altura com as peças do nível
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: o nível principal do robô humanoide, aprovado pela pessoa em 2026-12-30; repartido por movimento para cada arquivo ficar abaixo do teto
 * prova: tools/corpo-robo/principal-medidas-pegar.test.mjs, caso "a mão 10 mm para fora da caixa é recusada"
 * --- */
import { describe, expect, it } from 'vitest';
import { montarNivelPrincipal } from '../../procedural/familias/corpo-robo/realista-nivel-principal.js';
import { medirRealista } from '../../procedural/familias/corpo-robo/realista.js';
import { carregarFicha } from './postura.mjs';

const robo = montarNivelPrincipal(carregarFicha('realista'));
const recusas = (ids, r = robo) => ids.flatMap((id) => medirRealista(r, r.movimentos.find((m) => m.id === id)).recusas);

describe('as medidas do nível principal, ao pegar e ao virar', () => {
  it('não têm recusa', () => {
    expect(recusas(['pegar', 'virar'])).toEqual([]);
  });

  it('a mão 10 mm para fora da caixa é recusada', () => {
    const blocos = robo.blocos.map((q) => (q.nome === 'mao.E' ? { ...q, vertices: q.vertices.map(([x, y, z]) => [x + 10, y, z]) } : q));
    expect(recusas(['pegar'], { ...robo, blocos })).toContain('palma');
  });
});
