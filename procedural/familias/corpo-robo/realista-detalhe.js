/* realista-detalhe.js — a opção de detalhe das formas do realista. Sem ela, cada forma sai como sempre saiu. Dentro de `comDetalhe({ flecha, vinco, normais }, fazer)`, as formas tiram
   lados, anéis, passos de borda e pontos de contorno enquanto a superfície não se afasta mais que `flecha` mm da de antes. `vinco` é o menor ângulo, em graus, a partir do qual nasce quina,
   porque com menos passos as faces vizinhas dobram mais, e `normais(V, F, vinco)` troca a conta das normais. A opção vale só enquanto `fazer` roda. Milímetro. */
let atual = null;
export const detalhe = () => atual;

export function comDetalhe(opcao, fazer) {
  const antes = atual;
  atual = opcao;
  try { return fazer(); } finally { atual = antes; }
}

/** Os lados de um círculo de `raio` que tinha `n`: o bastante para a corda não sair mais que a flecha, em múltiplo de 4 para os extremos ficarem nos eixos, nunca mais que `n`. */
export function lados(raio, n, minimo = 6) {
  if (!atual) return n;
  const c = 1 - atual.flecha / Math.max(raio, 1e-6), pede = c <= 0 ? minimo : Math.ceil(Math.PI / Math.acos(c) - 1e-9);
  return Math.min(n, Math.max(minimo, pede > 6 ? 4 * Math.ceil(pede / 4) : pede));
}
/** O vinco de uma forma de `n` lados: nunca menor que o ângulo entre dois lados. */
export const vincoDe = (n, vinco) => (atual ? Math.max(vinco, 370 / n) : vinco);

/* a distância de `p` ao trecho de `a` a `b`, com qualquer número de coordenadas */
function aoTrecho(p, a, b) {
  let ab = 0, ap = 0, d = 0;
  for (let e = 0; e < a.length; e += 1) { ab += (b[e] - a[e]) ** 2; ap += (p[e] - a[e]) * (b[e] - a[e]); }
  const t = ab ? Math.max(0, Math.min(1, ap / ab)) : 0;
  for (let e = 0; e < a.length; e += 1) d += (p[e] - a[e] - (b[e] - a[e]) * t) ** 2;
  return Math.sqrt(d);
}

/**
 * Os índices que ficam num eixo de uma grade. `linhas` são sequências de pontos que correm ao longo dele, todas do mesmo tamanho. Sai primeiro o índice que menos muda a forma,
 * enquanto nenhum ponto de antes, em nenhuma linha, fica a mais que a flecha do trecho que o substitui. `fechada` liga o fim ao começo; aberta, as pontas ficam.
 */
export function manter(linhas, { fechada = false, minimo = fechada ? 4 : 2 } = {}) {
  const n = linhas[0].length, vivos = Array.from({ length: n }, (_, i) => i);
  if (!atual) return vivos;
  const erro = (k) => {
    const de = vivos[(k + vivos.length - 1) % vivos.length], ate = vivos[(k + 1) % vivos.length];
    let maior = 0;
    for (const l of linhas) {
      for (let i = (de + 1) % n; i !== ate; i = (i + 1) % n) { maior = Math.max(maior, aoTrecho(l[i], l[de], l[ate])); if (maior > atual.flecha) return Infinity; }
    }
    return maior;
  };
  const erros = vivos.map((_, k) => (!fechada && (k === 0 || k === n - 1) ? Infinity : erro(k)));
  while (vivos.length > minimo) {
    let melhor = 0;
    for (let k = 1; k < erros.length; k += 1) if (erros[k] < erros[melhor] - 1e-9) melhor = k;
    if (!(erros[melhor] <= atual.flecha)) break;
    vivos.splice(melhor, 1); erros.splice(melhor, 1);
    for (const k of [(melhor + vivos.length - 1) % vivos.length, melhor % vivos.length]) if (fechada || (k > 0 && k < vivos.length - 1)) erros[k] = erro(k);
  }
  return vivos;
}

export const coluna = (aneis, j) => aneis.map((a) => a[j]);
/** Os anéis e os pontos da volta que ficam numa casca de anéis fechados de mesmo número de pontos. */
export function grade(aneis, { minimo = 4 } = {}) {
  const colunas = manter(aneis, { fechada: true, minimo });
  const linhas = manter(colunas.map((j) => coluna(aneis, j)));
  return { linhas, colunas, aneis: linhas.map((i) => colunas.map((j) => aneis[i][j])) };
}
