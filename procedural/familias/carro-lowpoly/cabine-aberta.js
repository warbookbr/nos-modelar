/* cabine-aberta.js — a cabine do conversível (`perfilDaTraseira: 'conversivel'`), em mm: o vão, a moldura do para-brisa, a barra e a capota
   recolhida, pelas âncoras do esqueleto (`contornos.js`), e as vistas delas, na entrada de `solidoPelasVistas`
   (procedural/nucleo/lacos-pelas-vistas.js). O que fica dentro do vão está em `interior.js`.

   É a forma que a pessoa aprovou por desenho em 2026-12-25 (docs/modelar/banco-de-provas/conversivel-lowpoly-2026-12-25). A lataria é o
   corpo de baixo, sem a estufa. O vão é o que se tira dele por cima, como a caçamba da picape: desce ao `piso` entre a parede da frente,
   atrás da moldura, e a parede inclinada atrás do último banco, que passa a `CABINE.capa` do arco da roda, e dali segue raso, na altura da
   `prateleira`, até o fim dele. A moldura é a faixa inclinada entre a reta do para-brisa e a paralela dela, com o vidro na abertura.

   As distâncias para trás (`d`) contam do pé do para-brisa, porque as medidas de quem dirige não mudam com o carro: o banco fica à mesma
   distância do painel no carro curto e no comprido. O que muda com o carro é o fim da porta, o fim do vão e o banco de trás. A
   `escalaDaCabine` encolhe todas essas medidas juntas, para o carro que não é do tamanho de gente (o estilo `brinquedo`): a cabine é a de um
   carro 1/escala vezes maior, trazida ao tamanho deste (`medidasDaCabine`, `interior.js`). Em 1, a de sempre, nada muda.

   Referencial do ajudante: [x lateral, y altura, z comprimento]; lado em [z, y], frente em [x, y] e planta em [x, z]. Função pura e
   determinística. */
import { cantoArredondado } from '../../nucleo/quinas-arredondadas.js';

export const CABINE = Object.freeze({
  /* a largura da borda do vão em volta dele, a moldura do para-brisa no pé e no alto, na horizontal, e a borda entre ela e o vão */
  borda: 60, colunaNoPe: 85, colunaNoAlto: 75, atrasDaMoldura: 20,
  /* a lataria embaixo do vidro */
  soleiraDoVidro: 15,
  /* a chapa do piso, a que cobre o arco de trás e a altura da prateleira abaixo da borda */
  piso: 40, capa: 35, prateleira: 170,
  /* a inclinação dos encostos e da parede atrás deles, para trás por altura */
  inclinacao: 0.25,
  /* o assento acima do piso, o pé do encosto da frente, a grossura do encosto e o comprimento do assento de trás */
  assento: 260, encosto: 870, grossura: 100, assentoDeTras: 430,
  /* o alto dos bancos abaixo do alto do para-brisa: os ombros do encosto e o apoio de cabeça */
  ombros: 330, cabeca: 165,
});
/* a barra: do pé à frente dela, na horizontal, no pé e no alto, a inclinação, quanto ela fica abaixo do alto do carro e quanto entra na borda */
export const BARRA = Object.freeze({ noPe: 110, noAlto: 90, deita: 45, abaixoDoAlto: 60, engaste: 12, tubo: 46 });
/* a capota recolhida: quanto passa do fim do vão para a frente e para trás, e quanto afina no fim */
export const CAPOTA = Object.freeze({ naFrente: 100, atras: 305, afina: 90 });
/* a linha da tampa do porta-malas: atrás da capota, ou do vão, e a largura dela, que na tampa grande cresce com o lado, para o sulco comprido
   não sair em face fina */
const TAMPA = Object.freeze({ atras: 45, largura: 0.88, daLateral: 60, largo: 10, largoPorLado: 0.0065 });
export const ACIMA_DA_BORDA = 30;

