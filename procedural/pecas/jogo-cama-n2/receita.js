/* jogo-cama-n2 — cama de madeira clara com cabeceira, colchão, travesseiro e manta (nível 2, rascunho, estilo v2).
 * Mesma pegada, origem e frente das jogo-cama-n1 e n3 (1.400 por 2.000 mm, cabeceira em -z). Quadro de madeira sobre quatro pés, cabeceira alta de 950 mm,
 * colchão creme, travesseiro largo e manta azul com a dobra em azul escuro. */
/* Escala do mobiliário do jogo: as medidas da TABELA e do texto abaixo são as do projeto, em mm; TABELA.escala (1,2) as leva ao tamanho final na conversão para metro, que fica só aqui. */
let K = 1.2;
const m = (mm) => (mm * K) / 1000;
const CIMA = [0, 1, 0];
const BAIXO = [0, -1, 0];
const FRENTE = [0, 0, 1];
const TRAS = [0, 0, -1];
const TOPO = (r) => [[CIMA, 'x', 'max'], [CIMA, 'x', 'min'], [CIMA, 'z', 'max'], [CIMA, 'z', 'min']].map((a) => [...a, r]);
const VERT = (r) => [[FRENTE, 'x', 'max'], [FRENTE, 'x', 'min'], [TRAS, 'x', 'max'], [TRAS, 'x', 'min']].map((a) => [...a, r]);
const BASE = (r) => [[BAIXO, 'x', 'max'], [BAIXO, 'x', 'min'], [BAIXO, 'z', 'max'], [BAIXO, 'z', 'min']].map((a) => [...a, r]);
const MODOS = { todas: (r) => [...VERT(r), ...TOPO(r), ...BASE(r)], semBase: (r) => [...VERT(r), ...TOPO(r)], topo: TOPO, vert: VERT };


/* gaiola de uma caixa de cantos arredondados (raio r, pn painéis por quina, 2 ou 4): a malha já é o sólido final (subdivisao de nível 0), as faces ficam planas e só as quinas
 * curvam. Cada vértice é o ponto de uma grade de estações por eixo levado à caixa interna por clamp mais r vezes a direção que sobra. Centro e meias medidas em mm. */
function gaiolaDaCaixa(cx, cy, cz, a, b, c, r, pn) {
  const estacoes = (H) => { const n = H - r; return pn === 4 ? [-H, -(n + r * Math.tan(Math.PI / 8)), -n, n, n + r * Math.tan(Math.PI / 8), H] : [-H, -n, n, H]; };
  const E = [estacoes(a), estacoes(b), estacoes(c)];
  const N = E[0].length - 1;
  const nucleo = [a - r, b - r, c - r];
  const vertices = [];
  const idx = new Map();
  const v = (i, j, k) => {
    const chave = `${i},${j},${k}`;
    if (!idx.has(chave)) {
      const p = [E[0][i], E[1][j], E[2][k]];
      const q = p.map((x, e) => Math.max(-nucleo[e], Math.min(nucleo[e], x)));
      const d = p.map((x, e) => x - q[e]);
      const len = Math.hypot(...d);
      const w = len > 1e-9 ? d.map((x) => (x / len) * r) : d;
      idx.set(chave, vertices.length);
      vertices.push([m(cx + q[0] + w[0]), m(cy + q[1] + w[1]), m(cz + q[2] + w[2])]);
    }
    return idx.get(chave);
  };
  const faces = [];
  const idxs = (eixo, s, p, q) => { const t = [0, 0, 0]; t[eixo] = s > 0 ? N : 0; t[(eixo + 1) % 3] = p; t[(eixo + 2) % 3] = q; return v(t[0], t[1], t[2]); };
  for (let eixo = 0; eixo < 3; eixo++) {
    for (const s of [-1, 1]) {
      for (let p = 0; p < N; p++) {
        for (let q = 0; q < N; q++) {
          const quad = [idxs(eixo, s, p, q), idxs(eixo, s, p + 1, q), idxs(eixo, s, p + 1, q + 1), idxs(eixo, s, p, q + 1)];
          const P = quad.map((i) => vertices[i]);
          const u = [0, 1, 2].map((e) => P[1][e] - P[0][e]);
          const w = [0, 1, 2].map((e) => P[3][e] - P[0][e]);
          const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
          faces.push(n[eixo] * s > 0 ? quad : [...quad].reverse());
        }
      }
    }
  }
  return { vertices, faces };
}

/* Monta os passos de uma peça pelos auxiliares: bloco (cubo de arestas arredondadas, y0 = face de baixo, x e z = centro), tubo (friso de seção redonda)
 * e cil (revolução). Tudo em milímetro; a conversão para metro fica aqui. */
