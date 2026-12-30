/* realista-contornos.js — os contornos que o carro realista desenha sobre a chapa, em [z, y] vistos de lado: as janelas, a faixa de vidro inteira, o
   triângulo do retrovisor e a linha de cada porta. Saem do esqueleto e valem para as três construções: a que risca a porta na chapa, a que a corta
   como peça e a que tem interior. Também estão aqui as contas de contorno que as peças usam. Medidas em mm. Função pura e determinística. */
import { guardada, secaoDe } from './realista-solidos.js';

const limitado = (t) => Math.min(1, Math.max(0, t));
export const entre = (a, b, t) => a + (b - a) * t;
/* a chapa que aparece no pé da janela, acima da cintura */
const PE_DA_JANELA = 10;
/* a menor distância da borda da frente da porta ao arco da roda, em mm */
const DO_PARA_LAMA = 62;
/** A distância da linha da porta à janela, em mm no sedã. */
const DA_PORTA_AO_VIDRO = 21;
/** O raio dos cantos do vão de uma janela do lado, em mm. */
export const CANTO_DA_JANELA = 46;
/* o raio da borda da frente da porta, ao pé da coluna, e a folga dela à ponta da janela, em mm. A curva corta o canto por dentro, e no carro de cintura baixa ou de
   para-brisa deitado ela passava por cima da ponta: a chapa entre as duas furava, e a fresta abria até 11 mm. Nele a ponta da janela recua até ter 8 mm, e a curva é
   mais larga: a de 260 trocava de sentido onde o lado encontra a cabine */
const [RAIO_DA_FRENTE, RAIO_SOBRE_A_PONTA, DA_PONTA, COM_SOBRA] = [260, 320, 5, 8];
/* o tamanho aceito em 2026-12-28 com a linha 3 mm para dentro da ponta: a fresta dele chega a 11,1 mm num ponto, e soltá-la muda a forma aceita */
const ACEITO_SOBRE_A_PONTA = Object.freeze({ comprimento: 4400, largura: 1850, altura: 1150, entreEixos: 0.617, comprimentoDoTeto: 0.297, inclinacaoDoParaBrisa: 60, alturaDaCintura: 0.62, diametroPneu: 0.52 });
/** Quanto a ponta da frente da janela, de cantos redondos, fica para dentro da linha da porta, em mm: negativo é para fora. */
export function folgaDaPonta(linha, janela) {
  const zPonta = Math.max(...janela.map((p) => p[0]));
  return Math.min(...repartir(arredondar(janela, CANTO_DA_JANELA, 8), 4, true).filter((p) => p[0] > zPonta - 250).map((p) => (cortesNaAltura(linha, p[1]).some((z) => z >= p[0]) ? 1 : -1) * ateOContorno(p, linha)));
}

/* o contorno cortado em pé num z: o que passa dele para a frente sai */
const semAPonta = (pts, z) => limparContorno(pts.flatMap((a, i) => { const b = pts[(i + 1) % pts.length]; const corta = (a[0] <= z) !== (b[0] <= z) ? [[z, a[1] + ((b[1] - a[1]) * (z - a[0])) / (b[0] - a[0])]] : []; return [...(a[0] <= z ? [a] : []), ...corta]; }));
/** Os contornos do lado do carro: `{ janelas, faixas, triangulo, portas }`. `janelas` são os vãos; `faixas`, os recortes de vidro da lataria, com os
    vãos de cada um (o sedã tem uma faixa só, com a coluna em preto no meio); `triangulo`, a peça preta na ponta da janela da frente, onde nasce o
    pé do retrovisor; e `portas`, a linha fechada de cada uma. */
