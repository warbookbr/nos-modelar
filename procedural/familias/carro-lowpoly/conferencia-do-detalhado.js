/* conferencia-do-detalhado.js — o que a imagem não prova no carro detalhado, medido na malha pronta de `solidoDoCarro`, em mm:

   - solta: a peça que não encosta onde diz (`apoios`), pela área que entra na vizinha quando a peça anda um décimo de milímetro para ela;
   - enterrada: o volume que duas peças quaisquer do carro ocupam juntas;
   - torta: a peça que não é o espelho da do outro lado, e a lataria que não é o espelho de si mesma;
   - fora de linha: a linha do capô ou da tampa que muda de distância até a quina que acompanha, a que desce fora da margem da lanterna e a de
     cima que não continua a borda do vidro ou a linha que o conversível já tem no alto;
   - cruzada: a cava de uma peça que corta a de outra, ou a linha de uma porta;
   - ponta à vista: o escapamento que acaba num disco virado para a frente, porque só encosta de lado no fundo e nada o segura, em vez de subir
     até ele;
   - sem quadro: a parede do recorte da grade ou da entrada de ar que nenhuma peça cobre, e que aparece na cor da lataria;
   - borda à vista: a borda do vidro traseiro que a lataria não cobre e que aparece como um ponto escuro;
   - ponta da linha à vista: a parede no fim da linha da tampa, no pé do vidro, que lê como o mesmo ponto.

   Não mede se a peça está no lugar certo do carro, se a forma agrada nem se a linha se enxerga de longe: isso é a imagem e a pessoa. */
import { manifoldCarregada } from '../../nucleo/manifold.js';
import { MARGEM } from './detalhado-solidos.js';

const PASSO = 0.1;
/** Os limites, em mm² de contato, mm de folga e mm³ de volume comum. O volume abaixo do ruído é o arredondamento da Manifold. */
export const LIMITES = Object.freeze({ contato: 50, folga: 0.05, ruido: 100, alinhamento: 1, aVista: 90 });
const PARTES = ['rodas', 'vidros', 'paraChoques', 'frestas', 'farois', 'grade', 'lanternas', 'bancos', 'painel', 'comandos', 'mostradores', 'forro', 'barra', 'capota', 'molduras', 'barras', 'fundos', 'macanetas', 'pesDosRetrovisores', 'retrovisores', 'espelhos', 'limpadores', 'placas', 'escapamento'];

/** Os corpos do carro pelo nome, as rodas como `roda.<nome>`. */
export const corposDoCarro = (s) => ({ carroceria: s.carroceria, ...Object.fromEntries(PARTES.flatMap((parte) => Object.entries(s[parte] ?? {}).map(([nome, c]) => [parte === 'rodas' ? `roda.${nome}` : nome, c]))) });

function manifoldDe(wasm, { vertices, triangulos }) {
  const m = new wasm.Manifold(new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(vertices.flat()), triVerts: Uint32Array.from(triangulos.flat()) }));
  if (m.status() !== 'NoError') throw new Error(`o corpo não fechou: ${m.status()}`);
  return m;
}
const comum = (a, b) => a.intersect(b).volume();
const juntas = (a, b) => { const [p, q] = [a.boundingBox(), b.boundingBox()]; return [0, 1, 2].every((e) => p.min[e] <= q.max[e] + 1 && q.min[e] <= p.max[e] + 1); };
const diferenca = (a, b) => a.subtract(b).volume() + b.subtract(a).volume();
const doOutroLado = (nome) => (/Esq$/.test(nome) ? nome.replace(/Esq$/, 'Dir') : null);

const menos = (a, b) => a.map((v, e) => v - b[e]);
const produto = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const escalar = (a, b) => a.reduce((t, v, e) => t + v * b[e], 0);
const unitario = (a) => a.map((v) => v / Math.hypot(...a));
function ateOSegmento(p, [a, b]) {
  const d = menos(b, a);
  const t = Math.min(1, Math.max(0, escalar(menos(p, a), d) / escalar(d, d)));
  return Math.hypot(...menos(p, a.map((v, e) => v + t * d[e])));
}

