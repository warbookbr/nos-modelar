/* jogo-mesa-n3 — mesa de tampo claro com quatro cadeiras estofadas (nível 3, rascunho, estilo v2, sem virar luxo).
 * Pegada 1.200 por 800 mm contendo as quatro cadeiras (duas em cada lado comprido, de frente), origem no chão no centro, frente +z, y para cima. Tampo branco-quente
 * sobre cinta de madeira e pernas de tubo; cadeiras com assento e encosto estofados em azul, pernas de madeira, encosto de 850 mm. */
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
  larg: 1200, prof: 800,
  tampo_larg: 1200, tampo_prof: 640, tampo_alt: 36, tampo_y: 704, tampo_raio: 16,
  cinta_larg: 980, cinta_prof: 520, cinta_alt: 70,
  perna_raio: 28, perna_x: 520, perna_z: 250,
  cad_x: 230, cad_larg: 380, cad_prof: 350, cad_z: 220, cad_assento_y: 380, cad_assento_alt: 56, cad_raio: 22,
  cad_encosto_alt: 420, cad_encosto_esp: 50, cad_encosto_larg: 360, cad_perna_raio: 16, cad_perna_x: 150,
};
const NOME = 'jogo-mesa-n3';
const DESC = 'mesa de tampo claro sobre cinta de madeira com quatro cadeiras estofadas em azul, duas de cada lado';
const ORIGEM = 'chão, no centro da pegada de 1.440 por 960 mm; y para cima';
const OBJETO = 'mesa de tampo claro com quatro cadeiras estofadas, em pegada de 1.440 por 960 mm, 740 mm de altura de tampo e cadeiras de 860 mm';
const ALTURA = 860;
const CRITERIOS = ['pegada maior que 1.440 por 960 mm', 'cores fora da paleta v2', 'cadeira sem estofado', 'menos de quatro cadeiras', 'quina viva à vista'];
const MATS = [['branco-quente', '#F5F2EB'], ['madeira', '#966A4A'], ['madeira-clara', '#C49A72'], ['azul', '#3D6FC4']];
const PARTES = [
  { nome: 'tampo', forma: 'tampo claro de 1.200 por 640 por 36 mm, raio 16', tecnica: 'cubo com arredondarAresta' },
  { nome: 'cinta', forma: 'cinta de madeira sob o tampo', tecnica: 'cubo com arredondarAresta' },
  { nome: 'perna', forma: 'quatro pernas de tubo da mesa', tecnica: 'friso circulo' },
  { nome: 'assento', forma: 'quatro assentos estofados azuis', tecnica: 'cubo com arredondarAresta' },
  { nome: 'encosto', forma: 'quatro encostos estofados azuis, mais altos', tecnica: 'cubo com arredondarAresta' },
  { nome: 'perna-cadeira', forma: 'quatro pernas de tubo por cadeira', tecnica: 'friso circulo' },
];

function desenhar(T, h) {
  h.bloco('tampo', 'branco-quente', T.tampo_larg, T.tampo_alt, T.tampo_prof, 0, T.tampo_y, 0, T.tampo_raio, { modo: 'semBase' });
  h.bloco('cinta', 'madeira-clara', T.cinta_larg, T.cinta_alt + 6, T.cinta_prof, 0, T.tampo_y - T.cinta_alt, 0, 14, { modo: 'vert' });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    h.tubo('perna', 'madeira', [[sx * T.perna_x, 0, sz * T.perna_z], [sx * T.perna_x, T.tampo_y - T.cinta_alt + 30, sz * T.perna_z]], T.perna_raio, 1);
  }
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) {
    const cx = sx * T.cad_x;
    const zc = sz * T.cad_z;
    const zFora = sz * (T.cad_z + T.cad_prof / 2);
    h.bloco('assento', 'azul', T.cad_larg, T.cad_assento_alt, T.cad_prof, cx, T.cad_assento_y, zc, T.cad_raio, { modo: 'topo' });
    h.bloco('encosto', 'azul', T.cad_encosto_larg, T.cad_encosto_alt, T.cad_encosto_esp, cx, T.cad_assento_y + T.cad_assento_alt - 6, zFora - sz * T.cad_encosto_esp / 2, T.cad_raio, { modo: 'semBase' });
    for (const dx of [-1, 1]) for (const f of [0.12, 0.88]) {
      const z = sz * (T.cad_z - T.cad_prof / 2) + sz * (f * T.cad_prof);
      h.tubo('perna-cadeira', 'madeira', [[cx + dx * T.cad_perna_x, 0, z], [cx + dx * T.cad_perna_x, T.cad_assento_y + 6, z]], T.cad_perna_raio, 1);
    }
  }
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
