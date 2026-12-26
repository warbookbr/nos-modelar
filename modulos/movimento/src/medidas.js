/* medidas.js — os defeitos de um clipe em número, com o osso e o pior instante.
 *
 * Tudo se mede no clipe gravado, pela cinemática direta, em instantes que não são os das chaves: a resolução fixa o pé nas chaves, e é
 * entre elas que a interpolação o tira do lugar. Com a raiz parada, o ponto apoiado deve recuar na velocidade declarada, e o desvio é a
 * distância até essa posição esperada. O contato que arrasta não tem posição esperada: dele se informam a altura, o percurso no chão e a
 * maior velocidade.
 *
 * Cada medida devolve `{ valor, unidade, osso, instante, limite, situacao }`. `situacao` é `recusa` ou `passa` quando há limite no
 * plano, `informa` quando não há e `nao se aplica` quando o clipe não tem o que medir. `excecoes` é uma lista `{ medida, osso, ate,
 * motivo }`: o que a pessoa aprovou acima do limite, até aquele número e só naquele osso. Os outros ossos seguem no limite. */
import { angulosDoOsso, lerClipe, misturarPosturas, cinematicaDireta, pontoDoApoio, prepararEsqueleto, volumesNoCorpo } from './cinematica.js';
import { validarClipe } from './validar.js';
import { anguloEntre, distancia, GRAU, menos, tamanho, vezes } from './vetor.js';

