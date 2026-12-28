/* O lugar de cada face do corpo na imagem: as ilhas, as medidas delas, o mesmo ponto no mesmo pixel em qualquer personagem e o corpo exportado com o xadrez, certos e com defeito plantado.
 * ---
 * defeito: ilha em cima de outra ou encostada, face espelhada ou sem área na imagem, região esticada ou com poucos pixels, rosto com emenda no meio, os dois lados do corpo no mesmo lugar, pintura que só serve a um personagem, malha que muda ao ganhar a imagem, corpo com mais de um material
 * escopo: [procedural/familias/corpo/, tools/corpo/]
 * camada: lento
 * teto: 40
 * origem: plano dos humanoides com variações, fatia 3, 2026-12-26
 * prova: procedural/familias/corpo/imagem-no-corpo.test.mjs, casos "acusa" e "recusa"
 * --- */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import validador from 'gltf-validator';
import { describe, expect, it } from 'vitest';
import { clipesDoZumbi, exportarCorpo } from '../../../tools/corpo/biblioteca.mjs';
import { PASTA } from '../../../tools/corpo/fichas.mjs';
import { corpoDoPerfil } from './cabeca-no-corpo.js';
import { ESQUELETO_DO_CORPO, corpo } from './corpo.js';
import { malhaDaFicha } from './ficha.js';
import { LADO, PISOS, medirImagem, recusasDaImagem, regiaoDe } from './medidas-da-imagem.js';
import { mapaDaImagem, pontosDaImagem } from './mapa-da-imagem.js';
import { PERFIS } from './perfis.js';

const FICHAS = ['pessoa-1', 'pessoa-2', 'zumbi-a', 'zumbi-b'], salva = (n) => JSON.parse(readFileSync(join(PASTA, `${n}.json`), 'utf8'));
const malhas = new Map(); const com = (n) => { if (!malhas.has(n)) malhas.set(n, malhaDaFicha(salva(n), { imagem: true })); return malhas.get(n); };
const mudada = (muda, n = 'pessoa-1') => { const m = structuredClone(com(n)); muda(m); return recusasDaImagem(medirImagem(m)); };
const mover = (m, ilha, d) => m.ilhas.forEach((x, i) => { if (x === ilha) m.cantos[i] = m.cantos[i].map((p) => p.map((c, e) => c + d[e] / LADO)); });
const caixa = (m, ilha) => { const l = m.cantos.filter((_, i) => m.ilhas[i] === ilha).flat(); return [0, 1].map((e) => [Math.min(...l.map((p) => p[e])), Math.max(...l.map((p) => p[e]))].map((x) => x * LADO)); };

