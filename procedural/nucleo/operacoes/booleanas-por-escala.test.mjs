/* booleanas-por-escala.test.mjs — teste de propriedade da booleana em geometria gerada por sementes fixas, em várias escalas (plano da
   booleana conferida por volume, fatia 3). Para caixas e cilindros deslocados, `unir`, `subtrair` e `intersectar` entregam casca
   fechada e volume dentro de 0,5% do da Manifold direta sobre os mesmos operandos, ou uma recusa que diz o motivo. O gerador é próprio
   e determinístico (mulberry32): nada de `Math.random`. A medida é provada com defeito plantado: a casca com uma face a menos e o
   sólido com um vértice puxado são acusados pela mesma conferência. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { nucleo } from '../entrada.js';
import { T, TOLERANCIAS, derivarDaCaixa } from './tolerancias-da-booleana.js';
import { diferencaDeVolume, triangulosDaMalha, volumeDaMalha, volumeEsperadoPelaManifold } from '../volume-da-booleana.js';

function gerador(semente) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ESCALAS = [1e-3, 1, 1e3];
const SEMENTES = [11, 23, 37, 41, 59, 61, 73, 89];
const OPERACOES = ['unir', 'subtrair', 'intersectar'];

/* dois sólidos (caixa ou cilindro) com tamanhos de 0,5 a 1,5 e deslocamento de 0,15 a 0,6 do tamanho: sempre se cruzam, sem contato
   quase coincidente (esse é o caso conhecido que a conferência recusa, e tem fixture própria) */
function geometria(semente, escala, familia = 'deslocados') {
  const r = gerador(semente);
  const entre = (a, b) => a + (b - a) * r();
  const solido = (origemId, em) => {
    if (r() < 0.5) return ['cubo', { origemId, larg: entre(0.5, 1.5) * escala, alt: entre(0.5, 1.5) * escala, prof: entre(0.5, 1.5) * escala, em }];
    return ['cilindro', { origemId, raio: entre(0.3, 0.7) * escala, altura: entre(0.6, 1.6) * escala, lados: 12 + 2 * Math.floor(r() * 6), em }];
  };
  const a = solido(1, [0, 0, 0]);
  const b = solido(2, [0, 1, 2].map(() => (r() < 0.5 ? -1 : 1) * entre(0.15, 0.6) * escala));
  /* coplanares: o segundo sólido tem a mesma altura e a mesma base em y que o primeiro, de modo que o fundo e o topo dos dois estão
     nos mesmos planos (a atribuição de triângulos a faces coplanares passa pela `escalaDoPoligono`) */
  if (familia === 'coplanares') {
    const altura = a[0] === 'cubo' ? a[1].alt : a[1].altura;
    if (b[0] === 'cubo') b[1].alt = altura; else b[1].altura = altura;
    b[1].em[1] = 0;
  }
  return [a, b];
}

const motivos = (n) => n.orfaos.map((o) => o.motivo).join('\n');

/** Arestas dirigidas sem par entre as faces dadas: zero é casca fechada. */
function arestasSemPar(malha, faces) {
  const dirigidas = new Map();
  for (const f of faces) {
    const vs = malha.F.get(f).vs;
    for (let k = 0; k < vs.length; k++) { const c = `${vs[k]}>${vs[(k + 1) % vs.length]}`; dirigidas.set(c, (dirigidas.get(c) ?? 0) + 1); }
  }
  let semPar = 0;
  for (const [c, q] of dirigidas) { const [a, b] = c.split('>'); if (dirigidas.get(`${b}>${a}`) !== q) semPar++; }
  return semPar;
}

const operandoDe = (passo) => { const m = nucleo([passo]); return triangulosDaMalha(m); };

/** A conferência independente: casca fechada e volume contra a Manifold direta sobre os operandos de cada passo. */
function conferir(passos, op, malha) {
  const registros = (malha.origens.get(9) ?? []).filter((r) => r.op === op);
  const faces = registros.flatMap((r) => r.faces).filter((f) => malha.F.has(f));
  const esperado = volumeEsperadoPelaManifold(op, passos.map(operandoDe));
  return { faces, abertas: arestasSemPar(malha, faces), ...diferencaDeVolume(volumeDaMalha(malha, faces), esperado) };
}

