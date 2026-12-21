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
  AFASTAMENTO_DA_COLUNA_DIANTEIRA, JANELAS, M, TETOS, baseDaTampa, conferirCantos, conferirOmbroNaFrente, conferirPortaMalas, zNoVidroTraseiro, topoDosVidros, MOLDURA_DA_JANELA, OMBRO, P, PORTAS, QUEBRA_DO_CAPO, R, PARACHOQUE, RESTRICOES, arco, atras, mil, naFrente, poligonoRegular, zD, zFrente, zT, zTras,
} from './esqueleto.mjs';
import { conferirFarois, conferirLanternas, detalhesDasLanternas, detalhesDosFarois, somarDetalhes } from './detalhes.mjs';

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
/* a moldura da janela é medida da ponta da frente à de trás na cintura, pelo alto: na cintura a janela não tem moldura */
const naCintura = (janela) => janela.filter((p) => Math.abs(p[1] - yCintura) < 0.1).sort((a, b) => b[0] - a[0]);
const trechoDaMoldura = (janela) => ({ de: naCintura(janela)[0], ate: naCintura(janela)[1] });
const motivoMoldura = 'a janela sai da porta por deslocamento, com a moldura da mesma largura em todo lado (pessoa, 2026-12-19: a moldura desigual)';
const folgaOmbroPorta = RESTRICOES.ombroForaDaPorta.folga;
const folgaOmbroParaChoque = RESTRICOES.ombroForaDoParaChoque.folga;
/* a região do ombro é escrita a 0,1 mm (regiaoDoOmbro) e encosta na folga de propósito onde segue a porta: o
   arredondamento a põe até uns centésimos dentro dela */
const ARREDONDAMENTO_DO_OMBRO = 0.1;
const motivoFolgaPorta = 'o ombro é chapa do para-lama e a porta abre: ombroForaDaPorta (pessoa, 2026-12-19: o ombro invadia as portas)';
const motivoFolgaParaChoque = 'o para-choque é peça à parte que o ombro não invade: ombroForaDoParaChoque (pessoa, 2026-12-19: o ombro dianteiro no para-choque)';