export const LIMITES = Object.freeze({ desvioDoApoio: 5, entradaNoChao: 5, peFlutuando: 5, emendaDoCiclo: 0, velocidade: 5, apoioSemContato: 0, limiteDeJunta: 2, misturaEntreVizinhas: 0.2 });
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
export function medirClipe(esqueleto, clipe, { velocidadeAlvo, volumes, excecoes = [] } = {}) {
  validarClipe(comAPontaFechada(clipe), esqueleto);
  const prep = prepararEsqueleto(esqueleto), leitor = lerClipe(prep, clipe), v = clipe.velocidade, rapidez = tamanho(v);
  const desvio = vazia(), entrada = vazia(), flutua = vazia(), velocidade = vazia(), limite = vazia(), salto = vazia(), emenda = vazia(), quebra = vazia();
  const volume = vazia(), alturaDoArrasto = vazia(), percurso = vazia(), rapidezDoArrasto = vazia(), semContato = vazia(), porJunta = new Map();

  for (const c of clipe.contatos) {
    const onde = `${c.apoio}/${c.ponto}`, lugar = (t) => pontoDoApoio(prep, leitor.corpo(t), c.apoio, c.ponto);
    const inicio = lugar(c.de);
    let andou = 0, antes = null;
    for (const t of instantesEntre(c.de, c.ate)) {
      // o fim do ciclo é lido na última chave, e não na primeira
      const p = lugar(t);
      pior(c.arrasta ? alturaDoArrasto : flutua, Math.max(0, p[1]) * 1000, onde, t);
      if (c.arrasta) {
        const noChao = [p[0] + v[0] * t, 0, p[2] + v[2] * t];
        if (antes) { const passo = distancia(noChao, antes.p); andou += passo; pior(rapidezDoArrasto, passo / (t - antes.t), onde, t); }
        antes = { p: noChao, t };
        continue;
      }
      const esperado = [inicio[0] - v[0] * (t - c.de), 0, inicio[2] - v[2] * (t - c.de)];
      pior(desvio, distancia(p, esperado) * 1000, onde, t);
    }
    if (c.arrasta) pior(percurso, andou * 1000, onde, c.de);
    if (!c.arrasta && rapidez > 0) {
      const anda = vezes(menos(lugar(c.ate), inicio), -1 / (c.ate - c.de));
      pior(velocidade, (tamanho(menos(anda, v)) / rapidez) * 100, onde, c.de, { medida: tamanho(anda) });
    }
  }
  if (velocidadeAlvo) pior(velocidade, (Math.abs(rapidez - velocidadeAlvo) / velocidadeAlvo) * 100, 'velocidade declarada', 0, { medida: rapidez });

  // só conta o contato preso: o que arrasta não tem o desvio medido, e uma marcha toda de arrasto passaria sem medida
  for (const n of Object.keys(clipe.fase ?? {})) if (!clipe.contatos.some((c) => c.apoio === n && !c.arrasta)) pior(semContato, (semContato.valor ?? 0) + 1, n, 0);
  if (clipe.fase && semContato.valor === null) Object.assign(semContato, { valor: 0, osso: Object.keys(clipe.fase)[0], instante: 0 });

  const eixosDe = esqueleto.ossos.filter((o) => o.limites);
  for (const t of instantesEntre(0, clipe.duracao)) {
    const postura = leitor.postura(t), corpo = cinematicaDireta(prep, postura);
    for (const [n, a] of Object.entries(prep.apoios)) for (const p of Object.keys(a.pontos)) pior(entrada, Math.max(0, -pontoDoApoio(prep, corpo, n, p)[1]) * 1000, `${n}/${p}`, t);
    if (volumes) for (const p of volumesNoCorpo(prep, volumes, corpo)) pior(volume, Math.max(0, p.raio - Math.min(p.a[1], p.b[1])) * 1000, p.nome, t);
    const naJunta = (excesso, junta) => { if (!porJunta.has(junta)) porJunta.set(junta, vazia()); pior(porJunta.get(junta), excesso, junta, t); pior(limite, excesso, junta, t); };
    for (const o of eixosDe) {
      const { angulos, fora } = angulosDoOsso(o, postura.giros[prep.indice.get(o.nome)]);
      if (fora > FOLGA_DO_EIXO) naJunta(fora - FOLGA_DO_EIXO, `${o.nome}/fora do eixo`);
      for (const [e, [min, max]] of Object.entries(o.limites)) naJunta(Math.max(0, min - angulos[e], angulos[e] - max), `${o.nome}/${e}`);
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
  // a junta que passa do que é aceito para ela aparece no lugar da maior de todas, que pode ser uma exceção aprovada
  const aceito = (junta) => Math.max(LIMITES.limiteDeJunta, ...excecoes.filter((x) => x.medida === 'limiteDeJunta' && x.osso === junta).map((x) => x.ate));
  const acimaDoLimite = [...porJunta.values()].filter((j) => j.valor > LIMITES.limiteDeJunta);
  const recusadas = acimaDoLimite.filter((j) => j.valor > aceito(j.osso)).sort((a, b) => b.valor - a.valor);
  const junta = fechar(recusadas[0] ?? limite, 'graus', LIMITES.limiteDeJunta);
  if (junta.situacao === 'recusa' && !recusadas.length) junta.situacao = 'exceção';
  junta.acimaDoLimite = acimaDoLimite.map((j) => ({ osso: j.osso, valor: j.valor, instante: j.instante, situacao: recusadas.includes(j) ? 'recusa' : 'exceção' }));

  const semApoio = rapidez > 0 && !clipe.contatos.some((c) => !c.arrasta);
  const medidas = {
    desvioDoApoio: fechar(desvio, 'mm', LIMITES.desvioDoApoio),
    entradaNoChao: fechar(entrada, 'mm', LIMITES.entradaNoChao),
    peFlutuando: fechar(flutua, 'mm', LIMITES.peFlutuando),
    apoioSemContato: fechar(semContato, 'apoios', LIMITES.apoioSemContato),
    emendaDoCiclo: fechar(emenda, 'diferença', LIMITES.emendaDoCiclo),
    velocidade: fechar(velocidade, '%', LIMITES.velocidade),
    limiteDeJunta: junta,
    entradaDoVolume: fechar(volume, 'mm'),
    percursoDoArrasto: fechar(percurso, 'mm'),
    velocidadeDoArrasto: fechar(rapidezDoArrasto, 'm/s'),
    alturaDoArrasto: fechar(alturaDoArrasto, 'mm'),
    saltoDeVelocidade: fechar(salto, 'm/s'),
    saltoNaEmenda: fechar(quebra, 'm/s'),
  };
  // o clipe que anda sem contato declarado passaria em tudo por não ter o que medir
  if (semApoio) Object.assign(medidas.desvioDoApoio, { situacao: 'recusa', motivo: 'o clipe tem velocidade e nenhum contato declarado' });
  const avisos = rapidez === 0 && !clipe.contatos.some((c) => !c.arrasta) ? ['nenhum contato medido: o clipe não declara contato preso, e nada confere se os pés ficam no lugar'] : [];
  return { id: clipe.id, medidas, avisos, recusas: Object.keys(medidas).filter((k) => medidas[k].situacao === 'recusa') };
}

/* A mistura que o jogo faz ao passar de uma marcha à outra: os dois ciclos na mesma fase, cada osso no caminho entre um e outro.
 *
 * O ciclo misturado dura a média das durações, e a velocidade dele é a passada média sobre essa duração, que difere um pouco da média
 * das velocidades. `valor` compara o pé com a primeira, que é a que o jogo deve usar; `contraAMedia` compara com a segunda. Só conta
 * o trecho em que o pé está apoiado nos dois clipes, e o ponto medido é o mais baixo do pé. `entrada` e `flutua` olham o ciclo inteiro
 * e só informam: a média dos giros de duas pernas dobradas de jeito diferente não deixa o pé na altura do chão, e o jogo passa pela
 * mistura só na troca de velocidade. */
export function medirMistura(esqueleto, a, b, { peso = 0.5, amostras = 480, leitores } = {}) {
  const prep = prepararEsqueleto(esqueleto), [la, lb] = leitores ?? [lerClipe(prep, a), lerClipe(prep, b)];
  if (!a.fase || !b.fase) throw new Error(`movimento: a mistura pede duas marchas; "${a.id}" ou "${b.id}" não tem fase`);
  const T = a.duracao + (b.duracao - a.duracao) * peso;
  const passada = vezes(a.velocidade, a.duracao).map((x, i) => x + (b.velocidade[i] * b.duracao - x) * peso);
  const v = vezes(passada, 1 / T), media = a.velocidade.map((x, i) => x + (b.velocidade[i] - x) * peso);
  const corpo = (f) => cinematicaDireta(prep, misturarPosturas(la.postura(f * a.duracao), lb.postura(f * b.duracao), peso));
  const apoiado = (c, n, f) => c.contatos.some((k) => k.apoio === n && !k.arrasta && f * c.duracao >= k.de - 1e-9 && f * c.duracao <= k.ate + 1e-9);
  const m = { ...vazia(), contraAMedia: null }, entrada = vazia(), flutua = vazia(), df = 1e-3;
  const comuns = Object.keys(a.fase).filter((n) => n in b.fase);
  for (let i = 0; i < amostras; i++) {
    const f = (i + 0.5) / amostras, meio = corpo(f);
    let vizinhos = null;
    for (const [n, apoio] of Object.entries(prep.apoios)) for (const p of Object.keys(apoio.pontos)) pior(entrada, Math.max(0, -pontoDoApoio(prep, meio, n, p)[1]) * 1000, `${n}/${p}`, f * T);
    for (const n of comuns) {
      if (!apoiado(a, n, f) || !apoiado(b, n, f)) continue;
      const altura = (p) => pontoDoApoio(prep, meio, n, p)[1], p = Object.keys(prep.apoios[n].pontos).reduce((x, y) => (altura(y) < altura(x) ? y : x));
      pior(flutua, Math.max(0, altura(p)) * 1000, `${n}/${p}`, f * T);
      if (![f - df, f + df].every((g) => g >= 0 && g <= 1 && apoiado(a, n, g) && apoiado(b, n, g))) continue;
      vizinhos ??= [corpo(f - df), corpo(f + df)];
      const anda = vezes(menos(pontoDoApoio(prep, vizinhos[1], n, p), pontoDoApoio(prep, vizinhos[0], n, p)), -1 / (2 * df * T));
      const plano = (alvo) => Math.hypot(anda[0] - alvo[0], anda[2] - alvo[2]);
      m.contraAMedia = Math.max(m.contraAMedia ?? 0, plano(media));
      pior(m, plano(v), `${n}/${p}`, f * T);
    }
  }
  return { ids: [a.id, b.id], peso, velocidade: tamanho(v), ...fechar(m, 'm/s', LIMITES.misturaEntreVizinhas), entrada: fechar(entrada, 'mm'), flutua: fechar(flutua, 'mm') };
}

/* A mistura em cada peso por que a troca passa. O resultado é o do pior peso, com a pior entrada e a pior flutuação de todos eles. */
export function varrerMistura(esqueleto, a, b, { pesos = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], amostras } = {}) {
  // os instantes lidos são os mesmos em todo peso, e a leitura do clipe é o que mais custa
  const prep = prepararEsqueleto(esqueleto), leitores = [a, b].map((c) => {
    const leitor = lerClipe(prep, c), lidas = new Map();
    return { postura: (t) => { if (!lidas.has(t)) lidas.set(t, leitor.postura(t)); return lidas.get(t); } };
  });
  const l = pesos.map((peso) => medirMistura(esqueleto, a, b, { peso, amostras, leitores }));
  const maior = (de) => l.reduce((x, y) => ((de(y).valor ?? -1) > (de(x).valor ?? -1) ? y : x)), pe = maior((m) => m);
  return { ...pe, contraAMedia: Math.max(...l.map((m) => m.contraAMedia)), entrada: { ...maior((m) => m.entrada).entrada, peso: maior((m) => m.entrada).peso }, flutua: { ...maior((m) => m.flutua).flutua, peso: maior((m) => m.flutua).peso }, porPeso: l.map(({ peso, valor, velocidade }) => ({ peso, valor, velocidade })) };
}
