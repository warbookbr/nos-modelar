/* campo.mjs — a chapa curva escrita como função do esqueleto da família (ensaio de desenho, nada daqui entra no produto).

   A lataria de hoje é a interseção de três contornos retos: o do lado, o da planta e o da frente. Aqui cada contorno vira uma superfície
   curva que sai das mesmas medidas (`E`): a parede do lado diz a meia largura em cada altura e comprimento, a de cima diz a altura do capô,
   da tampa e do teto, e as de ponta dizem onde a frente e a traseira acabam. O carro é a interseção delas com os cantos arredondados, e a
   cabine se soma ao corpo do mesmo jeito. O resultado é uma função `f(x, y, z)`, negativa dentro da chapa, que dá também a normal de cada
   ponto. Medidas em mm; [x lateral, y altura, z comprimento], frente em +z. Função pura e determinística.

   As misturas são cúbicas de suporte limitado: fora da faixa `k` a superfície é exatamente a das medidas, e a curvatura não salta nela. */
const limitar = (t, a = 0, b = 1) => Math.min(b, Math.max(a, t));
export const suave = (a, b, t) => { const u = limitar((t - a) / (b - a)); return u * u * u * (u * (6 * u - 15) + 10); };
/** O maior e o menor de dois valores com a passagem arredondada na faixa `k`: numa quina de 90 graus o raio é perto de 0,57 k. */
export const maior = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + (h * h * h * k) / 6; };
export const menor = (a, b, k) => -maior(-a, -b, k);
const mistura = (a, b, t) => a + (b - a) * t;
const pot = (t, e) => (t > 0 ? t ** e : 0);

/* o que muda de uma versão para outra: quanto cada parede curva e o raio de cada canto, em mm no sedã de 1.650 de largura. As medidas de
   largura crescem com a largura do carro (`e`), e nenhuma depende de perfil */
const REALISTA_ANTES = {
  planta: 70, plantaAtras: 54, barriga: 20, inclina: 0.06, quinaDaCintura: 16, concavo: 10, soleira: 13, arco: 19, largoDoArco: 125,
  coroaDoCapo: 32, crista: 11, domo: 10, coroaDoTeto: 40, arcoDoTeto: 42, barrilDaCabine: 17, plantaDaCabine: 42, vidro: 56, flechaDoVidro: 14,
  pontaEmPlanta: 118, pontaDeitada: 40, cantoDeCima: 46, cantoDaPonta: 205, bordaDoCapo: 66, fundo: 60, tetoLado: 72, tetoVidro: 175, coluna: 48, uniao: 14, uniaoAtras: 120, paraChoqueNaChapa: true, cauda: 9,
};
/* `realistaAntes` é a chapa que a pessoa recusou, guardada para a comparação. Em `realista`, `ladoInteiro` faz o lado do carro numa curva só, da
   soleira ao alto da janela: `dobra` é o quanto a chapa cai da barriga à soleira, `arqueia`, o quanto a janela é abaulada, e `vinco`, a mudança de
   inclinação na linha de cintura. `tetoFirme` diz o teto em frações do perfil: a coroa ao longo pelo comprimento do teto, a de través pela meia
   largura dele, e os raios em que o teto vira vidro ou lado pela altura da cabine */
