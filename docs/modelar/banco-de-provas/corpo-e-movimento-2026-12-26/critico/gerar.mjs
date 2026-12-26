/* gerar.mjs — as 15 tiras do ensaio do crítico de movimento: 10 com um defeito plantado cada e 5 limpas.
 *
 *   node docs/modelar/banco-de-provas/corpo-e-movimento-2026-12-26/critico/gerar.mjs
 *
 * As tiras saem em tmp/movimento/critico/, com nome neutro e ordem embaralhada por semente fixa, e é só essa pasta que o crítico lê.
 * As respostas saem em tmp/movimento/critico-respostas/chave.json, com o defeito, onde ele aparece e quanto ele move o corpo.
 *
 * Cada tira usa um clipe aprovado diferente: se o mesmo clipe viesse limpo e com defeito, o crítico acharia a diferença entre os dois
 * em vez do defeito. O defeito entra no clipe já resolvido, menos os dois que mudam a descrição (a fase igual e o joelho). */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cinematicaDireta, lerClipe, medirClipe, prepararEsqueleto, resolverMovimento } from '../../../../../modulos/movimento/src/index.js';
import { porCadeia } from '../../../../../modulos/movimento/src/quadro.js';
import { compor, girar, giroNoEixo, soma } from '../../../../../modulos/movimento/src/vetor.js';
import { EXCECOES, MOVIMENTOS, VOLUMES } from '../../../../../procedural/movimentos/index.js';
import { maiorDeslocamento } from '../../../../../tools/movimento/aprovacao.mjs';
import { escolher, resolver } from '../../../../../tools/movimento/biblioteca.mjs';
import { gravarImagens } from '../../../../../tools/movimento/navegador.mjs';
import { tiraEmSvg } from '../../../../../tools/movimento/tira.mjs';

const REPO = resolve(fileURLToPath(import.meta.url), '../../../../../..');
const PASTA = join(REPO, 'tmp/movimento/critico'), RESPOSTAS = join(REPO, 'tmp/movimento/critico-respostas');
const SEMENTE = 20261226, QUADROS = 8, POR_SEGUNDO = 120;
const X = [1, 0, 0], Y = [0, 1, 0], GRAU = Math.PI / 180;
const casas = (x) => Number(x.toFixed(6));

