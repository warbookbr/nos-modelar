/* superficie-declarada.test.mjs — a superfície-guia de `gaiolaPorRede` declarada como dado (plano da reconstrução rápida, a superfície como
 * dado): a declaração `secoesPorGuias` dá, ponto a ponto e bit a bit, a mesma conta da função escrita à mão; a rede com ela sai igual à rede
 * com a função; declarações de mesmo conteúdo dão o mesmo avaliador; e a rede só de dados sai da memória da geração entre processos, com
 * `linha` refeita sob demanda. Cada prova tem o defeito plantado ao lado. */
import { mkdtempSync, readdirSync, rmSync, utimesSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deserialize, serialize } from 'node:v8';
import { describe, expect, it } from 'vitest';
import { curvaCentripeta } from './gaiola-interpolada.js';
import { capturarGaiolas } from './gaiola-captura.js';
import { naMemoriaDaGeracao } from './memoria-da-geracao.js';
import { gaiolaPorRede } from './gaiola-por-rede.js';
import { faixaDeContornoNaRede } from './faixa-de-contorno-na-rede.js';
import { comMemoriaDaGeracao } from './memoria-da-geracao.js';
import { avaliadorDaSuperficie, ErroSuperficieDeclarada } from './superficie-declarada.js';
import { memoriaDaGeracaoEmPasta } from './planejador/geracao-em-pasta.mjs';

/* quatro guias ao longo de x (o parâmetro decresce ao longo de cada uma), com a saída em y e a altura em z subindo de guia em guia */
const guias = [0, 1, 2, 3].map((j) => [400, 300, 200, 100, 0].map((x) => [x, -20 - 6 * j + 0.0003 * (x - 180) ** 2 * (1 + 0.2 * j), 60 * j + 0.05 * x]));

/* a conta como a receita a escrevia à mão, com as guias e a seção pela Catmull-Rom centrípeta e a busca de 16 passos */
function contaAMao(piso, casas = null, deslocamento = 0, gs = guias) {
  const longas = gs.map((pts) => ({ pts, curva: curvaCentripeta(pts) }));
  const naGuia = ({ pts, curva }, t) => {
    if (t >= pts[0][0]) return [pts[0][1], pts[0][2]];
    const ult = pts[pts.length - 1];
    if (t <= ult[0]) return [ult[1], ult[2]];
    let lo = 0; let hi = 1;
    for (let it = 0; it < 16; it += 1) { const mid = (lo + hi) / 2; if (curva.naFracao(mid)[0] > t) lo = mid; else hi = mid; }
    const p = curva.naFracao((lo + hi) / 2);
    return [p[1], p[2]];
  };
  const saida = (t, h) => {
    const pts = longas.map((g) => naGuia(g, t));
    if (h <= pts[0][1]) return pts[0][0];
    const ult = pts[pts.length - 1];
    if (h >= ult[1]) return ult[0];
    const cv = curvaCentripeta(pts);
    let lo = 0; let hi = 1;
    for (let it = 0; it < 16; it += 1) { const mid = (lo + hi) / 2; if (cv.naFracao(mid)[1] < h) lo = mid; else hi = mid; }
    return cv.naFracao((lo + hi) / 2)[0];
  };
  const r = (v) => (casas === null ? v : Math.round(v * 10 ** casas) / 10 ** casas);
  return ([x, , z]) => { const h = Math.max(piso, z); return [r(x), r(saida(deslocamento ? x - deslocamento : x, h)), r(h)]; };
}
const declarada = (piso, extra = {}) => ({ tipo: 'secoesPorGuias', eixos: { parametro: 'x', saida: 'y', altura: 'z' }, guias, pisoDaAltura: piso, ...extra });