describe('as ilhas', () => {
  it('as quatro fichas ficam acima dos pisos, com a cabeça em mais de um terço da imagem', () => {
    for (const n of FICHAS) { const m = medirImagem(com(n)); expect(recusasDaImagem(m), n).toEqual([]); expect(m.cabeca, n).toBeGreaterThan(1 / 3); expect(m.folga, n).toBeGreaterThan(4); }
    expect(Object.keys(medirImagem(com('zumbi-b')).regioes).sort()).toEqual(Object.keys(PISOS.densidade).sort());
  });
  it('o rosto fica de frente numa ilha só, sem emenda no meio, e cada lado do corpo tem o lugar dele', () => {
    const p = pontosDaImagem(), m = com('pessoa-1'); const meio = m.ilhas.flatMap((x, i) => (x === 'rosto' && m.faces[i].every((v) => Math.abs(m.vertices[v][0]) < 25 && m.vertices[v][2] > 60) ? m.cantos[i] : []));
    const [u] = caixa(m, 'rosto'); expect(meio.length).toBeGreaterThan(60); for (const [x] of meio) expect(Math.abs(x * LADO - (u[0] + u[1]) / 2)).toBeLessThan(45);
    for (const ilha of ['braco', 'perna', 'polegar', 'sola', 'peito-do-pe', 'orelha', 'olho', 'indicador', 'medio', 'anelar', 'minimo', 'ponta-do-polegar']) { const [e, d] = ['E', 'D'].map((l) => new Set(m.cantos.flatMap((c, i) => (m.ilhas[i] === `${ilha}.${l}` ? c.map(String) : [])))); expect(e.size, ilha).toBeGreaterThan(5); expect(e.size, ilha).toBe(d.size); expect([...e].filter((c) => d.has(c)), ilha).toEqual([]); }
    for (const [, [x, y]] of p) { expect(Number.isInteger(x * 8192)).toBe(true); expect(Number.isInteger(y * 8192)).toBe(true); }
  });
  it('acusa ilha em cima de outra, encostada, fora da imagem, face espelhada, sem área, sem lugar, região esticada e com poucos pixels', () => {
    expect(mudada(() => {})).toEqual([]);
    expect(mudada((m) => { const [a, b] = ['olho.E', 'olho.D'].map((i) => caixa(m, i)); mover(m, 'olho.E', [b[0][0] - a[0][0], b[1][0] - a[1][0]]); }).join()).toMatch(/pares de faces no mesmo lugar da imagem/);
    expect(mudada((m) => { const [a, b] = ['orelha.E', 'braco.E'].map((i) => caixa(m, i)); mover(m, 'orelha.E', [b[0][1] + 1 - a[0][0], 0]); }).join()).toMatch(/ficam a [\d.]+ pixels, e o piso é 3|no mesmo lugar/);
    expect(mudada((m) => mover(m, 'sola.D', [200, 0])).join()).toMatch(/a menos de 1 pixel da beira da imagem ou fora dela/);
    expect(mudada((m) => { m.cantos[m.ilhas.indexOf('tronco')].reverse(); }).join()).toMatch(/^1 faces espelhadas ou sem área/); expect(mudada((m) => { const c = m.cantos[10]; m.cantos[10] = [c[0], c[1], c[0]]; }).join()).toMatch(/1 faces espelhadas ou sem área na imagem \(a primeira é a 10\)/);
    expect(mudada((m) => { m.cantos[7] = null; })).toEqual(['1 faces sem lugar na imagem (a primeira é a 7)']);
    const encolher = (m, ilha, f) => { const [[x], [y]] = caixa(m, ilha); m.ilhas.forEach((i, k) => { if (i === ilha) m.cantos[k] = m.cantos[k].map(([a, b]) => [(x + (a * LADO - x) * f[0]) / LADO, (y + (b * LADO - y) * f[1]) / LADO]); }); };
    expect(mudada((m) => encolher(m, 'tronco', [0.5, 1])).join()).toMatch(/a região 'tronco' estica mais de [\d.]+ vezes em metade da área, e o teto é 1.3/); const pouco = mudada((m) => encolher(m, 'rosto', [0.6, 0.6])).join(); expect(pouco).toMatch(/a região 'rosto' tem 5\.\d pixels por centímetro, e o piso é 7/); expect(pouco).toMatch(/a cabeça tem \d+\.\d% da imagem, e o piso é 33.3%/);
  });
  it('uma pintura serve a todos: a mesma face está no mesmo pixel nos quatro personagens e em qualquer compleição', () => {
    const lugares = (m, quais) => new Set(m.cantos.flatMap((c, i) => (quais.test(m.ilhas[i]) ? [`${m.ilhas[i]} ${c.join(' ')}`] : []))); const CORPO = /^(tronco|braco|perna|polegar|sola|peito|ponta)/, base = lugares(com('pessoa-1'), CORPO), rosto = lugares(com('pessoa-1'), /^(rosto|boca|olho|orelha)/);
    expect(lugares(com('pessoa-2'), CORPO)).toEqual(base); expect(lugares(com('pessoa-2'), /^(rosto|boca|olho|orelha)/)).toEqual(rosto);
    /* o zumbi troca as faces em volta das feridas, e as outras continuam onde estavam */
    for (const n of ['zumbi-a', 'zumbi-b']) { const l = [...lugares(com(n), CORPO)]; expect(l.filter((x) => base.has(x)).length / l.length, n).toBeGreaterThan(0.9); const r = [...lugares(com(n), /^(rosto|boca|olho|orelha)/)]; expect(r.filter((x) => rosto.has(x)).length / r.length, n).toBeGreaterThan(0.85); }
    const largo = structuredClone(PERFIS.neutro); for (const t of largo.tubos) for (const s of t.secoes) if (Array.isArray(s.raio)) s.raio = s.raio.map((x) => x * 1.05); const m = corpoDoPerfil(largo, ESQUELETO_DO_CORPO, { imagem: true }); expect(lugares(m, CORPO)).toEqual(base);
    /* o mesmo pixel é também a mesma parte do corpo: o osso que mais pesa na face é o mesmo */
    const osso = (q, i) => { const s = new Map(); for (const v of q.faces[i]) for (const [o, w] of q.pesos[v]) s.set(o, (s.get(o) ?? 0) + w); return [...s].sort((a, b) => b[1] - a[1])[0][0]; }; const donos = new Map(com('pessoa-1').cantos.map((c, i) => [c.join(), osso(com('pessoa-1'), i)])); const z = com('zumbi-b'); let iguais = 0, total = 0;
    z.cantos.forEach((c, i) => { if (donos.has(c.join())) { total += 1; if (donos.get(c.join()) === osso(z, i)) iguais += 1; } }); expect(total).toBeGreaterThan(2000); expect(iguais / total).toBeGreaterThan(0.98);
  });
});

