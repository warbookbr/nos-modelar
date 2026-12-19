#!/usr/bin/env node
/* secao-eixo-dianteiro.prancha.mjs — a seção frontal pelo eixo da roda dianteira (z = 1270) do carro low poly de base,
 * pedida pela revisão do motor (skill desenhar-prancha).
 *
 *   node procedural/pecas/carro-lowpoly-base/referencias/secao-eixo-dianteiro.prancha.mjs
 *
 * Na estação do eixo o motor recorta o arco pela largura toda (interseção de prismas), então a lataria cortada é a faixa
 * entre o topo do arco (y 670) e o capô (y 885), com o chanfro do ombro da cintura. Embaixo dela fica o pneu cortado, com
 * a folga do arco em cima e o recuo da roda de lado. Do lado de fora, tracejada, a região do ombro do arco: é aqui e na
 * vista de cima que o ombro aparece, e o carro de base não o tem. Leitura `secao`: só precisa caber no corpo das
 * projeções. O x positivo, à direita do desenho, é o lado esquerdo do carro.
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { examinarDesenho, imprimirRelatorio, prancha } from '../../../../tools/modelar/prancha/prancha.mjs';
import {
  M, R, espelharX, meiaBitola, meiaLargura, mil, xOmbro, xPneuDentro, xPneuFora, yDoCapoEm, yTopoDoArco, yTopoDoOmbro, zD, zFrente, zTras,
} from './esqueleto.mjs';

export { M };

const AQUI = dirname(fileURLToPath(import.meta.url));
const BASE = join(AQUI, 'secao-eixo-dianteiro.prancha');

const yCapo = Math.round(yDoCapoEm(zD) * 10) / 10; // 884,7
/* meio lado da lataria cortada, do topo do arco ao capô, com o chanfro do ombro da cintura dentro da projeção frontal */
const LADO = [[meiaLargura, yTopoDoArco], [meiaLargura, 800], [797, 866], [700, yCapo]];
const pneu = (s) => [[s * xPneuDentro, 0], [s * xPneuFora, 0], [s * xPneuFora, M.diametroPneu], [s * xPneuDentro, M.diametroPneu]];
/* ombro na estação do eixo: sai do topo do arco e sobe até a metade do caminho à cintura, com chanfro nas duas pontas */
const ombro = (s) => [[s * meiaLargura, yTopoDoArco], [s * xOmbro, yTopoDoArco + 30], [s * xOmbro, yTopoDoOmbro - 30], [s * meiaLargura, yTopoDoOmbro]];
const motivoRoda = 'na estação do eixo o pneu fica no vão do arco, abaixo da lataria cortada';
const motivoOmbro = 'é a região reservada ao ombro do arco, que no motor passa do plano da lataria (x 825); o carro de base não tem ombro';

const ESCALA = 0.36;
const V = { frontal: { x: 120, y: 40, leitura: 'secao', rotuloEm: [120, 110], rotulo: `SEÇÃO PELO EIXO DIANTEIRO (z ${zD})` } };

