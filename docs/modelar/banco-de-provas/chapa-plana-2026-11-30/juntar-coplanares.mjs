/* juntar-coplanares.mjs — o protótipo da fatia 1 do plano da chapa plana (fora do núcleo, só para medir).
 *
 * Envolve a operação `subdivisao` do registro: roda a operação do núcleo como ela é e, no fim do passo da chapa (a `origemId` pedida), junta
 * os filhos coplanares de cada face da gaiola numa face só, na pele de fora e na de dentro, cada uma pelo próprio critério. Os passos seguintes
 * (aberturas, frisos, booleanas, divisão por contorno, limpeza de lascas) rodam sobre a malha juntada, pelo executor de sempre.
 *
 *   critério   os vértices dos filhos de uma face da gaiola ficam a até `tolMm` do plano do primeiro filho (padrão 1e-6 mm) e todo filho
 *              olha para o lado do primeiro; senão a face da gaiola fica uniforme.
 *   polígono   a borda da união dos filhos, com TODOS os vértices dela (o meio da aresta da gaiola fica: a vizinha, juntada ou não, continua
 *              ligada sem T). Só saem os vértices de dentro da face da gaiola, e só se nenhuma outra face os cita nem uma curva declarada os usa.
 *   variante   `triangulos: 'nenhuma'` deixa o polígono; `'transicao'` parte em triângulos sem canto alinhado a face juntada que tem uma
 *              aresta da gaiola vizinha de uma face NÃO juntada (a região curva); `'todas'` parte toda face juntada que tem canto alinhado.
 *
 * O que sai e o que fica: `st.chapas[].pele` fica uniforme; os ids que sobram são os da malha uniforme, na mesma posição; os ids novos (os
 * triângulos da variante) vêm do fim do bloco de ids do passo. As listas da origem (`faces`, `externa`, `interna`, `borda`) são
 * reescritas. Nada daqui entra no núcleo. */

import { idDoPasso } from '../../../../procedural/nucleo/nucleo.js';

const M = 1000; // coordenada em metro; a tolerância em milímetro

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norma = (a) => Math.hypot(a[0], a[1], a[2]);

/** A normal de Newell do polígono (comprimento = dobro da área). */
export function normalDeNewell(pts) {
  const n = [0, 0, 0];
  for (let k = 0; k < pts.length; k++) {
    const p = pts[k], q = pts[(k + 1) % pts.length];
    n[0] += (p[1] - q[1]) * (p[2] + q[2]); n[1] += (p[2] - q[2]) * (p[0] + q[0]); n[2] += (p[0] - q[0]) * (p[1] + q[1]);
  }
  return n;
}

/** Os cantos alinhados do polígono: o vértice em que a aresta que chega e a que sai seguem na mesma reta (ângulo de 180 graus). */
export function cantosAlinhados(pts, { cosMin = 1 - 1e-9 } = {}) {
  const n = pts.length; let c = 0;
  for (let k = 0; k < n; k++) {
    const u = sub(pts[k], pts[(k - 1 + n) % n]), v = sub(pts[(k + 1) % n], pts[k]);
    const lu = norma(u), lv = norma(v);
    if (lu > 0 && lv > 0 && dot(u, v) / (lu * lv) >= cosMin) c++;
  }
  return c;
}

/** Os filhos são coplanares a `tolMm` e olham para o mesmo lado? `listas` é a lista de listas de pontos. */
export function coplanares(listas, tolMm) {
  const n0 = normalDeNewell(listas[0]); const l0 = norma(n0);
  if (!(l0 > 0)) return false;
  const u = [n0[0] / l0, n0[1] / l0, n0[2] / l0]; const p0 = listas[0][0];
  for (const pts of listas) {
    for (const p of pts) if (Math.abs(dot(sub(p, p0), u)) * M > tolMm) return false;
    if (dot(normalDeNewell(pts), u) <= 0) return false;
  }
  return true;
}