export function contornosDoLado(E, e) {
  const { A } = E;
  const janelas = Object.fromEntries(Object.entries(E.janelas).map(([k, pts]) => [k, limparContorno(pts.map(([z, y]) => [z, Math.max(y, A.yCintura + PE_DA_JANELA)]))]));
  const d = DA_PORTA_AO_VIDRO * Math.max(1, e);
  const portas = Object.fromEntries(Object.entries(E.portas).map(([nome, pts]) => {
    const janela = janelas[nome];
    /* a porta sem janela, como a de carga, é a do esqueleto com os cantos redondos */
    if (!janela) return [nome, arredondar(limparContorno(pts), 40)];
    /* entre duas janelas a linha corre no meio da coluna, com a mesma chapa de cada lado */
    const aColuna = nome === 'traseira' && janelas.fixa ? (Math.min(...janela.map((p) => p[0])) - Math.max(...janelas.fixa.map((p) => p[0]))) / 2 : d;
    const com = (raio) => linhaDaPorta(nome, pts, janela, Math.max(...janela.map((p) => p[1])) + d, aColuna, A, raio);
    const linha = com(RAIO_DA_FRENTE);
    if (nome !== 'dianteira' || folgaDaPonta(linha, janela) >= DA_PONTA || Object.entries(ACEITO_SOBRE_A_PONTA).every(([k, v]) => E.p?.[k] === v)) return [nome, linha];
    const larga = com(RAIO_SOBRE_A_PONTA);
    const zPonta = Math.max(...janela.map((p) => p[0]));
    for (let recua = 2; recua <= 80 && folgaDaPonta(larga, janelas.dianteira) < COM_SOBRA; recua += 2) janelas.dianteira = semAPonta(janela, zPonta - recua);
    return [nome, larga];
  }));
  const faixas = [['dianteira', 'traseira'], ['fixa']].map((grupo) => grupo.filter((k) => janelas[k])).filter((g) => g.length)
    .map((vaos) => ({ vaos, contorno: vaos.length > 1 ? uniaoDeJanelas(janelas.dianteira, janelas.traseira) : janelas[vaos[0]] }));
  return { janelas, faixas, triangulo: trianguloDoRetrovisor(janelas.dianteira, e), portas };
}

/* na janela alta o círculo cresce, e a raiz do pé, mais grossa, descia pela chapa embaixo do vidro */
const PE_MAIS_GROSSO = 39;
/** O triângulo do retrovisor, pela janela da frente: ele vai da ponta dela até onde a borda inclinada chega a 0,38 da altura, e nunca passa de 0,3
    do comprimento. Numa janela de frente quase em pé essa conta daria uma lasca, e a peça vira uma faixa de 90 mm com a mesma divisa. O pé
    nasce no centro do maior círculo que cabe nela, e `raizDoPe` é o raio dele ali. */
export function trianguloDoRetrovisor(janela, e) {
  const [zs, ys] = [janela.map((p) => p[0]), janela.map((p) => p[1])];
  const [zPonta, yBase, alto] = [Math.max(...zs), Math.min(...ys), Math.max(...ys) - Math.min(...ys)];
  const h = 0.38 * alto;
  const pelaAltura = zPonta - Math.max(...cortesNaAltura(janela, yBase + h));
  const comprido = Math.min(Math.max(pelaAltura, 90 * e), 0.3 * (zPonta - Math.min(...zs)));
  const zDivisa = zPonta - comprido;
  /* o maior círculo que cabe na peça, o mais baixo se houver mais de um */
  const lados = janela.map((a, i) => [a, janela[(i + 1) % janela.length]]);
  const ate = ([z, y]) => Math.min(z - zDivisa, ...lados.map(([a, b]) => { const [u, w] = [b[0] - a[0], b[1] - a[1]]; const t = limitado(((z - a[0]) * u + (y - a[1]) * w) / (u * u + w * w)); return Math.hypot(z - a[0] - u * t, y - a[1] - w * t); }));
  let [raio, pe] = [0, null];
  for (let y = yBase + 10; y <= yBase + h; y += 1) { const borda = Math.max(...cortesNaAltura(janela, y)); for (let z = zDivisa + 1; z < borda; z += 1) { const r = ate([z, y]); if (r > raio + 0.01) [raio, pe] = [r, [z, y]]; } }
  /* na raiz o pé fica a 14 mm da moldura, 5 além da folga do vidro; na peça estreita o canto dele chega à borda da frente e à de baixo ao mesmo tempo, e
     pede 5 a mais */
  const daMoldura = pelaAltura < 105 * e ? 19 : 14;
  return { zDivisa, zPonta, yBase, pe, raizDoPe: Math.min(PE_MAIS_GROSSO, raio - daMoldura * Math.max(1, e)) };
}

/** O contorno de uma porta por retas e arcos tangentes: em cima e na coluna, à distância `d` da janela; na porta de trás, uma volta só sai da janela e
    pousa no arco, a que a linha segue com folga constante até a soleira. */
