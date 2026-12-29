/* A base 2 do corpo sai do construtor byte a byte igual à construção de que veio, fechada, dentro dos tetos, e o ponto de troca funciona.
 * ---
 * defeito: dado ou peso de junta mudado sem querer, a prega do joelho ou do cotovelo deixando a pele de um lado entrar na do outro, malha com furo, ponto com mais ossos que o limite, versão acima do teto de triângulos, troca de forma que não chega à malha
 * escopo: [procedural/familias/corpo/base-2/, tools/corpo/base-2.mjs]
 * camada: lento
 * teto: 30
 * origem: plano de corpo por nível, fatia 10; a construção só existia em pasta sem versão, 2026-12-29
 * prova: procedural/familias/corpo/base-2.test.mjs, casos "acusa o peso de junta mudado", "acusa o furo" e "acusa a prega sem o encosto"
 * --- */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PASTA_DA_BASE_2, NOMES_DA_BASE_2, lerBase2, textoDaBase2 } from '../../../tools/corpo/base-2.mjs';
import { lerArgumentos } from '../../../tools/corpo/corpo.mjs';
import { lerVersao } from '../../../tools/corpo/comparacao.mjs';
import { deformar, posturaDosGiros, prepararEsqueleto } from './medidas.js';
import { DOBRAS } from './base-2/pesos/contato.js';
import { FLANCO } from './base-2/pesos/tronco.js';
import { PARTES, VERSOES_DA_BASE_2, partesDosPontos } from './base-2/index.js';

/* o sha256 de cada corpo da construção de origem, gravado por `tools/corpo/base-2-dados.mjs` */
const ORIGEM = JSON.parse(readFileSync(new URL('origem.json', PASTA_DA_BASE_2), 'utf8'));
const sha = (corpo) => createHash('sha256').update(textoDaBase2(corpo)).digest('hex');
/* cada aresta em duas faces, uma em cada sentido */
function arestasSoltas(faces) {
  const sentidos = new Map(); for (const f of faces) f.forEach((a, i) => { const k = `${a}_${f[(i + 1) % 3]}`; sentidos.set(k, (sentidos.get(k) ?? 0) + 1); });
  return [...sentidos].filter(([k, n]) => n !== 1 || sentidos.get(k.split('_').reverse().join('_')) !== 1).length;
}

/* quanto a pele de dentro de uma dobra a 130 graus passa, em média, do plano do meio para o lado do outro osso, em mm. A zona é escrita aqui, e não lida do gerador */
function passaDoPlano({ esqueleto, malha }, { osso, o, acima, baixo, dentro }) {
  const V = deformar(malha, prepararEsqueleto(esqueleto), posturaDosGiros(prepararEsqueleto(esqueleto), { [osso]: { flexao: 130 } }));
  const ponto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], menos = (a, b) => a.map((x, e) => x - b[e]), u = menos(acima, baixo), plano = u.map((x) => x / Math.hypot(...u));
  const fora = malha.vertices.flatMap((p, v) => { const r = menos(p, o); if (p[0] < 0 || Math.hypot(...r) > 110 || ponto(r, dentro) < 15) return []; return [Math.max(0, -Math.sign(ponto(r, acima)) * ponto(menos(V[v], o), plano))]; });
  return fora.reduce((a, b) => a + b, 0) / fora.length;
}
const R = Math.SQRT1_2, S = Math.sin((130 * Math.PI) / 180), C = Math.cos((130 * Math.PI) / 180);
/* `baixo` é o sentido do osso de baixo já dobrado: no joelho vai para trás, no cotovelo para a frente */
const PREGA = { joelho: { osso: 'canela.E', o: [92, 505, 6], acima: [0, 1, 0], baixo: [0, -C, -S], dentro: [0, 0, -1] }, cotovelo: { osso: 'antebraco.E', o: [395, 1245, 0], acima: [-R, R, 0], baixo: [R * C, -R * C, S], dentro: [0, 0, 1] } };

const corpos = Object.fromEntries(NOMES_DA_BASE_2.map((n) => [n, lerBase2(n)]));

describe('a base 2 do corpo', () => {
  it.each(NOMES_DA_BASE_2)('%s é o corpo de origem, fechado, com os ossos e os triângulos no limite', (nome) => {
    const { esqueleto, malha } = corpos[nome], versao = nome.replace('base2-', ''), teto = VERSOES_DA_BASE_2[versao], ossos = new Set(esqueleto.ossos.map((o) => o.nome));
    expect(sha({ esqueleto, malha })).toBe(ORIGEM[versao]);
    expect(arestasSoltas(malha.faces)).toBe(0);
    expect(malha.faces.length).toBeLessThanOrEqual(teto.triangulos);
    expect(Math.max(...malha.pesos.map((w) => w.size))).toBeLessThanOrEqual(teto.ossosPorPonto);
    expect(malha.pesos.filter((w) => Math.abs([...w.values()].reduce((a, b) => a + b, 0) - 1) > 1e-3 || [...w.keys()].some((o) => !ossos.has(o)))).toHaveLength(0);
    expect(new Set(partesDosPontos(malha))).toEqual(new Set(PARTES));
  });

  it('acusa o furo', () => expect(arestasSoltas(corpos['base2-leve'].malha.faces.slice(1))).toBe(3));

  it('acusa o peso de junta mudado', () => {
    const antes = FLANCO.quanto; FLANCO.quanto = 0.45;
    try { expect(sha(lerBase2('base2-alto'))).not.toBe(ORIGEM.alto); } finally { FLANCO.quanto = antes; }
  });

  it.each([['joelho', 7], ['cotovelo', 5]])('a prega do %s encosta sem atravessar', (junta, teto) => expect(passaDoPlano(corpos['base2-alto'], PREGA[junta])).toBeLessThan(teto));

  it.each([['joelho', 7], ['cotovelo', 5]])('acusa a prega sem o encosto: %s', (junta, teto) => {
    const onde = DOBRAS[junta].onde; DOBRAS[junta].onde = () => false;
    try { expect(passaDoPlano(lerBase2('base2-alto'), PREGA[junta])).toBeGreaterThan(teto); } finally { DOBRAS[junta].onde = onde; }
  });

  it('troca a forma parada e os pesos sem mexer no resto', () => {
    const { malha } = corpos['base2-leve'], posicoes = malha.vertices.map(([x, y, z], i) => (i ? [x, y, z] : [x, y + 1, z]));
    const nova = lerBase2('base2-leve', { posicoes, pesar: (m) => m.pesos.map(() => new Map([['quadril', 1]])) }).malha;
    expect(nova.vertices[0][1]).toBe(malha.vertices[0][1] + 1); expect(nova.faces).toEqual(malha.faces); expect(nova.normais).toBeUndefined();
    expect(nova.pesos.every((w) => w.get('quadril') === 1)).toBe(true);
    expect(() => lerBase2('base2-leve', { posicoes: posicoes.slice(1) })).toThrow(/posicoes pede/);
  });

  it('os três entram no comando do corpo pelo nome', () => {
    for (const nome of NOMES_DA_BASE_2) {
      for (const comando of ['medir', 'imagens', 'exportar']) expect(lerArgumentos([comando, nome]).quais).toEqual([nome]);
      expect(Object.keys(lerVersao(nome).malhas)).toEqual(['perto']);
    }
    expect(lerArgumentos(['exportar']).quais.filter((q) => q.startsWith('base2'))).toEqual([]);
  });
});
