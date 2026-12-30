/* As quatro conferências que a medida dos movimentos não faz no robô realista, cada uma com o defeito plantado: junta fora da pose, curso do pescoço, casca solta no próprio osso e vão nas emendas.
 * ---
 * defeito: peça que passa a entrar noutra com a junta 3 graus fora da pose ou no curso do pescoço e da cabeça, peça que não se prende a nada no próprio osso ou emenda que deixa ver através do robô
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: o nível realista do plano do robô humanoide, pedido em 2026-12-29
 * prova: procedural/familias/corpo-robo/realista-conferencia.test.mjs, os quatro casos, cada um com o defeito que ele acha
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mover } from './realista-solidos.js';
import { contatoComFolga, contatoNoCursoDoPescoco, pecasSoltas, vaosNasEmendas } from './realista-conferencia.js';
import { montarRealista } from './realista.js';

const ficha = JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8'));
const robo = montarRealista(ficha);
const com = (nome, d) => robo.blocos.map((q) => (q.nome === nome ? { ...q, ...mover(q, d) } : q));

describe('as conferências do robô realista', () => {
  it('nenhuma casca fica solta na cabeça, e o mancal do eixo afastado 60 mm é achado', () => {
    const cabeca = robo.blocos.filter((q) => q.osso === 'cabeca');
    expect(pecasSoltas(cabeca)).toEqual([]);
    const achadas = pecasSoltas(com('mancais-da-cabeca', [0, 0, 60]).filter((q) => q.osso === 'cabeca'));
    expect(achadas.map((x) => x.peca)).toContain('mancais-da-cabeca');
  });

  it('a cintura e os ombros não deixam ver através, e sem a saia da cintura a fresta aparece', () => {
    const vazados = (pecas) => Object.fromEntries(vaosNasEmendas(robo, { pecas }).map((v) => [v.nome, v.vazados]));
    const bom = vazados(robo.blocos);
    expect(bom.cintura).toBeLessThan(10);
    expect(bom.ombro).toBe(0);
    expect(bom['quadril']).toBeLessThan(10);
    expect(vazados(robo.blocos.filter((q) => q.nome !== 'saia-da-cintura')).cintura).toBeGreaterThan(100);
  });

  it('o pescoço e a cabeça vão de um limite ao outro sem bater, e a moldura do rosto 14 mm mais baixa bate', () => {
    expect(contatoNoCursoDoPescoco(robo, { passo: 15 })).toEqual([]);
    expect(contatoNoCursoDoPescoco(robo, { passo: 15, pecas: com('moldura-de-fora', [0, -14, 0]) }).map((x) => x.a)).toContain('moldura-de-fora');
  });

  it('o pé 3 graus para o lado na virada não bate em nada, e o colar 2 mm mais alto bate', () => {
    const pe = (pecas) => contatoComFolga(robo, { juntas: ['pe.E'], poses: [['virar', 0.7]], pecas });
    expect(pe(robo.blocos)).toEqual([]);
    expect(pe(com('colar-do-pe.E', [0, 3, 0])).map((x) => x.a)).toContain('colar-do-pe.E');
  });
});
