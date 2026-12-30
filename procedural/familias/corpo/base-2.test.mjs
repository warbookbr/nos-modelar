/* A base 2 do corpo sai do construtor byte a byte igual à construção de que veio, fechada, dentro dos tetos, e o ponto de troca funciona.
 * ---
 * defeito: dado ou peso de junta mudado sem querer, a prega do joelho ou do cotovelo deixando a pele de um lado entrar na do outro, malha com furo, ponto com mais ossos que o limite, versão acima do teto de triângulos, troca de forma que não chega à malha
 * escopo: [procedural/familias/corpo/base-2/, tools/corpo/base-2.mjs, tools/corpo/base-2-forma.mjs]
 * camada: lento
 * teto: 30
 * origem: plano de corpo por nível, fatia 10; a construção só existia em pasta sem versão, e a forma nova pedia as três por um comando, 2026-12-29
 * prova: procedural/familias/corpo/base-2.test.mjs, casos "acusa o peso de junta mudado", "acusa o furo" e "acusa a prega sem o encosto"
 * --- */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PASTA_DA_BASE_2, NOMES_DA_BASE_2, dadosDaBase2, lerBase2, textoDaBase2, nomeDeArquivo } from '../../../tools/corpo/base-2.mjs';
import { proporcaoDe } from '../../../tools/corpo/proporcao.mjs';
import { lerArgumentos } from '../../../tools/corpo/corpo.mjs';
import { lerVersao } from '../../../tools/corpo/comparacao.mjs';
import { deformar, posturaDosGiros, prepararEsqueleto } from './medidas.js';
import { DOBRAS } from './base-2/pesos/contato.js';
import { FLANCO } from './base-2/pesos/tronco.js';
import { PARTES, VERSOES_DA_BASE_2, partesDosPontos } from './base-2/index.js';
import { decodificar } from './base-2/codec.js';
import { altaNova, levarAForma, normaisDaPele, pousar } from './base-2/forma.js';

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

  it('o seletor da compleição chega aos comandos, ao nome do arquivo e ao alvo da proporção', () => {
    for (const comando of ['medir', 'imagens', 'exportar']) expect(lerArgumentos([comando, 'base2-leve:gordura=0.5,musculo=0.3']).quais).toEqual(['base2-leve:gordura=0.5,musculo=0.3']);
    expect(lerArgumentos(['juri', 'base2-alto', 'base2-alto:pesado']).quais).toHaveLength(2);
    expect(() => lerArgumentos(['medir', 'base2-alto:gordura=2'])).toThrow(/campo 'gordura'/);
    expect(nomeDeArquivo('base2-leve:gordura=0.5,musculo=0.3')).toBe('base2-leve-gordura0.5-musculo0.3');
    expect(proporcaoDe('base2-alto:forte')[0].compleicao).toBe('forte');
  });

  it('os três entram no comando do corpo pelo nome', () => {
    for (const nome of NOMES_DA_BASE_2) {
      for (const comando of ['medir', 'imagens', 'exportar']) expect(lerArgumentos([comando, nome]).quais).toEqual([nome]);
      expect(Object.keys(lerVersao(nome).malhas)).toEqual(['perto']);
    }
    expect(lerArgumentos(['exportar']).quais.filter((q) => q.startsWith('base2'))).toEqual([]);
  });
});

describe('a forma nova da alta levada às três versões', () => {
  const gravada = Object.fromEntries(['alto', 'medio', 'leve'].map((v) => [v, decodificar(dadosDaBase2(`base2-${v}`))]));
  /* uma deformação lisa, que não é deslocamento igual para todos */
  const mudar = ([x, y, z]) => [x * 1.05, y + 0.01 * Math.abs(x), z * 1.04];
  const nova = { ...gravada.alto, vertices: gravada.alto.vertices.map(mudar) };
  /* quanto muda, em média, a distância dos pontos à pele */
  const folga = (malha, pele, outra, outraPele) => {
    const de = (m, p) => pousar(m.vertices, normaisDaPele(m.vertices, m.faces), p.vertices, p.faces).map((o) => o.longe);
    const a = de(malha, pele), b = de(outra, outraPele);
    return a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0) / a.length;
  };

  it('a mesma forma não muda nada', () => {
    for (const v of ['medio', 'leve']) expect(levarAForma(gravada[v], gravada.alto, gravada.alto)).toEqual(gravada[v]);
  });

  it.each(['medio', 'leve'])('a %s acompanha a pele nova com a folga de antes, e acusa a que não andou', (v) => {
    const levada = levarAForma(gravada[v], gravada.alto, nova);
    expect(folga(gravada[v], gravada.alto, levada, nova)).toBeLessThan(0.6);
    expect(folga(gravada[v], gravada.alto, gravada[v], nova)).toBeGreaterThan(1.5);
    expect(levada.faces).toEqual(gravada[v].faces);
    expect(levada.pesos).toEqual(gravada[v].pesos);
  });

  it('o ponto no meio de uma aresta partida recebe a média das pontas, e o solto é recusado', () => {
    const alto = gravada.alto, [a, b] = alto.faces[0], n = alto.vertices.length;
    const meio = alto.vertices[a].map((x, e) => (x + alto.vertices[b][e]) / 2);
    const faces = [], normais = [], zonas = [], vincos = [];
    alto.faces.forEach((f, i) => {
      const k = f.findIndex((x, j) => [a, b].includes(x) && [a, b].includes(f[(j + 1) % 3]));
      const partes = k < 0 ? [[0, 1, 2]] : [[k, 3, (k + 2) % 3], [3, (k + 1) % 3, (k + 2) % 3]];
      for (const t of partes) { faces.push(t.map((j) => (j === 3 ? n : f[j]))); normais.push(t.map((j) => alto.normais[i][j === 3 ? k : j])); zonas.push(alto.zonas[i]); vincos.push(alto.vincos[i]); }
    });
    const forma = { vertices: [...alto.vertices, meio], faces, normais, zonas, vincos };
    const feita = altaNova(alto, forma);
    for (const osso of new Set([...alto.pesos[a].keys(), ...alto.pesos[b].keys()])) {
      expect(feita.pesos[n].get(osso) ?? 0).toBeCloseTo(((alto.pesos[a].get(osso) ?? 0) + (alto.pesos[b].get(osso) ?? 0)) / 2, 2);
    }
    expect(() => altaNova(alto, { ...forma, faces: alto.faces, normais: alto.normais })).toThrow(/não está no meio/);
  });
});
