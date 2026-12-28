/* O pintor do personagem: mesma imagem em toda geração, emenda sem corte, poucos tons por material e recusa do que não existe.
 * ---
 * defeito: imagem que muda sem a ficha mudar ou de uma máquina para outra, beira de roupa ou de lábio dividindo o pixel com o vizinho e saindo borrada, cor que salta na emenda entre duas ilhas, material com tom demais, ruído fino, campo ou valor inválido que passa, importar a família gerar malha
 * escopo: [procedural/familias/corpo/pintor.js, procedural/familias/corpo/beiras-da-imagem.js, procedural/familias/corpo/pintor-pele.js, procedural/familias/corpo/pintor-roupa.js, procedural/familias/corpo/pintor-lugares.js, procedural/familias/corpo/pintor-mao.js, modulos/textura/]
 * camada: lento
 * teto: 40
 * origem: plano dos humanoides com variações, fatia 4, 2026-12-26
 * prova: procedural/familias/corpo/pintor.test.mjs, casos "acusa" e "recusa"
 * --- */
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gerarImagemDeCor, normalizarImagem, pngInteiro } from '../../../modulos/textura/src/index.js';
import { DE_BEIRA_DURA, recuarBeiras } from './beiras-da-imagem.js';
import { PASTA, shaDaImagem } from '../../../tools/corpo/fichas.mjs';
import { malhaDaFicha, resolver } from './ficha.js';
import { pintarPersonagem } from './pintor.js';

const salva = (nome) => JSON.parse(readFileSync(join(PASTA, `${nome}.json`), 'utf8'));
const Z = salva('zumbi-b'), P = salva('pessoa-1');
const malhas = new Map(); const malha = (f) => { if (!malhas.has(f.id)) malhas.set(f.id, malhaDaFicha(f, { imagem: true })); return malhas.get(f.id); };
const LIMPO = { sujeira: 0, sangue: 0, veia: 0, olheira: 0 };
const com = (f, muda) => { const c = structuredClone(f); muda(c.camadas, c); return c; };

/* a cor dos dois lados de cada aresta de emenda (mesma zona, lugares diferentes na imagem), um pixel para dentro de cada face */
function emendas(m, { largura: L, rgba }) {
  const arestas = new Map();
  m.faces.forEach((f, i) => { for (let e = 0; e < 3; e += 1) { const a = f[e], b = f[(e + 1) % 3], k = a < b ? `${a}-${b}` : `${b}-${a}`; if (!arestas.has(k)) arestas.set(k, []); arestas.get(k).push({ i, a, b }); } });
  const uv = (i, v) => m.cantos[i][m.faces[i].indexOf(v)];
  const amostra = (i, a, b, t) => {
    const c = m.cantos[i], g = [0, 1].map((e) => (c[0][e] + c[1][e] + c[2][e]) / 3), p = [0, 1].map((e) => uv(i, a)[e] * (1 - t) + uv(i, b)[e] * t);
    const d = [(g[0] - p[0]) * L, (g[1] - p[1]) * L], n = Math.sqrt(d[0] * d[0] + d[1] * d[1]) || 1, passo = Math.min(1, 0.8 * n);
    const x = Math.min(L - 1, Math.floor(p[0] * L + (d[0] / n) * passo)), y = Math.min(L - 1, Math.floor(p[1] * L + (d[1] / n) * passo));
    return [0, 1, 2].map((e) => rgba[4 * (y * L + x) + e]);
  };
  let amostras = 0, saltos = 0;
  for (const l of arestas.values()) {
    if (l.length !== 2 || m.zonas[l[0].i] !== m.zonas[l[1].i]) continue;
    const [p, q] = l;
    if ([p.a, p.b].every((v) => uv(p.i, v).every((x, e) => Math.abs(x - uv(q.i, v)[e]) < 1e-6))) continue;
    for (const t of [0.2, 0.5, 0.8]) { const x = amostra(p.i, p.a, p.b, t), y = amostra(q.i, p.a, p.b, t); amostras += 1; if (Math.max(...x.map((c, e) => Math.abs(c - y[e]))) > 30) saltos += 1; }
  }
  return { amostras, parte: saltos / amostras };
}

