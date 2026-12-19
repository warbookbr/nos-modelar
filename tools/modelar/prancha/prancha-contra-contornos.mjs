#!/usr/bin/env node
/* prancha-contra-contornos.mjs — confere contornos 2D nomeados contra a prancha aprovada, antes de existir malha.

     node tools/modelar/prancha/prancha-contra-contornos.mjs --prancha=<folha.prancha.mjs> --contornos=<arquivo> [--json]

   Recebe a ESPEC que uma folha `*.prancha.mjs` exporta e os contornos de quem gera a forma, por vista:
   `{ <vista>: { trechos: { <nome>: [[a, b], ...] }, pontos: { <nome>: [a, b] } } }`, nos mesmos eixos e milímetros da
   vista da prancha. Para cada vista da folha, mede:

   - cada trecho contra a camada de mesmo nome e mesma vista com `contorno: true`, pelo pior desvio entre as duas
     polilinhas nos dois sentidos (cada linha amostrada a cada PASSO mm além dos vértices, e a distância exata de cada
     amostra até a outra linha), de modo que um desvio entre vértices também conta;
   - cada ponto nomeado que a folha declara em `landmarks` contra o ponto de mesmo nome;
   - a silhueta fechada pelo encadeamento dos trechos de contorno de cada lado, pela razão da área de interseção sobre a
     de união e pelo pior desvio entre os dois anéis.

   Trecho da prancha sem par nos contornos, ou dos contornos sem par na prancha, é falha com o nome, assim como ponto da
   prancha sem par; o ponto dos contornos que a prancha não declara sai listado, sem medida. `fidelidadeDasVistas` usa as
   mesmas medidas para o relato de um sólido feito pelas vistas (`solidoPelasVistas`, procedural/nucleo/lacos-pelas-vistas.js):
   a sombra dele em cada vista contra os trechos de entrada, trecho a trecho. A ferramenta não conhece
   objeto: conhece vista, trecho, ponto e milímetro. Sai com 1 quando algum limite fura, e com 2 em erro de uso. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import * as G from './prancha-geometria.mjs';

/* Os limites do gate da ficha do motor de carro low poly, que servem de padrão a qualquer peça com prancha. */
export const LIMITES = Object.freeze({ trecho: 5, ponto: 5, silhuetaSobreposicao: 0.98, silhuetaDesvio: 15 });
/* Passo da amostragem ao longo das linhas, em mm. */
export const PASSO = 1;
/* Altura de cada faixa horizontal com que a área da silhueta é integrada, em mm. */
export const FAIXA_DA_AREA = 0.5;
/* Quanto o fim de um trecho pode ficar do começo do seguinte para a silhueta contar como fechada, em mm. */
export const TOLERANCIA_DO_ENCADEAMENTO = 1;

const n = (v) => Number(v.toFixed(2));
const finito = (v) => typeof v === 'number' && Number.isFinite(v);
const ehPonto = (p) => Array.isArray(p) && p.length >= 2 && finito(p[0]) && finito(p[1]);
const fmt = (p) => `(${n(p[0])}, ${n(p[1])})`;
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

/* A polilinha que a prancha desenha para uma camada, em mm de mundo (a mesma conta de `amostrar` em prancha.mjs). */
export function linhaDaCamada(c) {
  const op = { fechado: Boolean(c.fechado) };
  switch (c.tipo) {
    case 'circulo': return G.circulo(c.centro, c.raio);
    case 'arco': return G.arcoSuperior(c.centro, c.raio);
    case 'poli': return G.poli(c.pts, op);
    case 'suave': return G.suave(c.pts, op);
    default: return G.filete(c.pts, op);
  }
}

function pontoNoSegmento(p, a, b) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0;
  return [a[0] + t * dx, a[1] + t * dy];
}