const rede = (superficie) => ({
  passo: 40, fora: [0, 1, 0], ...(superficie ? { alinharSuperficie: true } : {}),
  nos: { A: [20, -30, 10], B: [200, -40, 20], C: [200, -10, 170], D: [20, -5, 160], E: [380, -20, 15], F: [380, -15, 175] },
  curvas: [
    { nome: 'baixo1', pontos: ['A', 'B'] }, { nome: 'baixo2', pontos: ['B', 'E'] }, { nome: 'direita', pontos: ['E', 'F'] },
    { nome: 'cima2', pontos: ['F', 'C'] }, { nome: 'cima1', pontos: ['C', 'D'] }, { nome: 'esquerda', pontos: ['D', 'A'] }, { nome: 'meio', pontos: ['B', 'C'] },
  ],
  retalhos: [
    { nome: 'p1', borda: ['baixo1', 'meio', 'cima1', 'esquerda'], superficie },
    { nome: 'p2', borda: ['baixo2', 'direita', 'cima2', 'meio'], superficie },
  ],
});
const dadosDaRede = (g) => JSON.stringify({ pontos: g.pontos, passo: g.passo, origens: g.origens, superficies: g.superficies });

describe('a superfície declarada', () => {
  it('defeito plantado: secoesPorGuias dá a conta à mão, bit a bit, com o piso, o arredondamento e o deslocamento do parâmetro', () => {
    const pontos = [];
    for (let x = -20; x <= 420; x += 37) for (let z = -30; z <= 260; z += 23) pontos.push([x, 0, z]);
    for (const [piso, casas, deslocamento] of [[-1e9, null, 0], [40, null, 0], [40, 6, 0], [40, null, 137.5], [40, 6, -120]]) {
      const amao = contaAMao(piso, casas, deslocamento);
      const dado = avaliadorDaSuperficie(declarada(piso, { ...(casas === null ? {} : { arredondar: casas }), ...(deslocamento ? { deslocamentoDoParametro: deslocamento } : {}) }));
      for (const p of pontos) expect(dado(p)).toEqual(amao(p));
    }
  });

  it('o mesmo conteúdo dá o mesmo avaliador, e a declaração errada é recusada dizendo o campo', () => {
    expect(avaliadorDaSuperficie(declarada(40))).toBe(avaliadorDaSuperficie(JSON.parse(JSON.stringify(declarada(40)))));
    expect(avaliadorDaSuperficie(declarada(40))).not.toBe(avaliadorDaSuperficie(declarada(41)));
    expect(() => avaliadorDaSuperficie({ tipo: 'esfera' })).toThrow(/o tipo "esfera" não existe/);
    expect(() => avaliadorDaSuperficie({ ...declarada(40), eixos: { parametro: 'x', saida: 'x', altura: 'z' } })).toThrow(ErroSuperficieDeclarada);
    expect(() => avaliadorDaSuperficie({ ...declarada(40), guias: [guias[0]] })).toThrow(/duas ou mais guias/);
    expect(() => avaliadorDaSuperficie({ ...declarada(40), raio: 3 })).toThrow(/"raio" não existe/);
  });

  it('defeito plantado: a rede com a superfície declarada sai igual à rede com a função à mão, alinhamento inclusive', () => {
    const comFuncao = gaiolaPorRede(rede(contaAMao(40)));
    const comDado = gaiolaPorRede(rede(declarada(40)));
    expect(comDado.superficies).toBeTruthy();
    expect(dadosDaRede(comDado)).toBe(dadosDaRede(comFuncao));
    expect(dadosDaRede(gaiolaPorRede(rede(null)))).not.toBe(dadosDaRede(comFuncao));
  });
});

describe('a faixa com a superfície dos retalhos declarada', () => {
  it('defeito plantado: os retalhos da faixa levam a declaração, e não a função tirada de projetar', () => {
    const decl = declarada(40, { arredondar: 6 });
    const base = { nome: 'borda', contorno: [[0, 0, 0], [50, 0, 50], [100, 0, 0]], fora: [0, 1, 0], lado: 'dentro', faixas: [{ larguraMm: 18, deslocamentoMm: 4 }, { larguraMm: 22, deslocamentoMm: 0 }], anelDeAmortecimentoMm: 20 };
    const projetar = contaAMao(40);
    const comDado = faixaDeContornoNaRede({ ...base, projetar, superficieDosRetalhos: decl });
    const comFuncao = faixaDeContornoNaRede({ ...base, projetar });
    const sup = (f) => f.retalhos.map((r) => r.superficie).filter(Boolean);
    expect(sup(comFuncao).length).toBeGreaterThan(0);
    expect(sup(comDado)).toEqual(sup(comFuncao).map(() => decl));
    expect(() => faixaDeContornoNaRede({ ...base, superficieDosRetalhos: { tipo: 'nada' } })).toThrow(/superficieDosRetalhos/);
    /* a declarada que não é a conta de projetar é recusada */
    expect(() => faixaDeContornoNaRede({ ...base, projetar: (p) => p, superficieDosRetalhos: decl })).toThrow(/superficieDosRetalhos diverge de projetar/);
    expect(() => faixaDeContornoNaRede({ ...base, projetar: contaAMao(41), superficieDosRetalhos: decl })).toThrow(/diverge de projetar/);
  });
});

