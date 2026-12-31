/* realista-para-choques.js — as construções `portas` e `interior` do carro realista: o para-choque da frente e o de trás saem da lataria pronta, pela linha que o carro já
   tem embaixo dos faróis e das lanternas. O da frente é o que está à frente do arco da roda e abaixo da linha; o de trás, o que está atrás do arco. A linha corta o ombro do
   arco na horizontal, e a parte de baixo dele vai com o para-choque. Fora da fresta nada muda: a peça e a carroceria são pedaços da mesma chapa.

   Da chapa para dentro, em mm: a peça é uma casca de 12,5, e a carroceria tem uma aba escura a 15,5, no fundo da fresta, embaixo da linha e em volta do
   arco. Entre as abas a carroceria fica oca até o bloco da ponta, de paredes em pé, e uma travessa reta que nasce nele segura a peça, por dois apoios dela. Por baixo a casca volta até o bloco e acaba nele com a
   mesma fresta. A entrada de ar é uma caixa da peça, com as barras e a moldura, e a placa que encosta nela leva um reforço atrás. O escapamento sai do bloco, que é da
   carroceria. A peça sai para a frente, ou para trás, sem atravessar nada.

   Medidas em mm; [x lateral, y altura, z comprimento], frente em +z. Função pura e determinística. */
import { noCaminho, normal } from './realista-campo.js';
import { circulo, recuar } from './realista-contornos.js';
import { LARGURA_DA_FRESTA } from './realista-portas.js';
import { caixa, enxugar, osDois, porSecoes, prisma, semLascas, unir } from './realista-solidos.js';

/** A grossura da casca e a fundura da aba. */
export const DO_PARA_CHOQUE = Object.freeze({ casca: 12.5, aba: 15.5 });
/* a lâmina que reparte a chapa corre no meio da fresta: a meia largura dela, o quanto passa da aba e o quanto a fresta passa dela. Onde a chapa é côncava, como em cima do
   para-choque do SUV, o nível do campo fica mais longe dela do que diz, e por isso a aba se mede pela normal, ponto a ponto da linha */
const LAMINA = Object.freeze({ meia: 0.5, passa: 3, daFresta: 1.5 });
/* até onde a chapa se reparte acima da linha, e o quanto o oco fica abaixo dela; na picape o piso da caçamba também o limita */
const [ACIMA, ABAIXO, DO_PISO] = [26, 40, 22];
/* a chapa de 5 mm para fora, que fecha por fora a parte que se reparte, só vale nesta faixa abaixo da linha: numa variação do sedã grande ela dobrava embaixo do carro, e a peça
   saía com dois furos de 30 mm */
const NA_FAIXA = 30;
/* o quanto o bloco fica para dentro da chapa, medida perto do fundo do carro, e a altura dessa medida */
const [DO_BLOCO, PERTO_DO_FUNDO] = [75, 26];
/* a aba em volta do arco, e o quanto a fresta entra no vão da roda, para cortar também a borda virada dele */
const [NO_ARCO, ENTRA_NO_ARCO] = [28, 12];
/* a linha segue mais isto dentro do vão da roda: em cima do ombro o corte se inclina com a chapa, e no fundo dele a ponta ficava antes do vão */
const PASSA_DO_ARCO = 24;
/* o quanto a linha fica abaixo do alto do vão da roda, no mínimo: mais alta ela não cortaria a borda dele, e a peça não se soltaria */
const ABAIXO_DO_ARCO = 22;
/** A altura da divisa de um para-choque, dada a da linha que o carro já tem ali. */
export const alturaDaDivisa = (A, y) => Math.min(y, A.R + A.raioDoArco - ABAIXO_DO_ARCO);
/* a travessa é uma barra reta, de face plana, `antes` mm atrás da casca no lugar em que ela mais recua: a meia altura e a parte da meia largura dela, e os dois apoios da casca que encostam
   nela. O contato é entre duas faces planas, e por isso não depende de quantos triângulos a casca perde */
