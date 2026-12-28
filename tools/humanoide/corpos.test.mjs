/* Os três corpos de prova gravados: são os que o gerador faz, passam no contrato, a pele perguntada por lugar fica a até 1 mm da malha do gerador, o lado
 * direito é o espelho do esquerdo, cada resposta está na parte pedida e alguns pontos conferem com os escritos aqui.
 * ---
 * defeito: corpo gravado que ficou para trás ou que muda entre máquinas, lugar que responde longe da pele, do lado trocado ou em outra parte, formato que passa a ler a família
 * escopo: [tools/humanoide/, procedural/humanoide/, tools/fixtures/humanoide/, procedural/familias/corpo/, tools/corpo/, modulos/movimento/, procedural/movimentos/]
 * camada: rapido
 * teto: 30
 * origem: plano do contrato da pessoa, fatia 1, gates 3 e 7, e revisão adversária de 2026-12-26
 * prova: tools/humanoide/corpos.test.mjs, casos "acusa"
 * --- */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { direcoesDoTrecho, sha256DoEsqueleto } from '../../procedural/humanoide/esqueleto.js';
import { LUGARES, perguntarLugar } from '../../procedural/humanoide/lugar.js';
import { validarSuperficie } from '../../procedural/humanoide/superficie.js';
import { cruz, escalar, menos, soma, tamanho, unitario, vezes } from '../../modulos/movimento/src/vetor.js';
import { TRECHOS, malhaDoGerador } from './corpo-de-hoje.mjs';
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
const sorteados = () => { let x = 7; const r = () => (x = (x * 48271) % 2147483647) / 2147483647; return Array.from({ length: 30 }, (_, i) => ({ formato: 'modelar.lugar@1', nome: `sorteado-${i}`, mergulho: 0, em: Math.round((0.15 + 0.7 * r()) * 1000) / 1000, osso: ['torax', 'lombar', 'coxa.E', 'canela.D', 'braco.E', 'antebraco.D'][i % 6], volta: [-1, 1][i % 2] * Math.round(30 * r()) })); };
function medir(s, malha) {
  return [...LUGARES, ...sorteados()].map((q) => {
    const r = perguntarLugar(s, esqueleto, q); const { de, ate } = s.trechos[q.osso];
    const v = menos(r.ponto, soma(de, vezes(menos(ate, de), q.em)));
    return { nome: q.nome, longe: ateAMalha(r.ponto, malha), fora: q.mergulho ? 0 : Math.abs(escalar(v, unitario(menos(ate, de)))) };
  });
}
const pior = (l, c) => Math.max(...l.map((x) => x[c]));

/* escritos à mão a partir do corpo do meio: se o raio, o lado ou o trecho mudarem de regra, estes não acompanham */
const ESPERADOS = {
  gola: [0, 1509.9, 52], 'cava.E': [178.5, 1389.3, 0], 'punho.D': [-578.5, 1095.5, 0], 'joelho.E': [95, 504.4, 64.3], 'barra-da-calca.D': [-147, 114, 0.3],
  'bolso-de-tras.D': [-64.5, 919, -111.7], mochila: [0, 1360, -110], 'entre-as-pernas': [0, 876.2, 0],
};
/* o osso que tem de pesar mais em cada lugar */
const PARTES = { gola: 'pescoco', cava: 'meio-braco', 'barra-da-manga': 'braco', punho: 'antebraco', cintura: 'lombar', cos: 'quadril', 'barra-da-camisa': 'lombar', virilha: 'quadril', joelho: 'canela', 'barra-da-calca': 'canela', tornozelo: 'canela', 'bolso-do-peito': 'torax', 'bolso-da-frente': 'quadril', 'bolso-de-tras': 'quadril', mochila: 'torax', cinto: 'lombar', capacete: 'cabeca', 'entre-as-pernas': 'quadril' };
function conferirRespostas(s) {
  const r = Object.fromEntries(LUGARES.map((q) => [q.nome, perguntarLugar(s, esqueleto, q)])); const falhas = [];
  for (const [nome, a] of Object.entries(r)) {
    const [base, lado] = nome.split('.');
    if (a.osso.split('.')[0] !== PARTES[base]) falhas.push(`${nome}: pesa em ${a.osso}`);
    if (lado && !(a.ponto[0] * (lado === 'E' ? 1 : -1) > 0 && (a.osso.split('.')[1] ?? lado) === lado)) falhas.push(`${nome}: do lado errado, x=${a.ponto[0]}`);
    if (lado === 'E') { const d = r[`${base}.D`].ponto; if (tamanho(menos(a.ponto, [-d[0], d[1], d[2]])) > 0.01) falhas.push(`${base}: o direito não é o espelho do esquerdo`); }
  }
  for (const [nome, p] of Object.entries(ESPERADOS)) if (tamanho(menos(r[nome].ponto, p)) > 1) falhas.push(`${nome}: ${r[nome].ponto.map((x) => x.toFixed(1))} no lugar de ${p}`);
  return falhas;
}