const retangulo = (prefixo, [u0, u1], [v0, v1]) => ({
  [`${prefixo}U0`]: [[u0, v0], [u1, v0]], [`${prefixo}V1`]: [[u1, v0], [u1, v1]], [`${prefixo}U1`]: [[u1, v1], [u0, v1]], [`${prefixo}V0`]: [[u0, v1], [u0, v0]],
});
const anel = (nome, pts) => ({ [nome]: [...pts, pts[0]] });
const espelhar = (pts) => pts.map(([x, y]) => [-x, y]).reverse();
const caixa = (pts, e) => [Math.min(...pts.map((q) => q[e])) - 1, Math.max(...pts.map((q) => q[e])) + 1];

/** As medidas da cabine aberta. `corpo` é a seção do corpo de baixo, `zCauda` o z da face de trás no alto e `lugares` a entrada da opção:
    o fim da porta (`colunaB`) e o do vão (`fimDoVao`) em fração do pé do para-brisa ao eixo de trás, e a `barra` e a `capota` quando há. */
export function medidasDaCabine(dados) {
  const escala = dados.p.escalaDaCabine ?? 1;
  if (escala === 1) return medidasDeGente(dados);
  const maior = 1 / escala;
  const { A, corpo, zCauda } = dados;
  return emEscala(medidasDeGente({ ...dados, A: Object.fromEntries(Object.entries(A).map(([k, v]) => [k, v * maior])), corpo: corpo.map(([x, y]) => [x * maior, y * maior]), zCauda: zCauda * maior }), escala);
}
/** As medidas da cabine vezes `e`: os comprimentos mudam, e as inclinações, não. `escala` guarda por quanto as de gente foram multiplicadas. */
export function emEscala(M, e) {
  const vezes = (v, nome) => (typeof v === 'number' ? (['tanPB', 'k', 'escala'].includes(nome) ? v : v * e) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, vezes(x, k)])) : v);
  return { ...vezes(M), paredeDeTras: (y) => e * M.paredeDeTras(y / e), escala: M.escala * e };
}
function medidasDeGente({ A, p, corpo, tanPB, zCauda, lugares }) {
  const [xPe, borda] = corpo.at(-1);
  const zPB = A.zBasePB;
  const C = CABINE;
  const x = xPe - C.borda;
  const dT = zPB - A.zT;
  const piso = A.ySoleira + C.piso;
  const assento = piso + C.assento;
  const dFim = lugares.fimDoVao * dT;
  const { inclinacao: k } = C;
  /* a parede atrás do último banco: com banco atrás, tangente ao círculo do arco de trás com a capa; sem ele, logo atrás dos da frente */
  const noEixo = lugares.atras
    ? dT - (A.raioDoArco + C.capa) * Math.hypot(1, k)
    : C.encosto + C.grossura + 75 + k * (A.R - assento);
  const paredeDeTras = (y) => noEixo + k * (y - A.R);
  const prateleira = Math.max(A.R + A.raioDoArco + C.capa, borda - C.prateleira);
  const cabeca = Math.min(A.altura - C.cabeca, assento + 780);
  const ombros = cabeca - (C.ombros - C.cabeca);
  const fundoDaCapota = zPB - dFim - CAPOTA.atras;
  return {
    escala: 1,
    zPB, tanPB, x, xPe, borda, piso, assento, k, ombros, cabeca, prateleira, paredeDeTras,
    yPB: A.yBasePB,
    alto: A.altura,
    zFrente: zPB - C.colunaNoPe - C.atrasDaMoldura,
    zFim: zPB - dFim,
    zPorta: zPB - lugares.colunaB * dT,
    atras: Boolean(lugares.atras),
    barra: lugares.barra === undefined ? null : { z: zPB - lugares.colunaB * dT - lugares.barra, x: x + C.borda / 2 },
    capota: lugares.capota ? { altura: lugares.capota * (A.altura - A.yCintura), zDe: zPB - dFim + CAPOTA.naFrente, zAte: fundoDaCapota } : null,
    tampa: { z: (lugares.capota ? fundoDaCapota : zPB - dFim) - TAMPA.atras, x: TAMPA.largura * (A.meiaLargura - TAMPA.daLateral), zCauda },
  };
}

