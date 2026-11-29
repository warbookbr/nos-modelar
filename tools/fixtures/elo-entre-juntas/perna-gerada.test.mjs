/* perna-gerada.test.mjs — a fatia 2 do método dos encaixes: as duas pernas do esqueleto humanoide saem da seção `esqueleto.encaixes` de proporcoes.json, e a perna direita tem a mesma malha que a
 * perna estreita aprovada (perna-estreita.mjs). A medida: a impressão da malha (`hashDaMalha`) igual à da fixture, o desvio do eixo executado contra a junta do esqueleto (o joelho desliza 57 mm em x),
 * a largura e a folga da linha do meio nos limites do gate da perna estreita, o lado esquerdo sem medida escrita duas vezes e trocar `comprimentoDaCoxa` movendo as duas pernas.
 * Cada medida tem o defeito plantado que ela acusa. */
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { criarRegistroDeFamilias } from '../../../procedural/familias/index.js';
import { resolverMontagemDaFamilia } from '../../modelar/montagem-da-familia.mjs';
import { neutroCanonico } from '../../../procedural/nucleo/entrada.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { FORMATO, VERSAO, parteDaFace } from '../../../src/autoria/ler-peca-resolvida.js';
import { resolverMontagemPersistida } from '../../../src/autoria/resolver-montagem-persistida.js';
import { conferirArticulacao } from '../../../src/autoria/conferir-articulacao.js';
import { posarEsqueleto } from '../../../src/autoria/esqueleto-de-bolas.js';
import { resolverPortasDeMontagem } from '../../../src/autoria/interfaces-montagem.js';
import { posarMontagem } from '../../../src/autoria/pose-de-montagem.js';
import { conferirEsqueleto, escreverEsqueleto, gerarEsqueleto, hashDaMalha, limparCacheDosEncaixes, pecasForaDoReflexoComARotacao, valoresDaPose } from '../../modelar/esqueleto.mjs';
import { FOLGA_MINIMA, LARGURA_MAXIMA, resolverPernaEstreita } from './perna-estreita.mjs';

const BASE = 'procedural/pecas/esqueleto-humanoide/proporcoes.json';
const LONGAS = 'procedural/pecas/esqueleto-humanoide/variantes/pernas-longas/proporcoes.json';
const execucaoDoTeste = () => { const r = criarRegistroDeFamilias(); return { registroOperacoes: r.registroOperacoes, registroComposicoes: r.registroComposicoes }; };
const real = gerarEsqueleto(BASE);
/* o caminho do produto: a montagem gravada resolvida por `resolverMontagemPersistida`, com as peças executadas das receitas do pacote (os neutros daqui são do teste, e não do gerador) */
const brutos = new Map();
const neutroDoTeste = (pacote, ref) => { if (!brutos.has(ref)) brutos.set(ref, executarReceita(pacote.receitas[ref], execucaoDoTeste()).neutro); return brutos.get(ref); };
const carregadorDoPacote = (pacote) => async (ref) => {
  const bruto = neutroDoTeste(pacote, ref); const neutro = neutroCanonico(bruto);
  return { formato: FORMATO, versao: VERSAO, peca: ref, meta: { nome: ref }, materiais: pacote.receitas[ref].MATERIAIS, partes: [...new Set(neutro.F.map(parteDaFace).filter(Boolean))].sort(), portas: [...bruto.portas.values()], V: neutro.V, F: neutro.F };
};
const mundoDoProduto = (pacote, instancia) => {
  const bruto = neutroDoTeste(pacote, instancia.alvo.ref); const { rotacao, deslocamento } = instancia.poseMundo;
  return [...bruto.V.values()].map((p) => [0, 1, 2].map((r) => (rotacao[r][0] * p[0] + rotacao[r][1] * p[1] + rotacao[r][2] * p[2] + deslocamento[r]) * 1000));
};
const resolverPeloProduto = (pacote, montagem = pacote.montagem) => resolverMontagemPersistida(montagem, { carregarPeca: carregadorDoPacote(pacote) });
const foraDoReflexo = (pacote, r) => {
  const near = (p, L) => L.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 0.01);
  const porId = new Map(r.instancias.map((i) => [i.id, i]));
  return pacote.montagem.instancias.filter((i) => i.id.endsWith('esquerdo')).map((e) => {
    const alvo = mundoDoProduto(pacote, porId.get(e.id)); const refletidos = mundoDoProduto(pacote, porId.get(e.id.replace('esquerdo', 'direito'))).map(([x, y, z]) => [-x, y, z]);
    return [e.id, refletidos.length === alvo.length ? refletidos.filter((p) => !near(p, alvo)).length : -1];
  });
};
let produtoGuardado = null;
const produto = () => { produtoGuardado ??= resolverPeloProduto(real.montagem.arquivo); return produtoGuardado; };
const coxaLonga = () => gerarEsqueleto(copia((d) => { d.medidas.comprimentoDaCoxa = 450; }));
const [direita, esquerda] = real.montagem.cadeias;
const conferencia = real.montagem.arquivo.conferencia.cadeias;

