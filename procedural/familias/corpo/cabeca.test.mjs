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
    expect(() => completar(ZUMBI_B)).not.toThrow(); const f = ZUMBI_B.feridas[0], m = ZUMBI_B.mechas[0], g = { lado: 'E', de: 'h6', ate: 'h8' };
    for (const [muda, diz] of [
      [{ narizz: {} }, /rosto\.narizz não existe/], [{ nariz: { comprido: 1 } }, /rosto\.nariz\.comprido não existe/], [{ cabelo: { recorte: { h9: 1 } } }, /rosto\.cabelo\.recorte\.h9/], [{ lados: { E: { olho: { aberto: 1 } } } }, /rosto\.lados\.E\.olho\.aberto/], [{ lados: { X: {} } }, /rosto\.lados\.X/],
      [{ feridas: [{ ...f, tamanho: 3 }] }, /rosto\.feridas\[0\]\.tamanho/], [{ feridas: [{ ...f, dentes: { cor: 1 } }] }, /rosto\.feridas\[0\]\.dentes\.cor/], [{ feridas: [{ ...f, lugar: 'pé' }] }, /feridas\[0\]\.lugar é 'pé'/], [{ mechas: [{ ...m, curva: 1 }] }, /rosto\.mechas\[0\]\.curva/], [{ mechas: [{ ...m, lado: 'x' }] }, /mechas\[0\]\.lado/],
      [{ mechas: [m, m] }, /mechas\[1\] está em cima de outra/], [{ massas: [g, { ...g, de: 'p7' }] }, /massas\[1\] está em cima da massa 0/], [{ massas: [{ ...g, pico: 2 }] }, /massas\[0\]\.pico é 2/], [{ massas: [{ ...g, de: 'h8' }] }, /massas\[0\] vai de 'h8'/], [{ massas: [{ ...g, largura: 1 }] }, /massas\[0\]\.largura/], [{ nariz: { altura: NaN } }, /nariz\.altura é NaN; use um número/], [{ nariz: 4 }, /rosto\.nariz é 4; use um objeto/], [{ dentes: { falhas: ['meio-1'] } }, /falhas tem 'meio-1'/],
    ]) expect(() => completarCom(muda), JSON.stringify(muda)).toThrow(diz);
    expect(() => cabeca(ZUMBI_B, ANEL, { detalhe: 'medio' })).toThrow(/'medio' não existe/);
    expect(() => cabeca(ZUMBI_B, ANEL.slice(1))).toThrow(/15 lados/);
  });
  it('a massa do cabelo enche o meio dela, deixa o vale nas beiras e não gasta triângulo', () => {
    const com = (massas) => { const c = cabeca({ ...sem, massas, mechas: [] }, ANEL); return { n: c.faces.length, em: (nome) => c.vertices[c.nomes.get(nome)], mecha: c.zonas.filter((z) => z === 'mecha').length }; };
    const g = { lado: 'E', de: 'h5', ate: 'p7', cheia: 12, ponta: 10, pico: 0.5 }; const [lisa, cheia, suja] = [[], [g], [{ ...g, suja: 1 }]].map(com); const anda = (nome) => Math.hypot(...cheia.em(nome).map((x, e) => x - lisa.em(nome)[e]));
    /* as partes h5, p6, h6 e p7 são a 8, a 9, a 10 e a 11 do contorno */
    expect(cheia.n).toBe(lisa.n); for (const nome of ['ha-8.E', 'ha-11.E', 'hb-8.E', 'hb-11.E', 'ha-9.D']) expect(anda(nome), nome).toBe(0); expect(anda('hb-9.E')).toBeGreaterThan(3); expect(cheia.em('ha-10.E')[1]).toBeLessThan(lisa.em('ha-10.E')[1] - 5);
    expect([cheia.mecha, suja.n, suja.mecha > 0]).toEqual([0, lisa.n, true]);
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
    expect(() => com((t) => { t.feridas[0].funda = 3; })).toThrow(/a ferida 0 do tubo 'perna' tem 'funda', que não existe/); expect(() => com((t) => { t.feridas[0].aneis = [6, 99]; })).toThrow(/dentro do tubo/); expect(() => com((t) => { t.feridas[0].so = 'E'; })).toThrow(/use proprio ou par/); expect(() => com((t) => { t.feridas[0].meio = { osso: 'braco.E', em: 0.5 }; })).toThrow(/tem o meio em .*use um osso do tubo/);
    /* de longe, sem dois dos anéis, a ferida fica perto de onde estava */
    const alto = (detalhe) => { const x = corpoDoPerfil(PERFIS.zumbi, ESQ, { detalhe }); const l = [...novos(x)].map((v) => x.vertices[v][1]).filter((y) => y < 700); return l.reduce((a, b) => a + b, 0) / l.length; }; expect(Math.abs(alto('perto') - alto('longe'))).toBeLessThan(65);
  });
  it('a do tronco rasga o pano em volta, deixa a pele à vista e prende cada osso nas duas paredes', () => {
    const com = (muda = {}) => { const P = structuredClone(PERFIS.zumbi); Object.assign(P.tubos.find((t) => t.id === 'tronco').feridas[0], muda); return corpoContinuo({ ...P, tubos: P.tubos.map((t) => (t.id === 'tronco' ? t : { ...t, feridas: [] })) }, ESQ); };
    const daZona = (m, z) => m.faces.filter((_, i) => m.zonas[i] === z); const pontos = (l) => new Set(l.flat());
    /* os pedaços de uma zona ligados por vértice */
    const pedacos = (l) => { const grupos = []; for (const f of l) { const meus = grupos.filter((g) => f.some((v) => g.has(v))); const junto = new Set([...f, ...meus.flatMap((g) => [...g])]); for (const g of meus) grupos.splice(grupos.indexOf(g), 1); grupos.push(junto); } return grupos; };
    const m = com(), parede = pontos(daZona(m, 'ferida')); const ossos = pedacos(daZona(m, 'osso')); expect(ossos).toHaveLength(3);
    for (const o of ossos) { const presos = [...o].filter((v) => parede.has(v)); expect(presos).toHaveLength(8); expect(pedacos(presos.map((v) => [v, ...presos.filter((x) => Math.hypot(...m.vertices[x].map((c, e) => c - m.vertices[v][e])) < 25)]))).toHaveLength(2); }
    /* a pele do rasgo encosta no pano e na ferida, e o pano não encosta na ferida */
    const camisa = pontos(daZona(m, 'camisa')), dentro = pontos(daZona(m, 'pele').filter((f) => f.every((v) => m.vertices[v][1] < 1400 && m.vertices[v][1] > 1000 && Math.abs(m.vertices[v][0]) < 160)));
    expect([...dentro].some((v) => camisa.has(v))).toBe(true); expect([...dentro].some((v) => parede.has(v))).toBe(true); expect([...camisa].some((v) => parede.has(v))).toBe(false);
    /* sem rasgo, o pano chega à ferida; e a ferida maior que o lugar para na beira dele em vez de sair */
    const s = com({ rasgo: 0 }), p = pontos(daZona(s, 'ferida')); expect([...pontos(daZona(s, 'camisa'))].some((v) => p.has(v))).toBe(true); expect(() => com({ comprido: 80, largo: 80, rasgo: 30 })).not.toThrow();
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
