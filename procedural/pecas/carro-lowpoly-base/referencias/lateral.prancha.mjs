#!/usr/bin/env node
/* lateral.prancha.mjs — a vista lateral cotada do carro low poly de base (skill desenhar-prancha, contrato
 * docs/modelar/usar/CONTRATO-AUTORIA-PRANCHA.md).
 *
 *   node procedural/pecas/carro-lowpoly-base/referencias/lateral.prancha.mjs
 *
 * Grava, ao lado, `lateral.prancha.svg` e `lateral.prancha.relatorio.json`, imprime o relatório e sai com 1 se houver
 * alerta ou colisão. As medidas e os pontos nomeados vêm de `esqueleto.mjs`; a prancha é derivada da tabela da pessoa.
 *
 * A silhueta é dividida nos trechos do motor: `frente` (perfil da frente, escolha no motor), `paraBrisa`, `teto`,
 * `traseira` (perfil da traseira, escolha no motor), os dois arcos e a soleira. O ombro do arco, que o carro de base não
 * tem, entra como região tracejada (`ombroDianteiro`, `ombroTraseiro`). Low poly: todo trecho é reta; só o arco da roda
 * é redondo, por decisão do alinhamento, e o motor o divide em `ladosDoArco`.
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { examinarDesenho, imprimirRelatorio, prancha } from '../../../../tools/modelar/prancha/prancha.mjs';
import {
  M, P, QUEBRA_DO_CAPO, R, PARACHOQUE, Y_PE_DO_OMBRO, arco, dz, mil, poligonoRegular, raioDoOmbro, zD, zFrente, zNoParaBrisa, zT, zTras,
} from './esqueleto.mjs';

export { M };

const AQUI = dirname(fileURLToPath(import.meta.url));
const BASE = join(AQUI, 'lateral.prancha');

const ySoleira = M.alturaDaSoleira;
const yArcoFrente = 240; // ponta da frente do arco dianteiro: o fundo do balanço dianteiro (imagem)
const yArcoTras = 250; // ponta de trás do arco traseiro: o fundo do balanço traseiro (imagem)
const pc = PARACHOQUE;
const yCintura = M.alturaDaCintura;
/* a tampa do porta-malas desce do pé do vidro traseiro numa face curta antes do plano da tampa (imagem) */
const QUEBRA_DA_TAMPA = [-1460, 962];
/* os arcos primeiro: as pontas deles são as pontas dos trechos vizinhos, sem recalcular (o arredondamento abria um par
   de trechos quase coincidentes, que o motor acusou como auto-interseção) */
const ARCO_D = arco(zD, M.raioDoArco, ySoleira, yArcoFrente);
const ARCO_T = arco(zT, M.raioDoArco, yArcoTras, ySoleira);

/* janelas laterais: a da frente paralela ao para-brisa, 185 mm atrás dele; a coluna B entre -210 e -290 */
const zColunaA = (y) => Math.round(zNoParaBrisa(y) - 185);
const ESCALA = 0.3;
const V = { lateral: { x: 150, y: 170, leitura: 'projecao', rotuloEm: [150, 112], rotulo: 'LATERAL, FRENTE À DIREITA' } };
const motivoOmbro = 'marca a região reservada ao ombro do arco no motor; o carro de base e a foto não o têm';
const motivoRoda = 'na lateral a roda desce abaixo da soleira e fica no vão do arco, fora da lataria';