/* a moldura no lado: o z da face da frente e da de trás em cada altura */
const naFrente = (M, y) => M.zPB - (y - M.yPB) * M.tanPB;
const atrasDaMoldura = (M, y) => {
  const [pe, alto] = [M.zPB - CABINE.colunaNoPe * M.escala, naFrente(M, M.alto) - CABINE.colunaNoAlto * M.escala];
  return pe + ((alto - pe) * (y - M.yPB)) / (M.alto - M.yPB);
};
/** O lado da moldura, em trechos, para a camada dela (`camadas.js`), fechado embaixo em `yFundo`, por dentro do corpo. */
export function ladoDaMoldura(M, yFundo) {
  const [pe, topo] = [[M.zPB, M.yPB], [naFrente(M, M.alto), M.alto]];
  const zDeTras = M.zPB - CABINE.colunaNoPe * M.escala;
  /* da altura do pé do vidro para baixo a face de trás desce em pé, e o pé da moldura cobre a linha da frente da porta */
  const [topoDeTras, noPeDoVidro, peDeTras] = [[atrasDaMoldura(M, M.alto), M.alto], [zDeTras, M.yPB], [zDeTras, M.borda]];
  return { paraBrisa: [pe, topo], travessa: [topo, topoDeTras], trasDaMoldura: [topoDeTras, noPeDoVidro, peDeTras], fundo: [peDeTras, [peDeTras[0], yFundo], [pe[0], yFundo], pe] };
}

/* a abertura do vidro na frente: a borda da estufa deslocada a moldura para dentro, com a soleira embaixo e a travessa em cima */
function abertura(E) {
  const { cabineAberta: M, estufa: [pe, topo], p } = E;
  const m = p.molduraDaJanela;
  const porAltura = (topo[0] - pe[0]) / (topo[1] - pe[1]);
  const x = (y) => pe[0] + porAltura * (y - pe[1]) - m * Math.hypot(1, porAltura);
  const [y0, y1] = [M.yPB + CABINE.soleiraDoVidro * M.escala, M.alto - m / Math.hypot(1, M.tanPB)];
  return { y0, y1, pts: [[-x(y0), y0], [x(y0), y0], [x(y1), y1], [-x(y1), y1]] };
}
/** Quanto da rampa do para-brisa a moldura cobre embaixo do vidro, em mm: ela é mais baixa que a dos lados. */
export const soleiraDoParaBrisa = ({ cabineAberta: M }) => (CABINE.soleiraDoVidro * M.escala * Math.hypot(1, M.tanPB));
/** O vidro do para-brisa, de `espessura` mm, na face da frente da moldura, e a abertura que a moldura perde para ele, de um lado ao outro
    dela: por trás aparece o mesmo vidro, no fundo da abertura. */
export function vistasDoParaBrisa(E, espessura) {
  const M = E.cabineAberta;
  const { y0, y1, pts } = abertura(E);
  const faixa = (nome, z0, z1) => {
    const lado = [[z0(y0 - 1), y0 - 1], [z0(y1 + 1), y1 + 1], [z1(y1 + 1), y1 + 1], [z1(y0 - 1), y0 - 1]];
    return {
      lado: { trechos: anel(nome, lado) },
      frente: { trechos: anel(`${nome}Frente`, pts) },
      planta: { trechos: retangulo(`${nome}Planta`, [pts[0][0] - 1, pts[1][0] + 1], caixa(lado, 0)) },
    };
  };
  const recuo = espessura * Math.hypot(1, M.tanPB);
  return {
    vidro: faixa('paraBrisa', (y) => naFrente(M, y), (y) => naFrente(M, y) - recuo),
    recorte: faixa('recorteDoParaBrisa', (y) => naFrente(M, y) + ACIMA_DA_BORDA, (y) => atrasDaMoldura(M, y) - ACIMA_DA_BORDA),
  };
}
/** O meio do vidro, [z, y], por onde o raio o acha. */
export function meioDoParaBrisa(E) {
  const { y0, y1 } = abertura(E);
  return [naFrente(E.cabineAberta, (y0 + y1) / 2), (y0 + y1) / 2];
}

