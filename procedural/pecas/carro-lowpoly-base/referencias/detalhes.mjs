/* detalhes.mjs — os faróis, a grade e as lanternas do carro low poly de base, a camada de detalhe das folhas, desenhada por
 * último (skill desenhar-prancha, passo 3).
 *
 * São escolhas declaradas das folhas, para a pessoa aprovar o desenho antes de modelar: `farois` na frontal e na lateral,
 * `lanternas` na traseira e na lateral (`especDaFolha({ farois, lanternas })`). O padrão, `nenhum` e `nenhuma`, é a folha de
 * hoje, sem detalhe, até a pessoa escolher.
 *
 * Os faróis e a grade ficam na face vertical da frente, entre o alto do para-choque (530) e a borda do capô no nariz (825); as
 * lanternas, na face vertical de trás, entre o alto do para-choque (560) e a borda da tampa (810). Cada detalhe é um loop
 * fechado, com `nome` e `esperado`, e as faixas de altura são frações do vão entre as duas bordas, que vêm do esqueleto. Quem
 * dobra o canto continua na face inclinada do afunilamento (`AFUNILAMENTO`, a face vertical que a folha de cima desenha), por
 * `DOBRA` mm em z: aparece na lateral, como um retângulo rente à face da frente ou de trás, e na frontal e na traseira vai além
 * da borda da face até o x do afunilamento naquele z; com o canto `reto` (a escolha `cantos`), a face vai até a meia largura e a luz
 * dobra o canto pela lateral, até a meia largura na vista de frente. De cima não aparece nenhum: as faces são verticais e ficam sob a borda
 * do capô e da tampa, e a folha de cima só aceita e confere as escolhas.
 *
 * Referencial do esqueleto: [x, y] na frontal e na traseira, [z, y] na lateral, x positivo no lado esquerdo do carro (`Esq`).
 */
import { AFUNILAMENTO, P, PARACHOQUE, conferirCantos, meiaLargura } from './esqueleto.mjs';

export const FAROIS = Object.freeze(['nenhum', 'dois-retangulares', 'quatro-quadrados', 'faixa-unica']);
export const LANTERNAS = Object.freeze(['nenhuma', 'nos-cantos', 'faixa']);
export function conferirFarois(farois, folha) {
  if (!FAROIS.includes(farois)) throw new Error(`${folha}: farois ${JSON.stringify(farois)}; os que existem são ${FAROIS.join(', ')}`);
}
export function conferirLanternas(lanternas, folha) {
  if (!LANTERNAS.includes(lanternas)) throw new Error(`${folha}: lanternas ${JSON.stringify(lanternas)}; os que existem são ${LANTERNAS.join(', ')}`);
}

const r1 = (v) => Math.round(v * 10) / 10;
/* o x da face inclinada do afunilamento no z dado, e o z dela no x dado */
const xNoAfunilamento = ([[z0, x0], [z1, x1]], z) => x0 + ((x1 - x0) * (z - z0)) / (z1 - z0);

/* As duas faces: a borda de baixo (alto do para-choque), a de cima (borda do capô no nariz, borda da tampa atrás), a meia
   largura da face (onde o afunilamento termina) e o z dela. */
const pcD = PARACHOQUE.dianteiro;
const pcT = PARACHOQUE.traseiro;
export const FACES = {
  frente: { yDe: pcD.yAte, yAte: P.nariz[1], xFace: AFUNILAMENTO.frente[1][1], zFace: AFUNILAMENTO.frente[1][0], sentido: -1, afunilamento: AFUNILAMENTO.frente },
  traseira: { yDe: pcT.yAte, yAte: 810, xFace: AFUNILAMENTO.traseira[1][1], zFace: AFUNILAMENTO.traseira[1][0], sentido: 1, afunilamento: AFUNILAMENTO.traseira },
};
/* quanto o farol e a lanterna que dobram o canto correm na face inclinada, em z */
export const DOBRA = { frente: 120, traseira: 150 };
/** A face com os cantos dados (a escolha `cantos`): a mesma nos três chanfros, e no `reto` sem afunilamento, até a meia largura. */
export function faceDosCantos(face, cantos = 'chanfro-inteiro') {
  conferirCantos(cantos, 'faceDosCantos');
  /* no reto, a face vai à meia largura, 1 mm para dentro: na própria linha do contorno o ponto conta como fora dele */
  return cantos === 'reto' ? { ...FACES[face], xFace: meiaLargura - 1, afunilamento: null } : FACES[face];
}
/** O z e o x do fim da dobra de uma face: `DOBRA` para dentro do carro a partir da face, sobre o afunilamento, ou, no canto `reto`, sobre
    a lateral. */