export const ESPEC = {
  titulo: 'carro low poly de base — vista lateral (mm)',
  subtitulo: 'Sedã de três volumes. Derivada da tabela de medidas fixada pela pessoa em 2026-12-18: divergiu, a tabela manda.',
  escala: ESCALA,
  tela: { largura: 1560, altura: 900 },
  limites: { zMin: zTras, zMax: zFrente, yMax: M.altura, xMax: M.largura / 2 },
  vistas: V,
  envelope: { comprimento: M.comprimento, altura: M.altura },
  autoria: {
    versao: 'mecanifica.prancha-autoria@1',
    estado: 'pronta',
    modo: 'parcial',
    confianca: 'media',
    intencao: 'vista lateral do sedã low poly de base, com os trechos e pontos nomeados do esqueleto do motor',
    procedencias: [
      { id: 'tabela', tipo: 'medidas-declaradas', evidencia: 'ALINHAMENTO.md, medidas fixadas pela pessoa em 2026-12-18: comprimento 4000, altura 1420, entre-eixos 2420, balanços 730 e 850, pneu 620, cintura 910, pico de 30 mm, para-brisa a 40°' },
      { id: 'carater', tipo: 'referencia-raster-derivada', evidencia: 'referencias/lateral.jpg, gerada por IA: posições que a tabela não fixa, lidas em mm pela calibração por rodas (resíduo -0,03% no comprimento, +0,14% na altura)' },
    ],
    incertezas: [
      { id: 'pico', sobre: 'z do pico do teto', fonte: 'carater', efeito: 'diagnostico', motivo: `o alinhamento pede o pico no meio da cabine (z ${P.pico[0]}); a imagem o põe em z -240` },
      { id: 'bordasDoTeto', sobre: 'bordas do teto em 1390 e rampa do para-brisa a 40°', fonte: 'tabela', efeito: 'diagnostico', motivo: 'a tabela põe as bordas 30 mm abaixo do pico (a imagem, 50) e o para-brisa a 40° (a imagem, 38°): perto do teto o contorno fica até uns 30 mm por fora da imagem' },
      { id: 'arcos', sobre: 'raio de 360 dos arcos e soleira em 225', fonte: 'carater', efeito: 'diagnostico', motivo: 'lidos na imagem; a tabela não os fixa' },
      { id: 'linhas', sobre: 'janelas, portas e para-choques', fonte: 'carater', efeito: 'diagnostico', motivo: 'lidos na imagem com erro da ordem de 20 mm; a pessoa aprova a forma' },
    ],
  },
  camadas: [
    /* 1. silhueta. Em `frente` e `traseira` cada para-choque, bloco que sai da lataria, soma duas trocas de giro, e o
       queixo e o chanfro de cima mais uma cada: o esperado conta essas e nenhuma outra. */
    { vista: 'lateral', contorno: true, nome: 'frente', tipo: 'poli', pts: [ARCO_D.at(-1), [1830, 262], [pc.dianteiro.zLataria, pc.dianteiro.yDe], [zFrente, pc.dianteiro.yDe], [zFrente, pc.dianteiro.yAte], [pc.dianteiro.zLataria, pc.dianteiro.yAte], P.nariz, QUEBRA_DO_CAPO, P.basePB], esperado: { inversoesMax: 4 } },
    { vista: 'lateral', contorno: true, nome: 'paraBrisa', tipo: 'poli', pts: [P.basePB, P.topoPB], esperado: { inversoesMax: 0 } },
    { vista: 'lateral', contorno: true, nome: 'teto', tipo: 'poli', pts: [P.topoPB, P.bordaDoTetoDianteira, P.pico, P.bordaDoTetoTraseira, P.topoTras], esperado: { inversoesMax: 0 } },
    { vista: 'lateral', contorno: true, nome: 'traseira', tipo: 'poli', pts: [P.topoTras, P.baseTampa, QUEBRA_DA_TAMPA, P.cauda, [pc.traseiro.zLataria, 810], [pc.traseiro.zLataria, pc.traseiro.yAte], [zTras, pc.traseiro.yAte], [zTras, pc.traseiro.yDe], [pc.traseiro.zLataria, pc.traseiro.yDe], [-1950, 285], [-1760, 285], ARCO_T[0]], esperado: { inversoesMax: 6 } },
    { vista: 'lateral', contorno: true, nome: 'arcoTraseiro', tipo: 'poli', pts: ARCO_T },
    { vista: 'lateral', contorno: true, nome: 'soleira', tipo: 'poli', pts: [ARCO_T.at(-1), ARCO_D[0]], esperado: { inversoesMax: 0 } },
    { vista: 'lateral', contorno: true, nome: 'arcoDianteiro', tipo: 'poli', pts: ARCO_D },
    /* 2. aberturas: as duas janelas, pela borda de fora */
    { vista: 'lateral', classe: 'vidro', nome: 'janelaDianteira', tipo: 'poli', fechado: true, pts: [[zColunaA(yCintura), yCintura], [zColunaA(1305), 1305], [-210, 1325], [-210, yCintura]] },
    { vista: 'lateral', classe: 'vidro', nome: 'janelaTraseira', tipo: 'poli', fechado: true, pts: [[-290, yCintura], [-290, 1325], [-830, 1300], [-1075, yCintura]] },
    /* 3. cortes de painel: portas por sulco e os para-choques */
    { vista: 'lateral', classe: 'painel', nome: 'portaDianteira', tipo: 'poli', fechado: true, pts: [[745, 290], [745, 960], [Math.round(zNoParaBrisa(1345) - 140), 1345], [-250, 1345], [-250, 290]] },
    { vista: 'lateral', classe: 'painel', nome: 'portaTraseira', tipo: 'poli', pts: [[-250, 1345], [-840, 1335], [-1105, 935], [-1100, 745], ...arcoDaPorta()] },
    /* as pontas encostam na face da frente, 1 mm por dentro: na própria face o ponto cai na borda e conta como fora */
    { vista: 'lateral', classe: 'painel', nome: 'paraChoqueDianteiro', tipo: 'poli', pts: [[pc.dianteiro.zLataria - 1, pc.dianteiro.yAte], [pc.dianteiro.zDe, pc.dianteiro.yAte], [pc.dianteiro.zDe, pc.dianteiro.yDe], [pc.dianteiro.zLataria - 1, pc.dianteiro.yDe]] },
    { vista: 'lateral', classe: 'painel', nome: 'paraChoqueTraseiro', tipo: 'poli', pts: [[pc.traseiro.zLataria, pc.traseiro.yAte], [pc.traseiro.zDe, pc.traseiro.yAte], [pc.traseiro.zDe, pc.traseiro.yDe], [pc.traseiro.zLataria, pc.traseiro.yDe]] },
    /* 4. caráter: a cintura na base das janelas, do para-brisa ao pé do vidro traseiro */
    { vista: 'lateral', classe: 'carater', nome: 'cintura', tipo: 'poli', pts: [[P.basePB[0], yCintura], [P.baseTampa[0], yCintura]], esperado: { inversoesMax: 0 } },
    /* 5. escolha no motor: a região do ombro do arco, que o carro de base não tem; sai da sobreposição com a foto */
    { vista: 'lateral', classe: 'oculta', nome: 'ombroDianteiro', tipo: 'poli', pts: arco(zD, raioDoOmbro, Y_PE_DO_OMBRO, Y_PE_DO_OMBRO, 24), foraDaSobreposicao: true, motivoForaDaSobreposicao: motivoOmbro },
    { vista: 'lateral', classe: 'oculta', nome: 'ombroTraseiro', tipo: 'poli', pts: arco(zT, raioDoOmbro, Y_PE_DO_OMBRO, Y_PE_DO_OMBRO, 24), foraDaSobreposicao: true, motivoForaDaSobreposicao: motivoOmbro },
    /* rodas: pneu de 12 lados com um vértice no chão e calota de 10, como na imagem */
    { vista: 'lateral', classe: 'roda', nome: 'pneuDianteiro', tipo: 'poli', fechado: true, pts: poligonoRegular([zD, R], R, 12), foraDoContorno: true, motivoForaDoContorno: motivoRoda },
    { vista: 'lateral', classe: 'roda', nome: 'pneuTraseiro', tipo: 'poli', fechado: true, pts: poligonoRegular([zT, R], R, 12), foraDoContorno: true, motivoForaDoContorno: motivoRoda },
    { vista: 'lateral', classe: 'aro', nome: 'calotaDianteira', tipo: 'poli', fechado: true, pts: poligonoRegular([zD, R], 175, 10), foraDoContorno: true, motivoForaDoContorno: motivoRoda },
    { vista: 'lateral', classe: 'aro', nome: 'calotaTraseira', tipo: 'poli', fechado: true, pts: poligonoRegular([zT, R], 175, 10), foraDoContorno: true, motivoForaDoContorno: motivoRoda },
  ],
  landmarks: [
    { id: 'pontaDianteira', vista: 'lateral', em: P.pontaDianteira, sobre: 'frente', rotuloEm: [1950, 330] },
    { id: 'nariz', vista: 'lateral', em: P.nariz, sobre: 'frente', rotuloEm: [1900, 870] },
    { id: 'basePB', vista: 'lateral', em: P.basePB, sobre: 'paraBrisa', rotuloEm: [980, 1000] },
    { id: 'topoPB', vista: 'lateral', em: P.topoPB, sobre: 'paraBrisa', rotuloEm: [560, 1400] },
    { id: 'bordaDoTetoDianteira', vista: 'lateral', em: P.bordaDoTetoDianteira, sobre: 'teto', rotuloEm: [420, 1500] },
    { id: 'pico', vista: 'lateral', em: P.pico, sobre: 'teto', rotuloEm: [-280, 1500] },
    { id: 'bordaDoTetoTraseira', vista: 'lateral', em: P.bordaDoTetoTraseira, sobre: 'teto', rotuloEm: [-930, 1500], rotuloAncora: 'end' },
    { id: 'topoTras', vista: 'lateral', em: P.topoTras, sobre: 'traseira', rotuloEm: [-1150, 1400], rotuloAncora: 'end' },
    { id: 'baseTampa', vista: 'lateral', em: P.baseTampa, sobre: 'traseira', rotuloEm: [-1700, 1130] },
    { id: 'cauda', vista: 'lateral', em: P.cauda, sobre: 'traseira', rotuloEm: [-2200, 1010] },
    { id: 'pontaTraseira', vista: 'lateral', em: P.pontaTraseira, sobre: 'traseira', rotuloEm: [zTras - 60, 330], rotuloAncora: 'end' },
    { id: 'centroDaRodaDianteira', vista: 'lateral', em: P.centroDaRodaDianteira, rotuloEm: [1250, 1160] },
    { id: 'centroDaRodaTraseira', vista: 'lateral', em: P.centroDaRodaTraseira, rotuloEm: [-2100, 130], rotuloAncora: 'end' },
    { id: 'topoDoArcoDianteiro', vista: 'lateral', em: P.topoDoArcoDianteiro, sobre: 'arcoDianteiro', rotuloEm: [580, 980], rotuloAncora: 'end' },
    { id: 'topoDoArcoTraseiro', vista: 'lateral', em: P.topoDoArcoTraseiro, sobre: 'arcoTraseiro', rotuloEm: [-1950, 1030] },
    { id: 'soleira', vista: 'lateral', em: P.soleira, sobre: 'soleira', rotuloEm: [60, 120] },
    { id: 'cintura', vista: 'lateral', em: P.cintura, sobre: 'cintura', rotuloEm: [60, 830] },
  ],
  cotas: [
    { vista: 'lateral', de: [zT, 0], ate: [zD, 0], desloca: [0, 30], extensao: true, texto: `entreEixos ${mil(M.entreEixos)}` },
    { vista: 'lateral', de: [zD, 0], ate: [zFrente, 0], desloca: [0, 30], extensao: true, texto: mil(M.balancoDianteiro) },
    { vista: 'lateral', de: [zTras, 0], ate: [zT, 0], desloca: [0, 30], extensao: true, texto: mil(M.balancoTraseiro) },
    { vista: 'lateral', de: [zTras, 0], ate: [zFrente, 0], desloca: [0, 62], extensao: true, texto: `comprimento ${mil(M.comprimento)}` },
    { vista: 'lateral', de: [zFrente, 0], ate: [zFrente, M.altura], desloca: [150, 0], extensao: true, texto: `altura ${mil(M.altura)}` },
    { vista: 'lateral', de: [zFrente, 0], ate: [zFrente, yCintura], desloca: [105, 0], extensao: true, texto: `cintura ${mil(yCintura)}` },
    { vista: 'lateral', de: [zT - R, R], ate: [zT + R, R], numero: [0, -12], texto: `⌀ ${mil(M.diametroPneu)}` },
  ],
  legenda: {
    x: 150, y: 720,
    itens: [
      ['#12233b', 'silhueta em trechos: frente, paraBrisa, teto, traseira, arcos e soleira; frente e traseira são escolha no motor'],
      ['#3d6b86', 'janelas laterais, pela borda de fora'],
      ['#2f4562', 'cortes de painel: portas por sulco e para-choques'],
      ['#8a94a2', 'tracejado cinza: região do ombro do arco (escolha no motor; o carro de base não tem ombro)'],
      ['#1f6f5c', 'pontos nomeados do esqueleto do motor, em [z, y]'],
    ],
    notas: [
      `Calibração: ${M.balancoTraseiro} + ${M.entreEixos} + ${M.balancoDianteiro} = ${M.comprimento}; pneu ${M.diametroPneu}, arco de raio ${M.raioDoArco}, soleira ${M.alturaDaSoleira}, cintura ${yCintura}.`,
      `Teto em duas faces entre as abas: bordas em ${M.altura - M.picoDoTeto} e pico em ${M.altura} no meio da cabine (z ${P.pico[0]}); rampas até ${P.topoPB[1]}; para-brisa a ${M.inclinacaoDoParaBrisa}° do chão.`,
    ],
  },
};

/* a borda de trás da porta traseira contorna o arco a 40 mm dele (raio 400), da coluna C até o fundo da porta */
function arcoDaPorta() {
  const raio = M.raioDoArco + 40;
  const pts = [];
  for (let y = 544; y >= 290; y -= 254 / 8) pts.push([Number((zT + dz(raio, y)).toFixed(2)), Number(y.toFixed(2))]);
  return [...pts, [-250, 290]];
}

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
