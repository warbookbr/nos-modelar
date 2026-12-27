/* resolver.js — do movimento descrito ao clipe gravado (`modelar.clipe@1`), sempre com os mesmos bytes para a mesma entrada. */
import { cinematicaDireta, misturarPosturas, pontoDoApoio, prepararEsqueleto } from './cinematica.js';
import { contatosDaMarcha, eventosDaMarcha, prepararMarcha, quadroDaMarcha } from './marcha.js';
import { completarPoses, contatosDasPoses, prepararPoses } from './poses.js';
import { ErroDeMovimento, FORMATO_CLIPE, validarClipe, validarEsqueleto, validarMovimento } from './validar.js';
import { anguloEntre, arredondar, distancia, escalar4 } from './vetor.js';

/* As chaves começam regulares e o vão se parte ao meio enquanto o clipe, que interpola em linha reta, erra o lugar de algum osso ou ponto
 * de apoio em mais que a tolerância. Uma corrida pede três vezes mais chaves que um andar, e no mesmo clipe só o pé que bate as pede. */
export const AMOSTRAS_POR_SEGUNDO = 30;
const TOLERANCIA_ENTRE_CHAVES = 0.001, VAO_QUE_NAO_SE_PARTE = 0.003;
const MENOR_VAO = 0.002;        // duas chaves mais perto que isto viram uma
const VESPERA_DO_DEGRAU = 0.001;

/* As amostras regulares mais os instantes obrigatórios; perto de um obrigatório, a regular sai. */
function instantes(duracao, porSegundo, obrigatorios) {
  const fixos = [...new Set([0, duracao, ...obrigatorios].map((t) => arredondar(t)))].filter((t) => t >= 0 && t <= duracao).sort((a, b) => a - b);
  const limpos = fixos.filter((t, i) => i === 0 || t === duracao || (t - fixos[i - 1] >= MENOR_VAO / 4 && duracao - t >= MENOR_VAO / 4));
  const n = Math.max(1, Math.ceil(duracao * porSegundo - 1e-9)), l = [...limpos];
  for (let i = 1; i < n; i++) {
    const t = arredondar((duracao * i) / n);
    if (limpos.every((f) => Math.abs(f - t) >= MENOR_VAO)) l.push(t);
  }
  return l.sort((a, b) => a - b);
}

function lugaresDe(prep, postura) {
  const corpo = cinematicaDireta(prep, postura);
  return [...corpo.posicoes, ...Object.entries(prep.apoios).flatMap(([n, a]) => Object.keys(a.pontos).map((p) => pontoDoApoio(prep, corpo, n, p)))];
}
function partirOndeErra(prep, quadros, quadro) {
  const saida = [quadros[0]];
  const partir = (a, b) => {
    const t = arredondar((a.t + b.t) / 2);
    if (b.t - a.t < VAO_QUE_NAO_SE_PARTE) return;
    const meio = { t, ...quadro(t) }, reta = lugaresDe(prep, misturarPosturas(a.postura, b.postura, (t - a.t) / (b.t - a.t)));
    if (lugaresDe(prep, meio.postura).every((p, i) => distancia(p, reta[i]) <= TOLERANCIA_ENTRE_CHAVES)) return;
    partir(a, meio); saida.push(meio); partir(meio, b);
  };
  for (let i = 1; i < quadros.length; i++) { partir(quadros[i - 1], quadros[i]); saida.push(quadros[i]); }
  return saida;
}

function gravarCanais(prep, tempos, posturas, repete, interpolacao, movidos) {
  const canais = [];
  const por = (osso, caminho, valores, igual) => {
    const parado = valores.every((v) => v.every((x, i) => x === valores[0][i]));
    if (parado && valores[0].every((x, i) => x === igual[i])) return;
    canais.push({ osso, caminho, interpolacao, tempos: parado ? [tempos[0], tempos.at(-1)] : tempos, valores: parado ? [valores[0], valores[0]] : valores });
  };
  prep.nomes.forEach((osso, i) => {
    if (movidos && !movidos.has(osso)) return;
    let antes = null;
    const giros = posturas.map((p) => {
      let q = p.giros[i];
      if (escalar4(q, antes ?? [0, 0, 0, 1]) < 0) q = q.map((x) => -x);
      antes = q;
      return q.map((x) => arredondar(x));
    });
    const lugares = posturas.map((p) => p.translacoes[i].map((x) => arredondar(x)));
    if (repete) {
      if (anguloEntre(posturas[0].giros[i], posturas.at(-1).giros[i]) > 1e-4) throw new ErroDeMovimento(`o osso "${osso}" não fecha o ciclo`);
      if (escalar4(giros[0], giros.at(-1)) < 0) throw new ErroDeMovimento(`o osso "${osso}" dá uma volta inteira no ciclo, que o clipe não representa`);
      giros[giros.length - 1] = [...giros[0]];
      lugares[lugares.length - 1] = [...lugares[0]];
    }
    por(osso, 'rotacao', giros, [0, 0, 0, 1]);
    por(osso, 'translacao', lugares, [0, 0, 0]);
  });
  return canais;
}

