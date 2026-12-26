/* animacao.js — animação rígida e skinning sobre lotes já adaptados. */

/* ----------------------------------------------------------------------------
   PASSO 13a — ANIMAÇÃO RÍGIDA POR PARTE (em laço). Matemática de matriz 4x4 LOCAL
   (funções PURAS, sem Date/Math.random) pra o determinismo ser ABSOLUTO: mesmo T
   -> mesmas matrizes, byte-a-byte, na página e em Node. Coluna-major como o motor
   (mat4.js) e o WebGL esperam — o que casa com o `uniformMatrix4fv(.., false, M)`
   do render.js. Não uso o `ctx.m4` porque ele só tem rotY/translate; escrevo os
   ops que faltam (rotX/rotZ/escala) aqui, LOCAIS ao oficina.js (não toco no motor).
---------------------------------------------------------------------------- */
function mMul(a, b) {   // a·b coluna-major (idêntico ao m4.mul do motor)
  const o = new Array(16);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++)
    o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}
function mTranslate(x, y, z) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]; }
function mScale(s) { return [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1]; }
function mRotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; }
function mRotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }   // == m4.rotY
function mRotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }

/* os canais que uma trilha pode dirigir. Canal fora desta lista GRITA (throw) ao
   montar — como uma op desconhecida no núcleo, o erro é ALTO e cedo, nunca silêncio. */
const CANAIS = new Set(['rotX', 'rotY', 'rotZ', 'posX', 'posY', 'posZ', 'escala']);

/* avaliarChaves(chaves, t): interpola as CHAVES `[[tempo,valor],...]` (assumidas
   ORDENADAS por tempo) no instante `t`. SUAVE por padrão: smoothstep por SEGMENTO
   (s = u²(3−2u)) — ease-in/out, derivada 0 nas pontas do segmento, sem overshoot.
   Antes da 1ª chave -> 1º valor; depois da última -> último valor (clamp nas pontas).
   Exportada pra o teste unitário do interpolador bater valores conhecidos. PURA. */
export function avaliarChaves(chaves, t) {
  const n = chaves.length;
  if (!n) return 0;
  if (t <= chaves[0][0]) return chaves[0][1];
  if (t >= chaves[n - 1][0]) return chaves[n - 1][1];
  let i = 0; while (i < n - 1 && t > chaves[i + 1][0]) i++;
  const [t0, v0] = chaves[i], [t1, v1] = chaves[i + 1];
  const dt = t1 - t0;
  const u = dt > 0 ? (t - t0) / dt : 0;
  const s = u * u * (3 - 2 * u);   // smoothstep
  return v0 + (v1 - v0) * s;
}

/* monta a MATRIZ LOCAL de uma parte em torno do pivô: M = T(pos)·T(piv)·R·S·T(−piv),
   com R = Rz·Ry·Rx (ordem fixa) e S escala uniforme. Aplicada como uModel a cada
   vértice LOCAL do lote (o render multiplica uModel·pos). Pura, coluna-major. */
function matrizLocal(a, piv) {
  const R = mMul(mRotZ(a.rotZ), mMul(mRotY(a.rotY), mRotX(a.rotX)));
  let M = mMul(R, mScale(a.escala));               // R·S
  M = mMul(M, mTranslate(-piv[0], -piv[1], -piv[2]));   // R·S·T(−piv)
  M = mMul(mTranslate(piv[0], piv[1], piv[2]), M);      // T(piv)·R·S·T(−piv)
  M = mMul(mTranslate(a.posX, a.posY, a.posZ), M);      // T(pos)·…
  return M;
}

const IDENT16 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

/* ----------------------------------------------------------------------------
   PELE (linear blend skinning) e CLIPE `modelar.clipe@1` (modulos/movimento/FORMATO.md).
   O repouso é a IDENTIDADE no pivô de cada osso:
     global(osso) = global(pai) · T(pivô − pivôPai + translação) · R(quaternion)
     pele(osso)   = global(osso) · T(−pivô)
   Sem canal, pele = identidade. Tudo puro e determinístico, coluna-major. */