export function fimDaDobra(face, cantos = 'chanfro-inteiro') {
  const F = faceDosCantos(face, cantos);
  const z = F.zFace + F.sentido * DOBRA[face];
  return { z, x: F.afunilamento ? r1(xNoAfunilamento(F.afunilamento, z)) : F.xFace };
}
/* uma altura na fração f do vão entre as bordas da face, arredondada a 5 mm */
const naFaixa = (face, f) => { const F = FACES[face]; return Math.round((F.yDe + f * (F.yAte - F.yDe)) / 5) * 5; };

/* As versões, em meia frente (x > 0), da borda de dentro para fora. Cada peça tem `x` [de, até] ou `dobra` (até o fim da dobra) e
   `f` [de, até] em fração do vão; `centro` é a que cruza x = 0 (a grade), desenhada inteira. `barras` são as réguas de dentro da
   grade, em fração da altura dela. */
const VERSOES_DOS_FAROIS = {
  nenhum: { pecas: [], nota: '' },
  'dois-retangulares': {
    nota: 'dois faróis retangulares que dobram o canto e a grade entre eles, na mesma faixa',
    pecas: [
      { nome: 'grade', classe: 'cromo', centro: true, x: 400, f: [0.3, 0.73], barras: [1 / 3, 2 / 3] },
      { nome: 'farol', classe: 'vidro', x: [440], dobra: true, f: [0.3, 0.73] },
    ],
  },
  'quatro-quadrados': {
    nota: 'quatro faróis quadrados, dois de cada lado, só na face, e a grade entre eles',
    pecas: [
      { nome: 'grade', classe: 'cromo', centro: true, x: 420, f: [0.3, 0.73], barras: [1 / 3, 2 / 3] },
      { nome: 'farolInterno', classe: 'vidro', x: [460, 590], f: [0.3, 0.73] },
      { nome: 'farolExterno', classe: 'vidro', x: [610, 740], f: [0.3, 0.73] },
    ],
  },
  'faixa-unica': {
    nota: 'uma faixa só de lado a lado, que dobra os dois cantos, com os faróis e a grade dentro dela',
    pecas: [
      { nome: 'faixaDosFarois', classe: 'painel', centro: true, x: 'dobra', f: [0.25, 0.79] },
      { nome: 'grade', classe: 'cromo', centro: true, x: 420, f: [0.32, 0.72], barras: [1 / 3, 2 / 3] },
      { nome: 'farol', classe: 'vidro', x: [460, 730], f: [0.32, 0.72] },
    ],
  },
};
const VERSOES_DAS_LANTERNAS = {
  nenhuma: { pecas: [], nota: '' },
  'nos-cantos': {
    nota: 'duas lanternas retangulares nos cantos, que dobram o canto',
    pecas: [{ nome: 'lanterna', classe: 'vidro', x: [560], dobra: true, f: [0.2, 0.8] }],
  },
  faixa: {
    nota: 'uma faixa de lanterna de lado a lado, só na face',
    pecas: [{ nome: 'faixaDaLanterna', classe: 'vidro', centro: true, x: 770, f: [0.32, 0.72] }],
  },
};
export const NOTAS = { farois: Object.fromEntries(Object.entries(VERSOES_DOS_FAROIS).map(([k, v]) => [k, v.nota])), lanternas: Object.fromEntries(Object.entries(VERSOES_DAS_LANTERNAS).map(([k, v]) => [k, v.nota])) };

const ret = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const esp = (pts) => pts.map(([x, y]) => [-x, y]).reverse();
const sufixo = { 1: 'Esq', '-1': 'Dir' };
const maiuscula = (s) => s[0].toUpperCase() + s.slice(1);