/* O clipe com a postura de cada instante mudada por `mudar(postura, t)`. */
function refazer({ esqueleto, clipe }, mudar) {
  const prep = prepararEsqueleto(esqueleto), leitor = lerClipe(prep, clipe), n = Math.ceil(clipe.duracao * POR_SEGUNDO);
  // as chaves do clipe ficam, porque sem elas o pé da corrida já sairia do lugar
  const regulares = Array.from({ length: n + 1 }, (_, i) => casas((clipe.duracao * i) / n)), todos = new Set([...regulares, ...clipe.canais.flatMap((c) => c.tempos)]);
  const tempos = [...todos].sort((a, b) => a - b), ultimo = tempos.length - 1, posturas = tempos.map((t) => mudar(structuredClone(leitor.postura(t)), t, prep));
  const canais = prep.nomes.flatMap((osso, i) => {
    let antes = [0, 0, 0, 1];
    const giros = posturas.map((p) => { const q = p.giros[i]; antes = q.reduce((s, x, k) => s + x * antes[k], 0) < 0 ? q.map((x) => -x) : q; return antes.map(casas); });
    const lugares = posturas.map((p) => p.translacoes[i].map(casas));
    if (clipe.repete) { giros[ultimo] = giros[0]; lugares[ultimo] = lugares[0]; }
    return [['rotacao', giros], ['translacao', lugares]].map(([caminho, valores]) => ({ osso, caminho, interpolacao: 'linear', tempos, valores }));
  });
  return { ...clipe, canais };
}
/* O instante de um quadro da tira: o defeito de um instante só tem de cair num quadro que o crítico vê. */
const noQuadro = (clipe, k) => (clipe.duracao * k) / (clipe.repete ? QUADROS : QUADROS - 1);
const osso = (prep, nome) => prep.indice.get(nome);
const girarOsso = (nome, eixo, graus, quando = () => true) => (r) => refazer(r, (p, t, prep) => {
  if (quando(t, r.clipe)) p.giros[osso(prep, nome)] = compor(p.giros[osso(prep, nome)], giroNoEixo(eixo, graus * GRAU));
  return p;
});
/* O pé levado para outro lugar pela mesma cinemática da marcha, com o giro que ele já tinha. */
const moverPe = (apoio, desvio) => (r) => refazer(r, (p, t, prep) => {
  const d = desvio(t, r.clipe);
  if (!d) return p;
  const cadeia = prep.apoios[apoio].cadeia, i = prep.apoios[apoio].osso, corpo = cinematicaDireta(prep, p);
  porCadeia({ prep, postura: p, corpo, extensao: {} }, cadeia, soma(corpo.posicoes[i], d), girar(corpo.orientacoes[i], prep.cadeias[cadeia].dobra), corpo.orientacoes[i], true);
  return p;
});
const comDescricao = (mudarEsqueleto, mudarMovimento) => (r) => {
  const e = structuredClone(r.esqueleto), m = structuredClone(r.movimento);
  mudarEsqueleto(e); mudarMovimento(m);
  return resolverMovimento(e, m, { movimentos: MOVIMENTOS }).clipe;
};
const apoioDe = (clipe, apoio) => { const l = clipe.contatos.filter((c) => c.apoio === apoio && !c.arrasta); return [Math.min(...l.map((c) => c.de)), Math.max(...l.map((c) => c.ate))]; };
const suave = (u) => { const x = Math.min(1, Math.max(0, u)); return x * x * (3 - 2 * x); };

const DEFEITOS = [
  { clipe: 'trote-b', defeito: 'joelho ao contrário', onde: 'os dois joelhos dobram para trás, no ciclo inteiro', plantar: comDescricao((e) => { for (const n of ['perna.E', 'perna.D']) e.cadeias[n].dobra = [0, 0, -1]; }, () => {}) },
  {
    clipe: 'arrastado-b', defeito: 'pé que escorrega 60 mm', onde: 'pé esquerdo, durante o apoio dele, para a frente',
    plantar: moverPe('pe.E', (t, c) => {
      const [de, ate] = apoioDe(c, 'pe.E');
      return [0, 0, 0.06 * (t <= ate ? suave((t - de) / (ate - de)) : 1 - suave((t - ate) / (c.duracao - ate)))];
    }),
  },
  { clipe: 'quatro-apoios', defeito: 'corpo inteiro afundado 50 mm', onde: 'os quatro pés abaixo do chão, no clipe inteiro', plantar: (r) => refazer(r, (p, _, prep) => { p.translacoes[prep.raiz][1] -= 0.05; return p; }) },
  { clipe: 'arrastado-a', defeito: 'braço que salta entre quadros', onde: 'braço direito, só no quadro 5', plantar: (r) => girarOsso('braco.D', X, -75, (t, c) => Math.abs(t - noQuadro(c, 4)) < 0.02)(r) },
  { clipe: 'trote-a', defeito: 'perna dos dois lados na mesma fase', onde: 'as duas pernas, no ciclo inteiro', plantar: comDescricao(() => {}, (m) => { m.apoios['pe.D'].fase = 0; }) },
  { clipe: 'parado', defeito: 'cabeça virada para trás', onde: 'cabeça, no clipe inteiro', plantar: girarOsso('cabeca', Y, 180) },
  { clipe: 'golpe-a', defeito: 'pé flutuando 80 mm no apoio', onde: 'pé esquerdo, no clipe inteiro', plantar: moverPe('pe.E', () => [0, 0.08, 0]) },
  { clipe: 'perseguir-b', defeito: 'cotovelo ao contrário', onde: 'cotovelo direito, no ciclo inteiro', plantar: (r) => girarOsso('antebraco.D', r.esqueleto.ossos.find((o) => o.nome === 'antebraco.D').eixos.flexao, -85)(r) },
  { clipe: 'trote-c', defeito: 'tronco que dá tranco', onde: 'tronco jogado para trás, só no quadro 4', plantar: (r) => girarOsso('torax', X, -45, (t, c) => Math.abs(t - noQuadro(c, 3)) < 0.02)(r) },
  {
    clipe: 'perseguir-c', defeito: 'passo de um lado só', onde: 'a perna direita fica parada debaixo do corpo, e só a esquerda dá passos',
    plantar: (r) => {
      const prep = prepararEsqueleto(r.esqueleto), [de, ate] = apoioDe(r.clipe, 'pe.D'), parada = lerClipe(prep, r.clipe).postura((de + ate) / 2);
      return refazer(r, (p) => { for (const n of ['coxa.D', 'canela.D', 'pe.D']) p.giros[osso(prep, n)] = parada.giros[osso(prep, n)]; return p; });
    },
  },
];
const LIMPAS = ['arrastado-c', 'perseguir-a', 'golpe-b', 'golpe-c', 'queda-a'];