/* as arestas da lataria com o nome do recorte de cada lado (`null` na chapa) e o ângulo entre as duas faces */
function arestasDaLataria({ vertices, triangulos, faces, faceDoTriangulo }) {
  const nomeDe = (t) => { const n = faces[faceDoTriangulo[t]].nomes.find((k) => k.startsWith('recorte:')); return n ? n.slice(8) : null; };
  const normais = triangulos.map((t) => { const [a, b, c] = t.map((k) => vertices[k]); return unitario(produto(menos(b, a), menos(c, a))); });
  const dono = new Map(triangulos.flatMap((t, i) => t.map((a, k) => [`${a},${t[(k + 1) % 3]}`, i])));
  const saida = [];
  for (const [chave, i] of dono) {
    const [a, b] = chave.split(',').map(Number);
    if (a > b) continue;
    const j = dono.get(`${b},${a}`);
    saida.push({ pontos: [vertices[a], vertices[b]], nomes: [nomeDe(i), nomeDe(j)], graus: (Math.acos(Math.min(1, Math.max(-1, escalar(normais[i], normais[j])))) * 180) / Math.PI });
  }
  return saida;
}

const NOVOS = /^(linhaDoCapo|linhaDaTampa|cavaDaMacaneta|cavaDaPlaca|fundoDo|fundoDaGrade|entradaDeAr)/;
const familiaDoRecorte = (nome) => (/^linhaDoCapo/.test(nome) ? 'capo' : /^linhaDaTampa|[vV]idroTraseiro|sulcoDoPortaMalas|recorteParaChoqueTraseiro/.test(nome) ? 'tampa' : /^cavaDaMacaneta[^.]*/.exec(nome)?.[0] ?? /^(fundoDo.*?|cavaDaPlaca\w*|fundoDaGrade|entradaDeAr)(\.|$)/.exec(nome)?.[1] ?? nome.split('.').at(-1));

/* as medidas de alinhamento: { medida, valor, esperado }, uma por linha e por lado */
function alinhamentos(s, arestas) {
  const { linhas } = s.detalhado;
  const saida = [];
  const da = (nome) => (n) => n?.split('.')[0] === nome;
  /* os pontos da beira da linha na chapa, do lado `sx` ou dos dois */
  const borda = (nome, sx = 0, serve = da(nome)) => arestas.filter(({ nomes: [a, b] }) => (a && serve(a) && b === null) || (b && serve(b) && a === null)).flatMap(({ pontos }) => pontos).filter((p) => p[0] * sx >= 0);
  for (const [lado, sx] of [['Esq', 1], ['Dir', -1]]) {
    /* as quinas que correm ao longo do carro, desse lado; a que atravessa o carro a linha cruza */
    const quinas = arestas.filter(({ pontos: [a, b], nomes, graus }) => nomes.every((n) => n === null) && graus > 12 && a[0] * sx > 0 && Math.abs(unitario(menos(b, a))[0]) < 0.7).map(({ pontos }) => pontos);
    const ateAQuina = (p) => Math.min(...quinas.map((q) => ateOSegmento(p, q)));
    const comQuina = [['linhaDoCapo', linhas.capo.y + 20], ...(linhas.tampa?.de === 'portaMalas' ? [['linhaDaTampaDeTras', linhas.tampa.y + 20]] : [])];
    for (const [nome, acimaDe] of comQuina) {
      const ds = borda(nome, sx).filter((p) => p[1] > acimaDe).map(ateAQuina);
      /* cada ponta do sulco dá dois pontos, o de fora e o de dentro; o de fora é o que acompanha a quina */
      const meio = ds.length ? (Math.min(...ds) + Math.max(...ds)) / 2 : Infinity;
      const deFora = ds.filter((d) => d <= meio);
      saida.push({ medida: `${nome}${lado} até a quina`, valor: Math.max(...deFora, 0), esperado: Math.min(...deFora), tolerancia: 3 });
    }
    if (linhas.tampa) {
      /* as paredes no mesmo plano saem numa face só, com o nome de qualquer uma das linhas da tampa */
      const xs = borda('linhaDaTampaQueDesce', sx, (n) => n.startsWith('linhaDaTampa')).filter((p) => p[1] < linhas.tampa.y - 20).map((p) => p[0] * sx);
      const daLanterna = Math.min(...s.molduras[`molduraLanterna${lado}`].vertices.map((v) => v[0] * sx));
      saida.push({ medida: `linhaDaTampaQueDesce${lado} até a lanterna`, valor: daLanterna - (Math.min(...xs) + Math.max(...xs)) / 2, esperado: MARGEM });
    }
    if (linhas.tampa && linhas.tampa.de !== 'portaMalas') {
      /* a parede de fora da linha contra o plano da do recorte que ela continua; no mesmo plano as duas podem sair numa face só, com o nome
         da linha, que então passa do pé do vidro */
      const vizinho = linhas.tampa.de === 'vidro' ? /[vV]idroTraseiro/ : /sulcoDoPortaMalas/;
      const { vertices, triangulos, faces, faceDoTriangulo } = s.carroceria;
      const paredes = (serve) => triangulos.filter((t, i) => faces[faceDoTriangulo[i]].nomes.some((n) => n.startsWith('recorte:') && serve(n.slice(8)))).map((t) => { const p = t.map((k) => vertices[k]); return { p, n: unitario(produto(menos(p[1], p[0]), menos(p[2], p[0]))) }; }).filter(({ n, p }) => n[0] * sx < -0.9 && p[0][0] * sx > 0);
      const [linha, outra] = [paredes(da('linhaDaTampaDeTras')), paredes((n) => vizinho.test(n))];
      const longe = linha.length && outra.length ? Math.max(...linha.flatMap(({ p }) => p.map((v) => Math.min(...outra.map((o) => Math.abs(escalar(o.n, menos(v, o.p[0]))))))))
        : linhas.tampa.de === 'vidro' && linha.some(({ p }) => p.some((v) => v[1] > s.esqueleto.baseTampa[1] + 2 * MARGEM)) ? 0 : Infinity;
      saida.push({ medida: `linhaDaTampaDeTras${lado} fora do plano que continua`, valor: longe, esperado: 0 });
    }
  }
  /* a de través no meio da faixa entre a moldura do farol e o nariz */
  const ys = borda('linhaDoCapoDeTraves').map((p) => p[1]);
  const yFarol = Math.max(...s.molduras.molduraFarolEsq.vertices.map((v) => v[1]));
  saida.push({ medida: 'linhaDoCapoDeTraves no meio da faixa', valor: (Math.min(...ys) + Math.max(...ys)) / 2, esperado: (yFarol + s.esqueleto.linhaFrente.at(-2)[1]) / 2 });
  return saida;
}

