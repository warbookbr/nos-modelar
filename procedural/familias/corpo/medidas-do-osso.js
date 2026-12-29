/* medidas-do-osso.js — a pele ao longo do comprimento de cada osso, onde as medidas de junta não olham: o peso solto, o aperto e a diferença entre os lados no
   repouso, e em movimento a pele que dobra sobre si e a largura. Serve qualquer esqueleto e qualquer malha `{ vertices, faces, pesos, aneis? }` em milímetro; nada aqui nomeia
   osso, corpo ou clipe. O osso auxiliar conta como o osso de que é parte. Os limites e as recusas são de `limites.js`.

   O raio do osso é a mediana dos cortes entre 30% e 70% do comprimento, e o meio do osso começa e termina a 1,3 raio dos pivôs. O osso curto demais para ter meio
   fica de fora da dobra, da largura e do repouso. */
import { ehAcessorio } from './musculos.js';
import { cinematicaDireta } from '../../../modulos/movimento/src/cinematica.js';
import { cruz, distancia, escalar, girar, menos, soma, tamanho, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';
import { donoDosOssos, fechoConvexo, menorLargura, normalDe } from './medidas.js';

/* o que fica a menos disto do pivô, em raios do membro, é da junta: a pele dobra ali por natureza, e `medirPostura` já a mede */
const DA_JUNTA = 1.3;
/* a face vira quando a normal sai mais que isto da que os ossos dela pedem */
const VIRA = Math.cos((75 * Math.PI) / 180);
/* a axila pesa no peito e no braço, com a clavícula no meio: dois passos no esqueleto são vizinhança, três não */
const PASSOS = 2;
/* o corte com o centro a mais que isto do eixo, em raios dele, pega duas pernas já unidas, ou o tronco: não é do membro */
const JUNTOU = 0.5;
const CORTES = 24, PONTOS_DO_PERFIL = 60;

const mediana = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
/* onde o ponto cai no trecho de a até b, em fração dele, sem sair das pontas */
const noTrecho = (p, a, b) => { const d = menos(b, a); return Math.min(1, Math.max(0, escalar(menos(p, a), d) / (escalar(d, d) || 1))); };
const ateTrecho = (p, a, b) => distancia(p, soma(a, vezes(menos(b, a), noTrecho(p, a, b))));
/* o osso termina no filho que o continua: o que não tem par, e entre os outros o mais longe */
function pontaDe(esqueleto, osso) {
  const f = esqueleto.ossos.filter((o) => o.pai === osso.nome && !ehAcessorio(o)), sem = f.filter((o) => !o.par); return (sem.length ? sem : f).sort((a, b) => distancia(b.pivo, osso.pivo) - distancia(a.pivo, osso.pivo))[0];
}

/* ---------- o peso ---------- */
/** O peso solto: `ilhas` são os pontos em que o peso de um osso sobe de novo longe do pedaço dele, com quanto ele sobe acima do que há em volta e a que distância, em
 *  raios do osso; `soltos`, os pontos presos a ossos que não se ligam entre si no esqueleto. O peso bem pintado tem um pedaço só por osso e desce sempre a partir
 *  dele, qualquer que seja a largura da troca. Cada item traz em `lugar` o osso mais perto do ponto e a altura nele. */
export function pesoSolto({ vertices, faces, pesos }, esqueleto) {
  const dono = donoDosOssos(esqueleto), pai = new Map(esqueleto.ossos.map((o) => [o.nome, dono.get(o.pai)])); const vizinhos = vertices.map(() => new Set());
  for (const f of faces) f.forEach((a, i) => { const b = f[(i + 1) % f.length]; vizinhos[a].add(b); vizinhos[b].add(a); });
  /* dente e cabelo são peças soltas da malha, cada uma com o seu pedaço */
  const peca = new Int32Array(vertices.length).fill(-1); vertices.forEach((_, v) => { if (peca[v] >= 0) return; const fila = [v]; peca[v] = v; while (fila.length) for (const n of vizinhos[fila.pop()]) if (peca[n] < 0) { peca[n] = v; fila.push(n); } });
  /* os pontos entram do mais pesado ao mais leve; quando dois pedaços se encontram, o de pico mais baixo termina ali, e a altura dele é a do pico até o encontro */
  const ilhas = esqueleto.ossos.flatMap(({ nome }) => {
    const l = pesos.map((p, v) => [p.get(nome) ?? 0, v]).filter(([w]) => w > 0).sort((a, b) => b[0] - a[0] || a[1] - b[1]); const raiz = new Map(), pico = new Map(), membros = new Map(), fim = [];
    const achar = (v) => { let r = v; while (raiz.get(r) !== r) { raiz.set(r, raiz.get(raiz.get(r))); r = raiz.get(r); } return r; };
    const encerra = (r, w) => { if (pico.get(r) - w > 1e-9) fim.push({ osso: nome, vertice: r, alto: pico.get(r) - w, pontos: membros.get(r) }); };
    for (const [w, v] of l) {
      raiz.set(v, v); pico.set(v, w); membros.set(v, 1);
      for (const n of vizinhos[v]) { if (!raiz.has(n)) continue; let a = achar(v), b = achar(n); if (a === b) continue; if (pico.get(a) > pico.get(b) || (pico.get(a) === pico.get(b) && a < b)) [a, b] = [b, a]; encerra(a, w); raiz.set(a, b); membros.set(b, membros.get(a) + membros.get(b)); }
    }
    /* o que nunca encontrou o pedaço maior da mesma peça da malha */
    const doMaior = new Set(); for (const r of [...raiz.keys()].filter((v) => achar(v) === v).sort((a, b) => membros.get(b) - membros.get(a) || a - b)) { if (doMaior.has(peca[r])) encerra(r, 0); doMaior.add(peca[r]); }
    return fim;
  }).sort((a, b) => b.alto - a.alto);
  const subida = (n) => { const l = []; for (let x = n; x; x = pai.get(x)) l.push(x); return l; }, longe = new Map();
  const passos = (a, b) => { const k = `${a}>${b}`; if (!longe.has(k)) { const A = subida(a), B = subida(b), i = A.findIndex((x) => B.includes(x)); longe.set(k, i < 0 ? Infinity : i + B.indexOf(A[i])); } return longe.get(k); };
  const soltos = pesos.flatMap((p, v) => {
    const s = [...p].map(([n, w]) => [dono.get(n), w]).sort((a, b) => b[1] - a[1]), fora = s.slice(1).filter(([n]) => passos(s[0][0], n) > PASSOS); return fora.length ? [{ vertice: v, de: s[0][0], osso: fora[0][0], peso: fora.reduce((x, [, w]) => x + w, 0), passos: Math.max(...fora.map(([n]) => passos(s[0][0], n))) }] : [];
  }).sort((a, b) => b.peso - a.peso);
  /* o trecho do osso vai do pivô à ponta, ou ao meio dos pontos dele quando não tem ponta, e o raio é o do ponto do meio da lista */
  const trechos = new Map(); const doOsso = (nome) => {
    if (trechos.has(nome)) return trechos.get(nome); const o = esqueleto.ossos.find((x) => x.nome === nome), a = vezes(o.pivo, 1000), V = vertices.filter((_, v) => [...pesos[v]].reduce((s, [n, w]) => s + (dono.get(n) === nome ? w : 0), 0) > 0.5), ponta = pontaDe(esqueleto, o);
    const b = ponta ? vezes(ponta.pivo, 1000) : V.length ? vezes(V.reduce(soma, [0, 0, 0]), 1 / V.length) : a; const t = { a, b, raio: V.length ? mediana(V.map((p) => ateTrecho(p, a, b))) : Infinity }; trechos.set(nome, t); return t;
  };
  const comPonta = esqueleto.ossos.filter((o) => !ehAcessorio(o) && pontaDe(esqueleto, o));
  const lugarDe = (v) => { const p = vertices[v]; let melhor = null, perto = Infinity; for (const o of comPonta) { const { a, b } = doOsso(o.nome), d = ateTrecho(p, a, b); if (d < perto) [melhor, perto] = [{ osso: o.nome, t: noTrecho(p, a, b) }, d]; } return melhor; };
  for (const i of ilhas) { const t = doOsso(dono.get(i.osso)); i.longe = ateTrecho(vertices[i.vertice], t.a, t.b) / t.raio; }
  return { ilhas: ilhas.map((i) => ({ ...i, lugar: lugarDe(i.vertice) })), soltos: soltos.map((s) => ({ ...s, lugar: lugarDe(s.vertice) })) };
}

/** Os ossos sem nenhum ponto de peso dividido com um osso acima deles: a pele dobra ali como peça dura, ou o osso ficou sem peso. Vale o pai ou um mais acima, porque com
 *  poucos ossos por ponto a mistura salta um elo curto (o braço divide com o peito, por cima da clavícula). O osso auxiliar conta no dono, e a raiz fica de fora. */
export function juntasSemDivisao({ pesos }, esqueleto, { parte = 0.001 } = {}) {
  const dono = donoDosOssos(esqueleto), pai = new Map(esqueleto.ossos.map((o) => [o.nome, dono.get(o.pai)])); const por = pesos.map((p) => { const r = new Map(); for (const [n, w] of p) r.set(dono.get(n), (r.get(dono.get(n)) ?? 0) + w); return r; });
  const semDivisao = esqueleto.ossos.filter((o) => !ehAcessorio(o) && o.pai).flatMap(({ nome }) => {
    const acima = []; for (let x = pai.get(nome); x; x = pai.get(x)) acima.push(x);
    return por.some((p) => p.get(nome) > parte && acima.some((x) => p.get(x) > parte)) ? [] : [{ osso: nome, pai: acima[0], semPeso: !por.some((p) => p.get(nome) > parte) }];
  });
  const duras = new Set(semDivisao.map((j) => j.osso)); return semDivisao.map((j) => { const { par } = esqueleto.ossos.find((o) => o.nome === j.osso); return { ...j, soDeUmLado: Boolean(par) && !duras.has(par) }; });
}
/** O ponto que mais salta: quanto ele passa, para fora, do vizinho que mais sai, cada um medido do meio dos seus vizinhos, em milímetro. A curva larga da pele sobe junto
 *  com as vizinhas e dá pouco; o caroço de um ponto só dá a altura dele. A ponta de um osso sem filho (cabeça, mão, pé) fica de fora: ali o nariz e os dedos saltam de propósito. */
export function pontoSaliente({ vertices, faces, pesos }, esqueleto) {
  const dono = donoDosOssos(esqueleto); const comFilho = new Set(esqueleto.ossos.filter((o) => !ehAcessorio(o) && o.pai).map((o) => dono.get(o.pai)));
  /* os cantos repetidos de um mesmo lugar são um ponto só */
  const lugares = new Map(), pos = [], osso = []; const id = vertices.map((p, v) => {
    const k = p.map((x) => x.toFixed(2)).join(); if (!lugares.has(k)) { lugares.set(k, pos.length); pos.push(p); osso.push(dono.get([...pesos[v]].sort((a, b) => b[1] - a[1])[0][0])); } return lugares.get(k);
  });
  const vizinhos = pos.map(() => new Set()), normais = pos.map(() => [0, 0, 0]);
  for (const f of faces) {
    const [a, b, c] = f.map((v) => pos[id[v]]), n = cruz(menos(b, a), menos(c, a));
    f.forEach((v, i) => { const x = id[v], y = id[f[(i + 1) % f.length]]; normais[x] = soma(normais[x], n); if (x !== y) { vizinhos[x].add(y); vizinhos[y].add(x); } });
  }
  const alto = pos.map((p, i) => { const l = [...vizinhos[i]]; if (l.length < 3) return 0; const meio = vezes(l.reduce((s, j) => soma(s, pos[j]), [0, 0, 0]), 1 / l.length), n = normais[i]; return escalar(menos(p, meio), n) / (Math.hypot(...n) || 1); });
  let pior = null;
  pos.forEach((p, i) => {
    const l = [...vizinhos[i]]; if (l.length < 3 || [i, ...l].some((j) => !comFilho.has(osso[j]))) return;
    /* onde todo vizinho já sai do meio dos seus, é a curva larga da pele, e a parte dela que o ponto divide não conta */
    const viz = l.map((j) => alto[j]), salto = alto[i] - Math.max(...viz) - Math.max(0, Math.min(...viz)); if (!pior || salto > pior.salto) pior = { salto, osso: osso[i], vertice: id.indexOf(i), ponto: p };
  });
  return pior;
}

/* ---------- o comprimento ---------- */
const areaDe = (H) => Math.abs(H.reduce((s, a, i) => { const b = H[(i + 1) % H.length]; return s + a[0] * b[1] - a[1] * b[0]; }, 0)) / 2;
/* Os contornos da pele nos cortes de través do eixo, um por distância em `ds`, em ordem crescente. A malha fechada dá voltas fechadas, e a do membro é a que tem o centro
   mais perto do eixo para o tamanho dela: o antebraço dobrado que cruza o plano do braço é outra volta e fica de fora. */
function contornos(V, faces, origem, eixo, ds) {
  const u = unitario(cruz(eixo, Math.abs(eixo[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), w = cruz(eixo, u), k = escalar(origem, eixo), total = V.length, planos = ds.map(() => new Map());
  const x = new Float64Array(total); for (let i = 0; i < total; i += 1) x[i] = escalar(V[i], eixo) - k;
  const pai = ds.map(() => new Map()); const raiz = (m, i) => { let r = i; while (m.get(r) !== r) { m.set(r, m.get(m.get(r))); r = m.get(r); } return r; };
  /* a conta de cada ponto vai escrita por extenso, sem vetor no meio: são milhares por quadro */
  const [ox, oy, oz] = origem, [ux, uy, uz] = u, [wx, wy, wz] = w, ultimo = ds.at(-1), chaves = [0, 0, 0];
  for (const f of faces) {
    const x0 = x[f[0]], x1 = x[f[1]], x2 = x[f[2]], lo = Math.min(x0, x1, x2), hi = Math.max(x0, x1, x2); if (hi < ds[0] || lo > ultimo) continue;
    for (let n = 0; n < ds.length; n += 1) {
      const d = ds[n]; if (d <= lo) continue; if (d > hi) break; let quantos = 0;
      for (let i = 0; i < 3; i += 1) {
        const a = f[i], b = f[(i + 1) % 3]; if ((x[a] < d) === (x[b] < d)) continue; const c = a < b ? a * total + b : b * total + a; chaves[quantos] = c; quantos += 1; if (planos[n].has(c)) continue;
        const t = (d - x[a]) / (x[b] - x[a]), p = V[a], q = V[b], qx = p[0] + (q[0] - p[0]) * t - ox, qy = p[1] + (q[1] - p[1]) * t - oy, qz = p[2] + (q[2] - p[2]) * t - oz;
        planos[n].set(c, [qx * ux + qy * uy + qz * uz, qx * wx + qy * wy + qz * wz]); pai[n].set(c, c);
      }
      if (quantos === 2) pai[n].set(raiz(pai[n], chaves[0]), raiz(pai[n], chaves[1]));
    }
  }
  return ds.map((_, n) => {
    const voltas = new Map(); for (const [c, p] of planos[n]) { const r = raiz(pai[n], c); if (!voltas.has(r)) voltas.set(r, []); voltas.get(r).push(p); }
    let melhor = null, perto = Infinity; for (const P of voltas.values()) {
      if (P.length < 3) continue; const cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length, H = fechoConvexo(P), area = areaDe(H); if (H.length < 3 || !(area > 0)) continue;
      const raio = Math.sqrt(area / Math.PI), q = Math.hypot(cx, cy) / raio; if (q < perto) [melhor, perto] = [{ H, raio, fora: q }, q];
    }
    return melhor && { largura: menorLargura(melhor.H), raio: melhor.raio, fora: melhor.fora };
  });
}

/* A largura que a malha declara ter pedido ao longo do osso: o `fator` dos anéis em volta do eixo, entre um e outro em linha reta, e 1 sem anel que o declare. O membro fino
   de junta grossa é o que a ficha pede, e sai da conta do aperto; a pele que sai do pedido fica, porque o fator vem da declaração e não se mede nela */
function pedidoNoOsso({ vertices, aneis = [] }, dono, o, ponta, a, b, raio) {
  const d = menos(b, a), q = escalar(d, d);
  const l = aneis.flatMap((x) => {
    if (x.fator === undefined || (dono.get(x.osso) !== o.nome && dono.get(x.osso) !== ponta.nome)) return []; const c = vezes(x.vs.map((v) => vertices[v]).reduce(soma, [0, 0, 0]), 1 / x.vs.length), t = escalar(menos(c, a), d) / q;
    return distancia(c, soma(a, vezes(d, t))) < raio ? [{ t, fator: x.fator }] : [];
  }).sort((x, y) => x.t - y.t);
  return (t) => { const i = l.findIndex((x) => x.t >= t); if (i < 0) return l.at(-1)?.fator ?? 1; if (!i) return l[0].fator; const [x, y] = [l[i - 1], l[i]]; return x.fator + ((y.fator - x.fator) * (t - x.t)) / (y.t - x.t); };
}

/* o que se calcula uma vez por malha fica guardado enquanto ela existir; com outros vértices, faces, pesos ou esqueleto, é outra */
const guardados = new WeakMap();
/** Por osso que tem meio: o eixo, o raio do membro, o meio em fração do comprimento, as faces dele que dois ossos ou mais pesam e os cortes do repouso. `faces` são as que o corte em movimento percorre. */
export function comprimentosDaMalha(malha, esqueleto) {
  const { vertices: V, faces, pesos } = malha; const g = guardados.get(faces); if (g && g.V === V && g.pesos === pesos && g.esqueleto === esqueleto) return g.ossos;
  const dono = donoDosOssos(esqueleto), porOsso = faces.map((f) => { const w = new Map(); for (const v of f) for (const [n, x] of pesos[v]) w.set(dono.get(n), (w.get(dono.get(n)) ?? 0) + x / 3); return w; });
  const maior = porOsso.map((w) => [...w].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0]);
  const ossos = esqueleto.ossos.filter((o) => !ehAcessorio(o)).flatMap((o) => {
    const ponta = pontaDe(esqueleto, o); if (!ponta) return []; const a = vezes(o.pivo, 1000), b = vezes(ponta.pivo, 1000), L = distancia(a, b), eixo = unitario(menos(b, a));
    const raios = contornos(V, faces, a, eixo, [0.3, 0.4, 0.5, 0.6, 0.7].map((t) => t * L)).filter(Boolean).map((c) => c.raio); if (!raios.length) return []; const raio = mediana(raios), secao = Math.PI * raio * raio;
    const de = (DA_JUNTA * raio) / L, ate = 1 - de; if (ate - de < 0.1) return [];
    const doOsso = faces.flatMap((f, i) => { if (maior[i] !== o.nome) return []; const w = new Map(); for (const v of f) for (const [n, x] of pesos[v]) w.set(n, (w.get(n) ?? 0) + x); if (w.size < 2) return []; const t = escalar(menos(vezes(f.map((v) => V[v]).reduce(soma), 1 / 3), a), eixo) / L; return [{ f, t, n: normalDe(V, f), w: [...w] }]; });
    const doMembro = (n) => contornos(V, faces, a, eixo, Array.from({ length: n }, (_, i) => (de + ((ate - de) * i) / (n - 1)) * L)).map((c, i) => c && { t: de + ((ate - de) * i) / (n - 1), ...c }).filter((c) => c && c.fora < JUNTOU);
    const pedido = pedidoNoOsso(malha, dono, o, ponta, a, b, raio), perfil = doMembro(PONTOS_DO_PERFIL).map((c) => ({ ...c, pedido: pedido(c.t) }));
    /* o corte em movimento só percorre a pele que o osso, o pai e os filhos dele pesam: o resto do corpo dá voltas que não são do membro */
    const vizinhos = new Set([o.nome, dono.get(o.pai), ...esqueleto.ossos.filter((f) => dono.get(f.pai) === o.nome).map((f) => dono.get(f.nome))]), perto = faces.filter((_, i) => [...porOsso[i].keys()].some((n) => vizinhos.has(n)));
    return [{ osso: o.nome, ponta: ponta.nome, par: o.par, comprimento: L, raio, secao, meio: [de, ate], doOsso, faces: perto, cortes: doMembro(CORTES), perfil }];
  });
  guardados.set(faces, { V, pesos, esqueleto, ossos }); return ossos;
}
const noPerfil = (p, t) => { const i = p.findIndex((x) => x.t >= t); if (!i) return p[0].raio; const [a, b] = [p[i - 1], p[i]]; return a.raio + ((b.raio - a.raio) * (t - a.t)) / (b.t - a.t); };
/* a barra da manga e a da calça são uma parede quase de través: o raio salta de um ponto do perfil ao seguinte. O salto sai da conta do aperto, e o anel estreito, que desce ao longo do vão entre dois anéis, fica */
const SALTO = 0.05;
const semBarras = (p) => { let k = 1; return p.map((x, i) => { if (i) { const q = x.raio / p[i - 1].raio; if (Math.abs(q - 1) > SALTO) k /= q; } return { ...x, raio: x.raio * k }; }); };
/** O repouso no meio de cada osso: `aperto`, quanto o contorno, em partes da largura pedida, desce abaixo dos dois lados dele, medido sobre a reta que vai de uma ponta à outra; e `desigual`, a maior diferença de raio contra o osso par. */
export function medirRepouso(comprimentos) {
  const por = new Map(comprimentos.map((c) => [c.osso, c]));
  return comprimentos.map((c) => {
    const p = semBarras(c.perfil.map((x) => ({ ...x, raio: x.raio / x.pedido }))); if (p.length < 3) return { osso: c.osso, aperto: 0, ondeAperto: null, desigual: 0, ondeDesigual: null };
    /* sobre a reta de uma ponta à outra: o membro que afina não esconde o anel estreito */
    const [i0, i1] = [p[0], p.at(-1)], r = p.map((x) => x.raio / (i0.raio + ((i1.raio - i0.raio) * (x.t - i0.t)) / (i1.t - i0.t))), sobe = (l) => { let m = 0; return l.map((x) => (m = Math.max(m, x))); };
    const antes = sobe(r), depois = sobe([...r].reverse()).reverse(); let aperto = 0, onde = null; r.forEach((x, i) => { const a = 1 - x / Math.min(antes[i], depois[i]); if (a > aperto) [aperto, onde] = [a, p[i].t]; });
    const q = por.get(c.par)?.perfil; let desigual = 0, ondeDesigual = null; if (q?.length) for (const x of c.perfil) { if (x.t < q[0].t || x.t > q.at(-1).t) continue; const a = 1 - x.raio / noPerfil(q, x.t); if (Math.abs(a) > Math.abs(desigual)) [desigual, ondeDesigual] = [a, x.t]; }
    return { osso: c.osso, aperto, ondeAperto: onde, desigual, ondeDesigual };
  });
}

/** Uma postura, com os vértices já deformados nela. Por osso: `dobra`, a área da pele do meio dele cuja normal sai mais de 75 graus da que os ossos pedem, em seções
 *  do membro, com o lugar dela em fração do comprimento; e `largura`, a menor largura do contorno sobre a do repouso no mesmo lugar. */
export function medirComprimentos(comprimentos, prep, postura, D) {
  const { posicoes, orientacoes } = cinematicaDireta(prep, postura); const lugar = (n) => vezes(posicoes[prep.indice.get(n)], 1000);
  return comprimentos.map((c) => {
    let area = 0, onde = 0;
    for (const x of c.doOsso) {
      if (x.t <= c.meio[0] || x.t >= c.meio[1]) continue; let e = [0, 0, 0]; for (const [n, w] of x.w) e = soma(e, vezes(girar(orientacoes[prep.indice.get(n)], x.n), w));
      const d = normalDe(D, x.f), t = tamanho(d); if (escalar(d, e) >= VIRA * t * tamanho(e)) continue; area += t / 2; onde += (x.t * t) / 2;
    }
    const r = { osso: c.osso, area, dobra: area / c.secao, ondeDobra: area ? onde / area : null, largura: null, ondeLargura: null };
    const a = lugar(c.osso), eixo = unitario(menos(lugar(c.ponta), a)), agora = contornos(D, c.faces, a, eixo, c.cortes.map((k) => k.t * c.comprimento));
    c.cortes.forEach((k, i) => { if (!agora[i]) return; const l = agora[i].largura / k.largura; if (r.largura === null || l < r.largura) [r.largura, r.ondeLargura] = [l, k.t]; });
    return r;
  });
}
/** Junta em `piores`, um mapa por osso, o que `medirComprimentos` deu no instante `em`, que na pose não há: a maior dobra e a menor largura, cada uma com o seu. */
export function pioresDoOsso(piores, medidas, em) {
  for (const r of medidas) {
    if (!piores.has(r.osso)) piores.set(r.osso, { osso: r.osso, area: 0, dobra: 0, ondeDobra: null, largura: null }); const p = piores.get(r.osso);
    if (r.dobra > p.dobra) Object.assign(p, { area: r.area, dobra: r.dobra, ondeDobra: r.ondeDobra, emDobra: em });
    if (r.largura !== null && (p.largura === null || r.largura < p.largura)) Object.assign(p, { largura: r.largura, ondeLargura: r.ondeLargura, emLargura: em });
  }
  return piores;
}