/* As camadas de uma face numa vista de frente ('frontal' ou 'traseira'), e as que dobram o canto na lateral. */
function camadasDaFace(face, versao, vistaDeFrente, cantos) {
  const F = faceDosCantos(face, cantos);
  const dobra = fimDaDobra(face, cantos);
  const de = [];
  const lateral = [];
  for (const p of versao.pecas) {
    const [y0, y1] = p.f.map((f) => naFaixa(face, f));
    const base = { classe: p.classe, tipo: 'poli', fechado: true, esperado: { inversoesMax: 0 } };
    const dobraDaPeca = p.dobra || p.x === 'dobra';
    if (p.centro) {
      const x = p.x === 'dobra' ? dobra.x : p.x;
      de.push({ ...base, vista: vistaDeFrente, nome: p.nome, pts: ret(-x, x, y0, y1) });
      for (const [i, b] of (p.barras ?? []).entries()) {
        const y = r1(y0 + b * (y1 - y0));
        de.push({ vista: vistaDeFrente, classe: p.classe, nome: `barraDa${maiuscula(p.nome)}${i + 1}`, tipo: 'poli', pts: [[-x, y], [x, y]], esperado: { inversoesMax: 0 } });
      }
    } else {
      const [x0, x1] = [p.x[0], p.dobra ? dobra.x : p.x[1]];
      de.push({ ...base, vista: vistaDeFrente, nome: `${p.nome}Esq`, pts: ret(x0, x1, y0, y1) });
      de.push({ ...base, vista: vistaDeFrente, nome: `${p.nome}Dir`, pts: esp(ret(x0, x1, y0, y1)) });
    }
    if (dobraDaPeca) {
      /* a aresta da face com o afunilamento, onde a peça dobra o canto; no canto reto ela é o contorno da vista */
      if (F.afunilamento) for (const s of [1, -1]) de.push({ vista: vistaDeFrente, classe: 'painel', nome: `dobra${maiuscula(p.nome)}${sufixo[s]}`, tipo: 'poli', pts: [[s * F.xFace, y0], [s * F.xFace, y1]], esperado: { inversoesMax: 0 } });
      /* na lateral, rente à face (1 mm para dentro, que na própria face o ponto conta como fora do contorno), com o nome da peça
         do lado esquerdo, para prancha:coerencia comparar as alturas com a vista de frente */
      const zRente = F.zFace + F.sentido;
      const [za, zb] = [zRente, dobra.z].sort((a, b) => a - b);
      lateral.push({ ...base, vista: 'lateral', nome: p.centro ? p.nome : `${p.nome}Esq`, pts: ret(za, zb, y0, y1) });
    }
  }
  return { de, lateral };
}

/* As folgas da camada de detalhe: nada dela encosta nas bordas da face (o para-choque embaixo, a borda do capô ou da tampa em
   cima), e as peças soltas, lado a lado, não se tocam. */
const FOLGA_DAS_BORDAS = 40;
const FOLGA_ENTRE_PECAS = 20;
function folgasDe(camadas, bordas, motivo) {
  const loops = camadas.filter((c) => c.fechado);
  const folgas = [];
  for (const c of loops) for (const b of bordas) folgas.push({ entre: [c.nome, b], folgaMinima: FOLGA_DAS_BORDAS, motivo });
  /* entre as peças que não estão uma dentro da outra (a faixa contém o resto) */
  const contem = (a, b) => b.pts.every(([x, y]) => x >= Math.min(...a.pts.map((p) => p[0])) && x <= Math.max(...a.pts.map((p) => p[0])) && y >= Math.min(...a.pts.map((p) => p[1])) && y <= Math.max(...a.pts.map((p) => p[1])));
  for (let i = 0; i < loops.length; i += 1) {
    for (let j = i + 1; j < loops.length; j += 1) {
      if (loops[i].vista !== loops[j].vista || contem(loops[i], loops[j]) || contem(loops[j], loops[i])) continue;
      folgas.push({ entre: [loops[i].nome, loops[j].nome], folgaMinima: FOLGA_ENTRE_PECAS, motivo: 'as peças da camada de detalhe não se tocam' });
    }
  }
  return folgas;
}

