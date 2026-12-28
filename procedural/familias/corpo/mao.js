/* mao.js — a mão de dedos do corpo visto de perto, no formato de `tubos.js`: a palma acaba no anel das membranas, e o fim do braço se divide em quatro ramos, os dedos, que
   dividem com ela os pontos desse anel. O polegar segue sendo um tubo que sai da parede da palma. A versão de longe e o corpo em partes ficam com a mão fechada do corpo de base.
   Tudo é peso do osso da mão: os dedos não se movem sozinhos, e a posição deles é a da ficha. Os números de cada mão estão em `corpo-de-base.js`.
   O referencial é o da mão esquerda, em milímetro: `a` do punho para os dedos, `d` para as costas da mão e `f` para o lado do polegar, que é a frente do corpo. */
import { DESENHO_DA_MAO } from './corpo-de-base.js';

const { punho, palma, membrana, nos, dedos: DESENHO, falanges, vinco } = DESENHO_DA_MAO;
const R = Math.SQRT1_2, G = Math.PI / 180;
const lugar = ([a, d, f]) => [punho[0] + (a + d) * R, punho[1] + (d - a) * R, punho[2] + f];

/* os anéis e a ponta de um dedo. A região da mão engrossa e alarga o dedo por `k`, sem o encompridar, como nas outras regiões do corpo */
function dedo(nome, mao, k) {
  const m = mao.dedos[nome], { comeca, forma } = DESENHO[nome]; const abre = m.abre * G, lado = [-Math.sin(abre), 0, Math.cos(abre)];
  const adiante = (g) => [Math.cos(g) * Math.cos(abre), -Math.sin(g), Math.cos(g) * Math.sin(abre)], costas = (g) => [Math.sin(g) * Math.cos(abre), Math.cos(g), Math.sin(g) * Math.sin(abre)];
  const anda = (p, d, n) => p.map((x, e) => x + d[e] * n); const aneis = [];
  const volta = (c, g, meia) => { const D = costas(g); aneis.push(forma.map(([x, y]) => lugar(c.map((v, e) => v + k * meia * (x * lado[e] + 0.95 * y * D[e]))))); };
  let p = [comeca[0], comeca[1] * k, comeca[2] * k * mao.palma.larga], g = 0;
  const grossura = [mao.junta, mao.afunila * (1 + (mao.junta - 1) * 0.6)];
  for (let j = 0; ; j += 1) {
    const antes = g, d = adiante(g += m.dobra[j] * G), n = falanges[j] * m.longo;
    if (j) volta(p, (antes + g) / 2, m.largo * grossura[j - 1]);
    if (j === falanges.length - 1) { volta(anda(p, d, n * 0.66), g, m.largo * mao.ponta); return { aneis, ponta: lugar(anda(anda(p, d, n), costas(g), -1.2 * k)) }; }
    p = anda(p, d, n);
  }
}

/* o quanto a raiz do polegar engrossa com a região dele: na mão viva, mais que isto, ela atravessa a palma por dentro da janela de que o polegar sai. Dali em diante só o resto dele engrossa */
const RAIZ_MAIS_LARGA = 1.12;
/** O corpo de base com a mão de dedos. `k` é o fator da região da mão, e `kp`, o do polegar. A base que não tem os anéis da mão volta como veio. */
export function baseComDedos(base, mao, k = 1, kp = 1) {
  const braco = base.tubos.find((t) => t.id === 'braco'), polegar = base.tubos.find((t) => t.id === 'polegar'); const tem = (t, ...l) => t && l.every((p) => t.secoes.some((s) => s.ponto === p));
  if (!tem(braco, 'palma', 'base-dos-dedos', 'dedos') || !tem(polegar, 'raiz-do-polegar', 'meio-do-polegar', 'ponta-do-polegar')) return base;
  const { grossa, larga } = mao.palma;
  const daPalma = ({ largura, frente, tras, ...q }) => ({ ...q, largura: largura * grossa, frente: frente * larga, tras: tras * larga });
  const naMembrana = (em, [a, d, f]) => lugar([a, d * k * (0.5 + 0.5 * grossa) + (nos.includes(em) ? mao.nos : 0), f * k * larga]);
  const lados = Array.from({ length: braco.lados }, (_, i) => i), meios = Object.keys(membrana).map(Number).filter((x) => !Number.isInteger(x)).sort((x, y) => x - y);
  const fim = {
    anel: lados.map((i) => naMembrana(i, membrana[i])), meios: meios.map((em) => ({ em, ponto: naMembrana(em, membrana[em]) })),
    ramos: Object.keys(DESENHO).map((id) => ({ id, contorno: DESENHO[id].sai, ...dedo(id, mao, k), vinco })),
  };
  const p = mao.polegar, q = polegar.secoes.find((s) => s.ponto === 'raiz-do-polegar'), { eixo: _, ...reto } = q;
  const anel = (ponto, em, [largura, frente], resto = {}) => ({ ...reto, ponto, em, largura, frente, tras: frente, vinco, ...resto });
  /* a mão larga leva a ponta do polegar para fora, além do que a ficha já o afasta, senão ele encosta no indicador */
  const novoPolegar = {
    ...polegar, de: lugar(DESENHO_DA_MAO.polegar), ponta: lugar([p.ponta[0], p.ponta[1], p.ponta[2] + 40 * Math.max(0, k - 1)]),
    secoes: [anel('raiz-do-polegar', 0.27, p.raiz.map((x) => x * Math.min(1, RAIZ_MAIS_LARGA / kp)), { eixo: [0.25, -0.35, 1] }), anel('meio-do-polegar', 0.48, p.meio, { desloca: [p.dobra * 0.7, 0] }), anel('junta-do-polegar', 0.7, p.junta, { desloca: [p.dobra, 0] }), anel('ponta-do-polegar', 0.97, p.fim)],
  };
  return { ...base, tubos: base.tubos.map((t) => (t === polegar ? novoPolegar : t !== braco ? t : {
    ...t, fim, secoes: t.secoes.map((s) => (palma[s.ponto] ? { ...s, ...daPalma(palma[s.ponto]), vinco } : s)),
  })) };
}
/** O tubo que acaba num anel com ramos, sem os anéis de depois dele, que são os da mão fechada. */
export const ateOsRamos = (t) => (t.fim ? { ...t, secoes: t.secoes.slice(0, t.secoes.findIndex((s) => s.ponto === 'dedos') + 1) } : t);
/** A mão a meio caminho entre duas, número a número: é a que o molde da imagem abre, para o desenho esticar o mesmo tanto na viva e na garra. */
export const entreAsMaos = (a, b) => (typeof a === 'number' ? (a + b) / 2 : Array.isArray(a) ? a.map((x, k) => entreAsMaos(x, b[k])) : Object.fromEntries(Object.keys(a).map((k) => [k, entreAsMaos(a[k], b[k])])));