/** Os recortes do vão na carroceria, pelo nome; vazio no carro fechado. Acima da borda, a frente do recorte deita mais que a moldura, para
    não a cortar. */
export function vistasDoVao(E) {
  const M = E.cabineAberta;
  if (!M) return {};
  const alto = M.borda + ACIMA_DA_BORDA;
  const noFundo = (y) => M.zPB - M.paredeDeTras(y);
  const lado = {
    vaoPiso: [[noFundo(M.piso), M.piso], [M.zFrente, M.piso]],
    vaoFrente: [[M.zFrente, M.piso], [M.zFrente, M.borda], [M.zFrente - ACIMA_DA_BORDA * (M.tanPB + 0.6), alto]],
    vaoAcima: [[M.zFrente - ACIMA_DA_BORDA * (M.tanPB + 0.6), alto], [M.zFim, alto]],
    vaoFim: [[M.zFim, alto], [M.zFim, M.prateleira]],
    vaoPrateleira: [[M.zFim, M.prateleira], [noFundo(M.prateleira), M.prateleira]],
    vaoAtrasDoBanco: [[noFundo(M.prateleira), M.prateleira], [noFundo(M.piso), M.piso]],
  };
  return { vao: {
    lado: { trechos: lado },
    frente: { trechos: retangulo('vaoLado', [-M.x, M.x], [M.piso - 1, alto + 1]) },
    planta: { trechos: retangulo('vaoPlanta', [-M.x, M.x], [M.zFim - 1, M.zFrente + 1]) },
  } };
}

/** O vão entre a porta e a lataria atrás dela, que atravessa a borda do vão da cabine, de um lado (`sx`), de `de` a `ate` mm acima dela, na
    `largura` da fresta: o sulco do lado sai por ele. */
export function vistasDoFimDaPorta(E, sx, largura, de, ate) {
  const { zPorta: z, x, borda } = E.cabineAberta;
  const [zs, xs] = [[z - largura / 2, z + largura / 2], [sx * (x - (ate > 0 ? 1 : 0)), sx * E.A.meiaLargura].sort((a, b) => a - b)];
  return {
    lado: { trechos: retangulo('fimDaPorta', zs, [borda + de, borda + ate]) },
    frente: { trechos: retangulo('fimDaPortaFrente', xs, [borda + de - 1, borda + ate + 1]) },
    planta: { trechos: retangulo('fimDaPortaPlanta', xs, [zs[0] - 1, zs[1] + 1]) },
  };
}

/** A largura da linha da tampa, em mm. */
export const larguraDaTampa = ({ tampa: { z, x, zCauda } }) => Math.max(TAMPA.largo, TAMPA.largoPorLado * Math.max(2 * x, z - zCauda));

/** A linha da tampa do porta-malas, num U aberto na face de trás, de `fundo` mm abaixo do alto da lataria (mais, na tampa grande) a `ate` mm
    acima dele. */
export function vistasDaTampa(E, fundo, ate) {
  const { tampa: { z, x, zCauda }, borda } = E.cabineAberta;
  const largo = larguraDaTampa(E.cabineAberta);
  const w = largo / 2;
  const de = (-fundo * largo) / TAMPA.largo;
  const fim = ate > 0 ? zCauda - ACIMA_DA_BORDA : zCauda;
  const u = [[-x - w, fim], [-x - w, z + w], [x + w, z + w], [x + w, fim], [x - w, fim], [x - w, z - w], [-x + w, z - w], [-x + w, fim]];
  return {
    lado: { trechos: retangulo('sulcoDoPortaMalas', caixa(u, 1), [borda + de, borda + ate]) },
    frente: { trechos: retangulo('sulcoDoPortaMalasFrente', caixa(u, 0), [borda + de - 1, borda + ate + 1]) },
    planta: { trechos: anel('sulcoDoPortaMalasPlanta', u) },
  };
}