const TRAVESSA = Object.freeze({ meia: 42, larga: 0.6, antes: 6, apoio: [0.34, 0.5], borda: 8 });
/* a folga entre um reforço da peça e o bloco, e entre o reforço da placa e a carroceria acima do oco */
const [DO_REFORCO, DA_PLACA] = [8, 3];
/* o passo dos pontos da linha, em mm, e a distância em que a direção do corte se tira da média das normais: a beira do ombro do arco vira 60 graus em 30 mm, e um corte que a
   seguisse ponto a ponto se cruzava antes de chegar à aba */
const [PASSO_DA_LINHA, NA_MEDIA] = [5, 70];
/* o quanto a direção do corte vira, no máximo, de uma seção à outra */
const TORCE = Math.cos((2 * Math.PI) / 180);
const cor = (material, liso = 30) => (liso ? { material, liso } : { material });

/** As duas divisas: `{ dianteiro, traseiro }`, cada uma com `q`, 1 na frente e -1 atrás, o centro `zc` da roda, a altura `y` da linha, a do `fundo` do carro na ponta, a fundura `funda` em que a chapa se reparte, e o caminho
    `linha` na chapa, da direita para a esquerda, que entra no vão das duas rodas. */
export function divisasDosParaChoques(E, C, alturas) {
  const { A } = E;
  const [yFrente, yTras] = alturas.map((y) => alturaDaDivisa(A, y));
  return Object.fromEntries([['dianteiro', 1, A.zD, yFrente, E.linhaFrente[0][1]], ['traseiro', -1, A.zT, yTras, E.linhaTraseira.at(-1)[1]]].map(([nome, q, zc, y, fundo]) => {
    const meia = [];
    for (let g = 0; g <= Math.PI / 2; g += PASSO_DA_LINHA / 900) { const p = noCaminho(C.corpo, [2600 * Math.sin(g), y, zc + q * 2600 * Math.cos(g)], [0, y, zc], 0, 200); if (p && Math.hypot(p[2] - zc, y - A.R) > A.raioDoArco + 3) meia.push(p); }
    const naChapa = meia.length;
    for (const [r, passa] of [[A.raioDoArco, 0], [A.raioDoArco - ENTRA_NO_ARCO, 0], [A.raioDoArco - ENTRA_NO_ARCO, PASSA_DO_ARCO]]) { const z = zc + q * (Math.sqrt(r ** 2 - (y - A.R) ** 2) - passa); meia.push(noCaminho(C.corpo, [A.meiaLargura + 80, y, z], [0, y, z])); }
    const doOutroLado = ([x, h, z]) => [-x, h, z];
    const linha = [...meia.slice(1).reverse().map(doOutroLado), ...meia];
    /* a direção do corte em cada ponto, e a fundura da aba nela. Dentro do vão da roda não há chapa, e vale a do último ponto dela: com outra o corte torcia ali e deixava
       uma língua de chapa na borda do arco */
    const normais = linha.map((p) => normal(C.carro, p, 1));
    const fim = meia[naChapa - 1];
    const semChapa = new Map(meia.slice(naChapa).flatMap((p) => [[p, fim], [linha[linha.length - 1 - linha.indexOf(p)], doOutroLado(fim)]]));
    const direcaoEm = (p) => {
      const soma = [0, 0, 0];
      linha.forEach((o, i) => { if (semChapa.has(o)) return; const peso = 1 - Math.hypot(...o.map((v, k) => v - p[k])) / NA_MEDIA; if (peso > 0) normais[i].forEach((v, k) => { soma[k] += peso * v; }); });
      const L = Math.hypot(...soma);
      return soma.map((v) => v / L);
    };
    const direcoes = new Map(linha.map((p) => [p, direcaoEm(semChapa.get(p) ?? p)]));
    const ateAAba = (p) => { const n = direcoes.get(p); let d = DO_PARA_CHOQUE.aba; while (d < 40 && C.carro(...p.map((v, k) => v - d * n[k])) > -DO_PARA_CHOQUE.aba) d += 0.5; return d; };
    return [nome, { q, zc, y, fundo, linha, direcoes, funda: Math.max(...meia.map(ateAAba)) + LAMINA.passa }];
  }));
}
/* a seção `perfil`, em [de través, para fora], ao longo de uma divisa */
function aoLongo({ linha, direcoes }, C, perfil) {
  /* a seção torce com a direção do corte, e duas longe uma da outra deixavam a fresta 0,9 mm mais estreita de um lado do carro e 0,7 mais larga do outro */
  const ficam = new Set(enxugar(linha, C.carro));
  let ultima = null;
  for (const p of linha) { const n = direcoes.get(p); if (ultima && n[0] * ultima[0] + n[1] * ultima[1] + n[2] * ultima[2] < TORCE) ficam.add(p); if (ficam.has(p)) ultima = n; }
  const caminho = linha.filter((p) => ficam.has(p));
  const n = caminho.length;
  return porSecoes(caminho.map((p, i) => {
    const [a, b] = [caminho[Math.max(0, i - 1)], caminho[Math.min(n - 1, i + 1)]];
    const T = b.map((v, k) => v - a[k]);
    const N = direcoes.get(p);
    const B = [T[1] * N[2] - T[2] * N[1], T[2] * N[0] - T[0] * N[2], T[0] * N[1] - T[1] * N[0]];
    const L = Math.hypot(...B);
    return perfil.map(([de, para]) => p.map((v, k) => v + (B[k] / L) * de + N[k] * para));
  }), cor('bolsao'));
}