/* Distância exata de um ponto a uma polilinha. */
export function distanciaALinha(p, pl) {
  if (pl.length === 1) return dist(p, pl[0]);
  let melhor = Infinity;
  for (let k = 1; k < pl.length; k += 1) melhor = Math.min(melhor, dist(p, pontoNoSegmento(p, pl[k - 1], pl[k])));
  return melhor;
}

/* Os vértices da linha e pontos a cada `passo` mm entre eles. */
export function amostrar(pl, passo = PASSO) {
  const saida = [pl[0]];
  for (let k = 1; k < pl.length; k += 1) {
    const [a, b] = [pl[k - 1], pl[k]];
    const m = Math.max(1, Math.ceil(dist(a, b) / passo));
    for (let i = 1; i <= m; i += 1) saida.push([a[0] + ((b[0] - a[0]) * i) / m, a[1] + ((b[1] - a[1]) * i) / m]);
  }
  return saida;
}

/* Pior desvio entre duas polilinhas, nos dois sentidos, com o ponto onde ele acontece e em qual das duas linhas. */
export function desvioEntreLinhas(A, B, { passo = PASSO, nomes = ['a', 'b'] } = {}) {
  let pior = { desvio: 0, em: A[0], linha: nomes[0] };
  for (const [X, Y, nome] of [[A, B, nomes[0]], [B, A, nomes[1]]]) {
    for (const p of amostrar(X, passo)) {
      const d = distanciaALinha(p, Y);
      if (d > pior.desvio) pior = { desvio: d, em: p, linha: nome };
    }
  }
  return { desvio: n(pior.desvio), em: pior.em.map(n), linha: pior.linha };
}

/* Encadeia trechos abertos num anel: a cada passo, o trecho com a ponta mais perto do fim do anel, virado se preciso.
   Devolve o anel e a maior folga entre o fim de um trecho e o começo do seguinte, fechamento incluído. */
export function encadear(trechos) {
  const restantes = trechos.map(({ nome, pts }) => ({ nome, pts }));
  const primeiro = restantes.shift();
  const anel = primeiro.pts.slice();
  let folga = { valor: 0, entre: null };
  let ultimo = primeiro.nome;
  while (restantes.length) {
    const fim = anel.at(-1);
    let melhor = null;
    restantes.forEach((t, i) => {
      for (const virado of [false, true]) {
        const ponta = virado ? t.pts.at(-1) : t.pts[0];
        const d = dist(fim, ponta);
        if (!melhor || d < melhor.d) melhor = { i, virado, d };
      }
    });
    const [t] = restantes.splice(melhor.i, 1);
    const pts = melhor.virado ? t.pts.slice().reverse() : t.pts;
    if (melhor.d > folga.valor) folga = { valor: melhor.d, entre: [ultimo, t.nome] };
    anel.push(...(melhor.d <= 1e-9 ? pts.slice(1) : pts));
    ultimo = t.nome;
  }
  const fechamento = dist(anel.at(-1), anel[0]);
  if (fechamento > folga.valor) folga = { valor: fechamento, entre: [ultimo, primeiro.nome] };
  if (fechamento > 1e-9) anel.push(anel[0]);
  return { anel, folga: { valor: n(folga.valor), entre: folga.entre } };
}

/* Intervalos de x dentro de um polígono fechado na reta horizontal y (par-ímpar). */
function intervalos(anel, y) {
  const xs = [];
  for (let i = 1; i < anel.length; i += 1) {
    const [a, b] = [anel[i - 1], anel[i]];
    if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
  }
  xs.sort((p, q) => p - q);
  const saida = [];
  for (let i = 0; i + 1 < xs.length; i += 2) saida.push([xs[i], xs[i + 1]]);
  return saida;
}
const somaDe = (iv) => iv.reduce((s, [a, b]) => s + (b - a), 0);
function cruzarIntervalos(A, B) {
  let s = 0;
  let [i, j] = [0, 0];
  while (i < A.length && j < B.length) {
    s += Math.max(0, Math.min(A[i][1], B[j][1]) - Math.max(A[i][0], B[j][0]));
    if (A[i][1] < B[j][1]) i += 1; else j += 1;
  }
  return s;
}