const REALISTA_DA_HASTE = {
  ...REALISTA_ANTES, ladoInteiro: true, dobra: 46, arqueia: 14, vinco: 0, largoDoArco: 105, uniaoAtras: 30, plantaDaCabine: 22, vidro: 40, flechaDoVidro: 5,
  tetoFirme: { coroaAoLongo: 0.011, coroaDeTraves: 0.028, raioNoParaBrisa: 0.18, raioNoVidroTraseiro: 0.18, raioNaPortaDeTras: 0.12, raioNoLado: 0.06 },
};
/* `realistaDaHaste` é a mesma chapa com o retrovisor de antes, na haste; `espelhoNaJanela` o põe no triângulo da janela da frente */
export const VERSOES = Object.freeze({
  suavizada: {
    planta: 46, plantaAtras: 34, barriga: 12, inclina: 0.02, quinaDaCintura: 26, concavo: 0, arco: 6, largoDoArco: 120,
    coroaDoCapo: 16, crista: 0, coroaDoTeto: 16, arcoDoTeto: 14, barrilDaCabine: 7, plantaDaCabine: 12, vidro: 22, flechaDoVidro: 6,
    pontaEmPlanta: 34, pontaDeitada: 14, cantoDeCima: 56, cantoDaPonta: 105, bordaDoCapo: 66, fundo: 40, tetoLado: 62, tetoVidro: 90, coluna: 48, uniao: 12, uniaoAtras: 16, paraChoqueNaChapa: false, cauda: 0,
  },
  intermediaria: {
    planta: 62, plantaAtras: 48, barriga: 16, inclina: 0.045, quinaDaCintura: 44, concavo: 5, arco: 16, largoDoArco: 135,
    coroaDoCapo: 34, crista: 6, coroaDoTeto: 34, arcoDoTeto: 34, barrilDaCabine: 15, plantaDaCabine: 34, vidro: 46, flechaDoVidro: 12,
    pontaEmPlanta: 92, pontaDeitada: 34, cantoDeCima: 74, cantoDaPonta: 215, bordaDoCapo: 120, fundo: 70, tetoLado: 96, tetoVidro: 170, coluna: 62, uniao: 14, uniaoAtras: 60, paraChoqueNaChapa: false, cauda: 0,
  },
  realistaAntes: REALISTA_ANTES,
  realistaDaHaste: REALISTA_DA_HASTE,
  realista: { ...REALISTA_DA_HASTE, espelhoNaJanela: true },
});

/* o quanto a direção vira do teto para um vidro que sobe de `baixo` a `alto` */
const viraEm = (baixo, alto) => Math.atan2(alto[1] - baixo[1], Math.abs(alto[0] - baixo[0]));
/* a faixa de mistura que dá o raio pedido no meio do canto, para duas faces que viram `giro` de uma para a outra */
const faixaDoRaio = (raio, giro) => (raio * 4 * Math.sin(giro / 2) ** 2) / Math.cos(giro / 2);
/** A coroa e os raios do teto em mm, a partir das medidas do perfil. */
export function raiosDoTeto(t, { comprimento, xEt, altura, noParaBrisa, noVidroTraseiro, noLado, semTampa }) {
  const [frente, atras, lado] = [t.raioNoParaBrisa * altura, (semTampa ? t.raioNaPortaDeTras : t.raioNoVidroTraseiro) * altura, t.raioNoLado * altura];
  return {
    aoLongo: t.coroaAoLongo * comprimento, deTraves: t.coroaDeTraves * xEt, frente, atras, lado,
    faixaDaFrente: faixaDoRaio(frente, noParaBrisa), faixaDeTras: faixaDoRaio(atras, noVidroTraseiro), faixaDoLado: faixaDoRaio(lado, noLado),
  };
}

