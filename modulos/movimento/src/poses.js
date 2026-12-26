/* poses.js — o corpo em qualquer instante de uma lista de poses-chave.
 *
 * Cada número declarado é uma trilha: o eixo de um osso, a posição do corpo, o alvo de uma cadeia. A pose que não cita um número não
 * tem chave para ele, e a trilha passa direto por ela; é assim que a cabeça ou um braço chega atrasado em relação ao tronco. O contato
 * prende o ponto no chão até a pose seguinte: enquanto ele dura, a posição da ponta sai do ponto preso e do giro do pé. */
import { ErroDeMovimento } from './validar.js';
import { comecarQuadro, dobraNoCorpo, porCadeia } from './quadro.js';
import { deOrientacao, distancia, girar, hermite, menos, soma, suave, tamanho } from './vetor.js';

const PADRAO = 'suave';
const TOLERANCIA_DO_ALVO = 0.001;

/* Uma trilha de vetores: chaves `{ t, v, modo }`, e o modo da chave vale até a chave seguinte. A cúbica usa a tangente da reta entre as
 * vizinhas, zerada nos extremos e limitada a três vezes a menor inclinação, para a curva não passar do valor declarado. */
export function trilha(chaves, ciclo) {
  const n = chaves.length;
  const inclina = (i, c) => (chaves[i + 1].v[c] - chaves[i].v[c]) / (chaves[i + 1].t - chaves[i].t);
  function tangente(i, c) {
    const primeiro = i === 0, ultimo = i === n - 1;
    if ((primeiro || ultimo) && !ciclo) return 0;
    if (n < 2) return 0;
    const a = primeiro ? n - 2 : i - 1, b = ultimo ? 0 : i;
    const sa = inclina(a, c), sb = inclina(b, c);
    if (sa * sb <= 0) return 0;
    const ha = chaves[a + 1].t - chaves[a].t, hb = chaves[b + 1].t - chaves[b].t;
    const m = (sa * hb + sb * ha) / (ha + hb);
    return Math.sign(m) * Math.min(Math.abs(m), 3 * Math.abs(sa), 3 * Math.abs(sb));
  }
  const tangentes = chaves.map((k, i) => k.v.map((_, c) => tangente(i, c)));
  return (t) => {
    if (t <= chaves[0].t) return chaves[0].v;
    if (t >= chaves[n - 1].t) return chaves[n - 1].v;
    let i = 0;
    while (chaves[i + 1].t <= t) i++;
    const a = chaves[i], b = chaves[i + 1], h = b.t - a.t, u = (t - a.t) / h;
    if (a.modo === 'degrau') return a.v;
    if (a.modo === 'cubica') return a.v.map((x, c) => hermite(x, tangentes[i][c] * h, b.v[c], tangentes[i + 1][c] * h, u));
    const k = a.modo === 'linear' ? u : suave(u);
    return a.v.map((x, c) => x + (b.v[c] - x) * k);
  };
}

/* A última pose do ciclo é a primeira, e a que sai de outro movimento ou volta a ele começa ou acaba na primeira pose dele. */
export function completarPoses(m, buscar) {
  const poses = m.poses.map((p) => ({ ...p }));
  const vazia = (p) => p.corpo === undefined && p.cadeias === undefined && p.giros === undefined;
  const herdar = (i, de, motivo) => {
    if (!vazia(poses[i])) throw new ErroDeMovimento(`"${m.id}": a pose ${i} ${motivo} e não pode declarar corpo, cadeias nem giros`);
    const { corpo, cadeias, giros, contatos } = de;
    poses[i] = { contatos, ...poses[i], corpo, cadeias, giros };
  };
  const primeiraDe = (nome, campo) => {
    const outro = buscar(nome);
    if (!outro) throw new ErroDeMovimento(`"${m.id}": ${campo} cita o movimento "${nome}", que não existe na biblioteca dada`);
    if (outro.tipo !== 'poses') throw new ErroDeMovimento(`"${m.id}": ${campo} cita "${nome}", que é uma marcha; só um movimento de poses tem pose de saída`);
    return completarPoses(outro, buscar)[0];
  };
  if (m.saiDe) herdar(0, primeiraDe(m.saiDe, 'saiDe'), `sai de "${m.saiDe}"`);
  if (m.repete) herdar(poses.length - 1, poses[0], 'fecha o ciclo na primeira');
  else if (m.voltaA) herdar(poses.length - 1, primeiraDe(m.voltaA, 'voltaA'), `volta a "${m.voltaA}"`);
  return poses;
}

