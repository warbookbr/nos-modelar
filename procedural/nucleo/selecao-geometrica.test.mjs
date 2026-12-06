/* selecao-geometrica.test.mjs — `sel.onde`: face e aresta por propriedade geométrica, sem identificador numérico.
   As expectativas vêm de contas sobre as coordenadas da malha que o próprio núcleo devolve (todos os cantos de uma
   face no mesmo y, o par de pontas de uma aresta), nunca de ids escritos à mão. */
import { describe, expect, it } from 'vitest';
import { neutroCanonico, nucleo } from './entrada.js';
import { normalDaFace } from './nucleo.js';
import { lerOnde, prepararRaios, resolverOnde } from './selecao-geometrica.js';
import { sha256Hex } from './sha256.js';

const rodar = (passos) => nucleo(passos, {}, {}, {}, null, [], {});
const CAIXA = [['cubo', { origemId: 1, larg: 2, alt: 1, prof: 3 }]];
const CILINDRO = [['cilindro', { origemId: 1, raio: 1, altura: 2, lados: 8 }]];
const DUAS_CAIXAS = [
  ['cubo', { origemId: 1, larg: 2, alt: 1, prof: 3 }],
  ['cubo', { origemId: 2, larg: 1, alt: 2, prof: 1, em: [5, 0, 0] }],
];
const ORIGEM_1 = { op: 'cubo', id: 1 };

const pontos = (n, vs) => vs.map((v) => n.V.get(v));
const todosEm = (n, vs, eixo, valor) => pontos(n, vs).every((p) => Math.abs(p[eixo] - valor) < 1e-9);

/* faces escolhidas por um `sel`, lidas por uma peça nomeada: o caminho que a receita usa */
function facesDe(passos, sel) {
  const n = rodar([...passos, ['parte', { nome: 'alvo', sel }]]);
  const ids = [...n.F.values()].filter((f) => f.parte === 'alvo').map((f) => f.id).sort((a, b) => a - b);
  return { n, ids };
}
/* `onde` direto sobre a malha, para ler também as arestas. O leitor cobre só números e vetores literais; nome de PARAM
   é provado pelo núcleo inteiro, nos testes por `sel`. */
const leitor = (n) => ({ V: n.V, F: n.F, num: (x) => x, vec: (a) => a });
function onde(passos, pedido, base = null) {
  const n = rodar(passos);
  const lido = lerOnde(leitor(n), pedido);
  if (lido.erro) return { erro: lido.erro, n };
  return { ...resolverOnde(leitor(n), lido.onde, base, normalDaFace), n };
}

describe('faces por direção da normal', () => {
  it('numa caixa, a face de cima é a única com normal a até 5 graus de +y', () => {
    const { n, ids } = facesDe(CAIXA, { onde: { normal: { dir: [0, 1, 0], ate: 5 } } });
    expect(n.orfaos).toEqual([]);
    expect(ids).toHaveLength(1);
    const vs = n.F.get(ids[0]).vs;
    expect(todosEm(n, vs, 1, 1)).toBe(true);
    expect(normalDaFace(n.V, vs)[1]).toBeCloseTo(1, 12);
  });

  it('a abertura do cone conta: 90 graus de +y pega as quatro laterais e o topo, e a de baixo fica de fora', () => {
    const { n, ids } = facesDe(CAIXA, { onde: { normal: { dir: [0, 1, 0], ate: 90 } } });
    expect(ids).toHaveLength(5);
    expect(ids.some((id) => todosEm(n, n.F.get(id).vs, 1, 0))).toBe(false);
  });

  it('o vetor não precisa vir normalizado nem alinhado a um eixo', () => {
    const a = facesDe(CAIXA, { onde: { normal: { dir: [0, 7, 0], ate: 1 } } });
    const b = facesDe(CAIXA, { onde: { normal: { dir: [1, 1, 0], ate: 50 } } });
    expect(a.ids).toHaveLength(1);
    expect(b.ids).toHaveLength(2);
  });

  it('aceita nome de PARAM no vetor e no ângulo', () => {
    const n = nucleo([...CAIXA, ['parte', { nome: 'alvo', sel: { onde: { normal: { dir: 'cima', ate: 'abertura' } } } }]], { abertura: 5, cima: [0, 1, 0] }, {}, {}, null, [], {});
    expect(n.orfaos).toEqual([]);
    expect([...n.F.values()].filter((f) => f.parte === 'alvo')).toHaveLength(1);
  });
});

describe('faces por posição extrema', () => {
  it('a face mais à frente (z máximo) é a que tem todos os cantos em z = metade da profundidade', () => {
    const { n, ids } = facesDe(CAIXA, { onde: { extremo: { eixo: 'z', lado: 'max' } } });
    expect(ids).toHaveLength(1);
    expect(todosEm(n, n.F.get(ids[0]).vs, 2, 1.5)).toBe(true);
  });

  it('o lado min pega a de trás, e o eixo x a lateral esquerda', () => {
    const tras = facesDe(CAIXA, { onde: { extremo: { eixo: 'z', lado: 'min' } } });
    expect(todosEm(tras.n, tras.n.F.get(tras.ids[0]).vs, 2, -1.5)).toBe(true);
    const esq = facesDe(CAIXA, { onde: { extremo: { eixo: 'x', lado: 'min' } } });
    expect(todosEm(esq.n, esq.n.F.get(esq.ids[0]).vs, 0, -1)).toBe(true);
  });

  it('a tolerância soma as faces que ficam a até tol do extremo', () => {
    // as quatro laterais têm o centro em y = 0,5 e a de cima em y = 1: com tol 0,5 entram as cinco
    expect(facesDe(CAIXA, { onde: { extremo: { eixo: 'y', lado: 'max' } } }).ids).toHaveLength(1);
    expect(facesDe(CAIXA, { onde: { extremo: { eixo: 'y', lado: 'max', tol: 0.5 } } }).ids).toHaveLength(5);
    expect(facesDe(CAIXA, { onde: { extremo: { eixo: 'y', lado: 'max', tol: 0.49 } } }).ids).toHaveLength(1);
  });

  it('o extremo é medido entre os que sobraram da normal: a mais alta entre as que olham para os lados', () => {
    const r = onde(CAIXA, { normal: { dir: [1, 0, 0], ate: 90 }, extremo: { eixo: 'x', lado: 'max' } });
    expect(r.faces).toHaveLength(1);
    expect(todosEm(r.n, r.n.F.get(r.faces[0]).vs, 0, 1)).toBe(true);
  });
});