/* quantas cores ocupam mais de 3% da zona, e que parte dela elas cobrem */
function tons(m, img, zona) {
  const h = new Map(); let total = 0;
  for (let k = 0; k < img.dono.length; k += 1) { if (img.dono[k] < 0 || !img.dentro[k] || m.zonas[img.dono[k]] !== zona) continue; const c = `${img.rgba[4 * k]},${img.rgba[4 * k + 1]},${img.rgba[4 * k + 2]}`; h.set(c, (h.get(c) ?? 0) + 1); total += 1; }
  const grandes = [...h.values()].filter((v) => v > 0.03 * total);
  return { grandes: grandes.length, cobrem: grandes.reduce((a, b) => a + b, 0) / total };
}

/* a cor em dez pontos de cada face dos dedos, com o quanto ela olha para as costas do dedo e a que distância da ponta fica */
const PONTOS = [0, 1, 2, 3].flatMap((i) => Array.from({ length: 4 - i }, (_, j) => [i, j, 3 - i - j].map((x) => (x + 0.5) / 4.5)));
function nosDedos(f) {
  const m = malha(f), img = pintarPersonagem(f, { malha: m }), L = img.largura; const V = m.vertices;
  return m.aneis.filter((a) => a.ponta !== undefined).flatMap((a) => {
    const ilha = `${a.tubo.split('/')[1]}.${a.tubo.includes('*') ? 'D' : 'E'}`, s = ilha.endsWith('E') ? 1 : -1, P = V[a.ponta]; const eixo = P.map((x, e) => x - a.vs.reduce((k, v) => k + V[v][e], 0) / a.vs.length), t2 = eixo.reduce((k, x) => k + x * x, 0), pe = (s * eixo[0] + eixo[1]) * Math.SQRT1_2 / t2, cima = [s * Math.SQRT1_2, Math.SQRT1_2, 0].map((x, e) => x - pe * eixo[e]);
    return m.faces.flatMap((t, i) => {
      if (m.ilhas[i] !== ilha) return []; const [p, q, r] = t.map((v) => V[v]), u = q.map((x, e) => x - p[e]), w = r.map((x, e) => x - p[e]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      return PONTOS.map((b) => {
        const c = p.map((x, e) => b[0] * x + b[1] * q[e] + b[2] * r[e]), [x, y] = [0, 1].map((e) => Math.floor(L * m.cantos[i].reduce((k, z, j) => k + b[j] * z[e], 0)));
        return { ilha, costas: n.reduce((k, x, e) => k + x * cima[e], 0) / Math.hypot(...n) / Math.hypot(...cima), longe: Math.hypot(...c.map((z, e) => z - P[e])), cor: [...img.rgba.slice(4 * (y * L + x), 4 * (y * L + x) + 3)] };
      });
    });
  });
}
const vermelho = ([r, g, b]) => r > 55 && r > 1.9 * Math.max(g, b);

describe('a mão pintada', () => {
  it('sugere a unha nas costas da ponta de cada dedo, mais clara no vivo e mais escura no morto', () => {
    const luz = (l) => l.reduce((s, x) => s + x.cor[0] + x.cor[1] + x.cor[2], 0) / (3 * l.length); const limpo = (f) => com(f, (c, g) => { g.id += '-limpo'; g.forma = 'sem-aprovacao'; delete g.aprovacao; c.pintura = { ...resolver(f).camadas.pintura }; c.pintura.detalhes = { ...c.pintura.detalhes, ...LIMPO }; });
    for (const [f, sinal] of [[P, 1], [limpo(Z), -1]]) { const l = nosDedos(f).filter((x) => x.costas > 0.45); for (const ilha of new Set(l.map((x) => x.ilha))) { const d = l.filter((x) => x.ilha === ilha), unha = d.filter((x) => x.longe < 9), resto = d.filter((x) => x.longe > 25); expect(unha.length, ilha).toBeGreaterThan(0); expect(sinal * (luz(unha) - luz(resto)), `${f.id} ${ilha}`).toBeGreaterThan(8); } }
  });
  it('o sangue do dedo fica do lado da palma, em alguns dedos e não em todos, e a pessoa viva não o tem', () => {
    const l = nosDedos(Z), com_ = l.filter((x) => vermelho(x.cor)); expect(com_.length).toBeGreaterThan(5); expect(com_.filter((x) => x.costas > 0.5)).toEqual([]); const quais = new Set(com_.map((x) => x.ilha)).size; expect(quais).toBeGreaterThan(1); expect(quais).toBeLessThan(8);
    expect(nosDedos(P).filter((x) => vermelho(x.cor))).toEqual([]);
  });
});

describe('o pintor', () => {
  it('faz sempre os mesmos bytes, o sha256 é o gravado ao lado da ficha, e o mesmo com o último bit da raiz trocado', () => {
    const certo = [shaDaImagem(Z), shaDaImagem(P)]; expect(certo).toEqual([Z.imagem, P.imagem]); expect([shaDaImagem(Z), shaDaImagem(P)]).toEqual(certo);
    const reais = ['sqrt', 'hypot'].map((n) => [n, Math[n]]); let k = 0;
    try { for (const [n, f] of reais) Math[n] = (...a) => { k += 1; return f(...a) * (1 + [-1, 0, 1][k % 3] * Number.EPSILON); }; expect([shaDaImagem(Z), shaDaImagem(P)]).toEqual(certo); } finally { for (const [n, f] of reais) Math[n] = f; }
    for (const nome of ['pintor', 'pintor-pele', 'pintor-roupa', 'pintor-lugares', 'pintor-mao']) expect(readFileSync(new URL(`./${nome}.js`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), nome).not.toMatch(/Math\.(sin|cos|tan|atan|asin|acos|exp|log|pow|hypot|random)|\*\*|Date\./);
  });
  it('o material do personagem gera a mesma imagem que o pintor, de 512 por 512, no lado que se pedir', () => {
    const img = gerarImagemDeCor({ gerador: 'personagem', ficha: P }); expect([img.largura, img.altura]).toEqual([512, 512]); expect(Buffer.compare(Buffer.from(pngInteiro(img)), Buffer.from(pngInteiro(pintarPersonagem(P))))).toBe(0);
    expect(gerarImagemDeCor({ gerador: 'personagem', ficha: P, lado: 256 }).rgba.length).toBe(4 * 256 * 256);
  });
  it('não corta a cor nas emendas, e acusa a ilha pintada diferente', () => {
    for (const [f, teto] of [[Z, 0.08], [P, 0.03]]) {
      const m = malha(f), img = pintarPersonagem(f, { malha: m }), medida = emendas(m, img);
      expect(medida.amostras, f.id).toBeGreaterThan(500); expect(medida.parte, f.id).toBeLessThan(teto);
      /* o defeito plantado: a ilha do rosto sai mais clara que o resto */
      for (let k = 0; k < img.dono.length; k += 1) if (img.dono[k] >= 0 && m.ilhas[img.dono[k]] === 'rosto') for (let e = 0; e < 3; e += 1) img.rgba[4 * k + e] = Math.min(255, img.rgba[4 * k + e] + 45);
      expect(emendas(m, img).parte, f.id).toBeGreaterThan(teto);
    }
  });
  it('separa na imagem os dois lados da beira da roupa e do lábio, e acusa a beira que os dois dividem', () => {
    /* as arestas entre duas zonas, uma delas de beira dura, na mesma ilha: quantas os dois lados desenham no mesmo lugar da imagem */
    const divididas = ({ faces, zonas, ilhas, cantos }) => {
      const arestas = new Map(); faces.forEach((f, i) => f.forEach((a, e) => { const b = f[(e + 1) % 3], k = a < b ? `${a}-${b}` : `${b}-${a}`; if (!arestas.has(k)) arestas.set(k, []); arestas.get(k).push({ i, a, b }); }));
      let todas = 0, mesmas = 0;
      for (const l of arestas.values()) {
        if (l.length !== 2) continue; const [p, q] = l; if (zonas[p.i] === zonas[q.i] || ilhas[p.i] !== ilhas[q.i] || ![zonas[p.i], zonas[q.i]].some((z) => DE_BEIRA_DURA.includes(z))) continue;
        todas += 1; if ([p.a, p.b].some((v) => String(cantos[p.i][faces[p.i].indexOf(v)]) === String(cantos[q.i][faces[q.i].indexOf(v)]))) mesmas += 1;
      }
      return { todas, mesmas };
    };
    for (const f of [Z, P]) { const d = divididas(malha(f)); expect(d.todas, f.id).toBeGreaterThan(80); expect(d.mesmas, f.id).toBe(0); }
    /* o defeito plantado: duas faces de um quadrado, uma de camisa e outra de pele, com a diagonal no mesmo lugar */
    const par = { faces: [[0, 1, 2], [0, 2, 3]], zonas: ['camisa', 'pele'], ilhas: ['tronco', 'tronco'], cantos: [[[0.1, 0.1], [0.2, 0.1], [0.2, 0.2]], [[0.1, 0.1], [0.2, 0.2], [0.1, 0.2]]] };
    expect(divididas(par)).toEqual({ todas: 1, mesmas: 1 }); expect(divididas({ ...par, cantos: recuarBeiras(par) })).toEqual({ todas: 1, mesmas: 0 });
  });
  it('pinta cada material em poucos tons de área grande, e acusa o ruído fino', () => {
    for (const f of [Z, P]) {
      const m = malha(f), limpa = com(f, (c) => { c.pintura.detalhes = LIMPO; }), img = pintarPersonagem(limpa, { malha: m });
      for (const zona of ['pele', 'camisa', 'calca', 'cabelo']) { const t = tons(m, img, zona); expect(t.grandes, `${f.id} ${zona}`).toBeGreaterThanOrEqual(2); expect(t.grandes, `${f.id} ${zona}`).toBeLessThanOrEqual(5); expect(t.cobrem, `${f.id} ${zona}`).toBeGreaterThan(0.75); }
      for (let k = 0; k < img.dono.length; k += 1) img.rgba[4 * k] ^= k & 15;
      expect(tons(m, img, 'camisa').cobrem, f.id).toBeLessThan(0.75);
    }
  });
  it('enche a imagem inteira, sem buraco que a redução da imagem traga para a borda', () => {
    const { rgba } = pintarPersonagem(P, { malha: malha(P) }); let buracos = 0;
    for (let k = 0; k < rgba.length; k += 4) if (rgba[k + 3] !== 255 || rgba[k] + rgba[k + 1] + rgba[k + 2] === 0) buracos += 1;
    expect(buracos).toBe(0);
  });
  it('a sujeira e o sangue mudam a imagem sem tocar na malha, e a ficha recusa o detalhe que não existe ou fora da faixa', () => {
    const m = malha(Z), pesada = com(Z, (c) => { c.pintura.detalhes = { sujeira: 0.9, sangue: 0.9 }; });
    expect(Buffer.compare(Buffer.from(pintarPersonagem(pesada, { malha: m }).rgba), Buffer.from(pintarPersonagem(Z, { malha: m }).rgba))).not.toBe(0); expect(resolver(pesada).camadas.pintura.detalhes).toEqual({ sujeira: 0.9, sangue: 0.9 });
    for (const [detalhes, diz] of [[{ lama: 1 }, /detalhes\.lama não existe/], [{ sujeira: 1.5 }, /detalhes\.sujeira/], [{ sangue: -0.1 }, /detalhes\.sangue/], [{ semente: 1.5 }, /detalhes\.semente/]]) expect(() => resolver(com(Z, (c) => { c.pintura.detalhes = detalhes; }))).toThrow(diz);
    expect(() => resolver(com(Z, (c, f) => { f.imagem = 'abc'; }))).toThrow(/imagem/);
  });
  it('recusa o material sem ficha, com ficha que não confere ou com lado que não existe', () => {
    expect(() => normalizarImagem({ gerador: 'personagem' })).toThrow(/precisa do campo 'ficha'/); expect(() => normalizarImagem({ gerador: 'personagem', ficha: { id: 'x' } })).toThrow(/'ficha':/);
    expect(() => normalizarImagem({ gerador: 'personagem', ficha: P, lado: 1024 })).toThrow(/'lado' é um de 256, 512/); expect(() => normalizarImagem({ gerador: 'personagem', ficha: P, cor: 1 })).toThrow(/não tem o campo 'cor'/);
  });
  it('importar a família não gera malha', () => {
    const r = spawnSync(process.execPath, ['--input-type=module', '-e', "import { malhasFeitas } from './procedural/familias/corpo/corpo.js'; await import('./procedural/familias/index.js'); await import('./procedural/familias/corpo/pintor.js'); console.log(malhasFeitas());"], { cwd: process.cwd(), encoding: 'utf8' });
    expect([r.stderr, Number(r.stdout)]).toEqual(['', 0]);
  });
});
