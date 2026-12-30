/* realista-campo.js — a chapa curva do carro realista, escrita como função do esqueleto da família.

   A lataria do carro simples é a interseção de três contornos retos: o do lado, o da planta e o da frente. Aqui cada contorno vira uma
   superfície curva que sai das mesmas medidas (`E`): a parede do lado diz a meia largura em cada altura e comprimento, a de cima diz a altura do
   capô, da tampa e do teto, e as de ponta dizem onde a frente e a traseira acabam. O carro é a interseção delas com os cantos arredondados, e a
   cabine se soma ao corpo do mesmo jeito. O resultado é uma função `f(x, y, z)`, negativa dentro da chapa, que dá também a normal de cada ponto,
   e o nível `-d` dela é a mesma chapa `d` mm para dentro. Medidas em mm; [x lateral, y altura, z comprimento], frente em +z. Função pura e
   determinística. A forma foi escolhida em desenho (docs/modelar/banco-de-provas/lataria-curva-2026-12-27, versão `realista`).

   As misturas são cúbicas de suporte limitado: fora da faixa `k` a superfície é exatamente a das medidas, e a curvatura não salta nela. */
const limitar = (t, a = 0, b = 1) => Math.min(b, Math.max(a, t));
export const suave = (a, b, t) => { const u = limitar((t - a) / (b - a)); return u * u * u * (u * (6 * u - 15) + 10); };
/** O maior e o menor de dois valores com a passagem arredondada na faixa `k`: numa quina de 90 graus o raio é perto de 0,57 k. */
export const maior = (a, b, k) => { const h = k - Math.abs(a - b); return h <= 0 ? Math.max(a, b) : Math.max(a, b) + (h * h * h) / (6 * k * k); };
export const menor = (a, b, k) => -maior(-a, -b, k);
const mistura = (a, b, t) => a + (b - a) * t;
const pot = (t, e) => (t > 0 ? t ** e : 0);
/* os três últimos valores de uma função de uma medida só: as sete leituras em volta de um ponto, a dele e as seis da normal, só têm três larguras, três
   alturas e três comprimentos. O vetor de números não pede memória nova a cada leitura */
const lembrar = (f) => {
  const m = new Float64Array(6).fill(NaN);
  let k = 0;
  return (t) => {
    if (m[0] === t) return m[1];
    if (m[2] === t) return m[3];
    if (m[4] === t) return m[5];
    const v = f(t);
    m[k] = t; m[k + 1] = v;
    k = k === 4 ? 0 : k + 2;
    return v;
  };
};
/* o mesmo para as contas que se leem juntas: `f(t)` devolve a ficha delas, com a medida em `t` */
const lembrarFicha = (f) => {
  let [a, b, c] = [{ t: NaN }, { t: NaN }, { t: NaN }];
  return (t) => {
    if (a.t === t) return a;
    if (b.t === t) return b;
    if (c.t === t) return c;
    c = b; b = a; a = f(t);
    return a;
  };
};
/* o mesmo para duas medidas: a chapa e a cabine leem a mesma parede no mesmo ponto */
const lembrarPar = (f) => {
  const m = new Float64Array(9).fill(NaN);
  let k = 0;
  return (a, b) => {
    if (m[0] === a && m[1] === b) return m[2];
    if (m[3] === a && m[4] === b) return m[5];
    if (m[6] === a && m[7] === b) return m[8];
    const v = f(a, b);
    m[k] = a; m[k + 1] = b; m[k + 2] = v;
    k = k === 6 ? 0 : k + 3;
    return v;
  };
};

/* Quanto cada parede curva e o raio de cada canto, em mm no sedã de 1.650 de largura; crescem com a largura do carro (`e`), e nenhuma depende
   de perfil. O lado do carro é uma curva só, da soleira ao alto da janela: `dobra` é o quanto a chapa cai da barriga à soleira, e `arqueia`, o
   quanto a janela é abaulada. */
const FORMA = Object.freeze({
  planta: 70, plantaAtras: 54, dobra: 46, arqueia: 14, arco: 19, largoDoArco: 105, coroaDoCapo: 32, crista: 11, domo: 10, plantaDaCabine: 22,
  vidro: 40, flechaDoVidro: 5, pontaEmPlanta: 118, pontaDeitada: 40, cantoDeCima: 46, cantoDaPonta: 205, bordaDoCapo: 66, fundo: 60, coluna: 48,
  uniao: 14, uniaoAtras: 30, cauda: 9, atrasDaFace: 60,
});
/* O teto em frações do perfil: a coroa ao longo pelo comprimento dele, a de través pela meia largura, e os raios em que ele vira vidro ou lado
   pela altura da cabine. */
