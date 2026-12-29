/* comparacao.js — o que muda entre duas versões de uma malha do corpo: quanto a forma parada se deslocou e, por junta e por osso, o que melhorou e o que piorou em
   movimento, e nas medidas da forma parada. As medidas são as de `medidas.js`, `medidas-do-osso.js` e `conferencia.js`; aqui só se guarda o pior valor de cada uma e se compara. Serve qualquer malha
   `{ vertices, faces, pesos, aneis }` em milímetro; nada aqui nomeia osso, corpo ou clipe. Os limiares do que conta como mudança e a escala que ordena medidas
   diferentes entre si são escolha, sem fonte. Nada aqui diz que a forma está boa. */
import { medirTamanho, TETOS_DO_CORPO } from './conferencia.js';
import { LIMITES_DO_OSSO } from './limites.js';
import { atePlaca, deformar, donosDosPontos, facesCruzadas, juntasDaMalha, larguraDaManga, mangaDaMalha, medirPostura, ossosDasFaces } from './medidas.js';
import { comprimentosDaMalha, juntasSemDivisao, medirComprimentos, medirRepouso, pesoSolto, pontoSaliente } from './medidas-do-osso.js';

/* a parte dos cantos de `normais` que pode olhar contra a face: a maior medida num corpo julgado foi 1,4%; escolha, sem fonte */
const CONTRA_A_FACE = 0.1;
/* `sentido` 1 quer dizer que subir é pior; `neutro` é o valor de quem não tem o defeito, e o que passa dele para o lado bom conta como ele */
export const MEDIDAS = Object.freeze({
  volume: { sentido: -1, neutro: 1, tolera: 0.005, escala: 0.03, unidade: 'do repouso' },
  secao: { sentido: -1, neutro: 1, tolera: 0.005, escala: 0.04, unidade: 'do repouso' },
  cintura: { sentido: -1, neutro: 1, tolera: 0.005, escala: 0.04, unidade: 'do repouso' },
  manga: { sentido: -1, neutro: 1, tolera: 0.005, escala: 0.04, unidade: 'do repouso' },
  largura: { sentido: -1, neutro: 1, tolera: 0.005, escala: 0.04, unidade: 'do repouso' },
  dobra: { sentido: 1, neutro: 0, tolera: 0.01, escala: 0.1, unidade: 'seções do membro' },
  viradas: { sentido: 1, neutro: 0, tolera: 0, escala: 4, unidade: 'faces' },
  cruzadas: { sentido: 1, neutro: 0, tolera: 0, escala: 4, unidade: 'pares de faces' },
  esticao: { sentido: 1, neutro: 1, tolera: 0.03, escala: 0.3, unidade: 'vezes o repouso' },
  /* as de baixo são da forma parada, e `nome` é como o relatório as chama */
  semPeso: { sentido: 1, neutro: 0, tolera: 0, escala: 0.1, unidade: '', nome: 'osso sem peso' },
  semDivisao: { sentido: 1, neutro: 0, tolera: 0, escala: 0.1, unidade: '', nome: 'junta sem peso dividido' },
  salto: { sentido: 1, neutro: 0, tolera: 0.5, escala: 4, unidade: 'mm', nome: 'ponto que salta dos vizinhos' },
  ilha: { sentido: 1, neutro: 0, tolera: 0.01, escala: 0.15, unidade: 'de peso', nome: 'peso separado, perto do osso' },
  ilhaLonge: { sentido: 1, neutro: 0, tolera: 0.01, escala: 0.15, unidade: 'de peso', nome: 'peso separado, longe do osso' },
  solto: { sentido: 1, neutro: 0, tolera: 0.005, escala: 0.01, unidade: 'de peso', nome: 'peso em osso sem ligação' },
  aperto: { sentido: 1, neutro: 0, tolera: 0.005, escala: 0.1, unidade: 'da largura', nome: 'estrangulamento no repouso' },
  desigual: { sentido: 1, neutro: 0, tolera: 0.005, escala: 0.04, unidade: 'do raio', nome: 'diferença para o osso par' },
  triangulosAMais: { sentido: 1, neutro: 0, tolera: 0, escala: 100, unidade: 'triângulos', nome: 'triângulos acima do teto' },
  ossosPorPonto: { sentido: 1, neutro: TETOS_DO_CORPO.ossosPorVertice, tolera: 0, escala: 1, unidade: 'ossos', nome: 'ossos num ponto, acima do teto' },
  pontosDeMaisOssos: { sentido: 1, neutro: 0, tolera: 0, escala: 10, unidade: 'pontos', nome: 'pontos com ossos acima do teto' },
});
/** O ponto que se desloca menos que isto, em milímetro, não conta. */
export const TOLERA_MM = 0.01;