describe('faces por distância ao eixo (radial)', () => {
  /* o cilindro de raio 1 e 8 lados tem eixo y: as duas tampas têm o centro no eixo, e as oito laterais a cos(22,5°) = 0,924 dele */
  const LATERAL = Math.cos(Math.PI / 8);
  it('min separa as laterais das tampas, e max as tampas das laterais', () => {
    const laterais = facesDe(CILINDRO, { onde: { radial: { eixo: 'y', min: 0.5 } } });
    expect(laterais.n.orfaos).toEqual([]);
    expect(laterais.ids).toHaveLength(8);
    const tampas = facesDe(CILINDRO, { onde: { radial: { eixo: 'y', max: 0.5 } } });
    expect(tampas.ids).toHaveLength(2);
    expect(laterais.ids.filter((id) => tampas.ids.includes(id))).toEqual([]);
  });

  it('a faixa vale nos dois sentidos e a distância é ao eixo, e não à origem', () => {
    expect(facesDe(CILINDRO, { onde: { radial: { eixo: 'y', min: LATERAL - 1e-3, max: LATERAL + 1e-3 } } }).ids).toHaveLength(8);
    expect(facesDe(CILINDRO, { onde: { radial: { eixo: 'y', min: LATERAL + 0.01 } } }).n.orfaos.some((o) => o.ref === 'sel.onde')).toBe(true);
    // o eixo x passa longe do centro das tampas (a 1 de altura): só as laterais baixas e a tampa de baixo ficam perto dele
    const doEixoX = facesDe(CILINDRO, { onde: { radial: { eixo: 'x', max: 0.5 } } });
    expect(doEixoX.n.orfaos).toEqual([]);
    expect(doEixoX.ids.length).toBeGreaterThan(0);
    expect(doEixoX.ids.length).toBeLessThan(10);
  });

  it('`por` desloca o eixo: com o eixo a 3 do cilindro nenhuma face fica a menos de 1', () => {
    expect(facesDe(CILINDRO, { onde: { radial: { eixo: 'y', por: [3, 0, 0], max: 1 } } }).n.orfaos.some((o) => o.ref === 'sel.onde')).toBe(true);
    expect(facesDe(CILINDRO, { onde: { radial: { eixo: 'y', por: [3, 0, 0], max: 2.5 } } }).ids.length).toBeGreaterThan(0);
  });

  it('combina com a normal e a origem, e escolhe arestas pelo ponto médio', () => {
    const topo = facesDe(CILINDRO, { onde: { normal: { dir: [0, 1, 0], ate: 5 }, radial: { eixo: 'y', max: 0.5 } } });
    expect(topo.ids).toHaveLength(1);
    const arestas = onde(CILINDRO, { alvo: 'aresta', tipo: 'viva', angulo: 60, radial: { eixo: 'y', min: LATERAL - 1e-3 } });
    expect(arestas.erro).toBeUndefined();
    expect(arestas.arestas).toHaveLength(16);
  });

  it('recusa o que não é uma faixa de distância', () => {
    for (const [radial, mensagem] of [
      [{ eixo: 'y' }, /radial pede min, max ou os dois/],
      [{ eixo: 'w', min: 1 }, /radial.eixo só aceita/],
      [{ eixo: 'y', min: -1 }, /radial.min é uma distância e não pode ser negativa/],
      [{ eixo: 'y', min: 2, max: 1 }, /radial.min \(2\) passa de radial.max \(1\)/],
      [{ eixo: 'y', min: 1, cor: 1 }, /radial precisa ser/],
      [{ eixo: 'y', min: 1, por: [0, 0] }, /radial.por precisa ser \[x,y,z\] finito/],
    ]) {
      const n = rodar(CILINDRO);
      expect(lerOnde(leitor(n), { radial }).erro, JSON.stringify(radial)).toMatch(mensagem);
    }
  });
});

describe('faces por setor angular em torno do eixo (setor)', () => {
  /* o ângulo do centro da face, medido como o setor o mede (eixo y: de +z para +x), para a conta do teste não repetir o seletor */
  const angulo = (n, id) => {
    const vs = n.F.get(id).vs.map((v) => n.V.get(v));
    const cx = vs.reduce((t, p) => t + p[0], 0) / vs.length, cz = vs.reduce((t, p) => t + p[2], 0) / vs.length;
    return (((Math.atan2(cx, cz) * 180) / Math.PI) + 360) % 360;
  };
  const laterais = (n) => [...n.F.values()].filter((f) => Math.abs(n.V.get(f.vs[0])[1] - n.V.get(f.vs[1])[1]) < 1e-9 || f.vs.length === 4).map((f) => f.id);
  const dentro = (a, de, largura) => ((a - de + 360) % 360) <= largura;

  it('dois setores de meia volta repartem as oito laterais, e o que sai é o que a conta dos ângulos diz', () => {
    const a = facesDe(CILINDRO, { onde: { radial: { eixo: 'y', min: 0.5 }, setor: { eixo: 'y', de: 10, ate: 190 } } });
    const b = facesDe(CILINDRO, { onde: { radial: { eixo: 'y', min: 0.5 }, setor: { eixo: 'y', de: 190, ate: 370 } } });
    expect(a.n.orfaos).toEqual([]);
    expect(a.ids).toHaveLength(4);
    expect(b.ids).toHaveLength(4);
    expect(a.ids.filter((id) => b.ids.includes(id))).toEqual([]);
    for (const id of a.ids) expect(dentro(angulo(a.n, id), 10, 180)).toBe(true);
    for (const id of b.ids) expect(dentro(angulo(b.n, id), 190, 180)).toBe(true);
  });

  it('o setor que passa por 360 pega os dois lados do zero', () => {
    const n = rodar(CILINDRO);
    const esperado = laterais(n).filter((id) => n.F.get(id).vs.length === 4 && dentro(angulo(n, id), 340, 50));
    const r = facesDe(CILINDRO, { onde: { radial: { eixo: 'y', min: 0.5 }, setor: { eixo: 'y', de: 340, ate: 30 } } });
    expect(r.ids.length).toBeGreaterThan(0);
    expect(r.ids).toEqual(esperado.sort((x, y) => x - y));
  });

  it('o setor de 0 a 360 pega tudo que tem ângulo, e a tampa sobre o eixo não tem', () => {
    expect(facesDe(CILINDRO, { onde: { setor: { eixo: 'y', de: 0, ate: 360 } } }).ids).toHaveLength(8);
  });

  it('combina com grupo e origem: o setor escolhe dentro da origem citada', () => {
    const r = facesDe(DUAS_CAIXAS, { origem: ORIGEM_1, onde: { setor: { eixo: 'y', por: [0, 0, 0], de: 0, ate: 359 } } });
    expect(r.n.orfaos).toEqual([]);
    expect(r.ids.length).toBeGreaterThan(0);
    expect(r.ids.length).toBeLessThanOrEqual(6);
  });

  it('serve também para a aresta, pelo ponto médio', () => {
    const r = onde(CILINDRO, { alvo: 'aresta', tipo: 'viva', angulo: 60, radial: { eixo: 'y', min: 0.9 }, setor: { eixo: 'y', de: 0, ate: 180 } });
    expect(r.erro).toBeUndefined();
    expect(r.arestas.length).toBeGreaterThan(0);
    expect(r.arestas.length).toBeLessThan(16);
  });

  it('recusa o que não é um setor, dizendo o campo', () => {
    for (const [setor, mensagem] of [
      [{ eixo: 'y' }, /setor pede de e ate/],
      [{ eixo: 'w', de: 0, ate: 10 }, /setor.eixo só aceita/],
      [{ eixo: 'y', de: 0, ate: 400 }, /passa de 360 graus de largura/],
      [{ eixo: 'y', de: 0, ate: 10, cor: 1 }, /setor precisa ser/],
      [{ eixo: 'y', de: 0, ate: 10, por: [0, 0] }, /setor.por precisa ser \[x,y,z\] finito/],
    ]) {
      const n = rodar(CILINDRO);
      expect(lerOnde(leitor(n), { setor }).erro, JSON.stringify(setor)).toMatch(mensagem);
    }
  });
});