/* a área, em mm², das faces do corpo que olham para `dir`, a menos de `graus` dela, e servem */
function areaPara({ vertices, triangulos, faces, faceDoTriangulo }, dir, { graus = 1, serve = () => true } = {}) {
  const minimo = Math.cos((graus * Math.PI) / 180);
  return triangulos.reduce((soma, t, i) => {
    const [a, b, c] = t.map((k) => vertices[k]);
    const n = produto(menos(b, a), menos(c, a));
    const dobro = Math.hypot(...n);
    return dobro > 0 && escalar(n, dir) / dobro >= minimo && serve(faces[faceDoTriangulo[i]].nomes) ? soma + dobro / 2 : soma;
  }, 0);
}
/* a área em que `a` encosta em `b` quando anda para `dir` */
const encosto = (a, b, dir) => (comum(a.translate(dir.map((v) => v * PASSO)), b) - comum(a, b)) / PASSO;
const RECORTES_COM_QUADRO = { fundoDaGrade: 'grade', entradaDeAr: 'molduraDaEntradaDeAr' };

/* o que fica à vista sem dever: `{ tipo, peca, area }` */
function aVista(s, de) {
  const saida = [];
  /* até 15 graus: a face de baixo do tubo que sobe olha mais para o chão do que isso */
  for (const [nome, c] of Object.entries(s.escapamento)) saida.push({ tipo: 'ponta à vista', peca: nome, area: areaPara(c, [0, 0, 1], { graus: 15 }) });
  for (const [recorte, quadro] of Object.entries(RECORTES_COM_QUADRO)) {
    /* a parede olha para dentro do recorte, e o quadro encosta nela pelo lado contrário */
    const falta = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]].reduce((soma, dir) => {
      const parede = areaPara(s.carroceria, dir, { serve: (nomes) => nomes.some((n) => n.startsWith(`recorte:${recorte}.`)) });
      return soma + Math.max(0, parede - (de[quadro] ? encosto(de[quadro], de.carroceria, dir.map((v) => -v)) : 0));
    }, 0);
    saida.push({ tipo: 'sem quadro', peca: recorte, area: falta });
  }
  if (s.vidros.vidroTraseiro) {
    /* a borda de baixo do vidro olha para o pé, ao longo da rampa dele */
    const [pe, topo] = [s.esqueleto.baseTampa, s.esqueleto.topoT];
    const dir = unitario([0, pe[1] - topo[1], pe[0] - topo[0]]);
    saida.push({ tipo: 'borda à vista', peca: 'vidroTraseiro', area: areaPara(s.vidros.vidroTraseiro, dir) - encosto(de.vidroTraseiro, de.carroceria, dir) });
    /* a parede em pé no fim da linha da tampa, virada para o pé como a borda do vidro, também lê como um ponto escuro */
    saida.push({ tipo: 'ponta da linha à vista', peca: 'linhaDaTampaDeTras', area: s.detalhado.linhas.tampa?.de === 'vidro' ? areaPara(s.carroceria, dir, { graus: 30, serve: (nomes) => nomes.some((n) => n.startsWith('recorte:linhaDaTampaDeTras')) }) : 0 });
  }
  return saida;
}