/** Recusa, com o campo, a malha que não se compara. Malha aberta ou que se atravessa não é recusada: quem compara quer ver o que ela piorou. */
export function conferirEnsaio(m, esqueleto, nome) {
  const nao = (x) => { throw new Error(`corpo: na malha '${nome}', ${x}`); }; const ossos = new Set(esqueleto.ossos.map((o) => o.nome));
  for (const k of ['vertices', 'faces', 'pesos', 'aneis']) if (!Array.isArray(m?.[k]) || !m[k].length) nao(`o campo '${k}' não é uma lista com itens`);
  m.vertices.forEach((p, v) => { if (p?.length !== 3 || !p.every(Number.isFinite)) nao(`vertices[${v}] é ${JSON.stringify(p)}, e são três números em milímetro`); });
  const indice = (v) => Number.isInteger(v) && v >= 0 && v < m.vertices.length;
  m.faces.forEach((f, i) => { if (f?.length !== 3 || !f.every(indice)) nao(`faces[${i}] é ${JSON.stringify(f)}, e são três índices de 0 a ${m.vertices.length - 1}`); });
  if (m.pesos.length !== m.vertices.length) nao(`'pesos' tem ${m.pesos.length} itens para ${m.vertices.length} vértices`);
  m.pesos.forEach((w, v) => {
    if (!(w instanceof Map) || !w.size) nao(`pesos[${v}] não diz o peso de nenhum osso`);
    let soma = 0; for (const [o, x] of w) { if (!ossos.has(o)) nao(`pesos[${v}] tem o osso '${o}', que o esqueleto não tem`); if (!Number.isFinite(x) || x <= 0) nao(`pesos[${v}] tem ${x} no osso '${o}', e o peso é um número maior que zero`); soma += x; }
    if (Math.abs(soma - 1) > 1e-6) nao(`pesos[${v}] soma ${soma}, e precisa somar 1`);
  });
  if (m.normais !== undefined) {
    if (!Array.isArray(m.normais)) nao("'normais' não é uma lista"); if (m.normais.length !== m.faces.length) nao(`'normais' tem ${m.normais.length} itens para ${m.faces.length} faces`);
    const unidade = (n) => Array.isArray(n) && n.length === 3 && n.every(Number.isFinite) && Math.abs(Math.hypot(...n) - 1) < 1e-3; let contra = 0;
    m.normais.forEach((c, i) => {
      if (!Array.isArray(c) || c.length !== 3 || !c.every(unidade)) nao(`normais[${i}] é ${JSON.stringify(c)}, e são três vetores de comprimento 1, um por canto da face`);
      const [a, b, d] = m.faces[i].map((v) => m.vertices[v]), u = b.map((x, e) => x - a[e]), w = d.map((x, e) => x - a[e]), f = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      contra += c.filter((n) => n[0] * f[0] + n[1] * f[1] + n[2] * f[2] < 0).length;
    });
    /* na dobra funda alguns cantos olham contra a face; acima disto a lista está virada ou é de outra malha */
    if (contra > CONTRA_A_FACE * 3 * m.faces.length) nao(`'normais' tem ${contra} de ${3 * m.faces.length} cantos apontando contra a face, e o limite é ${100 * CONTRA_A_FACE}%`);
  }
  m.aneis.forEach((a, i) => { if (!Array.isArray(a?.vs) || !a.vs.every(indice)) nao(`aneis[${i}].vs não é uma lista de índices de vértice`); });
}

const distancia = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/* a distância de cada ponto de `de` à pele de `ate`; o ponto que é vértice dela está a zero, sem a conta */
function atePele(pontos, ate) {
  const chave = (p) => p.join(); const tem = new Set(ate.faces.flat().map((v) => chave(ate.vertices[v])));
  const tris = ate.faces.map((f) => { const t = f.map((v) => ate.vertices[v]); return { t, min: [0, 1, 2].map((e) => Math.min(t[0][e], t[1][e], t[2][e])), max: [0, 1, 2].map((e) => Math.max(t[0][e], t[1][e], t[2][e])) }; });
  return pontos.map((p) => {
    if (tem.has(chave(p))) return 0; let perto = Infinity;
    for (const { t, min, max } of tris) { let q = 0; for (let e = 0; e < 3; e += 1) { const d = Math.max(min[e] - p[e], p[e] - max[e], 0); q += d * d; } if (q < perto * perto) perto = Math.min(perto, atePlaca(p, t)); }
    return perto;
  });
}

/**
 * Quanto a forma parada de `b` se deslocou da de `a`. Com os mesmos triângulos, ponto a ponto, e o deslocamento ao longo da pele conta. Com outros, é a distância
 * dos vértices e dos centros das faces de cada uma à pele da outra, nos dois sentidos. `onde` diz, por osso, o maior deslocamento, quantos pontos e a posição do maior em `b`.
 */
