/* marcha.js — o corpo em qualquer fase de um ciclo de apoios, com qualquer número de pés.
 *
 * O APOIO. A raiz fica parada, então o pé apoiado recua na velocidade declarada. Ele toca com a inclinação `toque`, assenta em `meio`
 * na fração `assenta` do apoio, começa a levantar o calcanhar em `descola` e sai com a inclinação `saida`. Inclinação positiva é
 * calcanhar no alto. Enquanto gira, o pé roda em torno do ponto que está no chão, e é isso que deixa a perna alcançar o chão sem o
 * corpo se agachar: no toque o calcanhar está adiante, e na saída o tornozelo já subiu e avançou.
 *
 * O BALANÇO. O tornozelo vai da saída ao próximo toque por uma curva que parte e chega com a velocidade do apoio, somada à altura
 * `alturaDoPe` e ao desvio lateral `circula`. O pé acompanha a canela, com `ar` graus a mais de ponta caída no meio. O pé que arrasta
 * mantém a ponta no chão o tempo todo.
 *
 * Longe demais, o alvo no ar se encurta a partir de `EXTENSAO_SEGURA`, e o apoio não. Quando a perna do apoio passa disso no toque ou
 * na saída, o balanço não chega onde o apoio começa, e o pé salta. Com `chegaExata`, o encurtamento começa na maior extensão dessas
 * duas pontas. É opção, e não a regra, para não mudar o clipe já aprovado. */
import { EXTENSAO_SEGURA, comecarQuadro, porCadeia } from './quadro.js';
import { GRAU, compor, girar, giroNoEixo, hermite, interpolarGiro, inverso, menos, soma, suave } from './vetor.js';

const X = [1, 0, 0], Y = [0, 1, 0];
/* Quanto a curva do balanço pode passar do toque e da saída, em vezes o avanço do pé. Sem teto, a 5,5 m/s o pé recuaria quase um metro. */
const TETO_DO_RETORNO = 2;
const FOLGA_NO_AR = 0.012;

export function valorDaOnda(o, fase) {
  if (o === undefined) return 0;
  if (typeof o === 'number') return o;
  let v = o.desvio ?? 0;
  for (const w of o.ondas ?? [o]) v += (w.amplitude ?? 0) * Math.cos(2 * Math.PI * (w.vezes ?? 1) * (fase - (w.atraso ?? 0)));
  return v;
}

export function prepararMarcha(prep, m) {
  const duracao = 120 / m.cadencia;
  const pes = Object.entries(m.apoios).map(([nome, a]) => {
    const apoio = prep.apoios[nome], { ponta, calcanhar } = apoio.pontos;
    const p = {
      nome, cadeia: apoio.cadeia, ponta, calcanhar, tornozelo: prep.esqueleto.ossos[apoio.osso].pivo,
      toque: 0, saida: 35, meio: 0, assenta: 0.15, descola: 0.55, ar: 10, pico: 0.45, frente: 0, lado: 0, abre: 0, circula: 0, arrasta: false, ...a,
    };
    if (!calcanhar) { p.toque = 0; p.meio = 0; p.saida = 0; }
    p.rumo = giroNoEixo(Y, p.abre * GRAU);
    p.tempoDeApoio = p.fracaoDeApoio * duracao;
    return p;
  });
  return { prep, m, duracao, velocidade: m.velocidade, pes };
}

/* A inclinação do pé, em graus, na fração `s` do apoio. */
function inclinacaoNoApoio(p, s) {
  if (s < p.assenta) return p.meio + (p.toque - p.meio) * (1 - s / p.assenta) ** 2;
  if (s > p.descola) return p.meio + (p.saida - p.meio) * ((s - p.descola) / (1 - p.descola)) ** 2;
  return p.meio;
}

function peNoApoio(k, p, s) {
  const graus = inclinacaoNoApoio(p, s), giro = compor(p.rumo, giroNoEixo(X, graus * GRAU));
  const plano = [p.tornozelo[0] + p.lado, p.tornozelo[1], p.tornozelo[2] + p.frente + k.velocidade * p.tempoDeApoio * (0.5 - s)];
  const pivo = graus < 0 && p.calcanhar ? p.calcanhar : p.ponta;
  return { alvo: menos(soma(plano, girar(p.rumo, pivo)), girar(giro, pivo)), giro, graus };
}

function quadroSemPernas(k, fase) {
  const { corpo = {}, giros = {} } = k.m, { posicao = {}, giro = {} } = corpo;
  const em = (o) => Object.fromEntries(Object.entries(o).map(([e, w]) => [e, valorDaOnda(w, fase)]));
  const todos = Object.fromEntries(Object.entries(giros).map(([n, g]) => [n, em(g)]));
  todos[k.prep.nomes[k.prep.raiz]] = em(giro);
  return comecarQuadro(k.prep, [valorDaOnda(posicao.x, fase), valorDaOnda(posicao.y, fase), valorDaOnda(posicao.z, fase)], todos);
}

/* O joelho aponta para onde o pé aponta. Se seguisse a bacia, que torce o tempo todo, a mistura de duas marchas empurraria o pé de lado. */
const poloDoPe = (q, p) => girar(p.rumo, q.prep.cadeias[p.cadeia].dobra);

/* O giro do pé em relação à canela no instante `s` do apoio: é de onde o balanço parte e aonde ele chega. */
function giroNaCanela(k, p, s) {
  const fase = p.fase + p.fracaoDeApoio * s, q = quadroSemPernas(k, fase), pe = peNoApoio(k, p, s);
  let canela;
  try { canela = porCadeia(q, p.cadeia, pe.alvo, poloDoPe(q, p), pe.giro); } catch (e) { e.instante = (fase % 1) * k.duracao; throw e; }
  return { giro: compor(inverso(canela), pe.giro), extensao: q.extensao[p.cadeia] };
}

