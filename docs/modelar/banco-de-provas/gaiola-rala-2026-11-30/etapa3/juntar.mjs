/* juntar.mjs — o protótipo da etapa 3 (fora do núcleo, só para medir): a junção dos filhos coplanares em TODO passo `subdivisao` da receita.
 *
 * A função que junta é a do banco de provas da chapa plana (`chapa-plana-2026-11-30/juntar-coplanares.mjs`, `juntarChapa`), sem mudança. O que é
 * daqui: o registro que envolve todo passo `subdivisao` com origem, espessura e nível maior que zero (no furgão de hoje, 29 dos 34), e não só a
 * chapa da carroceria; a marca `chapa.juntada` em `st.chapas[]`, que é a que a cópia do núcleo com o ensaio (`nucleo-etapa3.patch`) lê no lugar da
 * opção do passo; e a lista `st.verticesDaJuncao`, os vértices que a junção deixa com duas faces.
 *
 *   friso: 'simulado'  devolve a malha uniforme da chapa durante o passo do friso de superfície e junta de novo depois (núcleo como está)
 *          'nucleo'    não faz nada: é o friso do ensaio que lê a pele guardada pela marca `chapa.juntada`
 *   opcoes             as de `juntarChapa`: `tolMm` (padrão 1e-6), `tirarAlinhados`, `triangulos`
 *   exigirTriangulacao recusa a junção da face cujo polígono a `triangularFace` do núcleo parte com triângulo virado ou sem área, e tenta antes
 *                      as outras rotações do laço (o leque do núcleo sai do canto 0); a face que não serve em nenhuma rotação fica uniforme */
import { juntarChapa, normalDeNewell } from '../../chapa-plana-2026-11-30/juntar-coplanares.mjs';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** A triangulação do núcleo serve para o polígono? Todo triângulo com área positiva sobre a normal de Newell, e a soma igual à área do polígono. */
export function triangulacaoServe(triangularFace, pts) {
  const N = normalDeNewell(pts); const dobro = Math.hypot(...N); if (!(dobro > 0)) return false;
  const u = N.map((x) => x / dobro); let soma = 0; let maior = 0;
  for (let k = 0; k < pts.length; k++) maior = Math.max(maior, Math.hypot(...sub(pts[(k + 1) % pts.length], pts[k])));
  const tri = triangularFace(pts);
  if (!tri || tri.length !== pts.length - 2) return false;
  for (const [a, b, c] of tri) {
    const A = dot(cruz(sub(pts[b], pts[a]), sub(pts[c], pts[a])), u);
    if (!(A > 1e-12 * maior * maior)) return false;
    soma += A;
  }
  return Math.abs(soma - dobro) <= 1e-9 * dobro;
}

/** Os vértices com exatamente duas faces entre os das faces dadas (a malha inteira de `st`). */
export function verticesDeDuasFaces(st, ids) {
  const quer = new Set(); for (const id of ids) { const f = st.F.get(id); if (f) for (const v of f.vs) quer.add(v); }
  const n = new Map();
  for (const f of st.F.values()) for (const v of f.vs) if (quer.has(v)) n.set(v, (n.get(v) ?? 0) + 1);
  return [...n].filter(([, k]) => k === 2).map(([v]) => v);
}