export function deslocamentoDaForma(a, b, esqueleto) {
  const mesmos = a.vertices.length === b.vertices.length && JSON.stringify(a.faces) === JSON.stringify(b.faces); const itens = [];
  if (mesmos) { const dono = donosDosPontos(b, esqueleto); b.vertices.forEach((p, v) => itens.push({ d: distancia(a.vertices[v], p), osso: dono[v], em: p })); } else {
    for (const [m, outra] of [[b, a], [a, b]]) {
      const dono = donosDosPontos(m, esqueleto), ossoDaFace = ossosDasFaces(m, esqueleto);
      const centros = m.faces.map((f) => [0, 1, 2].map((e) => (m.vertices[f[0]][e] + m.vertices[f[1]][e] + m.vertices[f[2]][e]) / 3));
      const pontos = [...m.vertices, ...centros], donos = [...dono, ...ossoDaFace]; atePele(pontos, outra).forEach((d, i) => itens.push({ d, osso: donos[i], em: pontos[i] }));
    }
  }
  const onde = new Map(); let maior = 0, movidos = 0;
  for (const x of itens) { if (x.d <= TOLERA_MM) continue; movidos += 1; maior = Math.max(maior, x.d); const o = onde.get(x.osso) ?? { osso: x.osso, maior: 0, pontos: 0, em: null }; o.pontos += 1; if (x.d > o.maior) Object.assign(o, { maior: x.d, em: x.em.map(Math.round) }); onde.set(x.osso, o); }
  return { porPonto: mesmos, maior, pontos: movidos, de: itens.length, onde: [...onde.values()].sort((x, y) => y.maior - x.maior || (x.osso < y.osso ? -1 : 1)) };
}

/**
 * O pior valor de cada medida em cada movimento: `{ movimento: { 'junta braco.E': { volume: [valor, instante, onde] } } }`. Os movimentos são `{ id, quadros, postura(t) }`.
 * Só entra o que está pior que o neutro; `onde`, na dobra e na largura, é a fração do comprimento do osso.
 */
export function medirNoMovimento(malha, prep, movimentos) {
  const juntas = juntasDaMalha(malha, prep.esqueleto), manga = mangaDaMalha(malha, prep), comprimentos = comprimentosDaMalha(malha, prep.esqueleto), donos = ossosDasFaces(malha, prep.esqueleto);
  const emRepouso = new Set(facesCruzadas(malha.vertices, malha.faces).map(String));
  return Object.fromEntries(movimentos.map(({ id, quadros, postura }) => {
    const lugares = {};
    const poe = (lugar, medida, v, t, onde = null) => {
      if (v === null || v === undefined || !Number.isFinite(v)) return; const M = MEDIDAS[medida], o = lugares[lugar] ?? {}; if ((v - (o[medida]?.[0] ?? M.neutro)) * M.sentido <= 0) return;
      o[medida] = [v, t, onde]; lugares[lugar] = o;
    };
    /* quantas faces ou pares tocam cada osso neste quadro */
    const conta = (medida, itens, t) => { const n = new Map(); for (const ossos of itens) for (const o of new Set(ossos)) n.set(o, (n.get(o) ?? 0) + 1); for (const [o, x] of n) poe(`osso ${o}`, medida, x, t); };
    for (const t of quadros) {
      const q = postura(t), r = medirPostura(malha, prep, q, juntas, { cruzamento: false }), D = r.vertices;
      for (const j of r.juntas) for (const k of ['volume', 'secao', 'cintura']) poe(`junta ${j.osso}`, k, j[k], t);
      for (const [lado, largura] of Object.entries(larguraDaManga(manga, prep, q, D))) poe(`junta braco.${lado}`, 'manga', largura, t);
      poe('junta pescoco', 'esticao', r.esticao, t);
      for (const c of medirComprimentos(comprimentos, prep, q, D)) { poe(`osso ${c.osso}`, 'dobra', c.dobra, t, c.ondeDobra); poe(`osso ${c.osso}`, 'largura', c.largura, t, c.ondeLargura); }
      conta('viradas', r.virados.map((i) => [donos[i]]), t);
      conta('cruzadas', facesCruzadas(D, malha.faces).filter((p) => !emRepouso.has(String(p))).map(([x, y]) => [donos[x], donos[y]]), t);
    }
    return [id, lugares];
  }));
}

/**
 * As medidas da forma parada, no formato de `medirNoMovimento` para um movimento só: `{ lugar: { medida: [valor, null, null] } }`. `detalhe` (`perto` ou `longe`) diz o teto
 * de triângulos. Entra o valor inteiro, mesmo dentro do limite: quem compara quer ver o que piorou antes de virar recusa.
 */