function preparaBalanco(k, p) {
  const dt = 1e-4, tempo = k.duracao - p.tempoDeApoio;
  const ponto = (s) => (p.arrasta ? soma(peNoApoio(k, p, s).alvo, girar(peNoApoio(k, p, s).giro, p.ponta)) : peNoApoio(k, p, s).alvo);
  const sai = ponto(1), chega = ponto(0), ds = dt / p.tempoDeApoio;
  const taxa = (a, b) => menos(b, a).map((x) => (x / dt) * tempo);
  const mSai = taxa(ponto(1 - ds), sai), mChega = taxa(chega, ponto(ds));
  const teto = TETO_DO_RETORNO * Math.abs(chega[2] - sai[2]);
  for (const m of [mSai, mChega]) if (Math.abs(m[2]) > teto) m[2] = Math.sign(m[2]) * teto;
  p.balanco = { sai, chega, mSai, mChega };
  if (p.arrasta) return;
  const sa = giroNaCanela(k, p, 1), ch = giroNaCanela(k, p, 0);
  p.canelaSai = sa.giro; p.canelaChega = ch.giro;
  p.noAr = p.chegaExata ? Math.max(EXTENSAO_SEGURA, sa.extensao, ch.extensao) : true;
}

function porPe(k, q, p, fase) {
  const f = fase - p.fase - Math.floor(fase - p.fase + 1e-9);
  if (f <= p.fracaoDeApoio + 1e-9) {
    const pe = peNoApoio(k, p, Math.min(1, Math.max(0, f / p.fracaoDeApoio)));
    porCadeia(q, p.cadeia, pe.alvo, poloDoPe(q, p), pe.giro);
    return;
  }
  const u = Math.min(1, (f - p.fracaoDeApoio) / (1 - p.fracaoDeApoio)), b = p.balanco, lado = Math.sign(p.tornozelo[0]) || 1;
  const morro = Math.sin(Math.PI * u ** (Math.log(0.5) / Math.log(p.pico))) ** 2;
  const c = [0, 1, 2].map((i) => hermite(b.sai[i], b.mSai[i], b.chega[i], b.mChega[i], u));
  c[0] += lado * p.circula * morro;
  if (p.arrasta) {
    const graus = p.saida + (p.toque - p.saida) * suave(u) + p.ar * Math.sin(Math.PI * u) ** 2;
    const giro = compor(p.rumo, giroNoEixo(X, graus * GRAU));
    c[1] = 0;
    porCadeia(q, p.cadeia, menos(c, girar(giro, p.ponta)), poloDoPe(q, p), giro, false);
    return;
  }
  c[1] += p.alturaDoPe * morro;
  const relativo = compor(interpolarGiro(p.canelaSai, p.canelaChega, suave(u)), giroNoEixo(X, p.ar * GRAU * Math.sin(Math.PI * u) ** 2));
  const folga = FOLGA_NO_AR * Math.sin(Math.PI * u) ** 2;
  // A altura do pé depende do giro da canela, que depende da altura: três voltas bastam para a ponta passar acima do chão.
  for (let volta = 0; volta < 4; volta++) {
    porCadeia(q, p.cadeia, c, poloDoPe(q, p), (canela) => compor(canela, relativo), p.noAr);
    const i = k.prep.apoios[p.nome].osso;
    const baixo = Math.min(...[p.ponta, p.calcanhar ?? p.ponta].map((v) => q.corpo.posicoes[i][1] + girar(q.corpo.orientacoes[i], v)[1]));
    if (baixo >= folga - 1e-5) break;
    c[1] += folga - baixo;
  }
}

export function quadroDaMarcha(k, fase) {
  for (const p of k.pes) if (!p.balanco) preparaBalanco(k, p);
  const q = quadroSemPernas(k, fase);
  for (const p of k.pes) porPe(k, q, p, fase);
  return q;
}

/* Os trechos em que cada ponto está no chão, em fração do ciclo a partir do toque do pé. */
function trechosDoPe(p) {
  const D = p.fracaoDeApoio, t = [];
  if (p.calcanhar && p.meio === 0) t.push({ ponto: 'calcanhar', de: (p.toque > 0 ? p.assenta : 0) * D, ate: p.descola * D, arrasta: false });
  t.push({ ponto: 'ponta', de: (p.toque < 0 ? p.assenta : 0) * D, ate: D, arrasta: false });
  if (p.arrasta) t.push({ ponto: 'ponta', de: D, ate: 1, arrasta: true });
  return t;
}

export function contatosDaMarcha(k) {
  const saida = [];
  for (const p of k.pes) {
    for (const t of trechosDoPe(p)) {
      const de = (p.fase + t.de) % 1, ate = de + t.ate - t.de;
      const partes = ate > 1 + 1e-9 ? [[de, 1], [0, ate - 1]] : [[de, Math.min(1, ate)]];
      for (const [a, b] of partes) if (b - a > 1e-9) saida.push({ apoio: p.nome, ponto: t.ponto, de: a * k.duracao, ate: b * k.duracao, arrasta: t.arrasta });
    }
  }
  return saida;
}

/* Os instantes em que a curva muda de lei, que precisam de chave própria. */
export function eventosDaMarcha(k) {
  const l = [];
  for (const p of k.pes) for (const s of [0, p.assenta, p.descola, 1]) l.push(((p.fase + s * p.fracaoDeApoio) % 1) * k.duracao);
  return l;
}