/* o cilindro entra como sólido pelo alias que une as laterais e as duas tampas */
const aliasDoCilindro = (nome, id) => [nome, { unir: [{ origem: { op: 'cilindro', id } }, { origem: { op: 'cilindro', id, tampa: 'fundo' } }, { origem: { op: 'cilindro', id, tampa: 'topo' } }] }];
const corre = (semente, escala, op, familia = 'deslocados') => {
  const operandos = geometria(semente, escala, familia);
  const alias = operandos.flatMap(([tipo, a], k) => (tipo === 'cilindro' ? [aliasDoCilindro(`c${k}`, a.origemId)] : []));
  const solido = ([tipo, a], k) => (tipo === 'cilindro' ? { alias: `c${k}` } : { origem: { op: tipo, id: a.origemId } });
  const passos = [...operandos, [op, { origemId: 9, solidos: operandos.map(solido) }]];
  return { operandos, passos, n: nucleo(passos, {}, {}, {}, null, alias) };
};

const FAMILIAS = ['deslocados', 'coplanares'];
/* o limite do teste é fixo e não lê a tabela: 1e-4 do volume esperado, acima do piso de ruído da grade da Manifold medido no acervo (a
   maior diferença por passo isolado é 1,8e-3 numa só peça de 601 passos, e o resto fica abaixo de 1e-4) e muito abaixo do 0,5% do núcleo */
const LIMITE_RELATIVO_DO_TESTE = 1e-4;

/* todas as corridas, calculadas uma vez e na mesma ordem, de modo que cada `it` rode sozinho (com `-t`) sem depender dos outros */
let cache = null;
function todas() {
  if (cache) return cache;
  cache = [];
  for (const familia of FAMILIAS) for (const escala of ESCALAS) for (const op of OPERACOES) for (const semente of SEMENTES) {
    const { operandos, n } = corre(semente, escala, op, familia);
    cache.push({ familia, escala, op, semente, nome: `${familia}/${escala}/${op}/${semente}`, operandos, n });
  }
  return cache;
}

/* as corridas recusadas, na medida de 2026-11-29 (a lista é a medida: recusa nova ou sumida reprova) */
const RECUSADAS_ESPERADAS = [];

