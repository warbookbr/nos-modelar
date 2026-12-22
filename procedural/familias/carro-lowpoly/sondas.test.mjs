/* O carro low poly em todas as sondas da aprovação por perfis (o ponto médio, a varredura, os cinco perfis e a escala deles), com as
   opções de antes (as do padrão estão em `extremos-do-padrao.test.mjs`), e não só no carro de base: cada vidro e cada roda sem volume comum com a carroceria, além do arredondamento entre faces coplanares, e cada
   janela dentro da face lateral da estufa. Os dois achados de extremo da camada de vidros entram como casos: a estufa pouco
   afunilada, em que a seção dos vidros do miolo (a parte da estufa que existiu até 2026-12-19) passava da face lateral e as janelas
   ficavam com metade dentro dele, e o teto curto
   do perfil alto, em que a coluna do vidro traseiro passava da coluna B e a janela traseira saía da face.
 * ---
 * defeito: vidro ou roda com volume dentro da carroceria, ou janela fora da face lateral da estufa, em qualquer sonda da aprovação; o
 *   volume da estufa que passa da face lateral dela; o teto curto que leva a janela traseira para fora da face sem recusa; a estufa
 *   pouco afunilada que leva o pé do para-brisa rente para fora da face lateral sem recusa
 * escopo: [procedural/familias/carro-lowpoly/camadas.js, procedural/familias/carro-lowpoly/contornos.js, procedural/familias/carro-lowpoly/vidros.js, procedural/familias/carro-lowpoly/familia.json, procedural/familias/carro-lowpoly/solido.js]
 * camada: lento
 * teto: 40
 * origem: os dois achados de extremo da camada de vidros do plano 2 do carro low poly, 2026-12-19
 * prova: procedural/familias/carro-lowpoly/sondas.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { solidoPelasVistas } from '../../nucleo/lacos-pelas-vistas.js';
import { manifoldCarregada } from '../../nucleo/manifold.js';
import { medicoesDaAprovacao, pontosDosPerfis } from '../../../tools/modelar/aprovacao-da-familia.mjs';
import { ErroChamadaDeFamilia } from '../../../src/autoria/chamar-familia.js';
import { camadasDaFamilia } from './camadas.js';
import { CONTRATO_LIDO } from './index.js';
import { OPCOES_DE_ANTES, carroDeAntes, parametrosDeAntes } from './opcoes-de-antes.js';
import { solidoDoCarro } from './solido.js';

/* o volume comum que conta: o do arredondamento de float32 entre faces coplanares fica abaixo de um centésimo de milésimo da peça (no
   vidro de 10 mm, uma camada de 0,0001 mm; o pior das sondas é 5,5 milionésimos); a janela com metade dentro do miolo dá um terço dela */
const RAZAO_DO_VOLUME_COMUM = 1e-5;

const wasm = manifoldCarregada();
const manifold = (s) => new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(s.vertices.flat()), triVerts: Uint32Array.from(s.triangulos.flat()) }));
/* a razão entre o volume comum de uma peça com outra e o volume da peça */
function razaoComum(peca, outra) {
  const [a, b] = [manifold(peca), manifold(outra)];
  const comum = wasm.Manifold.intersection(a, b);
  const razao = comum.volume() / a.volume();
  for (const m of [a, b, comum]) m.delete();
  return razao;
}
const dentro = ([px, py], anel) => {
  let d = false;
  for (let i = 0, j = anel.length - 1; i < anel.length; j = i, i += 1) {
    const [[xi, yi], [xj, yj]] = [anel[i], anel[j]];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) d = !d;
  }
  return d;
};
/* os cantos da sombra de lado de cada janela que ficam fora da face lateral da estufa: do fundo à borda lateral do teto, entre o plano
   do para-brisa e o do vidro traseiro, onde ficam as colunas (a borda lateral no plano de cada vidro, que no tres-faces é o ponto dos
   cortes do canto; sem o chanfro, a face lateral sobe além dela, e o limite fica do lado de dentro) */
const janelasForaDaFace = (s) => {
  const { basePB, baseTampa, topoD, topoT, bordaLateral: [, yBorda] } = s.esqueleto;
  const naReta = ([z0, y0], [z1, y1]) => [z0 + ((z1 - z0) * (yBorda - y0)) / (y1 - y0), yBorda];
  const yFundo = s.vistas.estufa.lado.trechos.fundo[1][1];
  const lado = [[basePB[0], yFundo], basePB, naReta(basePB, topoD), naReta(baseTampa, topoT), baseTampa, [baseTampa[0], yFundo]];
  return Object.entries(s.vidros).filter(([nome]) => nome.startsWith('janela'))
    .flatMap(([nome, v]) => v.projecoes.lado[0].filter((p) => !dentro(p, lado)).map((p) => `${nome} em ${p}`));
};