/* Áreas de dois anéis e da interseção deles, por faixas horizontais de altura `faixa`: exata em x, ponto médio em y. */
export function areasDaSobreposicao(A, B, { faixa = FAIXA_DA_AREA } = {}) {
  const ys = [...A, ...B].map((p) => p[1]);
  const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const linhas = Math.max(1, Math.ceil((y1 - y0) / faixa));
  const h = (y1 - y0) / linhas;
  let [areaA, areaB, inter] = [0, 0, 0];
  for (let k = 0; k < linhas; k += 1) {
    const y = y0 + (k + 0.5) * h;
    const [ia, ib] = [intervalos(A, y), intervalos(B, y)];
    areaA += somaDe(ia) * h;
    areaB += somaDe(ib) * h;
    inter += cruzarIntervalos(ia, ib) * h;
  }
  return { areaA, areaB, interseccao: inter, uniao: areaA + areaB - inter };
}

/* ------------------------------------------------------------ leitura do que veio */

function validarContornos(contornos) {
  const erros = [];
  const exemplo = "{ lateral: { trechos: { teto: [[0, 1400], [900, 1400]] }, pontos: { pico: [400, 1420] } } }";
  if (!contornos || typeof contornos !== 'object' || Array.isArray(contornos)) {
    return [`contornos: recebido ${typeof contornos}; esperado um objeto por vista, como ${exemplo}`];
  }
  for (const [vista, v] of Object.entries(contornos)) {
    if (!v || typeof v !== 'object') { erros.push(`contornos.${vista}: recebido ${typeof v}; esperado { trechos, pontos }, como ${exemplo}`); continue; }
    for (const [nome, pts] of Object.entries(v.trechos ?? {})) {
      if (!Array.isArray(pts) || pts.length < 2 || !pts.every(ehPonto)) erros.push(`contornos.${vista}.trechos.${nome}: esperada uma lista de ao menos dois pontos [a, b] finitos`);
    }
    for (const [nome, p] of Object.entries(v.pontos ?? {})) {
      if (!ehPonto(p)) erros.push(`contornos.${vista}.pontos.${nome}: recebido ${JSON.stringify(p)}; esperado [a, b] finito`);
    }
  }
  return erros;
}

/* ------------------------------------------------------------ a conferência */

