/* medidas.js — os defeitos de um clipe em número, com o osso e o pior instante.
 *
 * Tudo se mede no clipe gravado, pela cinemática direta, em instantes que não são os das chaves: a resolução fixa o pé nas chaves, e é
 * entre elas que a interpolação o tira do lugar. Com a raiz parada, o ponto apoiado deve recuar na velocidade declarada, e o desvio é a
 * distância até essa posição esperada. O contato que arrasta não tem posição esperada, e nele só se mede a altura.
 *
 * Cada medida devolve `{ valor, unidade, osso, instante, limite, situacao }`. `situacao` é `recusa` ou `passa` quando há limite no
 * plano, `informa` quando não há e `nao se aplica` quando o clipe não tem o que medir. */
import { angulosDoOsso, lerClipe, misturarPosturas, cinematicaDireta, pontoDoApoio, prepararEsqueleto } from './cinematica.js';
import { validarClipe } from './validar.js';
import { anguloEntre, distancia, GRAU, menos, tamanho, vezes } from './vetor.js';

export const LIMITES = Object.freeze({ desvioDoApoio: 5, entradaNoChao: 5, emendaDoCiclo: 0, velocidade: 5, misturaEntreVizinhas: 0.2 });
const POR_SEGUNDO = 240, PASSO_DO_SALTO = 1 / 60, FOLGA_DO_EIXO = 0.5;

const vazia = () => ({ valor: null, osso: null, instante: null });
const pior = (m, valor, osso, instante, extra) => { if (m.valor === null || valor > m.valor) Object.assign(m, { valor, osso, instante }, extra); };
function fechar(m, unidade, limite) {
  const situacao = m.valor === null ? 'nao se aplica' : limite === undefined ? 'informa' : m.valor <= limite ? 'passa' : 'recusa';
  return { ...m, valor: m.valor, unidade, limite: limite ?? null, situacao };
}
function instantesEntre(de, ate) {
  const n = Math.max(2, Math.ceil((ate - de) * POR_SEGUNDO));
  return Array.from({ length: n + 1 }, (_, i) => de + ((ate - de) * i) / n);
}

/* A conferência recusa o ciclo aberto sem dizer quanto; aqui ela vê a ponta fechada, e a emenda sai como medida. */
const comAPontaFechada = (c) => (c.repete && Array.isArray(c.canais) ? { ...c, canais: c.canais.map((k) => (k.valores?.length > 1 ? { ...k, valores: [...k.valores.slice(0, -1), k.valores[0]] } : k)) } : c);

/* `velocidadeAlvo` é a da ficha de quem pediu o movimento; sem ela, a referência é só a declarada no clipe. */
export function medirClipe(esqueleto, clipe, { velocidadeAlvo } = {}) {
  validarClipe(comAPontaFechada(clipe), esqueleto);
  const prep = prepararEsqueleto(esqueleto), leitor = lerClipe(prep, clipe), v = clipe.velocidade, rapidez = tamanho(v);
  const desvio = vazia(), entrada = vazia(), flutua = vazia(), velocidade = vazia(), limite = vazia(), salto = vazia(), emenda = vazia(), quebra = vazia();

  for (const c of clipe.contatos) {
    const onde = `${c.apoio}/${c.ponto}`, lugar = (t) => pontoDoApoio(prep, leitor.corpo(t), c.apoio, c.ponto);
    const inicio = lugar(c.de);
    for (const t of instantesEntre(c.de, c.ate)) {
      // o fim do ciclo é lido na última chave, e não na primeira
      const p = lugar(t);
      pior(flutua, Math.max(0, p[1]) * 1000, onde, t);
      if (c.arrasta) continue;
      const esperado = [inicio[0] - v[0] * (t - c.de), 0, inicio[2] - v[2] * (t - c.de)];
      pior(desvio, distancia(p, esperado) * 1000, onde, t);
    }
    if (!c.arrasta && rapidez > 0) {
      const anda = vezes(menos(lugar(c.ate), inicio), -1 / (c.ate - c.de));
      pior(velocidade, (tamanho(menos(anda, v)) / rapidez) * 100, onde, c.de, { medida: tamanho(anda) });
    }
  }
  if (velocidadeAlvo) pior(velocidade, (Math.abs(rapidez - velocidadeAlvo) / velocidadeAlvo) * 100, 'velocidade declarada', 0, { medida: rapidez });

  const eixosDe = esqueleto.ossos.filter((o) => o.limites);
  for (const t of instantesEntre(0, clipe.duracao)) {
    const postura = leitor.postura(t), corpo = cinematicaDireta(prep, postura);
    for (const [n, a] of Object.entries(prep.apoios)) for (const p of Object.keys(a.pontos)) pior(entrada, Math.max(0, -pontoDoApoio(prep, corpo, n, p)[1]) * 1000, `${n}/${p}`, t);
    for (const o of eixosDe) {
      const { angulos, fora } = angulosDoOsso(o, postura.giros[prep.indice.get(o.nome)]);
      if (fora > FOLGA_DO_EIXO) pior(limite, fora - FOLGA_DO_EIXO, `${o.nome} fora do eixo`, t);
      for (const [e, [min, max]] of Object.entries(o.limites)) pior(limite, Math.max(0, min - angulos[e], angulos[e] - max), `${o.nome}/${e}`, t);
    }
  }

  const h = PASSO_DO_SALTO, lugares = (t) => {
    const corpo = leitor.corpo(t);
    return [...corpo.posicoes, ...Object.entries(prep.apoios).flatMap(([n, a]) => Object.keys(a.pontos).map((p) => pontoDoApoio(prep, corpo, n, p)))];
  };
  const rotulos = [...prep.nomes, ...Object.entries(prep.apoios).flatMap(([n, a]) => Object.keys(a.pontos).map((p) => `${n}/${p}`))];
  const saltoEm = (m, t) => {
    const a = lugares(t - h), b = lugares(t), c = lugares(t + h);
    rotulos.forEach((r, i) => pior(m, tamanho(b[i].map((x, k) => (c[i][k] - 2 * x + a[i][k]) / h)), r, t));
  };
  // os instantes das chaves entram também: um tranco entre duas chaves muito próximas cabe entre duas amostras regulares
  const [comeca, termina] = clipe.repete ? [0, clipe.duracao] : [h, clipe.duracao - h];
  const chaves = clipe.canais.flatMap((c) => c.tempos).filter((t) => t > comeca && t < termina);
  for (const t of new Set([...instantesEntre(comeca, termina), ...chaves].sort((x, y) => x - y))) saltoEm(salto, t);

  if (clipe.repete) {
    const valores = (i) => clipe.canais.map((c) => (i ? c.valores.at(-1) : c.valores[0]));
    const [a, b] = [valores(0), valores(1)];
    emenda.valor = 0;
    clipe.canais.forEach((c, i) => {
      const dif = Math.max(...a[i].map((x, k) => Math.abs(x - b[i][k])));
      const texto = c.caminho === 'rotacao' ? { graus: anguloEntre(a[i], b[i]) / GRAU } : { mm: distancia(a[i], b[i]) * 1000 };
      if (dif > emenda.valor || emenda.osso === null) Object.assign(emenda, { valor: dif, osso: c.osso, instante: clipe.duracao }, texto);
    });
    saltoEm(quebra, 0);
  }
  const semApoio = rapidez > 0 && !clipe.contatos.some((c) => !c.arrasta);
  const medidas = {
    desvioDoApoio: fechar(desvio, 'mm', LIMITES.desvioDoApoio),
    entradaNoChao: fechar(entrada, 'mm', LIMITES.entradaNoChao),
    peFlutuando: fechar(flutua, 'mm'),
    emendaDoCiclo: fechar(emenda, 'diferença', LIMITES.emendaDoCiclo),
    velocidade: fechar(velocidade, '%', LIMITES.velocidade),
    limiteDeJunta: fechar(limite, 'graus'),
    saltoDeVelocidade: fechar(salto, 'm/s'),
    saltoNaEmenda: fechar(quebra, 'm/s'),
  };
  // o clipe que anda sem contato declarado passaria em tudo por não ter o que medir
  if (semApoio) Object.assign(medidas.desvioDoApoio, { situacao: 'recusa', motivo: 'o clipe tem velocidade e nenhum contato declarado' });
  return { id: clipe.id, medidas, recusas: Object.keys(medidas).filter((k) => medidas[k].situacao === 'recusa') };
}

