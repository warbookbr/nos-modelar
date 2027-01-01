/* A cabeça da carcaça lisa: gira e inclina o curso inteiro sem encostar na gola nem no pescoço, a luz do rosto aparece na volta inteira, o rosto é vazado e nada se vê através do pescoço.
 * ---
 * defeito: cabeça ou anel do giro que entra na gola, contorno de luz afundado na moldura, fresta entre a cabeça e o pescoço, peça que tapa a abertura do rosto
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 10
 * origem: a terceira região da carcaça lisa, em 2026-12-31; a gola entrava 0,4 mm no anel do giro, e pela fresta do pescoço se via o peito
 * prova: procedural/familias/corpo-robo/realista-lisa-cabeca.test.mjs, caso "gira e inclina o curso inteiro sem encostar, e a gola 4 mm mais alta bate no giro"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contatoNoCursoDoPescoco, pecasSoltas, vaosNasEmendas } from './realista-conferencia.js';
import { mover } from './realista-solidos.js';
import { montarRealista } from './realista.js';

const ficha = JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8'));
const robo = montarRealista(ficha, { carcaca: 'lisa' });
const daCabeca = (q) => q.osso === 'pescoco' || q.osso === 'cabeca' || /^(gola|peito|costas)$/.test(q.nome);
const com = (nome, d) => robo.blocos.filter(daCabeca).map((q) => (q.nome === nome ? { ...q, ...mover(q, d) } : q));
/* o z mais à frente da peça na reta (x, y) */
const frenteEm = (q, x, y) => q.faces.reduce((z, f) => {
  const [a, b, c] = f.map((i) => q.vertices[i]), d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
  if (Math.abs(d) < 1e-9) return z;
  const u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d, v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d;
  return u < 0 || v < 0 || u + v > 1 ? z : Math.max(z, u * a[2] + v * b[2] + (1 - u - v) * c[2]);
}, -Infinity);
/* em quantos dos pontos da crista da luz, vistos de frente, a moldura, o casco, a parede ou a testa passam por cima */
const encobertos = (pecas) => {
  const luz = pecas.find((q) => q.nome === 'luz-do-rosto'), outras = pecas.filter((q) => /^(moldura-do-rosto|casco|testa|lado-do-rosto\.[ED])$/.test(q.nome));
  /* o corte da luz tem quatro pontos, e os dois do meio são a crista */
  const crista = luz.vertices.filter((_, i) => i % 4 === 1 || i % 4 === 2);
  expect(crista.length).toBeGreaterThan(60);
  return crista.filter(([x, y, z]) => Math.max(...outras.map((q) => frenteEm(q, x, y))) > z + 0.3).length;
};

describe('a cabeça da carcaça lisa', () => {
  it('gira e inclina o curso inteiro sem encostar, e a gola 4 mm mais alta bate no giro', () => {
    expect(contatoNoCursoDoPescoco(robo, { passo: 15, pecas: com() })).toEqual([]);
    expect(contatoNoCursoDoPescoco(robo, { passo: 60, pecas: com('gola', [0, 4, 0]) }).flatMap((x) => [x.a, x.b])).toContain('gola');
  });

  it('a luz do rosto fica acima da moldura na volta inteira, e 3 mm mais funda some em parte', () => {
    expect(encobertos(com())).toBe(0);
    expect(encobertos(com('luz-do-rosto', [0, 0, -3]))).toBeGreaterThan(0);
  });

  it('nada fica solto nem deixa ver através do pescoço', () => {
    expect(vaosNasEmendas(robo).filter((v) => v.nome === 'pescoço' && v.vazados)).toEqual([]);
    expect(pecasSoltas(robo.blocos.filter((q) => q.osso === 'cabeca' || q.osso === 'pescoco'))).toEqual([]);
  });

  it('se vê através do rosto, da frente para trás, e com um painel na abertura não', () => {
    const daqui = robo.blocos.filter((q) => q.osso === 'cabeca' || q.osso === 'pescoco'), testa = daqui.find((q) => q.nome === 'testa');
    const livres = (pecas) => [[0, 1175], [0, 1190], [0, 1210], [-20, 1200], [20, 1200]].filter(([x, y]) => pecas.every((q) => frenteEm(q, x, y) === -Infinity)).length;
    expect(livres(daqui)).toBe(5);
    expect(livres([...daqui, { ...testa, ...mover(testa, [0, -27, 0]) }])).toBeLessThan(5);
  });
});
