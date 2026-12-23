/* A perua (`perfilDaTraseira: 'perua'`), a que a pessoa desenhou por cima do esboço: a malha fechada e dentro do orçamento, sem aba nem canto
   cortado, com duas portas (o sulco só na porta da frente), a coluna do meio à frente da conta das outras formas, e a coluna de trás que
   alarga de cima para baixo, medida na malha do vidro contra os números lidos do desenho; os extremos de faixa a partir do perfil e as
   recusas dela, com a conta conferida contra o esqueleto.
 * ---
 * defeito: sulco de porta atrás, janela ou coluna de trás fora do desenho da pessoa, aba da estufa além da face de trás, canto oblíquo junto
 *   à luz, vidro traseiro deitado a mais de 42 graus sem recusa, malha aberta ou acima de 2.000 triângulos, extremo de faixa que quebra a
 *   perua sem recusa, e conta de restrição que se afasta da geometria
 * escopo: [procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/detalhes.js, procedural/familias/carro-lowpoly/familia.json]
 * camada: lento
 * teto: 40
 * origem: a pessoa redesenhou a janela de trás da perua por cima do esboço, 2026-12-23
 * prova: procedural/familias/carro-lowpoly/perua.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { ErroChamadaDeFamilia } from '../../../src/autoria/chamar-familia.js';
import { avaliarRestricao, escolhasDaFamilia } from '../../../src/autoria/familia.js';
import { LIMITE_DE_FACE_FINA } from '../../nucleo/topologia.js';
import { esqueletoDaFamilia } from './contornos.js';
import { CONTRATO_LIDO, carroLowpoly, parametrosDoCarro } from './index.js';
import { solidoDoCarro } from './solido.js';

const escolhas = escolhasDaFamilia(CONTRATO_LIDO);
const perua = (parametros = {}) => carroLowpoly({ perfil: 'perua', ...parametros });
const recusa = (pedido) => { try { parametrosDoCarro({ perfil: 'perua', ...pedido }); } catch (e) { return e; } return null; };
const verticesDa = (s, face) => face.triangulos.flatMap((t) => s.carroceria.triangulos[t].map((k) => s.carroceria.vertices[k]));
const menorZ = (vertices) => Math.min(...vertices.map(([, , z]) => z));
/* as faces da estufa com algum ponto atrás do corpo de baixo, medido abaixo do pé da estufa */
function abaDaEstufa(s) {
  const fim = menorZ(s.carroceria.faces.filter((f) => f.intersecao === 'corpoDeBaixo').flatMap((f) => verticesDa(s, f)).filter(([, y]) => y < s.esqueleto.estufa[0][1] - 1));
  return s.carroceria.faces.filter((f) => f.intersecao === 'estufa' && menorZ(verticesDa(s, f)) < fim - 0.01);
}
const normal = (s, t) => {
  const [a, b, c] = t.map((k) => s.carroceria.vertices[k]);
  const [u, w] = [b, c].map((q) => q.map((x, i) => x - a[i]));
  return { n: [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], pts: [a, b, c], L: Math.max(Math.hypot(...u), Math.hypot(...w), Math.hypot(...b.map((x, i) => x - c[i]))) };
};
/* os triângulos de dentro de um sulco na lataria do lado: os pontos da carroceria entre a superfície e o fundo dele, no meio da altura da
   porta, atrás da linha de trás da porta da frente e fora do arco e das luzes */
const LARGURA_DO_SULCO = 8;
const sulcosAtras = (s) => {
  const { A, portas, corpo } = s.esqueleto;
  const zB = portas.dianteira.at(-1)[0];
  const yDoOmbro = Math.max(...corpo.filter(([x]) => Math.abs(x - A.meiaLargura) < 1e-6).map(([, y]) => y));
  return s.carroceria.vertices.filter(([x, y, z]) => Math.abs(x) < A.meiaLargura - 5 && Math.abs(x) > A.meiaLargura - 12 && y > A.ySoleira + 60 && y < yDoOmbro - 1 && z < zB - LARGURA_DO_SULCO && z > A.zT - A.raioDoArco - 40);
};
/* as faces verticais oblíquas do canto, entre o para-choque e a linha do ombro */
const obliquas = (s) => {
  const { corpo, A, paraChoques } = s.esqueleto;
  const yDoOmbro = Math.max(...corpo.filter(([x]) => Math.abs(x - A.meiaLargura) < 1e-6).map(([, y]) => y));
  return s.carroceria.triangulos.filter((t) => {
    const { n, pts } = normal(s, t);
    const angulo = (Math.atan2(Math.abs(n[0]), Math.abs(n[2])) * 180) / Math.PI;
    const pc = pts[0][2] > 0 ? paraChoques.dianteiro : paraChoques.traseiro;
    const ys = pts.map(([, y]) => y);
    return Math.abs(n[1]) < 0.01 * Math.hypot(...n) && angulo > 5 && angulo < 85 && Math.max(...ys) > pc.yAte + 0.5 && Math.min(...ys) < yDoOmbro - 0.5;
  }).length;
};
/* o lado da perua medido na malha: a borda de trás da janela de trás, pelo contorno do vidro dela, e a reta do vidro traseiro do carro,
   pelos vértices da face da estufa em que ele fica */