export function prepararPoses(prep, m, poses) {
  const chaves = new Map();
  const por = (nome, pose, v) => {
    if (!chaves.has(nome)) chaves.set(nome, []);
    chaves.get(nome).push({ t: pose.tempo, v, modo: pose.interpolacao ?? PADRAO });
  };
  const raiz = prep.nomes[prep.raiz], cadeias = new Set(poses.flatMap((p) => Object.keys(p.cadeias ?? {})));
  for (const p of poses) {
    if (p.corpo?.posicao) por('corpo', p, p.corpo.posicao);
    for (const [e, v] of Object.entries(p.corpo?.giro ?? {})) por(`giro/${raiz}/${e}`, p, [v]);
    for (const [o, g] of Object.entries(p.giros ?? {})) for (const [e, v] of Object.entries(g)) por(`giro/${o}/${e}`, p, [v]);
    for (const [c, k] of Object.entries(p.cadeias ?? {})) {
      if (k.orientacao) por(`orientacao/${c}`, p, k.orientacao);
      if (k.dobra) por(`dobra/${c}`, p, k.dobra);
    }
  }
  poses.forEach((p, i) => (p.contatos ?? []).forEach((k) => {
    const c = prep.apoios[k.apoio].cadeia;
    if (!k.arrasta && !cadeias.has(c) && prep.esqueleto.cadeias[c].ossos.length > 1) throw new ErroDeMovimento(`"${m.id}": a pose ${i} prende "${k.apoio}/${k.ponto}" e nenhuma pose declara o alvo da cadeia "${c}"`);
  }));
  const trilhas = new Map([...chaves].map(([n, l]) => [n, trilha(l, m.repete)]));

  const presos = {};
  for (const c of cadeias) {
    const giroEm = (t) => (trilhas.has(`orientacao/${c}`) ? deOrientacao(trilhas.get(`orientacao/${c}`)(t)) : null);
    const pinosDe = (p) => (p.contatos ?? []).filter((k) => prep.apoios[k.apoio].cadeia === c && !k.arrasta);
    const alvos = [];
    let ancora = null;                                   // { apoio, ponto, lugar } preso desde uma pose anterior
    presos[c] = [];
    poses.forEach((p, i) => {
      const giro = giroEm(p.tempo), pinos = pinosDe(p), declarado = p.cadeias?.[c]?.alvo;
      const noPe = (k) => prep.apoios[k.apoio].pontos[k.ponto];
      let alvo = ancora ? menos(ancora.lugar, girar(giro, noPe(ancora))) : declarado;
      if (ancora && declarado && distancia(alvo, declarado) > TOLERANCIA_DO_ALVO) {
        throw new ErroDeMovimento(`"${m.id}": na pose ${i} o alvo de "${c}" está a ${(distancia(alvo, declarado) * 1000).toFixed(1)} mm de onde o contato "${ancora.apoio}/${ancora.ponto}" o prende; tire o alvo ou solte o contato antes`);
      }
      if (i === 0 && !alvo) throw new ErroDeMovimento(`"${m.id}": a primeira pose precisa do alvo de "${c}"`);
      if (pinos.length && !giro) throw new ErroDeMovimento(`"${m.id}": a cadeia "${c}" tem contato e nenhuma pose declara a orientacao dela`);
      if (pinos.length && !alvo) throw new ErroDeMovimento(`"${m.id}": a pose ${i} prende "${c}" e não declara o alvo`);
      if (alvo) alvos.push({ t: p.tempo, v: alvo, modo: p.interpolacao ?? PADRAO });
      const segue = ancora && pinos.find((k) => k.apoio === ancora.apoio && k.ponto === ancora.ponto);
      if (!segue) ancora = pinos.length ? { ...pinos[0], lugar: soma(alvo, girar(giro, noPe(pinos[0]))) } : null;
      if (ancora && i < poses.length - 1) presos[c].push({ de: p.tempo, ate: poses[i + 1].tempo, ...ancora, noPe: noPe(ancora) });
    });
    trilhas.set(`alvo/${c}`, trilha(alvos, m.repete));
  }

  return {
    prep, m, poses, duracao: poses.at(-1).tempo,
    quadro(t) {
      const giros = {};
      for (const [n, f] of trilhas) {
        const [tipo, osso, eixo] = n.split('/');
        if (tipo === 'giro') (giros[osso] ??= {})[eixo] = f(t)[0];
      }
      const q = comecarQuadro(prep, trilhas.get('corpo')?.(t) ?? [0, 0, 0], giros);
      for (const c of cadeias) {
        const giro = trilhas.has(`orientacao/${c}`) ? deOrientacao(trilhas.get(`orientacao/${c}`)(t)) : null;
        const pino = presos[c].find((k) => t >= k.de && t <= k.ate);
        const alvo = pino ? menos(pino.lugar, girar(giro, pino.noPe)) : trilhas.get(`alvo/${c}`)(t);
        const dobra = trilhas.get(`dobra/${c}`)?.(t);
        porCadeia(q, c, alvo, dobra && tamanho(dobra) > 1e-6 ? dobra : dobraNoCorpo(q, c), giro);
      }
      return q;
    },
  };
}

export function contatosDasPoses(poses) {
  const abertos = new Map(), saida = [];
  poses.forEach((p, i) => {
    const aqui = new Map((i < poses.length - 1 ? p.contatos ?? [] : []).map((k) => [`${k.apoio}/${k.ponto}/${Boolean(k.arrasta)}`, k]));
    for (const [n, k] of abertos) if (!aqui.has(n)) { saida.push({ ...k, ate: p.tempo }); abertos.delete(n); }
    for (const [n, k] of aqui) if (!abertos.has(n)) abertos.set(n, { apoio: k.apoio, ponto: k.ponto, de: p.tempo, ate: null, arrasta: Boolean(k.arrasta) });
  });
  return saida;
}