/** Uma cópia de proporcoes.json numa pasta temporária, com `mudar(doc)` aplicado. */
function copia(mudar = () => {}, de = BASE) {
  const pasta = mkdtempSync(join(tmpdir(), 'encaixes-'));
  const doc = JSON.parse(readFileSync(de, 'utf8'));
  mudar(doc);
  const caminho = join(pasta, 'proporcoes.json');
  writeFileSync(caminho, `${JSON.stringify(doc, null, 2)}\n`);
  return caminho;
}
const recusa = (mudar, padrao) => expect(() => gerarEsqueleto(copia(mudar))).toThrow(padrao);
const centros = (resolvida, prefixo) => {
  const portas = resolverPortasDeMontagem(resolvida.instancias.map((i) => ({ id: i.id, neutro: i.definicao.neutro, escala: 1, rotacao: i.poseMundo.rotacao, deslocamento: i.poseMundo.deslocamento })));
  return Object.fromEntries(['quadril', 'joelho', 'tornozelo'].map((n) => [n, portas.get(`carcaca-${n}-${prefixo}.eixo`).centro.map((v) => v * 1000)]));
};

describe('a perna direita gerada dos encaixes', () => {
  it('tem a mesma malha que a perna estreita aprovada (a impressão da malha, em metro e a 9 casas)', () => {
    const fixture = resolverPernaEstreita();
    expect(fixture.problemas).toEqual([]);
    expect(conferencia[0].malhaLocal).toBe(hashDaMalha(fixture.resolvida));
    expect(conferencia[1].malhaLocal).toBe(conferencia[0].malhaLocal);
  });

  it('o eixo executado cai sobre a junta do esqueleto, e o joelho desliza 57 mm em x (o relato, que não se esconde)', () => {
    const ao = (c) => c.juntas.map((j) => [j.junta, j.aoLongoDoEixoMm, j.foraDoEixoMm]);
    expect(ao(conferencia[0])).toEqual([['quadril-direito', 0, 0], ['joelho-direito', 57, 0], ['tornozelo-direito', 0, 0]]);
    /* a junta espelhada tem o eixo executado ao contrário do eixo dela no esqueleto (sentido -1), e o deslize ao longo do eixo do esqueleto sai com o sinal trocado */
    expect(ao(conferencia[1])).toEqual([['quadril-esquerdo', 0, 0], ['joelho-esquerdo', -57, 0], ['tornozelo-esquerdo', 0, 0]]);
    expect(conferencia[0].juntas.map((j) => j.sentido)).toEqual([1, 1, 1]);
    expect(conferencia[1].juntas.map((j) => j.sentido)).toEqual([-1, -1, -1]);
    for (const j of conferencia.flatMap((c) => c.juntas)) expect(j.anguloDoEixoGraus).toBeLessThan(1e-4);
  });

  it('a largura fica abaixo de 180 mm e a folga da linha do meio acima de 20 mm, os limites do gate da perna estreita, nas duas pernas', () => {
    expect(real.arvore.encaixes.limites).toEqual({ larguraMaxima: LARGURA_MAXIMA, folgaDaLinhaDoMeio: FOLGA_MINIMA });
    for (const c of conferencia) {
      expect(c.larguraEmXMm).toBeLessThan(LARGURA_MAXIMA);
      expect(c.larguraEmXMm).toBeCloseTo(85, 3);
      expect(c.folgaDaLinhaDoMeioMm).toBeGreaterThan(FOLGA_MINIMA);
    }
  });

  it('a montagem v5 tem oito instâncias por perna, só a primeira de cada cadeia com pose, e as articulações com o curso do esqueleto', () => {
    const { montagem, articulacoes } = real.montagem.arquivo;
    expect(montagem.instancias).toHaveLength(16);
    expect(montagem.instancias.filter((i) => i.pose).map((i) => i.id)).toEqual(['carcaca-quadril-direito', 'carcaca-quadril-esquerdo']);
    expect(montagem.posicoes).toHaveLength(14);
    expect(articulacoes.map((a) => [a.id, a.curso.minimo, a.curso.maximo])).toEqual([['quadril-direito', -30, 125], ['joelho-direito', 0, 140], ['tornozelo-direito', -45, 25], ['quadril-esquerdo', -125, 30], ['joelho-esquerdo', -140, 0], ['tornozelo-esquerdo', -25, 45]]);
  });
});