function ladoMedido(s) {
  const anel = s.vidros.janelaTraseiraEsq.projecoes.lado[0];
  const [y0, y1] = [Math.min(...anel.map(([, y]) => y)), Math.max(...anel.map(([, y]) => y))];
  const tras = (y) => anel.filter((q) => Math.abs(q[1] - y) < 0.5).sort((a, b) => a[0] - b[0])[0];
  const [embaixo, emCima] = [tras(y0), tras(y1)];
  const vidro = s.vidros.vidroTraseiro.projecoes.lado[0];
  /* a face de fora do vidro: o ponto de trás em cada ponta dele */
  const alto = vidro.reduce((m, q) => (q[1] > m[1] ? q : m));
  const pe = vidro.reduce((m, q) => (q[0] < m[0] ? q : m));
  const reta = (p, q) => (y) => p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]);
  const graus = (p, q) => (Math.atan2(q[0] - p[0], q[1] - p[1]) * 180) / Math.PI;
  const [borda, traseiro] = [reta(embaixo, emCima), reta(pe, alto)];
  const yC = s.esqueleto.A.yCintura;
  return { colunaNoAlto: borda(y1) - traseiro(y1), colunaNaCintura: borda(yC) - traseiro(yC), borda: graus(embaixo, emCima), vidro: graus(pe, alto) };
}
/* os números lidos do desenho da pessoa (docs/modelar/banco-de-provas/perua-lowpoly-2026-12-23/TENTATIVAS.md), em mm e em graus da vertical */
const DO_DESENHO = { colunaNoAlto: [135, 10], colunaNaCintura: [250, 10], borda: [27, 1], vidro: [37, 1] };
const foraDoDesenho = (medido) => Object.entries(DO_DESENHO).filter(([nome, [valor, folga]]) => Math.abs(medido[nome] - valor) > folga).map(([nome]) => nome);

/* as faces finas da carroceria, pela régua das lascas */
const finas = (s) => s.carroceria.triangulos.filter((t) => { const { n, L } = normal(s, t); return Math.hypot(...n) / 2 / (L * L) < LIMITE_DE_FACE_FINA; }).length;

