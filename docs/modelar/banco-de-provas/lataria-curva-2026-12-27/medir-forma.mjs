/* medir-forma.mjs — a forma do lado e do teto em números, do carro da versão 3 e do de antes dela.
   `node medir-forma.mjs <perfil> <realista|realistaAntes>`: um carro por processo.

   Lado. Cada linha de porta é medida sem os cantos de cima e de baixo, em duas vistas: a de lado, em que ela é um contorno, e a seção, em que
   ela mostra a chapa (x por altura). `trocas` conta quantas vezes a curva muda de sentido, e só entra na conta o trecho que vira ao menos 1 grau:
   abaixo disso, em 100 mm de linha, a flecha é de 0,4 mm, um décimo da largura da fresta. `desvio` é a maior distância entre a seção e o cubo
   que melhor a segue. `quebra` é a mudança de direção da linha entre as portas ao passar da chapa para a coluna preta, 45 mm de cada lado.
   A distância até o arco é medida do rés da soleira até 0,45 do raio acima do eixo.

   Teto. O contorno do meio do carro e a seção da cabine no alto dela são lidos por raios que saem de dentro, repartidos a cada 5 mm. */
import { pathToFileURL } from 'node:url';
import { carroCurvo } from './carro-curvo.mjs';
import { noCaminho } from './campo.mjs';

const GRAU = 180 / Math.PI;
const N1 = (x) => Math.round(x * 10) / 10;
/* pontos de uma linha a passo igual */
function repartida(l, passo) {
  const s = [0];
  for (let i = 1; i < l.length; i += 1) s.push(s[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
  const n = Math.max(2, Math.round(s.at(-1) / passo));
  let k = 0;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (s.at(-1) * i) / n;
    while (k < s.length - 2 && s[k + 1] < t) k += 1;
    const u = (t - s[k]) / (s[k + 1] - s[k] || 1);
    return [l[k][0] + (l[k + 1][0] - l[k][0]) * u, l[k][1] + (l[k + 1][1] - l[k][1]) * u];
  });
}
/* a direção em cada ponto, em graus e sem salto de volta inteira, por uma corda de `meia` pontos para cada lado */
function direcoes(l, meia) {
  const d = [];
  for (let i = meia; i < l.length - meia; i += 1) {
    let g = Math.atan2(l[i + meia][1] - l[i - meia][1], l[i + meia][0] - l[i - meia][0]) * GRAU;
    if (d.length) { while (g - d.at(-1) > 180) g -= 360; while (g - d.at(-1) < -180) g += 360; }
    d.push(g);
  }
  return d;
}
/** Quantas vezes a linha muda de sentido, contando só os trechos que viram `minimo` graus ou mais. */
export function trocas(linha, minimo = 1) {
  const d = direcoes(repartida(linha, 10), 2);
  let [sentido, pico, n] = [0, d[0], 0];
  let [baixo, alto] = [d[0], d[0]];
  for (const g of d) {
    if (!sentido) { baixo = Math.min(baixo, g); alto = Math.max(alto, g); if (alto - baixo >= minimo) { sentido = g === alto ? 1 : -1; pico = g; } continue; }
    if (sentido * (g - pico) > 0) pico = g;
    else if (sentido * (pico - g) >= minimo) { sentido = -sentido; pico = g; n += 1; }
  }
  return n;
}
/* o maior desvio de `v(t)` ao polinômio de grau `grau` que melhor o segue */
function desvio(pts, grau = 3) {
  const [a, b] = [pts[0][1], pts.at(-1)[1]];
  const base = ([, t]) => Array.from({ length: grau + 1 }, (_, k) => ((2 * t - a - b) / (b - a)) ** k);
  const m = Array.from({ length: grau + 1 }, (_, i) => [...Array.from({ length: grau + 1 }, (__, j) => pts.reduce((s, p) => s + base(p)[i] * base(p)[j], 0)), pts.reduce((s, p) => s + base(p)[i] * p[0], 0)]);
  for (let i = 0; i <= grau; i += 1) for (let j = 0; j <= grau; j += 1) if (j !== i) { const f = m[j][i] / m[i][i]; for (let k = i; k <= grau + 1; k += 1) m[j][k] -= f * m[i][k]; }
  return Math.max(...pts.map((p) => Math.abs(p[0] - base(p).reduce((s, x, k) => s + (x * m[k][grau + 1]) / m[k][k], 0))));
}