describe('o lado esquerdo sai do espelho do esqueleto', () => {
  it('não tem medida escrita duas vezes: o encaixe do lado esquerdo é recusado e as mesmas receitas servem às duas pernas', () => {
    const { montagem, receitas } = real.montagem.arquivo;
    expect(Object.keys(receitas)).toHaveLength(8);
    const refs = (lado) => montagem.instancias.filter((i) => i.id.endsWith(lado)).map((i) => i.alvo.ref);
    expect(refs('esquerdo')).toEqual(refs('direito'));
    recusa((d) => { d.esqueleto.encaixes.juntas['quadril-esquerdo'] = { familia: 'atuador-de-junta', parametros: { diametro: 100 } }; }, /encaixes\.juntas\.quadril-esquerdo, uma junta espelhada de 'quadril-direito'/);
  });

  it('sai só com rotação própria, sem instância espelhada: toda pose tem determinante +1, e o elo da esquerda é o da direita girado meia volta em torno de y', () => {
    const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    for (const i of [...direita.instancias, ...esquerda.instancias]) expect(det(i.poseMundo.rotacao), i.id).toBeCloseTo(1, 9);
    const meiaVoltaEmY = [[-1, 0, 0], [0, 1, 0], [0, 0, -1]];
    const produto = (a, b) => a.map((l) => [0, 1, 2].map((j) => l[0] * b[0][j] + l[1] * b[1][j] + l[2] * b[2][j]));
    const elo = (c) => c.instancias.find((i) => i.id.startsWith('elo-joelho')).poseMundo.rotacao;
    produto(meiaVoltaEmY, elo(direita)).forEach((linha, i) => linha.forEach((v, j) => expect(v).toBeCloseTo(elo(esquerda)[i][j], 9)));
    expect(conferencia[1].espelho).toMatchObject({ de: 'cadeia-quadril-direito', plano: 'x' });
  });

  const mundo = (i) => [...i.definicao.neutro.V.values()].map((p) => i.poseMundo.rotacao.map((l) => (l[0] * p[0] + l[1] * p[1] + l[2] * p[2] + i.poseMundo.deslocamento[i.poseMundo.rotacao.indexOf(l)]) * 1000));

  it('a perna esquerda é o reflexo exato da direita pelo plano x = 0 no caminho do produto: os vértices no mundo das oito peças, resolvidos por resolverMontagemPersistida, coincidem com os da direita refletidos a menos de 0,01 mm', async () => {
    const r = await produto();
    expect(conferencia[1].folgaDaLinhaDoMeioMm).toBe(conferencia[0].folgaDaLinhaDoMeioMm);
    expect(conferencia[1].espelho.reflexoExato).toBe(true);
    expect(r.instancias).toHaveLength(16);
    expect(foraDoReflexo(real.montagem.arquivo, r)).toEqual(real.montagem.arquivo.montagem.instancias.filter((i) => i.id.endsWith('esquerdo')).map((i) => [i.id, 0]));
    expect(JSON.stringify(real.montagem.arquivo)).not.toMatch(/quira|pedem? reflex|pediriam/);
  }, 60000);

  it('sem o giro das carcaças da esquerda o reflexo não fecha no produto: o defeito plantado que a medida acusa (a saída do cabo)', async () => {
    const pacote = JSON.parse(JSON.stringify(real.montagem.arquivo));
    for (const p of pacote.montagem.posicoes) if (p.instancia.startsWith('carcaca-') && p.instancia.endsWith('esquerdo')) delete p.giro;
    const r = await resolverPeloProduto(pacote);
    const falhas = foraDoReflexo(pacote, r).filter(([, n]) => n !== 0).map(([id]) => id);
    expect(falhas).toContain('carcaca-joelho-esquerdo');
    expect(falhas).toContain('carcaca-tornozelo-esquerdo');
  }, 60000);

  it('a montagem gravada, resolvida pelo produto (resolverMontagemPersistida), dá as poses que a geração calculou, a menos de 1e-8', async () => {
    const r = await produto();
    const { montagem } = real.montagem.arquivo;
    /* as carcaças da esquerda levam a meia volta (a primeira, no pose), as da direita nenhuma, e as saídas o giro que fixa o que a porta cilíndrica deixa livre */
    expect(montagem.posicoes.filter((p) => p.instancia.startsWith('carcaca-')).map((p) => [p.instancia, p.giro ?? 0])).toEqual([['carcaca-joelho-direito', 0], ['carcaca-tornozelo-direito', 0], ['carcaca-joelho-esquerdo', 180], ['carcaca-tornozelo-esquerdo', 180]]);
    expect(montagem.posicoes.filter((p) => p.instancia.startsWith('saida-')).every((p) => Math.abs(p.giro) === 90)).toBe(true);
    expect(r.instancias).toHaveLength(16);
    for (const i of r.instancias) {
      const esperado = real.montagem.resolvida.instancias.find((x) => x.id === i.id);
      i.poseMundo.rotacao.flat().forEach((v, m) => expect(Math.abs(v - esperado.poseMundo.rotacao.flat()[m]), i.id).toBeLessThan(1e-8));
      i.poseMundo.deslocamento.forEach((v, m) => expect(Math.abs(v - esperado.poseMundo.deslocamento[m]), i.id).toBeLessThan(1e-8));
    }
  }, 60000);

  it('as poses da perna direita no produto são as da perna estreita aprovada, montadas aqui da fixture e levadas ao esqueleto (a prova que o seno do giro e a conferência do gerador não alcançam)', async () => {
    const r = await produto();
    const fixture = resolverPernaEstreita();
    const T = fixture.paraEsqueleto;
    const ids = real.montagem.arquivo.montagem.instancias.slice(0, 8).map((i) => i.id);
    expect(fixture.resolvida.instancias).toHaveLength(8);
    const mul = (a, b) => a.map((l) => [0, 1, 2].map((j) => l[0] * b[0][j] + l[1] * b[1][j] + l[2] * b[2][j]));
    fixture.resolvida.instancias.forEach((local, k) => {
      const i = r.instancias.find((x) => x.id === ids[k]);
      const rotacao = mul(T.rotacao, local.poseMundo.rotacao);
      const deslocamento = T.rotacao.map((l, c) => (l[0] * local.poseMundo.deslocamento[0] * 1000 + l[1] * local.poseMundo.deslocamento[1] * 1000 + l[2] * local.poseMundo.deslocamento[2] * 1000 + T.deslocamento[c]) / 1000);
      i.poseMundo.rotacao.flat().forEach((v, m) => expect(Math.abs(v - rotacao.flat()[m]), `${ids[k]} rotação`).toBeLessThan(1e-8));
      i.poseMundo.deslocamento.forEach((v, m) => expect(Math.abs(v - deslocamento[m]), `${ids[k]} deslocamento`).toBeLessThan(1e-8));
    });
  }, 60000);

  it('posta como submontagem de um pai girado (0,9 rad em [1, 2, 3]), a montagem mantém as poses relativas', async () => {
    const k = [1, 2, 3].map((v) => v / Math.hypot(1, 2, 3)); const t = 0.9; const C = Math.cos(t); const S = Math.sin(t); const U = 1 - C;
    const G = [[U * k[0] * k[0] + C, U * k[0] * k[1] - S * k[2], U * k[0] * k[2] + S * k[1]], [U * k[0] * k[1] + S * k[2], U * k[1] * k[1] + C, U * k[1] * k[2] - S * k[0]], [U * k[0] * k[2] - S * k[1], U * k[1] * k[2] + S * k[0], U * k[2] * k[2] + C]];
    const pai = { formato: 'mecanifica.montagem', versao: 5, id: 'pai', instancias: [{ id: 'robo', alvo: { tipo: 'montagem', ref: 'esqueleto' }, pose: { rotacao: G, deslocamento: [0.3, -0.2, 0.1] } }], relacoes: [], etapas: ['robo'], vinculos: [], posicoes: [] };
    const base = await produto();
    const r = await resolverMontagemPersistida(pai, { carregarPeca: carregadorDoPacote(real.montagem.arquivo), carregarMontagem: async () => real.montagem.arquivo.montagem });
    const Gt = G[0].map((_, c) => G.map((l) => l[c]));
    for (const i of r.instancias[0].montagem.instancias) {
      const n = base.instancias.findIndex((x) => x.id === i.id);
      const rel = Gt.map((l) => [0, 1, 2].map((j) => l[0] * i.poseMundo.rotacao[0][j] + l[1] * i.poseMundo.rotacao[1][j] + l[2] * i.poseMundo.rotacao[2][j]));
      rel.flat().forEach((v, m) => expect(Math.abs(v - base.instancias[n].poseMundo.rotacao.flat()[m]), i.id).toBeLessThan(1e-9));
    }
  }, 60000);

  it('o joelho desliza 57 mm para fora nas duas pernas, e o comando diz o sentido', () => {
    const joelho = (c) => c.juntas.find((j) => j.junta.startsWith('joelho'));
    expect(joelho(conferencia[0]).sentidoDoDeslizeEmX).toBe('para-fora');
    expect(joelho(conferencia[1]).sentidoDoDeslizeEmX).toBe('para-fora');
  });

  it('o sentido -1 declarado numa junta sem relação de espelho aceita o eixo ao contrário, e sem ele o eixo oposto continua recusado', () => {
    const contra = (d) => { d.esqueleto.juntas.find((j) => j.id === 'joelho-direito').eixo = [-1, 0, 0]; };
    recusa(contra, /o eixo executado da junta 'joelho-direito' a 0 mm da junta do esqueleto e a 180 graus.*declare "sentido": -1 em esqueleto\.encaixes\.juntas\.joelho-direito/);
    const g = gerarEsqueleto(copia((d) => { contra(d); d.esqueleto.encaixes.juntas['joelho-direito'].sentido = -1; }));
    expect(g.montagem.arquivo.conferencia.cadeias[0].juntas.map((j) => j.sentido)).toEqual([1, -1, 1]);
    expect(g.montagem.arquivo.conferencia.cadeias[1].juntas.map((j) => j.sentido)).toEqual([-1, 1, -1]);
  });

  it('a medida do reflexo mede o que diz: o deslize em x e a mesma rotação, e não a quiralidade (o tetraedro aquiral deslocado também sai marcado)', () => {
    const quiral = [[0, 0, 0], [3, 0, 0], [0, 2, 0], [0, 0, 1]];
    const refletir = (pts, c = 0) => pts.map(([x, y, z]) => [2 * c - x, y, z]);
    const por = (o, e) => pecasForaDoReflexoComARotacao([{ id: 'p', pontos: o }], [{ id: 'p', pontos: e }], { plano: 'x', centro: 0 })[0];
    expect(por(quiral, refletir(quiral))).toMatchObject({ semPar: 0, foraDoReflexo: false });
    expect(por(quiral, quiral.map(([x, y, z]) => [x - 10, y, z]))).toMatchObject({ foraDoReflexoComDeslize: true });
    const simetrico = [[-1, 0, 0], [1, 0, 0], [0, 2, 0], [0, 0, 1]];
    expect(por(simetrico, simetrico.map(([x, y, z]) => [x - 7, y, z]))).toMatchObject({ semParComDeslize: 0, foraDoReflexo: true, foraDoReflexoComDeslize: false });
    expect(por(simetrico, simetrico.map(([x, y, z]) => [x - 7, y, z]).concat([[9, 9, 9]])).foraDoReflexoComDeslize).toBe(true);
    /* o controle do falso positivo achado na revisão: um tetraedro aquiral (simétrico pelo plano y = z, que não é perpendicular a x) é congruente ao próprio reflexo por um giro, mas não por deslize em x, e a medida o marca */
    const aquiral = [[0, 1, 0], [0, 0, 1], [2, 0, 0], [1, 1, 1]];
    expect(por(aquiral, aquiral.map(([x, y, z]) => [x - 7, y, z])).foraDoReflexoComDeslize).toBe(true);
  });
});

