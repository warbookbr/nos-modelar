/* vidros.js — a camada 4 do carro low poly, os vidros: as vistas, na entrada de `solidoPelasVistas`
   (procedural/nucleo/lacos-pelas-vistas.js), de cada vidro e, no rebaixado, do recorte que a carroceria perde.

   Cada vidro é uma interseção de três vistas, como as camadas da carroceria, sobre a face da estufa em que ele fica:
   - as janelas laterais, dianteira e traseira de cada lado: o lado é a janela do esqueleto (`janelas`, o vão das portas
     deslocado `molduraDaJanela` para dentro, com a coluna B entre as duas); a frente é uma tira da seção da estufa, entre a
     superfície do lado da estufa (o vidro lateral da seção, aparado pela planta da estufa, que embaixo o faz vertical) e
     ela deslocada na perpendicular; a planta é um retângulo que passa da tira e da janela.
   - o para-brisa e o vidro traseiro: o lado é uma tira da reta do vidro, do pé à borda do teto com `MARGEM` mm a menos em
     cada ponta (nos tetos planos, a moldura), entre a reta e ela deslocada na perpendicular, ou, com o alto `nas-janelas`, do pé à
     altura do alto das janelas laterais; a frente é o trapézio da seção dos vidros com `MARGEM` mm a menos de cada lado; a planta
     passa da tira.

   As duas técnicas da ficha do motor ("vidro": placa ou rebaixado), como hipótese medida:
   - `placa`: a tira vai da superfície da estufa a `SALIENCIA` mm para fora. O vidro encosta na face nomeada por fora, sem
     volume comum com a carroceria, e ela fica inteira; a sombra do vidro passa `SALIENCIA` mm da carroceria, de lado no
     para-brisa e no vidro traseiro e de frente nas janelas.
   - `rebaixado`: a tira do vidro vai de `recuo + ESPESSURA` a `recuo` mm para dentro, e a carroceria perde o recorte, a
     interseção da mesma janela com a tira de `recuo + ESPESSURA` mm para dentro a `FOLGA_DO_RECORTE` mm para fora: o vidro
     fica no fundo do recorte, `recuo` mm abaixo da face, encostado no fundo dele. Com o `RECUO` de zero, a escolhida, o vidro
     fica rente: a face de fora dele no plano da face da estufa, e ele enche o recorte, cujas paredes ficam todas sob ele.

   Referencial do ajudante: [x lateral, y altura, z comprimento]; lado em [z, y], frente em [x, y] e planta em [x, z]. x
   positivo é o lado esquerdo (`Esq`). Função pura e determinística. */
import { LIMITE_DE_FACE_FINA } from '../../nucleo/topologia.js';
import { menorXDasCadeias, yDoAltoDoVidro } from './contornos.js';
import { vistasDoParaBrisa } from './cabine-aberta.js';

export const TECNICAS = Object.freeze(['placa', 'rebaixado']);
/* a técnica escolhida por medida (docs/modelar/banco-de-provas/carro-lowpoly-motor-2026-12-18/TENTATIVAS.md): o rebaixado rente, que
   deixa a sombra das folhas igual com e sem vidro; a placa passava `SALIENCIA` mm da silhueta de lado e de frente */
export const TECNICA_DO_VIDRO = 'rebaixado';
/* placa: quanto o vidro sai da face, em mm. Com 4 mm, as faces da borda do para-brisa (1.378 mm de largura) e das janelas
   saíam finas pela régua das lascas (área sobre a maior aresta ao quadrado abaixo de 0,003, que pede ao menos 0,006 da maior
   aresta), 20 a mais na malha; com 10, nenhuma */
export const SALIENCIA = 10;
/* para-brisa e vidro traseiro: quanto o vidro fica para dentro da borda da face, em mm. Zero: o vidro é a face inteira da rampa
   entre as colunas, do pé à borda do teto; com 1 mm, a faixa no pé e na borda do teto saía em triângulos finos pela régua das
   lascas. O pé rente à face lateral da estufa pede a restrição `para-brisa-dentro-da-estufa` do contrato (familia.json) */
