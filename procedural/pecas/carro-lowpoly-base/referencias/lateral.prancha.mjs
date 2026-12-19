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
 * tem, entra como região tracejada (`ombroDianteiro`, `ombroTraseiro`), afastada das portas pela restrição
 * `ombroForaDaPorta` do esqueleto. Low poly: todo trecho é reta; só o arco da roda
 * é redondo, por decisão do alinhamento, e o motor o divide em `ladosDoArco`.
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { examinarDesenho, imprimirRelatorio, prancha } from '../../../../tools/modelar/prancha/prancha.mjs';
import {
  JANELAS, M, OMBRO, P, PORTAS, QUEBRA_DO_CAPO, R, PARACHOQUE, RESTRICOES, arco, atras, mil, naFrente, poligonoRegular, zD, zFrente, zT, zTras,
} from './esqueleto.mjs';

export { M };

const AQUI = dirname(fileURLToPath(import.meta.url));
const BASE = join(AQUI, 'lateral.prancha');

const ySoleira = M.alturaDaSoleira;
const yArcoFrente = 240; // ponta da frente do arco dianteiro: o fundo do balanço dianteiro (imagem)
const yArcoTras = 285; // ponta de trás do arco traseiro, na altura do fundo do balanço traseiro, que segue reto até o para-choque (pessoa, 2026-12-19: "quero reto")
const pc = PARACHOQUE;
const yCintura = M.alturaDaCintura;
/* a tampa do porta-malas desce do pé do vidro traseiro numa face curta antes do plano da tampa (imagem) */
const QUEBRA_DA_TAMPA = [naFrente(-1460), 962]; // presa ao pé do vidro traseiro, na cabine
/* os arcos primeiro: as pontas deles são as pontas dos trechos vizinhos, sem recalcular (o arredondamento abria um par
   de trechos quase coincidentes, que o motor acusou como auto-interseção) */
