/* booleanas-por-escala.test.mjs — teste de propriedade da booleana em geometria gerada por sementes fixas, em várias escalas (plano da
   booleana conferida por volume, fatia 3). Para caixas e cilindros deslocados, `unir`, `subtrair` e `intersectar` entregam casca
   fechada e volume dentro de 0,5% do da Manifold direta sobre os mesmos operandos, ou uma recusa que diz o motivo. O gerador é próprio
   e determinístico (mulberry32): nada de `Math.random`. A medida é provada com defeito plantado: a casca com uma face a menos e o
   sólido com um vértice puxado são acusados pela mesma conferência. */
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
function geometria(semente, escala) {
  const r = gerador(semente);
  const entre = (a, b) => a + (b - a) * r();
  const solido = (origemId, em) => {
    if (r() < 0.5) return ['cubo', { origemId, larg: entre(0.5, 1.5) * escala, alt: entre(0.5, 1.5) * escala, prof: entre(0.5, 1.5) * escala, em }];
    return ['cilindro', { origemId, raio: entre(0.3, 0.7) * escala, altura: entre(0.6, 1.6) * escala, lados: 12 + 2 * Math.floor(r() * 6), em }];
  };
  const a = solido(1, [0, 0, 0]);
  const b = solido(2, [0, 1, 2].map(() => (r() < 0.5 ? -1 : 1) * entre(0.15, 0.6) * escala));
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
const corre = (semente, escala, op) => {
  const operandos = geometria(semente, escala);
  const alias = operandos.flatMap(([tipo, a], k) => (tipo === 'cilindro' ? [aliasDoCilindro(`c${k}`, a.origemId)] : []));
  const solido = ([tipo, a], k) => (tipo === 'cilindro' ? { alias: `c${k}` } : { origem: { op: tipo, id: a.origemId } });
  const passos = [...operandos, [op, { origemId: 9, solidos: operandos.map(solido) }]];
  return { operandos, passos, n: nucleo(passos, {}, {}, {}, null, alias) };
};

describe('booleana em geometria gerada, em várias escalas', () => {
  let aceitas = 0, recusadas = 0;
  for (const escala of ESCALAS) for (const op of OPERACOES) {
    it(`${op} em escala ${escala}: casca fechada e volume dentro de ${TOLERANCIAS.volumeRelativo.valor * 100}% da Manifold, ou recusa com motivo`, () => {
      for (const semente of SEMENTES) {
        const { operandos, n } = corre(semente, escala, op);
        if (n.orfaos.length) {
          recusadas++;
          expect(motivos(n), `semente ${semente}`).toMatch(/\S/);
          continue;
        }
        aceitas++;
        const c = conferir(operandos, op, n);
        expect(c.faces.length, `semente ${semente}`).toBeGreaterThan(0);
        expect(c.abertas, `semente ${semente}: arestas sem par`).toBe(0);
        const limite = Math.max(T.volumeRelativo * Math.abs(c.esperado), 1e-9 * (Math.abs(c.esperado) + 1e-30));
        expect(c.diferencaAbsoluta, `semente ${semente}: entregue ${c.entregue} esperado ${c.esperado}`).toBeLessThanOrEqual(limite);
      }
    });
  }

  it('a maior parte da geometria gerada é aceita (a recusa é a exceção, não o caminho)', () => {
    expect(aceitas + recusadas).toBe(ESCALAS.length * OPERACOES.length * SEMENTES.length);
    expect(aceitas).toBeGreaterThanOrEqual(0.9 * (aceitas + recusadas));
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
    const limite = T.volumeRelativo * Math.abs(c.esperado);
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