/* Embaralha com um gerador próprio: a mesma semente dá a mesma ordem em qualquer máquina. */
function embaralhar(lista, semente) {
  const l = [...lista];
  let s = semente >>> 0;
  const sorteio = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 2 ** 32; };
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(sorteio() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}

const resolvidas = new Map(resolver(escolher()).map((r) => [r.clipe.id, r]));
const tiras = embaralhar([...DEFEITOS, ...LIMPAS.map((clipe) => ({ clipe, defeito: null }))], SEMENTE);
const imagens = [], chave = {};
tiras.forEach((t, i) => {
  const r = resolvidas.get(t.clipe), clipe = t.plantar ? t.plantar(r) : r.clipe, nome = `tira-${String(i + 1).padStart(2, '0')}`;
  const volumes = VOLUMES[r.esqueleto.id], medido = medirClipe(r.esqueleto, clipe, { velocidadeAlvo: r.grupo.velocidadeAlvo ?? undefined, volumes, excecoes: EXCECOES[r.clipe.id] });
  const d = maiorDeslocamento({ clipe: r.clipe, esqueleto: r.esqueleto }, { clipe, esqueleto: r.esqueleto }, volumes);
  if (Boolean(t.defeito) !== d.mm > 0) throw new Error(`${t.clipe}: ${t.defeito ? 'o defeito não mudou o clipe' : 'a tira limpa saiu diferente da aprovada'}`);
  imagens.push({ arquivo: join(PASTA, `${nome}.png`), ...tiraEmSvg({ esqueleto: r.esqueleto, clipe, volumes, titulo: `${nome.replace('-', ' ')}, ${r.grupo.titulo.toLowerCase()}`, quadros: QUADROS }) });
  chave[nome] = {
    clipe: t.clipe, defeito: t.defeito, onde: t.onde ?? null, deslocamento: t.defeito ? { mm: Math.round(d.mm), osso: d.osso, instante: casas(d.instante) } : null,
    asMedidasRecusam: medido.recusas,
  };
});
for (const p of [PASTA, RESPOSTAS]) mkdirSync(p, { recursive: true });
await gravarImagens(REPO, imagens);
writeFileSync(join(RESPOSTAS, 'chave.json'), `${JSON.stringify({ semente: SEMENTE, tiras: chave }, null, 2)}\n`);
console.log(`${imagens.length} tiras em ${PASTA}\nrespostas em ${join(RESPOSTAS, 'chave.json')}`);
for (const [n, c] of Object.entries(chave)) console.log(n, c.clipe, c.defeito ?? 'limpa', c.deslocamento ? `${c.deslocamento.mm} mm ${c.deslocamento.osso}` : '', c.asMedidasRecusam.join(' ') || 'as medidas não recusam');