/** O campo do carro: `{ carro, cabine, corpo, paraChoque, ... }`, com as funções das paredes e as linhas que as peças seguem. */
export function campoDoCarro(E, V) {
  const { A } = E;
  const M = A.meiaLargura;
  const e = M / 825;
  const v = Object.fromEntries(Object.entries(V).map(([k, x]) => [k, typeof x === 'number' && k !== 'inclina' && k !== 'vinco' ? x * e : x]));
  const luzF = E.luzes.frente;
  const luzT = E.luzes.traseira;
  const yFarol = luzF.pecas.find((p) => !p.centro).y;
  const yLanterna = luzT.pecas.find((p) => !p.centro).y;
  const [, , , [xOmbroAlto, yOmbroAlto]] = E.corpo;
  const [xSoleira, ySoleira] = E.corpo[0];

  /* ---------------------------------------------------------------- a parede do lado: a meia largura em cada (y, z) */
  /* a linha de cintura liga o alto do farol ao alto da lanterna, e nunca passa do ombro */
  const yCinturaF = Math.min(yFarol[1] + 26, yOmbroAlto - 85);
  const yCinturaT = Math.min(yLanterna[1] + 34, yOmbroAlto - 70);
  const yLinha = (z) => mistura(yCinturaT, yCinturaF, limitar((z - A.zT) / (A.zD - A.zT), -0.6, 1.6)) + 8 * e * (1 - ((2 * z - A.zT - A.zD) / (A.zD - A.zT)) ** 2);
  const [comecaF, comecaT] = [mistura(A.zD, A.zT, 0.28), mistura(A.zT, A.zD, 0.2)];
  const planta = (z) => M - v.planta * pot((z - comecaF) / (luzF.zFace - comecaF), 2.4) - v.plantaAtras * pot((comecaT - z) / (comecaT - luzT.zFace), 2.4);
  const [zMeio, meiaPorta] = [(A.zD + A.zT) / 2, (A.zD - A.zT) / 2 - A.raioDoArco];
  const yCavo = mistura(ySoleira, yCinturaT, 0.42);
  const rodas = [A.zD, A.zT];
  /* o volume do para-lama acaba antes da linha da porta, para ela correr só na parede */
  const atePorta = rodas.map((zc) => Math.min(Infinity, ...Object.values(E.portas).flat().filter(([z, y]) => y < A.R + 0.6 * A.raioDoArco && (zc > zMeio ? z > zMeio : z < zMeio)).map(([z, y]) => Math.hypot(z - zc, y - A.R) - A.raioDoArco)));
  const largoDoArco = atePorta.map((d) => (v.ladoInteiro ? Math.max(40 * e, Math.min(v.largoDoArco, 0.95 * d)) : v.largoDoArco));
  /* o lado inteiro: a barriga fica a 0,62 da altura da chapa. Dela para baixo a parede fecha até a soleira; para cima, cai o bastante para chegar
     ao pé da janela já na inclinação dela, e a janela segue dali. A curvatura nunca troca de lado */
  const [xAlto, yAltoDaEstufa] = E.estufa[1];
  const yBarriga = mistura(ySoleira, yOmbroAlto, 0.62);
  const [hCai, hJanela] = [yOmbroAlto - yBarriga, yAltoDaEstufa - yOmbroAlto];
  const caiAteOOmbro = v.ladoInteiro ? (M - xAlto - v.arqueia - v.vinco * (yOmbroAlto - yLinha(zMeio) + hJanela)) / (1 + (2 * hJanela) / hCai) : 0;
  const ladoInteiro = (y, z) => (y < yBarriga ? v.dobra * ((yBarriga - y) / (yBarriga - ySoleira)) ** 2 : caiAteOOmbro * ((y - yBarriga) / hCai) ** 2 + (v.vinco ? v.vinco * maior(y - yLinha(z), 0, 40 * e) : 0));
  function parede(y, z) {
    const yc = yLinha(z);
    if (v.ladoInteiro) return comParaLama(planta(z) - ladoInteiro(y, z), y, z);
    const t = (yc - y) / (yc - ySoleira);
    let baixo = v.inclina * (yc - y) + (M - xSoleira) * 0.35 * pot(t, 2) + v.barriga * pot(t, 2.6);
    if (v.concavo) {
      const naPorta = 1 - suave(meiaPorta * 0.55, meiaPorta * 1.25, Math.abs(z - zMeio));
      baixo += v.concavo * naPorta * Math.exp(-(((y - yCavo) / (95 * e)) ** 2));
      /* a soleira sai de novo embaixo do côncavo, com um vinco curto */
      if (v.soleira) baixo -= v.soleira * naPorta * suave(ySoleira + 150 * e, ySoleira + 95 * e, y);
    }
    const u = Math.max(0, (y - yc) / (yOmbroAlto - yc));
    const cai = (M - xOmbroAlto) * 0.92;
    const cima = (y > yc ? 0.62 * cai * u + 0.38 * cai * u * u : (0.62 * cai * (y - yc)) / (yOmbroAlto - yc));
    return comParaLama(planta(z) - maior(baixo, cima, v.quinaDaCintura), y, z);
  }
  function comParaLama(largura, y, z) {
    let X = largura;
    /* o para-lama sai da chapa em volta de cada roda, da borda do arco para fora */
    for (const [i, zc] of rodas.entries()) {
      const r = Math.hypot(z - zc, y - A.R) - A.raioDoArco;
      const borda = menor(planta(z) + v.arco * 1.1, M + ajuste.x, 14 * e) - v.arco * 2.4 * (Math.max(r, 0) / largoDoArco[i]) ** 2 - 0.5 * v.arco * (Math.max(r, 0) / largoDoArco[i]);
      X = maior(X, borda, 26 * e);
    }
    return X;
  }
  const ajuste = { x: 0 };

  /* ---------------------------------------------------------------- a parede de cima: a altura do capô e da tampa em cada (s, z) */
  const [nariz, quebra] = [E.linhaFrente.at(-2), E.linhaFrente.at(-1)];
  const pe = E.basePB;
  const peT = E.baseTampa;
  const cauda = E.linhaTraseira[0];
  const semTampa = peT[0] - luzT.zFace < 160;
  /* o arco que passa pelos três pontos do capô */
  const porTres = ([[a, fa], [b, fb], [c, fc]]) => (z) => (fa * (z - b) * (z - c)) / ((a - b) * (a - c)) + (fb * (z - a) * (z - c)) / ((b - a) * (b - c)) + (fc * (z - a) * (z - b)) / ((c - a) * (c - b));
  const doCapo = porTres([nariz, quebra, pe]);
  const inclinacaoNoPe = (doCapo(pe[0] + 1) - doCapo(pe[0] - 1)) / 2;
  const coroaAtras = 0.55 * v.coroaDoCapo;
  const daTampa = (z) => {
    const t = limitar((peT[0] - z) / (peT[0] - cauda[0]), -0.3, 1.2);
    return peT[1] + coroaAtras + (cauda[1] - peT[1]) * t + 5 * e * 4 * t * (1 - t) + v.cauda * pot((t - 0.55) / 0.45, 3);
  };
  const coroa = (z) => mistura(coroaAtras, v.coroaDoCapo, suave(zMeio - 400, zMeio + 400, z));
  /* debaixo da cabine o alto do corpo fica reto, na altura do ombro, e é ele que se vê ao pé das janelas */
  const noOmbro = (z) => yOmbroAlto + coroa(z);
  const meioDoTopo = (z) => {
    if (z >= pe[0]) return doCapo(z);
    const meio = mistura(pe[1] + inclinacaoNoPe * (z - pe[0]), noOmbro(z), suave(pe[0], pe[0] - 420 * e, z));
    return semTampa ? meio : mistura(meio, daTampa(z), suave(peT[0] + 260 * e, peT[0] - 20, z));
  };
  const topo = (s, z) => {
    const r = s / (xOmbroAlto * 0.985);
    let y = meioDoTopo(z) - coroa(z) * r ** 2.2;
    /* a crista do para-lama sobe do capô entre o farol e a coluna; entre as duas fica o vale do capô */
    if (v.crista) y += v.crista * Math.exp(-(((r - 0.83) / 0.13) ** 2)) * suave(pe[0] - 200, pe[0] + 200, z) * (1 - 0.4 * suave(A.zD, nariz[0], z));
    /* dois vincos leves no capô: o meio dele fica um pouco acima dos lados */
    if (v.domo) y += v.domo * suave(0.62, 0.5, r) * suave(pe[0] - 260, pe[0] + 60, z) * suave(nariz[0] + 10, nariz[0] - 420 * e, z);
    return y;
  };

  /* ---------------------------------------------------------------- as pontas: onde a frente e a traseira acabam em cada (s, y) */
  const ponta = (luz, pc, linha) => {
    const q = luz.sentido;
    const [z0, avanca] = [luz.zFace, Math.abs(pc.zAte - luz.zFace)];
    const yMeio = mistura(pc.yDe, pc.yAte, 0.8);
    const yAlto = luz.yAte;
    const fundoDaPonta = Math.min(...linha.map((p) => p[1]));
    const sobe = Math.max(50, 0.32 * (yAlto - pc.yAte));
    return (s, y) => {
      let d = v.pontaEmPlanta * (s / M) ** 2.6 + v.pontaDeitada * pot((y - yMeio) / (yAlto - yMeio), 1.8) + 44 * e * pot((pc.yDe - y) / (pc.yDe - fundoDaPonta), 1.6);
      if (v.paraChoqueNaChapa) d -= avanca * (1 - suave(pc.yAte - 20, pc.yAte + sobe, y)) * suave(fundoDaPonta - 40, pc.yDe + 6, y);
      return q * z0 - d;
    };
  };
  const frente = ponta(luzF, E.paraChoques.dianteiro, E.linhaFrente);
  const atras = ponta(luzT, E.paraChoques.traseiro, E.linhaTraseira);
  const [yPeF, yPeT] = [E.linhaFrente[0][1], E.linhaTraseira.at(-1)[1]];
  const fundo = (z) => A.ySoleira + (yPeF - A.ySoleira) * suave(A.zD - A.raioDoArco, luzF.zFace, z) + (yPeT - A.ySoleira) * suave(A.zT + A.raioDoArco, luzT.zFace, z);

  function corpo(x, y, z) {
    const s = Math.abs(x);
    let f = s - parede(y, z);
    f = maior(f, y - topo(s, z), v.cantoDeCima);
    const capoOuTampa = v.bordaDoCapo;
    f = maior(f, z - frente(s, y), mistura(v.cantoDaPonta, capoOuTampa, suave(luzF.yDe, luzF.yAte, y)));
    f = maior(f, -z - atras(s, y), mistura(v.cantoDaPonta, capoOuTampa * 0.7, suave(luzT.yDe, luzT.yAte + 40, y)));
    return maior(f, fundo(z) - y, v.fundo);
  }

  /* ---------------------------------------------------------------- a cabine: o teto, os dois vidros e os lados que se fecham */
  const [[xEb, yEb], [xEt, yEt]] = E.estufa;
  const [zPico] = E.pico;
  const [zTf, zTt] = [E.topoD[0], E.topoT[0]];
  const firme = v.tetoFirme && raiosDoTeto(v.tetoFirme, { comprimento: zTf - zTt, xEt, altura: yEt - yEb, noParaBrisa: viraEm(pe, E.topoD), noVidroTraseiro: viraEm(peT, E.topoT), noLado: Math.PI / 2 - Math.atan2(xEb - xEt, yEt - yEb), semTampa });
  const teto = (s, z) => {
    const d = z > zPico ? (z - zPico) / (zTf - zPico) : (zPico - z) / (zPico - zTt);
    if (firme) return A.altura - firme.aoLongo * Math.min(d, 1.6) ** 2 - firme.deTraves * (s / xEt) ** 2;
    return A.altura - v.arcoDoTeto * Math.min(d, 2.2) ** 2.2 - v.coroaDoTeto * (s / xEt) ** 2.2;
  };
  const ladoDaCabine = (y, z) => {
    const t = (y - yEb) / (yEt - yEb);
    /* abaixo do ombro a cabine é a própria parede, e logo entra para dentro do corpo, onde o pé dela não aparece */
    if (v.ladoInteiro && y <= yOmbroAlto) return parede(y, z) - 90 * e * suave(yOmbroAlto - 70 * e, yOmbroAlto - 200 * e, y);
    const u = z > zPico ? pot((z - zPico) / (pe[0] - zPico), 2.4) : 1.35 * pot((zPico - z) / (zPico - peT[0]), 2.4);
    if (v.ladoInteiro) {
      /* a janela sai do ombro na inclinação da chapa e se arqueia até a borda do teto */
      const w = (y - yOmbroAlto) / hJanela;
      const pe0 = parede(yOmbroAlto, z);
      const desce = (pe0 - parede(yOmbroAlto - 1, z)) * hJanela;
      return pe0 + desce * w + (xAlto - v.plantaDaCabine * u - pe0 - desce) * w * w;
    }
    /* abaixo da cintura a parede volta para dentro do corpo, e não aparece */
    return mistura(xEb, xEt, t) - 700 * e * pot(-t, 2) - 150 * e * pot(-t, 1.5) + v.barrilDaCabine * 4 * limitar(t, -0.1, 1) * (1 - limitar(t, -0.1, 1)) - v.plantaDaCabine * u;
  };
  /* o plano de um vidro deitado, com a flecha dele no lado e a curva em planta: no meio ele avança um terço dela, e nas colunas recua o resto */
  const rampa = (baixo, alto, q) => {
    const L = Math.hypot(alto[0] - baixo[0], alto[1] - baixo[1]);
    const n = [(q * (alto[1] - baixo[1])) / L, (-q * (alto[0] - baixo[0])) / L];
    const u = [(alto[0] - baixo[0]) / L, (alto[1] - baixo[1]) / L];
    const fator = Math.min(1, (0.35 * L) / 280);
    return (s, y, z) => {
      const t = limitar(((z - baixo[0]) * u[0] + (y - baixo[1]) * u[1]) / L, -0.2, 1.2);
      return (z - baixo[0]) * n[0] + (y - baixo[1]) * n[1] - fator * (v.flechaDoVidro * 4 * t * (1 - t) + v.vidro * (0.3 - (s / xEb) ** 2.2));
    };
  };
  const paraBrisa = rampa(pe, E.topoD, 1);
  const vidroTraseiro = rampa(peT, E.topoT, -1);
  const yDentro = A.ySoleira + 0.55 * (yOmbroAlto - A.ySoleira);
  function cabine(x, y, z) {
    const s = Math.abs(x);
    let f = maior(paraBrisa(s, y, z), y - teto(s, z), firme ? firme.faixaDaFrente : v.tetoVidro);
    f = maior(f, vidroTraseiro(s, y, z), firme ? firme.faixaDeTras : semTampa ? v.tetoVidro * 0.6 : v.tetoVidro);
    f = maior(f, s - ladoDaCabine(y, z), mistura(v.coluna, firme ? firme.faixaDoLado : v.tetoLado, suave(yEb + 0.45 * (yEt - yEb), yEt, y)));
    /* sem tampa atrás, o vidro acaba na face de trás do corpo */
    if (semTampa) f = maior(f, -z - atras(s, Math.min(y, luzT.yAte)) + 6 + 0.6 * pot(luzT.yAte - y, 1), 60 * e);
    return Math.max(f, yDentro - y);
  }
  /* o encontro da cabine com o corpo: justo sob as janelas e aberto no pé da coluna de trás */
  const zFimDasJanelas = Math.min(...Object.values(E.janelas).flat().map((p) => p[0]));
  const uniao = (z) => mistura(v.uniao, v.uniaoAtras, suave(zFimDasJanelas + 30, Math.min(zFimDasJanelas - 80, peT[0]), z));
  /* no lado inteiro as duas chapas são a mesma parede, e misturá-las ali faria um calombo: a mistura só vale dela para dentro */
  const mistas = (x, y, z) => (v.ladoInteiro ? uniao(z) * suave(4 * e, 44 * e, parede(y, z) - Math.abs(x)) : uniao(z));
  const carro = (x, y, z) => { const k = mistas(x, y, z); return k < 1e-3 ? Math.min(corpo(x, y, z), cabine(x, y, z)) : menor(corpo(x, y, z), cabine(x, y, z), k); };

  /* o para-choque solto das versões 1 e 2: a barra que segue a ponta e dobra para o lado */
  const paraChoque = (qual) => {
    const pc = E.paraChoques[qual];
    const [q, dePonta] = qual === 'dianteiro' ? [1, frente] : [-1, atras];
    const luz = q > 0 ? luzF : luzT;
    const yM = (pc.yDe + pc.yAte) / 2;
    const h = (pc.yAte - pc.yDe) / 2;
    const k = 26;
    return (x, y, z) => {
      const s = Math.abs(x);
      /* a cava da placa tira o meio da barra da frente, que é o ponto mais avançado dela; o comprimento se mede na borda da cava */
      const daPlaca = q > 0 ? Math.abs(dePonta(206, yM) - dePonta(0, yM)) : 0;
      const alem = Math.abs(pc.zAte - luz.zFace) + daPlaca;
      const u = (y - yM) / h;
      let f = maior(s - Math.min(parede(yM, z) + 9 * e, M - 0.5), q * z - (dePonta(s, yM) - (dePonta(0, yM) - q * luz.zFace) + alem) + 5 * e * u * u, v.cantoDaPonta);
      f = maior(f, Math.abs(y - yM) - h, k);
      return Math.max(f, q * (pc.zDe - z) - 150);
    };
  };

  /* a largura pedida: a parede cresce ou encolhe por igual até o ponto mais largo dar a meia largura */
  {
    let X = 0;
    for (let z = luzT.zFace; z <= luzF.zFace; z += 10) for (let y = A.ySoleira; y <= yOmbroAlto; y += 5) if (rodas.every((c) => Math.hypot(z - c, y - A.R) >= A.raioDoArco)) X = Math.max(X, parede(y, z));
    ajuste.alargou = M - X;
  }
  const alarga = ajuste.alargou;
  const naLargura = (f) => (x, y, z) => f(Math.abs(x) - alarga * suave(0.35 * M, 0.8 * M, Math.abs(x)), y, z);
  return {
    E, v, e, M, carro: naLargura(carro), corpo: naLargura(corpo), cabine: v.ladoInteiro ? naLargura(cabine) : cabine, paraChoque, yLinha, topo, meioDoTopo, ladoDaCabine, semTampa, alarga, firme, largoDoArco,
    /* a caixa e o miolo de cada forma, para a malha sair dela */
    limites: { x: M + 30, y: [Math.min(A.ySoleira, yPeF) - 40, A.altura + 60], z: [Math.min(E.paraChoques.traseiro.zAte, luzT.zFace) - 60, Math.max(E.paraChoques.dianteiro.zAte, luzF.zFace) + 60] },
    limitesDaCabine: { x: xEb + 60, y: [yDentro - 40, A.altura + 60], z: [Math.min(peT[0], zTt) - 260, pe[0] + 420] },
  };
}

