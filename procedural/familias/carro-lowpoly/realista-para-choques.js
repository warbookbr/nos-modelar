/* realista-para-choques.js — as construções `portas` e `interior` do carro realista: o para-choque da frente e o de trás saem da lataria pronta, pela linha que o carro já
   tem embaixo dos faróis e das lanternas. O da frente é o que está à frente do arco da roda e abaixo da linha; o de trás, o que está atrás do arco. A linha corta o ombro do
   arco na horizontal, e a parte de baixo dele vai com o para-choque. Fora da fresta nada muda: a peça e a carroceria são pedaços da mesma chapa.

   Da chapa para dentro, em mm: a peça é uma casca de 12,5, a fresta tem 20 de fundo e, atrás dela, a carroceria tem uma aba escura a 15,5, embaixo da linha e em volta do
   arco. Entre as abas a carroceria fica oca até o bloco da ponta, de paredes em pé, e uma travessa que nasce nele segura a peça. Por baixo a casca volta até o bloco e acaba nele com a
   mesma fresta. A entrada de ar é uma caixa da peça, com as barras e a moldura, e a placa que encosta nela leva um reforço atrás. O escapamento sai do bloco, que é da
   carroceria. A peça sai para a frente, ou para trás, sem atravessar nada.

   Medidas em mm; [x lateral, y altura, z comprimento], frente em +z. Função pura e determinística. */
import { noCaminho } from './realista-campo.js';
import { circulo, recuar } from './realista-contornos.js';
import { LARGURA_DA_FRESTA } from './realista-portas.js';
import { caixa, correr, enxugar, osDois, porSecoes, prisma, semLascas, unir } from './realista-solidos.js';

/** A grossura da casca, a fundura da aba e a da fresta. */
export const DO_PARA_CHOQUE = Object.freeze({ casca: 12.5, aba: 15.5, fresta: 20 });
/* a lâmina que reparte a chapa corre no meio da fresta: a meia largura e o fundo dela, que passa da aba e não chega ao da fresta */
const LAMINA = Object.freeze({ meia: 0.5, funda: 18.5 });
/* até onde a chapa se reparte acima da linha, e o quanto o oco fica abaixo dela; na picape o piso da caçamba também o limita */
const [ACIMA, ABAIXO, DO_PISO] = [26, 40, 22];
/* o quanto o bloco fica para dentro da chapa, medida perto do fundo do carro, e a altura dessa medida */
const [DO_BLOCO, PERTO_DO_FUNDO] = [75, 26];
/* a aba em volta do arco, e o quanto a fresta entra no vão da roda, para cortar também a borda virada dele */
const [NO_ARCO, ENTRA_NO_ARCO] = [28, 12];
/* a travessa: a meia altura, a parte da meia largura que ela ocupa e o quanto ela entra na casca */
const TRAVESSA = Object.freeze({ meia: 42, larga: 0.6, entra: 0.15 });
/* a folga entre um reforço da peça e o bloco */
const DO_REFORCO = 8;
const cor = (material, liso = 30) => (liso ? { material, liso } : { material });

/** As duas divisas: `{ dianteiro, traseiro }`, cada uma com `q`, 1 na frente e -1 atrás, o centro `zc` da roda, a altura `y` da linha, a do `fundo` do carro na ponta, e o caminho
    `linha` na chapa, da direita para a esquerda, que entra no vão das duas rodas. */
export function divisasDosParaChoques(E, C, [yFrente, yTras], passo) {
  const { A } = E;
  return Object.fromEntries([['dianteiro', 1, A.zD, yFrente, E.linhaFrente[0][1]], ['traseiro', -1, A.zT, yTras, E.linhaTraseira.at(-1)[1]]].map(([nome, q, zc, y, fundo]) => {
    const meia = [];
    for (let g = 0; g <= Math.PI / 2; g += passo / 900) { const p = noCaminho(C.corpo, [2600 * Math.sin(g), y, zc + q * 2600 * Math.cos(g)], [0, y, zc], 0, 200); if (p && Math.hypot(p[2] - zc, y - A.R) > A.raioDoArco + 5) meia.push(p); }
    for (const r of [A.raioDoArco, A.raioDoArco - ENTRA_NO_ARCO]) { const z = zc + q * Math.sqrt(r ** 2 - (y - A.R) ** 2); meia.push(noCaminho(C.corpo, [A.meiaLargura + 80, y, z], [0, y, z])); }
    return [nome, { q, zc, y, fundo, linha: [...meia.slice(1).reverse().map(([x, h, z]) => [-x, h, z]), ...meia] }];
  }));
}

/** A fresta de uma divisa, com o `perfil` das outras frestas do carro e o fundo desta. */
export const frestaDaDivisa = ({ linha }, C, perfil) => correr(enxugar(linha, C.carro), C.carro, perfil, cor('bolsao'));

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
    const lamina = correr(enxugar(d.linha, C.carro), C.carro, [[-LAMINA.meia, -LAMINA.funda], [LAMINA.meia, -LAMINA.funda], [LAMINA.meia, 9], [-LAMINA.meia, 9]], cor('bolsao'));
    /* a chapa abaixo da linha, da pele para dentro até a aba: a lâmina e o vão da roda a soltam da que fica em cima */
    const embaixo = fora.comum(caixa([-X - 60, X + 60], [-60, y + ACIMA], zs(zc, longe), cor('bolsao', 0))).menos(aba).menos(doArco(A.raioDoArco - ENTRA_NO_ARCO + 3, 'bolsao')).menos(lamina).pedacos().reduce((a, b) => (b.caixa().min[1] < a.caixa().min[1] ? b : a));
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
    const vao = aba.comum(caixa([-X - 60, X + 60], [-60, teto], zs(zc, longe), cor('bolsao', 0))).menos(doArco(A.raioDoArco + NO_ARCO, 'mascara')).mais(embaixo).menos(bloco);
    const emVolta = daPeca.length ? unir(daPeca.map((r) => r.m)) : null;
    /* a travessa encosta por trás na casca e no que a reforça, entre a entrada de ar e o teto do oco */
    const livre = [Math.max(fundo, ...daPeca.filter((r) => r.entra).map(({ m }) => m.caixa().max[1])) + DO_REFORCO + 2, teto - DO_REFORCO];
    const [yT, meia] = [(livre[0] + livre[1]) / 2, Math.min(TRAVESSA.meia, (livre[1] - livre[0]) / 2)];
    const travessa = chapaA(DO_PARA_CHOQUE.casca, 'aro', 2).andar([0, 0, q * TRAVESSA.entra]).comum(caixa([-TRAVESSA.larga * X, TRAVESSA.larga * X], [yT - meia, yT + meia], zs(zc, longe), cor('aro', 0)));
    vaos.push(vao.menos(emVolta ? travessa.menos(emVolta) : travessa));
    let peca = lataria.comum(embaixo).menos(casca).menos(blocoFolgado);
    if (emVolta) peca = peca.mais(lataria.comum(emVolta));
    pecas[nome] = semLascas(peca);
  }
  return { carroceria: semLascas(lataria.menos(unir(vaos))), pecas };
}