export function medirPortas({ E, C, linhasDasPortas }) {
  const { A } = E;
  const saida = {};
  const lado = (nome, qual) => {
    const l = linhasDasPortas[nome];
    const [y0, y1] = [Math.min(...l.map((p) => p[1])), Math.max(...l.map((p) => p[1]))];
    /* a borda da coluna do meio fica num z só; a outra é o resto. Cada uma sai na ordem da linha, sem o canto de cada ponta */
    const zMeio = nome === 'dianteira' ? Math.min(...l.map((p) => p[2])) : Math.max(...l.map((p) => p[2]));
    const daqui = (p) => p[1] > y0 + 60 && p[1] < y1 - 60 && (Math.abs(p[2] - zMeio) < 2) === (qual === 'meio');
    const comeco = l.findIndex((p, i) => daqui(p) && !daqui(l.at(i - 1)));
    const pts = [...l.slice(comeco), ...l.slice(0, comeco)].filter(daqui);
    return pts[0][1] > pts.at(-1)[1] ? pts.reverse() : pts;
  };
  const linhas = { 'da frente': lado('dianteira', 'fora'), ...(linhasDasPortas.traseira ? { 'entre as portas': lado('traseira', 'meio'), 'de trás': lado('traseira', 'fora') } : {}) };
  for (const [nome, l] of Object.entries(linhas)) saida[nome] = { trocasDeLado: trocas(l.map((p) => [p[2], p[1]])), trocasNaSecao: trocas(l.map((p) => [p[0], p[1]])), desvioNaSecao: N1(desvio(l)) };
  if (linhas['entre as portas']) {
    const [z, yo] = [linhas['entre as portas'][0][2], E.corpo.at(-1)[1]];
    const x = (y) => noCaminho(C.carro, [A.meiaLargura + 80, y, z], [0, y, z])[0];
    const dir = (a, b) => Math.atan2(x(a) - x(b), b - a) * GRAU;
    saida['entre as portas'].quebraNaColuna = N1(Math.abs(dir(yo - 45, yo) - dir(yo, yo + 45)));
    const perto = linhas['de trás'].filter((p) => p[1] < A.R + 0.45 * A.raioDoArco).map((p) => Math.hypot(p[2] - A.zT, p[1] - A.R) - A.raioDoArco);
    saida['de trás'].ateOArco = [N1(Math.min(...perto)), N1(Math.max(...perto))];
  }
  /* a chapa em planta, à altura do meio da porta, entre as linhas da frente e de trás */
  const y = (A.ySoleira + E.corpo.at(-1)[1]) / 2;
  const [za, zb] = [Math.max(...linhasDasPortas.dianteira.map((p) => p[2])), Math.min(...(linhasDasPortas.traseira ?? linhasDasPortas.dianteira).filter((p) => Math.abs(p[1] - y) < 30).map((p) => p[2]))];
  const emPlanta = [];
  for (let z = zb; z <= za; z += 10) emPlanta.push([noCaminho(C.carro, [A.meiaLargura + 80, y, z], [0, y, z])[0], z]);
  saida.chapaEmPlanta = { trocas: trocas(emPlanta), desvio: N1(desvio(emPlanta)) };
  return saida;
}