describe('a rede na memória da geração', () => {
  /* a memória em mapa, como o host a daria, com a serialização no meio */
  function memoriaEmMapa() {
    const m = new Map(); const contas = { lidos: 0, gravados: 0 };
    return { contas, ler: (n, c) => { const b = m.get(`${n}\n${c}`); if (!b) return null; contas.lidos += 1; return deserialize(b); }, gravar: (n, c, v) => { m.set(`${n}\n${c}`, serialize(v)); contas.gravados += 1; } };
  }

  it('defeito plantado: a rede só de dados sai da memória, igual, com linha refeita sob demanda; outra definição não acha a guardada', () => {
    const direta = gaiolaPorRede(rede(declarada(40)));
    const m = memoriaEmMapa();
    const primeira = comMemoriaDaGeracao(m, () => gaiolaPorRede(rede(declarada(40))));
    const segunda = comMemoriaDaGeracao(m, () => gaiolaPorRede(rede(declarada(40))));
    expect(m.contas).toEqual({ lidos: 1, gravados: 1 });
    expect(dadosDaRede(primeira)).toBe(dadosDaRede(direta));
    expect(dadosDaRede(segunda)).toBe(dadosDaRede(direta));
    expect(Object.keys(segunda)).toEqual(Object.keys(direta));
    expect(segunda.linha('meio')).toEqual(direta.linha('meio'));
    expect(segunda.pontoDaCurva('baixo1', 0.3)).toEqual(direta.pontoDaCurva('baixo1', 0.3));
    /* o piso mudado é outra definição */
    const outra = comMemoriaDaGeracao(m, () => gaiolaPorRede(rede(declarada(41))));
    expect(dadosDaRede(outra)).toBe(dadosDaRede(gaiolaPorRede(rede(declarada(41)))));
    expect(m.contas.gravados).toBe(2);
  });

  it('a rede com superfície em função, e a montada numa captura, não passam pela memória', () => {
    const m = memoriaEmMapa();
    comMemoriaDaGeracao(m, () => gaiolaPorRede(rede(contaAMao(40))));
    const { gaiolas } = comMemoriaDaGeracao(m, () => capturarGaiolas(() => gaiolaPorRede(rede(declarada(40)))));
    expect(gaiolas).toHaveLength(1);
    expect(m.contas).toEqual({ lidos: 0, gravados: 0 });
  });

  it('defeito plantado: a pasta confere a versão e a chave, renova o uso na leitura e fica sob o teto pelo uso mais antigo', () => {
    const pasta = mkdtempSync(join(tmpdir(), 'geracao-'));
    try {
      const mem = (versao, teto = 1e9) => memoriaDaGeracaoEmPasta({ pasta, versao, versaoNoDisco: () => versao, teto });
      const a = mem('v1');
      a.gravar('f', 'k1', { x: 1 });
      expect(a.ler('f', 'k1')).toEqual({ x: 1 });
      expect(a.ler('f', 'k2')).toBeNull();
      /* o arquivo de uma chave com o conteúdo de outra (a colisão do resumo) não é servido */
      const [arquivo] = readdirSync(pasta);
      const v = deserialize(readFileSync(join(pasta, arquivo)));
      writeFileSync(join(pasta, arquivo), serialize({ ...v, chave: 'outra' }));
      expect(a.ler('f', 'k1')).toBeNull();
      /* outra versão apaga a de antes ao abrir, e não lê o que ela gravou */
      a.gravar('f', 'k1', { x: 1 });
      const b = mem('v2');
      expect(readdirSync(pasta)).toHaveLength(0);
      expect(b.ler('f', 'k1')).toBeNull();
      /* o teto: dos três, sai o de uso mais antigo, e a leitura renova o uso */
      const solta = mem('v3');
      for (const k of ['k1', 'k2', 'k3']) solta.gravar('f', k, { x: 'a'.repeat(1000) });
      const soma = readdirSync(pasta).reduce((t, n) => t + readFileSync(join(pasta, n)).length, 0);
      const c = mem('v3', soma);
      for (const [i, n] of readdirSync(pasta).entries()) utimesSync(join(pasta, n), 1000 + i, 1000 + i);
      expect(c.ler('f', 'k1')).not.toBeNull();
      c.gravar('f', 'k4', { x: 'a'.repeat(1000) });
      expect(['k1', 'k2', 'k3', 'k4'].filter((k) => c.ler('f', k) !== null)).toHaveLength(3);
      expect(c.ler('f', 'k1')).not.toBeNull();
    } finally {
      rmSync(pasta, { recursive: true, force: true });
    }
  });
});