export function conferirContornos(espec, contornos, { limites = {}, passo = PASSO } = {}) {
  const L = { ...LIMITES, ...limites };
  if (!espec || !Array.isArray(espec.camadas) || !espec.vistas) throw new Error('espec: esperada a ESPEC de uma folha *.prancha.mjs, com vistas e camadas');
  const erros = validarContornos(contornos);
  if (erros.length) throw new Error(`contornos inválidos: ${erros.join('; ')}`);
  const falhas = [];
  const vistas = [];
  for (const vista of Object.keys(espec.vistas)) {
    const camadas = espec.camadas.filter((c) => c.vista === vista && c.contorno);
    const marcos = (espec.landmarks ?? []).filter((l) => l.vista === vista);
    const fam = contornos[vista];
    const saida = { vista, trechos: [], pontos: [], pontosSemParNaPrancha: [], silhueta: null };
    vistas.push(saida);
    if (!fam) {
      falhas.push(`${vista}: a prancha tem a vista e os contornos não (esperado contornos.${vista}.trechos com ${camadas.map((c) => c.nome).join(', ')})`);
      continue;
    }
    const trechosFam = fam.trechos ?? {};
    const pareados = [];
    for (const c of camadas) {
      const linhaPrancha = linhaDaCamada(c);
      const linhaFam = trechosFam[c.nome];
      if (!linhaFam) {
        saida.trechos.push({ nome: c.nome, desvio: null, ok: false, semPar: 'contornos' });
        falhas.push(`${vista}.${c.nome}: trecho da prancha sem par nos contornos`);
        continue;
      }
      const r = desvioEntreLinhas(linhaPrancha, linhaFam, { passo, nomes: ['prancha', 'contornos'] });
      const ok = r.desvio <= L.trecho;
      saida.trechos.push({ nome: c.nome, ...r, ok });
      pareados.push({ nome: c.nome, prancha: linhaPrancha, contornos: linhaFam });
      if (!ok) falhas.push(`${vista}.${c.nome}: desvio de ${r.desvio} mm, acima de ${L.trecho}, em ${fmt(r.em)} da linha da ${r.linha}`);
    }
    const nomesDaPrancha = new Set(camadas.map((c) => c.nome));
    for (const nome of Object.keys(trechosFam)) {
      if (nomesDaPrancha.has(nome)) continue;
      saida.trechos.push({ nome, desvio: null, ok: false, semPar: 'prancha' });
      falhas.push(`${vista}.${nome}: trecho dos contornos sem par na prancha (a prancha tem ${[...nomesDaPrancha].join(', ')})`);
    }
    const pontosFam = fam.pontos ?? {};
    for (const l of marcos) {
      const p = pontosFam[l.id];
      if (!p) {
        saida.pontos.push({ nome: l.id, desvio: null, ok: false, semPar: 'contornos' });
        falhas.push(`${vista}.${l.id}: ponto da prancha sem par nos contornos`);
        continue;
      }
      const desvio = n(dist(p, l.em));
      const ok = desvio <= L.ponto;
      saida.pontos.push({ nome: l.id, desvio, prancha: l.em, contornos: p.map(n), ok });
      if (!ok) falhas.push(`${vista}.${l.id}: ponto a ${desvio} mm do da prancha, acima de ${L.ponto} (prancha ${fmt(l.em)}, contornos ${fmt(p)})`);
    }
    const idsDaPrancha = new Set(marcos.map((l) => l.id));
    saida.pontosSemParNaPrancha = Object.keys(pontosFam).filter((nome) => !idsDaPrancha.has(nome));
    /* a silhueta, só quando os dois lados têm todos os trechos: uma falta já é falha com nome */
    const todos = camadas.length > 0 && pareados.length === camadas.length && Object.keys(trechosFam).every((nome) => nomesDaPrancha.has(nome));
    if (todos) {
      const anelP = encadear(pareados.map((t) => ({ nome: t.nome, pts: t.prancha })));
      const anelF = encadear(pareados.map((t) => ({ nome: t.nome, pts: t.contornos })));
      const areas = areasDaSobreposicao(anelP.anel, anelF.anel);
      const sobreposicao = Number((areas.interseccao / areas.uniao).toFixed(4));
      const r = desvioEntreLinhas(anelP.anel, anelF.anel, { passo, nomes: ['prancha', 'contornos'] });
      const aberta = [['da prancha', anelP], ['dos contornos', anelF]].filter(([, a]) => a.folga.valor > TOLERANCIA_DO_ENCADEAMENTO);
      const ok = sobreposicao >= L.silhuetaSobreposicao && r.desvio <= L.silhuetaDesvio && aberta.length === 0;
      saida.silhueta = { sobreposicao, ...r, folga: { prancha: anelP.folga, contornos: anelF.folga }, ok };
      if (sobreposicao < L.silhuetaSobreposicao) falhas.push(`${vista}: silhueta com sobreposição ${sobreposicao}, abaixo de ${L.silhuetaSobreposicao}`);
      if (r.desvio > L.silhuetaDesvio) falhas.push(`${vista}: silhueta com desvio de ${r.desvio} mm, acima de ${L.silhuetaDesvio}, em ${fmt(r.em)} da linha da ${r.linha}`);
      for (const [lado, a] of aberta) falhas.push(`${vista}: silhueta ${lado} aberta, ${a.folga.valor} mm entre ${a.folga.entre.join(' e ')} (até ${TOLERANCIA_DO_ENCADEAMENTO})`);
    }
  }
  return { ok: falhas.length === 0, limites: L, vistas, falhas };
}

