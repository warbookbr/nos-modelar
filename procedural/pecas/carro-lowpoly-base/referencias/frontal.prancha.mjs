#!/usr/bin/env node
/* frontal.prancha.mjs — a vista frontal cotada do carro low poly de base, em projeção (skill desenhar-prancha).
 *
 *   node procedural/pecas/carro-lowpoly-base/referencias/frontal.prancha.mjs
 *
 * A largura de 1.650 é da tabela da pessoa (nenhuma imagem mostra o carro de frente); a forma da estufa e do chanfro da
 * cintura vem da imagem de três quartos, como caráter. A silhueta é dividida nas camadas do motor: `corpoDeBaixo` (da
 * soleira à cintura, camada 1) e `estufa` (da cintura ao teto, camada 2). O x positivo, à direita do desenho, é o lado
 * esquerdo do carro. Sem farol nem grade: a prancha guarda o esqueleto.
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { examinarDesenho, imprimirRelatorio, prancha } from '../../../../tools/modelar/prancha/prancha.mjs';
import {
  M, OMBROS, TETOS, bordaDoCapoConstante, xDoCorpoEm, conferirCantos, conferirOmbroNaFrente, conferirPortaMalas, conferirTopoDoVidro, meiaSilhuetaDeFrente, vidroComMoldura, vidroNoTopo, P, PARACHOQUE, VIDROS, espelharX, xDaEstufaEm, meiaBitola, meiaLargura, mil, xPneuDentro, xPneuFora, zFrente, zTras,
} from './esqueleto.mjs';
import { NOTAS, conferirFarois, conferirLanternas, detalhesDosFarois, somarDetalhes } from './detalhes.mjs';

export { M };

const AQUI = dirname(fileURLToPath(import.meta.url));
const BASE = join(AQUI, 'frontal.prancha');

const ySol = M.alturaDaSoleira;
const pc = PARACHOQUE.dianteiro;
const xPc = pc.meiaLarguraNoFlanco - 1;
const vb = VIDROS.paraBrisa;
const pneu = (s) => [[s * xPneuDentro, ySol], [s * xPneuDentro, 0], [s * xPneuFora, 0], [s * xPneuFora, ySol]];
const motivoRoda = 'de frente o pneu aparece só abaixo da soleira, entre ela e o chão';
const espelhoInverso = (pts) => espelharX(pts).reverse();

/* os trechos de contorno da silhueta de frente, com o ombro da cintura dado (`meiaSilhuetaDeFrente`) */
function contornoDoOmbro(ombro, teto = 'tres-faces') {
  const S = meiaSilhuetaDeFrente(ombro, teto);
  return [
    { vista: 'frontal', contorno: true, nome: 'fundo', tipo: 'poli', pts: [[-S.corpoDeBaixo[0][0], ySol], S.corpoDeBaixo[0]], esperado: { inversoesMax: 0 } },
    { vista: 'frontal', contorno: true, nome: 'corpoDeBaixoEsq', tipo: 'poli', pts: S.corpoDeBaixo, esperado: { inversoesMax: 0 } },
    { vista: 'frontal', contorno: true, nome: 'estufa', tipo: 'poli', pts: [...S.estufa, ...espelhoInverso(S.estufa)], esperado: { inversoesMax: 0 } },
    { vista: 'frontal', contorno: true, nome: 'corpoDeBaixoDir', tipo: 'poli', pts: espelhoInverso(S.corpoDeBaixo), esperado: { inversoesMax: 0 } },
  ];
}
/* a cintura de frente vai até a estufa na altura dela, 5 mm acima do pé (775 em 905 no duplo), 1 mm para dentro do contorno */
const cinturaDoOmbro = (ombro) => ({ vista: 'frontal', classe: 'carater', nome: 'cintura', tipo: 'poli', pts: [[1 - xDaEstufaEm(M.alturaDaCintura, ombro), M.alturaDaCintura], [xDaEstufaEm(M.alturaDaCintura, ombro) - 1, M.alturaDaCintura]], esperado: { inversoesMax: 0 } });

const ESCALA = 0.3;
const V = { frontal: { x: 120, y: 150, leitura: 'projecao', rotuloEm: [120, 100], rotulo: 'FRONTAL, EM PROJEÇÃO' } };