describe('a revisão da superfície como dado', () => {
  /* grade 2 x 2: p1 e p3 declaram X, p2 e p4 declaram Y; o nó do meio é dos quatro */
  const X = declarada(40); const Y = declarada(40, { arredondar: 2 });
  const grade = () => {
    const naPele = avaliadorDaSuperficie(X);
    const nos = {}; for (let i = 0; i <= 2; i += 1) for (let j = 0; j <= 2; j += 1) nos[`N${i}${j}`] = naPele([40 + 160 * i, 0, 50 + 80 * j]);
    const curvas = [];
    for (let j = 0; j <= 2; j += 1) curvas.push({ nome: `h${j}`, pontos: [`N0${j}`, `N1${j}`, `N2${j}`] });
    for (let i = 0; i <= 2; i += 1) curvas.push({ nome: `v${i}`, pontos: [`N${i}0`, `N${i}1`, `N${i}2`] });
    const retalho = (nome, i, j, superficie) => ({ nome, borda: [{ curva: `h${j}`, de: `N${i}${j}`, ate: `N${i + 1}${j}` }, { curva: `v${i + 1}`, de: `N${i + 1}${j}`, ate: `N${i + 1}${j + 1}` }, { curva: `h${j + 1}`, de: `N${i + 1}${j + 1}`, ate: `N${i}${j + 1}` }, { curva: `v${i}`, de: `N${i}${j + 1}`, ate: `N${i}${j}` }], superficie });
    return { passo: 30, fora: [0, 1, 0], alinharSuperficie: true, nos, curvas, retalhos: [retalho('p1', 0, 0, X), retalho('p2', 1, 0, Y), retalho('p3', 1, 1, structuredClone(X)), retalho('p4', 0, 1, structuredClone(Y))] };
  };

  it('defeito plantado: a rede não depende do que a memória dos avaliadores esqueceu antes dela', () => {
    const limpa = dadosDaRede(gaiolaPorRede(grade()));
    /* esvazia a memória dos avaliadores, põe X como o mais velho dela e deixa Y fora: no meio da rede, Y entra e tira X */
    const outra = (k) => avaliadorDaSuperficie(declarada(1000 + k));
    for (let k = 0; k < 64; k += 1) outra(k);
    avaliadorDaSuperficie(X);
    for (let k = 64; k < 127; k += 1) outra(k);
    expect(dadosDaRede(gaiolaPorRede(grade()))).toBe(limpa);
  });

  it('defeito plantado: linha e pontoDaCurva da rede lida da memória não herdam o contexto de quem chama nem a definição mudada depois', () => {
    const m = new Map();
    const memoria = { ler: (n, c) => (m.has(c) ? deserialize(m.get(c)) : null), gravar: (n, c, v) => { m.set(c, serialize(v)); } };
    const direta = gaiolaPorRede(rede(declarada(40)));
    comMemoriaDaGeracao(memoria, () => gaiolaPorRede(rede(declarada(40))));
    const definicao = rede(declarada(40));
    const quente = comMemoriaDaGeracao(memoria, () => gaiolaPorRede(definicao));
    definicao.nos.A[1] -= 25;
    const { resultado, gaiolas } = capturarGaiolas(() => quente.pontoDaCurva('esquerda', 0.4));
    expect(resultado).toEqual(direta.pontoDaCurva('esquerda', 0.4));
    expect(gaiolas).toHaveLength(0);
    expect(quente.linha('esquerda')).toEqual(direta.linha('esquerda'));
  });

  it('defeito plantado: o registro sem as funções, ou com chave fora do lugar, é tratado como ausente, e a conta é feita', () => {
    for (const ruim of [{ chaves: ['a'], dados: { a: 1 } }, { chaves: ['a', 'b'], funcoes: [], dados: { a: 1 } }, { chaves: 'a', funcoes: [], dados: {} }]) {
      let contas = 0;
      const r = comMemoriaDaGeracao({ ler: () => ruim, gravar() {} }, () => naMemoriaDaGeracao('f', { x: 1 }, (e) => { contas += 1; return { a: e.x + 1 }; }));
      expect(r).toEqual({ a: 2 });
      expect(contas).toBe(1);
    }
  });

  it('defeito plantado: a guia que vai e volta é recusada, e a seção de altura constante dá o que a conta à mão dá', () => {
    const vaiEVolta = guias.map((g) => [g[0], g[2], g[1], g[3], g[4]]);
    expect(() => avaliadorDaSuperficie({ ...declarada(40), guias: vaiEVolta })).toThrow(/estritamente monótono ponto a ponto/);
    const planas = guias.map((g, j) => g.map(([x, s]) => [x, s - 3 * j, 100]));
    const amao = contaAMao(-1e9, null, 0, planas);
    const dado = avaliadorDaSuperficie({ ...declarada(-1e9), guias: planas });
    for (const z of [40, 100, 160]) for (const x of [30, 200, 370]) expect(dado([x, 0, z])).toEqual(amao([x, 0, z]));
  });

  it('defeito plantado: a pasta não serve o arquivo corrompido, tira o .parcial velho e conta o novo no teto', () => {
    const pasta = mkdtempSync(join(tmpdir(), 'geracao-revisao-'));
    try {
      const mem = (teto = 1e9) => memoriaDaGeracaoEmPasta({ pasta, versao: 'v9', versaoNoDisco: () => 'v9', teto });
      const a = mem();
      a.gravar('f', 'k1', { x: 'a'.repeat(200) });
      const [arquivo] = readdirSync(pasta);
      const bytes = readFileSync(join(pasta, arquivo));
      const k = bytes.lastIndexOf(Buffer.from('aaaa'));
      bytes[k] = 'b'.charCodeAt(0);
      writeFileSync(join(pasta, arquivo), bytes);
      expect(a.ler('f', 'k1')).toBeNull();
      expect(readdirSync(pasta)).toEqual([]);
      /* o .parcial velho sai; o novo conta no teto e tira o .v8 de uso mais antigo */
      writeFileSync(join(pasta, 'velho.v8.1.parcial'), Buffer.alloc(10));
      utimesSync(join(pasta, 'velho.v8.1.parcial'), 1000, 1000);
      a.gravar('f', 'k2', { x: 1 });
      expect(readdirSync(pasta).filter((n) => n.endsWith('.parcial'))).toEqual([]);
      const tamanho = readFileSync(join(pasta, readdirSync(pasta)[0])).length;
      writeFileSync(join(pasta, 'novo.v8.2.parcial'), Buffer.alloc(tamanho));
      const b = mem(2 * tamanho + 5);
      b.gravar('f', 'k3', { x: 2 });
      expect(readdirSync(pasta).filter((n) => n.endsWith('.v8')).length).toBe(1);
    } finally {
      rmSync(pasta, { recursive: true, force: true });
    }
  });
});