const TETO = Object.freeze({ coroaAoLongo: 0.011, coroaDeTraves: 0.028, raioNoParaBrisa: 0.18, raioNoVidroTraseiro: 0.18, raioNaPortaDeTras: 0.12, raioNoLado: 0.06 });

/* a coroa da borda da caçamba de um lado ao outro, em mm no sedã de 1.650: a água corre dela */
const COROA_DA_BORDA = 6;

/* o quanto a direção vira do teto para um vidro que sobe de `baixo` a `alto` */
const viraEm = (baixo, alto) => Math.atan2(alto[1] - baixo[1], Math.abs(alto[0] - baixo[0]));
/* a faixa de mistura que dá o raio pedido no meio do canto, para duas faces que viram `giro` de uma para a outra */
const faixaDoRaio = (raio, giro) => (raio * 4 * Math.sin(giro / 2) ** 2) / Math.cos(giro / 2);
/** A coroa e os raios do teto em mm, a partir das medidas do perfil. */
export function raiosDoTeto({ comprimento, xEt, altura, noParaBrisa, noVidroTraseiro, noLado, semTampa, paredeEmPe = false }) {
  const [frente, atras, lado] = [TETO.raioNoParaBrisa * altura, (semTampa || paredeEmPe ? TETO.raioNaPortaDeTras : TETO.raioNoVidroTraseiro) * altura, TETO.raioNoLado * altura];
  return {
    aoLongo: TETO.coroaAoLongo * comprimento, deTraves: TETO.coroaDeTraves * xEt, frente, atras, lado,
    faixaDaFrente: faixaDoRaio(frente, noParaBrisa), faixaDeTras: faixaDoRaio(atras, noVidroTraseiro), faixaDoLado: faixaDoRaio(lado, noLado),
  };
}

/** O vidro de trás nasce na própria face de trás, sem tampa nem degrau entre os dois: é o caso do SUV. */
export const traseiraDeUmaFace = ({ baseTampa, luzes }) => Math.abs(baseTampa[0] - luzes.traseira.zFace) < 1;
/** O campo do carro: `{ carro, cabine, corpo, ... }`, com as funções das paredes e as linhas que as peças seguem. */
/* A traseira de uma face só, do carro em que o vidro de trás nasce na própria face (o SUV): o quanto a chapa abaixo da cintura deita, em parte da inclinação do
   vidro e no máximo; de quanto a passagem de uma inclinação à outra se afasta da cintura, em partes da altura até o pé do vidro; e o quanto a face se curva em
   planta no alto, em mm no sedã de 1.650. Embaixo ela se curva o que `pontaEmPlanta` diz, e dali ao alto a curva muda por igual. O vidro que deita menos que
   `emPe` encontra o teto num raio menor, até `raioEmPe` do de sempre: ele vira mais graus até o teto, e com o raio inteiro o alto dele saía dobrado. */
