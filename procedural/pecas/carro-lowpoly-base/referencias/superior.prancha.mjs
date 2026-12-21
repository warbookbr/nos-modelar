#!/usr/bin/env node
/* superior.prancha.mjs — a vista de cima (planta) cotada do carro low poly de base (skill desenhar-prancha).
 *
 *   node procedural/pecas/carro-lowpoly-base/referencias/superior.prancha.mjs
 *
 * Comprimento e largura da tabela da pessoa; o afunilamento da frente e da traseira vem da imagem de três quartos, como
 * caráter. A silhueta é dividida nos trechos do motor: `frente` e `traseira` (escolhas no motor) e os dois lados retos na
 * meia largura de 825. A região do ombro do arco, onde o ombro entra no motor e que passa do plano da lataria, vem
 * tracejada nas quatro rodas (`ombro...`); o carro de base não tem ombro. Os pneus, embaixo da lataria, vão em linha
 * oculta e ficam dentro da silhueta. Frente à direita; o x positivo (lado esquerdo do carro) fica embaixo no desenho.
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { examinarDesenho, imprimirRelatorio, prancha } from '../../../../tools/modelar/prancha/prancha.mjs';
import {
  AFUNILAMENTO, ESTUFA, M, OMBRO, bordaDoCapoConstante, xDoCorpoEm, conferirCantos, conferirOmbroNaFrente, OMBROS, TETOS, baseDaTampa, conferirPortaMalas, conferirTopoDoVidro, vidroTraseiroDoPortaMalas, estufaDoOmbro, meiaSilhuetaDeFrente, topoDosVidros, vidroComMoldura, vidroNoTopo, zNaRampa, naFrente, P, PARACHOQUE, RESTRICOES, VIDROS, extensaoDoOmbroEmZ, meiaBitola, meiaLargura, mil, xOmbro, xPneuDentro, xPneuFora,
  zD, zDoCantoDoParaChoque, zFrente, zNoParaBrisa, zNoVidroTraseiro, zT, zTras,
} from './esqueleto.mjs';
import { conferirFarois, conferirLanternas } from './detalhes.mjs';

export { M };

const AQUI = dirname(fileURLToPath(import.meta.url));
const BASE = join(AQUI, 'superior.prancha');

/* meio lado (x > 0), da frente para trás; o outro lado é o espelho */
/* O contorno da planta é o mais largo de cada z: o para-choque, que dobra o canto e corre no flanco rente à lataria até
   o chanfro de 45° que o leva à meia largura da face. A lataria de cima (capô e tampa) afunila por dentro dele: na frente
   a partir da borda de trás do retorno curto do para-choque (que termina antes do ombro), atrás a partir de atras(-1650),
   e vai em linha de painel até a borda do nariz e a emenda do para-choque traseiro. */
const pcD = PARACHOQUE.dianteiro;
const pcT = PARACHOQUE.traseiro;
const FRENTE = [[zDoCantoDoParaChoque(pcD), meiaLargura], [zFrente, pcD.meiaLargura]];
const TRASEIRA = [[zDoCantoDoParaChoque(pcT), meiaLargura], [zTras, pcT.meiaLargura]];
/* termina na borda do nariz: o ponto da imagem em naFrente(1890) caía em z 1950, à frente do nariz (z 1933) */
const AFUNILA_NA_FRENTE = AFUNILAMENTO.frente;
const AFUNILA_ATRAS = AFUNILAMENTO.traseira;
/* o ponto que cai no lado reto do contorno entra 1 mm, para não contar como fora dele */
const dentro = (pts) => pts.map(([z, x]) => [z, x === meiaLargura ? x - 1 : x]);
const esp = (pts) => pts.map(([z, x]) => [z, -x]);
const vb = VIDROS.paraBrisa;
const [zFC, zTC] = [P.frenteDaFaceCentral[0], P.trasDaFaceCentral[0]];
const vt = VIDROS.vidroTraseiro;
const zPBde = Math.round(zNoParaBrisa(vb.yDe) * 10) / 10;
const zPBate = Math.round(zNoParaBrisa(vb.yAte) * 10) / 10;
const zVTde = Math.round(zNoVidroTraseiro(vt.yDe) * 10) / 10;
const zVTate = Math.round(zNoVidroTraseiro(vt.yAte) * 10) / 10;
/* a borda lateral do teto (y 1360) encontra a coluna no plano do para-brisa e no do vidro traseiro */
const zLateralD = Math.round(zNoParaBrisa(ESTUFA.yBordaLateral) * 10) / 10;
const zLateralT = Math.round(zNoVidroTraseiro(ESTUFA.yBordaLateral) * 10) / 10;