describe('o carro low poly em todas as sondas da aprovação', () => {
  it('cada vidro e cada roda sem volume comum com a carroceria, e cada janela dentro da face da estufa', () => {
    let construidas = 0;
    const achados = [];
    /* a sonda repetida (o ponto médio é o perfil base, e a varredura é a escala do perfil base) é medida uma vez */
    const vistas = new Set();
    /* as opções de antes, por nome: os pontos da aprovação trazem as do padrão, e só os números deles entram aqui */
    for (const { parametros, rotulo } of medicoesDaAprovacao(CONTRATO_LIDO)) {
      const chave = JSON.stringify(Object.entries(parametros).sort());
      if (vistas.has(chave)) continue;
      vistas.add(chave);
      let s;
      try { s = carroDeAntes({ ...parametros, ...OPCOES_DE_ANTES }); } catch (e) { expect(e, rotulo).toBeInstanceOf(ErroChamadaDeFamilia); continue; }
      construidas += 1;
      for (const [nome, peca] of [...Object.entries(s.vidros), ...Object.entries(s.rodas)]) {
        const razao = razaoComum(peca, s.carroceria);
        if (razao > RAZAO_DO_VOLUME_COMUM) achados.push(`${rotulo} ${nome}: ${razao}`);
      }
      for (const fora of janelasForaDaFace(s)) achados.push(`${rotulo} ${fora}`);
    }
    expect(achados).toEqual([]);
    expect(construidas).toBeGreaterThan(200);
  });

  it('a estufa no menor afunilamento: a janela fica fora da estufa, e o miolo de antes, com a seção dos vidros inteira, engole um décimo dela', () => {
    /* o menor da faixa, que só o perfil compacto, o mais estreito, constrói (`para-brisa-dentro-da-estufa`) */
    const pedido = { perfil: 'compacto', afunilamentoDaEstufa: CONTRATO_LIDO.parametros.afunilamentoDaEstufa.minimo };
    const s = carroDeAntes(pedido);
    for (const [nome, v] of Object.entries(s.vidros)) expect(razaoComum(v, s.carroceria), nome).toBeLessThanOrEqual(RAZAO_DO_VOLUME_COMUM);
    /* defeito plantado: o miolo com a seção dos vidros inteira, sem o limite da face lateral da estufa (o de antes da correção) */
    const { esqueleto: E, camadas } = camadasDaFamilia(parametrosDeAntes(pedido));
    const [vPe, vAlto] = E.vidros;
    const alto = E.estufa[2];
    const yFundo = camadas.estufa.frente.trechos.fundo[0][1];
    const vFundo = [vPe[0] + ((vAlto[0] - vPe[0]) * (yFundo - vPe[1])) / (vAlto[1] - vPe[1]), yFundo];
    const espelho = ([x, y]) => [-x, y];
    const semLimite = solidoPelasVistas({
      lado: camadas.estufa.lado,
      planta: camadas.estufa.planta,
      frente: { trechos: { colunaEsq: [vFundo, vAlto], cantoDoTetoEsq: [vAlto, alto], teto: [alto, espelho(alto)], cantoDoTetoDir: [espelho(alto), espelho(vAlto)], colunaDir: [espelho(vAlto), espelho(vFundo)], fundo: [espelho(vFundo), vFundo] } },
    });
    /* sem afunilamento (a faixa começava em 0 até 2026-12-20) eram 0,33; no menor da faixa, 0,11 */
    expect(razaoComum(s.vidros.janelaDianteiraEsq, semLimite)).toBeGreaterThan(0.05);
  });

  it('a estufa pouco afunilada para a largura é recusada pelo pé do vidro rente, e sem a recusa o para-brisa entra na carroceria', () => {
    let erro;
    try { parametrosDeAntes({ afunilamentoDaEstufa: 69 }); } catch (e) { erro = e; }
    expect(erro).toBeInstanceOf(ErroChamadaDeFamilia);
    expect(erro.restricao).toBe('para-brisa-dentro-da-estufa');
    /* defeito plantado: o carro de base com a estufa de 40 mm de afunilamento, construído sem passar pelo contrato. O pé do para-brisa,
       de coluna a coluna, passa da face lateral da estufa, e o recorte rente cai fora dela: o vidro fica com 7% do volume dentro */
    const s = solidoDoCarro({ ...pontosDosPerfis(CONTRATO_LIDO).base, ...OPCOES_DE_ANTES, afunilamentoDaEstufa: 40 });
    expect(razaoComum(s.vidros.paraBrisa, s.carroceria)).toBeGreaterThan(0.05);
  });

  it('o teto curto no perfil alto é recusado pela coluna do vidro traseiro perto da coluna B, e sem a recusa o vão traseiro fica preso a três molduras da coluna B', () => {
    let erro;
    try { parametrosDeAntes({ perfil: 'alto', comprimentoDoTeto: 0.15 }); } catch (e) { erro = e; }
    expect(erro).toBeInstanceOf(ErroChamadaDeFamilia);
    expect(erro.restricao).toBe('janela-traseira-entre-as-colunas');
    /* defeito plantado: o mesmo carro construído sem passar pelo contrato. Com a coluna recuada (até 2026-12-19), a janela traseira saía
       da face; com a coluna no plano do vidro, a face vai até o vidro traseiro e a janela fica nela, mas a borda de trás do vão deixa de
       seguir a coluna e fica presa a três molduras da coluna B */
    const s = solidoDoCarro({ ...pontosDosPerfis(CONTRATO_LIDO).alto, ...OPCOES_DE_ANTES, comprimentoDoTeto: 0.15 });
    const { vaos, A, p } = s.esqueleto;
    const zB = vaos.traseira.find(([, y]) => y === A.yAltoDaPorta)[0];
    expect(vaos.traseira.some(([z, y]) => y === A.yAltoDaPorta && Math.abs(z - (zB - 3 * p.molduraDaJanela)) < 1e-6)).toBe(true);
    expect(janelasForaDaFace(s)).toEqual([]);
  });
});
