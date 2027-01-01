/* O contato das mãos com a caixa do pegar: o caso bom encosta sem entrar, a mão solta não encosta as pontas e a caixa 8 mm mais larga entra nas palmas.
 * ---
 * defeito: mão que não fecha na caixa do pegar ou caixa que entra na palma
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: o nível realista do plano do robô humanoide, quarta montagem
 * prova: procedural/familias/corpo-robo/realista-bracos.test.mjs, os casos "acha a mão que não fecha" e "acha a caixa que entra na palma"
 * --- */
import { describe, expect, it } from 'vitest';
import { carregarFicha } from '../../../tools/corpo-robo/postura.mjs';
import { atende, contatoDasMaos } from './realista-bracos-contato.js';
import { comMaoRelaxada, montarRealista } from './realista.js';

const robo = montarRealista(carregarFicha('realista'), { carcaca: 'placas' }), pegar = robo.movimentos.find((m) => m.id === 'pegar');

describe('o contato das mãos do realista', () => {
  it('no pegar, a palma, três pontas e o polegar encostam sem entrar', () => {
    for (const mao of Object.values(contatoDasMaos(robo, pegar, { instantes: 4 }))) expect(atende(mao)).toMatchObject({ palma: true, pontas: true, polegar: true, entrada: true });
  });
  it('acha a mão que não fecha', () => {
    const clipe = comMaoRelaxada(pegar.clipe, robo.motores), { E } = contatoDasMaos(robo, pegar, { clipe, instantes: 2 });
    expect(atende(E).pontas && atende(E).polegar).toBe(false);
  });
  it('acha a caixa que entra na palma', () => {
    const { E } = contatoDasMaos(robo, pegar, { objeto: (o) => ({ ...o, tamanho: [o.tamanho[0] + 8, o.tamanho[1], o.tamanho[2]] }), instantes: 2 });
    expect(E.entrada).toBeGreaterThan(2);
  });
});