/* pneu visto de cima, oculto sob a lataria */
const pneu = (zc, s) => [[zc - M.diametroPneu / 2, s * xPneuDentro], [zc + M.diametroPneu / 2, s * xPneuDentro], [zc + M.diametroPneu / 2, s * xPneuFora], [zc - M.diametroPneu / 2, s * xPneuFora]];
/* região do ombro: em z, o mesmo intervalo da região na lateral (raio do ombro de 440, aparado a 20 mm das portas pela restrição
   ombroForaDaPorta), e a saliência de 60 sobre o arco */
const ombro = (regiao, zc, s) => {
  const [zDe, zAte] = extensaoDoOmbroEmZ(regiao);
  return [[zDe, s * meiaLargura], [zc - M.raioDoArco + 60, s * xOmbro], [zc + M.raioDoArco - 60, s * xOmbro], [zAte, s * meiaLargura]];
};
const [zOmbroDde, zOmbroDate] = extensaoDoOmbroEmZ(OMBRO.dianteiro);
const motivoOmbro = 'é a região reservada ao ombro do arco, que no motor passa do plano da lataria (x 825); o carro de base não tem ombro e a silhueta fica em 825';

/* a cintura, base da estufa, com o ombro da cintura dado: o pé da estufa (`estufaDoOmbro`); no reto, em que o pé fica na meia
   largura, no lado reto do contorno, ela entra 1 mm, como `dentro` */
const cinturaDoOmbro = (ombro, portaMalas = 'com-quebra') => {
  const { xCintura } = estufaDoOmbro(ombro);
  const x = xCintura === meiaLargura ? xCintura - 1 : xCintura;
  const [zTampa] = baseDaTampa(portaMalas);
  return { vista: 'planta', classe: 'carater', nome: 'cintura', tipo: 'poli', fechado: true, pts: [[P.basePB[0], -x], [P.basePB[0], x], [zTampa, x], [zTampa, -x]] };
};

const ESCALA = 0.3;
const V = { planta: { x: 150, y: 240, leitura: 'projecao', rotuloEm: [150, 130], rotulo: 'SUPERIOR (PLANTA), FRENTE À DIREITA' } };

