#!/usr/bin/env node
/* traseira.prancha.mjs — a vista traseira cotada do carro low poly de base, em projeção (skill desenhar-prancha).
 *
 *   node procedural/pecas/carro-lowpoly-base/referencias/traseira.prancha.mjs
 *
 * Mesma meia silhueta da frontal (`MEIA_SILHUETA_DE_FRENTE`), porque a projeção de trás vê os mesmos extremos. Nenhuma
 * imagem mostra a traseira: a largura é da tabela, as alturas da tampa e do para-choque vêm da lateral. Vista de trás, o x
 * positivo (lado esquerdo do carro) fica à esquerda do desenho. Sem lanterna: a prancha guarda o esqueleto.
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { examinarDesenho, imprimirRelatorio, prancha } from '../../../../tools/modelar/prancha/prancha.mjs';
import {
  M, OMBROS, TETOS, conferirCantos, conferirOmbroNaFrente, conferirPortaMalas, conferirTopoDoVidro, vidroTraseiroDoPortaMalas, meiaSilhuetaDeFrente, vidroComMoldura, vidroNoTopo, P, PARACHOQUE, VIDROS, espelharX, meiaBitola, meiaLargura, mil, xPneuDentro, xPneuFora, zFrente, zTras,
} from './esqueleto.mjs';
import { NOTAS, conferirFarois, conferirLanternas, detalhesDasLanternas, somarDetalhes } from './detalhes.mjs';

export { M };

const AQUI = dirname(fileURLToPath(import.meta.url));
const BASE = join(AQUI, 'traseira.prancha');

const ySol = M.alturaDaSoleira;
const pc = PARACHOQUE.traseiro;
const xPc = pc.meiaLarguraNoFlanco - 1;
const vb = VIDROS.vidroTraseiro;
const pneu = (s) => [[s * xPneuDentro, ySol], [s * xPneuDentro, 0], [s * xPneuFora, 0], [s * xPneuFora, ySol]];
const motivoRoda = 'de trás o pneu aparece só abaixo da soleira, entre ela e o chão';
const espelhoInverso = (pts) => espelharX(pts).reverse();

/* os trechos de contorno da silhueta de frente, com o ombro da cintura dado (`meiaSilhuetaDeFrente`) */
function contornoDoOmbro(ombro, teto = 'tres-faces') {
  const S = meiaSilhuetaDeFrente(ombro, teto);
  return [
    { vista: 'traseira', contorno: true, nome: 'fundo', tipo: 'poli', pts: [[-S.corpoDeBaixo[0][0], ySol], S.corpoDeBaixo[0]], esperado: { inversoesMax: 0 } },
    { vista: 'traseira', contorno: true, nome: 'corpoDeBaixoEsq', tipo: 'poli', pts: S.corpoDeBaixo, esperado: { inversoesMax: 0 } },
    { vista: 'traseira', contorno: true, nome: 'estufa', tipo: 'poli', pts: [...S.estufa, ...espelhoInverso(S.estufa)], esperado: { inversoesMax: 0 } },
    { vista: 'traseira', contorno: true, nome: 'corpoDeBaixoDir', tipo: 'poli', pts: espelhoInverso(S.corpoDeBaixo), esperado: { inversoesMax: 0 } },
  ];
}

const ESCALA = 0.3;
const V = { traseira: { x: 120, y: 150, leitura: 'projecao', rotuloEm: [120, 100], rotulo: 'TRASEIRA, EM PROJEÇÃO' } };