describe('face plana', () => {
  it('todas as faces de uma caixa e de um cilindro facetado são planas', () => {
    expect(onde(CAIXA, { tipo: 'plana' }).faces).toHaveLength(6);
    expect(onde(CILINDRO, { tipo: 'plana' }).faces).toHaveLength(10);
    expect(() => onde(CAIXA, { tipo: 'empenada' })).not.toThrow();
  });

  it('um canto levantado empena a face de cima: ela sai de plana e entra em empenada', () => {
    const passos = [...CAIXA, ['moveV', { v: 4, d: [0, 0.3, 0] }]];
    const plana = onde(passos, { tipo: 'plana', normal: { dir: [0, 1, 0], ate: 30 } });
    const empenada = onde(passos, { tipo: 'empenada' });
    expect(empenada.faces).toHaveLength(1);
    expect(plana.erro).toMatch(/seleção onde vazia/);
  });
});

describe('arestas', () => {
  it('uma caixa tem 12 arestas vivas acima de 45 graus, e nenhuma lisa nem de borda', () => {
    const viva = onde(CAIXA, { tipo: 'viva', angulo: 45 });
    expect(viva.arestas).toHaveLength(12);
    expect(viva.vertices).toHaveLength(8);
    expect(onde(CAIXA, { tipo: 'lisa', angulo: 45 }).erro).toMatch(/seleção onde vazia/);
    expect(onde(CAIXA, { tipo: 'borda' }).erro).toMatch(/seleção onde vazia/);
  });

  it('acima é estritamente acima: a quina de 90 graus entra em 89,9 e fica de fora em 90', () => {
    expect(onde(CAIXA, { tipo: 'viva', angulo: 89.9 }).arestas).toHaveLength(12);
    expect(onde(CAIXA, { tipo: 'viva', angulo: 90 }).erro).toMatch(/seleção onde vazia/);
    expect(onde(CAIXA, { tipo: 'lisa', angulo: 90 }).arestas).toHaveLength(12);
  });

  it('as arestas de cima de uma caixa: as quatro que ficam em y máximo', () => {
    const r = onde(CAIXA, { alvo: 'aresta', extremo: { eixo: 'y', lado: 'max' } });
    expect(r.arestas).toHaveLength(4);
    for (const [a, b] of r.arestas) expect(todosEm(r.n, [a, b], 1, 1)).toBe(true);
  });

  it('as arestas da face de cima por normal dão as mesmas quatro, e a de cima à frente é uma só', () => {
    const porNormal = onde(CAIXA, { alvo: 'aresta', normal: { dir: [0, 1, 0], ate: 5 } });
    const porPosicao = onde(CAIXA, { alvo: 'aresta', extremo: { eixo: 'y', lado: 'max' } });
    expect(porNormal.arestas).toEqual(porPosicao.arestas);
    const frente = onde(CAIXA, { alvo: 'aresta', normal: { dir: [0, 1, 0], ate: 5 }, extremo: { eixo: 'z', lado: 'max' } });
    expect(frente.arestas).toHaveLength(1);
    expect(todosEm(frente.n, frente.arestas[0], 2, 1.5)).toBe(true);
    expect(todosEm(frente.n, frente.arestas[0], 1, 1)).toBe(true);
  });

  it('a tolerância larga soma as arestas de baixo (centro em y = 0) e as verticais (centro em y = 0,5)', () => {
    const r = onde(CAIXA, { alvo: 'aresta', extremo: { eixo: 'y', lado: 'min', tol: 0.5 } });
    expect(r.arestas).toHaveLength(8);   // 4 de baixo (y = 0) e 4 verticais (centro em y = 0,5)
  });

  it('aresta de borda: ao apagar a tampa, as quatro arestas do vão passam a ter uma face só', () => {
    const n0 = rodar(CAIXA);
    const topo = [...n0.F.values()].find((f) => todosEm(n0, f.vs, 1, 1));
    const passos = [...CAIXA, ['apagaFace', { face: topo.id }]];
    const borda = onde(passos, { tipo: 'borda' });
    expect(borda.arestas).toHaveLength(4);
    for (const [a, b] of borda.arestas) expect(todosEm(borda.n, [a, b], 1, 1)).toBe(true);
    expect(onde(passos, { tipo: 'viva', angulo: 45 }).arestas).toHaveLength(8);
  });

  it('num cilindro de 8 lados, as arestas da tampa de cima são as 8 vivas acima de 60 graus em y máximo', () => {
    const todas = onde(CILINDRO, { tipo: 'viva', angulo: 60 });
    expect(todas.arestas).toHaveLength(16);   // as duas bordas de tampa; as 8 verticais dobram 45 graus
    const tampa = onde(CILINDRO, { tipo: 'viva', angulo: 60, extremo: { eixo: 'y', lado: 'max' } });
    expect(tampa.arestas).toHaveLength(8);
    for (const [a, b] of tampa.arestas) expect(todosEm(tampa.n, [a, b], 1, 2)).toBe(true);
    expect(tampa.vertices).toHaveLength(8);
    expect(onde(CILINDRO, { tipo: 'viva', angulo: 30 }).arestas).toHaveLength(24);
    expect(onde(CILINDRO, { tipo: 'lisa', angulo: 30 }).erro).toMatch(/seleção onde vazia/);
    expect(onde(CILINDRO, { alvo: 'aresta', normal: { dir: [0, -1, 0], ate: 1 } }).arestas).toHaveLength(8);
  });

  it('o tipo decide o alvo quando ele é omitido, e a aresta não devolve face', () => {
    const r = onde(CAIXA, { tipo: 'viva', angulo: 45 });
    expect(r.faces).toEqual([]);
    expect(r.arestas).toHaveLength(12);
  });
});