describe('o esqueleto move as duas pernas', () => {
  it('trocar comprimentoDaCoxa, e só ele, afasta o quadril do joelho nas duas pernas, e o resto do corpo sobe junto, com o eixo executado sobre a junta nova', () => {
    const base = gerarEsqueleto(BASE);
    const longa = coxaLonga();
    for (const lado of ['direito', 'esquerdo']) {
      const antes = centros(base.montagem.resolvida, lado); const depois = centros(longa.montagem.resolvida, lado);
      expect(depois.quadril[1] - antes.quadril[1], `quadril ${lado}`).toBeCloseTo(19, 3);
      expect(depois.joelho[1] - antes.joelho[1], `joelho ${lado}`).toBeCloseTo(0, 3);
      expect(depois.tornozelo[1] - antes.tornozelo[1], `tornozelo ${lado}`).toBeCloseTo(0, 3);
      expect(depois.quadril[1] - depois.joelho[1], `coxa ${lado}`).toBeCloseTo(450, 3);
    }
    expect(longa.montagem.arquivo.conferencia.cadeias.every((c) => c.juntas.every((j) => j.foraDoEixoMm === 0))).toBe(true);
    /* a impressão da malha enxerga a mudança: a coxa de 450 mm não tem a malha da de 431 */
    expect(longa.montagem.arquivo.conferencia.cadeias[0].malhaLocal).not.toBe(conferencia[0].malhaLocal);
  });

  it('a variante de pernas longas sai com o mesmo comando, as duas pernas com a coxa e a canela 4% maiores', () => {
    const v = gerarEsqueleto(LONGAS);
    const c = centros(v.montagem.resolvida, 'direito');
    expect(c.quadril[1] - c.joelho[1]).toBeCloseTo(431 * 1.04, 3);
    expect(c.joelho[1] - c.tornozelo[1]).toBeCloseTo(431 * 1.04, 3);
  });
});