const FACE_UNICA = Object.freeze({ deita: 0.25, noMaximo: 0.06, passagem: 1.7, plantaNoAlto: 60, emPe: 0.09, raioEmPe: 0.75 });
export function campoDoCarro(E, { sobra = 1 } = {}) {
  const { A } = E;
  const M = A.meiaLargura;
  const e = M / 825;
  const v = Object.fromEntries(Object.entries(FORMA).map(([k, x]) => [k, x * e]));
  const [luzF, luzT] = [E.luzes.frente, E.luzes.traseira];
  const [yFarol, yLanterna] = [luzF, luzT].map((l) => l.pecas.find((p) => !p.centro).y);
  const [, , , [xOmbroAlto, yOmbroAlto]] = E.corpo;
  const ySoleira = E.corpo[0][1];

  /* ---------------------------------------------------------------- a parede do lado: a meia largura em cada (y, z) */
  /* a linha de cintura liga o alto do farol ao alto da lanterna, e nunca passa do ombro */
  const yCinturaF = Math.min(yFarol[1] + 26, yOmbroAlto - 85);
  const yCinturaT = Math.min(yLanterna[1] + 34, yOmbroAlto - 70);
  const yLinha = (z) => mistura(yCinturaT, yCinturaF, limitar((z - A.zT) / (A.zD - A.zT), -0.6, 1.6)) + 8 * e * (1 - ((2 * z - A.zT - A.zD) / (A.zD - A.zT)) ** 2);
  const [comecaF, comecaT] = [mistura(A.zD, A.zT, 0.28), mistura(A.zT, A.zD, 0.2)];
  const planta = (z) => M - v.planta * pot((z - comecaF) / (luzF.zFace - comecaF), 2.4) - v.plantaAtras * pot((comecaT - z) / (comecaT - luzT.zFace), 2.4);
  const zMeio = (A.zD + A.zT) / 2;
  const rodas = [A.zD, A.zT];
  /* o volume do para-lama acaba antes da linha da porta, para ela correr só na parede */
  const atePorta = rodas.map((zc) => Math.min(Infinity, ...Object.values(E.portas).flat().filter(([z, y]) => y < A.R + 0.6 * A.raioDoArco && (zc > zMeio ? z > zMeio : z < zMeio)).map(([z, y]) => Math.hypot(z - zc, y - A.R) - A.raioDoArco)));
  /* no carro baixo ele alcançava a linha do ombro e a afundava até 4 mm entre as rodas: entre o arco e ela sobra pouca chapa, e ele encolhe com ela. Onde não sobra quase
     nada o ombro nasce dele, e o vale entre as rodas é a forma */
  const ateOOmbro = yOmbroAlto - 50 - A.R - A.raioDoArco;
  const noOmbro = ateOOmbro > 60 ? 1.1 * ateOOmbro : Infinity;
  const largoDoArco = atePorta.map((d) => Math.max(40 * e, Math.min(v.largoDoArco, 0.95 * d, noOmbro)));
  /* a barriga fica a 0,62 da altura da chapa. Dela para baixo a parede fecha até a soleira; para cima, cai o bastante para chegar ao pé da
     janela já na inclinação dela, e a janela segue dali. A curvatura nunca troca de lado */
  const [xAlto, yAltoDaEstufa] = E.estufa[1];
  const yBarriga = mistura(ySoleira, yOmbroAlto, 0.62);
  const [hCai, hJanela] = [yOmbroAlto - yBarriga, yAltoDaEstufa - yOmbroAlto];
  const caiAteOOmbro = (M - xAlto - v.arqueia) / (1 + (2 * hJanela) / hCai);
  const curvaDoLado = (y) => (y < yBarriga ? v.dobra * ((yBarriga - y) / (yBarriga - ySoleira)) ** 2 : caiAteOOmbro * ((y - yBarriga) / hCai) ** 2);
  /* o para-lama sai da chapa em volta de cada roda, da borda do arco para fora */
  const noComprimento = lembrarFicha((z) => { const p = planta(z); return { t: z, planta: p, bordaCheia: menor(p + v.arco * 1.1, M, 14 * e) }; });
  const paredeEm = (y, z) => {
    const emZ = noComprimento(z);
    let X = emZ.planta - curvaDoLado(y);
    for (let i = 0; i < 2; i += 1) {
      const t = Math.max(Math.sqrt((z - rodas[i]) ** 2 + (y - A.R) ** 2) - A.raioDoArco, 0) / largoDoArco[i];
      if (t < 6) X = maior(X, emZ.bordaCheia - v.arco * (2.4 * t * t + 0.5 * t), 26 * e);
    }
    return X;
  };
  const parede = lembrarPar(paredeEm);

  /* A maior parte das contas custa uma potência, e a mistura de duas superfícies só olha a de baixo quando ela chega a uma faixa da outra. Por isso cada
     parede tem um limite barato que ela nunca passa dentro desta caixa: quando nem ele chega à faixa, a conta dela não se faz, e o valor é o mesmo. Quem mexe
     numa parede confere o limite dela: `realista-campo.test.mjs` compara com `sobra` infinita, em que nenhuma conta se pula */
  const [S_ATE, Y_DE, Y_ATE] = [M + 200, Math.min(A.ySoleira, E.linhaFrente[0][1]) - 200, A.altura + 200];
  /* ---------------------------------------------------------------- a parede de cima: a altura do capô e da tampa em cada (s, z) */
  const [nariz, quebra] = [E.linhaFrente.at(-2), E.linhaFrente.at(-1)];
  const [pe, peT, cauda] = [E.basePB, E.baseTampa, E.linhaTraseira[0]];
  const semTampa = peT[0] - luzT.zFace < 160;
  /* o arco que passa pelos três pontos do capô */
  const porTres = ([[a, fa], [b, fb], [c, fc]]) => (z) => (fa * (z - b) * (z - c)) / ((a - b) * (a - c)) + (fb * (z - a) * (z - c)) / ((b - a) * (b - c)) + (fc * (z - a) * (z - b)) / ((c - a) * (c - b));
  const doCapo = porTres([nariz, quebra, pe]);
  const inclinacaoNoPe = (doCapo(pe[0] + 1) - doCapo(pe[0] - 1)) / 2;
  /* atrás da cabine da picape o alto do corpo é a borda da caçamba: na linha da cintura, quase plano e sem o lábio do porta-malas */
  const daCacamba = Boolean(E.cacamba);
  const coroaAtras = daCacamba ? COROA_DA_BORDA * e : 0.55 * v.coroaDoCapo;
  const daTampa = (z) => {
    if (daCacamba) return peT[1] + coroaAtras;
    const t = limitar((peT[0] - z) / (peT[0] - cauda[0]), -0.3, 1.2);
    return peT[1] + coroaAtras + (cauda[1] - peT[1]) * t + 5 * e * 4 * t * (1 - t) + v.cauda * pot((t - 0.55) / 0.45, 3);
  };
  const coroa = (z) => mistura(coroaAtras, v.coroaDoCapo, suave(zMeio - 400, zMeio + 400, z));
  /* debaixo da cabine o alto do corpo fica reto, na altura do ombro, e é ele que se vê ao pé das janelas */
  const meioDoTopo = (z) => {
    if (z >= pe[0]) return doCapo(z);
    const meio = mistura(pe[1] + inclinacaoNoPe * (z - pe[0]), yOmbroAlto + coroa(z), suave(pe[0], pe[0] - 420 * e, z));
    return semTampa ? meio : mistura(meio, daTampa(z), suave(peT[0] + 260 * e, peT[0] - 20, z));
  };
  const crista = (z) => v.crista * suave(pe[0] - 200, pe[0] + 200, z) * (1 - 0.4 * suave(A.zD, nariz[0], z));
  const domo = (z) => v.domo * suave(pe[0] - 260, pe[0] + 60, z) * suave(nariz[0] + 10, nariz[0] - 420 * e, z);
  const coroaAte = (S_ATE / (xOmbroAlto * 0.985)) ** 2.2;
  const topoEmZ = lembrarFicha((z) => {
    const meio = meioDoTopo(z);
    const c = coroa(z);
    const k = crista(z);
    const d = domo(z);
    return { t: z, meio, coroa: c, crista: k, domo: d, nuncaAbaixoDe: meio - c * coroaAte - sobra, nuncaAcimaDe: meio + k + d + sobra };
  });
  /* a crista do para-lama sobe do capô entre o farol e a coluna; entre as duas fica o vale do capô. Dois vincos leves no capô: o meio dele fica um pouco
     acima dos lados */
  const topoDeTraves = lembrarFicha((s) => { const r = s / (xOmbroAlto * 0.985); return { t: s, coroa: r ** 2.2, crista: Math.exp(-(((r - 0.83) / 0.13) ** 2)), domo: suave(0.62, 0.5, r) }; });
  const topo = (s, z) => {
    const emZ = topoEmZ(z);
    const emS = topoDeTraves(s);
    let y = emZ.meio - emZ.coroa * emS.coroa;
    if (emZ.crista) y += emS.crista * emZ.crista;
    return emZ.domo ? y + emS.domo * emZ.domo : y;
  };

  /* ---------------------------------------------------------------- as pontas: onde a frente e a traseira acabam em cada (s, y) */
  const umaFace = traseiraDeUmaFace(E) ? faceUnica() : null;
  /* a face de trás inteira, do para-choque ao teto: `recuo` é o quanto ela está à frente do para-choque de cima em cada altura, e `norma`, o que faz do campo dela
     uma distância. Com a cabine e o corpo cada um na sua face a tampa tinha as duas misturadas, e a chapa ondulava onde uma passava à outra */
  function faceUnica() {
    const alto = E.topoT;
    const doVidro = Math.abs(alto[0] - peT[0]) / (alto[1] - peT[1]);
    const daChapa = Math.min(FACE_UNICA.deita * doVidro, FACE_UNICA.noMaximo);
    const faixa = FACE_UNICA.passagem * (A.yBaseTampa - peT[1]) * (doVidro - daChapa);
    /* o vidro quase em pé, com a curva inteira, ia para trás no pé e levava a chapa de baixo junto: ali ele não deita menos que ela */
    const flecha = Math.min(v.flechaDoVidro, Math.max(0, ((doVidro - daChapa) * (alto[1] - peT[1])) / 4));
    const recuo = lembrar((y) => { const t = (y - peT[1]) / (alto[1] - peT[1]); return maior(daChapa * (y - peT[1]), doVidro * (y - peT[1]) - flecha * 4 * t * (1 - t), faixa); });
    const norma = lembrar((y) => 1 / Math.hypot(1, recuo(y + 0.5) - recuo(y - 0.5)));
    return { recuo, norma, doTeto: mistura(FACE_UNICA.raioEmPe, 1, limitar(doVidro / FACE_UNICA.emPe)), naPlanta: lembrar((y) => mistura(v.pontaEmPlanta, FACE_UNICA.plantaNoAlto * e, limitar((y - E.paraChoques.traseiro.yAte) / (alto[1] - E.paraChoques.traseiro.yAte)))) };
  }
  const pontaEmPlanta = lembrar((s) => v.pontaEmPlanta * (s / M) ** 2.6);
  const emPlantaDaUnica = lembrar((s) => (s / M) ** 2.6);
  const ponta = (luz, pc, linha, uma = null) => {
    const avanca = Math.abs(pc.zAte - luz.zFace);
    const yMeio = mistura(pc.yDe, pc.yAte, 0.8);
    const fundoDaPonta = Math.min(...linha.map((p) => p[1]));
    const sobe = Math.max(50, 0.32 * (luz.yAte - pc.yAte));
    const sobreOParaChoque = (y) => suave(pc.yAte - 20, pc.yAte + sobe, y);
    const doMeio = lembrar((y) => (uma ? uma.recuo(y) * sobreOParaChoque(y) : v.pontaDeitada * pot((y - yMeio) / (luz.yAte - yMeio), 1.8)) + 44 * e * pot((pc.yDe - y) / (pc.yDe - fundoDaPonta), 1.6)
      - avanca * (1 - sobreOParaChoque(y)) * suave(fundoDaPonta - 40, pc.yDe + 6, y));
    /* até onde a ponta pode recuar em qualquer lugar da caixa da forma; o recuo da face única só cresce com a altura */
    const recuaAte = sobra + v.pontaEmPlanta * (S_ATE / M) ** 2.6 + (uma ? uma.recuo(Y_ATE) : v.pontaDeitada * pot((Y_ATE - yMeio) / (luz.yAte - yMeio), 1.8)) + 44 * e * pot((pc.yDe - Y_DE) / (pc.yDe - fundoDaPonta), 1.6) + Math.max(0, -avanca);
    return { em: (s, y) => luz.sentido * luz.zFace - (uma ? uma.naPlanta(y) * emPlantaDaUnica(s) : pontaEmPlanta(s)) - doMeio(y), nuncaAntesDe: luz.sentido * luz.zFace - recuaAte };
  };
  const { em: frente, nuncaAntesDe: zDaFrente } = ponta(luzF, E.paraChoques.dianteiro, E.linhaFrente);
  const { em: atras, nuncaAntesDe: zDeTras } = ponta(luzT, E.paraChoques.traseiro, E.linhaTraseira, umaFace);
  const [yPeF, yPeT] = [E.linhaFrente[0][1], E.linhaTraseira.at(-1)[1]];
  const fundo = lembrar((z) => A.ySoleira + (yPeF - A.ySoleira) * suave(A.zD - A.raioDoArco, luzF.zFace, z) + (yPeT - A.ySoleira) * suave(A.zT + A.raioDoArco, luzT.zFace, z));
  /* a quina de baixo acaba antes do pé das portas: com ele dentro dela a fresta desce inclinada, e a quina da porta batia na soleira ao abrir. Só entre as rodas,
     porque o arco esconde a passagem para a quina das pontas */
  const yPeDasPortas = Math.min(...Object.values(E.portas).flat().map((p) => p[1]));
  const daSoleira = Math.min(v.fundo, 1.6 * (yPeDasPortas - A.ySoleira));
  const naQuina = lembrar((z) => mistura(daSoleira, v.fundo, suave((A.zD - A.zT) / 2 - 0.5 * A.raioDoArco, (A.zD - A.zT) / 2 + 0.5 * A.raioDoArco, Math.abs(z - zMeio))));
  const naFrente = lembrar((y) => mistura(v.cantoDaPonta, v.bordaDoCapo, suave(luzF.yDe, luzF.yAte, y)));
  const naTraseira = lembrar((y) => mistura(v.cantoDaPonta, v.bordaDoCapo * 0.7, suave(luzT.yDe, luzT.yAte + 40, y)));
  const maiorFaixa = Math.max(v.cantoDaPonta, v.bordaDoCapo, v.coluna) + sobra;
  const fundoAte = Math.max(A.ySoleira, yPeF, yPeT);
  /* na traseira de uma face o canto entre ela e o lado é o mesmo no corpo e na cabine: largo no para-choque, ele se fecha por igual até o pé do vidro */
  const cantoDeTras = lembrar((y) => mistura(v.cantoDaPonta, v.coluna, suave(luzT.yDe - 60 * e, A.yBaseTampa, y)));
  const deTras = (s, y, z) => (-z - atras(s, y)) * umaFace.norma(y);
  /* a norma encurta a distância, e com o ponto para dentro da face isso a aproxima: o limite dela conta com a menor norma, a do alto da caixa */
  const normaMenor = umaFace ? umaFace.norma(Y_ATE) - 1e-3 : 1;
  const deTrasAte = (z) => { const d = -z - zDeTras; return d < 0 ? d * normaMenor : d; };
  function corpo(x, y, z) {
    const s = Math.abs(x);
    const naCaixa = s <= S_ATE && y >= Y_DE && y <= Y_ATE;
    let f = s - parede(y, z);
    if (!naCaixa || y - topoEmZ(z).nuncaAbaixoDe > f - v.cantoDeCima) f = maior(f, y - topo(s, z), v.cantoDeCima);
    if (!naCaixa || z - zDaFrente > f - maiorFaixa) f = maior(f, z - frente(s, y), naFrente(y));
    if (!naCaixa || deTrasAte(z) > f - maiorFaixa) f = umaFace ? maior(f, deTras(s, y, z), cantoDeTras(y)) : maior(f, -z - atras(s, y), naTraseira(y));
    return fundoAte - y > f - v.fundo - sobra ? maior(f, fundo(z) - y, naQuina(z)) : f;
  }

  /* ---------------------------------------------------------------- a cabine: o teto, os dois vidros e os lados que se fecham */
  const [[xEb, yEb], [xEt, yEt]] = E.estufa;
  const [zPico] = E.pico;
  const [zTf, zTt] = [E.topoD[0], E.topoT[0]];
  const firme = raiosDoTeto({ comprimento: zTf - zTt, xEt, altura: yEt - yEb, noParaBrisa: viraEm(pe, E.topoD), noVidroTraseiro: viraEm(peT, E.topoT), noLado: Math.PI / 2 - Math.atan2(xEb - xEt, yEt - yEb), semTampa, paredeEmPe: daCacamba });
  const teto = (s, z) => {
    const d = z > zPico ? (z - zPico) / (zTf - zPico) : (zPico - z) / (zPico - zTt);
    return A.altura - firme.aoLongo * Math.min(d, 1.6) ** 2 - firme.deTraves * (s / xEt) ** 2;
  };
  /* a parede no ombro e a inclinação dela ali, em cada z */
  const ladoEmZ = lembrarFicha((z) => {
    const noOmbro = paredeEm(yOmbroAlto, z);
    const desce = (noOmbro - paredeEm(yOmbroAlto - 1, z)) * hJanela;
    const fecha = v.plantaDaCabine * (z > zPico ? pot((z - zPico) / (pe[0] - zPico), 2.4) : 1.35 * pot((zPico - z) / (zPico - peT[0]), 2.4));
    return { t: z, noOmbro, desce, arqueia: xAlto - fecha - noOmbro - desce };
  });
  const ladoDaCabine = (y, z) => {
    /* abaixo do ombro a cabine é a própria parede, e logo entra para dentro do corpo, onde o pé dela não aparece */
    if (y <= yOmbroAlto) return parede(y, z) - 90 * e * suave(yOmbroAlto - 70 * e, yOmbroAlto - 200 * e, y);
    /* a janela sai do ombro na inclinação da chapa e se arqueia até a borda do teto */
    const w = (y - yOmbroAlto) / hJanela;
    const { noOmbro, desce, arqueia } = ladoEmZ(z);
    return noOmbro + desce * w + arqueia * w * w;
  };
  /* o plano de um vidro deitado, com a flecha dele no lado e a curva em planta: no meio ele avança um terço dela, e nas colunas recua o resto */
  const vidroEmPlanta = lembrar((s) => v.vidro * (0.3 - (s / xEb) ** 2.2));
  const vidroAte = v.vidro * ((S_ATE / xEb) ** 2.2 - 0.3) + v.flechaDoVidro + sobra;
  const rampa = (baixo, alto, q, faixa) => {
    const L = Math.hypot(alto[0] - baixo[0], alto[1] - baixo[1]);
    const n = [(q * (alto[1] - baixo[1])) / L, (-q * (alto[0] - baixo[0])) / L];
    const u = [(alto[0] - baixo[0]) / L, (alto[1] - baixo[1]) / L];
    const fator = Math.min(1, (0.35 * L) / 280);
    /* o valor `f` com o vidro misturado nele */
    return (f, s, y, z) => {
      const reta = (z - baixo[0]) * n[0] + (y - baixo[1]) * n[1];
      if (s <= S_ATE && reta + fator * vidroAte + 1 <= f - faixa) return f;
      const t = limitar(((z - baixo[0]) * u[0] + (y - baixo[1]) * u[1]) / L, -0.2, 1.2);
      return maior(f, reta - fator * (v.flechaDoVidro * 4 * t * (1 - t) + vidroEmPlanta(s)), faixa);
    };
  };
  const comParaBrisa = rampa(pe, E.topoD, 1, firme.faixaDaFrente);
  const faixaDaFace = firme.faixaDeTras * (umaFace?.doTeto ?? 1);
  const naFace = (f, s, y, z) => (s <= S_ATE && y >= Y_DE && y <= Y_ATE && deTrasAte(z) <= f - faixaDaFace - sobra ? f : maior(f, deTras(s, y, z), faixaDaFace));
  const comVidroTraseiro = umaFace ? naFace : rampa(peT, E.topoT, -1, firme.faixaDeTras);
  const yDentro = A.ySoleira + 0.55 * (yOmbroAlto - A.ySoleira);
  const noLado = lembrar((y) => mistura(umaFace ? cantoDeTras(y) : v.coluna, firme.faixaDoLado, suave(yEb + 0.45 * (yEt - yEb), yEt, y)));
  /* o plano do vidro de trás segue até o pé da cabine, por dentro do corpo. Com a tampa curta ou o vidro muito deitado ele chegava à traseira, e até 130 mm de cabine
     saíam para fora dela, embaixo da tampa */
  const vazaAtras = !semTampa && peT[0] - ((E.topoT[0] - peT[0]) / (E.topoT[1] - peT[1])) * (peT[1] - yDentro) < luzT.zFace + v.atrasDaFace;
  function cabine(x, y, z) {
    const s = Math.abs(x);
    let f = comVidroTraseiro(comParaBrisa(y - teto(s, z), s, y, z), s, y, z);
    f = maior(f, s - ladoDaCabine(y, z), noLado(y));
    /* com a tampa curta a cabine acaba antes da face de trás, onde só o corpo aparece */
    if (vazaAtras && (!(s <= S_ATE && y >= Y_DE && y <= Y_ATE) || -z - zDeTras + v.atrasDaFace > f - v.atrasDaFace - sobra)) f = maior(f, -z - atras(s, y) + v.atrasDaFace, v.atrasDaFace);
    /* sem tampa atrás, o vidro acaba na face de trás do corpo, e abaixo da lanterna a da cabine entra nele a 0,6 por mm */
    if (semTampa && !umaFace) {
      const dela = -z + 6 + 0.6 * pot(luzT.yAte - y, 1);
      if (!(s <= S_ATE && y >= Y_DE) || dela - zDeTras > f - 60 * e - sobra) f = maior(f, -z - atras(s, Math.min(y, luzT.yAte)) + 6 + 0.6 * pot(luzT.yAte - y, 1), 60 * e);
    }
    return Math.max(f, yDentro - y);
  }
  /* o encontro da cabine com o corpo: justo sob as janelas e aberto no pé da coluna de trás. No lado as duas chapas são a mesma parede, e
     misturá-las ali faria um calombo: a mistura só vale dela para dentro */
  const zFimDasJanelas = Math.min(...Object.values(E.janelas).flat().map((p) => p[0]));
  const uniaoDeTodos = (z) => mistura(v.uniao, v.uniaoAtras, suave(zFimDasJanelas + 30, Math.min(zFimDasJanelas - 80, peT[0]), z));
  /* na traseira de uma face as duas chapas são a mesma, e misturá-las faria um calombo de um sexto da faixa: ali vale a que está mais para fora */
  const uniaoEm = lembrar((z) => (umaFace ? uniaoDeTodos(z) * suave(luzT.zFace + 100, luzT.zFace + 400, z) : uniaoDeTodos(z)));
  const carro = (x, y, z) => {
    /* longe do encontro só uma das duas conta: nenhuma fica abaixo da parede dela mais fácil de ler */
    const s = Math.abs(x);
    const uniao = uniaoEm(z);
    let a = 0;
    let b = 0;
    if (y < yOmbroAlto) { a = corpo(s, y, z); if (yDentro - y - a >= uniao) return a; b = cabine(s, y, z); } else { b = cabine(s, y, z); if (y - topoEmZ(z).nuncaAcimaDe - b >= uniao || y - topo(s, z) - b >= uniao) return b; a = corpo(s, y, z); }
    if (Math.abs(a - b) >= uniao) return Math.min(a, b);
    const k = uniao * suave(4 * e, 44 * e, parede(y, z) - s);
    return k < 1e-3 ? Math.min(a, b) : menor(a, b, k);
  };

  /* a largura pedida: a parede cresce ou encolhe por igual até o ponto mais largo dar a meia largura */
  let largura = 0;
  for (let z = luzT.zFace; z <= luzF.zFace; z += 10) for (let y = A.ySoleira; y <= yOmbroAlto; y += 5) if (rodas.every((c) => Math.hypot(z - c, y - A.R) >= A.raioDoArco)) largura = Math.max(largura, parede(y, z));
  const alarga = M - largura;
  const naLargura = (f) => (x, y, z) => { const s = Math.abs(x); return f(s - alarga * suave(0.35 * M, 0.8 * M, s), y, z); };
  return {
    E, e, M, carro: naLargura(carro), corpo: naLargura(corpo), cabine: naLargura(cabine), yLinha, topo, ladoDaCabine, semTampa, umaFace: Boolean(umaFace), firme, largoDoArco,
    /* a caixa de cada forma, para a malha sair dela */
    limites: { x: M + 30, y: [Math.min(A.ySoleira, yPeF) - 40, A.altura + 60], z: [Math.min(E.paraChoques.traseiro.zAte, luzT.zFace) - 60, Math.max(E.paraChoques.dianteiro.zAte, luzF.zFace) + 60] },
    limitesDaCabine: { x: xEb + 60, y: [yDentro - 40, A.altura + 60], z: [Math.min(peT[0], zTt) - 260, pe[0] + 420] },
  };
}