export const ESPEC = {
  titulo: 'carro low poly de base — vista superior (mm)',
  subtitulo: 'Planta, com a região do ombro do arco tracejada. Derivada da tabela de medidas fixada pela pessoa em 2026-12-18.',
  escala: ESCALA,
  tela: { largura: 1560, altura: 1080 },
  limites: { zMin: zTras, zMax: zFrente, yMax: M.altura, xMax: meiaLargura },
  vistas: V,
  envelope: { comprimento: M.comprimento, largura: M.largura },
  autoria: {
    versao: 'mecanifica.prancha-autoria@1',
    estado: 'pronta',
    modo: 'parcial',
    confianca: 'media',
    intencao: 'planta do sedã low poly de base, com a região do ombro do arco e os trechos de escolha do motor',
    procedencias: [
      { id: 'tabela', tipo: 'medidas-declaradas', evidencia: 'ALINHAMENTO.md, medidas fixadas pela pessoa em 2026-12-18 e 2026-12-19: comprimento 4120, largura 1650, entre-eixos 2540, balanços 730 e 850' },
      { id: 'carater', tipo: 'referencia-raster-derivada', evidencia: 'referencias/tres-quartos.jpg, gerada por IA: cantos chanfrados da frente e da traseira e o teto mais estreito que a cintura, como caráter' },
    ],
    incertezas: [
      { id: 'cantos', sobre: 'afunilamento da frente (700 na ponta) e da traseira (720)', fonte: 'carater', efeito: 'diagnostico', motivo: 'lidos a olho na imagem de três quartos, que tem perspectiva' },
      { id: 'ombro', sobre: 'saliência de 60 e raio do ombro de 440 (altura de 1/3 do arco à cintura)', fonte: 'tabela', efeito: 'diagnostico', motivo: 'saliência do padrão da revisão do motor; altura reduzida de 0,5 para 1/3 em 2026-12-19 a pedido da pessoa; só marcam onde o ombro entra' },
    ],
  },
  camadas: [
    /* 1. silhueta em quatro trechos */
    { vista: 'planta', contorno: true, nome: 'frente', tipo: 'poli', pts: [...esp(FRENTE), ...FRENTE.slice().reverse()], esperado: { inversoesMax: 0 } },
    { vista: 'planta', contorno: true, nome: 'ladoEsq', tipo: 'poli', pts: [FRENTE[0], TRASEIRA[0]], esperado: { inversoesMax: 0 } },
    { vista: 'planta', contorno: true, nome: 'traseira', tipo: 'poli', pts: [...TRASEIRA, ...esp(TRASEIRA).reverse()], esperado: { inversoesMax: 0 } },
    { vista: 'planta', contorno: true, nome: 'ladoDir', tipo: 'poli', pts: [esp(TRASEIRA)[0], esp(FRENTE)[0]], esperado: { inversoesMax: 0 } },
    /* 2. aberturas: para-brisa e vidro traseiro, pela borda de fora */
    { vista: 'planta', classe: 'vidro', nome: 'paraBrisa', tipo: 'poli', fechado: true, pts: [[zPBde, -vb.xBase], [zPBde, vb.xBase], [zPBate, vb.xTopo], [zPBate, -vb.xTopo]] },
    { vista: 'planta', classe: 'vidro', nome: 'vidroTraseiro', tipo: 'poli', fechado: true, pts: [[zVTde, -vt.xBase], [zVTde, vt.xBase], [zVTate, vt.xTopo], [zVTate, -vt.xTopo]] },
    /* 3. cortes de painel e arestas: teto, face central do teto, nariz e emendas dos para-choques */
    /* o teto com os chanfros, pela borda de fora: a borda do para-brisa e a do vidro traseiro na largura dos vidros (590), e a borda
       lateral (650) de coluna a coluna, com as colunas no plano dos vidros; os cantos vão do canto do vidro ao pé do chanfro no vidro */
    { vista: 'planta', classe: 'painel', nome: 'teto', tipo: 'poli', fechado: true, pts: [[zPBate, -vb.xTopo], [zPBate, vb.xTopo], [zLateralD, ESTUFA.xBordaDoTeto], [zLateralT, ESTUFA.xBordaDoTeto], [zVTate, vt.xTopo], [zVTate, -vt.xTopo], [zLateralT, -ESTUFA.xBordaDoTeto], [zLateralD, -ESTUFA.xBordaDoTeto]] },
    /* a face central plana do teto, entre as duas arestas transversais, na largura do alto do teto (580) */
    { vista: 'planta', classe: 'painel', nome: 'faceCentralDoTeto', tipo: 'poli', fechado: true, pts: [[zFC, -ESTUFA.xTeto], [zFC, ESTUFA.xTeto], [zTC, ESTUFA.xTeto], [zTC, -ESTUFA.xTeto]] },
    /* linha de centro da face central: o pico fica nela, no meio da face, e a conferência do ponto volta a valer em x e
       no intervalo de z da face; o z exato do pico, prancha:coerencia confere contra a lateral */
    { vista: 'planta', classe: 'eixo', nome: 'linhaDeCentroDoTeto', tipo: 'poli', pts: [[zTC, 0], [zFC, 0]] },
    /* o chanfro lateral do teto (de 650 na borda a 580 no alto, como na frontal e na traseira): arestas dos cantos da face central
       aos cantos de cima dos vidros */
    { vista: 'planta', classe: 'painel', nome: 'chanfroDoTetoEsq', tipo: 'poli', pts: [[zPBate, vb.xTopo], [zFC, ESTUFA.xTeto], [zTC, ESTUFA.xTeto], [zVTate, vt.xTopo]] },
    { vista: 'planta', classe: 'painel', nome: 'chanfroDoTetoDir', tipo: 'poli', pts: [[zPBate, -vb.xTopo], [zFC, -ESTUFA.xTeto], [zTC, -ESTUFA.xTeto], [zVTate, -vt.xTopo]] },
    /* a borda do capô no nariz e a emenda do para-choque caem na mesma linha de cima: a face da frente é vertical */
    { vista: 'planta', classe: 'painel', nome: 'bordaDoNariz', tipo: 'poli', pts: [[P.nariz[0], -pcD.meiaLargura], [P.nariz[0], pcD.meiaLargura]] },
    { vista: 'planta', classe: 'painel', nome: 'emendaDoParaChoqueTraseiro', tipo: 'poli', pts: [[pcT.zLataria, -785], [pcT.zLataria, 785]] },
    /* a lataria de cima afunila dentro do contorno do para-choque; a quina da face do para-choque fecha o chanfro */
    { vista: 'planta', classe: 'painel', nome: 'afunilamentoDaFrenteEsq', tipo: 'poli', pts: dentro(AFUNILA_NA_FRENTE) },
    { vista: 'planta', classe: 'painel', nome: 'afunilamentoDaFrenteDir', tipo: 'poli', pts: esp(dentro(AFUNILA_NA_FRENTE)) },
    { vista: 'planta', classe: 'painel', nome: 'afunilamentoDaTraseiraEsq', tipo: 'poli', pts: dentro(AFUNILA_ATRAS) },
    { vista: 'planta', classe: 'painel', nome: 'afunilamentoDaTraseiraDir', tipo: 'poli', pts: esp(dentro(AFUNILA_ATRAS)) },
    /* 4. caráter: a cintura, base da estufa, do para-brisa ao pé do vidro traseiro */
    cinturaDoOmbro('duplo'),
    /* pneus ocultos sob a lataria: aqui não têm direito de sair do contorno */
    { vista: 'planta', classe: 'oculta', nome: 'pneuDianteiroEsq', tipo: 'poli', fechado: true, pts: pneu(zD, 1) },
    { vista: 'planta', classe: 'oculta', nome: 'pneuDianteiroDir', tipo: 'poli', fechado: true, pts: pneu(zD, -1) },
    { vista: 'planta', classe: 'oculta', nome: 'pneuTraseiroEsq', tipo: 'poli', fechado: true, pts: pneu(zT, 1) },
    { vista: 'planta', classe: 'oculta', nome: 'pneuTraseiroDir', tipo: 'poli', fechado: true, pts: pneu(zT, -1) },
    /* 5. escolha no motor: a região do ombro, fora da silhueta por definição. O lado esquerdo (x > 0) leva o mesmo nome
       da camada da lateral, para prancha:coerencia comparar o intervalo em z das duas folhas. */
    { vista: 'planta', classe: 'oculta', nome: 'ombroDianteiro', tipo: 'poli', pts: ombro(OMBRO.dianteiro, zD, 1), foraDoContorno: true, motivoForaDoContorno: motivoOmbro, foraDaSobreposicao: true, motivoForaDaSobreposicao: motivoOmbro },
    { vista: 'planta', classe: 'oculta', nome: 'ombroDianteiroDir', tipo: 'poli', pts: ombro(OMBRO.dianteiro, zD, -1), foraDoContorno: true, motivoForaDoContorno: motivoOmbro, foraDaSobreposicao: true, motivoForaDaSobreposicao: motivoOmbro },
    { vista: 'planta', classe: 'oculta', nome: 'ombroTraseiro', tipo: 'poli', pts: ombro(OMBRO.traseiro, zT, 1), foraDoContorno: true, motivoForaDoContorno: motivoOmbro, foraDaSobreposicao: true, motivoForaDaSobreposicao: motivoOmbro },
    { vista: 'planta', classe: 'oculta', nome: 'ombroTraseiroDir', tipo: 'poli', pts: ombro(OMBRO.traseiro, zT, -1), foraDoContorno: true, motivoForaDoContorno: motivoOmbro, foraDaSobreposicao: true, motivoForaDaSobreposicao: motivoOmbro },
  ],
  /* as medidas que outra folha também desenha, lidas do próprio desenho; prancha:coerencia exige o mesmo número em todas */
  medidasDoDesenho: {
    peDaEstufa: { camada: 'cintura', ponto: 1, eixo: 'x' },
    bordaDoTeto: { camada: 'teto', ponto: 2, eixo: 'x' },
    meiaLargura: { camada: 'ladoEsq', ponto: 0, eixo: 'x' },
  },
  landmarks: [
    /* a ponta da frente é a face inteira em z 2000; o ponto fica no meio dela, em x 0, como a ponta de trás. Entre a face e a
       borda do nariz cabem 67 mm, e o rótulo do canto cruzaria a borda do nariz: vai à frente da face, curto, antes da cota */
    { id: 'pontaDianteira', rotulo: 'ponta', vista: 'planta', em: [zFrente, 0], sobre: 'frente', rotuloEm: [2030, 120] },
    { id: 'pontaTraseira', vista: 'planta', em: [zTras, 0], sobre: 'traseira', rotuloEm: [zTras - 60, -120], rotuloAncora: 'end' },
    { id: 'nariz', vista: 'planta', em: [P.nariz[0], 0], sobre: 'bordaDoNariz', rotuloEm: [1650, -250], rotuloAncora: 'end' },
    { id: 'basePB', vista: 'planta', em: [P.basePB[0], 0], sobre: 'paraBrisa', rotuloEm: [1000, 120] },
    { id: 'bordaDoTetoDianteira', vista: 'planta', em: [P.bordaDoTetoDianteira[0], 0], sobre: 'teto', rotuloEm: [360, 150] },
    { id: 'pico', vista: 'planta', em: [P.pico[0], 0], sobre: 'linhaDeCentroDoTeto', rotuloEm: [-230, -150] },
    { id: 'bordaDoTetoTraseira', vista: 'planta', em: [P.bordaDoTetoTraseira[0], 0], sobre: 'teto', rotuloEm: [-910, 150], rotuloAncora: 'end' },
    { id: 'baseTampa', vista: 'planta', em: [P.baseTampa[0], 0], sobre: 'vidroTraseiro', rotuloEm: [-1520, 150], rotuloAncora: 'end' },
    /* os centros das rodas levam o nome curto dentro do pneu, entre a cintura e a lataria, para a chamada não cruzar outra linha */
    { id: 'centroDaRodaDianteira', rotulo: 'centroDaRoda', vista: 'planta', em: [zD, meiaBitola], rotuloEm: [zD - 60, 750] },
    { id: 'centroDaRodaTraseira', rotulo: 'centroDaRoda', vista: 'planta', em: [zT, meiaBitola], rotuloEm: [zT - 60, 750] },
  ],
  cotas: [
    { vista: 'planta', de: [zTras, -meiaLargura], ate: [zFrente, -meiaLargura], desloca: [0, -62], extensao: true, texto: `comprimento ${mil(M.comprimento)}` },
    { vista: 'planta', de: [zT, -meiaLargura], ate: [zD, -meiaLargura], desloca: [0, -32], extensao: true, texto: `entreEixos ${mil(M.entreEixos)}` },
    { vista: 'planta', de: [zFrente, -meiaLargura], ate: [zFrente, meiaLargura], desloca: [60, 0], extensao: true, texto: `largura ${mil(M.largura)}` },
    { vista: 'planta', de: [zFrente, -xOmbro], ate: [zFrente, xOmbro], desloca: [110, 0], extensao: true, texto: `com ombro ${mil(2 * xOmbro)}` },
  ],
  legenda: {
    x: 150, y: 830,
    itens: [
      ['#12233b', 'silhueta em trechos: frente, ladoEsq, traseira, ladoDir; nas pontas é o para-choque, que dobra o canto'],
      ['#3d6b86', 'para-brisa e vidro traseiro, pela borda de fora'],
      ['#2f4562', 'teto entre os vidros, face central plana com o pico na linha de centro, chanfros do teto, borda do nariz, emenda do para-choque traseiro e afunilamento da lataria de cima'],
      ['#b3593d', 'tracejado laranja: cintura, a base da estufa'],
      ['#8a94a2', 'tracejado cinza: pneus sob a lataria e região do ombro do arco, fora da silhueta (o carro de base não tem ombro)'],
    ],
    notas: [`Ombro: de z ${mil(zOmbroDde)} a ${mil(zOmbroDate)} na frente, a ${RESTRICOES.ombroForaDaPorta.folga} mm das portas; a ${RESTRICOES.ombroForaDoParaChoque.folga} mm do para-choque, que dobra o canto e corre no flanco até z ${mil(pcD.zDe)} e ${mil(pcT.zDe)}.`, `Saliência lateral do ombro ${M.salienciaDoOmbro} (em x); a altura do ombro sobre o arco está na seção do eixo.`, 'Dentro dos pneus, centroDaRoda é o centroDaRodaDianteira e o centroDaRodaTraseira; a pontaDianteira, de rótulo ponta, fica no meio da face inteira em z 2.000.'],
  },
};