export const MARGEM = 0;
/* rebaixado: o recuo da face de fora do vidro (zero: rente à face da estufa; com 15, o ensaio de antes, o vidro saía 10 a 12 mm
   da linha da prancha), a espessura dele (a mesma da placa, pela régua das lascas, que recusa a parede do recorte mais fina) e
   quanto o recorte passa da face para fora, em mm */
export const RECUO = 0;
export const ESPESSURA = 10;
export const FOLGA_DO_RECORTE = 30;

export const JANELAS = Object.freeze(['dianteira', 'traseira']);
export const LADOS = Object.freeze({ Esq: 1, Dir: -1 });
const maiuscula = (s) => s[0].toUpperCase() + s.slice(1);
/** Os nomes dos vidros, na ordem: as quatro janelas, o para-brisa e o vidro traseiro. A picape de cabine simples não tem as janelas de trás. */
export const VIDROS = Object.freeze([
  ...JANELAS.flatMap((j) => Object.keys(LADOS).map((l) => `janela${maiuscula(j)}${l}`)),
  'paraBrisa', 'vidroTraseiro',
]);
/** A janela fixa do SUV, atrás da última porta, e todos os vidros que um carro da família pode ter, na ordem. */
export const JANELAS_FIXAS = Object.freeze(Object.keys(LADOS).map((l) => `janelaFixa${l}`));
export const TODOS_OS_VIDROS = Object.freeze([...VIDROS.slice(0, -2), ...JANELAS_FIXAS, ...VIDROS.slice(-2)]);

const naAltura = ([xa, ya], [xb, yb], y) => xa + ((xb - xa) * (y - ya)) / (yb - ya);

/* a polilinha deslocada `d` mm para a direita de quem a percorre, com os cantos onde as retas deslocadas se cruzam */
export function deslocar(pl, d) {
  const normais = pl.slice(1).map((b, k) => {
    const a = pl[k];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[1] - a[1]) / L, -(b[0] - a[0]) / L];
  });
  return pl.map((p, k) => {
    const n0 = normais[Math.max(0, k - 1)];
    const n1 = normais[Math.min(normais.length - 1, k)];
    const m = [n0[0] + n1[0], n0[1] + n1[1]];
    const escala = d / (1 + n0[0] * n1[0] + n0[1] * n1[1]);
    return [p[0] + m[0] * escala, p[1] + m[1] * escala];
  });
}

/* a tira entre a polilinha deslocada `de` e `ate` mm para a direita, como anel fechado em trechos: `fundo` e `fora` são as
   duas linhas, `pe` e `topo`, as pontas */
export function tira(pl, de, ate) {
  const [a, b] = [deslocar(pl, de), deslocar(pl, ate)];
  return { fundo: a, topo: [a.at(-1), b.at(-1)], fora: [...b].reverse(), pe: [b[0], a[0]] };
}

const retangulo = ([u0, u1], [v0, v1]) => ({ ladoU0: [[u0, v0], [u1, v0]], ladoV1: [[u1, v0], [u1, v1]], ladoU1: [[u1, v1], [u0, v1]], ladoV0: [[u0, v1], [u0, v0]] });
const prefixar = (prefixo, trechos) => Object.fromEntries(Object.entries(trechos).map(([nome, pts]) => [`${prefixo}${maiuscula(nome)}`, pts]));
/* o espelho em x de um anel de trechos: cada trecho espelhado e invertido, na ordem inversa, para o anel seguir encadeado */
const espelharX = (trechos) => Object.fromEntries(Object.entries(trechos).reverse().map(([nome, pts]) => [nome, pts.map(([x, y]) => [-x, y]).reverse()]));
const caixa = (pts, e) => [Math.min(...pts.map((p) => p[e])), Math.max(...pts.map((p) => p[e]))];

/* a superfície do lado da estufa na seção, meio lado (x > 0), de y0 a y1, subindo: o vidro lateral da seção aparado pela
   planta da estufa (x ≤ xCintura), vertical embaixo onde a seção passa da planta */