/** A borda da união das faces (listas de ids de vértice, no mesmo enrolamento): o laço único, ou null quando é mais de um ou pinça. */
export function bordaDaUniao(faces) {
  const dirigidas = new Set();
  for (const f of faces) for (let k = 0; k < f.length; k++) dirigidas.add(`${f[k]}>${f[(k + 1) % f.length]}`);
  const proximo = new Map(); let total = 0;
  for (const f of faces) for (let k = 0; k < f.length; k++) {
    const a = f[k], b = f[(k + 1) % f.length];
    if (dirigidas.has(`${b}>${a}`)) continue;
    if (proximo.has(a)) return null;
    proximo.set(a, b); total++;
  }
  if (!total) return null;
  const inicio = proximo.keys().next().value; const laco = [inicio];
  for (let v = proximo.get(inicio); v !== inicio; v = proximo.get(v)) { if (v === undefined || laco.length > total) return null; laco.push(v); }
  return laco.length === total ? laco : null;
}

/** Triangula o polígono plano sem triângulo degenerado: corta a orelha de maior ângulo mínimo, e nunca a que tem vértice do polígono sobre ela. */
export function triangularSemAlinhados(pts) {
  const n = pts.length; const N = normalDeNewell(pts); const eixo = [0, 1, 2].sort((a, b) => Math.abs(N[b]) - Math.abs(N[a]))[0];
  const [i, j] = [[1, 2], [2, 0], [0, 1]][eixo]; const sinal = N[eixo] >= 0 ? 1 : -1;
  const P = pts.map((p) => [p[i], p[j]]);
  const area2 = (a, b, c) => ((P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0])) * sinal;
  const lado = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]);
  const idx = [...Array(n).keys()]; const saida = [];
  const escala = Math.max(...pts.map((p) => norma(p))) || 1;
  while (idx.length > 3) {
    let melhor = -1, nota = -Infinity;
    for (let k = 0; k < idx.length; k++) {
      const a = idx[(k - 1 + idx.length) % idx.length], b = idx[k], c = idx[(k + 1) % idx.length];
      const A = area2(a, b, c);
      const lados = [lado(a, b), lado(b, c), lado(c, a)];
      if (!(A > 1e-9 * Math.max(...lados) ** 2)) continue; // convexa e sem degenerar
      let dentro = false;
      for (const d of idx) {
        if (d === a || d === b || d === c) continue;
        if (area2(a, b, d) >= -1e-12 * escala && area2(b, c, d) >= -1e-12 * escala && area2(c, a, d) >= -1e-12 * escala) { dentro = true; break; }
      }
      if (dentro) continue;
      /* o menor ângulo do triângulo: o seno dele é 2A sobre o produto dos dois lados que o fecham */
      const seno = Math.min(...[[0, 1, 2], [1, 2, 0], [2, 0, 1]].map(([x, y]) => A / (lados[x] * lados[y])));
      if (seno > nota) { nota = seno; melhor = k; }
    }
    if (melhor < 0) return null;
    const a = idx[(melhor - 1 + idx.length) % idx.length], b = idx[melhor], c = idx[(melhor + 1) % idx.length];
    saida.push([a, b, c]); idx.splice(melhor, 1);
  }
  const [a, b, c] = idx;
  if (!(area2(a, b, c) > 1e-9 * Math.max(lado(a, b), lado(b, c), lado(c, a)) ** 2)) return null;
  saida.push([a, b, c]);
  return saida;
}

const dono = (faces, niveis) => {
  if (niveis === 0) return faces.map((_, k) => k);
  let d = faces.flatMap((f, k) => f.map(() => k));
  for (let n = 1; n < niveis; n++) d = d.flatMap((x) => [x, x, x, x]);
  return d;
};