describe('os corpos de prova', () => {
  it('passam no contrato e publicam os lugares nomeados', () => {
    expect(LUGARES.length).toBeGreaterThanOrEqual(20);
    for (const { s } of corpos) { validarSuperficie(s, esqueleto); expect(s.lugares.map((q) => q.nome)).toEqual(LUGARES.map((q) => q.nome)); expect(s.cantos).toHaveLength(s.faces.length); expect(s.trechos).toEqual(TRECHOS); }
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
  it('respondem na parte pedida, o direito espelhado no esquerdo, nos pontos escritos', () => {
    expect(conferirRespostas(corpos[1].s)).toEqual([]);
  });
  it('acusa o lado direito trocado', () => {
    const s = corpos[1].s; const trocados = Object.fromEntries(Object.entries(s.trechos).map(([n, t]) => [n, n.endsWith('.D') ? { ...t, frente: t.frente.map((x) => -x) } : t]));
    let falhas; try { falhas = conferirRespostas({ ...s, trechos: trocados }); } catch (e) { falhas = [e.message]; }
    expect(falhas.length).toBeGreaterThan(0);
  });
  it('acusa a resposta em outra parte e recusa o raio que só entra no corpo', () => {
    const s = corpos[1].s;
    expect(() => conferirRespostas({ ...s, pesos: s.pesos.map(() => [['torax', 1]]) })).toThrow(/outra parte/);
    for (const { s: c } of corpos) expect(() => perguntarLugar(c, esqueleto, { formato: 'modelar.lugar@1', nome: 'x', osso: 'mao.E', em: 1, volta: -90, mergulho: 0 })).toThrow(/fora do corpo/);
  });
  it('têm o lado do .D espelhado no do .E em todo osso com par', () => {
    for (const nome of Object.keys(TRECHOS).filter((n) => n.endsWith('.E'))) {
      const E = direcoesDoTrecho(nome, TRECHOS[nome]), D = direcoesDoTrecho(nome.replace(/E$/, 'D'), TRECHOS[nome.replace(/E$/, 'D')]);
      for (const k of ['eixo', 'frente', 'lado']) [0, 1, 2].forEach((e) => expect(D[k][e], `${nome} ${k}`).toBeCloseTo(e ? E[k][e] : -E[k][e], 5));
    }
  });
  it('não mudam de eixo quando o esqueleto ganha mandíbula, polegar ou vértebra', () => {
    const mais = structuredClone(esqueleto); const trechos = structuredClone(corpos[1].s.trechos);
    for (const [nome, pai, pivo] of [['mandibula', 'cabeca', [0, 1.62, 0.05]], ['polegar.E', 'mao.E', [0.6, 1.04, 0.03]], ['dorso', 'lombar', [0, 1.13, 0]]]) {
      mais.ossos.splice(mais.ossos.findIndex((o) => o.nome === pai) + 1, 0, { nome, pai, pivo });
      const de = pivo.map((x) => x * 1000); trechos[nome] = { de, ate: [de[0], de[1] + 50, de[2]], frente: [0, 0, 1] };
    }
    const s = { ...corpos[1].s, trechos, esqueletoSha256: sha256DoEsqueleto(mais) }; validarSuperficie(s, mais);
    for (const q of LUGARES) expect(perguntarLugar(s, mais, q).ponto).toEqual(perguntarLugar(corpos[1].s, esqueleto, q).ponto);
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
    expect(quemLe('tools/humanoide')).toEqual(['corpo-de-hoje.mjs', 'ficha-de-hoje.mjs']);
  });
});
