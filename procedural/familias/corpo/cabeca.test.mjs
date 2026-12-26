/* A cabeça: os quatro rostos prontos na mesma malha-base, as medidas do rosto, a ferida e a costura no pescoço, certos e com defeito plantado.
 * ---
 * defeito: rosto com parte fora do lugar ou campo desconhecido que passa, cabeça aberta, que se atravessa ou acima do teto de triângulos, ferida que atrapalha a dobra do joelho, queixo que entra no pescoço
 * escopo: [procedural/familias/corpo/]
 * camada: rapido
 * teto: 15
 * origem: plano dos humanoides com variações, fatia 1, 2026-12-26
 * prova: procedural/familias/corpo/cabeca.test.mjs, casos "recusa"
 * --- */
import { describe, expect, it } from 'vitest';
import { cabeca, completar } from './cabeca.js';
import { corpoDoPerfil } from './cabeca-no-corpo.js';
import { ESQUELETO_DO_CORPO as ESQ } from './esqueleto.js';
import { deformar, facesCruzadas, juntasDaMalha, medirPostura, posturaDosGiros, prepararEsqueleto } from './medidas.js';
import { conferirRosto, medirRosto } from './medidas-do-rosto.js';
import { PERFIS } from './perfis.js';
import { ROSTOS } from './rostos.js';
import { corpoContinuo } from './tubos.js';

const ZUMBI_B = ROSTOS['zumbi-b'].rosto; const perfilDe = (id) => (id.startsWith('zumbi') ? PERFIS.zumbi : PERFIS.neutro);
const ANEL = Array.from({ length: 16 }, (_, k) => [50 * Math.sin(k * Math.PI / 8), 1560, 10 + 50 * Math.cos(k * Math.PI / 8)]);

describe('os rostos prontos', () => {
  it.each(Object.keys(ROSTOS).flatMap((id) => ['perto', 'longe'].map((d) => [id, d])))('%s, %s: fechado, sem cruzar, com as partes no lugar e dentro do teto', (id, detalhe) => {
    const m = corpoDoPerfil({ ...perfilDe(id), rosto: ROSTOS[id].rosto }, ESQ, { detalhe }); expect(medirRosto(m).recusas).toEqual([]);
    const { faces } = cabeca(ROSTOS[id].rosto, ANEL, { detalhe }); expect(faces.length).toBeLessThanOrEqual(detalhe === 'perto' ? 1000 : 670); expect(faces.length).toBeGreaterThan(500);
  });
  it('todos saem da mesma malha-base: os mesmos pontos com nome, de perto e de longe (a ferida só tira os que ficam dentro dela)', () => {
    for (const detalhe of ['perto', 'longe']) { const l = Object.values(ROSTOS).map((r) => [...cabeca({ ...r.rosto, feridas: [] }, ANEL, { detalhe }).nomes.keys()].sort().join()); expect(new Set(l).size).toBe(1); }
  });
});

describe('o rosto com defeito', () => {
  const sem = { ...ROSTOS['pessoa-1'].rosto }; const corpoCom = (muda) => () => corpoDoPerfil({ ...PERFIS.neutro, rosto: { ...sem, ...muda } }, ESQ);
  it('o certo passa, e a parte fora do lugar é recusada com a medida', () => {
    expect(corpoCom({})).not.toThrow(); const base = corpoDoPerfil(PERFIS.neutro, ESQ);
    const com = (nomes, move) => () => { const vertices = base.vertices.map((p) => [...p]); for (const n of nomes) for (const s of ['E', 'D']) { const v = base.nomes.get(n) ?? base.nomes.get(`${n}.${s}`); move(vertices[v], s === 'E' ? 1 : -1); } return conferirRosto({ ...base, vertices }); };
    expect(com([], () => {})).not.toThrow();
    for (const [nomes, move, diz] of [
      [['l-ci', 'l-ce'], (p) => { p[1] += 40; }, /os olhos estão a \d+% da altura/], [['lb-canto'], (p, s) => { p[0] += 40 * s; }, /canto E da boca está a -\d+ mm da borda da mandíbula/], [['v-oa'], (p) => { p[1] -= 40; }, /a orelha E não vai da altura do olho/],
      [['l-ci', 'l-ce'], (p) => { p[2] += 40; }, /passa \d+ mm à frente do supercílio/], [['l-b2'], (p) => { p[1] -= 50; }, /não está acima do nariz/],
    ]) expect(com(nomes, move)).toThrow(diz);
  });
  it('o campo desconhecido é recusado em qualquer nível, com o nome dele', () => {
    expect(() => completar(ZUMBI_B)).not.toThrow(); const f = ZUMBI_B.feridas[0], m = ZUMBI_B.mechas[0];
    for (const [muda, diz] of [
      [{ narizz: {} }, /rosto\.narizz não existe/], [{ nariz: { comprido: 1 } }, /rosto\.nariz\.comprido não existe/], [{ cabelo: { recorte: { h9: 1 } } }, /rosto\.cabelo\.recorte\.h9/], [{ lados: { E: { olho: { aberto: 1 } } } }, /rosto\.lados\.E\.olho\.aberto/], [{ lados: { X: {} } }, /rosto\.lados\.X/],
      [{ feridas: [{ ...f, tamanho: 3 }] }, /rosto\.feridas\[0\]\.tamanho/], [{ feridas: [{ ...f, dentes: { cor: 1 } }] }, /rosto\.feridas\[0\]\.dentes\.cor/], [{ feridas: [{ ...f, lugar: 'pé' }] }, /feridas\[0\]\.lugar é 'pé'/], [{ mechas: [{ ...m, curva: 1 }] }, /rosto\.mechas\[0\]\.curva/], [{ mechas: [{ ...m, lado: 'x' }] }, /mechas\[0\]\.lado/],
      [{ mechas: [m, m] }, /mechas\[1\] está em cima de outra/], [{ nariz: { altura: NaN } }, /nariz\.altura é NaN; use um número/], [{ nariz: 4 }, /rosto\.nariz é 4; use um objeto/], [{ dentes: { falhas: ['meio-1'] } }, /falhas tem 'meio-1'/],
    ]) expect(() => completarCom(muda), JSON.stringify(muda)).toThrow(diz);
    expect(() => cabeca(ZUMBI_B, ANEL, { detalhe: 'medio' })).toThrow(/'medio' não existe/);
    expect(() => cabeca(ZUMBI_B, ANEL.slice(1))).toThrow(/15 lados/);
  });
  const completarCom = (muda) => cabeca({ ...ZUMBI_B, ...muda }, ANEL);
});