/** Junta a chapa do passo recém-executado. Devolve as contagens; muda `st` no lugar. */
export function juntarChapa(st, { origemId, passo, tolMm = 1e-6, triangulos = 'nenhuma', peles: soPeles = ['externa', 'interna'], filtro = 'todas', tirarAlinhados = false } = {}) {
  const chapa = st.chapas?.at(-1);
  if (!chapa || chapa.origemId !== origemId) throw new Error(`juntarChapa: a última chapa não é a origem ${origemId}`);
  const registro = st.origens.get(origemId)?.[0];
  if (!registro?.espessura) throw new Error('juntarChapa: a origem não tem as peles externa e interna');
  const dosFilhos = dono(chapa.faces, chapa.niveis);
  const stats = { gaiola: chapa.faces.length, peles: {}, triangulosNovos: 0, };
  /* a face da gaiola é juntada em cada pele? A transição é a que encosta, por aresta da gaiola, numa face não juntada da MESMA pele */
  const aresta = new Map();
  chapa.faces.forEach((f, k) => f.forEach((a, j) => { const b = f[(j + 1) % f.length]; const c = a < b ? `${a},${b}` : `${b},${a}`; (aresta.get(c) ?? aresta.set(c, []).get(c)).push(k); }));
  const incidencia = new Map();
  for (const f of st.F.values()) for (const v of f.vs) incidencia.set(v, (incidencia.get(v) ?? 0) + 1);
  const deCurva = new Set((chapa.curvas ?? []).flatMap((c) => c.ids));
  const trocas = new Map(); const removerV = new Set();
  const desfazer = [];
  const peles = [['externa', registro.externa], ['interna', registro.interna]];
  const plano = {};
  for (const [nome, lista] of peles) {
    if (lista.length !== dosFilhos.length) throw new Error(`juntarChapa: a pele ${nome} tem ${lista.length} faces e a descendência da gaiola ${dosFilhos.length}`);
    const grupos = new Map();
    lista.forEach((id, j) => { const g = grupos.get(dosFilhos[j]) ?? []; g.push(id); grupos.set(dosFilhos[j], g); });
    const pt = (v) => st.V.get(v);
    const juntaveis = new Map(); const contagem = { gaiola: grupos.size, coplanar: 0, juntada: 0, naoCoplanar: 0, semLaco: 0, usadoPorFora: 0, deCurva: 0, verticesRemovidos: 0, facesTiradas: 0 };
    for (const [g, ids] of grupos) {
      if (ids.length < 2) continue;
      const vss = ids.map((id) => st.F.get(id).vs);
      if (!coplanares(vss.map((vs) => vs.map(pt)), tolMm)) { contagem.naoCoplanar++; continue; }
      contagem.coplanar++;
      const laco = bordaDaUniao(vss);
      if (!laco) { contagem.semLaco++; continue; }
      const noLaco = new Set(laco); const dentro = new Set(vss.flat().filter((v) => !noLaco.has(v)));
      let ocupado = false, curva = false;
      for (const v of dentro) {
        if (deCurva.has(v)) curva = true;
        let n = 0; for (const vs of vss) for (const x of vs) if (x === v) n++;
        if (n !== incidencia.get(v)) ocupado = true;
      }
      if (curva) { contagem.deCurva++; continue; }
      if (ocupado) { contagem.usadoPorFora++; continue; }
      juntaveis.set(g, { ids, vss, laco, dentro });
    }
    for (const [g, j] of juntaveis) {
      const ehTransicao = chapa.faces[g].some((a, k) => {
        const b = chapa.faces[g][(k + 1) % chapa.faces[g].length]; const vizinhas = aresta.get(a < b ? `${a},${b}` : `${b},${a}`).filter((x) => x !== g);
        return vizinhas.some((x) => !juntaveis.has(x) && grupos.get(x).length > 1);
      });
      j.transicao = ehTransicao;
    }
    /* ensaio de isolamento: só uma pele, ou só as faces de transição, ou só as que não são */
    for (const [g, j] of [...juntaveis]) {
      if (!soPeles.includes(nome) || (filtro === 'semTransicao' && j.transicao) || (filtro === 'soTransicao' && !j.transicao)) juntaveis.delete(g);
    }
    plano[nome] = { grupos, juntaveis, contagem, pt };
  }
  /* aplica */
  /* Os ids dos triângulos vêm do fim do bloco do passo, nunca da reserva dos ids que a junção liberou: um id liberado por uma face e reusado como triângulo de outra
     faria o friso simulado, que devolve a malha uniforme de um grupo, apagar o triângulo de outro. */
  let proximoK = registro.faces.length;
  const novoId = () => { stats.idsDeFora = (stats.idsDeFora ?? 0) + 1; return idDoPasso(passo, proximoK++); };
  for (const [nome] of peles) {
    const { juntaveis, contagem, pt } = plano[nome];
    for (const [, j] of juntaveis) {
      const [primeiro, ...resto] = j.ids; const f0 = st.F.get(primeiro);
      const g = { originais: j.ids.map((id) => [id, st.F.get(id)]), finais: null, vertices: [...j.dentro].map((v) => [v, st.V.get(v)]) }; desfazer.push(g);
      const pts = j.laco.map(pt);
      const quebras = []; const noLaco = new Set(j.laco.map((v, k) => `${v},${j.laco[(k + 1) % j.laco.length]}`));
      for (const id of j.ids) for (const q of st.F.get(id).quebras ?? []) if (noLaco.has(`${q[0]},${q[1]}`) || noLaco.has(`${q[1]},${q[0]}`)) quebras.push(q);
      const base = { ...f0, vs: j.laco }; if (quebras.length) base.quebras = quebras; else delete base.quebras;
      const quer = triangulos === 'todas' ? cantosAlinhados(pts) > 0 : triangulos === 'transicao' ? j.transicao : false;
      for (const id of resto) { st.F.delete(id); trocas.set(id, []); }
      contagem.facesTiradas += resto.length;
      let tri = quer ? triangularSemAlinhados(pts) : null;
      if (quer && !tri) { contagem.semTriangulacao = (contagem.semTriangulacao ?? 0) + 1; }
      if (tri) {
        const ids = [primeiro];
        for (let k = 1; k < tri.length; k++) ids.push(novoId());
        {
          tri.forEach((t, k) => {
            const vs = t.map((x) => j.laco[x]); const q = quebras.filter((e) => { const a = vs.indexOf(e[0]), b = vs.indexOf(e[1]); return a >= 0 && b >= 0 && ((a + 1) % 3 === b || (b + 1) % 3 === a); });
            const nova = { ...base, id: ids[k], vs }; if (q.length) nova.quebras = q; else delete nova.quebras;
            st.F.set(ids[k], nova);
          });
          trocas.set(primeiro, ids); stats.triangulosNovos += tri.length; contagem.triangulada = (contagem.triangulada ?? 0) + 1;
        } 
      }
      if (!tri) { st.F.set(primeiro, base); trocas.set(primeiro, [primeiro]); }
      g.finais = trocas.get(primeiro).map((id) => [id, st.F.get(id), st.F.get(id).vs.join(',')]); // a booleana reescreve o `vs` no lugar: o objeto sozinho não prova que a face é a mesma
      for (const v of j.dentro) removerV.add(v);
      contagem.juntada++; contagem.verticesRemovidos += j.dentro.size;
      if (j.transicao) contagem.transicao = (contagem.transicao ?? 0) + 1;
    }
    stats.peles[nome] = contagem;
  }
  for (const v of removerV) st.V.delete(v);
  for (const k of Object.keys(registro)) {
    if (Array.isArray(registro[k]) && registro[k].every((x) => typeof x === 'number')) registro[k] = registro[k].flatMap((id) => (trocas.has(id) ? trocas.get(id) : [id]));
  }
  /* o vértice de valência 2 que fica reto nas duas faces juntadas (o meio da aresta da gaiola entre duas faces juntadas e coplanares) sai das duas: a
     booleana recusa o vértice com menos de 3 faces. Os ids ficam com o grupo das duas faces, para o friso simulado restaurar. */
  if (tirarAlinhados) {
    const grupoDe = new Map(); for (const g of desfazer) for (const [id] of g.finais) grupoDe.set(id, g);
    const candidatos = new Map();
    for (const g of desfazer) for (const [id, f] of g.finais) {
      if (f.vs.length < 4) continue;
      const pts = f.vs.map((v) => st.V.get(v));
      for (let k = 0; k < f.vs.length; k++) if (cantosAlinhados([pts[(k - 1 + pts.length) % pts.length], pts[k], pts[(k + 1) % pts.length]]) > 0) candidatos.set(f.vs[k], true);
    }
    const faces = new Map();
    for (const [id, f] of st.F) for (const v of f.vs) if (candidatos.has(v)) (faces.get(v) ?? faces.set(v, []).get(v)).push(f);
    let tirados = 0;
    for (const [v, fs] of faces) {
      if (fs.length !== 2 || !fs.every((f) => grupoDe.has(f.id) && f.vs.length >= 4)) continue;
      const retos = fs.every((f) => { const k = f.vs.indexOf(v); const n = f.vs.length; return cantosAlinhados([st.V.get(f.vs[(k - 1 + n) % n]), st.V.get(v), st.V.get(f.vs[(k + 1) % n])]) > 0; });
      if (!retos) continue;
      for (const f of fs) {
        const k = f.vs.indexOf(v); const n = f.vs.length; const a = f.vs[(k - 1 + n) % n], b = f.vs[(k + 1) % n];
        f.vs = f.vs.filter((x) => x !== v);
        if (f.quebras) { const dele = f.quebras.filter((q) => q.includes(v)); f.quebras = f.quebras.filter((q) => !q.includes(v)); if (dele.length === 2) f.quebras.push(a < b ? [a, b] : [b, a]); if (!f.quebras.length) delete f.quebras; }
        const g = grupoDe.get(f.id); g.vertices.push([v, st.V.get(v)]); g.finais.find(([id]) => id === f.id)[2] = f.vs.join(',');
      }
      removerV.add(v); tirados++;
    }
    stats.alinhadosTirados = tirados;
  }
  Object.defineProperty(stats, 'desfazer', { value: desfazer, enumerable: false });
  stats.verticesRemovidos = removerV.size; stats.facesTiradas = peles.reduce((s, [n]) => s + stats.peles[n].facesTiradas, 0);
  return stats;
}