function superficieDoLado(E, y0, y1) {
  const [pe, borda] = E.estufa;
  const xC = E.xCinturaDaEstufa;
  const x = (y) => Math.min(naAltura(pe, borda, y), xC);
  const linha = [[x(y0), y0]];
  /* a quebra entra quando a seção passa da planta em y0, também com o pé da seção na própria planta (sem ela, a reta de y0 ao alto
     cortava por dentro da estufa e a janela entrava 250 mil mm³ nela) */
  if (naAltura(pe, borda, y0) > xC) {
    const yQuebra = pe[1] + ((xC - pe[0]) * (borda[1] - pe[1])) / (borda[0] - pe[0]);
    if (yQuebra > y0 && yQuebra < y1) linha.push([xC, yQuebra]);
  }
  linha.push([x(y1), y1]);
  return linha;
}

/** A janela no sólido: o contorno do esqueleto (`janelas`) com o lado da cintura descido ao pé da estufa, quando ele fica abaixo
    dela, por cada lado que chega a ela. A estufa começa no último ponto do corpo de baixo, 5 mm abaixo da cintura da folha lateral
    no carro de base (905,2 contra 910,2); com a janela na cintura, o recorte rente deixava na face da estufa uma faixa de 5 mm por
    até 2.270 mm, em triângulos finos pela régua das lascas (8 a mais na carroceria). A borda de baixo fica no pé, a 4,78 mm da
    janela da folha. */
export function janelaNoPe(E, janela) {
  const yPe = E.estufa[0][1];
  const yC = E.A.yCintura;
  if (yPe >= yC) return janela;
  const naCintura = (q) => Math.abs(q[1] - yC) < 1e-6;
  return janela.map((q, i) => {
    if (!naCintura(q)) return q;
    const vizinho = [janela[(i + janela.length - 1) % janela.length], janela[(i + 1) % janela.length]].find((v) => !naCintura(v));
    return [q[0] + ((vizinho[0] - q[0]) * (yPe - q[1])) / (vizinho[1] - q[1]), yPe];
  });
}

/* as vistas de uma janela lateral, do lado `sx`, com a tira de `de` a `ate` mm para fora da superfície */
function vistasDaJanela(E, contorno, sx, de, ate, prefixo) {
  const janela = janelaNoPe(E, contorno);
  const [y0, y1] = caixa(janela, 1);
  const [z0, z1] = caixa(janela, 0);
  /* a tira passa da janela em cima e embaixo mais que o deslocamento, que na parte inclinada a encurta na altura */
  const alem = Math.max(Math.abs(de), Math.abs(ate)) + 1;
  const sup = superficieDoLado(E, y0 - alem, y1 + alem);
  /* subindo pela superfície do lado esquerdo, a direita é para fora */
  let frente = prefixar(prefixo, tira(sup, de, ate));
  const xs = Object.values(frente).flat().map(([x]) => x);
  const [x0, x1] = [Math.min(...xs) - 1, Math.max(...xs) + 1];
  let planta = prefixar(prefixo, retangulo([x0, x1], [z0 - 1, z1 + 1]));
  if (sx < 0) { frente = espelharX(frente); planta = espelharX(planta); }
  return { lado: { trechos: { [`${prefixo}Contorno`]: [...janela, janela[0]] } }, frente: { trechos: frente }, planta: { trechos: planta } };
}

/** A borda do vidro de rampa na seção de frente, meio lado (x > 0), subindo de `yPe` a `yAlto`, nos tetos que não são o `tres-faces`: a
    borda de fora da face da rampa (a face lateral da estufa, aparada pela planta dela, e o chanfro do teto) deslocada `moldura` mm
    para dentro, na perpendicular e no plano da rampa, que sobe `comprimento` mm de `yPe` a `yAlto`. Em [x, y]; `menorXDasCadeias` a
    estende pelas retas das pontas. */