/** Os defeitos do carro detalhado, `{ tipo, peca, ... }`, e as medidas: `apoios` e `aVista`, em mm², e `alinhamentos`, em mm. */
export function conferirCarroDetalhado(s) {
  const wasm = manifoldCarregada();
  const corpos = Object.entries(corposDoCarro(s)).map(([nome, c]) => ({ nome, m: manifoldDe(wasm, c) }));
  const de = Object.fromEntries(corpos.map(({ nome, m }) => [nome, m]));
  /* o interior do conversível é o do carro simples, com as peças do painel entrando nele, a barra na borda da lataria e os comandos
     de um lado só */
  const DO_INTERIOR = new Set(['bancos', 'painel', 'comandos', 'mostradores', 'forro'].flatMap((parte) => Object.keys(s[parte] ?? {})));
  const deHoje = (a, b) => (DO_INTERIOR.has(a) || a === 'carroceria') && (DO_INTERIOR.has(b) ? a !== 'carroceria' : Object.hasOwn(s.barra ?? {}, b));
  const defeitos = [];
  const apoios = s.detalhado.apoios.map(({ peca, em, para }) => {
    const [a, b] = [de[peca], de[em]];
    return { peca, em, area: encosto(a, b, para), folga: a.minGap(b, 100) };
  });
  for (const a of apoios) if (a.area < LIMITES.contato || a.folga > LIMITES.folga) defeitos.push({ tipo: 'solta', ...a });
  corpos.forEach((a, i) => corpos.slice(i + 1).forEach((b) => { if (!deHoje(a.nome, b.nome) && juntas(a.m, b.m)) { const v = comum(a.m, b.m); if (v > LIMITES.ruido) defeitos.push({ tipo: 'enterrada', peca: a.nome, em: b.nome, volume: Math.round(v) }); } }));
  for (const { nome, m } of corpos) {
    const par = nome === 'carroceria' ? nome : doOutroLado(nome);
    if (!par || DO_INTERIOR.has(nome)) continue;
    const d = de[par] ? diferenca(m, de[par].mirror([1, 0, 0])) : Infinity;
    if (d > LIMITES.ruido * (nome === 'carroceria' ? 10 : 1)) defeitos.push({ tipo: 'torta', peca: nome, volume: Math.round(d) });
  }
  const arestas = arestasDaLataria(s.carroceria);
  const linhas = alinhamentos(s, arestas);
  for (const { medida, valor, esperado, tolerancia = LIMITES.alinhamento } of linhas) if (!(Math.abs(valor - esperado) <= tolerancia)) defeitos.push({ tipo: 'fora de linha', peca: medida, valor, esperado });
  const cruzadas = new Set(arestas.filter(({ nomes: [a, b] }) => a && b && (NOVOS.test(a) || NOVOS.test(b)) && familiaDoRecorte(a) !== familiaDoRecorte(b)).map(({ nomes }) => nomes.map(familiaDoRecorte).sort().join(' e ')));
  for (const peca of cruzadas) defeitos.push({ tipo: 'cruzada', peca });
  const mostras = aVista(s, de);
  for (const m of mostras) if (m.area > LIMITES.aVista) defeitos.push({ ...m, area: Math.round(m.area) });
  return { defeitos, apoios, aVista: mostras, alinhamentos: linhas };
}
