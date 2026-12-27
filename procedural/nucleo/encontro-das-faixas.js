/* encontro-das-faixas.js — onde as faixas de quina arredondada de um corpo pronto acabam em ponta, saem estreitas, morrem no meio de uma face,
 * encontram faixa de outro raio ou deixam uma sobra entre elas
 *
 * `conferirFaixas(corpo, faixaDe)` lê a malha depois da união e dos recortes: `corpo` é { vertices, triangulos, faceDoTriangulo, faces }, e
 * `faixaDe(nome, normal)` diz o que a face de nome `nome` é: null na que não é de curva, `Infinity` no remendo de um vértice, e na faixa a largura
 * dela em mm, ou { largura, raio, eixo, quina } (`largurasDasFaixas`, abaixo, para o resultado de `solidoPelasVistas`). Nenhum limite é de tamanho:
 * todos são em larguras da própria faixa, e o da ponta é o do ajudante (`faixa-da-quina.js`). Devolve [{ tipo, face, medida, onde: [x, y, z] }]:
 *   ponta: a faixa afina por mais de `PONTA_MAXIMA` larguras contra uma face que continua a dela, ou contra uma faixa de outro raio;
 *   estreita: um pedaço dela nunca chega a meia largura;
 *   noMeio: a ponta dela não encosta em outra faixa nem numa quina viva;
 *   raios: ela divide uma aresta com a faixa de outra quina, de raio mais de 2% diferente; `com` é essa faixa, e a medida, a razão dos raios;
 *   sobra: uma face de fora da curva cercada só de faixas, com menos de meia largura.
 * O prefixo de `largurasDasFaixas` que não está no corpo, e o do corpo que não foi dado, são recusados: sem isso a conferência se cala.
 *
 * O QUE ELA NÃO VÊ: faixas de raios diferentes que ficam em dois degraus, com uma face entre elas, sem aresta em comum; e a faixa que muda de
 * direção numa quina viva. Num desenho em que a pessoa marcou seis encontros sujos (2026-12-26), acusa cinco.
 *
 * `conferirPousos(corpo, faixaDe, pousa)` olha outra coisa: onde as linhas de um corpo acabam quando ele pousa em outro que tem faixas. `pousa(nome)`
 * diz quais faces são do corpo que pousa. Devolve o mesmo formato, com `medida` em larguras da faixa e `com`, a faixa:
 *   pouso: a linha dele, viva ou de faixa, que acaba no meio de uma faixa do outro, fora das duas linhas que a limitam, ou no meio de um remendo;
 *   raspa: a que acaba na face plana a menos de `RASPA` larguras de uma linha de faixa, sem chegar a ela;
 *   mordida: a face dele que corta uma faixa fora das linhas dela, também quando a faixa perde a mesma tira de ponta a ponta.
 * Passa a linha que acaba longe, numa face plana, ou em cima de uma linha da faixa, e a face que encosta na faixa por essa linha.
 *
 * Função pura, determinística e sem domínio. */
import { MESMO_RAIO, escalar, finsSujos, menos, normaisDaMalha, pedacosDaMalha, pontaDaFaixa, unitario, vetorial } from './faixa-da-quina.js';
import { larguraDaFaixa } from './quinas-arredondadas.js';

const ESTREITA = 0.5;
/* a ponta: a largura no fim, em larguras, abaixo da qual a faixa acabou em ponta */
const NA_PONTA = 0.1;
/* o giro, em graus, a partir do qual duas faces fazem quina viva */
const QUINA_VIVA = 10;
const recusar = (texto) => { throw new Error(`conferirFaixas: ${texto}`); };

/** `faixaDe` do resultado de `solidoPelasVistas`, ou de vários, com o prefixo que a união põe nos nomes: { prefixo: quinas }. */
export function largurasDasFaixas(quinasPorPrefixo) {
  const faixas = new Map();
  for (const [prefixo, quinas] of Object.entries(quinasPorPrefixo)) for (const { nome, raio, faces, arestas } of quinas) for (let k = 0; k < faces; k += 1) {
    /* a mesma quina em arestas de giros diferentes tem larguras diferentes com o mesmo nome: a normal da face diz de qual aresta ela é */
    faixas.set(`${prefixo}quina.${nome}.${k + 1}`, arestas.map((a) => ({ largura: larguraDaFaixa(raio, (a.giro * Math.PI) / 180, faces), raio, eixo: a.eixo, normal: a.normais[k], quina: prefixo + nome })));
  }
  const faixaDe = (nome, normal) => {
    const arestas = faixas.get(nome);
    if (!arestas) return /(^|:)encontro\./.test(nome) ? Infinity : null;
    return arestas.reduce((m, a) => (escalar(a.normal, normal) > escalar(m.normal, normal) ? a : m));
  };
  return Object.assign(faixaDe, { prefixos: Object.keys(quinasPorPrefixo).filter((p) => quinasPorPrefixo[p].length) });
}