describe('booleana em geometria gerada, em várias escalas', () => {
  for (const familia of FAMILIAS) for (const escala of ESCALAS) for (const op of OPERACOES) {
    it(`${familia}, ${op} em escala ${escala}: casca fechada e volume dentro de ${LIMITE_RELATIVO_DO_TESTE * 100}% da Manifold, ou recusa com motivo`, () => {
      for (const { operandos, n, semente } of todas().filter((c) => c.familia === familia && c.escala === escala && c.op === op)) {
        if (n.orfaos.length) { expect(motivos(n), `semente ${semente}`).toMatch(/\S/); continue; }
        const c = conferir(operandos, op, n);
        expect(c.faces.length, `semente ${semente}`).toBeGreaterThan(0);
        expect(c.abertas, `semente ${semente}: arestas sem par`).toBe(0);
        const limite = Math.max(LIMITE_RELATIVO_DO_TESTE * Math.abs(c.esperado), 1e-9 * Math.abs(c.esperado));
        expect(c.diferencaAbsoluta, `semente ${semente}: entregue ${c.entregue} esperado ${c.esperado}`).toBeLessThanOrEqual(limite);
      }
    });
  }

  it('as corridas recusadas são exatamente as esperadas, e todas as outras são aceitas', () => {
    const corridas = todas();
    expect(corridas.length).toBe(FAMILIAS.length * ESCALAS.length * OPERACOES.length * SEMENTES.length);
    expect(corridas.filter((c) => c.n.orfaos.length).map((c) => c.nome)).toEqual(RECUSADAS_ESPERADAS);
  });

  it('o gerador é determinístico: a mesma semente dá a mesma geometria', () => {
    expect(JSON.stringify(geometria(41, 1))).toBe(JSON.stringify(geometria(41, 1)));
    expect(JSON.stringify(geometria(41, 1))).not.toBe(JSON.stringify(geometria(59, 1)));
  });

  /* defeito plantado: a mesma conferência acusa a casca sem uma face e o sólido com um vértice puxado */
  it('acusa a casca com uma face a menos', () => {
    const { operandos, n } = corre(41, 1, 'unir');
    expect(n.orfaos).toEqual([]);
    const c = conferir(operandos, 'unir', n);
    expect(c.abertas).toBe(0);
    expect(arestasSemPar(n, c.faces.slice(1))).toBeGreaterThan(0);
  });

  it('acusa o sólido com um vértice puxado para fora, pelo volume', () => {
    const { operandos, n } = corre(41, 1, 'unir');
    const c = conferir(operandos, 'unir', n);
    const limite = LIMITE_RELATIVO_DO_TESTE * Math.abs(c.esperado);
    expect(c.diferencaAbsoluta).toBeLessThanOrEqual(limite);
    const v = n.F.get(c.faces[0]).vs[0];
    const p = n.V.get(v);
    n.V.set(v, [p[0] + 0.5, p[1] + 0.5, p[2] + 0.5]);
    const torto = diferencaDeVolume(volumeDaMalha(n, c.faces), c.esperado);
    expect(torto.diferencaAbsoluta).toBeGreaterThan(limite);
  });
});

describe('a tabela de tolerâncias', () => {
  it('toda linha diz o que decide, a unidade e a natureza, e o valor é finito e positivo', () => {
    for (const [nome, l] of Object.entries(TOLERANCIAS)) {
      expect(['relativa', 'adimensional', 'absoluta', 'mista'], nome).toContain(l.natureza);
      expect(l.unidade.length, nome).toBeGreaterThan(0);
      expect(l.decide.length, nome).toBeGreaterThan(0);
      expect(Number.isFinite(l.valor) && l.valor > 0, nome).toBe(true);
      expect(T[nome]).toBe(l.valor);
    }
  });

  it('o que deriva da escala é proporcional a ela, acima do piso (potência de dois: exato)', () => {
    for (const meia of [1e-2, 1, 1e3]) {
      const d = derivarDaCaixa(meia), d2 = derivarDaCaixa(meia * 2);
      expect(d2.tetoDaCorrecao).toBe(d.tetoDaCorrecao * 2);
      expect(d2.tolSolda).toBe(d.tolSolda * 2);
      expect(d2.pisoDePrecisao).toBe(d.pisoDePrecisao * 2);
      expect(d2.razaoMaxima).toBe(d.razaoMaxima * 2);
      expect(d2.cuboSemVolume).toBe(d.cuboSemVolume * 8);
    }
  });

  it('as derivadas repetem as contas que o arquivo das booleanas fazia', () => {
    const meia = 0.43;
    const d = derivarDaCaixa(meia);
    expect(d.tolSolda).toBe(Math.max(meia, 1e-9) * 2 ** -15);
    expect(d.tetoDaCorrecao).toBe(Math.max(meia, 1e-9) * 2 ** -15);
    expect(d.pisoDePrecisao).toBe(Math.max(meia, 1e-9) * 2 ** -19);
    expect(d.escalaDoPoligono).toBe(meia * 1e-6);
    expect(d.escalaDaPeca).toBe(Math.max(1e-9, 2 * meia));
  });
});