/** A barra e a capota, cada uma um sólido, pela parte da receita; sem elas, o campo não existe. */
export function vistasDaBarraEDaCapota(E) {
  const M = E.cabineAberta;
  const e = M.escala;
  const saida = {};
  if (M.barra) {
    const { z, x } = M.barra;
    const y0 = M.borda - BARRA.engaste * e;
    const y1 = M.alto - BARRA.abaixoDoAlto * e;
    const t = BARRA.tubo * e;
    const entra = 18 * e;
    /* o alto afina para dentro: o arco em três retas, com a grossura do tubo */
    const quina = 0.3 * (y1 - M.borda);
    const meio = [[x + t / 2, y0], [x + t / 2 - entra, y1 - quina], [x + t / 2 - entra - quina, y1]];
    const dentro = [[x - t / 2 - entra - quina + 0.41 * t, y1 - t], [x - t / 2 - entra, y1 - quina - 0.41 * t], [x - t / 2, y0]];
    /* com os cantos arredondados, a quina do tubo é a curva deles, paralela por dentro */
    const naCurva = (d, y, raio) => { const pe = [x + d, y0]; return [pe, ...cantoArredondado(pe, [x + d - entra, y], [0, y], { raio, faces: 2 })]; };
    const [fora, porDentro] = E.raio ? [naCurva(t / 2, y1, E.raio), naCurva(-t / 2, y1 - t, E.raio - t).reverse()] : [meio, dentro];
    const lado = [[z, y0], [z - BARRA.deita * e, y1], [z - BARRA.deita * e - BARRA.noAlto * e, y1], [z - BARRA.noPe * e, y0]];
    saida.barra = { barra: {
      lado: { trechos: anel('barra', lado) },
      frente: { trechos: anel('barraFrente', [...fora, ...espelhar(fora), ...espelhar(porDentro), ...porDentro]) },
      planta: { trechos: retangulo('barraPlanta', [-x - t, x + t], caixa(lado, 0)) },
    } };
  }
  if (M.capota) {
    const { altura: h, zDe, zAte } = M.capota;
    const afina = CAPOTA.afina * e;
    const { zFim, borda: c, x } = M;
    const cantoDeTras = E.raio ? cantoArredondado([x, zDe], [x, zAte - 1], [0, zAte - 1], { raio: E.raio, faces: 2 }) : [[x, zAte + afina], [x - afina, zAte - 1]];
    /* o tecido dobrado: a dobra da frente, mais alta, o vinco e a de trás, que desce à tampa. Dentro do vão ela desce à prateleira */
    const lado = [[zDe, M.prateleira], [zDe, c + 0.35 * h], [zDe - 45 * e, c + h], [zFim - 30 * e, c + h], [zFim - 55 * e, c + 0.72 * h], [zFim - 85 * e, c + 0.86 * h], [zFim - 195 * e, c + 0.7 * h], [zAte, c], [zFim, c], [zFim, M.prateleira]];
    saida.capota = { capota: {
      lado: { trechos: anel('capota', lado) },
      frente: { trechos: anel('capotaFrente', [[-x, M.prateleira - 1], [x, M.prateleira - 1], [x, c], [x - 0.4 * h, c + h + 1], [-x + 0.4 * h, c + h + 1], [-x, c]]) },
      planta: { trechos: anel('capotaPlanta', [[-x, zDe + 1], [x, zDe + 1], ...cantoDeTras, ...espelhar(cantoDeTras)]) },
    } };
  }
  return saida;
}
