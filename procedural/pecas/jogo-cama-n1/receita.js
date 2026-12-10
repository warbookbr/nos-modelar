/* jogo-cama-n1 — cama inicial do jogo: colchão fino sobre estrado baixo de madeira escura, lençol amassado e tábua simples de cabeceira (nível 1, rascunho, estilo v2).
 * Pegada 1.400 por 2.000 mm, cabeceira em -z, origem no chão no centro da pegada, frente (pé da cama) +z, y para cima. Altura de 520 mm na tábua. */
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
  larg: 1400, prof: 2000,
  tabua_esp: 40, tabua_alt: 520,
  estrado_alt: 170, estrado_raio: 24,
  colchao_larg: 1300, colchao_alt: 110, colchao_raio: 40, colchao_folga: 18,
  lencol_larg: 1250, lencol_alt: 26, lencol_prof: 1250, lencol_giro: 4,
  amassado_larg: 520, amassado_alt: 110, amassado_prof: 380, amassado_x: -250, amassado_z: 470,
  travesseiro_larg: 520, travesseiro_alt: 72, travesseiro_prof: 320,
};
const NOME = 'jogo-cama-n1';
const DESC = 'cama simples: colchão fino sobre estrado baixo de madeira escura, lençol amassado, travesseiro chato e tábua de cabeceira';
const ORIGEM = 'chão, no centro da pegada de 1.400 por 2.000 mm; y para cima';
const OBJETO = 'cama de solteiro-casal inicial de 1.400 por 2.000 mm de pegada, estrado baixo de madeira escura, colchão fino, lençol amassado e tábua simples de cabeceira';
const ALTURA = 520;
const CRITERIOS = ['pegada diferente de 1.400 por 2.000 mm', 'cores fora da paleta v2', 'cabeceira estofada ou cama alta', 'quina viva à vista'];
const MATS = [['madeira-escura', '#634632'], ['madeira', '#966A4A'], ['bege', '#D3C2A3'], ['creme', '#E9E0CE'], ['branco-quente', '#F5F2EB']];
const PARTES = [
  { nome: 'estrado', forma: 'estrado baixo de madeira escura de 170 mm', tecnica: 'cubo com arredondarAresta' },
  { nome: 'tabua', forma: 'tábua simples de cabeceira de 1.400 por 520 por 40 mm', tecnica: 'cubo com arredondarAresta' },
  { nome: 'colchao', forma: 'colchão fino de 110 mm', tecnica: 'cubo com arredondarAresta' },
  { nome: 'lencol', forma: 'lençol esticado de lado sobre o colchão', tecnica: 'cubo com arredondarAresta e rotaciona' },
  { nome: 'amassado', forma: 'volume de lençol amassado nos pés', tecnica: 'cubo com arredondarAresta e rotaciona' },
  { nome: 'travesseiro', forma: 'travesseiro chato junto da tábua', tecnica: 'cubo com arredondarAresta' },
];

function desenhar(T, h) {
  const zIni = -T.prof / 2 + T.tabua_esp;
  const zEstrado = (zIni + T.prof / 2) / 2;
  const compEstrado = T.prof - T.tabua_esp;
  h.bloco('tabua', 'madeira', T.larg, T.tabua_alt, T.tabua_esp, 0, 0, -T.prof / 2 + T.tabua_esp / 2, 16);
  h.bloco('estrado', 'madeira-escura', T.larg, T.estrado_alt, compEstrado, 0, 0, zEstrado, T.estrado_raio);
  const yColchao = T.estrado_alt - 4;
  const compColchao = compEstrado - 2 * T.colchao_folga;
  h.bloco('colchao', 'bege', T.colchao_larg, T.colchao_alt, compColchao, 0, yColchao, zEstrado, T.colchao_raio);
  const yTopo = yColchao + T.colchao_alt;
  h.bloco('lencol', 'branco-quente', T.lencol_larg, T.lencol_alt, T.lencol_prof, 0, yTopo - 6, zEstrado + 250, 12, { rot: [{ eixo: 'y', graus: T.lencol_giro, pivo: [0, yTopo, zEstrado + 250] }] });
  h.bloco('amassado', 'creme', T.amassado_larg, T.amassado_alt, T.amassado_prof, T.amassado_x, yTopo + T.lencol_alt - 12, T.amassado_z, 28, { rot: [{ eixo: 'y', graus: 22, pivo: [T.amassado_x, yTopo, T.amassado_z] }, { eixo: 'z', graus: 6, pivo: [T.amassado_x, yTopo + 30, T.amassado_z] }] });
  h.bloco('travesseiro', 'branco-quente', T.travesseiro_larg, T.travesseiro_alt, T.travesseiro_prof, 0, yTopo - 4, zIni + T.travesseiro_prof / 2 + 60, 30, { rot: [{ eixo: 'y', graus: -3, pivo: [0, yTopo, zIni + 220] }] });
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