export function bordaDoVidroComMoldura(E, yPe, yAlto, comprimento, moldura) {
  const xC = E.xCinturaDaEstufa;
  const k = comprimento / (yAlto - yPe);
  const borda = menorXDasCadeias([E.estufa, [[xC, 0], [xC, 1]]], yPe, yAlto).map(([x, y]) => [x, (y - yPe) * k]);
  /* subindo, a direita é para fora (+x): o deslocamento para dentro é para a esquerda */
  return deslocar(borda, -moldura).map(([x, sNaRampa]) => [x, yPe + sNaRampa / k]);
}

/* as vistas de um vidro da frente ou de trás: `pe` e `alto` são os pontos da reta do vidro no lado, e a tira vai de `de` a `ate`
   mm para fora dela, na perpendicular; a frente é, no `tres-faces`, o trapézio da seção dos vidros com `MARGEM` a menos de cada lado,
   e, nos outros tetos, a face da rampa com a moldura (`bordaDoVidroComMoldura`), que no lado tira a moldura do alto da tira. Com o
   alto `nas-janelas` (`topo`), a tira acaba em cima na altura do alto das janelas laterais (`E.yTopoDasJanelas`), e com o
   `no-corte-das-portas`, na do alto das portas (`E.yAltoDaPorta`), na reta do vidro, em qualquer teto (`yDoAltoDoVidro`). Com os cantos
   arredondados, `margens` diz a lataria de cada lado e em cima (`E.margensDosVidros`) */
function vistasDoVidroDeRampa(E, pe, alto, de, ate, prefixo, topo = 'no-teto', margens = null) {
  const L = Math.hypot(alto[0] - pe[0], alto[1] - pe[1]);
  const u = [(alto[0] - pe[0]) / L, (alto[1] - pe[1]) / L];
  const comMoldura = E.teto !== 'tres-faces';
  const embaixo = comMoldura ? E.p.molduraDaJanela : MARGEM;
  const yAlto = yDoAltoDoVidro(E, topo);
  /* com os cantos arredondados, o vidro para antes da curva do alto também nas escolhas que dizem a altura dele */
  const doAlto = margens?.alto ?? embaixo;
  const emCima = yAlto === null ? doAlto : Math.max(E.raio ? doAlto : 0, (alto[1] - yAlto) / u[1]);
  const [a, b] = [[pe[0] + u[0] * embaixo, pe[1] + u[1] * embaixo], [alto[0] - u[0] * emCima, alto[1] - u[1] * emCima]];
  /* a tira para fora: a direita de quem sobe a reta é para fora quando ela sobe para trás (para-brisa, z decrescente), e a
     esquerda quando sobe para a frente (vidro traseiro) */
  const sinal = u[0] < 0 ? 1 : -1;
  const lado = prefixar(prefixo, tira([a, b], sinal * de, sinal * ate));
  const pts = Object.values(lado).flat();
  const [yMin, yMax] = caixa(pts, 1);
  const [vPe, vAlto] = E.vidros;
  const [ya, yb] = [yMin - 1, yMax + 1];
  /* a borda dos vidros na seção, `MARGEM` para dentro, limitada pela face lateral da estufa (a reta da estufa, o chanfro do teto e a
     planta da estufa): o vidro fica sobre a face do para-brisa ou do vidro traseiro, que vai de coluna a coluna */
  const xC = E.xCinturaDaEstufa;
  const coluna = comMoldura
    ? menorXDasCadeias([bordaDoVidroComMoldura(E, pe[1], alto[1], L, margens?.lado ?? E.p.molduraDaJanela)], ya, yb)
    : menorXDasCadeias([[vPe, vAlto], E.estufa, [[xC, 0], [xC, 1]]], ya, yb).map(([x, y]) => [x - MARGEM, y]);
  const frente = prefixar(prefixo, {
    baixo: [[-coluna[0][0], ya], coluna[0]],
    colunaEsq: coluna,
    alto: [coluna.at(-1), [-coluna.at(-1)[0], yb]],
    colunaDir: coluna.map(([x, y]) => [-x, y]).reverse(),
  });
  const xMax = Math.max(...coluna.map(([x]) => x)) + 1;
  const [z0, z1] = caixa(pts, 0);
  const planta = prefixar(prefixo, retangulo([-xMax, xMax], [z0 - 1, z1 + 1]));
  return { lado: { trechos: lado }, frente: { trechos: frente }, planta: { trechos: planta } };
}