function construir(T) {
  K = T.escala ?? 1;
  const passos = [];
  const aliases = [];
  let id = 0;
  const h = {
    bloco(nome, mat, larg, alt, prof, x, y0, z, raio, { modo = 'semBase', paineis = 2, liso = 50, rot = [] } = {}) {
      const i = ++id;
      raio = Math.min(raio, Math.floor(0.38 * Math.min(larg, alt, prof)));
      const arestas = raio > 0 ? MODOS[modo](raio) : [];
      passos.push(['cubo', { origemId: i, larg: m(larg), alt: m(alt), prof: m(prof), em: [m(x), m(y0), m(z)] }]);
      arestas.forEach(([dir, eixo, lado, r], k) => {
        passos.push(['arredondarAresta', { origemId: 1000 * i + k, raio: m(r), paineis, sel: { origem: { op: 'cubo', id: i }, onde: { alvo: 'aresta', normal: { dir, ate: 5 }, extremo: { eixo, lado } } } }]);
      });
      const arr = arestas.map((_, k) => ({ origem: { op: 'arredondarAresta', id: 1000 * i + k } }));
      aliases.push([`b${i}Todo`, { unir: [{ origem: { op: 'cubo', id: i } }, ...arr] }]);
      if (arr.length) aliases.push([`b${i}Arr`, { unir: arr }]);
      passos.push(['parte', { nome, sel: { alias: `b${i}Todo` } }]);
      passos.push(['material', { sel: { alias: `b${i}Todo` }, usa: mat }]);
      if (arr.length) passos.push(['liso', { angulo: liso, sel: { alias: `b${i}Arr` } }]);
      for (const r of rot) passos.push(['rotaciona', { eixo: r.eixo, graus: r.graus, pivo: r.pivo.map(m), sel: { alias: `b${i}Todo` } }]);
    },
    /* caixa de cantos arredondados por gaiola de raio exato e subdivisão de nível 0 (faces planas); r em mm, pn painéis por quina (2 ou 4); rot como em bloco */
    caixa(nome, mat, larg, alt, prof, x, y0, z, r, { pn = 2, liso = 50, rot = [] } = {}) {
      const i = ++id;
      r = Math.min(r, Math.floor(0.45 * Math.min(larg, alt, prof)));
      const g = gaiolaDaCaixa(x, y0 + alt / 2, z, larg / 2, alt / 2, prof / 2, r, pn);
      const sel = { origem: { op: 'subdivisao', id: i } };
      passos.push(['subdivisao', { origemId: i, vertices: g.vertices, faces: g.faces, niveis: 0, liso }]);
      passos.push(['parte', { nome, sel }], ['material', { sel, usa: mat }]);
      for (const r2 of rot) passos.push(['rotaciona', { eixo: r2.eixo, graus: r2.graus, pivo: r2.pivo.map(m), sel }]);
    },
    /* tubo de seção redonda ao longo de uma polilinha em mm */
    tubo(nome, mat, pontos, raio, arco = 2) {
      const i = ++id;
      const sel = { origem: { op: 'friso', id: i } };
      passos.push(['friso', { origemId: i, linha: { nome: `${nome}-${i}`, pontos: pontos.map((p) => p.map(m)) }, normal: [0.31, 0.52, 0.79], perfil: { circulo: { raio: m(raio) } }, segmentosArco: arco }]);
      passos.push(['parte', { nome, sel, material: mat }], ['liso', { angulo: 60, sel }]);
    },
    /* sólido de revolução: perfil [raio, posição no eixo (, concordância)] em mm, eixo 'y' ou 'z', centro em mm */
    cil(nome, mat, perfil, lados, centro, { eixo = 'y', arco = 1, liso = 55 } = {}) {
      const i = ++id;
      const sel = { origem: { op: 'lathe', id: i } };
      passos.push(['lathe', { origemId: i, perfil: perfil.map(([r, y, c]) => (c ? [m(r), m(y), m(c)] : [m(r), m(y)])), lados, segmentosArco: arco, eixo, em: centro.map(m) }]);
      passos.push(['parte', { nome, sel, material: mat }], ['liso', { angulo: liso, sel }]);
    },
  };
  desenhar(T, h);
  return { passos, aliases };
}
export const TABELA = {
  escala: 1.2,
  larg: 1400, prof: 2000,
  pe_alt: 100, pe_raio: 40, pe_x: 640,
  quadro_alt: 200, quadro_raio: 30, quadro_esp_cab: 50,
  cab_topo: 950, cab_raio: 40,
  colchao_larg: 1330, colchao_alt: 190, colchao_raio: 60,
  travesseiro_larg: 620, travesseiro_alt: 120, travesseiro_prof: 360, travesseiro_raio: 50,
  manta_larg: 1380, manta_alt: 56, manta_prof: 1020, manta_raio: 24,
  dobra_alt: 76, dobra_prof: 180,
};
const NOME = 'jogo-cama-n2';
const DESC = 'cama de madeira clara com cabeceira alta, quadro sobre pés, colchão creme, travesseiro e manta azul dobrada';
const ORIGEM = 'chão, no centro da pegada de 1.680 por 2.400 mm; y para cima';
const OBJETO = 'cama de madeira clara de 1.680 por 2.400 mm de pegada com cabeceira de 950 mm, colchão, um travesseiro e manta azul';
const ALTURA = 950;
const CRITERIOS = ['pegada diferente de 1.680 por 2.400 mm', 'cores fora da paleta v2', 'sem cabeceira', 'cabeceira estofada', 'quina viva à vista'];
const MATS = [['madeira-clara', '#C49A72'], ['madeira', '#966A4A'], ['creme', '#E9E0CE'], ['branco-quente', '#F5F2EB'], ['azul', '#3D6FC4'], ['azul-escuro', '#2E4C80']];
const PARTES = [
  { nome: 'pe', forma: 'quatro pés cônicos de 100 mm', tecnica: 'lathe' },
  { nome: 'quadro', forma: 'quadro de madeira clara de 200 mm', tecnica: 'cubo com arredondarAresta' },
  { nome: 'cabeceira', forma: 'cabeceira alta de madeira, 950 mm no total', tecnica: 'cubo com arredondarAresta' },
  { nome: 'colchao', forma: 'colchão creme de 190 mm', tecnica: 'cubo com arredondarAresta' },
  { nome: 'travesseiro', forma: 'travesseiro largo junto da cabeceira', tecnica: 'cubo com arredondarAresta' },
  { nome: 'manta', forma: 'manta azul sobre a metade dos pés', tecnica: 'cubo com arredondarAresta' },
  { nome: 'dobra', forma: 'dobra da manta em azul escuro', tecnica: 'cubo com arredondarAresta' },
];