export function linhaDaPorta(nome, pts, janela, yAlto, d, A, raioDaFrente = RAIO_DA_FRENTE) {
  const frente = nome === 'dianteira';
  const q = frente ? 1 : -1;
  const yBaixo = Math.min(...pts.map((p) => p[1]));
  const zMeio = frente ? Math.min(...pts.map((p) => p[0])) : Math.max(...pts.map((p) => p[0]));
  /* a borda da janela do lado da coluna: a que fica mais longe da outra porta. O toco em pé que sobra no canto dela, quando a base da janela é aparada, não conta:
     com 61 mm num carro alto ele passava por borda, e a linha subia reta para fora da lataria */
  const altoDaJanela = Math.max(...janela.map((p) => p[1])) - Math.min(...janela.map((p) => p[1]));
  const lados = janela.map((a, i) => [a, janela[(i + 1) % janela.length]]).filter(([a, b]) => Math.abs(a[1] - b[1]) > Math.max(60, 0.25 * altoDaJanela)).map(([a, b]) => (a[1] > b[1] ? [a, b] : [b, a]));
  const [alto, baixo] = lados.sort((s, t) => q * (t[0][0] + t[1][0] - s[0][0] - s[1][0]))[0];
  const L = Math.hypot(baixo[0] - alto[0], baixo[1] - alto[1]);
  const u = [(baixo[0] - alto[0]) / L, (baixo[1] - alto[1]) / L];
  const paraFora = [-q * u[1], q * u[0]];
  const p0 = [alto[0] + paraFora[0] * d, alto[1] + paraFora[1] * d];
  const na = (y) => [p0[0] + (u[0] * (y - p0[1])) / u[1], y];
  if (frente) {
    /* a borda da frente fica longe do para-lama, que se abre em volta do arco: na volta dele a porta e o batente se tocavam fechados. Ela recua até onde a
       janela deixa */
    const zF = Math.min(Math.max(...pts.map((p) => p[0])), Math.max(A.zD - A.raioDoArco - DO_PARA_LAMA, Math.max(...janela.map((p) => p[0])) + d));
    const yQ = p0[1] + ((zF - p0[0]) * u[1]) / u[0];
    return arredondar([[zF, yBaixo], [zF, yQ], na(yAlto), [zMeio, yAlto], [zMeio, yBaixo]], [46, raioDaFrente, 40, 40, 46], 14);
  }
  /* a porta reta, como a da van, fica longe do arco e não o contorna */
  const zReta = Math.min(...pts.map((p) => p[0]));
  if (pts.filter((p) => p[0] < zMeio - 1).every((p) => p[0] < zReta + 1)) return arredondar([[zMeio, yBaixo], [zMeio, yAlto], [zReta, yAlto], [zReta, yBaixo]], [46, 40, 40, 46], 14);
  const roda = [A.zT, A.R];
  const rho = Math.hypot(pts.reduce((m, p) => (p[1] < yBaixo + 1 && p[0] < m ? p[0] : m), Infinity) - roda[0], yBaixo - roda[1]);
  /* a volta: o círculo que toca a borda da janela em P e, por fora, o arco de raio `rho` em torno da roda */
  const P = na(baixo[1] + 30);
  const n = [-paraFora[0], -paraFora[1]];
  const v = [P[0] - roda[0], P[1] - roda[1]];
  const r = (v[0] ** 2 + v[1] ** 2 - rho ** 2) / (2 * (rho - n[0] * v[0] - n[1] * v[1]));
  const c = [P[0] + n[0] * r, P[1] + n[1] * r];
  const g0 = Math.atan2(P[1] - c[1], P[0] - c[0]);
  let g1 = Math.atan2(roda[1] - c[1], roda[0] - c[0]);
  while (g1 < g0) g1 += 2 * Math.PI;
  const volta = Array.from({ length: 25 }, (_, i) => { const g = g0 + ((g1 - g0) * i) / 24; return [c[0] + r * Math.cos(g), c[1] + r * Math.sin(g)]; });
  const h0 = Math.atan2(c[1] - roda[1], c[0] - roda[0]);
  const noRaio = (y) => [roda[0] + Math.sqrt(rho ** 2 - (y - roda[1]) ** 2), y];
  const h1 = Math.asin((yBaixo + 70 - roda[1]) / rho);
  /* com a roda longe a volta chegaria ao arco abaixo do pé da porta, e a linha descia e tornava a subir: ali a borda é quase reta */
  if (h0 <= h1) return arredondar([[zMeio, yBaixo], [zMeio, yAlto], na(yAlto), P, noRaio(yBaixo)], [46, 40, 40, 260, 46], 14);
  const arco = Array.from({ length: 25 }, (_, i) => { const h = h0 + ((h1 - h0) * (i + 1)) / 25; return [roda[0] + rho * Math.cos(h), roda[1] + rho * Math.sin(h)]; });
  const cantos = [[zMeio, yBaixo], [zMeio, yAlto], na(yAlto), ...volta, ...arco, noRaio(yBaixo)];
  return arredondar(cantos, cantos.map((_, i) => (i === cantos.length - 1 || i === 0 ? 46 : i < 3 ? 40 : 0)), 8);
}

