/* Os três corpos de prova gravados: são os que o gerador faz, passam no contrato, e a pele perguntada por lugar fica a até 1 mm da malha do gerador.
 * ---
 * defeito: corpo gravado que ficou para trás ou que muda entre máquinas, lugar que responde longe da pele ou em direção trocada, formato que passa a ler a família
 * escopo: [tools/humanoide/, procedural/humanoide/, tools/fixtures/humanoide/, procedural/familias/corpo/]
 * camada: rapido
 * teto: 30
 * origem: plano do contrato da pessoa, fatia 1, gates 3 e 7, 2026-12-26
 * prova: tools/humanoide/corpos.test.mjs, caso "acusa o corpo gravado 3 mm mais gordo"
 * --- */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { direcoesDoOsso } from '../../procedural/humanoide/esqueleto.js';
import { LUGARES, perguntarLugar } from '../../procedural/humanoide/lugar.js';
import { validarSuperficie } from '../../procedural/humanoide/superficie.js';
import { cruz, escalar, menos, soma, tamanho, unitario, vezes } from '../../modulos/movimento/src/vetor.js';
import { malhaDoGerador } from './corpo-de-hoje.mjs';
import { LARGURAS, PASTA, diferencas, fichaDoCorpo } from './corpos.mjs';

const ler = (n) => JSON.parse(readFileSync(join(PASTA, n), 'utf8'));
const esqueleto = ler('esqueleto.json');
const corpos = Object.keys(LARGURAS).map((id) => ({ id, s: ler(`${id}.json`), malha: malhaDoGerador(fichaDoCorpo(id)) }));

/* a distância do ponto à malha, por conta própria do teste: o pé da perpendicular em cada face, ou o ponto mais perto de cada aresta */
function ateAMalha(p, { vertices: V, faces }) {
  let menor = Infinity;
  for (const f of faces) {
    const [a, b, c] = f.map((v) => V[v]); const n = unitario(cruz(menos(b, a), menos(c, a))); const h = escalar(menos(p, a), n); const pe = menos(p, vezes(n, h));
    if ([[a, b], [b, c], [c, a]].every(([x, y]) => escalar(cruz(menos(y, x), menos(pe, x)), n) >= 0)) { menor = Math.min(menor, Math.abs(h)); continue; }
    for (const [x, y] of [[a, b], [b, c], [c, a]]) { const d = menos(y, x); const u = Math.min(1, Math.max(0, escalar(menos(p, x), d) / escalar(d, d))); menor = Math.min(menor, tamanho(menos(p, soma(x, vezes(d, u))))); }
  }
  return menor;
}
/* os nomeados e, fora deles, outros em alturas e direções que ninguém fixou */
const sorteados = () => { let x = 7; const r = () => (x = (x * 48271) % 2147483647) / 2147483647; return Array.from({ length: 30 }, (_, i) => ({ ...LUGARES[i % LUGARES.length], nome: `sorteado-${i}`, em: Math.round((0.15 + 0.7 * r()) * 1000) / 1000, osso: ['torax', 'lombar', 'coxa.E', 'canela.D', 'braco.E', 'antebraco.D'][i % 6], volta: Math.round(360 * r() - 180) })); };
function medir(s, malha) {
  return [...LUGARES, ...sorteados()].map((q) => {
    const r = perguntarLugar(s, esqueleto, q); const { de, ate, eixo } = direcoesDoOsso(esqueleto, q.osso);
    const origem = soma(de, vezes(menos(ate, de), q.em)); const v = menos(r.ponto, origem);
    return { nome: q.nome, longe: ateAMalha(r.ponto, malha), fora: Math.abs(escalar(v, eixo)) };
  });
}
const pior = (l, c) => Math.max(...l.map((x) => x[c]));

describe('os corpos de prova', () => {
  it('passam no contrato e publicam os lugares nomeados', () => {
    expect(LUGARES.length).toBeGreaterThanOrEqual(20);
    for (const { s } of corpos) { validarSuperficie(s, esqueleto); expect(s.lugares.map((q) => q.nome)).toEqual(LUGARES.map((q) => q.nome)); expect(s.cantos).toHaveLength(s.faces.length); }
  });
  it.each(Object.keys(LARGURAS))('em %s a pele de cada lugar fica a até 1 mm da malha do gerador, na altura pedida', (id) => {
    const { s, malha } = corpos.find((c) => c.id === id); const l = medir(s, malha);
    expect(pior(l, 'longe'), JSON.stringify(l.filter((x) => x.longe > 1))).toBeLessThan(1);
    expect(pior(l, 'fora')).toBeLessThan(0.01);
  });
  it('acusa o corpo gravado 3 mm mais gordo', () => {
    const { s, malha } = corpos[1];
    const gordo = { ...s, vertices: s.vertices.map((p, v) => p.map((x, e) => x + 3 * s.normais[v][e])) };
    expect(pior(medir(gordo, malha), 'longe')).toBeGreaterThan(1);
  });
  it('alargam do primeiro ao terceiro', () => {
    const cintura = corpos.map(({ s }) => perguntarLugar(s, esqueleto, 'cintura').ponto[2]);
    expect(cintura[0]).toBeLessThan(cintura[1]); expect(cintura[1]).toBeLessThan(cintura[2]);
  });
  it('são, byte a byte, os que o gerador faz agora', () => {
    expect(diferencas()).toEqual([]);
  });
  it('só o adaptador lê a família do corpo, e os formatos não leem nenhuma', () => {
    const quemLe = (pasta) => readdirSync(pasta, { recursive: true }).filter((n) => /\.(m?js)$/.test(n) && !n.endsWith('.test.mjs')).filter((n) => /from '[^']*familias\//.test(readFileSync(join(pasta, n), 'utf8')));
    expect(quemLe('procedural/humanoide')).toEqual([]);
    expect(quemLe('tools/humanoide')).toEqual(['corpo-de-hoje.mjs']);
  });
});