/** A normal de uma forma num ponto, pela variação do campo, para fora. */
export function normal(f, [x, y, z], h = 0.5) {
  const n = [f(x + h, y, z) - f(x - h, y, z), f(x, y + h, z) - f(x, y - h, z), f(x, y, z + h) - f(x, y, z - h)];
  const L = Math.hypot(...n) || 1;
  return n.map((c) => c / L);
}
/** Leva um ponto perto da chapa até ela, pela normal. */
export function pousar(f, p, nivel = 0) {
  let q = p;
  for (let i = 0; i < 6; i += 1) {
    const h = 0.5;
    const [x, y, z] = q;
    const g = [f(x + h, y, z) - f(x - h, y, z), f(x, y + h, z) - f(x, y - h, z), f(x, y, z + h) - f(x, y, z - h)].map((c) => c / (2 * h));
    const g2 = g[0] ** 2 + g[1] ** 2 + g[2] ** 2;
    if (g2 < 1e-6) return q;
    const d = (f(x, y, z) - nivel) / Math.max(g2, 0.2);
    q = [x - g[0] * d, y - g[1] * d, z - g[2] * d];
    if (Math.abs(d) < 1e-4) break;
  }
  return q;
}
/** O primeiro ponto da chapa no caminho de `de` até `ate`, ou `null` quando ele não a cruza. */
export function noCaminho(f, de, ate, nivel = 0, passos = 60) {
  const em = (t) => [0, 1, 2].map((c) => de[c] + (ate[c] - de[c]) * t);
  const g = (t) => f(...em(t)) - nivel;
  let a = 0;
  for (let i = 1; i <= passos; i += 1) {
    const b = i / passos;
    if (g(b) <= 0) { let [p, q] = [a, b]; for (let k = 0; k < 40; k += 1) { const m = (p + q) / 2; if (g(m) <= 0) q = m; else p = m; } return em(q); }
    a = b;
  }
  return null;
}
