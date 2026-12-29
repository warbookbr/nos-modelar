/* anatomia.js — os ângulos anatômicos de um movimento contra os tetos de uma tabela, `modelar.anatomia@1`.
 *
 * Não conhece corpo nenhum: que ossos medir, para onde é a frente de cada junta, os tetos e as fontes vêm da tabela. Todo ângulo sai
 * da direção dos ossos no espaço do osso de referência, e não do eixo nomeado do esqueleto, para que giros combinados não enganem.
 * Os vetores da tabela são do espaço do modelo no repouso, e por isso ela vale para um repouso só.
 *
 * Em corpo vivo, passar do teto é recusa; fora disso é aviso. O teto marcado como `fraco` é aviso nos dois. */
import { angulosDoOsso, cinematicaDireta, lerClipe, prepararEsqueleto } from './cinematica.js';
import { GRAU, compor, cruz, distancia, escalar, girar, giroNoEixo, inverso, limitar, menos, suave, unitario } from './vetor.js';

export const FORMATO_ANATOMIA = 'modelar.anatomia@1';
const POR_SEGUNDO = 60;
/* Graus fora do plano de frente e trás em que a leitura do membro passa, sem degrau, do ângulo nesse plano à medida de lado. No ângulo
 * no plano, poucos graus para trás de um braço erguido em V viram mais de 180 à frente; por isso a passagem é curta acima. Atrás do
 * corpo o ângulo no plano vale até bem mais de lado, e some onde o membro já está aberto. SUPOSIÇÃO as quatro. */
const ACIMA = [10, 30], ATRAS = [45, 60];
const quantoDeLado = (fora, [de, ate]) => suave(limitar((fora - de) / (ate - de), 0, 1));
const asin = (x) => Math.asin(limitar(x, -1, 1)) / GRAU, acos = (x) => Math.acos(limitar(x, -1, 1)) / GRAU, atan = (a, b) => Math.atan2(a, b) / GRAU;
/* Para onde o membro aponta: quanto saiu de `baixo`, o ângulo no plano de frente e trás e quantos graus está fora desse plano. */
function levantado(d, m) {
  let sagital = atan(escalar(d, m.frente), escalar(d, m.baixo));
  if (sagital < m.corte) sagital += 360;
  return { elevacao: acos(escalar(d, m.baixo)), sagital, fora: asin(Math.abs(escalar(d, m.fora))) };
}

/* Cada tipo devolve os ângulos dele por componente, positivos no sentido do nome; `null` é o que não se julga naquele instante. */
const TIPOS = {
  /* direção do membro, contada de `baixo`: no plano de frente e trás vale o ângulo nele, que passa de 180; de lado, a elevação */
  levantar(c, m) {
    const { elevacao, sagital, fora } = levantado(c.direcao(m.de, m.ate, m.ref), m);
    return { frente: sagital + (elevacao - sagital) * quantoDeLado(fora, ACIMA), tras: -sagital * (1 - quantoDeLado(fora, ATRAS)) };
  },
  /* torção do membro: de onde a junta seguinte dobraria sem torção (`frente`, com o membro em `baixo`) até onde dobra */
  torcer(c, m) {
    const d = c.direcao(m.de, m.ate, m.ref), elevacao = acos(escalar(d, m.baixo));
    if (elevacao > m.julgaAte) return { dentro: null, fora: null };
    const e = cruz(m.baixo, d), t = Math.hypot(...e);
    const semTorcer = t < 1e-6 ? m.frente : girar(giroNoEixo(e.map((x) => x / t), elevacao * GRAU), m.frente);
    const dobra = c.eixo(m.de, m.dobra, m.ref);
    const angulo = m.sinal * atan(escalar(cruz(semTorcer, dobra), d), escalar(semTorcer, dobra));
    return { dentro: angulo, fora: -angulo };
  },
  /* a dobra entre os dois ossos, positiva para o lado `para` */
  dobrar(c, m) {
    const antes = c.direcao(m.de, m.meio, m.de), depois = c.direcao(m.meio, m.ate, m.de);
    const para = unitario(menos(m.para, antes.map((x) => x * escalar(m.para, antes))));
    const angulo = atan(escalar(depois, para), escalar(depois, antes));
    return { dobra: angulo, passa: -angulo };
  },
  /* um vetor preso ao osso, visto do pai: o giro de `zero` para `para` e o quanto sai na direção `desvio` */
  inclinar(c, m) {
    const h = c.eixo(m.osso, m.vetor, m.ref);
    const giro = atan(escalar(h, m.para), escalar(h, m.zero)), desvio = asin(escalar(h, m.desvio));
    return { para: giro, contra: -giro, desvio, oposto: -desvio };
  },
  direcao(c, m) {
    const d = c.direcao(m.de, m.ate, m.ref), frente = atan(escalar(d, m.frente), escalar(d, m.baixo));
    return { frente, tras: -frente, aberta: asin(escalar(d, m.fora)) };
  },
  /* o ângulo entre um eixo do osso da ponta e o trecho que chega nele; 0 é o ângulo reto */
  apontar(c, m) {
    const angulo = acos(escalar(c.eixo(m.osso, m.vetor, m.de), c.direcao(m.de, m.osso, m.de))) - 90;
    return { acima: angulo, abaixo: -angulo };
  },
  /* o giro somado entre dois ossos da coluna, decomposto nos eixos da medida */
  somar(c, m) {
    const { angulos: g } = angulosDoOsso({ eixos: m.eixos }, c.entre(m.de, m.ate));
    return { frente: g.flexao, tras: -g.flexao, lado: Math.abs(g.lado), virar: Math.abs(g.torcao) };
  },
};

