/* As quatro portas do carro realista passam na régua de articulação da montagem, a mesma das outras peças que abrem: cada uma no curso inteiro, com passo
   fino perto do fechado, e todas abertas juntas. A dobradiça torta que ela reprova está em `realista-portas.test.mjs`.
 * ---
 * defeito: porta que a conferência da família aceita e a régua de contato da montagem recusa, no curso dela ou com as outras abertas
 * escopo: [procedural/familias/carro-lowpoly/realista-articulacao.js, procedural/familias/carro-lowpoly/realista-portas.js]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-29 saiu de `realista-portas.test.mjs`, que levava 549 s, para o CI repartir
 * prova: procedural/familias/carro-lowpoly/realista-portas-articulacao.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { conferirAberturasSimultaneas, conferirArticulacao } from '../../../src/autoria/conferir-articulacao.js';
import { carroRealistaDe } from './index.js';
import { articulacoesDasPortas } from './realista-articulacao.js';

const BASE = { construcao: 'portas', farol: 'regua' };
it('as quatro articulações correm livres na régua de contato da montagem, com passo fino perto do fechado, e abertas juntas', () => {
  const carro = carroRealistaDe(BASE);
  for (const opcoes of [{ passos: 17 }, { passos: 12, ate: 3 }]) {
    const { montagem, articulacoes } = articulacoesDasPortas(carro, opcoes);
    expect(articulacoes).toHaveLength(4);
    for (const a of articulacoes) expect(conferirArticulacao(montagem, a).recusa, a.id).toEqual([]);
    if (!opcoes.ate) expect(conferirAberturasSimultaneas(montagem, articulacoes).recusa).toEqual([]);
  }
}, 600_000);