export const ESPEC = {
  titulo: 'carro low poly de base — vista lateral (mm)',
  subtitulo: 'Sedã de três volumes. Derivada da tabela de medidas fixada pela pessoa em 2026-12-18: divergiu, a tabela manda.',
  escala: ESCALA,
  /* 940 de altura: com faróis ou lanternas, a legenda ganha um item e uma nota, e a última ia a 936 px */
  tela: { largura: 1560, altura: 940 },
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
  /* As folgas e faixas que a pessoa corrigiu no plano 1 e que o exame do desenho recusa quando furam. */
  folgas: [
    { entre: ['ombroDianteiro', 'portaDianteira'], folgaMinima: folgaOmbroPorta, tolerancia: ARREDONDAMENTO_DO_OMBRO, motivo: motivoFolgaPorta },
    { entre: ['ombroTraseiro', 'portaTraseira'], folgaMinima: folgaOmbroPorta, tolerancia: ARREDONDAMENTO_DO_OMBRO, motivo: motivoFolgaPorta },
    { entre: ['ombroDianteiro', 'paraChoqueDianteiro'], folgaMinima: folgaOmbroParaChoque, tolerancia: ARREDONDAMENTO_DO_OMBRO, motivo: motivoFolgaParaChoque },
    { entre: ['ombroTraseiro', 'paraChoqueTraseiro'], folgaMinima: folgaOmbroParaChoque, tolerancia: ARREDONDAMENTO_DO_OMBRO, motivo: motivoFolgaParaChoque },
  ],
  faixas: [
    { faixa: ['janelaDianteira', 'portaDianteira'], largura: MOLDURA_DA_JANELA, tolerancia: 2, trecho: trechoDaMoldura(JANELAS.dianteira), motivo: motivoMoldura },
    /* a coluna B, lado da frente da moldura traseira, é desenhada só na porta dianteira */
    { faixa: ['janelaTraseira', ['portaTraseira', 'portaDianteira']], largura: MOLDURA_DA_JANELA, tolerancia: 2, trecho: trechoDaMoldura(JANELAS.traseira), motivo: motivoMoldura },
    /* o vão entre a borda da frente da porta e a coluna do para-brisa, do joelho ao alto da porta: a porta corre paralela
       ao para-brisa a AFASTAMENTO_DA_COLUNA_DIANTEIRA na horizontal, que na perpendicular é esse vezes o seno da inclinação */
    {
      faixa: ['portaDianteira', 'paraBrisa'],
      largura: Number((AFASTAMENTO_DA_COLUNA_DIANTEIRA * Math.sin((M.inclinacaoDoParaBrisa * Math.PI) / 180)).toFixed(1)),
      tolerancia: 2,
      trecho: { de: PORTAS.dianteira[1], ate: PORTAS.dianteira[2] },
      motivo: 'a porta sobe paralela ao para-brisa do joelho ao alto (pessoa, 2026-12-19: o vão da coluna dianteira estava pouco linear)',
    },
  ],
  landmarks: [
    { id: 'pontaDianteira', vista: 'lateral', em: P.pontaDianteira, sobre: 'frente', rotuloEm: [1950, 330] },
    { id: 'nariz', vista: 'lateral', em: P.nariz, sobre: 'frente', rotuloEm: [1900, 870] },
    { id: 'basePB', vista: 'lateral', em: P.basePB, sobre: 'paraBrisa', rotuloEm: [980, 1000] },
    { id: 'bordaDoTetoDianteira', vista: 'lateral', em: P.bordaDoTetoDianteira, sobre: 'teto', rotuloEm: [420, 1500] },
    /* os cantos da face central do teto, onde as duas faces curtas encontram a central plana */
    { id: 'frenteDaFaceCentral', vista: 'lateral', em: P.frenteDaFaceCentral, sobre: 'teto', rotuloEm: [120, 1580] },
    { id: 'pico', vista: 'lateral', em: P.pico, sobre: 'teto', rotuloEm: [-280, 1500] },
    { id: 'trasDaFaceCentral', vista: 'lateral', em: P.trasDaFaceCentral, sobre: 'teto', rotuloEm: [-680, 1580], rotuloAncora: 'end' },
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

/** A folha com o teto e o porta-malas dados (as escolhas `teto` e `portaMalas` da família). Nos planos, o para-brisa e o vidro traseiro
    sobem pela reta deles até o alto (`topoDosVidros`), o teto é uma reta só de um ao outro, e a traseira começa no alto do vidro
    traseiro; as bordas do teto em 1390 ficam nas retas dos vidros, e os cantos da face central, nos altos deles. No `sem-quebra`, a
    tampa vai reta do pé do vidro traseiro à cauda, sem a `QUEBRA_DA_TAMPA`; no `tampa-no-pe`, o vidro traseiro desce pela reta dele até
    o pé da estufa (`baseDaTampa`), e a tampa vai reta dali à cauda, na mesma altura. O padrão, `tres-faces` com a quebra, é a ESPEC
    aprovada. */
function especDoCorpo({ teto = 'tres-faces', portaMalas = 'com-quebra' } = {}) {
  if (!TETOS.includes(teto)) throw new Error(`lateral.prancha: teto ${JSON.stringify(teto)}; os que existem são ${TETOS.join(', ')}`);
  conferirPortaMalas(portaMalas, 'lateral.prancha');
  const semQuebra = portaMalas !== 'com-quebra';
  const base = baseDaTampa(portaMalas);
  if (teto === 'tres-faces' && !semQuebra) return ESPEC;
  const plano = teto !== 'tres-faces';
  const { paraBrisa: topoD, vidroTraseiro: topoT } = topoDosVidros(teto);
  const camadas = ESPEC.camadas.map((c) => {
    if (c.nome === 'paraBrisa' && plano) return { ...c, pts: [P.basePB, topoD] };
    if (c.nome === 'teto' && plano) return { ...c, pts: [topoD, topoT] };
    /* a cintura vai até o pé do vidro traseiro do porta-malas, como na folha de cima, e no tampa-no-pe ficava no pé do com-quebra (z
       -1.350 contra -1.447,5 de cima); ali o pé (905) fica abaixo dela (910), e ela para na reta do vidro, 1 mm para dentro da lataria, 6,7 mm antes */
    if (c.nome === 'cintura') return { ...c, pts: [c.pts[0], [Math.max(base[0], Math.round((zNoVidroTraseiro(yCintura) + 1) * 10) / 10), yCintura]] };
    if (c.nome === 'traseira') return { ...c, pts: [topoT, ...c.pts.slice(1).filter((q) => !(semQuebra && q === QUEBRA_DA_TAMPA)).map((q) => (q === P.baseTampa ? base : q))] };
    return c;
  });
  const naBase = (l) => (l.id === 'baseTampa' ? { ...l, em: base } : l);
  if (!plano) return { ...ESPEC, subtitulo: `${ESPEC.subtitulo} Porta-malas: ${portaMalas}.`, camadas, landmarks: ESPEC.landmarks.map(naBase) };
  const trocas = {
    bordaDoTetoDianteira: { sobre: 'paraBrisa' },
    frenteDaFaceCentral: { em: topoD },
    trasDaFaceCentral: { em: topoT },
    bordaDoTetoTraseira: { sobre: 'traseira' },
  };
  const landmarks = ESPEC.landmarks.map((l) => (trocas[l.id] ? { ...l, ...trocas[l.id] } : l)).map(naBase);
  const notas = ESPEC.legenda.notas.map((n) => (n.startsWith('Teto em três faces') ? `Teto plano em ${M.altura}, de z ${Math.round(topoT[0])} a ${Math.round(topoD[0])}: o para-brisa e o vidro traseiro sobem pela reta deles até o alto; para-brisa a ${M.inclinacaoDoParaBrisa}° do chão.` : n));
  return { ...ESPEC, subtitulo: `${ESPEC.subtitulo} Teto: ${teto}.${semQuebra ? ` Porta-malas: ${portaMalas}.` : ''}`, camadas, landmarks, legenda: { ...ESPEC.legenda, notas } };
}

/** A folha com as escolhas do corpo (`especDoCorpo`) e a camada de detalhe por último: dos faróis e das lanternas (`detalhes.mjs`),
    só as peças que dobram o canto aparecem de lado, rentes à face da frente e à de trás. O padrão, `nenhum` e `nenhuma`, é a folha
    sem detalhe. */
export function especDaFolha({ farois = 'nenhum', lanternas = 'nenhuma', cantos = 'chanfro-inteiro', ombroNaFrente = 'afinando', ...corpo } = {}) {
  conferirFarois(farois, 'lateral.prancha');
  conferirLanternas(lanternas, 'lateral.prancha');
  /* os cantos (`cantos`) não mudam a lateral: a luz que dobra o canto corre o mesmo z na face do afunilamento ou na lateral, e o corte
     do canto fica dentro do contorno; a escolha é aceita e conferida */
  conferirCantos(cantos, 'lateral.prancha');
  /* o chanfro do ombro no capô (`ombroNaFrente`) também não: a linha do ombro fica na altura dela e a borda do capô, dentro do contorno */
  conferirOmbroNaFrente(ombroNaFrente, 'lateral.prancha');
  const legenda = ['#3d6b86', 'faróis e lanternas que dobram o canto, rentes à face da frente e à de trás'];
  return somarDetalhes(especDoCorpo(corpo), [
    { detalhe: detalhesDosFarois(farois).lateral, rotulo: 'Faróis', versao: farois, legenda },
    { detalhe: detalhesDasLanternas(lanternas).lateral, rotulo: 'Lanternas', versao: lanternas, legenda },
  ]);
}

/* A folha gravada ao lado é a da peça: a do teto, do porta-malas e das luzes que a TABELA da receita escolhe. */
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { TABELA } = await import('../receita.js');
  const { svg, relatorio, desenho } = prancha(especDaFolha({ teto: TABELA.teto, portaMalas: TABELA.portaMalas, farois: TABELA.farois, lanternas: TABELA.lanternas, cantos: TABELA.cantos, ombroNaFrente: TABELA.ombroNaFrente }));
  const exame = examinarDesenho(desenho);
  console.log(imprimirRelatorio(relatorio));
  console.log(`  colisões do desenho: ${exame.colisoes.length}, avisos: ${exame.avisos.length}`);
  for (const c of exame.colisoes) console.log(`  COLISÃO ${c.tipo}: ${c.a} × ${c.b}`);
  for (const a of exame.avisos) console.log(`  AVISO ${a.tipo}: ${a.a} × ${a.b} (${a.motivo})`);
  writeFileSync(`${BASE}.svg`, svg);
  writeFileSync(`${BASE}.relatorio.json`, `${JSON.stringify({ medidas: M, relatorio, colisoes: exame.colisoes, avisos: exame.avisos }, null, 2)}\n`);
  if (relatorio.alertas.length || exame.colisoes.length) process.exitCode = 1;
}
