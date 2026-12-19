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
  ESTUFA, M, OMBRO, atras, naFrente, P, PARACHOQUE, RESTRICOES, VIDROS, extensaoDoOmbroEmZ, meiaBitola, meiaLargura, mil, xOmbro, xPneuDentro, xPneuFora,
  zD, zFrente, zNoParaBrisa, zNoVidroTraseiro, zT, zTras,
} from './esqueleto.mjs';

export { M };

const AQUI = dirname(fileURLToPath(import.meta.url));
const BASE = join(AQUI, 'superior.prancha');

/* meio lado (x > 0), da frente para trás; o outro lado é o espelho */
const FRENTE = [[naFrente(1600), meiaLargura], [naFrente(1890), 770], [zFrente, 700]];
const TRASEIRA = [[atras(-1650), meiaLargura], [atras(-1990), 785], [zTras, 720]];
const esp = (pts) => pts.map(([z, x]) => [z, -x]);
const vb = VIDROS.paraBrisa;
const vt = VIDROS.vidroTraseiro;
const zPBde = Math.round(zNoParaBrisa(vb.yDe) * 10) / 10;
const zPBate = Math.round(zNoParaBrisa(vb.yAte) * 10) / 10;
const zVTde = Math.round(zNoVidroTraseiro(vt.yDe) * 10) / 10;
const zVTate = Math.round(zNoVidroTraseiro(vt.yAte) * 10) / 10;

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
    /* 3. cortes de painel e arestas: teto, aresta do pico, nariz e emendas dos para-choques */
    { vista: 'planta', classe: 'painel', nome: 'teto', tipo: 'poli', fechado: true, pts: [[P.bordaDoTetoDianteira[0], -ESTUFA.xBordaDoTeto], [P.bordaDoTetoDianteira[0], ESTUFA.xBordaDoTeto], [P.bordaDoTetoTraseira[0], ESTUFA.xBordaDoTeto], [P.bordaDoTetoTraseira[0], -ESTUFA.xBordaDoTeto]] },
    { vista: 'planta', classe: 'painel', nome: 'arestaDoPico', tipo: 'poli', pts: [[P.pico[0], -ESTUFA.xTeto], [P.pico[0], ESTUFA.xTeto]] },
    /* a borda do capô no nariz e a emenda do para-choque caem na mesma linha de cima: a face da frente é vertical */
    { vista: 'planta', classe: 'painel', nome: 'bordaDoNariz', tipo: 'poli', pts: [[P.nariz[0], -PARACHOQUE.dianteiro.meiaLargura], [P.nariz[0], PARACHOQUE.dianteiro.meiaLargura]] },
    { vista: 'planta', classe: 'painel', nome: 'emendaDoParaChoqueTraseiro', tipo: 'poli', pts: [[PARACHOQUE.traseiro.zLataria, -PARACHOQUE.traseiro.meiaLargura], [PARACHOQUE.traseiro.zLataria, PARACHOQUE.traseiro.meiaLargura]] },
    /* 4. caráter: a cintura, base da estufa, do para-brisa ao pé do vidro traseiro */
    { vista: 'planta', classe: 'carater', nome: 'cintura', tipo: 'poli', fechado: true, pts: [[P.basePB[0], -ESTUFA.xCintura], [P.basePB[0], ESTUFA.xCintura], [P.baseTampa[0], ESTUFA.xCintura], [P.baseTampa[0], -ESTUFA.xCintura]] },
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
  landmarks: [
    { id: 'pontaDianteira', vista: 'planta', em: [zFrente, 0], sobre: 'frente', rotuloEm: [1700, -400], rotuloAncora: 'end' },
    { id: 'pontaTraseira', vista: 'planta', em: [zTras, 0], sobre: 'traseira', rotuloEm: [zTras - 60, -120], rotuloAncora: 'end' },
    { id: 'nariz', vista: 'planta', em: [P.nariz[0], 0], sobre: 'bordaDoNariz', rotuloEm: [1650, -250], rotuloAncora: 'end' },
    { id: 'basePB', vista: 'planta', em: [P.basePB[0], 0], sobre: 'paraBrisa', rotuloEm: [1000, 120] },
    { id: 'topoPB', vista: 'planta', em: [P.topoPB[0], 0], sobre: 'paraBrisa', rotuloEm: [450, -150] },
    { id: 'bordaDoTetoDianteira', vista: 'planta', em: [P.bordaDoTetoDianteira[0], 0], sobre: 'teto', rotuloEm: [280, 150], rotuloAncora: 'end' },
    { id: 'pico', vista: 'planta', em: [P.pico[0], 0], sobre: 'arestaDoPico', rotuloEm: [-280, -150] },
    { id: 'bordaDoTetoTraseira', vista: 'planta', em: [P.bordaDoTetoTraseira[0], 0], sobre: 'teto', rotuloEm: [-920, 150] },
    { id: 'topoTras', vista: 'planta', em: [P.topoTras[0], 0], sobre: 'vidroTraseiro', rotuloEm: [-1120, -150], rotuloAncora: 'end' },
    { id: 'baseTampa', vista: 'planta', em: [P.baseTampa[0], 0], sobre: 'vidroTraseiro', rotuloEm: [-1520, 150], rotuloAncora: 'end' },
    { id: 'centroDaRodaDianteira', vista: 'planta', em: [zD, meiaBitola], rotuloEm: [zD + 100, 1010] },
    { id: 'centroDaRodaTraseira', vista: 'planta', em: [zT, meiaBitola], rotuloEm: [zT - 100, 1010], rotuloAncora: 'end' },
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
      ['#12233b', 'silhueta em trechos: frente, ladoEsq, traseira, ladoDir; frente e traseira são escolha no motor'],
      ['#3d6b86', 'para-brisa e vidro traseiro, pela borda de fora'],
      ['#2f4562', 'teto entre as abas, aresta do pico, borda do nariz e emenda do para-choque traseiro'],
      ['#b3593d', 'tracejado laranja: cintura, a base da estufa'],
      ['#8a94a2', 'tracejado cinza: pneus sob a lataria e região do ombro do arco, fora da silhueta (o carro de base não tem ombro)'],
    ],
    notas: [`Ombro: saliência ${M.salienciaDoOmbro}, de z ${mil(zOmbroDde)} a ${mil(zOmbroDate)} na frente, a ${RESTRICOES.ombroForaDaPorta.folga} mm das portas; aparado pela frente da planta, que afunila a partir de z ${mil(naFrente(1600))}.`],
  },
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { svg, relatorio, desenho } = prancha(ESPEC);
  const exame = examinarDesenho(desenho);
  console.log(imprimirRelatorio(relatorio));
  console.log(`  colisões do desenho: ${exame.colisoes.length}, avisos: ${exame.avisos.length}`);
  for (const c of exame.colisoes) console.log(`  COLISÃO ${c.tipo}: ${c.a} × ${c.b}`);
  for (const a of exame.avisos) console.log(`  AVISO ${a.tipo}: ${a.a} × ${a.b} (${a.motivo})`);
  writeFileSync(`${BASE}.svg`, svg);
  writeFileSync(`${BASE}.relatorio.json`, `${JSON.stringify({ medidas: M, relatorio, colisoes: exame.colisoes, avisos: exame.avisos }, null, 2)}\n`);
  if (relatorio.alertas.length || exame.colisoes.length) process.exitCode = 1;
}