/* O teto de cima nos tetos planos: o teto é uma face só, do alto do para-brisa ao do vidro traseiro, e a camada `teto` é a borda de
   fora dele com os chanfros (no `plano`, a borda lateral de 650 de coluna a coluna, e o alto de 580 nos vidros; no
   `plano-sem-chanfro`, a largura do alto, de coluna a coluna); o `chanfroDoTeto` de cada lado é a aresta entre o teto e o chanfro, e a
   face central sai, porque é o teto inteiro. Os vidros vêm de `vidroComMoldura`, com o z de cada ponto na reta do vidro. */
const r1 = (v) => Math.round(v * 10) / 10;
function camadasDoTetoPlano(ombro, teto, portaMalas, topos) {
  const { paraBrisa: [zTopoD], vidroTraseiro: [zTopoT] } = topoDosVidros(teto);
  const [zd, zt] = [r1(zTopoD), r1(zTopoT)];
  const xAlto = r1(meiaSilhuetaDeFrente(ombro, teto).estufa.at(-1)[0]);
  const xb = ESTUFA.xBordaDoTeto;
  const contornoDoTeto = teto === 'plano-sem-chanfro'
    ? [[zd, -xAlto], [zd, xAlto], [zt, xAlto], [zt, -xAlto]]
    : [[zd, -xAlto], [zd, xAlto], [zLateralD, xb], [zLateralT, xb], [zt, xAlto], [zt, -xAlto], [zLateralT, -xb], [zLateralD, -xb]];
  const vidro = (nome) => vidroComMoldura(nome, { ombro, teto, portaMalas, topo: topos[nome] }).map(([x, y]) => [r1(zNaRampa(nome, y)), x]);
  return {
    paraBrisa: { pts: vidro('paraBrisa') },
    vidroTraseiro: { pts: vidro('vidroTraseiro') },
    teto: { pts: contornoDoTeto },
    linhaDeCentroDoTeto: { pts: [[zt, 0], [zd, 0]] },
    faceCentralDoTeto: null,
    chanfroDoTetoEsq: teto === 'plano-sem-chanfro' ? null : { pts: [[zd, xAlto], [zt, xAlto]] },
    chanfroDoTetoDir: teto === 'plano-sem-chanfro' ? null : { pts: [[zd, -xAlto], [zt, -xAlto]] },
  };
}

