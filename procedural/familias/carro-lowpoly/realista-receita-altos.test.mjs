/* A receita do carro realista inteiro, feita só com a tabela, nos perfis alto e grande: as partes, os materiais, os contatos e as formas que ela
   declara são os da malha.
 * ---
 * defeito: parte sem material ou fora do plano, contato e forma declarados que a malha desmente, peça atravessada, ou triângulos acima do teto
 * escopo: [procedural/familias/carro-lowpoly/realista-montagem.js, procedural/familias/carro-lowpoly/realista-pedido.js, procedural/familias/carro-lowpoly/provas-do-realista.mjs]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-28 os cinco perfis saíram do teste da superfície, que levava 233 s, para o CI repartir
 * prova: procedural/familias/carro-lowpoly/realista-receita-altos.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { receitaDesmentida } from './provas-do-realista.mjs';

describe('a receita do carro realista inteiro', () => {
  it.each(['alto', 'grande'])('no perfil %s diz as partes, os materiais, os contatos e as formas que a malha tem', (perfil) => {
    expect(receitaDesmentida({ perfil })).toEqual([]);
  }, 200_000);
});
