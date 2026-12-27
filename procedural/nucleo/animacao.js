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
const CAMPOS_DO_CONTATO = new Set(['apoio', 'ponto', 'de', 'ate', 'arrasta']);
const CAMPOS_DO_EVENTO = new Set(['nome', 'tempo']);
const TAMANHO_DO_VALOR = { rotacao: 4, translacao: 3 };

/** A única conferência do clipe `modelar.clipe@1`: recusa (throw) o que sai do contrato de modulos/movimento/FORMATO.md, com o
 *  campo e o valor, e devolve o clipe. `esqueleto` = { id, ossos, cadeias?, apoios? }. `saiDe` e `voltaA` são nomes de fora do
 *  clipe: aqui só se confere o tipo. */
export function validarClipe(clipe, esqueleto) {
  const nao = (m) => { throw new Error(`clipe "${clipe?.id ?? '?'}": ${m}`); };
  const dito = (v) => (typeof v === 'number' ? String(v) : JSON.stringify(v) ?? String(v));
  const objeto = (v, onde) => { if (!v || typeof v !== 'object' || Array.isArray(v)) nao(`${onde} precisa ser um objeto, e veio ${dito(v)}`); };
  const campos = (v, onde, todos) => {
    objeto(v, onde);
    for (const k of Object.keys(v)) if (!todos.has(k)) nao(`campo desconhecido "${k}" em ${onde}`);
    for (const k of todos) if (v[k] === undefined) nao(`falta o campo "${k}" em ${onde}`);
  };
  const lista = (v, onde) => { if (!Array.isArray(v)) nao(`${onde} precisa ser uma lista, e veio ${dito(v)}`); };
  const texto = (v, onde) => { if (typeof v !== 'string' || !v) nao(`${onde} precisa ser um texto não vazio, e veio ${dito(v)}`); };
  const booleano = (v, onde) => { if (typeof v !== 'boolean') nao(`${onde} precisa ser true ou false, e veio ${dito(v)}`); };
  const numero = (v, onde, min, max) => { if (!Number.isFinite(v) || v < min || v > max) nao(`${onde} precisa ser um número de ${min} a ${max}, e veio ${dito(v)}`); };
  const vetor = (v, onde, n = 3) => { if (!Array.isArray(v) || v.length !== n || !v.every(Number.isFinite)) nao(`${onde} precisa ter ${n} números, e veio ${dito(v)}`); };
  const existe = (nome, nomes, oQue, onde) => { if (!nomes.includes(nome)) nao(`${onde}: ${oQue} "${nome}" não existe no esqueleto`); };

  campos(clipe, 'clipe', CAMPOS_DO_CLIPE);
  if (clipe.formato !== 'modelar.clipe@1') nao(`formato ${dito(clipe.formato)} não é modelar.clipe@1`);
  texto(clipe.id, 'id');
  if (clipe.esqueleto !== esqueleto.id) nao(`esqueleto: é do esqueleto "${clipe.esqueleto}", e o esqueleto dado é "${esqueleto.id}"`);
  const d = clipe.duracao;
  if (!(Number.isFinite(d) && d > 0)) nao(`duracao precisa ser um número positivo, e veio ${dito(d)}`);
  booleano(clipe.repete, 'repete');
  vetor(clipe.velocidade, 'velocidade');

  const ossos = esqueleto.ossos.map((o) => o.nome);
  const cadeias = Object.keys(esqueleto.cadeias ?? {});
  const apoios = esqueleto.apoios ?? {};
  if (clipe.fase !== null) {
    objeto(clipe.fase, 'fase');
    for (const [n, f] of Object.entries(clipe.fase)) { existe(n, Object.keys(apoios), 'o apoio', 'fase'); numero(f, `fase["${n}"]`, 0, 1); }
  }

  lista(clipe.canais, 'canais');
  const vistos = new Set();
  let inteiro = false;
  clipe.canais.forEach((c, i) => {
    campos(c, `canais[${i}]`, CAMPOS_DO_CANAL);
    const rotulo = `canal ${c.osso}.${c.caminho}`;
    existe(c.osso, ossos, 'o osso', `canais[${i}].osso`);
    const n = TAMANHO_DO_VALOR[c.caminho];
    if (!n) nao(`${rotulo}: caminho ${dito(c.caminho)} não existe; só rotacao ou translacao`);
    if (c.interpolacao !== 'linear' && c.interpolacao !== 'degrau') nao(`${rotulo}: interpolacao ${dito(c.interpolacao)} não existe; só linear ou degrau`);
    if (vistos.has(`${c.osso}\u0000${c.caminho}`)) nao(`${rotulo} aparece duas vezes`);
    vistos.add(`${c.osso}\u0000${c.caminho}`);
    lista(c.tempos, `${rotulo}: tempos`);
    lista(c.valores, `${rotulo}: valores`);
    if (!c.tempos.length || c.valores.length !== c.tempos.length) nao(`${rotulo}: ${c.tempos.length} tempos e ${c.valores.length} valores`);
    c.tempos.forEach((t, k) => {
      numero(t, `${rotulo}: tempos[${k}]`, 0, d);
      /* o .glb grava o tempo em precisão simples: dois vizinhos que lá empatam são arquivo inválido */
      if (k && !(Math.fround(t) > Math.fround(c.tempos[k - 1]))) nao(`${rotulo}: os tempos sobem também em precisão simples; tempos[${k}] ${t} vem depois de ${c.tempos[k - 1]}`);
      const v = c.valores[k];
      vetor(v, `${rotulo}: valores[${k}]`, n);
      if (n !== 4) return;
      if (Math.abs(Math.hypot(...v) - 1) > 1e-5) nao(`${rotulo}: valores[${k}] ${dito(v)} não tem norma 1`);
      if (k && v.reduce((s, x, j) => s + x * c.valores[k - 1][j], 0) < 0) nao(`${rotulo}: valores[${k}] ${dito(v)} tem o sinal trocado em relação ao anterior`);
    });
    if (c.tempos[0] === 0 && c.tempos[c.tempos.length - 1] === d) inteiro = true;
    const ultimo = c.valores[c.valores.length - 1];
    if (clipe.repete && c.valores[0].some((x, k) => x !== ultimo[k])) nao(`${rotulo}: o clipe repete, e o último valor ${dito(ultimo)} é diferente do primeiro`);
  });
  if (!inteiro) nao(`canais: nenhum canal tem chave em 0 e outra em duracao (${d})`);

  lista(clipe.contatos, 'contatos');
  clipe.contatos.forEach((c, i) => {
    const onde = `contatos[${i}]`;
    campos(c, onde, CAMPOS_DO_CONTATO);
    existe(c.apoio, Object.keys(apoios), 'o apoio', `${onde}.apoio`);
    existe(c.ponto, Object.keys(apoios[c.apoio].pontos ?? {}), 'o ponto', `${onde}.ponto`);
    numero(c.de, `${onde}.de`, 0, d);
    numero(c.ate, `${onde}.ate`, 0, d);
    if (c.ate <= c.de) nao(`${onde}.ate ${c.ate} não vem depois de de ${c.de}`);
    booleano(c.arrasta, `${onde}.arrasta`);
  });
  lista(clipe.eventos, 'eventos');
  clipe.eventos.forEach((e, i) => {
    campos(e, `eventos[${i}]`, CAMPOS_DO_EVENTO);
    texto(e.nome, `eventos[${i}].nome`);
    numero(e.tempo, `eventos[${i}].tempo`, 0, d);
  });
  if (clipe.comanda !== null) {
    lista(clipe.comanda, 'comanda');
    for (const n of clipe.comanda) existe(n, [...ossos, ...cadeias], 'a cadeia ou o osso', 'comanda');
  }
  for (const k of ['saiDe', 'voltaA']) if (clipe[k] !== null) texto(clipe[k], k);
  lista(clipe.deslocamento, 'deslocamento');
  clipe.deslocamento.forEach((par, i) => {
    if (!Array.isArray(par) || par.length !== 2) nao(`deslocamento[${i}] precisa ser [tempo, [x, y, z]], e veio ${dito(par)}`);
    numero(par[0], `deslocamento[${i}][0]`, 0, d);
    if (i && par[0] <= clipe.deslocamento[i - 1][0]) nao(`deslocamento[${i}][0] ${par[0]} está fora de ordem`);
    vetor(par[1], `deslocamento[${i}][1]`);
  });
  return clipe;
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

/* ----------------------------------------------------------------------------
   OSSO AUXILIAR. Leva só parte do giro de outro osso, para a pele em volta de uma junta que gira muito não estrangular. É dado do corpo,
   em ESQUELETO: `{ nome, pai, pivo, auxiliar: { de, eixo, giro, torcao } }`, com o pai e o pivô de `de`. O giro de `de` se separa na torção
   em volta de `eixo` (unitário, no repouso) e na dobra, que é o resto, e o auxiliar leva `torcao` de uma e `giro` da outra, de 0 a 1.
   O clipe não o cita: o canal dele se calcula do canal de `de`, na exportação e em toda leitura do clipe. */
export function conferirAuxiliares(ossos) {
  const nome = new Map(ossos.map((o) => [o.nome, o]));
  for (const o of ossos) {
    if (o.auxiliar == null) continue;
    const nao = (m) => { throw new Error(`oficina: osso auxiliar '${o.nome}': ${m}`); };
    const { de, eixo, giro, torcao, ...resto } = o.auxiliar;
    if (Object.keys(resto).length) nao(`campo desconhecido '${Object.keys(resto)[0]}' em auxiliar`);
    const d = nome.get(de);
    if (!d || d === o || d.auxiliar) nao(`'de' precisa ser um osso comum do esqueleto, e veio '${de}'`);
    if (d.pai !== o.pai || o.pivo.some((x, i) => Math.abs(x - d.pivo[i]) > 1e-9)) nao(`precisa ter o pai e o pivô de '${de}'`);
    if (!Array.isArray(eixo) || eixo.length !== 3 || !(Math.abs(Math.hypot(...eixo) - 1) < 1e-6)) nao("'eixo' precisa ser um vetor de comprimento 1");
    for (const [k, v] of [['giro', giro], ['torcao', torcao]]) if (!Number.isFinite(v) || v < 0 || v > 1) nao(`'${k}' precisa ser um número de 0 a 1, e veio ${v}`);
  }
  return ossos;
}
const quatVezes = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
/* a fração `f` do giro, pelo ângulo do próprio quaternion: com w negativo ele passa de 180 graus */
function parteDoGiro(q, f) {
  const n = Math.hypot(q[0], q[1], q[2]);
  if (n < 1e-12) return [0, 0, 0, 1];
  const a = f * Math.atan2(n, q[3]), k = Math.sin(a) / n;
  return [q[0] * k, q[1] * k, q[2] * k, Math.cos(a)];
}
/** O giro do osso auxiliar, do giro `q` do osso de que ele é parte. O sinal de `q` conta: a trilha contínua dá um auxiliar contínuo. */
export function giroDoAuxiliar({ eixo, giro, torcao }, q) {
  const p = q[0] * eixo[0] + q[1] * eixo[1] + q[2] * eixo[2], n = Math.hypot(p, q[3]);
  /* a dobra de 180 graus não tem torção definida: fica toda na dobra */
  const t = n < 1e-9 ? [0, 0, 0, 1] : [eixo[0] * p / n, eixo[1] * p / n, eixo[2] * p / n, q[3] / n];
  const dobra = quatVezes(q, [-t[0], -t[1], -t[2], t[3]]);
  return quatVezes(parteDoGiro(dobra, giro), parteDoGiro(t, torcao));
}
const PASSO_DO_AUXILIAR = 5, SALTO_DO_AUXILIAR = 45;
/** O clipe com os canais dos ossos auxiliares do esqueleto. Sem auxiliar, ou sem canal no osso de que ele é parte, é o mesmo clipe. */
export function comAuxiliares(clipe, esqueleto) {
  const seis = (v) => Math.round(v * 1e6) / 1e6 + 0;
  const novos = [];
  for (const o of esqueleto.ossos) {
    if (o.auxiliar == null) continue;
    if (clipe.canais.some((c) => c.osso === o.nome)) throw new Error(`clipe "${clipe.id}": o osso "${o.nome}" é auxiliar de "${o.auxiliar.de}" e não aceita canal`);
    const c = clipe.canais.find((x) => x.osso === o.auxiliar.de && x.caminho === 'rotacao');
    const anda = clipe.canais.find((x) => x.osso === o.auxiliar.de && x.caminho === 'translacao');
    if (anda) novos.push({ ...anda, osso: o.nome });
    if (!c) continue;
    const sinal = c.valores[0][3] < 0 ? -1 : 1, tempos = [], valores = [];
    const por = (t, q) => {
      let v = giroDoAuxiliar(o.auxiliar, q.map((x) => x * sinal)).map(seis);
      const antes = valores[valores.length - 1];
      const cos = antes ? antes.reduce((s, x, k) => s + x * v[k], 0) : 1;
      if (cos < 0) v = v.map((x) => 0 - x);
      if (c.interpolacao !== 'degrau' && Math.abs(cos) < Math.cos(SALTO_DO_AUXILIAR * Math.PI / 360)) throw new Error(`clipe "${clipe.id}": em ${t} s o osso auxiliar "${o.nome}" salta mais de ${SALTO_DO_AUXILIAR} graus, porque "${c.osso}" passa perto de dobrar 180 graus`);
      tempos.push(t); valores.push(v);
    };
    c.tempos.forEach((t, k) => {
      if (k && c.interpolacao !== 'degrau') {
        const a = c.valores[k - 1], b = c.valores[k], de = c.tempos[k - 1];
        const graus = 360 / Math.PI * Math.acos(Math.min(1, Math.abs(a.reduce((s, x, j) => s + x * b[j], 0))));
        const partes = Math.max(1, Math.ceil(graus / PASSO_DO_AUXILIAR));
        for (let j = 1; j < partes; j++) {
          const meio = seis(de + (t - de) * j / partes);
          if (Math.fround(meio) > Math.fround(tempos[tempos.length - 1]) && Math.fround(meio) < Math.fround(t)) por(meio, slerp(a, b, (meio - de) / (t - de)));
        }
      }
      por(t, c.valores[k]);
    });
    if (clipe.repete) {
      if (valores[0].some((x, k) => Math.abs(x - valores[valores.length - 1][k]) > 2e-6)) throw new Error(`clipe "${clipe.id}": o osso auxiliar "${o.nome}" não fecha o ciclo`);
      valores[valores.length - 1] = [...valores[0]];
    }
    novos.push({ osso: o.nome, caminho: 'rotacao', interpolacao: c.interpolacao, tempos, valores });
  }
  return novos.length ? { ...clipe, canais: [...clipe.canais, ...novos] } : clipe;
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
  clipe = comAuxiliares(clipe, esqueleto);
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