/* nos tetos planos, a borda do teto (1390) fica dentro do para-brisa e do vidro traseiro, e o pé de cada um uma moldura fora dele, sem linha que os carregue */
/* a lista das escolhas em frase: `a, b e c` */
const emFrase = (e) => (e.length > 1 ? `${e.slice(0, -1).join(', ')} e ${e.at(-1)}` : e[0]);
const semSobre = ({ sobre, ...l }) => l;
/* o alto do vidro em frase */
const ALTO_EM_FRASE = { 'nas-janelas': 'nas janelas', 'no-corte-das-portas': 'no corte das portas' };

/** A folha com o ombro da cintura e o teto dados (as escolhas `ombro` e `teto` da família): a cintura no pé da estufa do ombro e, nos
    tetos planos, os vidros pela moldura e o teto de uma face (`camadasDoTetoPlano`); o resto igual. O padrão, `duplo` e `tres-faces`, é
    a ESPEC aprovada. Com o alto do para-brisa ou do vidro traseiro `nas-janelas` ou `no-corte-das-portas` (`topoDoParaBrisa`,
    `topoDoVidroTraseiro`), a borda de cima daquele vidro fica na altura do alto das janelas laterais ou do alto das portas, no z da
    reta dele. */
function especDoCorpo({ ombro = 'duplo', teto = 'tres-faces', portaMalas = 'com-quebra', topoDoParaBrisa = 'no-teto', topoDoVidroTraseiro = 'no-teto' } = {}) {
  if (!OMBROS.includes(ombro)) throw new Error(`superior.prancha: ombro ${JSON.stringify(ombro)}; os que existem são ${OMBROS.join(', ')}`);
  if (!TETOS.includes(teto)) throw new Error(`superior.prancha: teto ${JSON.stringify(teto)}; os que existem são ${TETOS.join(', ')}`);
  conferirPortaMalas(portaMalas, 'superior.prancha');
  conferirTopoDoVidro(topoDoParaBrisa, 'superior.prancha');
  conferirTopoDoVidro(topoDoVidroTraseiro, 'superior.prancha');
  const topos = { paraBrisa: topoDoParaBrisa, vidroTraseiro: topoDoVidroTraseiro };
  /* a quebra da tampa não se vê de cima: o sem-quebra é a folha do com-quebra; no tampa-no-pe, o vidro traseiro e a cintura vão ao pé novo */
  const noPe = portaMalas === 'tampa-no-pe';
  const abaixo = (topo) => topo !== 'no-teto';
  const nasJanelas = Object.values(topos).some(abaixo);
  if (ombro === 'duplo' && teto === 'tres-faces' && !noPe && !nasJanelas) return ESPEC;
  const plano = teto !== 'tres-faces';
  /* no tres-faces, cada vidro é o trapézio da folha aprovada, com o pé no do porta-malas e o alto no escolhido */
  const trapezio = (nome, v) => {
    const [zDe, zAte] = [v.yDe, v.yAte].map((y) => Math.round(zNaRampa(nome, y) * 10) / 10);
    return { pts: [[zDe, -v.xBase], [zDe, v.xBase], [zAte, v.xTopo], [zAte, -v.xTopo]] };
  };
  const doTresFaces = {
    ...(abaixo(topoDoParaBrisa) ? { paraBrisa: trapezio('paraBrisa', vidroNoTopo(VIDROS.paraBrisa, topoDoParaBrisa)) } : {}),
    ...(noPe || abaixo(topoDoVidroTraseiro) ? { vidroTraseiro: trapezio('vidroTraseiro', vidroNoTopo(vidroTraseiroDoPortaMalas(portaMalas), topoDoVidroTraseiro)) } : {}),
  };
  const doTeto = plano ? camadasDoTetoPlano(ombro, teto, portaMalas, topos) : doTresFaces;
  const cintura = cinturaDoOmbro(ombro, portaMalas);
  const camadas = ESPEC.camadas
    .map((c) => (c.nome === 'cintura' ? cintura : Object.hasOwn(doTeto, c.nome) ? (doTeto[c.nome] && { ...c, ...doTeto[c.nome] }) : c))
    .filter(Boolean);
  const naBase = (l) => (l.id === 'baseTampa' ? { ...l, em: [baseDaTampa(portaMalas)[0], 0] } : l);
  /* com o alto nas janelas, o nome da borda do teto vai para dentro do teto, longe da borda de cima do vidro, que agora fica perto
     dela; no tres-faces, entre a borda e a face central, com o nome curto. Nos planos, o ponto fica na faixa de lataria entre o vidro
     e o teto, e toda chamada cruza uma das duas linhas: um aviso do exame do desenho, sem colisão */
  const dentroDoTeto = {
    bordaDoTetoDianteira: abaixo(topoDoParaBrisa) && (plano ? { rotuloEm: [270, 150], rotuloAncora: 'end' } : { rotulo: 'bordaDoTeto', rotuloEm: [80, 150], rotuloAncora: 'start' }),
    bordaDoTetoTraseira: abaixo(topoDoVidroTraseiro) && (plano ? { rotuloEm: [-830, 150], rotuloAncora: 'start' } : { rotulo: 'bordaDoTeto', rotuloEm: [-860, 150], rotuloAncora: 'start' }),
  };
  const noTeto = (l) => (dentroDoTeto[l.id] ? { ...l, ...dentroDoTeto[l.id] } : l);
  const landmarks = (plano ? ESPEC.landmarks.map((l) => (/^(bordaDoTeto|base)/.test(l.id) ? semSobre(l) : l)) : ESPEC.landmarks).map(naBase).map(noTeto);
  /* as escolhas numa frase curta no lugar da procedência, que fica na autoria: somadas à frase do padrão, passavam da tela de 1.560 */
  const escolhas = [ombro !== 'duplo' && `ombro ${ombro}`, plano && `teto ${teto}`, noPe && `porta-malas ${portaMalas}`, abaixo(topoDoParaBrisa) && `para-brisa ${ALTO_EM_FRASE[topoDoParaBrisa]}`, abaixo(topoDoVidroTraseiro) && `vidro traseiro ${ALTO_EM_FRASE[topoDoVidroTraseiro]}`].filter(Boolean);
  const subtitulo = `Planta, com a região do ombro do arco tracejada; ${emFrase(escolhas)}.`;
  return { ...ESPEC, subtitulo, camadas, landmarks };
}