/* As medidas que a lateral e a vista de frente desenham juntas: a base e o alto de cada peça que dobra o canto, lidos no ponto 0
   (canto de baixo) e no 2 (canto de cima) da camada. */
function medidasDe(lateral, prefixo) {
  return Object.fromEntries(lateral.flatMap((c) => [
    [`base${maiuscula(c.nome)}`, { camada: c.nome, ponto: 0, eixo: 'y' }],
    [`alto${maiuscula(c.nome)}`, { camada: c.nome, ponto: 2, eixo: 'y' }],
  ]).map(([k, v]) => [`${prefixo}${k}`, v]));
}

const MOTIVO_FRENTE = 'os faróis e a grade ficam acima do para-choque e abaixo da borda do capô, sem cruzar nenhum dos dois (pedido da pessoa, 2026-12-20)';
const MOTIVO_TRASEIRA = 'as lanternas ficam abaixo da tampa e acima do para-choque, sem cruzar nenhum dos dois (pedido da pessoa, 2026-12-20)';

/** A camada de detalhe da frente: as camadas da frontal e da lateral, as folgas de cada uma e as medidas comuns às duas. */
export function detalhesDosFarois(farois = 'nenhum', cantos = 'chanfro-inteiro') {
  conferirFarois(farois, 'detalhesDosFarois');
  const { de, lateral } = camadasDaFace('frente', VERSOES_DOS_FAROIS[farois], 'frontal', cantos);
  return {
    frontal: { camadas: de, folgas: folgasDe(de, ['paraChoqueDianteiro', 'bordaDoNariz'], MOTIVO_FRENTE), medidas: medidasDe(lateral, '') },
    lateral: { camadas: lateral, folgas: folgasDe(lateral, ['paraChoqueDianteiro'], MOTIVO_FRENTE), medidas: medidasDe(lateral, '') },
  };
}
/** A camada de detalhe de trás: as camadas da traseira e da lateral, as folgas de cada uma e as medidas comuns às duas. */
export function detalhesDasLanternas(lanternas = 'nenhuma', cantos = 'chanfro-inteiro') {
  conferirLanternas(lanternas, 'detalhesDasLanternas');
  const { de, lateral } = camadasDaFace('traseira', VERSOES_DAS_LANTERNAS[lanternas], 'traseira', cantos);
  return {
    traseira: { camadas: de, folgas: folgasDe(de, ['paraChoqueTraseiro', 'bordaDaTampa'], MOTIVO_TRASEIRA), medidas: medidasDe(lateral, '') },
    lateral: { camadas: lateral, folgas: folgasDe(lateral, ['paraChoqueTraseiro'], MOTIVO_TRASEIRA), medidas: medidasDe(lateral, '') },
  };
}

/** A folha com a camada de detalhe somada por último: as camadas, as folgas, as medidas do desenho, uma linha na legenda e a escolha
    numa nota da legenda (o subtítulo, numa linha só, já passa da tela com as escolhas do corpo da TABELA). Sem detalhe, a mesma folha. */
export function somarDetalhes(espec, partes) {
  const comAlgo = partes.filter((p) => p.detalhe.camadas.length);
  if (!comAlgo.length) return espec;
  const camadas = comAlgo.flatMap((p) => p.detalhe.camadas);
  return {
    ...espec,
    camadas: [...espec.camadas, ...camadas],
    folgas: [...(espec.folgas ?? []), ...comAlgo.flatMap((p) => p.detalhe.folgas)],
    medidasDoDesenho: { ...(espec.medidasDoDesenho ?? {}), ...Object.assign({}, ...comAlgo.map((p) => p.detalhe.medidas)) },
    legenda: espec.legenda && {
      ...espec.legenda,
      itens: [...espec.legenda.itens, ...comAlgo.map((p) => p.legenda).filter((l, i, todas) => todas.findIndex((o) => o[1] === l[1]) === i)],
      notas: [...(espec.legenda.notas ?? []), comAlgo.map((p) => `${p.rotulo} ${p.versao}`).join('; ') + '.'],
    },
  };
}