/** A fresta de uma divisa, com o `perfil` das outras frestas do carro e a fundura desta. */
export const frestaDaDivisa = (divisa, C, perfil) => { const fundo = Math.min(...perfil.map((p) => p[1])); return aoLongo(divisa, C, perfil.map(([a, b]) => [a, b === fundo ? -divisa.funda - LAMINA.daFresta : b])); };

/** Separa os dois para-choques da `lataria`, já com a fresta das `divisas`. `chapaA(d, material, fino)` é a chapa `d` mm para dentro; `reforcos`, por nome, os sólidos que a peça ganha por
    trás, `{ m, entra }`, com `entra` em quem empurra o bloco. Devolve `{ carroceria, pecas: { dianteiro, traseiro } }`. */
export function separarParaChoques({ lataria, divisas, E, C, chapaA, reforcos }) {
  const { A } = E;
  const X = A.meiaLargura;
  const [fora, casca, aba] = [chapaA(-5, 'bolsao', 4), chapaA(DO_PARA_CHOQUE.casca, 'mascara', 2), chapaA(DO_PARA_CHOQUE.aba, 'bolsao', 2)];
  const vaos = [];
  const pecas = {};
  for (const [nome, d] of Object.entries(divisas)) {
    const { q, zc, y, fundo } = d;
    const zs = (a, b) => [a, b].sort((s, t) => s - t);
    const longe = q * 6000;
    const doArco = (r, material) => unir(osDois(prisma('lado', circulo(r, 96).map(([a, b]) => [zc + a, A.R + b]), [0.5 * X, X + 90], cor(material, 20))));
    const lamina = aoLongo(d, C, [[-LAMINA.meia, -d.funda], [LAMINA.meia, -d.funda], [LAMINA.meia, 9], [-LAMINA.meia, 9]]);
    /* a chapa abaixo da linha, da pele para dentro até a aba: a lâmina e o vão da roda a soltam da que fica em cima */
    const ate = (h) => caixa([-X - 60, X + 60], [-60, h], zs(zc, longe), cor('bolsao', 0));
    const embaixo = fora.comum(ate(y + ACIMA)).mais(ate(y - NA_FAIXA)).menos(aba).menos(doArco(A.raioDoArco - ENTRA_NO_ARCO + 3, 'bolsao')).menos(lamina).pedacos().reduce((a, b) => (b.caixa().min[1] < a.caixa().min[1] ? b : a));
    if (embaixo.caixa().max[1] > y + ACIMA / 2) throw new Error(`carro realista: a chapa do para-choque ${nome} não se soltou da de cima na linha dele`);
    /* o bloco da ponta, em planta */
    const volta = [];
    for (let g = -90; g <= 90; g += 3) { const [s, c] = [Math.sin((g * Math.PI) / 180), Math.cos((g * Math.PI) / 180)]; const h = fundo + PERTO_DO_FUNDO; const p = noCaminho(C.corpo, [2600 * s, h, zc + q * 2600 * c], [0, h, zc], 0, 200); volta.push([p[0], p[2]]); }
    const planta = [...volta, [volta.at(-1)[0], zc - q * 200], [volta[0][0], zc - q * 200]];
    const emPe = (recuo, material) => { const pts = recuar(planta, recuo); return porSecoes([-60, y + ACIMA + 60].map((h) => pts.map(([x, z]) => [x, h, z])), cor(material)); };
    const daPeca = reforcos[nome] ?? [];
    /* onde um reforço vai mais fundo que o bloco, o bloco abre lugar */
    const lugar = (folga) => daPeca.filter((r) => r.entra).map(({ m }) => { const { min, max } = m.caixa(); return caixa([min[0] - folga, max[0] + folga], [-80, max[1] + folga], zs((q > 0 ? min[2] : max[2]) - q * folga, longe), cor('mascara', 0)); });
    const comLugar = (m, folga) => { const l = lugar(folga); return l.length ? m.menos(unir(l)) : m; };
    const bloco = comLugar(emPe(DO_BLOCO, 'mascara'), DO_REFORCO);
    const blocoFolgado = comLugar(emPe(DO_BLOCO - LARGURA_DA_FRESTA, 'bolsao'), DO_REFORCO - LARGURA_DA_FRESTA);
    const teto = Math.min(y - ABAIXO, q < 0 && E.cacamba ? E.cacamba.piso - DO_PISO : Infinity);
    /* a travessa fica entre a entrada de ar e o teto do oco */
    const livre = [Math.max(fundo, ...daPeca.filter((r) => r.entra).map(({ m }) => m.caixa().max[1])) + DO_REFORCO + 2, teto - DO_REFORCO];
    const [yT, meia] = [(livre[0] + livre[1]) / 2, Math.min(TRAVESSA.meia, (livre[1] - livre[0]) / 2)];
    const naCasca = (x, h) => noCaminho(C.corpo, [x, h, longe], [x, h, zc], -DO_PARA_CHOQUE.casca, 300)[2];
    const zT = q * Math.min(...[0, 0.5, 1].flatMap((t) => [yT - meia, yT, yT + meia].map((h) => q * naCasca(t * TRAVESSA.larga * X, h)))) - q * TRAVESSA.antes;
    const alturas = (d) => [yT - meia + d, yT + meia - d];
    const apoios = unir(osDois(caixa(TRAVESSA.apoio.map((t) => t * X), alturas(TRAVESSA.borda), zs(zT, longe), cor('mascara', 0))));
    const emVolta = unir([apoios, ...daPeca.map((r) => r.m)]);
    const travessa = caixa([-TRAVESSA.larga * X, TRAVESSA.larga * X], alturas(0), zs(zc, zT), cor('aro', 0));
    /* o oco vai até fora da chapa: se acabasse na aba, no mesmo lugar em que começa a parte de baixo dela, sobravam entre os dois folhas sem grossura */
    const oco = ate(teto).menos(doArco(A.raioDoArco + NO_ARCO, 'mascara'));
    /* a placa alta leva o reforço acima do teto do oco, e a carroceria abre lugar para ele */
    const daPlaca = daPeca.filter((r) => !r.entra).map(({ m }) => { const { min, max } = m.caixa(); return caixa([min[0] - DA_PLACA, max[0] + DA_PLACA], [min[1], Math.min(max[1] + DA_PLACA, y)], [min[2] - DA_PLACA, max[2] + DA_PLACA], cor('mascara', 0)); });
    vaos.push(unir([oco, embaixo, ...daPlaca]).menos(bloco).menos(daPeca.length ? travessa.menos(unir(daPeca.map((r) => r.m))) : travessa));
    const peca = lataria.comum(embaixo).menos(casca).menos(blocoFolgado);
    pecas[nome] = semLascas(peca.mais(lataria.comum(emVolta)));
  }
  return { carroceria: semLascas(lataria.menos(unir(vaos))), pecas };
}