/** O gradiente do campo num ponto, por diferenças de `h` para cada lado. */
const gradiente = (f, [x, y, z], h) => [(f(x + h, y, z) - f(x - h, y, z)) / (2 * h), (f(x, y + h, z) - f(x, y - h, z)) / (2 * h), (f(x, y, z + h) - f(x, y, z - h)) / (2 * h)];
/** A normal de uma forma num ponto, para fora. */
export function normal(f, p, h = 0.5) {
  const g = gradiente(f, p, h);
  const L = Math.hypot(g[0], g[1], g[2]) || 1;
  return [g[0] / L, g[1] / L, g[2] / L];
}
/** Leva um ponto perto da chapa até ela, pela normal. `lido` é `[p, gradiente, valor]` do campo em `p`, de quem já o leu com `h` de 0,5. */
export function pousar(f, p, nivel = 0, lido = null) {
  let q = p;
  for (let i = 0; i < 6; i += 1) {
    const g = i || !lido ? gradiente(f, q, 0.5) : lido[1];
    const g2 = g[0] ** 2 + g[1] ** 2 + g[2] ** 2;
    if (g2 < 1e-6) return q;
    const d = ((i || !lido ? f(q[0], q[1], q[2]) : lido[2]) - nivel) / Math.max(g2, 0.2);
    q = [q[0] - g[0] * d, q[1] - g[1] * d, q[2] - g[2] * d];
    if (Math.abs(d) < 1e-3) break;
  }
  return q;
}
/** O primeiro ponto da chapa no caminho de `de` até `ate`, ou `null` quando ele não a cruza. */
export function noCaminho(f, de, ate, nivel = 0, passos = 60) {
  const em = (t) => [0, 1, 2].map((c) => de[c] + (ate[c] - de[c]) * t);
  const g = (t) => f(de[0] + (ate[0] - de[0]) * t, de[1] + (ate[1] - de[1]) * t, de[2] + (ate[2] - de[2]) * t) - nivel;
  /* até onde vale fechar o intervalo: um décimo de milésimo de milímetro */
  const fino = 1e-4 / Math.hypot(...de.map((c, k) => ate[k] - c));
  let [a, ga] = [0, g(0)];
  if (ga <= 0) return em(0);
  for (let i = 1; i <= passos; i += 1) {
    const b = i / passos;
    const gb = g(b);
    if (gb > 0) { [a, ga] = [b, gb]; continue; }
    /* a regra falsa com o peso da ponta parada pela metade (Illinois): poucas leituras até o cruzamento */
    let [p, q, gp, gq, lado] = [a, b, ga, gb, 0];
    for (let k = 0; k < 40 && q - p > fino; k += 1) {
      const m = Math.min(q - 0.2 * fino, Math.max(p + 0.2 * fino, (p * gq - q * gp) / (gq - gp)));
      const gm = g(m);
      if (gm <= 0) { q = m; gq = gm; if (lado === -1) gp /= 2; lado = -1; } else { p = m; gp = gm; if (lado === 1) gq /= 2; lado = 1; }
      if (Math.abs(gm) < 1e-5) return em(m);
    }
    return em(q);
  }
  return null;
}