export function registroComJuncaoGeral(base, { passos, friso = 'simulado', juntar = true, exigirTriangulacao = null, so = null, tirarDeDuasFaces = false, ...opcoes } = {}, aoJuntar = () => {}) {
  const porOrigem = new Map(); const contas = { passosEnvolvidos: 0, frisosSimulados: 0, frisosQueMexeramNaChapa: 0, chapas: [] }; let volta = -1;
  const querEnvolver = (nome) => {
    volta++;
    const p = passos[volta];
    if (!p || p[0] !== nome) throw new Error(`registroComJuncaoGeral: o resolver foi chamado para '${nome}' na volta ${volta}, e o passo ${volta} é '${p?.[0]}'`);
    if (nome === 'subdivisao') return p[1].origemId != null && p[1].espessura != null && (p[1].niveis ?? 2) !== 0 && (!so || so.includes(p[1].origemId));
    if (nome === 'friso') return friso === 'simulado' && p[1].superficie?.op === 'subdivisao';
    return false;
  };
  return {
    ...base,
    contas,
    resolver(nome, ...resto) {
      const r = base.resolver(nome, ...resto);
      if (!r || !querEnvolver(nome)) return r;
      contas.passosEnvolvidos++;
      if (r.nome === 'friso') {
        const executar = (st, args, i) => {
          const juntada = porOrigem.get(args.superficie.id);
          if (!juntada) return r.executar(st, args, i);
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
      const executar = (st, args, i) => {
        const recusas = st.orfaos.length;
        r.executar(st, args, i);
        if (st.orfaos.length !== recusas) return;
        if (!juntar) { contas.chapas.push({ passo: i, origemId: args.origemId, identidade: true }); return; }
        const t0 = performance.now();
        const stats = juntarChapa(st, { origemId: args.origemId, passo: i, ...opcoes });
        const chapa = st.chapas.at(-1); const registro = st.origens.get(args.origemId)[0];
        /* o vértice que só duas faces juntadas usam, com os mesmos dois vizinhos nas duas, sai das duas, alinhado ou não: as duas são planas e dividem duas arestas
           seguidas, logo estão no mesmo plano (ou o vértice está na reta em que os dois planos se cortam), e a união delas não muda; muda só a divisa entre as duas.
           É a regra do `tirarValenciaDois` da abertura por contorno, com uma conferência a mais: na face em que o canto é saliente, nenhum outro canto dela cai no
           triângulo que sai, de modo que as duas continuam polígonos simples. */
        let deDuasTirados = 0, deDuasQueFicam = 0, deCurvaQueFicam = 0;
        if (tirarDeDuasFaces) {
          const grupoDe = new Map(); for (const g of stats.desfazer) for (const final of g.finais) grupoDe.set(final[0], [g, final]);
          const deCurva = new Set((chapa.curvas ?? []).flatMap((c) => c.ids));
          const usos = new Map();
          for (const f of st.F.values()) for (const v of f.vs) { const l = usos.get(v); if (l) l.push(f); else usos.set(v, [f]); }
          const candidatos = new Set(); for (const g of stats.desfazer) for (const [, f] of g.finais) for (const v of f.vs) candidatos.add(v);
          for (const v of [...candidatos].sort((x, y) => x - y)) {
            const fs = usos.get(v);
            if (fs.length !== 2 || !fs.every((f) => grupoDe.has(f.id) && f.vs.length >= 4)) continue;
            if (deCurva.has(v)) { deCurvaQueFicam++; continue; } // o vértice de uma curva declarada do passo fica (a medida da emenda o lê)
            const viz = fs.map((f) => { const k = f.vs.indexOf(v), n = f.vs.length; return [f.vs[(k - 1 + n) % n], f.vs[(k + 1) % n]]; });
            if (!(viz[0][0] === viz[1][1] && viz[0][1] === viz[1][0])) { deDuasQueFicam++; continue; }
            let simples = true;
            for (let q = 0; q < 2 && simples; q++) {
              const f = fs[q]; const pts = f.vs.map((x) => st.V.get(x)); const N = normalDeNewell(pts); const lN = Math.hypot(...N);
              const [a, b] = viz[q].map((x) => st.V.get(x)); const p = st.V.get(v);
              const lado = (u, w, x) => dot(cruz(sub(w, u), sub(x, u)), N) / lN;
              const A = lado(a, p, b); const escala = Math.max(Math.hypot(...sub(p, a)), Math.hypot(...sub(b, p))) ** 2;
              if (!(A > 1e-9 * escala)) continue; // reentrante ou alinhado nesta face: o triângulo é da outra
              for (const x of f.vs) { if (x === v || x === viz[q][0] || x === viz[q][1]) continue; const c = st.V.get(x); if (lado(a, p, c) >= 0 && lado(p, b, c) >= 0 && lado(b, a, c) >= 0) { simples = false; break; } }
            }
            if (!simples) { deDuasQueFicam++; continue; }
            for (const f of fs) {
              const k = f.vs.indexOf(v), n = f.vs.length; const a = f.vs[(k - 1 + n) % n], b = f.vs[(k + 1) % n];
              f.vs = f.vs.filter((x) => x !== v);
              if (f.quebras) { const dele = f.quebras.filter((e) => e.includes(v)); f.quebras = f.quebras.filter((e) => !e.includes(v)); if (dele.length === 2) f.quebras.push(a < b ? [a, b] : [b, a]); if (!f.quebras.length) delete f.quebras; }
              const [g, final] = grupoDe.get(f.id); g.vertices.push([v, st.V.get(v)]); final[2] = f.vs.join(',');
            }
            st.V.delete(v); deDuasTirados++;
          }
        }
        /* a rotação do laço que a triangulação do núcleo parte certo; a que não tem volta a ser uniforme */
        let giradas = 0, devolvidas = 0;
        if (exigirTriangulacao) {
          const manter = [];
          for (const g of stats.desfazer) {
            let serve = true;
            for (const final of g.finais) {
              const f = final[1]; if (f.vs.length < 4) continue;
              let achou = false;
              for (let k = 0; k < f.vs.length && !achou; k++) {
                const vs = [...f.vs.slice(k), ...f.vs.slice(0, k)];
                if (triangulacaoServe(exigirTriangulacao, vs.map((v) => st.V.get(v)))) { if (k) { f.vs = vs; final[2] = vs.join(','); giradas++; } achou = true; }
              }
              if (!achou) serve = false;
            }
            if (serve) { manter.push(g); continue; }
            /* devolve a face uniforme: só vale sem `tirarAlinhados`, em que o vizinho não perdeu vértice */
            if (opcoes.tirarAlinhados || tirarDeDuasFaces) { manter.push(g); stats.semTriangulacaoDoNucleo = (stats.semTriangulacaoDoNucleo ?? 0) + 1; continue; }
            const primeiro = g.finais[0][0]; const idsOriginais = g.originais.map(([id]) => id);
            for (const [id] of g.finais) st.F.delete(id);
            for (const [v, p] of g.vertices) st.V.set(v, p);
            for (const [id, f] of g.originais) st.F.set(id, f);
            for (const k of Object.keys(registro)) if (Array.isArray(registro[k]) && registro[k].every((x) => typeof x === 'number')) registro[k] = registro[k].flatMap((id) => (id === primeiro ? idsOriginais : [id]));
            devolvidas++;
          }
          stats.desfazer.length = 0; stats.desfazer.push(...manter);
        }
        porOrigem.set(args.origemId, stats.desfazer);
        /* a marca que o núcleo do ensaio lê: de cada face da pele (índice do passo) para a face juntada que a substituiu, com o `vs` entregue */
        const doFilho = new Map();
        for (const g of stats.desfazer) for (const [idOriginal] of g.originais) doFilho.set(idOriginal, g.finais.map(([id, , vs]) => ({ id, vs })));
        const finais = stats.desfazer.flatMap((g) => g.finais.map(([id]) => id));
        const duas = verticesDeDuasFaces(st, finais);
        if (friso === 'nucleo') chapa.juntada = { doFilho };
        (st.verticesDaJuncao ??= new Set()); for (const v of duas) st.verticesDaJuncao.add(v);
        const tri = (ids) => ids.reduce((s, id) => s + (st.F.get(id)?.vs.length ?? 2) - 2, 0);
        const linha = { passo: i, origemId: args.origemId, ms: performance.now() - t0, gaiola: stats.gaiola, facesDepois: registro.faces.length, triangulosDepois: tri(registro.faces), externa: stats.peles.externa, interna: stats.peles.interna, verticesRemovidos: stats.verticesRemovidos, alinhadosTirados: stats.alinhadosTirados ?? 0, deDuasTirados, deDuasQueFicam, deCurvaQueFicam, verticesDeDuasFaces: duas.length, giradas, devolvidas, semTriangulacaoDoNucleo: stats.semTriangulacaoDoNucleo ?? 0 };
        contas.chapas.push(linha); aoJuntar(linha);
      };
      return Object.freeze({ ...r, executar });
    },
  };
}