/** As influências de um vértice: os N_INFLU maiores pesos, em índice de osso, normalizados (somam 1). Empate: a ordem do osso.
 *  `pesos` = Map(osso -> peso cru acumulado) ou undefined. Sem peso positivo devolve tudo zero. Fonte única do adaptador, da
 *  deformação e do exportador. */
export function influenciasDoVertice(pesos, ordemOsso, maximo = 4) {
  const arr = [...(pesos ?? [])].filter(([, w]) => w > 0)
    .sort((a, b) => (b[1] - a[1]) || (ordemOsso.get(a[0]) - ordemOsso.get(b[0])));
  const top = arr.slice(0, maximo);
  let soma = 0; for (const [, w] of top) soma += w;
  const idx = [0, 0, 0, 0], w = [0, 0, 0, 0];
  if (soma > 0) top.forEach(([osso, wt], k) => { idx[k] = ordemOsso.get(osso); w[k] = wt / soma; });
  return { idx, w };
}

const CAMPOS_DO_CLIPE = new Set(['formato', 'id', 'esqueleto', 'duracao', 'repete', 'velocidade', 'fase', 'canais', 'contatos', 'eventos', 'comanda', 'saiDe', 'voltaA', 'deslocamento']);
const CAMPOS_DO_CANAL = new Set(['osso', 'caminho', 'interpolacao', 'tempos', 'valores']);
const TAMANHO_DO_VALOR = { rotacao: 4, translacao: 3 };

/** Recusa (throw, com o nome do que está errado) o clipe fora do contrato `modelar.clipe@1`. */
export function validarClipe(clipe, esqueleto) {
  const nao = (m) => { throw new Error(`clipe '${clipe?.id ?? '?'}': ${m}`); };
  if (!clipe || typeof clipe !== 'object') nao('não é um objeto');
  for (const k of Object.keys(clipe)) if (!CAMPOS_DO_CLIPE.has(k)) nao(`campo desconhecido '${k}'`);
  if (clipe.formato !== 'modelar.clipe@1') nao(`formato '${clipe.formato}' não é modelar.clipe@1`);
  if (typeof clipe.id !== 'string' || !clipe.id) nao("falta 'id'");
  if (esqueleto.id != null && clipe.esqueleto !== esqueleto.id) nao(`é do esqueleto '${clipe.esqueleto}', e o esqueleto dado é '${esqueleto.id}'`);
  if (!(Number.isFinite(clipe.duracao) && clipe.duracao > 0)) nao("'duracao' precisa ser um número positivo");
  if (typeof clipe.repete !== 'boolean') nao("'repete' precisa ser true ou false");
  if (!Array.isArray(clipe.canais)) nao("'canais' precisa ser uma lista");
  const ossos = new Set(esqueleto.ossos.map((o) => o.nome));
  const vistos = new Set();
  for (const c of clipe.canais) {
    for (const k of Object.keys(c)) if (!CAMPOS_DO_CANAL.has(k)) nao(`campo desconhecido '${k}' num canal`);
    const rotulo = `canal ${c.osso}.${c.caminho}`;
    if (!ossos.has(c.osso)) nao(`o osso '${c.osso}' não existe no esqueleto`);
    const n = TAMANHO_DO_VALOR[c.caminho];
    if (!n) nao(`${rotulo}: caminho só aceita rotacao ou translacao`);
    if (c.interpolacao !== 'linear' && c.interpolacao !== 'degrau') nao(`${rotulo}: interpolacao só aceita linear ou degrau`);
    if (vistos.has(`${c.osso}\u0000${c.caminho}`)) nao(`${rotulo} aparece duas vezes`);
    vistos.add(`${c.osso}\u0000${c.caminho}`);
    if (!Array.isArray(c.tempos) || !c.tempos.length || !Array.isArray(c.valores) || c.valores.length !== c.tempos.length) nao(`${rotulo}: tempos e valores precisam ser listas do mesmo tamanho, com ao menos um`);
    c.tempos.forEach((t, k) => {
      if (!Number.isFinite(t) || t < 0 || t > clipe.duracao || (k && t <= c.tempos[k - 1])) nao(`${rotulo}: os tempos sobem, dentro de 0 e ${clipe.duracao}`);
      const v = c.valores[k];
      if (!Array.isArray(v) || v.length !== n || !v.every(Number.isFinite)) nao(`${rotulo}: cada valor tem ${n} números`);
      if (n === 4 && Math.abs(Math.hypot(...v) - 1) > 1e-5) nao(`${rotulo}: quaternion sem norma 1 no tempo ${t}`);
    });
    if (clipe.repete && c.valores[0].some((x, k) => x !== c.valores[c.valores.length - 1][k])) nao(`${rotulo}: o clipe repete, e o último valor é diferente do primeiro`);
  }
}