export const ESPEC = {
  titulo: 'carro low poly de base — seção frontal pelo eixo dianteiro (mm)',
  subtitulo: 'A seção que mostra onde o ombro do arco entra no motor. Derivada da tabela de medidas fixada pela pessoa em 2026-12-18.',
  escala: ESCALA,
  tela: { largura: 980, altura: 820 },
  limites: { zMin: zTras, zMax: zFrente, yMax: M.altura, xMax: xOmbro + 60 },
  vistas: V,
  envelope: { largura: M.largura },
  autoria: {
    versao: 'mecanifica.prancha-autoria@1',
    estado: 'pronta',
    modo: 'parcial',
    confianca: 'media',
    intencao: 'seção frontal pelo eixo dianteiro do sedã low poly de base, com a folga do arco, o recuo da roda e a região do ombro',
    procedencias: [
      { id: 'tabela', tipo: 'medidas-declaradas', evidencia: 'ALINHAMENTO.md, medidas fixadas pela pessoa em 2026-12-18: largura 1650 sem ombro, pneu 620; os demais da revisão do motor' },
      { id: 'lateral', tipo: 'referencia-raster-derivada', evidencia: 'lateral.prancha.mjs: o topo do arco (y 670) e a altura do capô no eixo (y 885) na estação do eixo dianteiro' },
    ],
    incertezas: [
      { id: 'ombro', sobre: `saliência de 60 e altura do ombro até y ${yTopoDoOmbro}`, fonte: 'tabela', efeito: 'diagnostico', motivo: 'saliência do padrão da revisão do motor; altura reduzida de 0,5 para 1/3 em 2026-12-19 a pedido da pessoa; só marcam onde o ombro entra' },
      { id: 'pneu', sobre: 'largura do pneu 205 e recuo da roda 20', fonte: 'tabela', efeito: 'diagnostico', motivo: 'padrões da revisão do motor; a pessoa não os fixou' },
    ],
  },
  camadas: [
    /* 1. lataria cortada na estação do eixo */
    { vista: 'frontal', contorno: true, nome: 'fundoDoArco', tipo: 'poli', pts: [[-meiaLargura, yTopoDoArco], [meiaLargura, yTopoDoArco]], esperado: { inversoesMax: 0 } },
    { vista: 'frontal', contorno: true, nome: 'ladoCortadoEsq', tipo: 'poli', pts: LADO, esperado: { inversoesMax: 0 } },
    { vista: 'frontal', contorno: true, nome: 'capoNoEixo', tipo: 'poli', pts: [[700, yCapo], [-700, yCapo]], esperado: { inversoesMax: 0 } },
    { vista: 'frontal', contorno: true, nome: 'ladoCortadoDir', tipo: 'poli', pts: espelharX(LADO).reverse(), esperado: { inversoesMax: 0 } },
    /* pneus cortados no eixo */
    { vista: 'frontal', classe: 'roda', nome: 'pneuDianteiroEsqCortado', tipo: 'poli', fechado: true, pts: pneu(1), foraDoContorno: true, motivoForaDoContorno: motivoRoda },
    { vista: 'frontal', classe: 'roda', nome: 'pneuDianteiroDirCortado', tipo: 'poli', fechado: true, pts: pneu(-1), foraDoContorno: true, motivoForaDoContorno: motivoRoda },
    /* escolha no motor: a região do ombro */
    { vista: 'frontal', classe: 'oculta', nome: 'ombroDianteiroEsq', tipo: 'poli', pts: ombro(1), foraDoContorno: true, motivoForaDoContorno: motivoOmbro, foraDaSobreposicao: true, motivoForaDaSobreposicao: motivoOmbro },
    { vista: 'frontal', classe: 'oculta', nome: 'ombroDianteiroDir', tipo: 'poli', pts: ombro(-1), foraDoContorno: true, motivoForaDoContorno: motivoOmbro, foraDaSobreposicao: true, motivoForaDaSobreposicao: motivoOmbro },
  ],
  landmarks: [
    { id: 'topoDoArcoDianteiro', vista: 'frontal', em: [0, yTopoDoArco], sobre: 'fundoDoArco', rotuloEm: [-120, 520], rotuloAncora: 'end' },
    { id: 'centroDaRodaDianteira', rotulo: 'centroDaRoda', vista: 'frontal', em: [meiaBitola, R], rotuloEm: [meiaBitola - 92, 250] },
  ],
  cotas: [
    { vista: 'frontal', de: [-meiaLargura, yCapo], ate: [meiaLargura, yCapo], desloca: [0, -40], extensao: true, pe: [[-meiaLargura, 800], [meiaLargura, 800]], texto: `largura ${mil(M.largura)}` },
    { vista: 'frontal', de: [-xOmbro, yCapo], ate: [xOmbro, yCapo], desloca: [0, -70], extensao: true, pe: [[-xOmbro, yTopoDoOmbro - 30], [xOmbro, yTopoDoOmbro - 30]], texto: `com ombro ${mil(2 * xOmbro)}` },
    { vista: 'frontal', de: [xPneuDentro, 0], ate: [xPneuFora, 0], desloca: [0, 30], extensao: true, numero: [-95, 4], texto: `larguraPneu ${mil(M.larguraPneu)}` },
    { vista: 'frontal', de: [-meiaBitola, 0], ate: [meiaBitola, 0], desloca: [0, 62], extensao: true, texto: `bitola ${mil(2 * meiaBitola)}` },
    { vista: 'frontal', de: [xOmbro, M.diametroPneu], ate: [xOmbro, yTopoDoArco], desloca: [30, 0], extensao: true, pe: [[xPneuFora, M.diametroPneu], null], numero: [48, 4], texto: `folga ${mil(yTopoDoArco - M.diametroPneu)}` },
    { vista: 'frontal', de: [-xOmbro, yTopoDoArco], ate: [-xOmbro, yTopoDoOmbro], desloca: [-30, 0], extensao: true, texto: `altura do ombro ${mil(yTopoDoOmbro - yTopoDoArco)}` },
  ],
  legenda: {
    x: 120, y: 680,
    itens: [
      ['#12233b', 'lataria cortada na estação do eixo, do topo do arco ao capô'],
      ['#8a94a2', 'pneu cortado; tracejado: região do ombro do arco (o carro de base não tem ombro)'],
    ],
    notas: [`Recuo da roda ${M.recuoDaRoda}: a face de fora do pneu em x ${xPneuFora}, a lataria em ${meiaLargura}, o ombro em ${xOmbro}. Capô no eixo em y ${yCapo}.`],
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