/* Recusa a tabela que cita osso, teto ou tipo que não há: o que faltasse ficaria sem conferência, em silêncio. */
export function prepararAnatomia(prep, tabela) {
  if (tabela.formato !== FORMATO_ANATOMIA) throw new Error(`anatomia: formato "${tabela.formato}" não é ${FORMATO_ANATOMIA}`);
  const osso = (n) => { if (!prep.indice.has(n)) throw new Error(`anatomia: o esqueleto "${prep.id}" não tem o osso "${n}"`); };
  const teto = (n) => { if (!tabela.tetos[n]) throw new Error(`anatomia: a medida cita o teto "${n}", que a tabela não tem`); };
  for (const m of tabela.medidas) {
    if (!TIPOS[m.tipo]) throw new Error(`anatomia: tipo de medida "${m.tipo}" não existe`);
    for (const k of ['de', 'meio', 'ate', 'ref', 'osso']) if (m[k] !== undefined) osso(m[k]);
    Object.values(m.tetos).flatMap((x) => (typeof x === 'string' ? [x] : [x.solto, x.apoiado])).forEach(teto);
  }
  for (const a of tabela.acompanhamentos ?? []) for (const n of [a.de, a.ate, a.ref, a.membro.de, a.membro.ate]) osso(n);
  return tabela;
}

function leitorDaPostura(prep, postura) {
  const { posicoes: P, orientacoes: Q } = cinematicaDireta(prep, postura), I = (n) => prep.indice.get(n);
  return {
    direcao: (a, b, ref) => girar(inverso(Q[I(ref)]), unitario(menos(P[I(b)], P[I(a)]))),
    eixo: (n, v, ref) => girar(inverso(Q[I(ref)]), girar(Q[I(n)], unitario(v))),
    entre: (de, ate) => compor(inverso(Q[I(de)]), Q[I(ate)]),
  };
}

const naCurva = (curva, x, k) => {
  const i = Math.max(1, curva.findIndex((p) => p[0] >= x)), [a, b] = [curva[i - 1], curva[i]];
  return a[k] + ((b[k] - a[k]) * (limitar(x, a[0], b[0]) - a[0])) / (b[0] - a[0]);
};

/* Quanto o osso de acompanhamento deve ter subido com o membro naquela elevação. A ponta dele é a raiz do membro, que sobe pelo giro do
 * próprio osso e porque o parceiro, que o esqueleto não tem, gira em torno dessa ponta com a raiz `abaixo` dela. */
export function subidaEsperada(a, comprimento, elevacao) {
  const osso = naCurva(a.curva, elevacao, 1) * GRAU, parceiro = naCurva(a.curva, elevacao, 2) * GRAU;
  return asin((comprimento * Math.sin(osso) + a.abaixo * (1 - Math.cos(parceiro))) / comprimento);
}

function acompanhado(prep, c, a) {
  const { elevacao, sagital, fora } = levantado(c.direcao(a.membro.de, a.membro.ate, a.ref), a);
  const comprimento = distancia(prep.esqueleto.ossos[prep.indice.get(a.de)].pivo, prep.esqueleto.ossos[prep.indice.get(a.ate)].pivo);
  return {
    elevacao, real: asin(escalar(c.direcao(a.de, a.ate, a.ref), a.cima)), esperada: subidaEsperada(a, comprimento, elevacao),
    julga: elevacao >= a.julgaDe && !(fora <= 45 && sagital < -a.atrasAte),
  };
}