export function medirParado(malha, esqueleto, detalhe) {
  const lugares = {};
  const poe = (lugar, medida, v) => { const o = lugares[lugar] ?? {}; if (v > (o[medida]?.[0] ?? MEDIDAS[medida].neutro)) { o[medida] = [v, null, null]; lugares[lugar] = o; } };
  for (const j of juntasSemDivisao(malha, esqueleto)) poe(`junta ${j.osso}`, j.semPeso ? 'semPeso' : 'semDivisao', 1);
  /* o ponto que salta é um só, o pior da malha, e o osso dele pode trocar de uma versão para a outra */
  poe('malha inteira', 'salto', pontoSaliente(malha, esqueleto)?.salto ?? 0);
  const { ilhas, soltos } = pesoSolto(malha, esqueleto);
  for (const i of ilhas) poe(`osso ${i.osso}`, i.longe > LIMITES_DO_OSSO.longe ? 'ilhaLonge' : 'ilha', i.alto);
  for (const s of soltos) poe(`osso ${s.osso}`, 'solto', s.peso);
  for (const m of medirRepouso(comprimentosDaMalha(malha, esqueleto))) { poe(`osso ${m.osso}`, 'aperto', m.aperto); poe(`osso ${m.osso}`, 'desigual', m.desigual); }
  const { triangulos, ossos } = medirTamanho(malha, detalhe);
  poe('malha inteira', 'triangulosAMais', triangulos - TETOS_DO_CORPO.triangulos[detalhe]); poe('malha inteira', 'ossosPorPonto', ossos);
  poe('malha inteira', 'pontosDeMaisOssos', malha.pesos.filter((p) => p.size > TETOS_DO_CORPO.ossosPorVertice).length);
  return lugares;
}

/** O que mudou de `A` para `B`, duas tabelas de `medirNoMovimento`, da maior mudança para a menor. */
export function mudancasNoMovimento(A, B) {
  const mudancas = [];
  for (const movimento of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const a = A[movimento] ?? {}, b = B[movimento] ?? {};
    for (const lugar of new Set([...Object.keys(a), ...Object.keys(b)])) {
      for (const medida of new Set([...Object.keys(a[lugar] ?? {}), ...Object.keys(b[lugar] ?? {})])) {
        const M = MEDIDAS[medida], x = a[lugar]?.[medida], y = b[lugar]?.[medida], antes = x?.[0] ?? M.neutro, depois = y?.[0] ?? M.neutro; if (Math.abs(depois - antes) <= M.tolera + 1e-9) continue;
        const piora = (depois - antes) * M.sentido > 0, [, t, onde] = (piora ? y : x); mudancas.push({ movimento, lugar, medida, antes, depois, t, onde, piora, peso: Math.abs(depois - antes) / M.escala });
      }
    }
  }
  return mudancas.sort((x, y) => y.peso - x.peso || `${x.movimento} ${x.lugar} ${x.medida}`.localeCompare(`${y.movimento} ${y.lugar} ${y.medida}`));
}

/**
 * O quanto a pele de `b` anda diferente da de `a`, por osso, para malhas com os mesmos triângulos (`porPonto` de `deslocamentoDaForma`): a maior distância, em milímetro, entre o mesmo ponto das duas na mesma
 * postura, menos a que já há em repouso. Pega o peso mexido que nenhuma medida acusa. Não diz se é melhor nem pior.
 */
export function peleEmMovimento(a, b, prep, movimentos) {
  if (a.vertices.length !== b.vertices.length || JSON.stringify(a.faces) !== JSON.stringify(b.faces)) return null;
  const dono = donosDosPontos(b, prep.esqueleto), parado = a.vertices.map((p, v) => [0, 1, 2].map((e) => b.vertices[v][e] - p[e])), onde = new Map();
  for (const { id, quadros, postura } of movimentos) {
    for (const t of quadros) {
      const q = postura(t), A = deformar(a, prep, q), B = deformar(b, prep, q);
      for (let v = 0; v < A.length; v += 1) {
        /* a distância menos o deslocamento parado em tamanho, que não depende de como o osso girou */
        const mm = Math.abs(distancia(A[v], B[v]) - Math.hypot(...parado[v])); if (mm <= TOLERA_MM || mm <= (onde.get(dono[v])?.mm ?? 0)) continue; onde.set(dono[v], { osso: dono[v], mm, movimento: id, t });
      }
    }
  }
  return [...onde.values()].sort((x, y) => y.mm - x.mm || (x.osso < y.osso ? -1 : 1));
}
