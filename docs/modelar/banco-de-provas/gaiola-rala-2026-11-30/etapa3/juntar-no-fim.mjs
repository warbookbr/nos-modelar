/* juntar-no-fim.mjs — a outra ordem, só para medir: a receita roda inteira sobre a malha uniforme (as aberturas, as booleanas e os frisos veem a
 * chapa de sempre) e a junção acontece DEPOIS do último passo, só nas faces da gaiola cujos filhos nenhum passo tocou.
 *
 * `capturar(base, passos)` devolve um registro que, em cada passo `subdivisao` com origem, espessura e nível maior que zero, guarda os filhos de
 * cada face da gaiola por pele, com o `vs` entregue. `juntarNoFim(neutro, capturas, { tolMm })` junta no neutro final: o grupo entra quando todos os
 * filhos existem com o mesmo `vs`, são coplanares a `tolMm`, a união tem um laço só e nenhuma outra face usa os vértices de dentro; depois sai todo
 * vértice que só duas faces juntadas usam, com os mesmos dois vizinhos (a regra de `juntar.mjs`). Muda o neutro no lugar e devolve as contagens. */
import { coplanares, bordaDaUniao, normalDeNewell } from '../../chapa-plana-2026-11-30/juntar-coplanares.mjs';
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export function capturar(base, passos) {
  const capturas = []; let volta = -1;
  const registro = {
    ...base,
    resolver(nome, ...resto) {
      const r = base.resolver(nome, ...resto); volta++;
      const p = passos[volta];
      if (!r || nome !== 'subdivisao' || !p || p[1].origemId == null || p[1].espessura == null || (p[1].niveis ?? 2) === 0) return r;
      return Object.freeze({ ...r, executar: (st, args, i) => {
        const n = st.orfaos.length; r.executar(st, args, i); if (st.orfaos.length !== n) return;
        const chapa = st.chapas.at(-1); const reg = st.origens.get(args.origemId)[0];
        let dono = chapa.faces.flatMap((f, k) => f.map(() => k)); for (let q = 1; q < chapa.niveis; q++) dono = dono.flatMap((x) => [x, x, x, x]);
        for (const pele of ['externa', 'interna']) {
          const grupos = new Map(); reg[pele].forEach((id, j) => { const g = grupos.get(dono[j]) ?? []; g.push([id, st.F.get(id).vs.join(',')]); grupos.set(dono[j], g); });
          capturas.push({ passo: i, origemId: args.origemId, pele, grupos: [...grupos.values()].filter((g) => g.length > 1) });
        }
      } });
    },
  };
  return { registro, capturas };
}

export function juntarNoFim(neutro, capturas, { tolMm = 1e-6 } = {}) {
  const F = neutro.F, V = neutro.V; const stats = { grupos: 0, intactos: 0, juntados: 0, naoCoplanares: 0, semLaco: 0, usadosPorFora: 0, facesTiradas: 0, verticesDeDentro: 0, deDuasTirados: 0, deDuasQueFicam: 0 };
  const incidencia = new Map(); for (const f of F.values()) for (const v of f.vs) incidencia.set(v, (incidencia.get(v) ?? 0) + 1);
  const juntadas = new Set();
  for (const c of capturas) for (const g of c.grupos) {
    stats.grupos++;
    if (!g.every(([id, vs]) => F.get(id)?.vs.join(',') === vs)) continue;
    stats.intactos++;
    const vss = g.map(([id]) => F.get(id).vs);
    if (!coplanares(vss.map((vs) => vs.map((v) => V.get(v))), tolMm)) { stats.naoCoplanares++; continue; }
    const laco = bordaDaUniao(vss); if (!laco) { stats.semLaco++; continue; }
    const noLaco = new Set(laco); const dentro = new Set(vss.flat().filter((v) => !noLaco.has(v)));
    let ocupado = false; for (const v of dentro) { let n = 0; for (const vs of vss) for (const x of vs) if (x === v) n++; if (n !== incidencia.get(v)) ocupado = true; }
    if (ocupado) { stats.usadosPorFora++; continue; }
    const [primeiro, ...resto] = g.map(([id]) => id); const f0 = F.get(primeiro);
    const arestas = new Set(laco.map((v, k) => `${v},${laco[(k + 1) % laco.length]}`));
    const quebras = []; for (const [id] of g) for (const q of F.get(id).quebras ?? []) if (arestas.has(`${q[0]},${q[1]}`) || arestas.has(`${q[1]},${q[0]}`)) quebras.push(q);
    const nova = { ...f0, vs: laco }; if (quebras.length) nova.quebras = quebras; else delete nova.quebras;
    for (const id of resto) F.delete(id); F.set(primeiro, nova); for (const v of dentro) V.delete(v);
    juntadas.add(primeiro); stats.juntados++; stats.facesTiradas += resto.length; stats.verticesDeDentro += dentro.size;
  }
  /* o vértice que só duas faces juntadas usam, com os mesmos dois vizinhos */
  const usos = new Map(); for (const f of F.values()) for (const v of f.vs) { const l = usos.get(v); if (l) l.push(f); else usos.set(v, [f]); }
  const candidatos = new Set(); for (const id of juntadas) for (const v of F.get(id).vs) candidatos.add(v);
  for (const v of [...candidatos].sort((x, y) => (x < y ? -1 : x > y ? 1 : 0))) {
    const fs = usos.get(v);
    if (fs.length !== 2 || !fs.every((f) => juntadas.has(f.id) && f.vs.length >= 4)) continue;
    const viz = fs.map((f) => { const k = f.vs.indexOf(v), n = f.vs.length; return [f.vs[(k - 1 + n) % n], f.vs[(k + 1) % n]]; });
    if (!(viz[0][0] === viz[1][1] && viz[0][1] === viz[1][0])) { stats.deDuasQueFicam++; continue; }
    let simples = true;
    for (let q = 0; q < 2 && simples; q++) {
      const f = fs[q]; const N = normalDeNewell(f.vs.map((x) => V.get(x))); const lN = Math.hypot(...N);
      const [a, b] = viz[q].map((x) => V.get(x)); const p = V.get(v);
      const lado = (u, w, x) => dot(cruz(sub(w, u), sub(x, u)), N) / lN;
      if (!(lado(a, p, b) > 1e-9 * Math.max(Math.hypot(...sub(p, a)), Math.hypot(...sub(b, p))) ** 2)) continue;
      for (const x of f.vs) { if (x === v || x === viz[q][0] || x === viz[q][1]) continue; const c = V.get(x); if (lado(a, p, c) >= 0 && lado(p, b, c) >= 0 && lado(b, a, c) >= 0) { simples = false; break; } }
    }
    if (!simples) { stats.deDuasQueFicam++; continue; }
    for (const f of fs) {
      const k = f.vs.indexOf(v), n = f.vs.length; const a = f.vs[(k - 1 + n) % n], b = f.vs[(k + 1) % n];
      f.vs = f.vs.filter((x) => x !== v);
      if (f.quebras) { const dele = f.quebras.filter((e) => e.includes(v)); f.quebras = f.quebras.filter((e) => !e.includes(v)); if (dele.length === 2) f.quebras.push(a < b ? [a, b] : [b, a]); if (!f.quebras.length) delete f.quebras; }
    }
    V.delete(v); stats.deDuasTirados++;
  }
  return stats;
}