/* quaternion [x,y,z,w]: a mesma interpolação esférica do glTF para LINEAR, pelo caminho curto */
function slerp(a, b, u) {
  let cos = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const sinal = cos < 0 ? -1 : 1;
  cos *= sinal;
  let ka = 1 - u, kb = u;
  if (cos < 0.9995) {
    const ang = Math.acos(cos), s = Math.sin(ang);
    ka = Math.sin((1 - u) * ang) / s; kb = Math.sin(u * ang) / s;
  }
  const q = [0, 1, 2, 3].map((i) => ka * a[i] + kb * sinal * b[i]);
  const m = Math.hypot(...q);
  return q.map((c) => c / m);
}

function amostrarCanal(c, t) {
  const { tempos, valores } = c;
  const n = tempos.length;
  if (t <= tempos[0]) return valores[0];
  if (t >= tempos[n - 1]) return valores[n - 1];
  let i = 0; while (t >= tempos[i + 1]) i++;
  if (c.interpolacao === 'degrau') return valores[i];
  const u = (t - tempos[i]) / (tempos[i + 1] - tempos[i]);
  if (c.caminho === 'rotacao') return slerp(valores[i], valores[i + 1], u);
  return valores[i].map((v, k) => v + (valores[i + 1][k] - v) * u);
}

function mQuat([x, y, z, w]) {
  return [
    1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 0,
    2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 0,
    2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y), 0,
    0, 0, 0, 1,
  ];
}

/** As matrizes de pele (16 números por osso, na ordem do esqueleto) e a posição no mundo de cada osso, no instante `t` do clipe.
 *  Fora de [0, duracao], o clipe que repete dá a volta e o que não repete fica na ponta. `esqueleto` = { ossos: [{nome, pai, pivo}] }. */
export function poseDoClipe(esqueleto, clipe, t) {
  validarClipe(clipe, esqueleto);
  const d = clipe.duracao;
  const tempo = clipe.repete ? (t < 0 || t > d ? ((t % d) + d) % d : t) : Math.min(Math.max(t, 0), d);
  const ossos = esqueleto.ossos;
  const idx = new Map(ossos.map((o, i) => [o.nome, i]));
  const amostra = new Map();
  for (const c of clipe.canais) amostra.set(`${c.osso}\u0000${c.caminho}`, amostrarCanal(c, tempo));
  const globais = new Array(ossos.length).fill(null);
  const globalDe = (i) => {
    if (globais[i]) return globais[i];
    const o = ossos[i];
    const pai = o.pai != null ? idx.get(o.pai) : -1;
    const pp = pai >= 0 ? ossos[pai].pivo : [0, 0, 0];
    const tr = amostra.get(`${o.nome}\u0000translacao`) ?? [0, 0, 0];
    const q = amostra.get(`${o.nome}\u0000rotacao`);
    const local = mMul(mTranslate(o.pivo[0] - pp[0] + tr[0], o.pivo[1] - pp[1] + tr[1], o.pivo[2] - pp[2] + tr[2]), q ? mQuat(q) : IDENT16);
    globais[i] = pai >= 0 ? mMul(globalDe(pai), local) : local;
    return globais[i];
  };
  const matrizes = new Float64Array(ossos.length * 16);
  const posicoes = new Map();
  ossos.forEach((o, i) => {
    const g = globalDe(i);
    posicoes.set(o.nome, [g[12], g[13], g[14]]);
    matrizes.set(mMul(g, mTranslate(-o.pivo[0], -o.pivo[1], -o.pivo[2])), i * 16);
  });
  return { matrizes, posicoes };
}