/* O chanfro do ombro no capô (`ombroNaFrente`): no `constante`, a borda do capô, de onde ele cruza o pé da estufa ao nariz, entra na
   planta (`bordaDoCapoConstante`), e a folha a desenha de cada lado, com a borda do nariz até ela; no `afinando`, a folha é a mesma. */
function comOmbroNaFrente(espec, ombroNaFrente, ombro) {
  const capo = ombroNaFrente === 'constante' ? bordaDoCapoConstante(ombro) : null;
  if (!capo) return espec;
  const borda = capo.borda.map(([z, x]) => [z, x]);
  /* a borda do nariz vai só até a borda do capô, como na frontal */
  const xNariz = borda.at(-1)[1];
  const camadas = [
    ...espec.camadas.map((c) => (c.nome === 'bordaDoNariz' ? { ...c, pts: c.pts.map(([z, x]) => [z, Math.sign(x) * xNariz]) } : c)),
    { vista: 'planta', classe: 'painel', nome: 'bordaDoCapoEsq', tipo: 'poli', pts: borda },
    { vista: 'planta', classe: 'painel', nome: 'bordaDoCapoDir', tipo: 'poli', pts: esp(borda) },
  ];
  /* o nome do centro da roda dianteira desce de sob a borda do capô para dentro do pneu */
  const landmarks = espec.landmarks.map((l) => (l.id === 'centroDaRodaDianteira' ? { ...l, rotuloEm: [l.rotuloEm[0], 690] } : l));
  return { ...espec, subtitulo: espec.subtitulo.replace(/\.$/, '; chanfro do ombro constante no capô.'), camadas, landmarks };
}