const aoSegmento = (p, a, b) => { const [ux, uy] = [b[0] - a[0], b[1] - a[1]]; const t = Math.min(1, Math.max(0, ((p[0] - a[0]) * ux + (p[1] - a[1]) * uy) / (ux * ux + uy * uy))); return Math.hypot(p[0] - a[0] - ux * t, p[1] - a[1] - uy * t); };
export function medirTeto({ E, C }) {
  const { A } = E;
  const raios = (centro, em) => Array.from({ length: 1441 }, (_, i) => { const g = (Math.PI * i) / 1440; const longe = [centro[0] + 5000 * Math.cos(g), centro[1] + 5000 * Math.sin(g)]; return em(longe, centro); });
  const ate = (de, para) => noCaminho(C.cabine, de, para, 0, 700);
  /* de trás para a frente, no meio do carro: a direção é o ângulo com o chão */
  const yc = E.basePB[1] + 60;
  const perfil = repartida(raios([(E.topoD[0] + E.topoT[0]) / 2, yc], (l, c) => { const p = ate([0, l[1], l[0]], [0, c[1], c[0]]); return p && [p[2], p[1]]; }).filter((p) => p && p[1] > yc + 30), 5);
  const d = direcoes(perfil, 4).map((g) => ((g % 360) + 360) % 360 - 180);
  const pontos = perfil.slice(4, -4);
  const reto = pontos.filter((_, i) => Math.abs(d[i]) <= 3);
  const grauDe = (a, b) => Math.atan2(b[1] - a[1], Math.abs(b[0] - a[0])) * GRAU;
  /* a passagem do teto a um vidro: o comprimento dela, de 4 graus do teto a 4 graus do vidro, e o menor raio em 30 mm */
  const passagem = (pts, dir, final) => {
    const dentro = pts.map((p, i) => [p, dir[i]]).filter(([, g]) => g > 4 && g < final - 4);
    let menor = Infinity;
    for (let i = 3; i < dentro.length - 3; i += 1) { const giro = Math.abs(dentro[i + 3][1] - dentro[i - 3][1]) / GRAU; if (giro > 1e-6) menor = Math.min(menor, 30 / giro); }
    return { comprimento: dentro.length * 5, menorRaio: Math.round(menor) };
  };
  const frente = pontos.map((p, i) => [p, -d[i]]).filter(([p]) => p[0] > E.pico[0]);
  const atras = pontos.map((p, i) => [p, d[i]]).filter(([p]) => p[0] < E.pico[0]);
  const doVidro = (baixo, alto, pts) => { const [ya, yb] = [baixo[1] + 0.2 * (alto[1] - baixo[1]), baixo[1] + 0.8 * (alto[1] - baixo[1])]; const l = pts.filter((p) => p[1] > ya && p[1] < yb); return { flecha: N1(Math.max(...l.map((p) => aoSegmento(p, l[0], l.at(-1))))), doEsqueleto: N1(Math.max(...l.map((p) => aoSegmento(p, baixo, alto)))) }; };
  const linhaDoTeto = pontos.filter((p) => p[0] < E.topoD[0] && p[0] > E.topoT[0]);
  /* a seção da cabine no alto dela */
  const secao = repartida(raios([0, yc], (l, c) => { const p = ate([l[0], l[1], E.pico[0]], [c[0], c[1], E.pico[0]]); return p && [p[0], p[1]]; }).filter((p) => p && p[0] >= 0 && p[1] > yc + 20), 5);
  const ds = direcoes(secao, 4).map((g) => 180 - (((g % 360) + 360) % 360)).map((g) => Math.abs(g));
  const [[xb, yb], [xt, yt]] = E.estufa;
  const pesoAlto = secao.slice(4, -4);
  const canto = passagem(pesoAlto, ds, grauDe([xb, yb], [xt, yt]));
  const naMetade = noCaminho(C.cabine, [xt / 2, A.altura + 90, E.pico[0]], [xt / 2, yc, E.pico[0]], 0, 700)[1];
  const lateral = pesoAlto.filter((p) => p[1] > yb + 60 && p[1] < yb + 0.8 * (yt - yb));
  return {
    lateral: { tetoDoEsqueleto: Math.round(E.topoD[0] - E.topoT[0]), trechoReto: Math.round(reto.length * 5), quedaMaxima: N1(Math.max(...linhaDoTeto.map((p) => A.altura - p[1]))), paraBrisa: doVidro(E.basePB, E.topoD, pontos.filter((p) => p[0] > E.pico[0])), vidroTraseiro: doVidro(E.baseTampa, E.topoT, pontos.filter((p) => p[0] < E.pico[0])),
      viraNaFrente: passagem(frente.map(([p]) => p), frente.map(([, g]) => g), grauDe(E.basePB, E.topoD)), viraAtras: passagem(atras.map(([p]) => p), atras.map(([, g]) => g), grauDe(E.baseTampa, E.topoT)) },
    frontal: { quedaAMeiaLargura: N1(A.altura - naMetade), canto, ladoAoEsqueleto: N1(Math.max(...lateral.map((p) => aoSegmento(p, [xb, yb], [xt, yt])))) },
    raiosDoGerador: C.firme && Object.fromEntries(Object.entries(C.firme).filter(([k]) => !k.startsWith('faixa')).map(([k, x]) => [k, N1(x)])),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [perfil = 'base', qual = 'realista'] = process.argv.slice(2);
  const c = carroCurvo({ perfil }, qual, { luzes: 'A' });
  console.log(`${perfil} ${qual}`);
  for (const [k, x] of [...Object.entries(medirPortas(c)), ...Object.entries(medirTeto(c))]) console.log(`  ${k}: ${JSON.stringify(x)}`);
}