describe('o corpo com a imagem', () => {
  it('a malha é a mesma com ela e sem ela', () => {
    for (const n of FICHAS) { const { cantos, ilhas, ...m } = com(n); expect(cantos).toHaveLength(m.faces.length); expect(ilhas).toHaveLength(m.faces.length); expect(m, n).toEqual(malhaDaFicha(salva(n))); }
  });
  it('recusa a imagem de longe e em partes, a ferida em cima da emenda e feridas além das que têm lugar', () => {
    for (const [extra, nivel] of [[{ detalhe: 'longe' }, 1], [{}, 0]]) expect(() => corpo({ corpo: 'zumbi', nivel, transicao: 1, ossosPorVertice: 2, imagem: 'com', ...extra })).toThrow(/a imagem é só do corpo contínuo visto de perto/); expect(() => corpo({ corpo: 'zumbi', nivel: 1, transicao: 1, ossosPorVertice: 2, imagem: 'sim' })).toThrow(/use sem ou com/);
    const p = structuredClone(PERFIS.zumbi), t = p.tubos.find((x) => x.id === 'tronco'); t.feridas[0].lados = [6, 10]; expect(() => corpoDoPerfil(p, ESQUELETO_DO_CORPO)).not.toThrow(); expect(() => corpoDoPerfil(p, ESQUELETO_DO_CORPO, { imagem: true })).toThrow(/a ferida dos anéis 4,7 e dos lados 6,10 atravessa a emenda da pele na imagem/);
    const mapa = mapaDaImagem(); mapa.ferida(6); expect(() => mapa.ferida(8)).toThrow(/há mais de 8 feridas/); expect(() => mapa.feridaDoRosto(1, [], [])).toThrow(/há mais de 8 feridas, contando as do rosto/); expect(() => mapa.dente('cima', 10)).toThrow(/há mais de 10 dentes na fileira de cima/);
  });
  it('exporta com um material e uma imagem, passa no validador, e a emenda acrescenta menos de 6% de vértices', async () => {
    const um = clipesDoZumbi().slice(0, 1), xadrez = exportarCorpo('zumbi', um, { imagem: { gerador: 'xadrez' } }), liso = exportarCorpo('zumbi', um); const conta = (j) => j.meshes.flatMap((m) => m.primitives).reduce((s, p) => s + j.accessors[p.attributes.POSITION].count, 0);
    expect([xadrez.json.materials.length, xadrez.json.images.length, xadrez.json.meshes.flatMap((m) => m.primitives).length]).toEqual([1, 1, 1]); expect(liso.json.images).toBeUndefined(); expect(conta(xadrez.json) / conta(liso.json)).toBeLessThan(1.06);
    const r = await validador.validateBytes(xadrez.bytes); expect([r.issues.numErrors, r.issues.numWarnings]).toEqual([0, 0]); expect(regiaoDe('osso-da-ferida-3')).toBe('osso-da-ferida'); expect(regiaoDe('braco.E')).toBe('braco');
  });
});