export function conferirFaixas(corpo, faixaDe) {
  const { vertices, triangulos, faceDoTriangulo, faces } = corpo;
  if (faixaDe.prefixos) {
    const noCorpo = [...new Set(faces.flatMap((f) => f.nomes).flatMap((n) => /^(.*?)quina\./.exec(n)?.[1] ?? []))];
    const texto = (ps) => (ps.length ? ps.map((p) => `'${p}'`).join(', ') : 'nenhum');
    const [semFace, semQuina] = [faixaDe.prefixos.filter((p) => !noCorpo.includes(p)), noCorpo.filter((p) => !faixaDe.prefixos.includes(p))];
    if (semFace.length || semQuina.length) recusar(`os prefixos dados são ${texto(faixaDe.prefixos)}, e as faixas do corpo têm ${texto(noCorpo)}; dê as quinas de cada camada com o prefixo que a união põe nos nomes dela`);
  }
  const nomeDe = (t) => faces[faceDoTriangulo[t]].nomes[0];
  const normal = normaisDaMalha(corpo);
  const pedacos = pedacosDaMalha(corpo).map((p) => {
    const dita = faixaDe(nomeDe(p.tris[0]), normal[p.tris[0]]);
    return { ...p, nome: nomeDe(p.tris[0]), faixa: typeof dita === 'number' ? { largura: dita } : dita };
  });
  const pedacoDe = [];
  for (const p of pedacos) for (const t of p.tris) pedacoDe[t] = p;
  const larguraEm = (t) => pedacoDe[t]?.faixa?.largura ?? null;
  const comprimento = ({ a, b }) => Math.hypot(...menos(vertices[b], vertices[a]));
  const giroEm = (i, o) => (Math.acos(Math.max(-1, Math.min(1, escalar(normal[i], normal[o])))) * 180) / Math.PI;
  /* o eixo de cada faixa: o dito, ou a aresta mais comprida de todos os pedaços da mesma face */
  const eixo = new Map();
  for (const p of pedacos) if (p.faixa) for (const e of p.borda) if (!(eixo.get(p.face)?.L >= comprimento(e))) eixo.set(p.face, { L: comprimento(e), u: unitario(menos(vertices[e.b], vertices[e.a])) });
  /* as quinas vivas que saem de cada vértice: as que não têm faixa de nenhum lado */
  const vivas = new Set();
  for (const p of pedacos) for (const { a, b, vizinho } of p.borda) if (!p.faixa && vizinho !== undefined && larguraEm(vizinho) === null && giroEm(p.tris[0], vizinho) >= QUINA_VIVA) { vivas.add(a); vivas.add(b); }

  const defeitos = [];
  const acusar = (tipo, p, medida, onde, mais = {}) => defeitos.push({ tipo, face: p.nome, medida: Math.round(medida * 100) / 100, onde: onde.map((v) => Math.round(v)), ...mais });
  const meio = (p) => { const vs = p.tris.flatMap((t) => triangulos[t]); return [0, 1, 2].map((e) => vs.reduce((s, v) => s + vertices[v][e], 0) / vs.length); };
  /* o que uma faixa é para outra: outra face da mesma curva, faixa do mesmo raio (ou o remendo), ou faixa de outro raio */
  const relacaoEntre = (p, o) => {
    if (!o?.faixa) return null;
    if (irmas(p.nome, o.nome)) return 'irma';
    const [m, n] = [p.faixa.raio, o.faixa.raio];
    return m && n && Math.max(m, n) / Math.min(m, n) - 1 > MESMO_RAIO ? 'outra' : 'igual';
  };

  const paresDeRaios = new Set();
  for (const p of pedacos) {
    if (!p.faixa) {
      const faixas = p.borda.map((e) => larguraEm(e.vizinho));
      if (!faixas.every((w) => w !== null)) continue;
      const area = p.tris.reduce((s, t) => { const [a, b, c] = triangulos[t].map((v) => vertices[v]); return s + Math.hypot(...vetorial(menos(b, a), menos(c, a))) / 2; }, 0);
      const medida = (2 * area) / p.borda.reduce((s, e) => s + comprimento(e), 0) / Math.min(...faixas);
      if (medida < ESTREITA) acusar('sobra', p, medida, meio(p));
      continue;
    }
    const { largura } = p.faixa;
    if (largura === Infinity) continue;
    /* cada par de quinas que se encontra com raios diferentes sai uma vez por lugar: por pedaço de faixa e quina do outro lado */
    for (const { a, b, vizinho } of p.borda) {
      const o = pedacoDe[vizinho];
      if (relacaoEntre(p, o) !== 'outra') continue;
      const chave = [`${pedacos.indexOf(p)}`, `${pedacos.indexOf(o)}`].sort().join();
      if (paresDeRaios.has(chave)) continue;
      paresDeRaios.add(chave);
      acusar('raios', p, Math.max(p.faixa.raio, o.faixa.raio) / Math.min(p.faixa.raio, o.faixa.raio), vertices[a].map((v, e) => (v + vertices[b][e]) / 2), { com: o.nome });
    }
    const u = p.faixa.eixo ?? eixo.get(p.face).u;
    const perfil = pontaDaFaixa(p.tris.map((t) => triangulos[t].map((v) => vertices[v])), u, largura);
    if (perfil.largura < ESTREITA * largura) { acusar('estreita', p, perfil.largura / largura, meio(p)); continue; }
    for (const { afina, fim } of finsSujos(p, corpo, normal, { u, largura, relacao: (t) => relacaoEntre(p, pedacoDe[t]) })) acusar('ponta', p, afina, fim);
    for (const { noFim, fim } of perfil.fins) {
      if (noFim > NA_PONTA) continue;
      const v = p.borda.map((e) => e.a).find((k) => Math.hypot(...menos(vertices[k], fim)) < 1e-6);
      const emFaixa = pedacos.some((o) => o !== p && o.faixa && !irmas(o.nome, p.nome) && o.borda.some((e) => e.a === v));
      /* a base ou a parede que corta a faixa também é quina viva: a aresta do fim, fora do eixo, contra uma face que não é de curva */
      const cortada = p.borda.some((e) => (e.a === v || e.b === v) && e.vizinho !== undefined && larguraEm(e.vizinho) === null && giroEm(p.tris[0], e.vizinho) >= QUINA_VIVA
        && Math.abs(escalar(unitario(menos(vertices[e.b], vertices[e.a])), u)) < 0.98);
      if (!emFaixa && !cortada && !vivas.has(v)) acusar('noMeio', p, 0, fim);
    }
  }
  return defeitos.sort((a, b) => a.tipo.localeCompare(b.tipo) || a.face.localeCompare(b.face) || a.onde[0] - b.onde[0] || a.onde[2] - b.onde[2]);
}