/* os limites dos casos conhecidos, com números fixos do teste (nenhum lido da tabela): se a tabela afrouxar, estes reprovam */
describe('a tabela não afrouxa o que a conferência precisa pegar', () => {
  const parede = (nome) => JSON.parse(readFileSync(new URL('../../../tools/fixtures/booleana-por-volume/parede-abaixo-de-15-um-no-subtrair.json', import.meta.url), 'utf8')).variantes.find((v) => v.nome === nome).passos;

  it('a parede de 15 µm, que erra 1,7% de volume, é recusada por volume; a de 100 µm, que erra 0,14%, passa', () => {
    expect(motivos(nucleo(parede('parede-15um')))).toMatch(/o volume do resultado difere do da Manifold direta/);
    expect(nucleo(parede('parede-100um')).orfaos).toEqual([]);
  });

  it('dois cubos idênticos unidos em escala 1e-3, 1 e 1e3 voltam a ser o primeiro: seis faces, pela atribuição de triângulos coplanares', () => {
    for (const lado of [1e-3, 1, 1e3]) {
      const n = nucleo([['cubo', { origemId: 1, lado }], ['cubo', { origemId: 2, lado }], ['unir', { origemId: 9, solidos: [{ origem: { op: 'cubo', id: 1 } }, { origem: { op: 'cubo', id: 2 } }] }]]);
      expect(n.orfaos, `lado ${lado}`).toEqual([]);
      expect((n.origens.get(9) ?? []).flatMap((r) => r.faces).filter((f) => n.F.has(f)).length, `lado ${lado}`).toBe(6);
    }
  });

  it('a escala do polígono coplanar acompanha a escala da peça, sem piso absoluto: 1e-6 da meia caixa em qualquer escala', () => {
    for (const meia of [1e-3, 1e-2, 1, 1e3]) expect(derivarDaCaixa(meia).escalaDoPoligono / meia).toBeCloseTo(1e-6, 15);
  });

  it('a solda e o teto de correção valem 2^-15 da meia caixa, e a aresta curta 2^-19, com números fixos', () => {
    expect(derivarDaCaixa(1).tolSolda).toBe(2 ** -15);
    expect(derivarDaCaixa(1).tetoDaCorrecao).toBe(2 ** -15);
    expect(derivarDaCaixa(1).pisoDePrecisao).toBe(2 ** -19);
    expect(derivarDaCaixa(1).razaoMaxima).toBe(2 ** -20);
  });
});

/* nenhum limite numérico fica solto em `booleanas.js`: todo literal em notação científica (1e-9, 2e-9, 6e-6, 1e3) fora de comentário e de texto
   vem da tabela. A lista de exceções é vazia. */
describe('booleanas.js lê todas as tolerâncias da tabela', () => {
  const EXCECOES = [];
  const semComentarios = (codigo) => {
    let saida = '', i = 0;
    while (i < codigo.length) {
      const c = codigo[i], d = codigo[i + 1];
      if (c === '/' && d === '*') { const f = codigo.indexOf('*/', i + 2); i = f < 0 ? codigo.length : f + 2; saida += ' '; continue; }
      if (c === '/' && d === '/') { const f = codigo.indexOf('\n', i); i = f < 0 ? codigo.length : f; continue; }
      if (c === '`' || c === "'" || c === '"') {
        let j = i + 1;
        while (j < codigo.length && codigo[j] !== c) { if (codigo[j] === '\\') j++; j++; }
        saida += c + c; i = j + 1; continue;
      }
      saida += c; i++;
    }
    return saida;
  };
  const codigo = semComentarios(readFileSync(new URL('./booleanas.js', import.meta.url), 'utf8'));

  it('nenhum literal em notação científica fora de comentário e de texto', () => {
    const achados = [...codigo.matchAll(/(?<![\w.])\d+(?:\.\d+)?[eE][-+]?\d+/g)].map((m) => m[0]).filter((l) => !EXCECOES.includes(l));
    expect(achados).toEqual([]);
  });

  it('a medida acusa o defeito plantado: um literal solto numa conta é achado, um comentário não', () => {
    expect([...semComentarios('const a = x < 1e-9; // 1e-12\n/* 1e-3 */ const b = `1e-4`;').matchAll(/(?<![\w.])\d+(?:\.\d+)?[eE][-+]?\d+/g)].map((m) => m[0])).toEqual(['1e-9']);
  });
});