describe('combinação com os outros seletores', () => {
  it('a face de cima só da origem pedida: sem origem são duas caixas, com origem é uma', () => {
    const sozinha = facesDe(DUAS_CAIXAS, { onde: { normal: { dir: [0, 1, 0], ate: 5 } } });
    expect(sozinha.ids).toHaveLength(2);
    const dentro = facesDe(DUAS_CAIXAS, { origem: ORIGEM_1, onde: { normal: { dir: [0, 1, 0], ate: 5 } } });
    expect(dentro.ids).toHaveLength(1);
    expect(todosEm(dentro.n, dentro.n.F.get(dentro.ids[0]).vs, 1, 1)).toBe(true);
    const outra = facesDe(DUAS_CAIXAS, { origem: { op: 'cubo', id: 2 }, onde: { normal: { dir: [0, 1, 0], ate: 5 } } });
    expect(todosEm(outra.n, outra.n.F.get(outra.ids[0]).vs, 1, 2)).toBe(true);
  });

  it('o extremo vale dentro da origem: a mais alta da caixa baixa não é a da caixa alta', () => {
    const baixa = facesDe(DUAS_CAIXAS, { origem: ORIGEM_1, onde: { extremo: { eixo: 'y', lado: 'max' } } });
    expect(todosEm(baixa.n, baixa.n.F.get(baixa.ids[0]).vs, 1, 1)).toBe(true);
    const geral = facesDe(DUAS_CAIXAS, { onde: { extremo: { eixo: 'y', lado: 'max' } } });
    expect(geral.ids).toHaveLength(1);
    expect(todosEm(geral.n, geral.n.F.get(geral.ids[0]).vs, 1, 2)).toBe(true);
  });

  it('interseção com grupo: onde filtra dentro da parte nomeada (lida pela cor, porque a face já tem parte)', () => {
    const passos = [...DUAS_CAIXAS, ['parte', { nome: 'torre', sel: { origem: { op: 'cubo', id: 2 } } }]];
    const n = rodar([...passos, ['pincel', { modo: 'face', cor: '#123456', sel: { grupo: 'torre', onde: { normal: { dir: [0, 1, 0], ate: 5 } } } }]]);
    expect(n.orfaos).toEqual([]);
    const pintadas = [...n.F.values()].filter((f) => f.cor === '#123456');
    expect(pintadas).toHaveLength(1);
    expect(todosEm(n, pintadas[0].vs, 1, 2)).toBe(true);
  });

  it('as arestas vivas de uma origem só são as 12 dela, não as 24 da malha', () => {
    const n = rodar(DUAS_CAIXAS);
    const lido = lerOnde(leitor(n), { tipo: 'viva', angulo: 45 });
    const tudo = resolverOnde(leitor(n), lido.onde, null, normalDaFace);
    expect(tudo.arestas).toHaveLength(24);
    const sel = nucleo([...DUAS_CAIXAS, ['parte', { nome: 'alvo', sel: { origem: ORIGEM_1 } }]], {}, {}, {}, null, [], {});
    const base = { faces: new Set([...sel.F.values()].filter((f) => f.parte === 'alvo').map((f) => f.id)) };
    const dentro = resolverOnde(leitor(n), lido.onde, base, normalDaFace);
    expect(dentro.arestas).toHaveLength(12);
    expect(dentro.arestas.every(([a, b]) => a < 8 && b < 8)).toBe(true);
  });

  it('sem onde nada muda: a origem sozinha continua selecionando as seis faces dela', () => {
    const { ids } = facesDe(DUAS_CAIXAS, { origem: ORIGEM_1 });
    expect(ids).toHaveLength(6);
  });
});

describe('determinismo', () => {
  it('a mesma seleção dá a mesma lista, ordenada, em execuções repetidas', () => {
    const pedido = { alvo: 'aresta', tipo: 'viva', angulo: 30 };
    const execucoes = Array.from({ length: 5 }, () => JSON.stringify(onde(CILINDRO, pedido, null)));
    // o n (malha) entra no objeto: compara só o que a seleção devolveu
    const so = (s) => { const { n, ...resto } = JSON.parse(s); return JSON.stringify(resto); };
    expect(new Set(execucoes.map(so)).size).toBe(1);
    const r = JSON.parse(so(execucoes[0]));
    const ordenado = [...r.arestas].sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    expect(r.arestas).toEqual(ordenado);
  });

  it('a peça que usa a seleção tem o mesmo canon a cada execução', () => {
    const passos = [...CAIXA, ['extruda', { sel: { onde: { normal: { dir: [0, 1, 0], ate: 5 } } }, dist: 0.5 }]];
    const hashes = new Set(Array.from({ length: 4 }, () => sha256Hex(JSON.stringify(neutroCanonico(rodar(passos))))));
    expect(hashes.size).toBe(1);
  });
});

