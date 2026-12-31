/* ajuste.js — a mudança pequena ao lado de um movimento, sem reescrevê-lo: trocar giros em poses-chave, antes de resolver; afastar um braço e encurtar o fim, sobre o
 * clipe já resolvido. O movimento e o clipe de origem não são alterados.
 *
 * `poses` dá, por tempo de pose-chave e por osso, os eixos que mudam, em graus: `{ "0.48": { "ombro.D": { "elevacao": -10 } } }`. O que a pose já declara nos outros eixos fica.
 *
 * `bracos` dá, por osso, quantos graus ele se afasta do corpo: `abre` gira em volta do eixo da frente (o braço pendurado sai para o lado) e `gira`, em volta do eixo
 * vertical (o braço estendido à frente sai para o lado). O positivo afasta nos dois lados, e o lado é o do nome do osso (`.E` ou `.D`). O valor é um número, para o clipe
 * inteiro, ou uma lista `[[tempo, graus]]` no tempo do clipe de origem, com passagem suave entre as chaves. O giro é posto no espaço do pai, por cima do que o clipe já faz,
 * e por isso o cotovelo, a mão e os tempos são os mesmos.
 *
 * `volta: { de, duracao }` toca o que vem depois do instante `de` mais depressa, para o clipe durar `duracao`. Até `de` as chaves são as mesmas; dali em diante a
 * velocidade começa igual à de antes, sem tranco, e sobe aos poucos. */
import { ErroDeMovimento, validarClipe } from './validar.js';
import { GRAU, arredondar, compor, escalar4, giroNoEixo, hermite, interpolarGiro, limitar, suave } from './vetor.js';

const EIXOS = { abre: [0, 0, 1], gira: [0, 1, 0] };
const AMOSTRAS = 30;
const nao = (m) => { throw new ErroDeMovimento(`ajuste: ${m}`); };

function conferir(ajuste, clipe) {
  for (const k of Object.keys(ajuste)) if (!['bracos', 'volta'].includes(k)) nao(`campo "${k}" não existe; use bracos e volta`);
  const osso = new Set(clipe.canais.filter((c) => c.caminho === 'rotacao').map((c) => c.osso));
  for (const [n, eixos] of Object.entries(ajuste.bracos ?? {})) {
    if (!/\.[ED]$/.test(n) || !osso.has(n)) nao(`"${n}" não é um osso de lado que o clipe "${clipe.id}" gire`);
    for (const [e, v] of Object.entries(eixos)) {
      if (!EIXOS[e]) nao(`"${n}": o eixo "${e}" não existe; use ${Object.keys(EIXOS).join(' ou ')}`);
      const chaves = Array.isArray(v) ? v : [[0, v]];
      if (!chaves.length || !chaves.every((c, i) => c.length === 2 && c.every(Number.isFinite) && (i === 0 || c[0] > chaves[i - 1][0]))) nao(`"${n}".${e} é um número ou uma lista [[tempo, graus]] com os tempos subindo`);
      if (clipe.repete && chaves[0][1] !== chaves.at(-1)[1]) nao(`"${n}".${e}: o clipe "${clipe.id}" repete, e o primeiro e o último valor precisam ser iguais`);
    }
  }
  const v = ajuste.volta; if (v === undefined) return;
  if (clipe.repete) nao(`o clipe "${clipe.id}" repete, e volta só serve ao que acaba`);
  if (!(v.de >= 0 && v.duracao > v.de && v.duracao < clipe.duracao)) nao(`volta pede 0 <= de < duracao < ${clipe.duracao}, e veio de ${v.de} e duracao ${v.duracao}`);
}

function valorEm(v, t) {
  if (!Array.isArray(v)) return v;
  if (t <= v[0][0]) return v[0][1];
  if (t >= v.at(-1)[0]) return v.at(-1)[1];
  let i = 0; while (v[i + 1][0] <= t) i += 1;
  return v[i][1] + (v[i + 1][1] - v[i][1]) * suave((t - v[i][0]) / (v[i + 1][0] - v[i][0]));
}
function amostrar(c, t) {
  const { tempos, valores } = c; let i = 0; while (i < tempos.length - 1 && tempos[i + 1] <= t) i += 1;
  if (i === tempos.length - 1 || t <= tempos[i] || c.interpolacao === 'degrau') return valores[i];
  return interpolarGiro(valores[i], valores[i + 1], (t - tempos[i]) / (tempos[i + 1] - tempos[i]));
}

