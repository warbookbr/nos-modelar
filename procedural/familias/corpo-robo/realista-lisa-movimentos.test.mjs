/* A carcaça lisa em movimento: pegar a caixa passa nas medidas, e nenhuma peça que mudou atravessa a vizinha agachada nem pegando a caixa.
 * ---
 * defeito: coxa ou bacia da carcaça lisa que entra na vizinha ou nos dedos ao agachar ou pegar, e movimento que passa a ser recusado com ela
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: a carcaça lisa pedida pela pessoa em 2026-12-31, no plano do robô humanoide; saiu de `realista-lisa.test.mjs`, que passava do teto com vários testes ao mesmo tempo
 * prova: procedural/familias/corpo-robo/realista-lisa-movimentos.test.mjs, a coxa 4 mm para dentro como defeito
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mover } from './realista-solidos.js';
import { contatoDoRealista, medirRealista, montarRealista } from './realista.js';

const ficha = JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8'));
const robo = montarRealista(ficha, { carcaca: 'lisa' }), placas = montarRealista(ficha);
const com = (nome, d) => robo.blocos.map((q) => (q.nome === nome ? { ...q, ...mover(q, d) } : q));
/* as do peito ficam em `realista-lisa-peito.test.mjs`, e as da cabeça, em `realista-lisa-cabeca.test.mjs` */
const DO_PEITO = /^(miolo-do-peito|peito|costas|gola|colar-do-ombro|(painel|tomadas|luzes)-do-flanco|tampas-das-tomadas|saida-de-ar|(vao|tampa|puxador|luz)-da-bateria|moldura-do-sensor|sensor-do-peito)(\.[ED])?$/;
/* as peças que mudaram e as que chegam perto delas; o robô inteiro se mede por `npm run robo -- realista medir --carcaca=lisa` */
const novas = new Set(robo.blocos.map((q) => q.nome)), antigas = new Map(placas.blocos.map((q) => [q.nome, JSON.stringify(q.vertices)]));
const mudou = new Set([...novas].filter((n) => !DO_PEITO.test(n) && antigas.get(n) !== JSON.stringify(robo.blocos.find((q) => q.nome === n).vertices)));
const daRegiao = (pecas) => pecas.filter((q) => (mudou.has(q.nome) && !/^(cabeca|pescoco)$/.test(q.osso)) || /^(canela|bacia|quadril-inclinar|mao|(indicador|medio|anelar|minimo|polegar)-\d)(\.[ED])?$/.test(q.osso));

describe('a carcaça lisa em movimento', () => {
  it('pegar passa nas medidas, e nem nele nem ao agachar uma peça entra noutra, e a coxa 4 mm para dentro bate', () => {
    /* o pegar é o que deixa o peso mais perto da borda dos pés */
    expect(medirRealista(robo, robo.movimentos.find((m) => m.id === 'pegar')).recusas).toEqual([]);
    expect(contatoDoRealista(robo, { quadros: 3, parte: [1, 3], movimentos: ['agachar', 'pegar'], pecas: daRegiao(robo.blocos) })).toEqual([]);
    expect(contatoDoRealista(robo, { quadros: 1, movimentos: ['parado'], pecas: daRegiao(com('quadril.E', [-4, 0, 0])) }).flatMap((x) => [x.a, x.b])).toContain('quadril.E');
  });
});