const ARCO_D = arco(zD, M.raioDoArco, ySoleira, yArcoFrente);
const ARCO_T = arco(zT, M.raioDoArco, yArcoTras, ySoleira);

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
      { id: 'tabela', tipo: 'medidas-declaradas', evidencia: 'ALINHAMENTO.md, medidas fixadas pela pessoa em 2026-12-18: comprimento 4000 (4120 desde 2026-12-19), altura 1420, entre-eixos 2420 (2540 desde 2026-12-19), balanços 730 e 850, pneu 620, cintura 910, pico de 30 mm, para-brisa a 38° (era 40°); em 2026-12-19, comprimento 4120 e entre-eixos 2540, com a traseira 120 mm para trás' },
      { id: 'carater', tipo: 'referencia-raster-derivada', evidencia: 'referencias/lateral.jpg, gerada por IA: posições que a tabela não fixa, lidas em mm pela calibração por rodas (resíduo -0,03% no comprimento, +0,14% na altura)' },
    ],
    incertezas: [
      { id: 'pico', sobre: 'z do pico do teto', fonte: 'carater', efeito: 'diagnostico', motivo: `o alinhamento pede o pico no meio da cabine (z ${P.pico[0]}); a imagem o põe em z -240` },
      { id: 'bordasDoTeto', sobre: 'bordas do teto em 1390', fonte: 'tabela', efeito: 'diagnostico', motivo: 'a tabela põe as bordas 30 mm abaixo do pico, e a imagem, 50: nos cantos do teto o contorno fica uns 18 mm acima da imagem' },
      { id: 'arcos', sobre: 'raio de 360 dos arcos e soleira em 225', fonte: 'carater', efeito: 'diagnostico', motivo: 'lidos na imagem; a tabela não os fixa' },
      { id: 'linhas', sobre: 'janelas, portas e para-choques', fonte: 'carater', efeito: 'diagnostico', motivo: 'lidos na imagem com erro da ordem de 20 mm; a pessoa aprova a forma' },
    ],
  },
  camadas: [
    /* 1. silhueta. Em `frente` e `traseira` cada para-choque, bloco que sai da lataria, soma duas trocas de giro, e o
       queixo e o chanfro de cima mais uma cada: o esperado conta essas e nenhuma outra. */
    { vista: 'lateral', contorno: true, nome: 'frente', tipo: 'poli', pts: [ARCO_D.at(-1), [naFrente(1830), 262], [pc.dianteiro.zLataria, pc.dianteiro.yDe], [zFrente, pc.dianteiro.yDe], [zFrente, pc.dianteiro.yAte], [pc.dianteiro.zLataria, pc.dianteiro.yAte], P.nariz, QUEBRA_DO_CAPO, P.basePB], esperado: { inversoesMax: 4 } },
    { vista: 'lateral', contorno: true, nome: 'paraBrisa', tipo: 'poli', pts: [P.basePB, P.bordaDoTetoDianteira], esperado: { inversoesMax: 0 } },
    { vista: 'lateral', contorno: true, nome: 'teto', tipo: 'poli', pts: [P.bordaDoTetoDianteira, P.frenteDaFaceCentral, P.trasDaFaceCentral, P.bordaDoTetoTraseira], esperado: { inversoesMax: 0 } },
    { vista: 'lateral', contorno: true, nome: 'traseira', tipo: 'poli', pts: [P.bordaDoTetoTraseira, P.baseTampa, QUEBRA_DA_TAMPA, P.cauda, [pc.traseiro.zLataria, 810], [pc.traseiro.zLataria, pc.traseiro.yAte], [zTras, pc.traseiro.yAte], [zTras, pc.traseiro.yDe], [pc.traseiro.zLataria, pc.traseiro.yDe], [atras(-1950), yArcoTras], ARCO_T[0]], esperado: { inversoesMax: 5 } },
    { vista: 'lateral', contorno: true, nome: 'arcoTraseiro', tipo: 'poli', pts: ARCO_T },
    { vista: 'lateral', contorno: true, nome: 'soleira', tipo: 'poli', pts: [ARCO_T.at(-1), ARCO_D[0]], esperado: { inversoesMax: 0 } },
    { vista: 'lateral', contorno: true, nome: 'arcoDianteiro', tipo: 'poli', pts: ARCO_D },
    /* 2. aberturas: as duas janelas, pela borda de fora */
    { vista: 'lateral', classe: 'vidro', nome: 'janelaDianteira', tipo: 'poli', fechado: true, pts: JANELAS.dianteira },
    { vista: 'lateral', classe: 'vidro', nome: 'janelaTraseira', tipo: 'poli', fechado: true, pts: JANELAS.traseira },
    /* 3. cortes de painel: portas por sulco e os para-choques */
    { vista: 'lateral', classe: 'painel', nome: 'portaDianteira', tipo: 'poli', fechado: true, pts: PORTAS.dianteira },
    /* a traseira divide a coluna B com a dianteira: desenhada aberta, sem repetir o lado da frente */
    { vista: 'lateral', classe: 'painel', nome: 'portaTraseira', tipo: 'poli', pts: PORTAS.traseira },
    /* as pontas encostam na face da frente, 1 mm por dentro: na própria face o ponto cai na borda e conta como fora */
    { vista: 'lateral', classe: 'painel', nome: 'paraChoqueDianteiro', tipo: 'poli', pts: [[pc.dianteiro.zLataria - 1, pc.dianteiro.yAte], [pc.dianteiro.zDe, pc.dianteiro.yAte], [pc.dianteiro.zDe, pc.dianteiro.yDe], [pc.dianteiro.zLataria - 1, pc.dianteiro.yDe]] },
    { vista: 'lateral', classe: 'painel', nome: 'paraChoqueTraseiro', tipo: 'poli', pts: [[pc.traseiro.zLataria, pc.traseiro.yAte], [pc.traseiro.zDe, pc.traseiro.yAte], [pc.traseiro.zDe, pc.traseiro.yDe], [pc.traseiro.zLataria, pc.traseiro.yDe]] },
    /* 4. caráter: a cintura na base das janelas, do para-brisa ao pé do vidro traseiro */
    { vista: 'lateral', classe: 'carater', nome: 'cintura', tipo: 'poli', pts: [[P.basePB[0], yCintura], [P.baseTampa[0], yCintura]], esperado: { inversoesMax: 0 } },
    /* 5. escolha no motor: a região do ombro do arco, que o carro de base não tem; sai da sobreposição com a foto. O raio
       é `raioDoOmbro` (440), e onde ele passaria da porta o contorno segue a linha da porta a 20 mm (restrição ombroForaDaPorta). */
    { vista: 'lateral', classe: 'oculta', nome: 'ombroDianteiro', tipo: 'poli', pts: OMBRO.dianteiro, foraDaSobreposicao: true, motivoForaDaSobreposicao: motivoOmbro },
    { vista: 'lateral', classe: 'oculta', nome: 'ombroTraseiro', tipo: 'poli', pts: OMBRO.traseiro, foraDaSobreposicao: true, motivoForaDaSobreposicao: motivoOmbro },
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
    { id: 'bordaDoTetoDianteira', vista: 'lateral', em: P.bordaDoTetoDianteira, sobre: 'teto', rotuloEm: [420, 1500] },
    { id: 'pico', vista: 'lateral', em: P.pico, sobre: 'teto', rotuloEm: [-280, 1500] },
    { id: 'bordaDoTetoTraseira', vista: 'lateral', em: P.bordaDoTetoTraseira, sobre: 'teto', rotuloEm: [-930, 1500], rotuloAncora: 'end' },
    { id: 'baseTampa', vista: 'lateral', em: P.baseTampa, sobre: 'traseira', rotuloEm: [-1700, 1130] },
    { id: 'cauda', vista: 'lateral', em: P.cauda, sobre: 'traseira', rotuloEm: [-2200, 1010] },
    { id: 'pontaTraseira', vista: 'lateral', em: P.pontaTraseira, sobre: 'traseira', rotuloEm: [zTras - 60, 330], rotuloAncora: 'end' },
    /* nomes dentro da calota e da faixa do ombro, encurtados (o id inteiro não cabe), para a chamada não cruzar outra linha */
    { id: 'centroDaRodaDianteira', rotulo: 'centroDaRoda', vista: 'lateral', em: P.centroDaRodaDianteira, rotuloEm: [zD - 110, 255] },
    { id: 'centroDaRodaTraseira', rotulo: 'centroDaRoda', vista: 'lateral', em: P.centroDaRodaTraseira, rotuloEm: [zT - 110, 255] },
    { id: 'topoDoArcoDianteiro', vista: 'lateral', em: P.topoDoArcoDianteiro, rotulo: 'topoDoArco', sobre: 'arcoDianteiro', rotuloEm: [zD - 92, 686] },
    { id: 'topoDoArcoTraseiro', vista: 'lateral', em: P.topoDoArcoTraseiro, rotulo: 'topoDoArco', sobre: 'arcoTraseiro', rotuloEm: [zT - 92, 686] },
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
      ['#8a94a2', `tracejado cinza: região do ombro do arco, a ${RESTRICOES.ombroForaDaPorta.folga} mm das portas e dos para-choques (escolha no motor; o carro de base não tem ombro)`],
      ['#1f6f5c', 'pontos nomeados do esqueleto do motor, em [z, y]'],
    ],
    notas: [
      `Calibração: ${M.balancoTraseiro} + ${M.entreEixos} + ${M.balancoDianteiro} = ${M.comprimento}; pneu ${M.diametroPneu}, arco de raio ${M.raioDoArco}, soleira ${M.alturaDaSoleira}, cintura ${yCintura}.`,
      `Teto em três faces: a central plana em ${M.altura}, de z ${P.trasDaFaceCentral[0]} a ${P.frenteDaFaceCentral[0]} com o pico no meio (z ${P.pico[0]}), e duas curtas que descem às bordas em ${M.altura - M.picoDoTeto}; para-brisa a ${M.inclinacaoDoParaBrisa}° do chão.`,
      'Na roda e no arco os nomes vão curtos, para caberem dentro: centroDaRoda e topoDoArco são os pontos Dianteiro e Traseiro de cada lado.',
    ],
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
