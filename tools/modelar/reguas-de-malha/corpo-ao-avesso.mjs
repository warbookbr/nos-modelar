/* corpo-ao-avesso.mjs — acha o corpo fechado de volume negativo: as faces olham para dentro, e a peça passa nas outras medidas.
 *
 * POR QUE EXISTE. O `lathe` de perfil escrito descendo gera o sólido ao avesso sem recusa. A malha fecha, as imagens saem com luz normal e
 * nenhuma régua dizia nada; só a união seguinte falhava, com "a união saiu vazia" (reflexão da ficha de modelar uma parte, 2026-12-21).
 *
 * COMO MEDE. Um corpo é o grupo de faces ligadas por aresta. Ele está fechado quando cada aresta é percorrida o mesmo número de vezes nos
 * dois sentidos. O volume com sinal do corpo fechado é positivo quando as faces olham para fora. O oco fechado dentro de um sólido também
 * tem volume negativo, e está certo: ele se reconhece por estar inteiro dentro de outro corpo que divide uma parte com ele. O corpo aberto
 * fica de fora, porque quem o cobra é a régua da casca. A régua não conhece objeto; lê só o estado neutro. */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/* a fração do cubo da diagonal abaixo da qual o volume é arredondamento, e não sentido (a folha de duas faces coladas) */
export const VOLUME_DESPREZIVEL = 1e-9;
/* quantos vértices do corpo negativo se testam contra o corpo de fora */
const AMOSTRA = 48;

function corposFechados(neutro) {
  const pai = new Map();
  const raiz = (x) => { let r = x; while (pai.get(r) !== r) r = pai.get(r); while (pai.get(x) !== r) { const p = pai.get(x); pai.set(x, r); x = p; } return r; };
  const arestas = new Map();
  for (const [id, f] of neutro.F) {
    if (!Array.isArray(f.vs) || f.vs.length < 3) continue;
    pai.set(id, id);
    f.vs.forEach((a, k) => {
      const b = f.vs[(k + 1) % f.vs.length];
      const chave = a < b ? `${a}|${b}` : `${b}|${a}`;
      const aresta = arestas.get(chave);
      if (aresta) { aresta.saldo += a < b ? 1 : -1; pai.set(raiz(id), raiz(aresta.face)); } else arestas.set(chave, { face: id, saldo: a < b ? 1 : -1 });
    });
  }
  const corpos = new Map();
  for (const id of pai.keys()) {
    const r = raiz(id);
    if (!corpos.has(r)) corpos.set(r, { faces: [], fechado: true });
    corpos.get(r).faces.push(neutro.F.get(id));
  }
  for (const { face, saldo } of arestas.values()) if (saldo !== 0) corpos.get(raiz(face)).fechado = false;
  return [...corpos.values()].filter((c) => c.fechado);
}

const triangulosDe = (neutro, faces) => faces.flatMap((f) => { const p = f.vs.map((v) => neutro.V.get(v)); return p.slice(2).map((_, k) => [p[0], p[k + 1], p[k + 2]]); });

/* o ponto está dentro da malha fechada quando a soma dos ângulos sólidos dos triângulos vistos dele dá uma volta inteira */
function dentro(p, triangulos) {
  let soma = 0;
  for (const t of triangulos) {
    const [a, b, c] = t.map((q) => sub(q, p));
    const [la, lb, lc] = [Math.hypot(...a), Math.hypot(...b), Math.hypot(...c)];
    soma += 2 * Math.atan2(dot(a, cruz(b, c)), la * lb * lc + dot(a, b) * lc + dot(b, c) * la + dot(c, a) * lb);
  }
  return soma > 2 * Math.PI;
}

/** { corpos, avesso, ocos }: quantos corpos fechados a forma tem, os que têm as faces para dentro e os ocos fechados, cada um `{ partes, faces, volumeM3, centro }`. */
export function medirCorpoAoAvesso(neutro) {
  const corpos = corposFechados(neutro).map((c) => {
    const ids = [...new Set(c.faces.flatMap((f) => f.vs))];
    const pontos = ids.map((v) => neutro.V.get(v));
    const lo = [0, 1, 2].map((k) => pontos.reduce((m, p) => Math.min(m, p[k]), Infinity));
    const hi = [0, 1, 2].map((k) => pontos.reduce((m, p) => Math.max(m, p[k]), -Infinity));
    let volume = 0;
    for (const [a, b, d] of triangulosDe(neutro, c.faces)) volume += dot(sub(a, lo), cruz(sub(b, lo), sub(d, lo))) / 6;
    return { ...c, pontos, lo, hi, volume, partes: [...new Set(c.faces.map((f) => f.parte ?? null))], desprezivel: VOLUME_DESPREZIVEL * Math.hypot(...sub(hi, lo)) ** 3 };
  });
  const oco = (c) => {
    const passo = Math.max(1, Math.floor(c.pontos.length / AMOSTRA));
    const amostra = c.pontos.filter((_, i) => i % passo === 0);
    return corpos.some((o) => {
      if (o.volume <= o.desprezivel || !o.partes.some((p) => c.partes.includes(p)) || [0, 1, 2].some((k) => c.lo[k] < o.lo[k] || c.hi[k] > o.hi[k])) return false;
      const triangulos = triangulosDe(neutro, o.faces);
      return amostra.every((p) => dentro(p, triangulos));
    });
  };
  const [avesso, ocos] = [[], []];
  for (const c of corpos.filter((x) => x.volume < -x.desprezivel)) {
    (oco(c) ? ocos : avesso).push({ partes: c.partes, faces: c.faces.length, volumeM3: c.volume, centro: c.lo.map((x, k) => (x + c.hi[k]) / 2) });
  }
  return { corpos: corpos.length, avesso, ocos };
}