/* `movimentos` é a biblioteca onde `saiDe` e `voltaA` são procurados. Devolve o clipe e, por cadeia, a maior extensão
 * (1 é a perna reta) e quando. O alvo fora de alcance é recusado com a cadeia e o instante. */
export function resolverMovimento(esqueleto, movimento, { movimentos = [], amostras = AMOSTRAS_POR_SEGUNDO } = {}) {
  validarEsqueleto(esqueleto);
  validarMovimento(movimento, esqueleto);
  const prep = prepararEsqueleto(esqueleto), m = movimento, marcha = m.tipo === 'marcha';
  const buscar = (nome) => { const o = movimentos.find((x) => x.id === nome); return o && validarMovimento(o, esqueleto); };
  let duracao, obrigatorios, quadro, contatos, interpolacao = 'linear', poses;
  if (marcha) {
    if (m.saiDe || m.voltaA) throw new ErroDeMovimento(`"${m.id}": a marcha é um ciclo e não declara saiDe nem voltaA`);
    const k = prepararMarcha(prep, m);
    duracao = arredondar(k.duracao);
    obrigatorios = eventosDaMarcha(k); contatos = contatosDaMarcha(k);
    quadro = (t) => quadroDaMarcha(k, t / duracao);
  } else {
    poses = completarPoses(m, buscar);
    const k = prepararPoses(prep, m, poses);
    duracao = arredondar(k.duracao);
    contatos = contatosDasPoses(poses);
    obrigatorios = poses.map((p) => p.tempo);
    poses.slice(1).forEach((p, i) => { if (poses[i].interpolacao === 'degrau') obrigatorios.push(p.tempo - VESPERA_DO_DEGRAU); });
    if (poses.slice(0, -1).every((p) => p.interpolacao === 'degrau')) interpolacao = 'degrau';
    quadro = (t) => k.quadro(t);
  }
  const semNome = quadro;
  quadro = (t) => {
    try { return semNome(t); } catch (e) {
      if (!(e instanceof ErroDeMovimento)) throw e;
      throw new ErroDeMovimento(`"${m.id}", em ${(e.instante ?? t).toFixed(3)} s: ${e.message.replace(/^movimento: /, '')}`);
    }
  };
  const degrau = interpolacao === 'degrau', alcance = {};
  const tempos0 = degrau ? poses.map((p) => arredondar(p.tempo)) : instantes(duracao, amostras, obrigatorios);
  const regulares = tempos0.map((t) => ({ t, ...quadro(t) })), quadros = degrau ? regulares : partirOndeErra(prep, regulares, quadro);
  for (const q of quadros) for (const [c, extensao] of Object.entries(q.extensao)) if (!alcance[c] || extensao > alcance[c].extensao) alcance[c] = { extensao, instante: q.t };
  for (const [c, a] of Object.entries(alcance)) {
    if (a.extensao > 1 + 1e-9) throw new ErroDeMovimento(`"${m.id}", em ${a.instante.toFixed(3)} s: a cadeia "${c}" não alcança o alvo (${(a.extensao * 100).toFixed(1)}% do comprimento dela); baixe o corpo, encurte o passo ou aproxime o alvo`);
  }
  const tempos = quadros.map((q) => q.t), posturas = quadros.map((q) => q.postura);
  const movidos = m.comanda ? new Set(m.comanda.flatMap((n) => esqueleto.cadeias?.[n]?.ossos ?? [n])) : null;
  const clipe = {
    formato: FORMATO_CLIPE, id: m.id, esqueleto: esqueleto.id, duracao, repete: m.repete,
    velocidade: [0, 0, marcha ? m.velocidade : 0],
    fase: marcha ? Object.fromEntries(Object.entries(m.apoios).map(([n, a]) => [n, a.fase])) : null,
    canais: gravarCanais(prep, tempos, posturas, m.repete, interpolacao, movidos),
    contatos: contatos.map((c) => ({ ...c, de: arredondar(c.de), ate: Math.min(duracao, arredondar(c.ate)) })),
    eventos: structuredClone(m.eventos ?? []), comanda: m.comanda ?? null, saiDe: m.saiDe ?? null, voltaA: m.voltaA ?? null,
    deslocamento: structuredClone(m.deslocamento ?? []),
  };
  return { clipe: validarClipe(clipe, esqueleto), alcance };
}