export const ESPEC = {
  titulo: 'carro low poly de base — vista frontal (mm)',
  subtitulo: 'Projeção. Derivada da tabela de medidas fixada pela pessoa em 2026-12-18.',
  escala: ESCALA,
  /* 840 de largura: a nota dos faróis faixa-unica na legenda ia a 828 px */
  tela: { largura: 840, altura: 860 },
  limites: { zMin: zTras, zMax: zFrente, yMax: M.altura, xMax: meiaLargura },
  vistas: V,
  envelope: { largura: M.largura, altura: M.altura },
  autoria: {
    versao: 'mecanifica.prancha-autoria@1',
    estado: 'pronta',
    modo: 'parcial',
    confianca: 'media',
    intencao: 'vista frontal do sedã low poly de base, com as camadas corpo de baixo e estufa do motor',
    procedencias: [
      { id: 'tabela', tipo: 'medidas-declaradas', evidencia: 'ALINHAMENTO.md, medidas fixadas pela pessoa em 2026-12-18: largura da lataria 1650 sem ombro, altura 1420, pneu 620, cintura 910' },
      { id: 'carater', tipo: 'referencia-raster-derivada', evidencia: 'referencias/tres-quartos.jpg, gerada por IA: afunilamento da estufa e chanfro da cintura, como caráter; não dá medida' },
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
    { vista: 'frontal', classe: 'vidro', nome: 'paraBrisa', tipo: 'poli', fechado: true, pts: [[-vb.xBase, vb.yDe], [vb.xBase, vb.yDe], [vb.xTopo, vb.yAte], [-vb.xTopo, vb.yAte]] },
    /* 3. cortes de painel: a borda do nariz e o para-choque (sem aba, o alto do para-brisa é a borda do teto). O para-choque
       dobra o canto e corre no flanco, rente à lataria: de frente ocupa a largura toda (1 mm para dentro do contorno), e as
       quinas da face, onde começa o chanfro de 45°, ficam na meia largura da face. */
    { vista: 'frontal', classe: 'painel', nome: 'bordaDoNariz', tipo: 'poli', pts: [[-765, P.nariz[1]], [765, P.nariz[1]]] },
    { vista: 'frontal', classe: 'painel', nome: 'paraChoqueDianteiro', tipo: 'poli', fechado: true, pts: [[-xPc, pc.yDe], [xPc, pc.yDe], [xPc, pc.yAte], [-xPc, pc.yAte]] },
    { vista: 'frontal', classe: 'painel', nome: 'quinaDoParaChoqueDianteiroEsq', tipo: 'poli', pts: [[pc.meiaLargura, pc.yDe], [pc.meiaLargura, pc.yAte]] },
    { vista: 'frontal', classe: 'painel', nome: 'quinaDoParaChoqueDianteiroDir', tipo: 'poli', pts: [[-pc.meiaLargura, pc.yDe], [-pc.meiaLargura, pc.yAte]] },
    /* 4. caráter */
    cinturaDoOmbro('duplo'),
    /* rodas */
    { vista: 'frontal', classe: 'roda', nome: 'pneuDianteiroEsq', tipo: 'poli', pts: pneu(1), foraDoContorno: true, motivoForaDoContorno: motivoRoda },
    { vista: 'frontal', classe: 'roda', nome: 'pneuDianteiroDir', tipo: 'poli', pts: pneu(-1), foraDoContorno: true, motivoForaDoContorno: motivoRoda },
  ],
  /* as medidas que outra folha também desenha, lidas do próprio desenho; prancha:coerencia exige o mesmo número em todas */
  medidasDoDesenho: {
    peDaEstufa: { camada: 'estufa', ponto: 0, eixo: 'x' },
    bordaDoTeto: { camada: 'estufa', ponto: 1, eixo: 'x' },
    meiaLargura: { camada: 'corpoDeBaixoEsq', ponto: 1, eixo: 'x' },
  },
  landmarks: [
    { id: 'pico', vista: 'frontal', em: [0, M.altura], sobre: 'estufa', rotuloEm: [60, M.altura + 70] },
    { id: 'bordaDoTetoDianteira', vista: 'frontal', em: [0, P.bordaDoTetoDianteira[1]], sobre: 'paraBrisa', rotuloEm: [60, 1300] },
    { id: 'basePB', vista: 'frontal', em: [0, P.basePB[1]], sobre: 'paraBrisa', rotuloEm: [60, 1010] },
    { id: 'cintura', vista: 'frontal', em: [0, M.alturaDaCintura], sobre: 'cintura', rotuloEm: [-300, 840], rotuloAncora: 'end' },
    { id: 'nariz', vista: 'frontal', em: [0, P.nariz[1]], sobre: 'bordaDoNariz', rotuloEm: [60, 650] },
    { id: 'soleira', vista: 'frontal', em: [0, ySol], sobre: 'fundo', rotuloEm: [60, 120] },
  ],
  cotas: [
    { vista: 'frontal', de: [-meiaLargura, 0], ate: [meiaLargura, 0], desloca: [0, 64], extensao: true, texto: `largura ${mil(M.largura)}` },
    { vista: 'frontal', de: [-meiaBitola, 0], ate: [meiaBitola, 0], desloca: [0, 32], extensao: true, texto: `bitola ${mil(2 * meiaBitola)}` },
    { vista: 'frontal', de: [meiaLargura, 0], ate: [meiaLargura, M.altura], desloca: [50, 0], extensao: true, texto: `altura ${mil(M.altura)}` },
  ],
  legenda: {
    x: 120, y: 690,
    itens: [
      ['#12233b', 'silhueta: corpoDeBaixo (da soleira à cintura) e estufa'],
      ['#3d6b86', 'para-brisa, pela borda de fora'],
      ['#b3593d', 'tracejado: cintura; cotas em mm'],
    ],
    notas: [`Pneu ${M.larguraPneu} de largura, face de fora ${M.recuoDaRoda} mm dentro da lataria.`],
  },
};

/* nos tetos planos, a borda do teto (1390) fica no meio do vidro de frente, e o pé do para-brisa uma moldura abaixo dele, sem linha que os carregue */
/* a lista das escolhas em frase: `a, b e c` */
const emFrase = (e) => (e.length > 1 ? `${e.slice(0, -1).join(', ')} e ${e.at(-1)}` : e[0]);
const semSobre = ({ sobre, ...l }) => l;
/* o alto do vidro em frase, e a altura do nome da borda do teto na lataria acima dele, entre o vidro e o alto */
const ALTO_EM_FRASE = { 'nas-janelas': 'nas janelas', 'no-corte-das-portas': 'no corte das portas' };
const ROTULO_NA_LATARIA = { 'nas-janelas': 1345, 'no-corte-das-portas': 1385 };
/** A folha com o ombro da cintura e o teto dados (as escolhas `ombro` e `teto` da família): a silhueta de frente e a cintura trocadas
    pelo ombro e pelo teto (sem o chanfro, a estufa sobe reta ao alto), e o para-brisa, nos tetos planos, pela moldura
    (`vidroComMoldura`); com o alto do para-brisa `nas-janelas` ou `no-corte-das-portas` (`topoDoParaBrisa`), a borda de cima
    dele na altura do alto das janelas laterais ou do alto das portas; o resto igual. O padrão, `duplo`, `tres-faces` e `no-teto`, é a ESPEC aprovada. */
function especDoCorpo({ ombro = 'duplo', teto = 'tres-faces', portaMalas = 'com-quebra', topoDoParaBrisa = 'no-teto', topoDoVidroTraseiro = 'no-teto' } = {}) {
  /* o porta-malas e o alto do vidro traseiro não mudam a frontal: a tampa fica abaixo do capô e da estufa, e o vidro traseiro não se
     desenha de frente */
  conferirPortaMalas(portaMalas, 'frontal.prancha');
  conferirTopoDoVidro(topoDoParaBrisa, 'frontal.prancha');
  conferirTopoDoVidro(topoDoVidroTraseiro, 'frontal.prancha');
  if (!OMBROS.includes(ombro)) throw new Error(`frontal.prancha: ombro ${JSON.stringify(ombro)}; os que existem são ${OMBROS.join(', ')}`);
  if (!TETOS.includes(teto)) throw new Error(`frontal.prancha: teto ${JSON.stringify(teto)}; os que existem são ${TETOS.join(', ')}`);
  /* com o alto abaixo do teto (nas janelas ou no corte das portas) */
  const nasJanelas = topoDoParaBrisa !== 'no-teto';
  if (ombro === 'duplo' && teto === 'tres-faces' && !nasJanelas) return ESPEC;
  const trocas = Object.fromEntries([...contornoDoOmbro(ombro, teto), cinturaDoOmbro(ombro)].map((c) => [c.nome, c]));
  const plano = teto !== 'tres-faces';
  const camadaDoVidro = ESPEC.camadas.find((c) => c.nome === 'paraBrisa');
  if (plano) trocas.paraBrisa = { ...camadaDoVidro, pts: vidroComMoldura('paraBrisa', { ombro, teto, topo: topoDoParaBrisa }) };
  else if (nasJanelas) {
    const v = vidroNoTopo(vb, topoDoParaBrisa);
    trocas.paraBrisa = { ...camadaDoVidro, pts: [[-v.xBase, v.yDe], [v.xBase, v.yDe], [v.xTopo, v.yAte], [-v.xTopo, v.yAte]] };
  }
  /* as escolhas numa frase curta no lugar da procedência, que fica na autoria: somadas à frase do padrão, passavam da tela de 820 */
  const escolhas = [ombro !== 'duplo' && `ombro ${ombro}`, plano && `teto ${teto}`, nasJanelas && `para-brisa ${ALTO_EM_FRASE[topoDoParaBrisa]}`].filter(Boolean);
  const subtitulo = `Projeção, com ${emFrase(escolhas)}.`;
  /* nos planos, o pé do para-brisa fica uma moldura abaixo do vidro, e a faixa de 25 mm entre a cintura e o vidro não cabe o nome: a
     chamada cruza a borda de baixo do vidro, um aviso do exame do desenho */
  /* com o alto nas janelas, a borda do teto fica acima do vidro, na lataria, sem linha que a carregue, e o nome dela sobe para a
     lataria, acima da borda de cima do vidro */
  const naLataria = (l) => (nasJanelas && l.id === 'bordaDoTetoDianteira' ? { ...semSobre(l), rotuloEm: [l.rotuloEm[0], ROTULO_NA_LATARIA[topoDoParaBrisa]] } : l);
  const landmarks = ESPEC.landmarks.map((l) => (plano && (l.id === 'bordaDoTetoDianteira' || l.id === 'basePB') ? semSobre(l) : l)).map(naLataria);
  return { ...ESPEC, subtitulo, camadas: ESPEC.camadas.map((c) => trocas[c.nome] ?? c), landmarks };
}

/* O chanfro do ombro no capô (`ombroNaFrente`): no `constante`, a borda do nariz vai só até a borda do capô, que entra na planta, e o
   chanfro desce dela à linha do ombro, na meia largura (1 mm para dentro do contorno), pela seção do ombro girada; no `afinando`, a folha
   é a mesma. */
function comOmbroNaFrente(espec, ombroNaFrente, ombro) {
  const capo = ombroNaFrente === 'constante' ? bordaDoCapoConstante(ombro) : null;
  if (!capo) return espec;
  const [, xNariz, yNariz] = capo.borda.at(-1);
  const camadas = espec.camadas.flatMap((c) => {
    if (c.nome !== 'bordaDoNariz') return [c];
    /* a seção do ombro no nariz, da borda do capô à linha do ombro, com a linha 1 mm para dentro do contorno */
    const chanfro = [...capo.nariz].reverse().map(([x, y]) => [x === meiaLargura ? x - 1 : x, y]);
    return [
      { ...c, pts: [[-xNariz, yNariz], [xNariz, yNariz]] },
      { ...c, nome: 'chanfroDoNarizEsq', pts: chanfro },
      { ...c, nome: 'chanfroDoNarizDir', pts: espelharX(chanfro) },
    ];
  });
  return { ...espec, subtitulo: espec.subtitulo.replace(/\.$/, '; chanfro do ombro constante no capô.'), camadas };
}

/** A folha com as escolhas do corpo (`especDoCorpo`) e a camada de detalhe por último: `farois`, as versões dos faróis e da grade
    (`detalhes.mjs`), com o padrão `nenhum`, a folha sem detalhe, e os `cantos` em que eles dobram. As lanternas não se veem de frente: a escolha é aceita e conferida. */
export function especDaFolha({ farois = 'nenhum', lanternas = 'nenhuma', cantos = 'chanfro-inteiro', ombroNaFrente = 'afinando', ...corpo } = {}) {
  conferirFarois(farois, 'frontal.prancha');
  conferirLanternas(lanternas, 'frontal.prancha');
  conferirCantos(cantos, 'frontal.prancha');
  conferirOmbroNaFrente(ombroNaFrente, 'frontal.prancha');
  /* no canto reto, a face da frente vai até a silhueta, e a borda do nariz também, até o chanfro do ombro na altura dela (1 mm para
     dentro), como na de cima: com a de 765 do canto chanfrado, a coerência das folhas da TABELA divergia em 59 mm da de cima */
  const doCorpo = especDoCorpo(corpo);
  const xDoNariz = xDoCorpoEm(P.nariz[1], corpo.ombro) - 1;
  const noCanto = cantos !== 'reto' ? doCorpo : { ...doCorpo, camadas: doCorpo.camadas.map((c) => (c.nome === 'bordaDoNariz' ? { ...c, pts: c.pts.map(([x, y]) => [Math.sign(x) * xDoNariz, y]) } : c)) };
  const espec = comOmbroNaFrente(noCanto, ombroNaFrente, corpo.ombro);
  /* os cantos (`cantos`) mudam só a luz que dobra o canto: no reto, ela vai até a meia largura, sem a aresta do afunilamento */
  const detalhe = detalhesDosFarois(farois, cantos).frontal;
  /* o nome do nariz sai da faixa dos faróis e da grade para cima da borda do capô */
  const comDetalhe = somarDetalhes(espec, [{ detalhe, rotulo: 'Faróis', versao: `${farois}: ${NOTAS.farois[farois]}`, legenda: ['#3d6b86', 'faróis, pela borda de fora; cinza: a grade e as réguas dela; azul-escuro: a faixa e a dobra no canto'] }]);
  if (comDetalhe === espec) return espec;
  return { ...comDetalhe, landmarks: comDetalhe.landmarks.map((l) => (l.id === 'nariz' ? { ...l, rotuloEm: [60, 860] } : l)) };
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