/* a folga até a linha de uma faixa, em larguras, em que o ponto está nela, e o ângulo entre duas faces, em graus, que faz uma linha */
const NA_LINHA = 0.02;
const FAZ_LINHA = 1;
/* a distância até a linha de uma faixa, em larguras, abaixo da qual a linha que acaba na face plana parece errar o alvo */
const RASPA = 0.1;

/** Onde o corpo que pousa desencontra as faixas do corpo de baixo: `pouso`, `raspa` e `mordida`, do cabeçalho. */
export function conferirPousos(corpo, faixaDe, pousa) {
  const { vertices, triangulos, faceDoTriangulo, faces } = corpo;
  const normal = normaisDaMalha(corpo);
  const pedacos = pedacosDaMalha(corpo).map((p) => {
    const [nome, n] = [faces[faceDoTriangulo[p.tris[0]]].nomes[0], normal[p.tris[0]]];
    return { ...p, nome, n, d: escalar(n, vertices[triangulos[p.tris[0]][0]]), deCima: pousa(nome), faixa: faixaDe(nome, n) };
  });
  if (!pedacos.some((p) => p.deCima) || pedacos.every((p) => p.deCima)) recusar(`'pousa' aceita ${pedacos.some((p) => p.deCima) ? 'todas as faces' : 'nenhuma face'} do corpo; dê a que separa as faces do corpo que pousa das do de baixo`);
  const pedacoDe = [];
  const doVertice = vertices.map(() => new Set());
  for (const p of pedacos) for (const t of p.tris) { pedacoDe[t] = p; for (const v of triangulos[t]) doVertice[v].add(p); }
  /* as duas linhas de uma faixa: a menor e a maior posição, de través, de todos os pedaços dela no mesmo plano */
  const linhasDe = (q) => {
    const w = unitario(vetorial(q.n, q.faixa.eixo));
    const ts = pedacos.filter((o) => o.nome === q.nome && escalar(o.n, q.n) > 1 - 1e-6 && Math.abs(o.d - q.d) < NA_LINHA * q.faixa.largura).flatMap((o) => o.tris.flatMap((t) => triangulos[t].map((v) => escalar(vertices[v], w))));
    return { w, de: Math.min(...ts), ate: Math.max(...ts) };
  };
  const pontas = new Set();
  for (const p of pedacos) if (p.deCima) for (const { a, b, vizinho } of p.borda) {
    const o = pedacoDe[vizinho];
    if (o?.deCima && escalar(p.n, o.n) < Math.cos((FAZ_LINHA * Math.PI) / 180)) { pontas.add(a); pontas.add(b); }
  }
  const defeitos = [];
  const cimaEm = (v) => [...doVertice[v]].filter((p) => p.deCima).map((p) => p.nome).sort().join(' + ');
  const eFaixa = (q) => !q.deCima && q.faixa && q.faixa !== Infinity;
  const arredondar = (medida) => Math.round(medida * 100) / 100;
  for (const q of pedacos.filter(eFaixa)) {
    const { w, de, ate } = linhasDe(q);
    const inteira = ate - de > (1 - NA_LINHA) * q.faixa.largura;
    /* de cada face de cima que corta a faixa, o ponto mais fundo da aresta que não corre numa das duas linhas */
    const cortes = new Map();
    for (const { a, b, vizinho } of q.borda) {
      const o = pedacoDe[vizinho];
      if (!o?.deCima) continue;
      const [ta, tb] = [a, b].map((v) => escalar(vertices[v], w));
      const folga = NA_LINHA * q.faixa.largura;
      const naLinha = [de, ate].some((l) => Math.abs(ta - l) <= folga && Math.abs(tb - l) <= folga);
      if (naLinha && inteira) continue;
      const medida = naLinha ? 1 - (ate - de) / q.faixa.largura : Math.max(Math.abs(ta - tb), ...[ta, tb].map((t) => Math.min(t - de, ate - t))) / q.faixa.largura;
      if (!(cortes.get(o.nome)?.medida >= medida)) cortes.set(o.nome, { medida, onde: vertices[a].map((x, e) => Math.round((x + vertices[b][e]) / 2)) });
    }
    for (const [face, { medida, onde }] of cortes) defeitos.push({ tipo: 'mordida', face, medida: arredondar(medida), onde, com: q.nome });
  }
  for (const v of pontas) {
    const embaixo = [...doVertice[v]].filter((q) => !q.deCima);
    const faixas = embaixo.filter((q) => q.faixa && q.faixa !== Infinity);
    const onde = vertices[v].map((x) => Math.round(x));
    for (const q of faixas) {
      const { w, de, ate } = linhasDe(q);
      const t = escalar(vertices[v], w);
      const medida = Math.min(t - de, ate - t) / q.faixa.largura;
      if (medida > NA_LINHA) defeitos.push({ tipo: 'pouso', face: cimaEm(v), medida: arredondar(medida), onde, com: q.nome });
    }
    const remendo = embaixo.find((q) => q.faixa === Infinity);
    if (remendo && !faixas.length) defeitos.push({ tipo: 'pouso', face: cimaEm(v), medida: 1, onde, com: remendo.nome });
    if (faixas.length || remendo) continue;
    /* na face plana: a distância à aresta de faixa mais perto */
    const perto = pedacos.filter(eFaixa).flatMap((q) => q.borda.map(({ a, b }) => {
      const [d, ate] = [menos(vertices[b], vertices[a]), menos(vertices[v], vertices[a])];
      const k = Math.max(0, Math.min(1, escalar(ate, d) / (escalar(d, d) || 1)));
      return { q, medida: Math.hypot(...ate.map((x, e) => x - k * d[e])) / q.faixa.largura };
    })).reduce((m, x) => (x.medida < (m?.medida ?? RASPA) ? x : m), null);
    if (perto) defeitos.push({ tipo: 'raspa', face: cimaEm(v), medida: arredondar(perto.medida), onde, com: perto.q.nome });
  }
  return defeitos.sort((a, b) => a.onde[0] - b.onde[0] || a.onde[2] - b.onde[2] || a.com.localeCompare(b.com));
}

/* as faces vizinhas da mesma curva, que têm só o número diferente; a de mesmo número é a continuação da faixa, do outro lado de uma dobra */
const semNumero = (nome) => nome.replace(/\.\d+$/, '');
const irmas = (a, b) => a !== b && semNumero(a) === semNumero(b);