export const ESPEC = {
  titulo: 'carro low poly de base — vista traseira (mm)',
  subtitulo: 'Projeção. Derivada da tabela de medidas fixada pela pessoa em 2026-12-18.',
  escala: ESCALA,
  tela: { largura: 820, altura: 860 },
  limites: { zMin: zTras, zMax: zFrente, yMax: M.altura, xMax: meiaLargura },
  vistas: V,
  envelope: { largura: M.largura, altura: M.altura },
  autoria: {
    versao: 'mecanifica.prancha-autoria@1',
    estado: 'pronta',
    modo: 'parcial',
    confianca: 'media',
    intencao: 'vista traseira do sedã low poly de base, com as camadas corpo de baixo e estufa do motor',
    procedencias: [
      { id: 'tabela', tipo: 'medidas-declaradas', evidencia: 'ALINHAMENTO.md, medidas fixadas pela pessoa em 2026-12-18: largura da lataria 1650 sem ombro, altura 1420, pneu 620, cintura 910' },
      { id: 'carater', tipo: 'referencia-raster-derivada', evidencia: 'referencias/lateral.jpg e tres-quartos.jpg, geradas por IA: alturas da tampa e do para-choque traseiro e afunilamento da estufa, como caráter' },
    ],
    incertezas: [
      { id: 'estufa', sobre: 'larguras da estufa (775 no pé, na cintura, 650 na borda do teto, 580 no alto)', fonte: 'carater', efeito: 'diagnostico', motivo: 'lidas a olho na imagem de três quartos, que tem perspectiva' },
      { id: 'pneu', sobre: 'largura do pneu 205 e recuo da roda 20', fonte: 'tabela', efeito: 'diagnostico', motivo: 'padrões da revisão do motor; a pessoa não os fixou' },
    ],
  },
  camadas: [
    /* 1. silhueta em quatro trechos, no sentido anti-horário a partir do fundo */
    ...contornoDoOmbro('duplo'),
    /* 2. aberturas */
    { vista: 'traseira', classe: 'vidro', nome: 'vidroTraseiro', tipo: 'poli', fechado: true, pts: [[-vb.xBase, vb.yDe], [vb.xBase, vb.yDe], [vb.xTopo, vb.yAte], [-vb.xTopo, vb.yAte]] },
    /* 3. cortes de painel */
    /* a cauda, fim de trás da tampa, e a borda de baixo do chanfro dela sobre a face traseira */
    { vista: 'traseira', classe: 'painel', nome: 'bordaDaCauda', tipo: 'poli', pts: [[-770, P.cauda[1]], [770, P.cauda[1]]] },
    { vista: 'traseira', classe: 'painel', nome: 'bordaDaTampa', tipo: 'poli', pts: [[-770, 810], [770, 810]] },
    /* o para-choque dobra o canto e corre no flanco: de trás ocupa a largura toda, com as quinas da face marcadas */
    { vista: 'traseira', classe: 'painel', nome: 'paraChoqueTraseiro', tipo: 'poli', fechado: true, pts: [[-xPc, pc.yDe], [xPc, pc.yDe], [xPc, pc.yAte], [-xPc, pc.yAte]] },
    { vista: 'traseira', classe: 'painel', nome: 'quinaDoParaChoqueTraseiroEsq', tipo: 'poli', pts: [[pc.meiaLargura, pc.yDe], [pc.meiaLargura, pc.yAte]] },
    { vista: 'traseira', classe: 'painel', nome: 'quinaDoParaChoqueTraseiroDir', tipo: 'poli', pts: [[-pc.meiaLargura, pc.yDe], [-pc.meiaLargura, pc.yAte]] },
    /* rodas */
    { vista: 'traseira', classe: 'roda', nome: 'pneuTraseiroEsq', tipo: 'poli', pts: pneu(1), foraDoContorno: true, motivoForaDoContorno: motivoRoda },
    { vista: 'traseira', classe: 'roda', nome: 'pneuTraseiroDir', tipo: 'poli', pts: pneu(-1), foraDoContorno: true, motivoForaDoContorno: motivoRoda },
  ],
  /* as medidas que outra folha também desenha, lidas do próprio desenho; prancha:coerencia exige o mesmo número em todas */
  medidasDoDesenho: {
    peDaEstufa: { camada: 'estufa', ponto: 0, eixo: 'x' },
    bordaDoTeto: { camada: 'estufa', ponto: 1, eixo: 'x' },
    meiaLargura: { camada: 'corpoDeBaixoEsq', ponto: 1, eixo: 'x' },
  },
  landmarks: [
    { id: 'pico', vista: 'traseira', em: [0, M.altura], sobre: 'estufa', rotuloEm: [60, M.altura + 70] },
    { id: 'bordaDoTetoTraseira', vista: 'traseira', em: [0, P.bordaDoTetoTraseira[1]], sobre: 'vidroTraseiro', rotuloEm: [-60, 1300], rotuloAncora: 'end' },
    { id: 'baseTampa', vista: 'traseira', em: [0, P.baseTampa[1]], sobre: 'vidroTraseiro', rotuloEm: [-60, 1060], rotuloAncora: 'end' },
    { id: 'cauda', vista: 'traseira', em: [0, P.cauda[1]], sobre: 'bordaDaCauda', rotuloEm: [-60, 850], rotuloAncora: 'end' },
    { id: 'soleira', vista: 'traseira', em: [0, ySol], sobre: 'fundo', rotuloEm: [60, 120] },
  ],
  cotas: [
    { vista: 'traseira', de: [-meiaLargura, 0], ate: [meiaLargura, 0], desloca: [0, 64], extensao: true, texto: `largura ${mil(M.largura)}` },
    { vista: 'traseira', de: [-meiaBitola, 0], ate: [meiaBitola, 0], desloca: [0, 32], extensao: true, texto: `bitola ${mil(2 * meiaBitola)}` },
    { vista: 'traseira', de: [-meiaLargura, 0], ate: [-meiaLargura, M.altura], desloca: [50, 0], extensao: true, texto: `altura ${mil(M.altura)}` },
  ],
  legenda: {
    x: 120, y: 690,
    itens: [
      ['#12233b', 'silhueta: corpoDeBaixo (da soleira à cintura) e estufa'],
      ['#3d6b86', 'vidro traseiro, pela borda de fora'],
      ['#2f4562', 'cortes de painel: cauda, borda da tampa e para-choque'],
      ['#b3593d', 'cotas em mm'],
    ],
    notas: [`Pneu ${M.larguraPneu} de largura, face de fora ${M.recuoDaRoda} mm dentro da lataria.`],
  },
};

