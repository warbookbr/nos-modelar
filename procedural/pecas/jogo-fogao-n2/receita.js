/* jogo-fogao-n2 — fogão branco limpo de 4 bocas com forno de vidro escuro, para o jogo (nível 2, rascunho, estilo v2).
 * Mesma pegada, origem e frente dos jogo-fogao-n1 e n3 (600 por 600 mm, altura 900 mm, frente +z). Corpo único de raio 40 mm sobre base recuada em sombra,
 * sem pés e sem resguardo, janela do forno em vidro escuro, puxador de tubo, painel com quatro botões e um visor azul. */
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
  larg: 600, prof: 600, corpo_prof: 540, corpo_z: -30,
  base_alt: 70, base_folga: 30,
  corpo_alt: 816, corpo_raio: 40,
  janela_larg: 460, janela_alt: 300, janela_y: 190, janela_raio: 14,
  puxador_raio: 14, puxador_semilarg: 215, puxador_y: 560, puxador_saida: 34,
  botao_raio: 22, botao_alt: 22, botao_x: 190, painel_y: 785,
  visor_larg: 110, visor_alt: 36,
  boca_raio: 62, boca_x: 140, boca_z1: -95, boca_z2: 95,
};
const NOME = 'jogo-fogao-n2';
const DESC = 'fogão branco limpo de 4 bocas com forno de vidro escuro, base recuada, puxador de tubo e visor azul';
const ORIGEM = 'chão, no centro da pegada de 600 por 600 mm; y para cima';
const OBJETO = 'fogão branco limpo de 4 bocas de 600 por 600 mm de pegada e 900 mm de altura, janela do forno de vidro escuro';
const ALTURA = 900;
const CRITERIOS = ['pegada diferente de 600 por 600 mm', 'cores fora da paleta v2', 'pés aparentes ou resguardo', 'quina viva à vista'];
const MATS = [['eletro-novo', '#EEF1F3'], ['eletro-novo-sombra', '#BEC7CF'], ['carvao', '#2C2B2D'], ['azul', '#3D6FC4']];
const PARTES = [
  { nome: 'base', forma: 'base recuada de 70 mm em sombra', tecnica: 'cubo com arredondarAresta' },
  { nome: 'corpo', forma: 'volume único de 600 por 816 por 600 mm, raio 40', tecnica: 'cubo com arredondarAresta' },
  { nome: 'janela', forma: 'vidro escuro do forno na frente', tecnica: 'cubo com arredondarAresta' },
  { nome: 'puxador', forma: 'tubo horizontal em U sobre a janela', tecnica: 'friso circulo' },
  { nome: 'botao', forma: 'quatro botões redondos de 44 mm', tecnica: 'lathe' },
  { nome: 'visor', forma: 'visor azul de 110 por 36 mm', tecnica: 'cubo com arredondarAresta' },
  { nome: 'boca', forma: 'quatro bocas em disco sobre o tampo', tecnica: 'lathe' },
];

function desenhar(T, h) {
  const zc = T.corpo_z;
  const zf = zc + T.corpo_prof / 2;
  const yTopo = T.base_alt + T.corpo_alt;
  h.bloco('base', 'eletro-novo-sombra', T.larg - 2 * T.base_folga, T.base_alt + 6, T.corpo_prof - 2 * T.base_folga, 0, 0, zc, 14, { modo: 'vert' });
  h.bloco('corpo', 'eletro-novo', T.larg, T.corpo_alt, T.corpo_prof, 0, T.base_alt, zc, T.corpo_raio);
  h.bloco('janela', 'carvao', T.janela_larg, T.janela_alt, 16, 0, T.janela_y, zf + 4, T.janela_raio, { modo: 'semBase' });
  const zp = zf + T.puxador_saida;
  h.tubo('puxador', 'eletro-novo-sombra', [[-T.puxador_semilarg, T.puxador_y, zf - 4], [-T.puxador_semilarg, T.puxador_y, zp], [T.puxador_semilarg, T.puxador_y, zp], [T.puxador_semilarg, T.puxador_y, zf - 4]], T.puxador_raio, 1);
  for (const k of [-1, 1]) for (const sx of [1.45, 0.65]) {
    h.cil('botao', 'eletro-novo-sombra', [[0, 0], [T.botao_raio, 0], [T.botao_raio - 4, T.botao_alt], [0, T.botao_alt]], 8, [k * sx * T.botao_x * 0.78 * 1.0, T.painel_y, zf - 2], { eixo: 'z' });
  }
  h.bloco('visor', 'azul', T.visor_larg, T.visor_alt, 12, 0, T.painel_y - T.visor_alt / 2, zf - 2 + 6, 8, { modo: 'semBase' });
  for (const sx of [-1, 1]) for (const z of [T.boca_z1, T.boca_z2]) {
    h.cil('boca', 'carvao', [[0, 0], [T.boca_raio, 0], [T.boca_raio, 8], [0, 14]], 10, [sx * T.boca_x, yTopo - 2, zc + z]);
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