describe('a ferida e o pescoço', () => {
  const prep = prepararEsqueleto(ESQ);
  it('a ferida do corpo abre um fundo na pele, longe da dobra do joelho, e recusa medida desconhecida', () => {
    const com = (muda) => { const P = structuredClone(PERFIS.zumbi); muda(P.tubos.find((t) => t.id === 'perna')); return corpoContinuo(P, ESQ); };
    const [m, lisa] = [com(() => {}), com((t) => { t.feridas = []; })]; const novos = (x) => new Set(x.faces.filter((_, i) => x.zonas[i] === 'ferida' || x.zonas[i] === 'osso').flat()); const daPerna = [...novos(m)].filter((v) => m.vertices[v][1] < 700);
    expect(daPerna.length).toBeGreaterThan(10); expect(daPerna.every((v) => (m.pesos[v].get('canela.E') ?? 0) > 0.95)).toBe(true);
    const frente = (x) => Math.max(...x.vertices.filter((p) => Math.abs(p[0] - 95) < 30 && p[1] > 250 && p[1] < 400).map((p) => p[2])); expect(frente(m)).toBeGreaterThan(frente(lisa));
    const [dobra, dobraLisa] = [m, lisa].map((x) => medirPostura(x, prep, posturaDosGiros(prep, { 'canela.E': { flexao: 130 } }), juntasDaMalha(x, ESQ)).juntas.find((j) => j.osso === 'canela.E')); expect(Math.abs(dobra.volume - dobraLisa.volume)).toBeLessThan(0.02);
    expect(() => com((t) => { t.feridas[0].funda = 3; })).toThrow(/a ferida 0 do tubo 'perna' tem 'funda', que não existe/); expect(() => com((t) => { t.feridas[0].aneis = [6, 99]; })).toThrow(/dentro do tubo/); expect(() => com((t) => { t.feridas[0].so = 'E'; })).toThrow(/use proprio ou par/);
  });
  it('com a cabeça à frente o queixo caído quase não entra no pescoço, e a mandíbula mais caída entra', () => {
    const cruza = (mandibula, pescoco, dobra) => { const m = corpoDoPerfil({ ...PERFIS.zumbi, rosto: { ...ZUMBI_B, mandibula: { ...ZUMBI_B.mandibula, ...mandibula } } }, ESQ); return facesCruzadas(deformar(m, prep, posturaDosGiros(prep, { pescoco: { flexao: pescoco }, cabeca: { flexao: dobra } })), m.faces).length; };
    expect(cruza({}, 45, 35)).toBeLessThanOrEqual(8); expect(cruza({}, 35, 25)).toBe(0); expect(cruza({ gira: 17, cai: 14, avanca: 14 }, 45, 35)).toBeGreaterThan(10);
  });
  it('a largura do pescoço é a do rosto', () => {
    const largura = (n) => { const m = corpoDoPerfil({ ...PERFIS.neutro, rosto: { ...PERFIS.neutro.rosto, pescoco: { largura: n } } }, ESQ); const x = m.aneis.filter((a) => a.tubo === 'tronco').at(-2).vs.map((v) => m.vertices[v][0]); return Math.max(...x) - Math.min(...x); };
    expect(largura(100)).toBeCloseTo(100, 3); expect(largura(120)).toBeCloseTo(120, 3);
  });
});