/* nos tetos planos, a borda do teto (1390) fica no meio do vidro de trás, e o pé do vidro traseiro uma moldura abaixo dele, sem linha que os carregue */
/* a lista das escolhas em frase: `a, b e c` */
const emFrase = (e) => (e.length > 1 ? `${e.slice(0, -1).join(', ')} e ${e.at(-1)}` : e[0]);
const semSobre = ({ sobre, ...l }) => l;
/* o alto do vidro em frase, e a altura do nome da borda do teto na lataria acima dele, entre o vidro e o alto */
const ALTO_EM_FRASE = { 'nas-janelas': 'nas janelas', 'no-corte-das-portas': 'no corte das portas' };
const ROTULO_NA_LATARIA = { 'nas-janelas': 1345, 'no-corte-das-portas': 1385 };
/** A folha com o ombro da cintura, o teto e o porta-malas dados (as escolhas `ombro`, `teto` e `portaMalas` da família): a silhueta de
    frente trocada pelo ombro e pelo teto, e o vidro traseiro, nos tetos planos, pela moldura (`vidroComMoldura`); no `tampa-no-pe`, o
    vidro traseiro desce ao pé da estufa (`baseDaTampa`); com o alto do vidro traseiro `nas-janelas` ou `no-corte-das-portas` (`topoDoVidroTraseiro`), a
    borda de cima dele fica na altura do alto das janelas laterais ou do alto das portas; o resto igual. O padrão, `duplo`, `tres-faces`, `com-quebra` e `no-teto`, é a
    ESPEC aprovada. */