/* ------------------------------------------------------------ o sólido contra as vistas que o geraram */

/* Limite padrão, em mm, do desvio de cada trecho entre a vista de entrada e a sombra do sólido nela. */
export const LIMITE_DA_FIDELIDADE = 1;

/* O relato de fidelidade de um sólido feito pelas vistas (`solidoPelasVistas` do núcleo): para cada vista, a sombra do
   sólido (`projecoes[vista]`, anéis no desenho da vista) contra os trechos de entrada (`vistas[vista].trechos`), trecho a
   trecho, com as mesmas medidas da conferência contra a prancha. O desvio de um trecho é o maior de dois: o de cada amostra
   do trecho até a sombra, e o de cada amostra da sombra até o trecho mais perto dela, que recebe a amostra. A silhueta é a
   razão da área de interseção sobre a de união, entre o anel encadeado da entrada e o maior anel da sombra. */
export function fidelidadeDasVistas(vistas, projecoes, { limite = LIMITE_DA_FIDELIDADE, passo = PASSO } = {}) {
  if (!vistas || typeof vistas !== 'object' || !projecoes || typeof projecoes !== 'object') {
    throw new Error('fidelidadeDasVistas: esperados as vistas de entrada { <vista>: { trechos } } e as projeções { <vista>: [anel, ...] } que solidoPelasVistas devolve');
  }
  const falhas = [];
  const saida = [];
  for (const [vista, dado] of Object.entries(vistas)) {
    const erros = validarContornos({ [vista]: dado });
    if (erros.length) throw new Error(`fidelidadeDasVistas: ${erros.join('; ')}`);
    const trechos = Object.entries(dado.trechos ?? {}).map(([nome, pts]) => ({ nome, pts }));
    const aneis = (projecoes[vista] ?? []).filter((a) => Array.isArray(a) && a.length >= 3).map((a) => [...a, a[0]]);
    if (!aneis.length) {
      falhas.push(`${vista}: o sólido não tem sombra nesta vista`);
      saida.push({ vista, trechos: trechos.map(({ nome }) => ({ nome, desvio: null, ok: false })), silhueta: null });
      continue;
    }
    const pior = new Map(trechos.map(({ nome }) => [nome, { desvio: 0, em: null, linha: 'entrada' }]));
    for (const { nome, pts } of trechos) {
      for (const p of amostrar(pts, passo)) {
        const d = Math.min(...aneis.map((a) => distanciaALinha(p, a)));
        if (d > pior.get(nome).desvio) pior.set(nome, { desvio: d, em: p, linha: 'entrada' });
      }
    }
    for (const anel of aneis) {
      for (const p of amostrar(anel, passo)) {
        let perto = null;
        for (const { nome, pts } of trechos) {
          const d = distanciaALinha(p, pts);
          if (!perto || d < perto.d) perto = { nome, d };
        }
        if (perto.d > pior.get(perto.nome).desvio) pior.set(perto.nome, { desvio: perto.d, em: p, linha: 'sombra' });
      }
    }
    const medidos = trechos.map(({ nome }) => {
      const r = pior.get(nome);
      const ok = r.desvio <= limite;
      if (!ok) falhas.push(`${vista}.${nome}: desvio de ${n(r.desvio)} mm entre a entrada e a sombra do sólido, acima de ${limite}, em ${fmt(r.em)} ${r.linha === 'entrada' ? 'na entrada' : 'na sombra do sólido'}`);
      return { nome, desvio: n(r.desvio), em: r.em ? r.em.map(n) : null, linha: r.linha, ok };
    });
    const entrada = encadear(trechos);
    const maior = aneis.map((a) => ({ a, area: areasDaSobreposicao(a, a).areaA })).sort((x, y) => y.area - x.area)[0].a;
    const areas = areasDaSobreposicao(entrada.anel, maior);
    const sobreposicao = Number((areas.interseccao / areas.uniao).toFixed(4));
    saida.push({ vista, trechos: medidos, silhueta: { sobreposicao, aneis: aneis.length } });
  }
  return { ok: falhas.length === 0, limite, vistas: saida, falhas };
}

