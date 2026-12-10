/* jogo-mesa-n2 — mesa de madeira clara com duas cadeiras de encosto (nível 2, rascunho, estilo v2).
 * Pegada 1.200 por 800 mm contendo as cadeiras (a mesa mesma tem 1.200 por 640 mm), origem no chão no centro, frente +z, y para cima. Tampo liso de raio 18 mm,
 * pernas de tubo e uma cadeira em cada lado comprido, de frente uma para a outra, com encosto e assento de madeira. */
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
  tampo_larg: 1200, tampo_prof: 640, tampo_alt: 40, tampo_y: 700, tampo_raio: 18,
  perna_raio: 30, perna_x: 540, perna_z: 260,
  cad_larg: 380, cad_prof: 360, cad_z: 215, cad_assento_y: 410, cad_assento_alt: 40, cad_raio: 16,
  cad_encosto_alt: 380, cad_encosto_esp: 30, cad_encosto_larg: 350, cad_perna_raio: 18, cad_perna_x: 160,
};
const NOME = 'jogo-mesa-n2';
const DESC = 'mesa de madeira clara de tampo liso com duas cadeiras de encosto, uma em cada lado comprido';
const ORIGEM = 'chão, no centro da pegada de 1.200 por 800 mm; y para cima';
const OBJETO = 'mesa de madeira clara com duas cadeiras, em pegada de 1.200 por 800 mm, 740 mm de altura de tampo e cadeiras de 830 mm';
const ALTURA = 830;
const CRITERIOS = ['pegada maior que 1.200 por 800 mm', 'cores fora da paleta v2', 'banquinho sem encosto', 'mais ou menos de duas cadeiras', 'quina viva à vista'];
const MATS = [['madeira-clara', '#C49A72'], ['madeira', '#966A4A']];
const PARTES = [
  { nome: 'tampo', forma: 'tampo liso de 1.200 por 640 por 40 mm, raio 18', tecnica: 'cubo com arredondarAresta' },
  { nome: 'perna', forma: 'quatro pernas de tubo da mesa', tecnica: 'friso circulo' },
  { nome: 'assento', forma: 'dois assentos de madeira', tecnica: 'cubo com arredondarAresta' },
  { nome: 'encosto', forma: 'dois encostos de madeira nos lados de fora', tecnica: 'cubo com arredondarAresta' },
  { nome: 'perna-cadeira', forma: 'quatro pernas de tubo por cadeira', tecnica: 'friso circulo' },
];

function desenhar(T, h) {
  h.bloco('tampo', 'madeira-clara', T.tampo_larg, T.tampo_alt, T.tampo_prof, 0, T.tampo_y, 0, T.tampo_raio, { modo: 'semBase' });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    h.tubo('perna', 'madeira-clara', [[sx * T.perna_x, 0, sz * T.perna_z], [sx * T.perna_x, T.tampo_y + 6, sz * T.perna_z]], T.perna_raio, 2);
  }
  for (const sz of [-1, 1]) {
    const zc = sz * T.cad_z;
    const zFora = sz * (T.cad_z + T.cad_prof / 2);
    h.bloco('assento', 'madeira', T.cad_larg, T.cad_assento_alt, T.cad_prof, 0, T.cad_assento_y, zc, T.cad_raio, { modo: 'semBase' });
    h.bloco('encosto', 'madeira', T.cad_encosto_larg, T.cad_encosto_alt, T.cad_encosto_esp, 0, T.cad_assento_y + T.cad_assento_alt - 6, zFora - sz * T.cad_encosto_esp / 2, T.cad_raio, { modo: 'semBase' });
    for (const sx of [-1, 1]) for (const f of [0.12, 0.88]) {
      const z = sz * (T.cad_z - T.cad_prof / 2 + 0) + sz * (f * T.cad_prof) * 1;
      h.tubo('perna-cadeira', 'madeira', [[sx * T.cad_perna_x, 0, z], [sx * T.cad_perna_x, T.cad_assento_y + 6, z]], T.cad_perna_raio, 1);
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