function afastar(c, eixos, duracao) {
  const lado = c.osso.endsWith('.E') ? 1 : -1, varia = Object.values(eixos).some(Array.isArray);
  let tempos = c.tempos;
  if (varia) {
    const extra = [...Array.from({ length: Math.ceil(duracao * AMOSTRAS) + 1 }, (_, i) => arredondar(Math.min(duracao, i / AMOSTRAS))), ...Object.values(eixos).filter(Array.isArray).flatMap((v) => v.map(([t]) => t))];
    tempos = [...c.tempos];
    for (const t of extra) if (t >= 0 && t <= duracao && tempos.every((x) => Math.abs(x - t) >= 0.002)) tempos.push(t);
    tempos.sort((a, b) => a - b);
  }
  let antes = null;
  const valores = tempos.map((t) => {
    let q = amostrar(c, t);
    for (const [e, v] of Object.entries(eixos)) { const g = lado * valorEm(v, t); if (g) q = compor(giroNoEixo(EIXOS[e], g * GRAU), q); }
    if (antes && escalar4(q, antes) < 0) q = q.map((x) => -x);
    antes = q; return q.map((x) => arredondar(x));
  });
  return { ...c, tempos, valores };
}

/* o tempo novo de cada instante do clipe: igual até `de`; depois, o inverso da curva que começa a 1 e acaba na média */
function relogio(clipe, volta) {
  if (!volta) return (t) => t;
  const { de, duracao } = volta, L = clipe.duracao - de, l = duracao - de, media = L / l;
  const origem = (u) => hermite(0, l, L, media * l, u / l);
  return (t) => {
    if (t <= de) return t;
    if (t >= clipe.duracao) return duracao;
    let a = 0, b = l; for (let i = 0; i < 50; i += 1) { const m = (a + b) / 2; if (origem(m) < t - de) a = m; else b = m; }
    return arredondar(limitar(de + a, de, duracao));
  };
}

/** O clipe com o ajuste, conferido como qualquer outro; sem ajuste, o próprio. */
export function ajustarClipe(clipe, ajuste, esqueleto) {
  if (!ajuste) return clipe;
  conferir(ajuste, clipe);
  const novo = relogio(clipe, ajuste.volta);
  const canais = clipe.canais.map((c) => {
    const eixos = c.caminho === 'rotacao' ? ajuste.bracos?.[c.osso] : undefined;
    const x = eixos ? afastar(c, eixos, clipe.duracao) : c;
    return ajuste.volta ? { ...x, tempos: x.tempos.map(novo) } : x;
  });
  return validarClipe({
    ...clipe, duracao: novo(clipe.duracao), canais,
    contatos: clipe.contatos.map((c) => ({ ...c, de: novo(c.de), ate: novo(c.ate) })),
    eventos: clipe.eventos.map((e) => ({ ...e, tempo: novo(e.tempo) })),
    deslocamento: clipe.deslocamento.map(([t, p]) => [novo(t), p]),
  }, esqueleto);
}

/** O movimento com os giros trocados nas poses-chave citadas; sem troca, o próprio. */
export function ajustarMovimento(movimento, poses, esqueleto) {
  if (!poses) return movimento;
  if (movimento.tipo !== 'poses') nao(`"${movimento.id}" não é um movimento de poses, e poses só serve a ele`);
  const novo = structuredClone(movimento);
  for (const [tempo, ossos] of Object.entries(poses)) {
    const pose = novo.poses.find((p) => p.tempo === Number(tempo));
    if (!pose) nao(`"${movimento.id}" não tem pose em ${tempo} s; tem em ${novo.poses.map((p) => p.tempo).join(', ')}`);
    for (const [n, eixos] of Object.entries(ossos)) {
      const osso = esqueleto.ossos.find((o) => o.nome === n);
      for (const [e, v] of Object.entries(eixos)) if (!osso?.eixos?.[e] || !Number.isFinite(v)) nao(`pose ${tempo}: "${n}".${e} pede um osso e um eixo do esqueleto, em graus`);
      pose.giros = { ...pose.giros, [n]: { ...pose.giros?.[n], ...eixos } };
    }
  }
  return novo;
}