/** O registro de operações com a `subdivisao` da chapa envolvida. `aoJuntar(stats, ms)` recebe as contagens. */
export function registroComJuncao(base, { origemId = 1, juntar = true, frisoComPele = true, passos = null, ...opcoes } = {}, aoJuntar = () => {}) {
  let juntada = null; const contas = { frisosSimulados: 0, frisosQueMexeramNaChapa: 0, passosEnvolvidos: 0 }; let volta = -1;
  /* Envolver uma operação tira o passo do caminho rápido do executor (o retrato inteiro da malha é refeito depois dele). Com os `passos` da receita, só
     o passo da chapa e os frisos da superfície dela são envolvidos; o resolver é chamado uma vez por passo, e o nome é conferido. */
  const querEnvolver = (nome) => {
    volta++;
    if (!passos) return true;
    const p = passos[volta];
    if (!p || p[0] !== nome) throw new Error(`registroComJuncao: o resolver foi chamado para '${nome}' na volta ${volta}, e o passo ${volta} é '${p?.[0]}'`);
    if (nome === 'subdivisao') return p[1].origemId === origemId;
    if (nome === 'friso') return p[1].superficie?.op === 'subdivisao' && p[1].superficie?.id === origemId;
    return false;
  };
  return {
    ...base,
    contas,
    resolver(nome, ...resto) {
      const r = base.resolver(nome, ...resto);
      if (r && !querEnvolver(nome)) return r;
      if (r) contas.passosEnvolvidos++;
      if (r && r.nome === 'friso' && frisoComPele) {
        /* O friso de hoje relê a chapa por id e por posição, supondo a malha uniforme (`linhaNaSuperficie`). A fatia 2 o faz ler `st.chapas[].pele`;
           aqui a simulação devolve a malha uniforme da chapa só durante o passo do friso e a junta de novo depois. */
        const executar = (st, args, i) => {
          if (!juntada) return r.executar(st, args, i);
          /* só os grupos que ninguém mais mexeu: o que uma booleana cortou depois fica como está */
          const intactos = juntada.filter((g) => g.finais.every(([id, f, vs]) => st.F.get(id) === f && f.vs.join(',') === vs));
          for (const g of intactos) for (const [id] of g.finais) st.F.delete(id);
          for (const g of intactos) { for (const [v, p] of g.vertices) st.V.set(v, p); for (const [id, f] of g.originais) st.F.set(id, f); }
          try { r.executar(st, args, i); } finally {
            contas.frisosSimulados++;
            if (intactos.some((g) => g.originais.some(([id, f]) => st.F.get(id) !== f))) contas.frisosQueMexeramNaChapa++;
            for (const g of intactos) for (const [id] of g.originais) st.F.delete(id);
            for (const g of intactos) { for (const [id, f] of g.finais) st.F.set(id, f); for (const [v] of g.vertices) st.V.delete(v); }
          }
        };
        return Object.freeze({ ...r, executar });
      }
      if (!r || r.nome !== 'subdivisao') return r;
      const executar = (st, args, i) => {
        r.executar(st, args, i);
        if (args.origemId !== origemId) return;
        if (!juntar) { aoJuntar({ identidade: true }, 0); return; }
        const t0 = performance.now();
        const stats = juntarChapa(st, { origemId, passo: i, ...opcoes });
        juntada = stats.desfazer;
        aoJuntar(stats, performance.now() - t0);
      };
      return Object.freeze({ ...r, executar });
    },
  };
}