/* A mistura meio a meio que o jogo faz ao passar de uma marcha à outra: os dois ciclos na mesma fase, cada osso no meio do caminho.
 *
 * O ciclo misturado dura a média das durações, e a velocidade dele é a passada média sobre essa duração, que difere um pouco da média
 * das velocidades. `valor` compara o pé com a primeira, que é a que o jogo deve usar; `contraAMedia` compara com a segunda. Só conta
 * o trecho em que o pé está apoiado nos dois clipes, e o ponto medido é o mais baixo do pé. */
export function medirMistura(esqueleto, a, b, { peso = 0.5, amostras = 480 } = {}) {
  const prep = prepararEsqueleto(esqueleto), la = lerClipe(prep, a), lb = lerClipe(prep, b);
  if (!a.fase || !b.fase) throw new Error(`movimento: a mistura pede duas marchas; "${a.id}" ou "${b.id}" não tem fase`);
  const T = a.duracao + (b.duracao - a.duracao) * peso;
  const passada = vezes(a.velocidade, a.duracao).map((x, i) => x + (b.velocidade[i] * b.duracao - x) * peso);
  const v = vezes(passada, 1 / T), media = a.velocidade.map((x, i) => x + (b.velocidade[i] - x) * peso);
  const corpo = (f) => cinematicaDireta(prep, misturarPosturas(la.postura(f * a.duracao), lb.postura(f * b.duracao), peso));
  const apoiado = (c, n, f) => c.contatos.some((k) => k.apoio === n && !k.arrasta && f * c.duracao >= k.de - 1e-9 && f * c.duracao <= k.ate + 1e-9);
  const m = { ...vazia(), contraAMedia: null }, df = 1e-3;
  for (const n of Object.keys(a.fase)) {
    if (!(n in b.fase)) continue;
    for (let i = 0; i < amostras; i++) {
      const f = (i + 0.5) / amostras;
      if (![f - df, f, f + df].every((g) => g >= 0 && g <= 1 && apoiado(a, n, g) && apoiado(b, n, g))) continue;
      const meio = corpo(f), pontos = Object.keys(prep.apoios[n].pontos);
      const altura = (p) => pontoDoApoio(prep, meio, n, p)[1];
      const p = pontos.reduce((x, y) => (altura(y) < altura(x) ? y : x));
      const anda = vezes(menos(pontoDoApoio(prep, corpo(f + df), n, p), pontoDoApoio(prep, corpo(f - df), n, p)), -1 / (2 * df * T));
      const plano = (alvo) => Math.hypot(anda[0] - alvo[0], anda[2] - alvo[2]);
      m.contraAMedia = Math.max(m.contraAMedia ?? 0, plano(media));
      pior(m, plano(v), `${n}/${p}`, f * T);
    }
  }
  return { ids: [a.id, b.id], velocidade: tamanho(v), ...fechar(m, 'm/s', LIMITES.misturaEntreVizinhas) };
}