/* a espessura do vidro de rampa de pé `pe`, em mm: a dos outros vidros ou, no acerto do carro com face fina, a que a parede do recorte no pé
   pede: ela é uma tira da largura do carro, e com 10 mm sai em triângulos finos acima de 1.667 mm (o dobro do limite da régua, com 2% de
   margem, dá 12,3 mm em 2 m). A face de fora não anda, e a de dentro fica sob o vidro */
export function espessuraDaRampa(E, pe) {
  if (!E.acerto) return ESPESSURA;
  const largura = 2 * Math.min(naAltura(E.estufa[0], E.estufa[1], pe[1]), E.xCinturaDaEstufa);
  return Math.max(ESPESSURA, 1.02 * 2 * LIMITE_DE_FACE_FINA * largura);
}

/* a tira de cada técnica, em mm para fora da face: o vidro e, no rebaixado, o recorte */
function tiras(tecnica, recuo, espessura = ESPESSURA) {
  if (tecnica === 'placa') return { vidro: [0, SALIENCIA], recorte: null };
  if (tecnica === 'rebaixado') return { vidro: [-(recuo + espessura), -recuo], recorte: [-(recuo + espessura), FOLGA_DO_RECORTE] };
  throw new Error(`carro-lowpoly: técnica do vidro ${JSON.stringify(tecnica)}; as que existem são ${TECNICAS.join(' e ')}`);
}

/**
 * As vistas de cada vidro (`vidros`, pelo nome de `VIDROS`) e, no rebaixado, do recorte de cada um na carroceria
 * (`recortes`, pelo mesmo nome; vazio na placa), pelo esqueleto da família. `recuo` é o do rebaixado, em mm (o ensaio o muda).
 */
export function vistasDosVidros(E, tecnica = TECNICA_DO_VIDRO, { recuo = RECUO } = {}) {
  const { vidro, recorte } = tiras(tecnica, recuo);
  /* o conversível só tem o para-brisa, na moldura dele */
  if (E.cabineAberta) { const v = vistasDoParaBrisa(E, ESPESSURA); return { vidros: { paraBrisa: v.vidro }, recortes: { paraBrisa: v.recorte } }; }
  const vidros = {};
  const recortes = {};
  /* a picape de cabine simples não tem a janela de trás, e só o SUV tem a fixa */
  for (const janela of [...JANELAS, 'fixa'].filter((j) => E.janelas[j])) for (const [lado, sx] of Object.entries(LADOS)) {
    const nome = `janela${maiuscula(janela)}${lado}`;
    vidros[nome] = vistasDaJanela(E, E.janelas[janela], sx, ...vidro, nome);
    if (recorte) recortes[nome] = vistasDaJanela(E, E.janelas[janela], sx, ...recorte, `recorte${maiuscula(nome)}`);
  }
  const rampas = { paraBrisa: [E.basePB, E.topoD, E.topoDoParaBrisa], vidroTraseiro: [E.baseTampa, E.topoT, E.topoDoVidroTraseiro] };
  for (const [nome, [pe, alto, topo]] of Object.entries(rampas)) {
    const daRampa = tiras(tecnica, recuo, espessuraDaRampa(E, pe));
    vidros[nome] = vistasDoVidroDeRampa(E, pe, alto, ...daRampa.vidro, nome, topo, E.margensDosVidros?.[nome]);
    if (recorte) recortes[nome] = vistasDoVidroDeRampa(E, pe, alto, ...daRampa.recorte, `recorte${maiuscula(nome)}`, topo, E.margensDosVidros?.[nome]);
  }
  return { vidros, recortes };
}