/** A folha com as escolhas do corpo (`especDoCorpo`). Os faróis, a grade e as lanternas (`detalhes.mjs`) não aparecem de cima: ficam
    nas faces verticais da frente e de trás e nas do afunilamento, sob a borda do capô e da tampa; as escolhas são aceitas e
    conferidas, e a folha é a mesma. Os `cantos` mudam a folha só no `reto`, sem o afunilamento da lataria de cima. */
export function especDaFolha({ farois = 'nenhum', lanternas = 'nenhuma', cantos = 'chanfro-inteiro', ombroNaFrente = 'afinando', ...corpo } = {}) {
  conferirFarois(farois, 'superior.prancha');
  conferirLanternas(lanternas, 'superior.prancha');
  conferirCantos(cantos, 'superior.prancha');
  conferirOmbroNaFrente(ombroNaFrente, 'superior.prancha');
  const espec = especDoCorpo(corpo);
  if (cantos !== 'reto') return comOmbroNaFrente(espec, ombroNaFrente, corpo.ombro);
  /* no canto reto, a lataria de cima não afunila: sem as linhas do afunilamento, e a emenda do para-choque traseiro vai até a meia
     largura e a borda do nariz até o chanfro do ombro na altura dela (1 mm para dentro, que no contorno o ponto conta como fora dele) */
  const ate = (c, x0 = meiaLargura) => ({ ...c, pts: c.pts.map(([z, x]) => [z, Math.sign(x) * (x0 - 1)]) });
  const camadas = espec.camadas
    .filter((c) => !/^afunilamentoDa/.test(c.nome))
    .map((c) => (c.nome === 'emendaDoParaChoqueTraseiro' ? ate(c) : c))
    /* a borda do nariz vai até o chanfro do ombro na altura dela, como na frontal */
    .map((c) => (c.nome === 'bordaDoNariz' ? ate(c, xDoCorpoEm(P.nariz[1], corpo.ombro)) : c));
  return comOmbroNaFrente({ ...espec, subtitulo: espec.subtitulo.replace(/\.$/, '; cantos retos.'), camadas }, ombroNaFrente, corpo.ombro);
}