describe('recusas', () => {
  const orfao = (sel, passos = CAIXA) => {
    const n = rodar([...passos, ['parte', { nome: 'alvo', sel }]]);
    return n.orfaos.find((o) => String(o.ref).startsWith('sel'));
  };

  it('seleção vazia grita com o campo e com o que foi pedido', () => {
    const o = orfao({ onde: { normal: { dir: [1, 1, 0], ate: 10 } } });
    expect(o.ref).toBe('sel.onde');
    expect(o.motivo).toMatch(/seleção onde vazia: nenhuma face satisfaz normal a ate 10° de \[1, 1, 0\]/);
    expect(o.motivo).toMatch(/6 face\(s\) candidata\(s\) → 0 após normal/);
  });

  it('vazio dentro de uma origem diz que a base eram as outras chaves', () => {
    const vazio = orfao({ origem: ORIGEM_1, onde: { tipo: 'borda', alvo: 'aresta' } }, DUAS_CAIXAS);
    expect(vazio.ref).toBe('sel.onde');
    expect(vazio.motivo).toMatch(/dentro do que as outras chaves de sel escolheram/);
    expect(vazio.motivo).toMatch(/12 aresta\(s\) candidata\(s\) → 0 após tipo borda/);
  });

  it('seleção vazia grita mesmo numa operação que aceita seleção de vértice vazia', () => {
    const n = rodar([...CAIXA, ['transladar', { d: [0, 1, 0], sel: { onde: { normal: { dir: [1, 1, 0], ate: 10 } } } }]]);
    expect(n.orfaos.some((o) => o.ref === 'sel.onde')).toBe(true);
  });

  it.each([
    [{ onde: {} }, /vazio/],
    [{ onde: [] }, /precisa ser um objeto/],
    [{ onde: { cor: 'x' } }, /chave desconhecida 'cor'/],
    [{ onde: { alvo: 'vertice', tipo: 'plana' } }, /alvo só aceita 'face' ou 'aresta'/],
    [{ onde: { alvo: 'face' } }, /informe ao menos um critério/],
    [{ onde: { tipo: 'redonda' } }, /tipo 'redonda' desconhecido/],
    [{ onde: { alvo: 'face', tipo: 'viva', angulo: 10 } }, /tipo 'viva' é de aresta/],
    [{ onde: { tipo: 'viva' } }, /tipo 'viva' pede angulo/],
    [{ onde: { tipo: 'plana', angulo: 10 } }, /angulo só acompanha/],
    [{ onde: { tipo: 'viva', angulo: 200 } }, /angulo precisa estar entre 0 e 180/],
    [{ onde: { normal: { dir: [0, 1, 0] } } }, /normal precisa ser \{dir/],
    [{ onde: { normal: { dir: [0, 0, 0], ate: 5 } } }, /vetor nulo/],
    [{ onde: { normal: { dir: [0, 1, 0], ate: -1 } } }, /normal.ate precisa estar entre 0 e 180/],
    [{ onde: { normal: { dir: [0, 1, 0], ate: 5, perto: 1 } } }, /normal precisa ser/],
    [{ onde: { extremo: { eixo: 'w', lado: 'max' } } }, /extremo.eixo só aceita/],
    [{ onde: { extremo: { eixo: 'y', lado: 'alto' } } }, /extremo.lado só aceita/],
    [{ onde: { extremo: { eixo: 'y', lado: 'max', tol: -1 } } }, /extremo.tol não pode ser negativa/],
    [{ onde: { extremo: { eixo: 'y', lado: 'max', tol: 'semParam' } } }, /extremo.tol não resolve/],
  ])('recusa %j', (sel, mensagem) => {
    const o = orfao(sel);
    expect(o, JSON.stringify(sel)).toBeDefined();
    expect(o.ref).toBe('sel.onde');
    expect(o.motivo).toMatch(/seleção onde inválida/);
    expect(o.motivo).toMatch(mensagem);
  });

  it('a chave desconhecida de sel ensina onde entre as que existem', () => {
    const o = orfao({ ondee: {} });
    expect(o.motivo).toMatch(/\bonde\b/);
  });
});

describe('operações que aceitam a seleção nova', () => {
  it('extruda sobe a face de cima escolhida pela normal, sem id', () => {
    const n = rodar([...CAIXA, ['extruda', { sel: { onde: { normal: { dir: [0, 1, 0], ate: 5 } } }, dist: 0.5 }]]);
    expect(n.orfaos).toEqual([]);
    const ys = [...n.V.values()].map((p) => p[1]);
    expect(Math.max(...ys)).toBeCloseTo(1.5, 12);
    expect(Math.min(...ys)).toBeCloseTo(0, 12);
    expect(n.V.size).toBe(12);
  });

  it('extruda dá o mesmo resultado que a face citada por id, e a face mais à frente sobe em z', () => {
    const n0 = rodar(CAIXA);
    const topo = [...n0.F.values()].find((f) => todosEm(n0, f.vs, 1, 1));
    const porId = rodar([...CAIXA, ['extruda', { face: topo.id, dist: 0.5 }]]);
    const porSel = rodar([...CAIXA, ['extruda', { sel: { origem: ORIGEM_1, onde: { extremo: { eixo: 'y', lado: 'max' } } }, dist: 0.5 }]]);
    expect(JSON.stringify(neutroCanonico(porSel))).toBe(JSON.stringify(neutroCanonico(porId)));
    const frente = rodar([...CAIXA, ['extruda', { sel: { onde: { extremo: { eixo: 'z', lado: 'max' } } }, dist: 1 }]]);
    expect(Math.max(...[...frente.V.values()].map((p) => p[2]))).toBeCloseTo(2.5, 12);
  });

  it('extruda recusa seleção de várias faces, vazia, e face junto com sel', () => {
    const varias = rodar([...CAIXA, ['extruda', { sel: { onde: { normal: { dir: [0, 1, 0], ate: 90 } } }, dist: 0.5 }]]);
    expect(varias.orfaos.map((o) => o.motivo).join('|')).toMatch(/ambígua: extruda exige exatamente uma face, e sel resolveu 5/);
    expect(varias.V.size).toBe(8);
    const vazia = rodar([...CAIXA, ['extruda', { sel: { onde: { normal: { dir: [1, 1, 0], ate: 10 } } }, dist: 0.5 }]]);
    expect(vazia.orfaos.some((o) => o.ref === 'sel.onde')).toBe(true);
    expect(vazia.V.size).toBe(8);
    const duplo = rodar([...CAIXA, ['extruda', { face: 1, sel: { tudo: true }, dist: 0.5 }]]);
    expect(duplo.orfaos.some((o) => o.ref === 'face+sel')).toBe(true);
  });

  it('arredondarAresta arredonda a aresta de cima à frente escolhida por propriedade, igual à escrita por face e índice', () => {
    const sel = { origem: ORIGEM_1, onde: { alvo: 'aresta', normal: { dir: [0, 1, 0], ate: 5 }, extremo: { eixo: 'z', lado: 'max' } } };
    const porSel = rodar([...CAIXA, ['arredondarAresta', { origemId: 9, sel, raio: 0.2, paineis: 3 }]]);
    expect(porSel.orfaos).toEqual([]);
    const porFace = rodar([...CAIXA, ['arredondarAresta', { origemId: 9, de: { op: 'cubo', id: 1, face: 'topo' }, aresta: 0, raio: 0.2, paineis: 3 }]]);
    expect(porFace.orfaos).toEqual([]);
    expect(JSON.stringify(neutroCanonico(porSel))).toBe(JSON.stringify(neutroCanonico(porFace)));
    expect(porSel.V.size).toBe(8 + 3 * 2);
    // a aresta arredondada some do canto: nenhum vértice fica no canto vivo (y = 1, z = 1,5) além do recuo
    const noCanto = [...porSel.V.values()].filter((p) => Math.abs(p[1] - 1) < 1e-9 && Math.abs(p[2] - 1.5) < 1e-9);
    expect(noCanto).toHaveLength(0);
  });

  it('arredondarAresta recusa seleção de várias arestas, de faces, e sel junto com de', () => {
    const quatro = rodar([...CAIXA, ['arredondarAresta', { origemId: 9, sel: { onde: { alvo: 'aresta', normal: { dir: [0, 1, 0], ate: 5 } } }, raio: 0.2, paineis: 3 }]]);
    expect(quatro.orfaos.map((o) => o.motivo).join('|')).toMatch(/EXATAMENTE uma aresta.*resolveu 4/);
    const deFaces = rodar([...CAIXA, ['arredondarAresta', { origemId: 9, sel: { onde: { normal: { dir: [0, 1, 0], ate: 5 } } }, raio: 0.2, paineis: 3 }]]);
    expect(deFaces.orfaos.map((o) => o.motivo).join('|')).toMatch(/resolveu 0/);
    const dobro = rodar([...CAIXA, ['arredondarAresta', { origemId: 9, sel: { tudo: true }, de: { op: 'cubo', id: 1, face: 'topo' }, aresta: 0, raio: 0.2, paineis: 3 }]]);
    expect(dobro.orfaos.some((o) => o.ref === 'sel+de')).toBe(true);
  });

  it('transladar com aresta escolhida move só as duas pontas dela', () => {
    const antes = rodar(CAIXA);
    const depois = rodar([...CAIXA, ['transladar', { d: [0, 0.25, 0], sel: { onde: { alvo: 'aresta', normal: { dir: [0, 1, 0], ate: 5 }, extremo: { eixo: 'z', lado: 'max' } } } }]]);
    const movidos = [...depois.V].filter(([v, p]) => Math.abs(p[1] - antes.V.get(v)[1]) > 1e-12);
    expect(movidos).toHaveLength(2);
    expect(movidos.every(([, p]) => Math.abs(p[2] - 1.5) < 1e-12 && Math.abs(p[1] - 1.25) < 1e-12)).toBe(true);
  });
});

describe('onde.conexo: o pedaço conexo que o raio toca', () => {
  /* uma placa de 10 por 1 por 4 partida em duas por um corte de 1 de largura em x = 0, e em três por um segundo corte em x = 3 */
  const PLACA = [
    ['cubo', { origemId: 1, larg: 10, alt: 1, prof: 4 }],
    ['cubo', { origemId: 2, larg: 1, alt: 3, prof: 6, em: [0, -1, 0] }],
    ['cubo', { origemId: 3, larg: 1, alt: 3, prof: 6, em: [3, -1, 0] }],
    ['subtrair', { origemId: 9, solidos: [{ origem: { op: 'cubo', id: 1 } }, { origem: { op: 'cubo', id: 2 } }, { origem: { op: 'cubo', id: 3 } }] }],
  ];
  const DE_SUBTRAIR = { op: 'subtrair', id: 9 };
  const pedaco = (x, extra = {}) => facesDe(PLACA, { origem: DE_SUBTRAIR, onde: { conexo: { de: [x, 5, 0], dir: [0, -1, 0], ...extra } } });
  const caixaDe = (n, ids) => {
    const xs = ids.flatMap((id) => n.F.get(id).vs.map((v) => n.V.get(v)[0]));
    return [Math.min(...xs), Math.max(...xs)];
  };

  it('escolhe cada um dos três pedaços pelo ponto visto de cima, sem citar id', () => {
    const esq = pedaco(-3); const meio = pedaco(1.5); const dir = pedaco(4.5);
    expect(esq.n.orfaos).toEqual([]);
    expect(caixaDe(esq.n, esq.ids)).toEqual([-5, -0.5]);
    expect(caixaDe(meio.n, meio.ids)).toEqual([0.5, 2.5]);
    expect(caixaDe(dir.n, dir.ids)).toEqual([3.5, 5]);
    expect(esq.ids.length + meio.ids.length + dir.ids.length).toBe(esq.n.F.size);
  });

  it('o raio que passa pelo corte e atravessa nada grita com a causa; o que vem de baixo acha a mesma peça pela outra face', () => {
    const noVao = rodar([...PLACA, ['parte', { nome: 'a', sel: { origem: DE_SUBTRAIR, onde: { conexo: { de: [0, 5, 0], dir: [0, -1, 0] } } } }]]);
    expect(noVao.orfaos.map((o) => o.motivo).join('|')).toMatch(/não toca nenhuma das \d+ face\(s\) candidata\(s\).*cai fora da peça ou num vão/);
    const deBaixo = pedaco(-3, { de: [-3, -5, 0], dir: [0, 1, 0] });
    expect(deBaixo.ids).toEqual(pedaco(-3).ids);
  });

  it('o pedaço é o conexo entre as candidatas: o filtro de outra chave vem antes e o resultado é o mesmo a cada rodada', () => {
    const so = facesDe(PLACA, { origem: DE_SUBTRAIR, onde: { normal: { dir: [0, 1, 0], ate: 5 }, conexo: { de: [-3, 5, 0], dir: [0, -1, 0] } } });
    expect(so.ids).toHaveLength(1);
    expect(pedaco(1.5).ids).toEqual(pedaco(1.5).ids);
  });

  it('ate guarda a distância do primeiro toque: a semente que passa por um vão e toca a camada de trás grita', () => {
    /* duas placas de 1 de espessura, uma sobre a outra, com 10 de distância, cortadas em x = 0 só a de cima */
    const DUAS = [
      ['cubo', { origemId: 1, larg: 10, alt: 1, prof: 4, em: [0, 10, 0] }],
      ['cubo', { origemId: 2, larg: 10, alt: 1, prof: 4 }],
      ['unir', { origemId: 3, solidos: [{ origem: { op: 'cubo', id: 1 } }, { origem: { op: 'cubo', id: 2 } }] }],
      ['cubo', { origemId: 4, larg: 1, alt: 3, prof: 6, em: [0, 9.5, 0] }],
      ['subtrair', { origemId: 5, solidos: [{ origem: { op: 'unir', id: 3 } }, { origem: { op: 'cubo', id: 4 } }] }],
    ];
    const com = (x, ate) => rodar([...DUAS, ['parte', { nome: 'p', sel: { origem: { op: 'subtrair', id: 5 }, onde: { conexo: { de: [x, 20, 0], dir: [0, -1, 0], ...(ate == null ? {} : { ate }) } } } }]]);
    /* sobre a placa de cima, o primeiro toque está a 20 - 11 = 9 */
    expect(com(-3, 10).orfaos).toEqual([]);
    expect(com(-3).orfaos).toEqual([]);
    /* no vão, o raio atravessa e tocaria a placa de baixo (a 19): sem ate nomeia a placa errada em silêncio, com ate grita */
    expect(com(0.1).orfaos.length).toBe(0);
    const grito = com(0.1, 10).orfaos.map((o) => o.motivo).join('|');
    expect(grito).toMatch(/o primeiro toque do raio de \[0.1, 20, 0\] está a 19, além de ate \(10\)/);
    expect(grito).toMatch(/a semente passou por um vão ou a chapa mudou/);
  });

  it('ate precisa ser um número maior que zero', () => {
    const l = (ate) => lerOnde(leitor(rodar(PLACA)), { conexo: { de: [0, 0, 0], dir: [0, 1, 0], ate } }).erro;
    expect(l(0)).toMatch(/conexo.ate precisa ser maior que zero/);
    expect(l(-2)).toMatch(/conexo.ate precisa ser maior que zero/);
    expect(l('x')).toMatch(/conexo.ate/);
    expect(l(5)).toBeUndefined();
  });

  it('recusa a chave mal formada ou em seleção de aresta', () => {
    expect(lerOnde(leitor(rodar(PLACA)), { conexo: { de: [0, 0, 0] } }).erro).toMatch(/conexo precisa ser/);
    expect(lerOnde(leitor(rodar(PLACA)), { alvo: 'aresta', conexo: { de: [0, 0, 0], dir: [0, 1, 0] } }).erro).toMatch(/só vale para alvo 'face'/);
    expect(lerOnde(leitor(rodar(PLACA)), { conexo: { de: [0, 0, 0], dir: [0, 0, 0] } }).erro).toMatch(/vetor nulo/);
  });
});

/* O índice em grade do raio (plano da reconstrução rápida, fatia 2): `primeiro` com a grade devolve, bit a bit, o que a varredura
   inteira devolve, numa malha sorteada com semente fixa que tem triângulo grande, triângulo degenerado, faces sobrepostas (empate de
   t, que vai para a menor face) e raios que saem de cantos, de arestas e de pontos a um fio da caixa de um triângulo. O defeito
   plantado, uma margem negativa na grade, tem de aparecer como diferença, para a comparação provar que enxerga o que a grade perde. */
describe('prepararRaios: o índice em grade de primeiro', () => {
  function sorteio(semente) {
    let s = semente >>> 0;
    return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  }
  function malhaSorteada() {
    const r = sorteio(20261203);
    const V = new Map(), F = new Map();
    let v = 0, f = 0;
    const ponto = (p) => { V.set(++v, p); return v; };
    const face = (vs) => { F.set(++f, { id: f, vs }); };
    /* um relevo de 24 x 24 quadras, em quadriláteros, e o mesmo relevo de novo por cima de um pedaço (as faces sobrepostas) */
    const altura = (i, j) => 0.3 * Math.sin(i * 0.4) * Math.cos(j * 0.3) + 0.01 * r();
    const id = [];
    for (let i = 0; i <= 24; i++) { id.push([]); for (let j = 0; j <= 24; j++) id[i].push(ponto([i / 12 - 1, altura(i, j), j / 12 - 1])); }
    for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) face([id[i][j], id[i][j + 1], id[i + 1][j + 1], id[i + 1][j]]);
    for (let i = 4; i < 10; i++) for (let j = 4; j < 10; j++) face([id[i][j], id[i][j + 1], id[i + 1][j + 1], id[i + 1][j]]);
    /* triângulos soltos, alguns grandes (cobrem muitas células), alguns degenerados (os três cantos em linha) */
    for (let k = 0; k < 300; k++) {
      const c = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1], t = k % 10 === 0 ? 1.5 : 0.05;
      const a = ponto(c), b = ponto([c[0] + t * (r() - 0.5), c[1] + t * (r() - 0.5), c[2] + t * (r() - 0.5)]);
      const d = k % 37 === 0 ? ponto([(c[0] + V.get(b)[0]) / 2, (c[1] + V.get(b)[1]) / 2, (c[2] + V.get(b)[2]) / 2]) : ponto([c[0] + t * (r() - 0.5), c[1] + t * (r() - 0.5), c[2] + t * (r() - 0.5)]);
      face([a, b, d]);
    }
    return { V, F, r };
  }
  /* os raios: ao longo de cada eixo (os dois sentidos), saindo de pontos sorteados, de cantos exatos, de pontos médios de aresta e de
     pontos a um fio da caixa (dentro e fora da folga de 1e-7); e o raio com um só eixo nulo */
  function raios(V, r) {
    const lista = [];
    const cantos = [...V.values()];
    const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [0.6, 0, -0.8], [0, -0.8, 0.6]];
    for (let k = 0; k < 900; k++) {
      const dir = dirs[k % dirs.length];
      let p;
      if (k % 4 === 0) p = [r() * 2.4 - 1.2, r() * 2.4 - 1.2, r() * 2.4 - 1.2];
      else if (k % 4 === 1) p = [...cantos[Math.floor(r() * cantos.length)]];
      else if (k % 4 === 2) { const a = cantos[Math.floor(r() * cantos.length)], b = cantos[Math.floor(r() * cantos.length)]; p = [0, 1, 2].map((e) => (a[e] + b[e]) / 2); }
      else { const a = cantos[Math.floor(r() * cantos.length)]; const fio = (k % 8 === 3 ? 0.9e-7 : 1.1e-7) * (r() < 0.5 ? -1 : 1); p = a.map((x) => x + fio * (1 + Math.abs(x))); }
      /* o ponto recua 3 ao longo do raio, para sair de fora da malha */
      lista.push({ de: p.map((x, e) => x - 3 * dir[e]), dir });
    }
    return lista;
  }
  const mesmo = (a, b) => (a === null || b === null ? a === b : a.face === b.face && Object.is(a.t, b.t) && a.ponto.every((x, k) => Object.is(x, b.ponto[k])));

  it('dá o mesmo primeiro toque da varredura inteira, bit a bit, em cada raio', () => {
    const { V, F, r } = malhaSorteada();
    const ids = [...F.keys()];
    const comGrade = prepararRaios(V, F, ids, { consultasAntesDaGrade: 1 });
    const inteira = prepararRaios(V, F, ids, { consultasAntesDaGrade: Infinity });
    let acertos = 0, empates = 0;
    for (const { de, dir } of raios(V, r)) {
      const a = inteira.primeiro(de, dir), b = comGrade.primeiro(de, dir);
      expect(mesmo(a, b), `raio de [${de}] em [${dir}]`).toBe(true);
      if (a) { acertos += 1; if (inteira.todos(de, dir).filter((h) => Math.abs(h.t - a.t) <= 1e-9).length > 1) empates += 1; }
    }
    /* a amostra exercita o que a prova pede: muitos toques e empates de t entre faces sobrepostas */
    expect(acertos).toBeGreaterThan(300);
    expect(empates).toBeGreaterThan(20);
  });

  it('a grade só se monta depois de algumas consultas, e o resultado não muda na hora em que ela entra', () => {
    const { V, F, r } = malhaSorteada();
    const ids = [...F.keys()];
    const padrao = prepararRaios(V, F, ids);
    const inteira = prepararRaios(V, F, ids, { consultasAntesDaGrade: Infinity });
    for (const { de, dir } of raios(V, r).slice(0, 120)) expect(mesmo(padrao.primeiro(de, dir), inteira.primeiro(de, dir))).toBe(true);
  });

  it('o ponto de partida não finito cai na varredura inteira, como antes', () => {
    const { V, F } = malhaSorteada();
    const ids = [...F.keys()];
    const comGrade = prepararRaios(V, F, ids, { consultasAntesDaGrade: 1 });
    const inteira = prepararRaios(V, F, ids, { consultasAntesDaGrade: Infinity });
    for (const de of [[0.1, Infinity, -3], [NaN, 0.2, -3], [0.1, 0.2, -Infinity]]) expect(mesmo(comGrade.primeiro(de, [0, 0, 1]), inteira.primeiro(de, [0, 0, 1]))).toBe(true);
  });

  /* O FUZZ DA REVISÃO (2026-12-03): malhas em escalas e deslocamentos extremos (1e15, -1e9, 1e-6), triângulos paralelos a um eixo,
     degenerados, quadrados sobrepostos e de coordenada não finita, e raios com componente quase nula (1e-12 e vizinhos, 5e-324, NaN),
     partindo de cantos e de pontos a múltiplos da folga da caixa. É a amostra que acha a borda da célula: a grade sem margem perde
     toques aqui, e a malha sorteada de cima não. */
  function fuzz(semente, opcoes) {
    let s = semente >>> 0;
    const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    const malha = (cenario) => {
      const V = new Map(), F = new Map(); let v = 0, f = 0;
      const P = (p) => { V.set(++v, p); return v; };
      const face = (vs) => F.set(++f, { id: f, vs });
      const { off = 0, esc = 1, n = 200, tam = 0.1 } = cenario;
      for (let k = 0; k < n; k++) {
        const c = [0, 1, 2].map(() => off + esc * (r() * 2 - 1));
        const t = esc * (k % 9 === 0 ? 1.2 : tam);
        const q = () => c.map((x) => x + t * (r() - 0.5));
        const tipo = k % 7;
        if (tipo === 0) { const a = q(), b = q(), d = q(); b[0] = a[0]; d[0] = a[0]; face([P(a), P(b), P(d)]); }
        else if (tipo === 1) { const a = q(), b = q(); face([P(a), P(b), P(a.map((x, i) => (x + b[i]) / 2))]); }
        else if (tipo === 2) {
          const a = q(), L = t;
          face([P(a), P([a[0] + L, a[1], a[2]]), P([a[0] + L, a[1], a[2] + L]), P([a[0], a[1], a[2] + L])]);
          face([P([...a]), P([a[0] + L, a[1], a[2]]), P([a[0] + L, a[1], a[2] + L]), P([a[0], a[1], a[2] + L])]);
        } else if (tipo === 3 && cenario.estranhos) { const a = q(), b = q(), d = q(); (k % 2 ? a : b)[k % 3] = [NaN, Infinity, -Infinity][k % 3]; face([P(a), P(b), P(d)]); }
        else face([P(q()), P(q()), P(q())]);
      }
      return { V, F };
    };
    const dirsBase = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [0.6, 0, -0.8], [0, -0.8, 0.6], [0.8, 0.6, 0]];
    const quaseNulos = [0, -0, 1e-12, -1e-12, 9.999999999e-13, 1.0000001e-12, 5e-324, 1e-300, NaN];
    const fios = [0, 0.5, 0.99, 1, 1.01, 1.5, 1.99, 2, 2.01, 3];
    const cenarios = [{}, { off: 1e6 }, { off: -1e9 }, { esc: 1e8 }, { esc: 1e-6 }, { off: 1e15 }, { estranhos: true }, { n: 1 }, { n: 2 }, { n: 3000, tam: 0.02 }, { off: -1e12, esc: 1e3 }];
    let total = 0, acertos = 0, diferentes = 0;
    for (const cen of cenarios) {
      const { V, F } = malha(cen), ids = [...F.keys()], esc = cen.esc ?? 1;
      const inteira = prepararRaios(V, F, ids, { consultasAntesDaGrade: Infinity }), comGrade = prepararRaios(V, F, ids, opcoes);
      const cantos = [...V.values()];
      for (let k = 0; k < 1500; k++) {
        const dir = dirsBase[k % dirsBase.length].slice();
        if (k % 5 === 4) dir[Math.floor(r() * 3)] = quaseNulos[Math.floor(r() * quaseNulos.length)];
        const a = cantos[Math.floor(r() * cantos.length)];
        let p;
        if (k % 6 === 0) p = a.map((x) => x + esc * (r() - 0.5));
        else if (k % 6 === 1) p = [...a];
        else { const fio = fios[Math.floor(r() * fios.length)] * 1e-7 * (r() < 0.5 ? -1 : 1); p = a.map((x) => x + fio * (1 + Math.abs(x)) * (r() < 0.5 ? 1 : -1)); }
        const recua = k % 3 === 0 ? 0 : 3 * esc;
        const de = p.map((x, e) => x - recua * (Number.isFinite(dir[e]) ? dir[e] : 0));
        if (k % 97 === 0) de[k % 3] = [NaN, Infinity, -0][k % 3];
        const a0 = inteira.primeiro(de, dir);
        total += 1; if (a0) acertos += 1;
        if (!mesmo(a0, comGrade.primeiro(de, dir))) diferentes += 1;
      }
    }
    return { total, acertos, diferentes };
  }

  it('no fuzz da revisão, a grade dá o primeiro toque da varredura inteira, bit a bit, em cada raio', () => {
    for (const semente of [1, 2]) {
      const { total, acertos, diferentes } = fuzz(semente, { consultasAntesDaGrade: 1 });
      expect(diferentes).toBe(0);
      expect(total).toBe(16500);
      expect(acertos).toBeGreaterThan(2000);
    }
  });

  it('defeito plantado: a grade sem margem, ou com margem a menos, perde toques no fuzz, e a comparação acusa', () => {
    for (const margemDaGrade of [0, -1e-7, -1e-5]) expect(fuzz(1, { consultasAntesDaGrade: 1, margemDaGrade }).diferentes, `margem ${margemDaGrade}`).toBeGreaterThan(0);
  });
});