describe('o arquivo gerado é determinístico e a conferência acusa o que ficou para trás', () => {
  it('os arquivos gravados da base e da variante batem', () => {
    expect(conferirEsqueleto(BASE)).toEqual([]);
    expect(conferirEsqueleto(LONGAS)).toEqual([]);
  });

  it('o que sai do cache é congelado: mudar o resultado falha na hora e não vaza para a geração seguinte', () => {
    const a = gerarEsqueleto(BASE).montagem.arquivo;
    expect(() => { a.montagem.instancias[0].pose.deslocamento[0] = 99; }).toThrow(TypeError);
    expect(conferirEsqueleto(BASE)).toEqual([]);
  });

  it('mudar uma medida sem regenerar acusa a montagem gerada defasada, e --escrever a conserta', () => {
    const pasta = mkdtempSync(join(tmpdir(), 'encaixes-'));
    cpSync('procedural/pecas/esqueleto-humanoide', pasta, { recursive: true, filter: (f) => !f.includes('variantes') });
    const caminho = join(pasta, 'proporcoes.json');
    const doc = JSON.parse(readFileSync(caminho, 'utf8'));
    expect(conferirEsqueleto(caminho)).toEqual([]);
    doc.medidas.comprimentoDaCoxa = 450;
    writeFileSync(caminho, `${JSON.stringify(doc, null, 2)}\n`);
    const divergencias = conferirEsqueleto(caminho);
    expect(divergencias.map((d) => d.lugar.split(/[.\[]/)[0])).toContain('montagem-gerada');
    expect(divergencias.find((d) => d.lugar.startsWith('montagem-gerada.json')).mensagem).toMatch(/npm run esqueleto -- --proporcoes=.* --escrever/);
    expect(escreverEsqueleto(caminho)).toContain('montagem-gerada.json');
    expect(conferirEsqueleto(caminho)).toEqual([]);
  });
});

describe('as recusas dizem o recebido, o esperado e o comando', () => {
  it('um eixo do esqueleto que o atuador não segue: o joelho em z em vez de x', () => {
    recusa((d) => { d.esqueleto.juntas.find((j) => j.id === 'joelho-direito').eixo = [0, 0, 1]; }, /o eixo executado da junta 'joelho-direito' a .* mm da junta do esqueleto e a 90 graus do eixo dela; esperava o eixo da junta sobre o ponto do esqueleto/);
  });
  it('o sentido do giro invertido: o eixo do joelho em −x acusa 180 graus', () => {
    recusa((d) => { d.esqueleto.juntas.find((j) => j.id === 'joelho-direito').eixo = [-1, 0, 0]; }, /o eixo executado da junta 'joelho-direito' a 0 mm da junta do esqueleto e a 180 graus/);
  });
  it('a largura acima do limite', () => recusa((d) => { d.esqueleto.encaixes.limites.larguraMaxima = 80; }, /a cadeia 'cadeia-quadril-direito' com 85 mm de largura em x; esperava no máximo 80 mm/));
  it('a folga da linha do meio abaixo do limite: o quadril mais perto do meio', () => recusa((d) => { d.medidas.larguraDoQuadril = 20; d.esqueleto.encaixes.limites.folgaDaLinhaDoMeio = 20; }, /a cadeia 'cadeia-quadril-direito' a .* mm da linha do meio; esperava ao menos 20 mm/));
  it('um diâmetro fora da tabela do atuador', () => recusa((d) => { d.esqueleto.encaixes.juntas['joelho-direito'].parametros.diametro = 90; }, /encaixes\.juntas\.joelho-direito\.parametros\.diametro = 90; esperava um diâmetro da tabela/));
  it('um elo sem atuador numa ponta', () => recusa((d) => { delete d.esqueleto.encaixes.juntas['tornozelo-direito']; }, /encaixes\.segmentos\.tornozelo-direito com elo, e a junta 'tornozelo-direito' sem atuador/));
  it('o comprimento do elo escrito à mão, que o esqueleto já dá', () => recusa((d) => { d.esqueleto.encaixes.segmentos['joelho-direito'].parametros.comprimento = 431; }, /parametros com comprimento, de ou para; esperava o elo toma o comprimento do segmento do esqueleto/));
  it('uma família que não é de encaixe', () => recusa((d) => { d.esqueleto.encaixes.juntas['quadril-direito'].familia = 'dobradica'; }, /encaixes\.juntas\.quadril-direito = .*dobradica.*; esperava null \(nada\) ou \{ "familia": "atuador-de-junta"/));
  it('encaixes sem o arquivo de saída', () => recusa((d) => { delete d.esqueleto.saidas.montagem; }, /esqueleto\.encaixes sem esqueleto\.saidas\.montagem/));
});

describe('a conta de pose única aceita as juntas geradas, nas duas pernas', () => {
  const { arvore, montagem } = real;
  const juntasDe = (lado) => {
    const portas = resolverPortasDeMontagem(montagem.resolvida.instancias.map((i) => ({ id: i.id, neutro: i.definicao.neutro, escala: 1, rotacao: i.poseMundo.rotacao, deslocamento: i.poseMundo.deslocamento })));
    return montagem.arquivo.juntas.filter((j) => j.id.endsWith(lado)).map((j) => { const p = portas.get(`${j.carcaca}.eixo`); return { id: j.id, tipo: 'revolucao', eixo: p.eixo, centro: p.centro, moveis: j.moveis }; });
  };
  const centroNaPose = (resolvida, id) => {
    const portas = resolverPortasDeMontagem(resolvida.instancias.map((i) => ({ id: i.id, neutro: i.definicao.neutro, escala: 1, rotacao: i.poseMundo.rotacao, deslocamento: i.poseMundo.deslocamento })));
    return portas.get(`carcaca-${id}.eixo`).centro.map((v) => v * 1000);
  };
  const sentado = arvore.poses.find((p) => p.nome === 'sentado');
  for (const lado of ['direito', 'esquerdo']) {
    it(`a perna ${lado} sentada fica onde posarEsqueleto põe as juntas, a menos de 0,01 mm em y e z`, () => {
      const juntas = juntasDe(lado);
      const valores = valoresDaPose(montagem.arquivo.juntas.filter((j) => j.id.endsWith(lado)), Object.fromEntries(Object.entries(sentado.angulos).filter(([id]) => id.endsWith(lado))));
      const posada = posarMontagem(montagem.resolvida, juntas, valores);
      const alvo = posarEsqueleto(arvore, sentado.angulos);
      for (const j of juntas) {
        const c = centroNaPose(posada, j.id);
        const antes = centroNaPose(montagem.resolvida, j.id);
        const esperado = alvo.get(j.id);
        /* y e z contra o esqueleto sem o deslocamento da raiz (a perna não tem corpo que baixar); x contra o que a junta já tinha */
        expect(Math.abs(c[1] - esperado[1]), `${j.id} y`).toBeLessThanOrEqual(0.01);
        expect(Math.abs(c[2] - esperado[2]), `${j.id} z`).toBeLessThanOrEqual(0.01);
        expect(Math.abs(c[0] - antes[0]), `${j.id} x`).toBeLessThanOrEqual(0.01);
      }
    });
  }
  it('a conta recusa moveis incoerentes com a árvore: a ordem trocada da raiz para a ponta', () => {
    const juntas = juntasDe('direito').reverse();
    expect(() => posarMontagem(montagem.resolvida, juntas, {})).toThrow(/as juntas vão da raiz para a ponta/);
  });
  it('o curso do joelho esquerdo, gerado do espelho, passa sem colisão', () => {
    const declaracao = montagem.arquivo.articulacoes.find((a) => a.id === 'joelho-esquerdo');
    const r = conferirArticulacao(montagem.resolvida, declaracao);
    expect(r.recusa).toEqual([]);
    expect(r.ok).toBe(true);
  }, 120000);
}, 120000);

describe('determinismo, por último porque esvazia o cache', () => {
  it('duas gerações sem cache dão os mesmos bytes', () => {
    const antes = JSON.stringify(real.montagem.arquivo);
    limparCacheDosEncaixes();
    expect(JSON.stringify(gerarEsqueleto(BASE).montagem.arquivo)).toBe(antes);
  });
});