/** `{ angulos: { "<teto>|<lado>": graus }, acompanhamentos }` de uma postura; `apoiado(nome)` diz se aquele apoio está no chão. */
export function angulosDaPostura(prep, tabela, postura, apoiado = () => false) {
  const c = leitorDaPostura(prep, postura), angulos = {};
  for (const m of tabela.medidas) {
    const r = TIPOS[m.tipo](c, m);
    for (const [componente, t] of Object.entries(m.tetos)) {
      if (r[componente] === null) continue;
      const nome = typeof t === 'string' ? t : apoiado(m.apoio) ? t.apoiado : t.solto;
      angulos[`${nome}|${m.lado}`] = r[componente];
    }
  }
  return { angulos, acompanhamentos: (tabela.acompanhamentos ?? []).map((a) => acompanhado(prep, c, a)) };
}

/* Se o apoio tem contato no instante, preso ou arrastando; no clipe que repete, o contato pode dar a volta. */
const apoiadoNoClipe = (clipe, t) => (apoio) => (clipe.contatos ?? []).some((c) => c.apoio === apoio
  && (clipe.repete ? [t, t + clipe.duracao, t - clipe.duracao] : [t]).some((x) => x >= c.de - 1e-6 && x <= c.ate + 1e-6));

const n0 = (x) => x.toFixed(0);
const dizJunta = (j) => `${j.junta}${j.lado && ` ${j.lado}`}: ${n0(j.angulo)} em ${j.t.toFixed(2)} s, teto ${n0(j.teto)} (${j.fonte}), passa ${n0(j.passa)}${j.fraco ? '; teto fraco' : ''}`;
const dizAcompanhamento = (a) => `${a.nome}${a.lado && ` ${a.lado}`}: ${a.membro} a ${n0(a.elevacao)} em ${a.t.toFixed(2)} s, esperada ${n0(a.esperada)}, real ${n0(a.real)}, falta ${n0(a.esperada - a.real)} (${n0(a.alem)} além da folga)`;

/**
 * O pior instante de cada junta num clipe, medido 60 vezes por segundo e também em cada chave. `viva: false` faz de toda acusação um aviso.
 * Devolve `{ juntas, acompanhamentos, recusas, avisos }`, com as duas últimas em frases.
 */
export function conferirAnatomia(esqueleto, tabela, clipe, { viva = true } = {}) {
  const prep = prepararEsqueleto(esqueleto), leitor = lerClipe(prep, clipe);
  prepararAnatomia(prep, tabela);
  const n = Math.max(1, Math.ceil(clipe.duracao * POR_SEGUNDO));
  const tempos = [...new Set([...Array.from({ length: n + 1 }, (_, i) => (clipe.duracao * i) / n), ...clipe.canais.flatMap((c) => c.tempos)])].sort((a, b) => a - b);
  const piores = new Map(), pares = (tabela.acompanhamentos ?? []).map((a) => ({ nome: a.nome, lado: a.lado, membro: a.membro.nome, maior: 0, alem: -Infinity }));
  for (const t of tempos) {
    const r = angulosDaPostura(prep, tabela, leitor.postura(t), apoiadoNoClipe(clipe, t));
    for (const [chave, angulo] of Object.entries(r.angulos)) if (!piores.has(chave) || angulo > piores.get(chave).angulo) piores.set(chave, { angulo, t });
    r.acompanhamentos.forEach((o, i) => {
      const p = pares[i], alem = o.julga ? o.esperada - o.real - tabela.acompanhamentos[i].folga : -Infinity;
      if (alem > p.alem) Object.assign(p, { alem, t, elevacao: o.elevacao, esperada: o.esperada, real: o.real });
      p.maior = Math.max(p.maior, o.elevacao);
    });
  }
  const juntas = [...piores].map(([chave, v]) => {
    const [junta, lado] = chave.split('|'), T = tabela.tetos[junta], passa = v.angulo - T.graus;
    return { junta, lado, ...v, teto: T.graus, fonte: T.fonte, fraco: Boolean(T.fraco), passa, acusa: passa > tabela.folga };
  });
  const acompanhamentos = pares.map((p) => ({ ...p, acusa: p.alem > 0 }));
  const acusados = [...juntas.filter((j) => j.acusa).map((j) => [dizJunta(j), j.fraco]), ...acompanhamentos.filter((a) => a.acusa).map((a) => [dizAcompanhamento(a), false])];
  return {
    juntas, acompanhamentos,
    recusas: acusados.filter(([, fraco]) => viva && !fraco).map(([x]) => x),
    avisos: acusados.filter(([, fraco]) => !viva || fraco).map(([x]) => x),
  };
}