/* A folha gravada ao lado é a da peça: a do ombro da cintura, do teto, do porta-malas, dos vidros e das luzes que a TABELA da receita escolhe. */
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { TABELA } = await import('../receita.js');
  const { svg, relatorio, desenho } = prancha(especDaFolha({ ombro: TABELA.ombro, teto: TABELA.teto, portaMalas: TABELA.portaMalas, topoDoParaBrisa: TABELA.topoDoParaBrisa, topoDoVidroTraseiro: TABELA.topoDoVidroTraseiro, farois: TABELA.farois, lanternas: TABELA.lanternas, cantos: TABELA.cantos, ombroNaFrente: TABELA.ombroNaFrente }));
  const exame = examinarDesenho(desenho);
  console.log(imprimirRelatorio(relatorio));
  console.log(`  colisões do desenho: ${exame.colisoes.length}, avisos: ${exame.avisos.length}`);
  for (const c of exame.colisoes) console.log(`  COLISÃO ${c.tipo}: ${c.a} × ${c.b}`);
  for (const a of exame.avisos) console.log(`  AVISO ${a.tipo}: ${a.a} × ${a.b} (${a.motivo})`);
  writeFileSync(`${BASE}.svg`, svg);
  writeFileSync(`${BASE}.relatorio.json`, `${JSON.stringify({ medidas: M, relatorio, colisoes: exame.colisoes, avisos: exame.avisos }, null, 2)}\n`);
  if (relatorio.alertas.length || exame.colisoes.length) process.exitCode = 1;
}