/** A malha do neutro deformada pelo clipe no instante `t`: { V: Map id -> posição, ossos: Map nome -> posição, matrizes }.
 *  Vértice de face sem peso é recusado; vértice solto (sem face) fica onde está. */
export function deformarNoInstante(neutro, clipe, t, esqueleto = neutro.esqueleto) {
  if (!esqueleto) throw new Error('deformarNoInstante: a peça não tem ESQUELETO');
  const { matrizes, posicoes } = poseDoClipe(esqueleto, clipe, t);
  const ordem = new Map(esqueleto.ossos.map((o, i) => [o.nome, i]));
  const usados = new Set([...neutro.F.values()].flatMap((f) => f.vs));
  const V = new Map();
  for (const [id, p] of neutro.V) {
    if (!usados.has(id)) { V.set(id, [...p]); continue; }
    const { idx, w } = influenciasDoVertice(neutro.pesos?.get(id), ordem);
    if (!(w[0] > 0)) throw new Error(`deformarNoInstante: o vértice ${id} não tem peso`);
    const s = [0, 0, 0];
    for (let k = 0; k < 4; k++) {
      if (!w[k]) continue;
      const m = idx[k] * 16;
      for (let r = 0; r < 3; r++) s[r] += w[k] * (matrizes[m + r] * p[0] + matrizes[m + 4 + r] * p[1] + matrizes[m + 8 + r] * p[2] + matrizes[m + 12 + r]);
    }
    V.set(id, s);
  }
  return { V, ossos: posicoes, matrizes };
}

/* bind pose (N identidades): o L.ossos inicial de um lote skinado — o que o render sobe
   quando a peça NÃO tem `animar` (deforma 0 = repouso). Float32Array pra subir direto. */
export function bindPoseOssos(n) { const out = new Float32Array(n * 16); for (let i = 0; i < n; i++) out.set(IDENT16, i * 16); return out; }

/* montarAnimar(ANIMACOES, infoPorLote, partes) -> função `animar(T, lotes)` (ou
   undefined se ANIMACOES vazio). ANIMACOES é uma seção da peça (como MATERIAIS):
   `{ nome: { duracao, repete, trilhas:[{parte,canal,chaves}] } }`.

   COMO CASA parte<->lote SEM TOCAR NO render.js: o render mapeia `peca.lotes` 1:1 na
   MESMA ORDEM e chama `animar(T, lotes)` a cada quadro (cada lote tem `.matriz`=uModel).
   Então capturo no closure `infoPorLote` — um array PARALELO aos lotes (infoPorLote[i]
   = nome-da-parte-do-lote-i, ou null) — e caso POR ÍNDICE. NUNCA leio um campo novo dos
   lotes do render (o render nem copia `.parte`).

   Por quadro, pra cada animação: tempo local `lt = repete ? (dur>0 ? T%dur : 0) :
   min(T,dur)`. Pra cada trilha: avalia as chaves em `lt` (SUAVE) e ACUMULA por parte —
   rotX.Y.Z e posX.Y.Z SOMAM (0 default), `escala` MULTIPLICA (1 default, pra compor sem zerar).
   Monta a matriz da parte em torno do pivô (parte.pivo ?? centroide, já resolvido no
   adaptarV3) e escreve em TODO lote i cuja parte casa. Partes/lotes não animados ficam
   com a identidade que o executar já pôs (nunca escrevo neles). Determinístico. */