function especDoCorpo({ ombro = 'duplo', teto = 'tres-faces', portaMalas = 'com-quebra', topoDoParaBrisa = 'no-teto', topoDoVidroTraseiro = 'no-teto' } = {}) {
  if (!OMBROS.includes(ombro)) throw new Error(`traseira.prancha: ombro ${JSON.stringify(ombro)}; os que existem são ${OMBROS.join(', ')}`);
  if (!TETOS.includes(teto)) throw new Error(`traseira.prancha: teto ${JSON.stringify(teto)}; os que existem são ${TETOS.join(', ')}`);
  conferirPortaMalas(portaMalas, 'traseira.prancha');
  /* o para-brisa não se desenha de trás */
  conferirTopoDoVidro(topoDoParaBrisa, 'traseira.prancha');
  conferirTopoDoVidro(topoDoVidroTraseiro, 'traseira.prancha');
  /* a quebra da tampa não se vê de trás: o sem-quebra é a folha do com-quebra */
  const noPe = portaMalas === 'tampa-no-pe';
  /* com o alto abaixo do teto (nas janelas ou no corte das portas) */
  const nasJanelas = topoDoVidroTraseiro !== 'no-teto';
  if (ombro === 'duplo' && teto === 'tres-faces' && !noPe && !nasJanelas) return ESPEC;
  const trocas = Object.fromEntries(contornoDoOmbro(ombro, teto).map((c) => [c.nome, c]));
  const plano = teto !== 'tres-faces';
  const vidro = ESPEC.camadas.find((c) => c.nome === 'vidroTraseiro');
  const v = vidroNoTopo(vidroTraseiroDoPortaMalas(portaMalas), topoDoVidroTraseiro);
  if (plano) trocas.vidroTraseiro = { ...vidro, pts: vidroComMoldura('vidroTraseiro', { ombro, teto, portaMalas, topo: topoDoVidroTraseiro }) };
  else if (noPe || nasJanelas) trocas.vidroTraseiro = { ...vidro, pts: [[-v.xBase, v.yDe], [v.xBase, v.yDe], [v.xTopo, v.yAte], [-v.xTopo, v.yAte]] };
  /* as escolhas numa frase curta no lugar da procedência, que fica na autoria: somadas à frase do padrão, passavam da tela de 820 */
  const escolhas = [ombro !== 'duplo' && `ombro ${ombro}`, plano && `teto ${teto}`, noPe && `porta-malas ${portaMalas}`, nasJanelas && `vidro traseiro ${ALTO_EM_FRASE[topoDoVidroTraseiro]}`].filter(Boolean);
  const subtitulo = `Projeção, com ${emFrase(escolhas)}.`;
  const naBase = (l) => (l.id === 'baseTampa' ? { ...l, em: [0, v.yDe] } : l);
  /* com o alto nas janelas, a borda do teto fica acima do vidro, na lataria, sem linha que a carregue, e o nome dela sobe para a
     lataria, acima da borda de cima do vidro */
  const naLataria = (l) => (nasJanelas && l.id === 'bordaDoTetoTraseira' ? { ...semSobre(l), rotuloEm: [l.rotuloEm[0], ROTULO_NA_LATARIA[topoDoVidroTraseiro]] } : l);
  /* nos planos, o pé do vidro traseiro fica abaixo do vidro, e a chamada dele vem do lado, entre a tampa e o vidro */
  const landmarks = (plano ? ESPEC.landmarks.map((l) => (l.id === 'baseTampa' ? { ...semSobre(l), rotuloEm: [-300, v.yDe - 40], rotuloAncora: 'end' } : l.id === 'bordaDoTetoTraseira' ? semSobre(l) : l)) : ESPEC.landmarks).map(naBase).map(naLataria);
  return { ...ESPEC, subtitulo, camadas: ESPEC.camadas.map((c) => trocas[c.nome] ?? c), landmarks };
}

/** A folha com as escolhas do corpo (`especDoCorpo`) e a camada de detalhe por último: `lanternas`, as versões das lanternas
    (`detalhes.mjs`), com o padrão `nenhuma`, a folha sem detalhe. Os faróis não se veem de trás: a escolha é aceita e conferida. */
export function especDaFolha({ farois = 'nenhum', lanternas = 'nenhuma', cantos = 'chanfro-inteiro', ombroNaFrente = 'afinando', ...corpo } = {}) {
  conferirFarois(farois, 'traseira.prancha');
  conferirLanternas(lanternas, 'traseira.prancha');
  conferirCantos(cantos, 'traseira.prancha');
  /* o chanfro do ombro no capô (`ombroNaFrente`) não se vê de trás: a escolha é aceita e conferida */
  conferirOmbroNaFrente(ombroNaFrente, 'traseira.prancha');
  /* os cantos (`cantos`) mudam só a luz que dobra o canto: no reto, ela vai até a meia largura, sem a aresta do afunilamento */
  const detalhe = detalhesDasLanternas(lanternas, cantos).traseira;
  return somarDetalhes(especDoCorpo(corpo), [{ detalhe, rotulo: 'Lanternas', versao: `${lanternas}: ${NOTAS.lanternas[lanternas]}`, legenda: ['#3d6b86', 'lanternas, pela borda de fora; azul-escuro: a dobra no canto'] }]);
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