/* a janela da frente e a de trás num contorno só */
function uniaoDeJanelas(d, t) {
  const [zA, zB] = [Math.min(...d.map((p) => p[0])), Math.max(...t.map((p) => p[0]))];
  const s = [d, t].map((c) => (area(c) > 0 ? c : [...c].reverse()));
  const roda = (c, lado) => { const k = c.findIndex((p, i) => { const q = c[(i + 1) % c.length]; return Math.abs(p[0] - lado) < 2 && Math.abs(q[0] - lado) < 2; }); return [...c.slice(k + 1), ...c.slice(0, k + 1)]; };
  return limparContorno([...roda(s[0], zA).slice(1, -1), ...roda(s[1], zB).slice(1, -1)]);
}

/* ================================================================ as contas de contorno */
export const area = (pts) => pts.reduce((t, [a, b], i) => { const [c, d] = pts[(i + 1) % pts.length]; return t + a * d - c * b; }, 0) / 2;
/** O contorno sem ponto repetido nem ponto no meio de uma reta. */
export function limparContorno(pts) {
  const s = pts.filter((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 2; });
  return s.filter((p, i) => { const [a, b] = [s[(i + s.length - 1) % s.length], s[(i + 1) % s.length]]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / L > 0.5; });
}
/** O contorno `d` mm para dentro, canto a canto. */
export function encolher(pts, d) {
  const s = Math.sign(area(pts));
  const n = pts.length;
  return pts.map((p, i) => {
    const [a, b] = [pts[(i + n - 1) % n], pts[(i + 1) % n]];
    const dir = (q, r) => { const L = Math.hypot(r[0] - q[0], r[1] - q[1]); return [(r[0] - q[0]) / L, (r[1] - q[1]) / L]; };
    const [u, v] = [dir(a, p), dir(p, b)];
    const [m, k] = [[-u[1] * s, u[0] * s], [-v[1] * s, v[0] * s]];
    const c = 1 + m[0] * k[0] + m[1] * k[1];
    return [p[0] + ((m[0] + k[0]) * d) / c, p[1] + ((m[1] + k[1]) * d) / c];
  });
}
const maiorPedaco = (secao) => { const ps = secao.toPolygons(); if (!ps.length) throw new Error('carro realista: o contorno da luz sumiu ao encolher'); return ps.map((p) => p.map(([a, b]) => [a, b])).sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)))[0]; };
/** O contorno `d` mm para dentro, com os cantos vivos arredondados: serve ao contorno que afina, onde o canto a canto se cruzaria. */
export const recuar = (pts, d) => maiorPedaco(guardada(secaoDe(pts).offset(-d, 'Round', 2, 48)));
/** O contorno em dois, de cada lado de um corte em pé com `folga` de cada lado. */
export function repartirEm(pts, u, folga) {
  const lado = (a, b) => maiorPedaco(guardada(secaoDe(pts).intersect(secaoDe([[a, -9000], [b, -9000], [b, 9000], [a, 9000]]))));
  return [lado(-9000, u - folga), lado(u + folga, 9000)];
}
/* a maçaneta vista de lado, a barra e a cava dela, em mm a partir da ponta de trás da barra */
const DA_MACANETA = Object.freeze([[0, 0], [30, -22], [82, -29], [135, -22], [165, 0], [82, 25]]);
/* o que a maçaneta deixa até a linha da porta: abaixo do mínimo ela anda para a frente, até ter a folga */
const [MINIMO_DA_MACANETA, FOLGA_DA_MACANETA] = [20, 30];
const ateOContorno = ([z, y], pts) => Math.min(...pts.map((a, i) => { const b = pts[(i + 1) % pts.length]; const [u, w] = [b[0] - a[0], b[1] - a[1]]; const t = limitado(((z - a[0]) * u + (y - a[1]) * w) / (u * u + w * w || 1)); return Math.hypot(z - a[0] - u * t, y - a[1] - w * t); }));
/** A ponta de trás da maçaneta de altura `y` numa porta de contorno `linha`: `z0`, ou mais à frente quando a linha, que sobe por cima do arco da roda,
    passaria por ela. */
