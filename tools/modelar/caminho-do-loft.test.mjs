/* A régua do caminho do `loft`: a alça que se cruza na curva fechada, a `orientacao` que não é transversal, e o que passa sem aviso.
 * ---
 * defeito: loft cruzado na curva ou com a seção girada pela orientacao que passa calado, ou acusado numa forma certa
 * escopo: [tools/modelar/caminho-do-loft.mjs, tools/modelar/descrever-peca.mjs]
 * camada: rapido
 * teto: 12
 * origem: plano cérebro por etapa e técnica, reflexão das folhas, 2026-12-21
 * prova: tools/modelar/caminho-do-loft.test.mjs, caso "a alça de curva mais fechada que a seção é acusada com a parte e a posição"
 * --- */
import { describe, expect, it } from 'vitest';
import { caminhosDoLoft, lerLoft, textoDoCaminhoDoLoft } from './caminho-do-loft.mjs';
import { descreverPecaReutilizavel } from './descrever-peca.mjs';

/* uma alça em C no plano xy, de raio `raio` e seção de 16 por 8 mm, em metro; `lado` é a largura no plano da curva */
const oval = (u, w) => Array.from({ length: 16 }, (_, k) => [(u / 2000) * Math.cos((k * Math.PI) / 8), (w / 2000) * Math.sin((k * Math.PI) / 8)]);
function alca({ raio, orientacao = [0, 0, 1], contorno = oval(16, 8), trechos = 16 }) {
  const arco = Array.from({ length: trechos + 1 }, (_, k) => { const a = Math.PI * (k / trechos - 0.5); return { pos: [(raio * Math.cos(a)) / 1000, (raio * Math.sin(a)) / 1000, 0], contorno }; });
  const polo = (y) => ({ pos: [-0.0005, y / 1000, 0], raio: 0 });
  return { origemId: 1, lados: 16, ...(orientacao ? { orientacao } : {}), secoes: [polo(-raio), ...arco, polo(raio)] };
}
const receita = (loft) => ({ PARAMS: {}, TOPO: {}, PASSOS: [['loft', loft], ['parte', { nome: 'alca', sel: { origem: { op: 'loft', id: 1 } } }]] });

describe('o caminho do loft', () => {
  it('a alça de curva mais fechada que a seção é acusada com a parte e a posição', () => {
    const achados = caminhosDoLoft(receita(alca({ raio: 3 })));
    expect(achados).toHaveLength(1);
    expect(achados[0]).toMatchObject({ passo: 0, parte: 'alca', tipo: 'cruza' });
    /* o lado de dentro está 1 mm além do centro da curva de raio 3 mm, e volta 2 · 1 · sen(π/32) por trecho */
    expect(achados[0].valor).toBeCloseTo(2 * Math.sin(Math.PI / 32), 3);
    expect(Math.hypot(...achados[0].ponto)).toBeLessThan(9);
    expect(textoDoCaminhoDoLoft(receita(alca({ raio: 3 })))).toMatch(/alca \(passo 0\), entre as seções \d+ e \d+, em \[.*\] mm: o corpo volta 0,2 mm sobre si/);
  });

  it('a mesma alça com raio maior que meia espessura passa, com `orientacao` ou sem ela', () => {
    for (const orientacao of [[0, 0, 1], null]) expect(textoDoCaminhoDoLoft(receita(alca({ raio: 25, orientacao })))).toBe('');
    expect(caminhosDoLoft(receita(alca({ raio: 3, orientacao: null, contorno: oval(16, 16) })))).toHaveLength(1);
  });

  it('a `orientacao` no plano da curva é acusada, mesmo quando nenhuma seção a tem paralela', () => {
    const [achado, ...outros] = caminhosDoLoft(receita(alca({ raio: 25, orientacao: [0, 1, 0], trechos: 15 })));
    expect(outros).toEqual([]);
    expect(achado).toMatchObject({ parte: 'alca', tipo: 'orientacao' });
    expect(achado.valor).toBeLessThan(10);
  });

  it('o anel fechado, a ponta em aresta, a parte cortada depois e o loft que o núcleo recusa', () => {
    const anel = Array.from({ length: 13 }, (_, k) => ({ pos: k === 12 ? [0.05, 0, 0] : [0.05 * Math.cos((k * Math.PI) / 6), 0, 0.05 * Math.sin((k * Math.PI) / 6)], raio: 0.004 }));
    expect(lerLoft({ secoes: anel, orientacao: [0, 1, 0] }).recuo.mm).toBe(0);
    expect(lerLoft({ secoes: anel.map((s) => ({ ...s, raio: 0.06 })), orientacao: [0, 1, 0] }).recuo.mm).toBeGreaterThan(1);
    expect(lerLoft({ lados: 16, secoes: [{ pos: [0, 0, 0], aresta: [[-0.01, 0], [0.01, 0]] }, { pos: [0, 0, 0.02], contorno: oval(16, 8) }, { pos: [0, 0, 0.04], raio: 0 }] }).recuo.mm).toBe(0);
    const cortada = receita(alca({ raio: 3 }));
    cortada.PASSOS.splice(1, 1, ['subtrair', { origemId: 2, solidos: [{ origem: { op: 'loft', id: 1 } }, { alias: 'furo' }] }], ['parte', { nome: 'cortada', sel: { alias: 'corpo' } }]);
    expect(caminhosDoLoft({ ...cortada, ALIASES: [['corpo', { origem: { op: 'subtrair', id: 2 } }]] })[0].parte).toBe('cortada');
    expect(lerLoft({ secoes: [{ pos: [0, 0, 0], raio: 0.01 }] })).toBe(null);
  });

  it('o `descrever` o diz como aviso, sem reprovar', async () => {
    const rodar = (raio) => descreverPecaReutilizavel({ peca: 'alca-de-prova', modulo: { meta: { nome: 'alca' }, ...receita(alca({ raio })), contatos: [] } });
    const cruzada = await rodar(3);
    expect(cruzada.stderr).toMatch(/1 CAMINHO\(S\) DE LOFT A CONFERIR \(aviso; não reprova/);
    const certa = await rodar(25);
    expect(certa.stderr).not.toMatch(/CAMINHO/);
    expect(cruzada.codigo).toBe(certa.codigo);
    expect(certa.codigo).toBe(0);
  });
});
