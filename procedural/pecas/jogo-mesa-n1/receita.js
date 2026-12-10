/* jogo-mesa-n1 — mesa de madeira gasta com dois banquinhos de três pernas, um no lado da frente e outro na ponta +x (nível 1, rascunho, estilo v2).
 * Pegada 1.200 por 800 mm contendo os banquinhos (a mesa mesma tem 1.000 por 580 mm), origem no chão no centro, frente +z (lado dos banquinhos), y para cima.
 * Tampo de três tábuas de tons e alturas um pouco diferentes, pernas de tubo e banquinhos baixos. */
const m = (mm) => mm / 1000;
const CIMA = [0, 1, 0];
const BAIXO = [0, -1, 0];
const FRENTE = [0, 0, 1];
const TRAS = [0, 0, -1];
const TOPO = (r) => [[CIMA, 'x', 'max'], [CIMA, 'x', 'min'], [CIMA, 'z', 'max'], [CIMA, 'z', 'min']].map((a) => [...a, r]);
const VERT = (r) => [[FRENTE, 'x', 'max'], [FRENTE, 'x', 'min'], [TRAS, 'x', 'max'], [TRAS, 'x', 'min']].map((a) => [...a, r]);
const BASE = (r) => [[BAIXO, 'x', 'max'], [BAIXO, 'x', 'min'], [BAIXO, 'z', 'max'], [BAIXO, 'z', 'min']].map((a) => [...a, r]);
const MODOS = { todas: (r) => [...VERT(r), ...TOPO(r), ...BASE(r)], semBase: (r) => [...VERT(r), ...TOPO(r)], topo: TOPO, vert: VERT };

/* Monta os passos de uma peça pelos auxiliares: bloco (cubo de arestas arredondadas, y0 = face de baixo, x e z = centro), tubo (friso de seção redonda)
 * e cil (revolução). Tudo em milímetro; a conversão para metro fica aqui. */
function construir(T) {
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
  larg: 1200, prof: 800,
  tampo_larg: 1000, tabua_prof: 188, tabua_vao: 8, tabua_alt: 40, tabua_raio: 10, tampo_y: 700,
  perna_raio: 30, perna_x: 440, perna_z: 240,
  banco_raio: 108, banco_alt: 32, banco_y: 400, banco_x: 150, banco_z: 288, banco_ponta_x: 484, banco_perna_raio: 16, banco_perna_r0: 70, banco_perna_r1: 98,
};
const NOME = 'jogo-mesa-n1';
const DESC = 'mesa de madeira gasta de tampo em três tábuas com dois banquinhos de três pernas';
const ORIGEM = 'chão, no centro da pegada de 1.200 por 800 mm; y para cima';
const OBJETO = 'mesa de madeira gasta com dois banquinhos, em pegada de 1.200 por 800 mm, 740 mm de altura de tampo';
const ALTURA = 740;
const CRITERIOS = ['pegada maior que 1.200 por 800 mm', 'cores fora da paleta v2', 'cadeiras com encosto', 'quina viva à vista'];
const MATS = [['madeira', '#966A4A'], ['madeira-escura', '#634632']];
const PARTES = [
  { nome: 'tabua', forma: 'três tábuas do tampo, de tons e alturas um pouco diferentes', tecnica: 'cubo com arredondarAresta' },
  { nome: 'perna', forma: 'quatro pernas de tubo da mesa', tecnica: 'friso circulo' },
  { nome: 'assento', forma: 'dois assentos redondos de banquinho', tecnica: 'lathe' },
  { nome: 'perna-banco', forma: 'três pernas inclinadas por banquinho', tecnica: 'friso circulo' },
];

function desenhar(T, h) {
  const alturas = [0, 4, -3];
  const mats = ['madeira', 'madeira-escura', 'madeira'];
  [-1, 0, 1].forEach((k, i) => {
    h.bloco('tabua', mats[i], T.tampo_larg, T.tabua_alt, T.tabua_prof, 0, T.tampo_y + alturas[i], k * (T.tabua_prof + T.tabua_vao), T.tabua_raio, { modo: 'semBase' });
  });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    h.tubo('perna', 'madeira-escura', [[sx * T.perna_x, 0, sz * T.perna_z], [sx * T.perna_x, T.tampo_y + 6, sz * T.perna_z]], T.perna_raio, 2);
  }
  for (const [cx, cz] of [[-T.banco_x, T.banco_z], [T.banco_ponta_x, 0]]) {
    h.cil('assento', 'madeira', [[0, 0], [T.banco_raio, 0], [T.banco_raio, T.banco_alt - 10], [T.banco_raio - 12, T.banco_alt], [0, T.banco_alt]], 10, [cx, T.banco_y, cz]);
    for (const g of [90, 210, 330]) {
      const a = (g * Math.PI) / 180;
      h.tubo('perna-banco', 'madeira-escura', [[cx + T.banco_perna_r0 * Math.cos(a), T.banco_y + 4, cz + T.banco_perna_r0 * Math.sin(a)], [cx + T.banco_perna_r1 * Math.cos(a), 0, cz + T.banco_perna_r1 * Math.sin(a)]], T.banco_perna_raio, 1);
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
  PLANO: { categoria: 'moveis', objeto: OBJETO, referencias: ['referencias/alvo.md'], escala: { medida: 'altura total', milimetros: ALTURA }, partes: PARTES, criteriosDeReprovacao: CRITERIOS },
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