function desenhar(T, h) {
  const zTras = -T.prof / 2;
  const zFrente = T.prof / 2;
  const compQuadro = T.prof - T.quadro_esp_cab;
  const zQuadro = (zTras + T.quadro_esp_cab + zFrente) / 2;
  for (const sx of [-1, 1]) for (const z of [zTras + 60, zFrente - 60]) {
    h.cil('pe', 'madeira', [[0, 0], [T.pe_raio, 0], [T.pe_raio - 8, T.pe_alt + 6], [0, T.pe_alt + 6]], 6, [sx * T.pe_x, 0, z]);
  }
  h.caixa('quadro', 'madeira-clara', T.larg, T.quadro_alt, compQuadro, 0, T.pe_alt, zQuadro, T.quadro_raio, { modo: 'todas' });
  h.bloco('cabeceira', 'madeira-clara', T.larg, T.cab_topo - T.pe_alt, T.quadro_esp_cab, 0, T.pe_alt, zTras + T.quadro_esp_cab / 2, T.cab_raio);
  const yColchao = T.pe_alt + T.quadro_alt - 4;
  const compColchao = compQuadro - 40;
  const zColchao = zTras + T.quadro_esp_cab + 12 + compColchao / 2;
  h.caixa('colchao', 'creme', T.colchao_larg, T.colchao_alt, compColchao, 0, yColchao, zColchao, T.colchao_raio);
  const yTopo = yColchao + T.colchao_alt;
  h.caixa('travesseiro', 'branco-quente', T.travesseiro_larg, T.travesseiro_alt, T.travesseiro_prof, 0, yTopo - 6, zTras + T.quadro_esp_cab + 12 + 60 + T.travesseiro_prof / 2, T.travesseiro_raio);
  const zManta = zFrente - 30 - T.manta_prof / 2;
  h.caixa('manta', 'azul', T.manta_larg, T.manta_alt, T.manta_prof, 0, yTopo - 6, zManta, T.manta_raio);
  h.bloco('dobra', 'azul-escuro', T.manta_larg + 6, T.dobra_alt, T.dobra_prof, 0, yTopo - 6 + T.manta_alt - 20, zManta - T.manta_prof / 2 + T.dobra_prof / 2, T.manta_raio);
}

export const ALIASES = construir(TABELA).aliases;
export function gerarPassos(T) { return construir(T).passos; }

const receita = {
  meta: { nome: NOME, desc: DESC },
  PARAMS: TABELA,
  MATERIAIS: Object.fromEntries(MATS.map(([n, cor]) => [n, { tipo: 'liso', cor }])),
  ALIASES,
  TOPO: { origem: ORIGEM, frenteDaPeca: '+z' },
  PLANO: { categoria: 'moveis', objeto: OBJETO, referencias: ['referencias/alvo.md'], escala: { medida: 'altura total', milimetros: Math.round(ALTURA * 1.2) }, partes: PARTES, criteriosDeReprovacao: CRITERIOS },
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
