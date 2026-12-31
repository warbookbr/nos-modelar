/* linha-do-tempo.js — o que os movimentos de poses do robô têm em comum: cada número tem a sua linha de tempo, com o perfil de um motor (acelera curto, corre e para seco), e as
   linhas viram poses densas e lineares para o módulo de movimento. Uma junta puxa a outra porque cada linha começa na sua hora; parada é chave repetida, sem respiração. */
import { FORMATO_MOVIMENTO } from '../../../modulos/movimento/src/validar.js';
import { parado } from './movimentos.js';

export const POR_SEGUNDO = 30;
/* partes do trecho que aceleram e que freiam: a parada é mais curta que a partida */
const ACELERA = 0.22, FREIA = 0.12;

/** De 0 a 1, com a velocidade em trapézio. */
export function perfil(u) {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  const v = 1 / (1 - (ACELERA + FREIA) / 2);
  if (u < ACELERA) return (v * u * u) / (2 * ACELERA);
  if (u > 1 - FREIA) return 1 - (v * (1 - u) ** 2) / (2 * FREIA);
  return v * (u - ACELERA / 2);
}

/** `chaves` é `[[t, valor], ...]`, com o valor número ou lista; entre duas chaves o número anda no perfil do motor. */
export function linha(chaves) {
  const mistura = (a, b, k) => (Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * k) : a + (b - a) * k);
  const f = (t) => {
    if (t <= chaves[0][0]) return chaves[0][1];
    for (let i = 1; i < chaves.length; i += 1) {
      const [t0, a] = chaves[i - 1], [t1, b] = chaves[i];
      if (t <= t1) return mistura(a, b, perfil((t - t0) / (t1 - t0)));
    }
    return chaves.at(-1)[1];
  };
  f.chaves = chaves;
  return f;
}

/* os instantes das poses: toda chave, os obrigatórios e, só onde algum número anda, amostras regulares */
function instantes(linhas, duracao, fixos) {
  const todos = new Set([0, duracao, ...fixos]), r = (t) => Math.round(t * 10000) / 10000;
  for (const { chaves } of linhas) chaves.forEach(([t, v], i) => {
    todos.add(t);
    if (!i || JSON.stringify(v) === JSON.stringify(chaves[i - 1][1])) return;
    const de = chaves[i - 1][0], n = Math.ceil((t - de) * POR_SEGUNDO);
    for (let k = 1; k < n; k += 1) todos.add(de + ((t - de) * k) / n);
  });
  const l = [...todos].map(r).filter((t) => t >= 0 && t <= duracao).sort((a, b) => a - b);
  return l.filter((t, i) => !i || t - l[i - 1] > 0.0015);
}

/** O movimento de poses: `linhas` é `{ nome: linha(...) }`, `pose(valores, t)` devolve `{ corpo, cadeias, giros, contatos }` e `fixos` são instantes de troca de contato. */
export function movimentoDeLinhas(id, { duracao, linhas, pose, fixos = [], eventos = [] }) {
  const poses = instantes(Object.values(linhas), duracao, fixos).map((tempo) => ({
    tempo, interpolacao: 'linear', ...pose(Object.fromEntries(Object.entries(linhas).map(([n, f]) => [n, f(tempo)])), tempo),
  }));
  return { formato: FORMATO_MOVIMENTO, id, tipo: 'poses', repete: false, poses, eventos };
}

export const contatosDe = (lados) => lados.flatMap((L) => ['ponta', 'calcanhar'].map((ponto) => ({ apoio: `pe.${L}`, ponto, superficie: 'chao' })));

/** A postura do parado, de onde todo movimento de poses sai: altura da bacia (m, contra o repouso), ângulos dos braços e os alvos dos pés. */
export function postoParado(ficha) {
  const p = parado(ficha).poses[0];
  return {
    y: p.corpo.posicao[1], inclinar: p.giros['braco.E'].inclinar, abrir: p.giros['braco.E'].abrir, dobrar: p.giros['antebraco.E'].dobrar,
    pes: { E: p.cadeias['perna.E'].alvo, D: p.cadeias['perna.D'].alvo },
  };
}

/** A escala do agachado: 1 numa perna de 610 mm. */
export const escalaDaPerna = (f) => (f.coxa + f.canela) / 610;

/** Os pés parados no lugar, para quem não dá passo. */
export const pesPlantados = (base) => Object.fromEntries(['E', 'D'].map((L) => [`perna.${L}`, { alvo: base.pes[L], orientacao: [0, 0, 0] }]));

/** Os giros dos dois braços e do tronco; cada braço é `[inclinar, abrir, dobrar]`. */
export const bracos = (E, D, tronco = 0) => ({
  tronco: { girar: tronco },
  'braco.E': { inclinar: E[0], abrir: E[1], girar: 0 }, 'antebraco.E': { dobrar: E[2] }, 'mao.E': { girar: 0 },
  'braco.D': { inclinar: D[0], abrir: D[1], girar: 0 }, 'antebraco.D': { dobrar: D[2] }, 'mao.D': { girar: 0 },
});