export function imprimirConferencia(r, { titulo = '' } = {}) {
  const linhas = [`conferência dos contornos contra a prancha${titulo ? ` (${titulo})` : ''}: ${r.ok ? 'passa' : 'REPROVA'}`];
  linhas.push(`  limites: trecho e ponto até ${r.limites.trecho} e ${r.limites.ponto} mm; silhueta ≥ ${r.limites.silhuetaSobreposicao} e até ${r.limites.silhuetaDesvio} mm`);
  for (const v of r.vistas) {
    linhas.push(`  vista ${v.vista}`);
    for (const t of v.trechos) linhas.push(`    trecho ${t.nome}: ${t.semPar ? `sem par ${t.semPar === 'prancha' ? 'na prancha' : 'nos contornos'}` : `${t.desvio} mm`}${t.ok ? '' : '  FURA'}`);
    for (const p of v.pontos) linhas.push(`    ponto ${p.nome}: ${p.semPar ? 'sem par nos contornos' : `${p.desvio} mm`}${p.ok ? '' : '  FURA'}`);
    if (v.pontosSemParNaPrancha.length) linhas.push(`    pontos que a prancha não declara: ${v.pontosSemParNaPrancha.join(', ')}`);
    if (v.silhueta) linhas.push(`    silhueta: sobreposição ${v.silhueta.sobreposicao}, pior desvio ${v.silhueta.desvio} mm${v.silhueta.ok ? '' : '  FURA'}`);
  }
  for (const f of r.falhas) linhas.push(`  FALHA ${f}`);
  return linhas.join('\n');
}

/* ------------------------------------------------------------ linha de comando */

const AJUDA = `Uso: node tools/modelar/prancha/prancha-contra-contornos.mjs --prancha=<folha.prancha.mjs> --contornos=<arquivo> [--json]

  --prancha    folha que exporta ESPEC
  --contornos  .json com { <vista>: { trechos, pontos } }, ou módulo .mjs/.js que exporta CONTORNOS ou default
               (o objeto, ou uma função sem argumento que o devolve)
  --json       imprime o resultado em JSON
Sai com 0 quando tudo fica nos limites, 1 quando algum fura e 2 em erro de uso.`;

async function lerContornos(caminho) {
  if (caminho.endsWith('.json')) return JSON.parse(readFileSync(caminho, 'utf8'));
  const mod = await import(pathToFileURL(caminho).href);
  const v = mod.CONTORNOS ?? mod.default;
  return typeof v === 'function' ? v() : v;
}

async function principal(argv) {
  const op = Object.fromEntries(argv.map((a) => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.length ? v.join('=') : true]; }));
  if (op.ajuda || op.help) { console.log(AJUDA); return 0; }
  if (typeof op.prancha !== 'string' || typeof op.contornos !== 'string') {
    console.error(`recebido ${argv.join(' ') || 'nada'}; esperados --prancha=<folha> e --contornos=<arquivo>\n\n${AJUDA}`);
    return 2;
  }
  const { ESPEC } = await import(pathToFileURL(resolve(op.prancha)).href);
  if (!ESPEC) { console.error(`${op.prancha} não exporta ESPEC; esperada uma folha *.prancha.mjs`); return 2; }
  const contornos = await lerContornos(resolve(op.contornos));
  const r = conferirContornos(ESPEC, contornos);
  console.log(op.json ? JSON.stringify(r, null, 2) : imprimirConferencia(r, { titulo: op.prancha }));
  return r.ok ? 0 : 1;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  principal(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { console.error(e.message); process.exitCode = 2; });
}