export function longeDaLinha(linha, y, z0) {
  const livre = (z) => Math.min(...DA_MACANETA.map(([a, b]) => ateOContorno([z + a, y + b], linha)));
  if (livre(z0) >= MINIMO_DA_MACANETA) return z0;
  for (let d = 1; d <= 360; d += 1) if (livre(z0 + d) >= FOLGA_DA_MACANETA) return z0 + d;
  throw new Error('carro realista: a maçaneta não cabe entre a linha da porta e a coluna');
}
/** Onde um contorno cruza uma altura, e onde ele cruza uma reta em pé. */
export const cortesNaAltura = (pts, y) => pts.flatMap((a, i) => { const b = pts[(i + 1) % pts.length]; return (a[1] <= y) !== (b[1] <= y) ? [a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1])] : []; });
export const cortesEmPe = (pts, u) => { const r = cortesNaAltura(pts.map(([a, b]) => [b, a]), u); if (!r.length) throw new Error(`carro realista: o contorno da luz não chega a ${u.toFixed(0)}`); return r; };

/** Um contorno com os cantos arredondados: `raio` é um número ou um por canto, e nunca passa do que os dois lados deixam. */
export function arredondar(pts, raio, passos = 6) {
  const n = pts.length;
  return pts.flatMap((p, i) => {
    const [a, b] = [pts[(i + n - 1) % n], pts[(i + 1) % n]];
    const [u, w] = [a, b].map((q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / L, (q[1] - p[1]) / L, L]; });
    const meio = Math.acos(Math.min(1, Math.max(-1, u[0] * w[0] + u[1] * w[1]))) / 2;
    const pedido = Array.isArray(raio) ? raio[i] : raio;
    if (!pedido || meio > Math.PI / 2 - 0.02) return [p];
    const recuo = Math.min(pedido / Math.tan(meio), 0.48 * Math.min(u[2], w[2]));
    const r = recuo * Math.tan(meio);
    const [s, t] = [[p[0] + u[0] * recuo, p[1] + u[1] * recuo], [p[0] + w[0] * recuo, p[1] + w[1] * recuo]];
    const L = r / Math.sin(meio);
    const d = [u[0] + w[0], u[1] + w[1]]; const D = Math.hypot(...d);
    const c = [p[0] + (d[0] / D) * L, p[1] + (d[1] / D) * L];
    let [g0, g1] = [Math.atan2(s[1] - c[1], s[0] - c[0]), Math.atan2(t[1] - c[1], t[0] - c[0])];
    while (g1 - g0 > Math.PI) g1 -= 2 * Math.PI;
    while (g0 - g1 > Math.PI) g1 += 2 * Math.PI;
    return Array.from({ length: passos + 1 }, (_, k) => { const g = g0 + ((g1 - g0) * k) / passos; return [c[0] + r * Math.cos(g), c[1] + r * Math.sin(g)]; });
  });
}
/** O caminho aberto com os cantos do meio arredondados. */
export const arredondarAberto = (pts, raio) => arredondar(pts, pts.map((_, i) => (i === 0 || i === pts.length - 1 ? 0 : raio)), 6);
/** Reparte um caminho em passos de até `passo` mm; `fechado` liga o fim ao começo. */
export function repartir(pts, passo, fechado = false) {
  const saida = [];
  const n = pts.length;
  for (let i = 0; i < (fechado ? n : n - 1); i += 1) {
    const [a, b] = [pts[i], pts[(i + 1) % n]];
    const q = Math.max(1, Math.ceil(Math.hypot(...a.map((v, c) => b[c] - v)) / passo));
    for (let k = 0; k < q; k += 1) saida.push(a.map((v, c) => v + ((b[c] - v) * k) / q));
  }
  if (!fechado) saida.push(pts.at(-1));
  return saida;
}
export const circulo = (raio, n) => Array.from({ length: n }, (_, i) => { const g = (2 * Math.PI * i) / n; return [raio * Math.cos(g), raio * Math.sin(g)]; });