export function montarAnimar(ANIMACOES = {}, infoPorLote = [], partes = {}, esqueleto = null) {
  const nomes = Object.keys(ANIMACOES || {});
  if (!nomes.length) return undefined;

  /* índices de lote por parte, do MAPA paralelo (a fonte da verdade do casamento). */
  const lotesDaParte = new Map();
  infoPorLote.forEach((p, i) => { if (!p) return; let a = lotesDaParte.get(p); if (!a) { a = []; lotesDaParte.set(p, a); } a.push(i); });

  /* A trilha de ANIMACOES move só PARTE rígida. Osso se move por clipe `modelar.clipe@1`, e a trilha que aponta um é recusada. */
  const ossoSet = esqueleto ? new Set(esqueleto.ossos.map((o) => o.nome)) : new Set();

  /* pré-processa: valida canais (GRITA cedo), ordena as chaves, deriva a duração
     (default = maior tempo de chave da animação). Feito UMA vez, não por quadro. */
  const anims = nomes.map((nome) => {
    const A = ANIMACOES[nome] || {};
    const trilhas = (A.trilhas || []).map((tr) => {
      const osso = tr.osso ?? (ossoSet.has(tr.parte) ? tr.parte : null);
      if (osso != null) throw new Error(`oficina: a trilha da animação '${nome}' aponta o osso '${osso}'; ANIMACOES move só parte rígida, e osso se move por um clipe modelar.clipe@1 (ver modulos/movimento/FORMATO.md)`);
      if (!CANAIS.has(tr.canal)) throw new Error(`oficina: canal '${tr.canal}' desconhecido na animação '${nome}' (parte '${tr.parte}') — só ${[...CANAIS].join('/')}`);
      const chaves = (tr.chaves || []).slice().sort((x, y) => x[0] - y[0]);
      return { parte: tr.parte, canal: tr.canal, chaves };
    });
    let maxT = 0; for (const tr of trilhas) if (tr.chaves.length) maxT = Math.max(maxT, tr.chaves[tr.chaves.length - 1][0]);
    return { repete: !!A.repete, duracao: A.duracao != null ? +A.duracao : maxT, trilhas };
  });

  return function animar(T, lotes) {
    const acc = new Map();   // parte -> {rotX,rotY,rotZ,posX,posY,posZ,escala}, ZERADO por quadro (determinismo)
    const getAcc = (p) => { let a = acc.get(p); if (!a) { a = { rotX: 0, rotY: 0, rotZ: 0, posX: 0, posY: 0, posZ: 0, escala: 1 }; acc.set(p, a); } return a; };
    for (const A of anims) {
      const lt = A.repete ? (A.duracao > 0 ? T % A.duracao : 0) : Math.min(T, A.duracao);
      for (const tr of A.trilhas) {
        const v = avaliarChaves(tr.chaves, lt);
        const a = getAcc(tr.parte);
        if (tr.canal === 'escala') a.escala *= v; else a[tr.canal] += v;
      }
    }
    for (const [parte, a] of acc) {
      const idx = lotesDaParte.get(parte);
      if (!idx || !idx.length) continue;   // trilha aponta pra parte sem lote (nenhuma face) -> nada a mover
      const piv = (partes[parte] && partes[parte].pivo) || [0, 0, 0];
      const M = matrizLocal(a, piv);
      for (const i of idx) if (lotes[i]) lotes[i].matriz = M;   // escreve por ÍNDICE; o render lê L.matriz como uModel
    }
    /* peça com esqueleto: os lotes skinados ficam na pose de repouso (o clipe é quem move osso) */
    if (esqueleto) {
      const repouso = bindPoseOssos(esqueleto.ossos.length);
      for (let i = 0; i < infoPorLote.length; i++) if (lotes[i]) lotes[i].ossos = repouso;
    }
  };
}

