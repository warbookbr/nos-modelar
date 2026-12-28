/* A mão de dedos do corpo de perto: os dedos inteiros e separados, iguais dos dois lados, e o corpo de longe e o de partes sem eles.
 * ---
 * defeito: um dedo some ou fica aberto, dois dedos se colam, a mão de um lado difere da outra, ou a mão de perto muda a malha de longe
 * escopo: [procedural/familias/corpo/]
 * camada: lento
 * teto: 30
 * origem: a mão era um bloco fechado e a pessoa pediu os dedos, 2026-12-27
 * prova: procedural/familias/corpo/mao.test.mjs, casos "acusa cada defeito plantado" e "recusa o fim de tubo que perde um ramo"
 * --- */
import { describe, expect, it } from 'vitest';
import { lerSalva } from '../../../tools/corpo/fichas.mjs';
import { conferirFicha } from './conferencia.js';
import { MAOS } from './corpo-de-base.js';
import { ESQUELETO_DO_CORPO as E } from './esqueleto.js';
import { VERSOES, comEstado, malhaDaFicha, maoDoEstado, resolver } from './ficha.js';
import { DEDOS, LIMITES_DA_MAO, anelDoOsso, medirMao, recusasDaMao } from './medidas-da-mao.js';
import { conferirPele } from './medidas.js';
import { corpoContinuo, corpoRigido } from './tubos.js';

const FICHAS = ['pessoa-1', 'pessoa-2', 'zumbi-a', 'zumbi-b'];
/* só as camadas: o que a ficha salva guarda da malha não vale para a mudada aqui */
function pessoa(nome, muda = () => {}) { const f = lerSalva(nome); for (const c of ['malha', 'cores', 'imagem', 'repouso', 'aceites', 'aprovacao']) delete f[c]; f.forma = 'sem-aprovacao'; muda(f); return f; }
const largura = (k) => (f) => { const R = f.camadas.compleicao.regioes; if (k !== 1) Object.assign(R, { mao: k, polegar: k }); };
const comMao = (muda, k = 1) => pessoa('pessoa-1', (f) => { largura(k)(f); f.camadas = resolver(f).camadas; f.camadas.estado.mao = structuredClone(MAOS.viva); muda(f.camadas.estado.mao); });
const ossoPar = (n) => n.replace(/\.E$/, '.D');
/** Quantos pontos e faces dos anéis da mão esquerda não têm o par, com o mesmo peso, na direita. A ferida do antebraço, de um lado só, pode pôr pontos com peso da mão, e eles não são de anel. */
function semPar(m) {
  const chave = ([x, y, z]) => [Math.abs(x), y, z].map((q) => q.toFixed(4)).join(' '), da = (l) => [...new Set(m.aneis.filter((a) => a.osso === `mao.${l}`).flatMap((a) => [...a.vs, ...(a.ponta === undefined ? [] : [a.ponta])]))]; const D = new Map(da('D').map((v) => [chave(m.vertices[v]), v])), esquerda = da('E'), par = new Map();
  const peso = (w, troca) => JSON.stringify([...w].map(([n, x]) => [troca(n), x]).sort()); for (const v of esquerda) { const q = D.get(chave(m.vertices[v])); if (q !== undefined && peso(m.pesos[q], (n) => n) === peso(m.pesos[v], ossoPar)) par.set(v, q); }
  const roda = (f) => { const i = f.indexOf(Math.min(...f)); return [...f.slice(i), ...f.slice(0, i)].join(); }, todas = new Set(m.faces.map(roda));
  return Math.abs(D.size - esquerda.length) + (esquerda.length - par.size) + m.faces.filter((f) => f.every((v) => par.has(v)) && !todas.has(roda([...f].reverse().map((v) => par.get(v))))).length;
}