describe('a perua da família carro-lowpoly', () => {
  it('fecha em até 2.000 triângulos, na medida do perfil, com cada peça fechada e sem aba nem canto oblíquo', () => {
    const s = perua();
    expect(s.carroceria.fechado).toBe(true);
    expect(s.numeroDeTriangulos).toBeLessThanOrEqual(2000);
    const pecas = [s.vidros, s.rodas, s.paraChoques, s.farois, s.grade, s.lanternas, s.calotas].flatMap((c) => Object.values(c));
    expect(pecas).toHaveLength(6 + 4 + 2 + 2 + 1 + 2 + 4);
    for (const peca of pecas) expect(peca.fechado).toBe(true);
    const todos = [s.carroceria, ...pecas].flatMap((c) => c.vertices);
    expect([0, 1, 2].map((e) => Math.round(Math.max(...todos.map((v) => v[e])) - Math.min(...todos.map((v) => v[e]))))).toEqual([1700, 1460, 4200]);
    expect(abaDaEstufa(s)).toEqual([]);
    expect(obliquas(s)).toBe(0);
    /* defeitos plantados: a estufa além da face de trás, sem passar pelo contrato, e o canto cortado */
    expect(abaDaEstufa(solidoDoCarro({ ...parametrosDoCarro({ perfil: 'perua' }), fimDaEstufa: -0.3 })).length).toBeGreaterThan(0);
    expect(obliquas(perua({ cantos: 'chanfro-ate-o-ombro' }))).toBeGreaterThan(0);
  });

  it('tem duas portas: nenhum sulco atrás da porta da frente, e a medida acusa o do hatch', () => {
    expect(Object.keys(perua().esqueleto.portas)).toEqual(['dianteira']);
    for (const fresta of ['vinco', 'linha']) expect(sulcosAtras(perua({ fresta })), fresta).toEqual([]);
    /* a porta da frente segue com o sulco: sem ele, a carroceria é outra */
    expect(perua({ fresta: 'nenhuma' }).carroceria.volume).toBeGreaterThan(perua().carroceria.volume);
    /* defeito plantado: o mesmo carro com o lado do hatch */
    expect(sulcosAtras(solidoDoCarro({ ...parametrosDoCarro({ perfil: 'perua' }), perfilDaTraseira: 'hatch' })).length).toBeGreaterThan(0);
  });

  it('a coluna de trás alarga de cima para baixo como no desenho da pessoa, e a do meio fica 60 mm à frente da conta das outras formas', () => {
    const s = perua();
    expect(foraDoDesenho(ladoMedido(s)), JSON.stringify(ladoMedido(s))).toEqual([]);
    const hatch = solidoDoCarro({ ...parametrosDoCarro({ perfil: 'perua' }), perfilDaTraseira: 'hatch' });
    const fimDaJanelaDaFrente = (c) => Math.min(...c.vidros.janelaDianteiraEsq.projecoes.lado[0].map(([z]) => z));
    expect(Math.abs(fimDaJanelaDaFrente(s) - fimDaJanelaDaFrente(hatch) - 60)).toBeLessThan(2);
    /* defeito plantado: a coluna do hatch, paralela à do vidro e mais grossa no alto */
    expect(foraDoDesenho(ladoMedido(hatch))).toEqual(expect.arrayContaining(['colunaNoAlto', 'borda']));
  });

  it('as faces finas da carroceria não passam das do carro de base', () => {
    expect(finas(perua())).toBeLessThanOrEqual(finas(carroLowpoly()));
  });

  it('a perua longa, de 4.900 por 1.820 por 1.440 mm, mantém a traseira em pé com o teto alongado e o para-brisa do perfil', () => {
    const pedido = { comprimento: 4900, largura: 1820, altura: 1440 };
    const s = perua({ ...pedido, comprimentoDoTeto: 0.474 });
    expect(s.carroceria.fechado).toBe(true);
    expect(s.numeroDeTriangulos).toBeLessThanOrEqual(2000);
    expect(abaDaEstufa(s)).toEqual([]);
    expect(obliquas(s)).toBe(0);
    expect(finas(s)).toBeLessThanOrEqual(finas(carroLowpoly()));
    expect(Math.abs(ladoMedido(s).vidro - 38)).toBeLessThan(1);
    expect(ladoMedido(s).colunaNoAlto).toBeGreaterThan(s.esqueleto.p.molduraDaJanela);
    /* defeito plantado: só o fim da estufa mexido, com o teto do perfil, deita o vidro a 49 graus */
    expect(recusa({ ...pedido, fimDaEstufa: -0.282 })?.restricao).toBe('vidro-traseiro-ate-42-graus');
    expect(ladoMedido(solidoDoCarro({ ...parametrosDoCarro({ perfil: 'perua' }), ...pedido, fimDaEstufa: -0.282 })).vidro).toBeGreaterThan(48);
  });

  it('a recusa do vidro deitado vira a 42 graus na malha, no hatch e na perua, e diz o comprimento do teto que serve', () => {
    for (const [perfil, pedido] of [['perua', { comprimento: 4900, altura: 1440, fimDaEstufa: -0.28 }], ['hatch', { comprimento: 4800, fimDaEstufa: -0.175 }]]) {
      const erro = recusa({ perfil, ...pedido });
      expect(erro?.restricao, perfil).toBe('vidro-traseiro-ate-42-graus');
      const { comprimentoDoTeto } = erro.servem;
      expect(erro.message, perfil).toContain(`comprimentoDoTeto ${comprimentoDoTeto} (veio `);
      expect(ladoMedido(solidoDoCarro({ ...parametrosDoCarro({ perfil }), ...pedido })).vidro, perfil).toBeGreaterThan(42);
      const servido = ladoMedido(carroLowpoly({ perfil, ...pedido, comprimentoDoTeto })).vidro;
      expect(servido, perfil).toBeLessThan(42.05);
      expect(servido, perfil).toBeGreaterThan(41.9);
    }
  });

  it('cada extremo de faixa a partir do perfil fecha, sem aba, com a janela e a coluna de trás de largura positiva, ou é recusado por restrição', () => {
    let construidos = 0;
    for (const [nome, p] of Object.entries(CONTRATO_LIDO.parametros)) for (const valor of p.tipo === 'escolha' ? p.opcoes : [p.minimo, p.maximo]) {
      if (nome === 'perfilDaTraseira') continue;
      const rotulo = `${nome}=${valor}`;
      const erro = recusa({ [nome]: valor });
      if (erro) { expect(erro, rotulo).toBeInstanceOf(ErroChamadaDeFamilia); expect(erro.restricao, rotulo).toBeTruthy(); continue; }
      const s = perua({ [nome]: valor });
      construidos += 1;
      expect(s.carroceria.fechado, rotulo).toBe(true);
      expect(abaDaEstufa(s), rotulo).toEqual([]);
      const { colunaNoAlto, colunaNaCintura } = ladoMedido(s);
      const { molduraDaJanela } = s.esqueleto.p;
      expect(Math.min(colunaNoAlto, colunaNaCintura), rotulo).toBeGreaterThan(molduraDaJanela - 0.5);
      const alto = s.vidros.janelaTraseiraEsq.projecoes.lado[0].filter(([, y]) => Math.abs(y - s.esqueleto.yTopoDasJanelas) < 0.5).map(([z]) => z);
      expect(Math.max(...alto) - Math.min(...alto), rotulo).toBeGreaterThan(molduraDaJanela);
    }
    expect(construidos).toBeGreaterThan(50);
  });

  it('a conta de cada recusa é a distância do esqueleto, e o valor dito constrói o carro', () => {
    const daFace = (E) => E.baseTampa[0] - E.deTras.altoDaFaceTraseira[0];
    const daFrente = (E) => E.A.zD - E.portas.dianteira[0][0] - E.A.raioDoArco;
    const deTras = (E) => E.portas.dianteira.at(-1)[0] - E.A.zT - E.A.raioDoArco;
    const aColuna = (E) => {
      const alto = E.janelas.traseira.filter(([, y]) => Math.abs(y - E.yTopoDasJanelas) < 1e-6);
      const [y, z] = [E.yTopoDasJanelas, Math.min(...alto.map((q) => q[0]))];
      return z - (E.baseTampa[0] + ((E.topoT[0] - E.baseTampa[0]) * (y - E.baseTampa[1])) / (E.topoT[1] - E.baseTampa[1]));
    };
    for (const [id, folga, limite, nome, pedido] of [
      ['estufa-antes-da-face-de-tras', daFace, 20, 'comprimentoDoTeto', { altura: 1100 }],
      ['vidro-perto-da-face-de-tras', daFace, 150, 'fimDaEstufa', { fimDaEstufa: -0.2 }],
      ['perua-porta-da-frente-atras-do-arco', daFrente, 20, 'baseDoParaBrisa', { baseDoParaBrisa: 0.093, balancoDianteiro: 0.164 }],
      ['perua-porta-antes-do-arco-de-tras', deTras, 20, 'baseDoParaBrisa', { comprimento: 2852, baseDoParaBrisa: 0.347 }],
      ['perua-coluna-de-tras-com-uma-moldura', aColuna, 120, 'comprimento', { comprimento: 3200, molduraDaJanela: 120 }],
    ]) {
      const erro = recusa(pedido);
      expect(erro?.restricao, id).toBe(id);
      expect(erro.message, id).toContain(`${nome} ${erro.servem[nome]} (veio `);
      const violada = folga(esqueletoDaFamilia({ ...parametrosDoCarro({ perfil: 'perua' }), ...pedido }));
      const servido = { ...parametrosDoCarro({ perfil: 'perua' }), ...pedido, [nome]: erro.servem[nome] };
      const servida = folga(esqueletoDaFamilia(servido));
      const sentido = id === 'vidro-perto-da-face-de-tras' ? -1 : 1;
      expect(sentido * (violada - limite), id).toBeLessThan(0);
      expect(sentido * (servida - limite), id).toBeGreaterThan(-0.05);
      /* o ponto em que a conta da restrição vira, achado por bisseção entre o valor que veio e o que serve, é o limite no esqueleto */
      const restricao = CONTRATO_LIDO.restricoes.find((x) => x.id === id);
      let [fora, dentro] = [{ ...parametrosDoCarro({ perfil: 'perua' }), ...pedido }[nome], erro.servem[nome]];
      for (let i = 0; i < 40; i += 1) {
        const meio = (fora + dentro) / 2;
        if (avaliarRestricao(restricao, { ...servido, [nome]: meio }, { escolhas }).satisfeita) dentro = meio; else fora = meio;
      }
      expect(Math.abs(folga(esqueletoDaFamilia({ ...servido, [nome]: dentro })) - limite), id).toBeLessThan(0.1);
      expect(solidoDoCarro(servido).carroceria.fechado, id).toBe(true);
    }
  });
});