describe('a mão de dedos', () => {
  it('as quatro fichas, nas três larguras de mão, têm os dez dedos, separados, sem se atravessar, com a malha fechada e os dois lados iguais', () => {
    for (const n of FICHAS) for (const k of [0.85, 1, 1.2]) {
      const m = malhaDaFicha(pessoa(n, largura(k))), diz = `${n} ${k}`; expect(recusasDaMao(m, { perto: true }), diz).toEqual([]); expect(() => conferirPele(m, E), diz).not.toThrow();
      const r = medirMao(m); for (const l of ['E', 'D']) { expect(r[l].dedos, diz).toEqual(DEDOS); expect(r[l].vao, diz).toBeGreaterThan(3); expect(m.aneis.filter((a) => a.tubo === (l === 'E' ? 'polegar' : 'polegar*')).length, diz).toBe(5); }
      expect(semPar(m), diz).toBe(0);
    }
  });
  it('acusa cada defeito plantado, pela medida dele', () => {
    const certa = malhaDaFicha(pessoa('pessoa-1')), mexida = (muda) => { const m = structuredClone(certa); muda(m); return m; }; const ate = (m, tubo) => m.aneis.filter((a) => a.tubo === tubo);
    const falta = mexida((m) => { m.aneis = m.aneis.filter((a) => a.tubo !== 'braco*/anelar'); }); expect(recusasDaMao(falta, { perto: true })).toEqual(['mão.D: falta o dedo anelar']);
    /* o anelar esquerdo chega para o lado do médio até quase encostar; de um lado só, o espelho também o acusa */
    const colado = mexida((m) => { const l = ate(m, 'braco/anelar'); for (const v of new Set([...l.slice(1).flatMap((a) => a.vs), l.at(-1).ponta])) m.vertices[v][2] += 3.8; }); expect(recusasDaMao(colado, { perto: true }).join()).toMatch(/^mão\.E: (dois dedos vizinhos ficam a [01]\.\d mm|\d+ pares de faces se atravessam)/); expect(semPar(colado)).toBeGreaterThan(5);
    const dentro = mexida((m) => { const l = ate(m, 'braco/anelar'); for (const v of [...l.at(-1).vs, l.at(-1).ponta]) m.vertices[v][2] += 18; }); expect(recusasDaMao(dentro, { perto: true }).join()).toMatch(/pares de faces se atravessam/);
    const polegar = mexida((m) => { const l = ate(m, 'polegar'), i = ate(m, 'braco/indicador'); const vs = l.at(-1).vs, de = m.vertices[vs[0]], para = m.vertices[i[1].vs[0]]; for (const v of vs) m.vertices[v] = m.vertices[v].map((x, e) => x + para[e] - de[e]); }); expect(recusasDaMao(polegar, { perto: true }).join()).toMatch(/o polegar fica a [0-4]\.\d mm do indicador/);
    const achatada = mexida((m) => { const a = ate(m, 'braco/medio').at(-1); m.vertices[a.vs[1]] = m.vertices[a.vs[0]].map((x) => x + 0.2); }); expect(recusasDaMao(achatada, { perto: true }).join()).toMatch(/há face com 0\.\d\d mm de altura/);
    const punho = mexida((m) => { const a = anelDoOsso(m, 'braco', 'mao.E'); const c = [0, 1, 2].map((e) => a.vs.reduce((s, v) => s + m.vertices[v][e], 0) / a.vs.length); for (const v of a.vs) m.vertices[v] = m.vertices[v].map((x, e) => c[e] + 1.8 * (x - c[e])); }); expect(recusasDaMao(punho, { perto: true }).join()).toMatch(/o punho quebra \d+ graus/);
    /* os pontos de um dedo menos a membrana, que ele divide com a palma */
    const pontos = (l) => [...new Set([...l.slice(1).flatMap((a) => a.vs), l.at(-1).ponta])], meio = (m, vs) => [0, 1, 2].map((e) => vs.reduce((s, v) => s + m.vertices[v][e], 0) / vs.length);
    const encolhido = mexida((m) => { const l = ate(m, 'braco/medio'), c = meio(m, l[0].vs); for (const v of pontos(l)) m.vertices[v] = m.vertices[v].map((x, e) => c[e] + 0.4 * (x - c[e])); }); expect(recusasDaMao(encolhido, { perto: true }).join()).toMatch(/^mão\.E: o dedo medio tem 2\d\.\d mm de comprimento/);
    const chato = mexida((m) => { for (const a of ate(m, 'braco/medio').slice(1)) { const c = meio(m, a.vs); for (const v of a.vs) { const q = (m.vertices[v][0] - c[0] + m.vertices[v][1] - c[1]) * 0.375; m.vertices[v][0] -= q; m.vertices[v][1] -= q; } } }); expect(recusasDaMao(chato, { perto: true }).join()).toMatch(/^mão\.E: o dedo medio tem [2-4]\.\d mm de grossura/);
    const solto = mexida((m) => { for (const v of pontos(ate(m, 'braco/medio'))) m.pesos[v] = new Map([['antebraco.E', 1]]); }); expect(recusasDaMao(solto, { perto: true })).toEqual([expect.stringMatching(/^mão\.E: \d+ pontos dos dedos não são só do osso da mão/)]);
    const semRamos = mexida((m) => { m.aneis = m.aneis.filter((a) => !a.tubo.includes('/')); }); expect(recusasDaMao(semRamos, { perto: true })).toEqual(['mão: a malha de perto não tem dedo nenhum']); expect(recusasDaMao(certa, { perto: false }).join()).toMatch(/a malha de longe tem dedos/); expect(() => recusasDaMao(certa)).toThrow(/diga em `perto`/);
    expect(() => conferirPele({ ...certa, faces: certa.faces.filter((f) => !f.includes(ate(certa, 'braco/medio').at(-1).ponta)) }, E)).toThrow(/aberta/);
    expect(semPar(mexida((m) => { m.vertices[ate(m, 'braco*/minimo')[2].vs[0]][1] += 0.5; }))).toBeGreaterThan(0); expect(semPar(mexida((m) => { m.pesos[ate(m, 'braco*/minimo')[2].vs[0]] = new Map([['antebraco.D', 1]]); }))).toBeGreaterThan(0);
  });
  it('a ficha com os dedos colados é recusada ao conferir, e a malha não sai quando eles se atravessam em repouso', () => {
    expect(conferirFicha(comMao(() => {}))).toEqual([]);
    const r = conferirFicha(comMao((mao) => { mao.dedos.indicador.abre = -11; mao.dedos.minimo.abre = 9; for (const d of DEDOS) mao.dedos[d].largo = 10.5; }, 0.85)); expect(r.join('\n')).toMatch(/^perto: ficha: camada 'estado', campo 'mao': .* pares de faces se atravessam em repouso/);
  });
  it('a mão segue o estado, a ficha pode trazer a dela, e longe e em partes nada muda', () => {
    const viva = pessoa('pessoa-1'), morta = comEstado(viva, 'zumbi'); expect(maoDoEstado(resolver(viva).camadas.estado)).toBe(MAOS.viva); expect(maoDoEstado(resolver(morta).camadas.estado)).toEqual(MAOS.garra);
    const garra = comMao((mao) => { Object.assign(mao, structuredClone(MAOS.garra)); }), pontas = (m) => m.aneis.filter((a) => a.ponta !== undefined).map((a) => m.vertices[a.ponta]); const a = malhaDaFicha(viva), b = malhaDaFicha(garra); expect(pontas(b)).toHaveLength(8); expect(pontas(b)).not.toEqual(pontas(a)); expect(b.faces).toHaveLength(a.faces.length);
    for (const v of ['longe', 'rigido', 'rigido-longe']) { const [p, q] = [viva, garra].map((f) => malhaDaFicha(f, VERSOES[v])); expect(q, v).toEqual(p); expect((p.aneis ?? []).filter((x) => x.tubo.includes('/')), v).toEqual([]); if (p.aneis) expect(recusasDaMao(p, { perto: false }), v).toEqual([]); }
    expect(() => malhaDaFicha(comMao((mao) => { mao.dedos.medio.longo = 200; }))).toThrow(/longo/); expect(() => malhaDaFicha(comMao((mao) => { mao.unha = 1; }))).toThrow(/unha/); expect(() => malhaDaFicha(comMao((mao) => { delete mao.dedos.anelar; }))).toThrow(/anelar/);
  });
  it('a garra é a que o estado declara, e o nome dele não a dá', () => {
    for (const nome of ['cansado', 'zumbi', 'vivo']) expect(maoDoEstado({ ...resolver(pessoa('pessoa-1')).camadas.estado, nome }), nome).toBe(MAOS.viva);
    for (const n of ['zumbi-a', 'zumbi-b']) expect(maoDoEstado(resolver(pessoa(n)).camadas.estado), n).toEqual(MAOS.garra);
  });
  it('a face fina da ferida do antebraço não conta como da mão', () => {
    const m = structuredClone(malhaDaFicha(pessoa('zumbi-b'))), meus = new Set(m.aneis.flatMap((a) => (a.osso === 'mao.D' ? a.vs : [])));
    /* a ferida do braço direito tem faces de peso da mão e fora dos anéis dela: uma delas vira uma lasca */
    const k = m.faces.findIndex((f) => !f.every((v) => meus.has(v)) && f.some((v) => !meus.has(v) && m.zonas[m.faces.indexOf(f)] !== 'pele' && m.vertices[v][0] < -400)); expect(k).toBeGreaterThan(-1);
    const v = m.faces[k].find((q) => !meus.has(q)), par = m.faces[k].find((q) => q !== v); for (const q of m.faces[k]) m.pesos[q] = new Map([['mao.D', 1]]); m.vertices[v] = m.vertices[par].map((x) => x + 0.2);
    expect(recusasDaMao(m, { perto: true }).join()).not.toMatch(/mm de altura/); expect(LIMITES_DA_MAO.fina).toBe(1);
  });
  it('ferida, roupa e parcela em anel que some de perto são recusadas só de perto, dizendo o anel', () => {
    const base = resolver(pessoa('zumbi-b')).camadas.estado.novos.feridas.find((f) => f.tubo === 'braco');
    const caso = (muda) => { const f = pessoa('pessoa-1'); f.camadas = resolver(f).camadas; muda(f.camadas); return f; };
    const FORA = [
      [(c) => { c.estado.novos.feridas = [{ ...base, de: 'base-dos-dedos', ate: 'dedos-baixos', lados: [0, 3], comprido: 12, largo: 10 }]; }, /campo 'novos\.feridas\[0\]': o anel 'dedos-baixos' não existe no corpo de perto/],
      [(c) => { c.roupa.pecas.push({ peca: 'luva', zona: 'sapato', trechos: [{ tubo: 'braco', de: 'dedos-baixos' }] }); }, /peça 'luva': o anel 'dedos-baixos' não existe no corpo de perto/],
      [(c) => { c.estado.soma.pontos.braco = { 'ponta-da-mao': { largura: 8 } }; }, /soma\.pontos\.braco\.ponta-da-mao': o anel 'ponta-da-mao' não existe no corpo de perto/],
      [(c) => { c.estado.soma.pontos.braco = { dedos: { largura: 3 } }; }, /soma\.pontos\.braco\.dedos': de perto o anel 'dedos' é a membrana/],
    ];
    for (const [muda, diz] of FORA) { const f = caso(muda); expect(() => malhaDaFicha(f)).toThrow(diz); for (const v of ['longe', 'rigido']) expect(() => malhaDaFicha(f, VERSOES[v]), `${diz} ${v}`).not.toThrow(); }
    /* a luva inteira, sem `ate`, cobre os dedos */
    const luva = malhaDaFicha(caso((c) => { c.roupa.pecas.push({ peca: 'luva', zona: 'sapato', trechos: [{ tubo: 'braco', de: 'punho' }] }); })); const pontas = new Set(luva.aneis.filter((a) => a.ponta !== undefined).map((a) => a.ponta)); expect(new Set(luva.faces.flatMap((f, i) => (f.some((v) => pontas.has(v)) ? [luva.zonas[i]] : [])))).toEqual(new Set(['sapato']));
  });
  it('o anel se acha pelo osso: no braço ferido, contar desde o começo dá outro', () => {
    const m = malhaDaFicha(pessoa('zumbi-b')); const lista = (t) => m.aneis.filter((a) => a.tubo === t && !a.costura); const k = lista('braco').findIndex((a) => a.osso === 'mao.E');
    /* a ferida do antebraço direito tira um anel da lista: a conta que serve ao braço são não serve ao ferido */
    expect(lista('braco*')).toHaveLength(lista('braco').length - 1); expect(lista('braco*')[k].s).not.toBe(lista('braco')[k].s);
    for (let i = 0; i < 3; i += 1) expect(anelDoOsso(m, 'braco*', 'mao.D', i).s).toBe(anelDoOsso(m, 'braco', 'mao.E', i).s); expect(() => anelDoOsso(m, 'braco', 'mao.E', 9)).toThrow(/3 anéis do osso 'mao\.E', e foi pedido o 10º/);
  });
});

/* um tubo de quatro lados em pé, que acaba em dois ramos: o fim serve a qualquer tubo, e não só à mão */
const OSSO = { nome: 'haste', pai: null, pivo: [0, 0, 0] }, ESQ = { id: 'so-de-teste', ossos: [OSSO] };
function forquilha(muda = () => {}) {
  const secao = (em) => ({ osso: 'haste', em, largura: 20, frente: 20, zona: 'pele' }), subir = (l, y, dx) => l.map(([x, , z]) => [x * 0.8 + dx, y, z]);
  /* a volta: 0 na frente, 1 num lado, 2 atrás, 3 no outro */
  const anel = [[0, 100, 20], [20, 100, 0], [0, 100, -20], [-20, 100, 0]];
  const fim = { anel, ramos: [{ id: 'a', contorno: [0, 1, 2], aneis: [subir([anel[0], anel[1], anel[2]], 130, 8)], ponta: [16, 150, 0] }, { id: 'b', contorno: [2, 3, 0], aneis: [subir([anel[2], anel[3], anel[0]], 130, -8)], ponta: [-16, 150, 0] }] };
  const t = { id: 'haste', lados: 4, ossos: ['haste'], ponta: [0, 100, 0], frente: [0, 0, 1], lado: [1, 0, 0], secoes: [secao(0.1), secao(0.5), secao(0.95)], fim }; muda(t.fim); return { esqueleto: ESQ, suaviza: 0, tubos: [t] };
}
describe('o fim de tubo com ramos', () => {
  it('fecha a malha e lista cada ramo com a ponta dele', () => {
    const m = corpoContinuo(forquilha(), ESQ); expect(() => conferirPele(m, ESQ)).not.toThrow(); expect(m.aneis.filter((a) => a.ponta !== undefined).map((a) => [a.tubo, m.vertices[a.ponta]])).toEqual([['haste/a', [16, 150, 0]], ['haste/b', [-16, 150, 0]]]);
  });
  it('o corpo de partes rígidas recusa o tubo que acaba em ramos, em vez de perdê-los', () => {
    expect(() => corpoRigido(forquilha(), ESQ)).toThrow(/o tubo 'haste' acaba em ramos, e o corpo de partes rígidas não os faz/); const p = forquilha(); delete p.tubos[0].fim; expect(() => corpoRigido(p, ESQ)).not.toThrow();
  });
  it('recusa o fim de tubo que perde um ramo, e o que se escreve errado', () => {
    for (const [muda, diz] of [
      [(f) => f.ramos.pop(), /fica aberto: o lado 2 a 3 do último anel não é de nenhum ramo/], [(f) => { f.ramos = []; }, /não tem ramos/], [(f) => { f.ramos[1].id = 'a'; }, /um nome, uma vez só/], [(f) => { f.ramos[1].contorno = [2, 3, 1]; }, /fica aberto|já é do ramo/],
      [(f) => { f.anel.pop(); }, /precisa do lugar dos 4 pontos/], [(f) => { f.ramos[0].contorno = [0, 1, 1.5]; }, /use três ou mais dos que o anel tem/], [(f) => { f.ramos[0].aneis = []; }, /precisa de um anel ou mais/], [(f) => { f.meios = [{ em: 1.2, ponto: [0, 0, 0] }]; }, /um ponto do meio em 1\.2/], [(f) => { f.dedos = 1; }, /tem 'dedos', que não existe/],
    ]) expect(() => corpoContinuo(forquilha(muda), ESQ)).toThrow(diz);
  });
});
