/* jogo-fogao-n3 — fogão inox claro de 5 bocas com tampa de vidro, para o jogo (nível 3, rascunho, estilo v2).
 * Mesma pegada, origem e frente dos jogo-fogao-n1 e n2 (600 por 600 mm, frente +z). Corpo em pedra-clara sobre base recuada, tampo mais escuro com cinco bocas,
 * tampa de vidro (carvao) levantada atrás (curta, para a peça não passar de 900 mm), janela do forno, puxador longo de tubo e cinco botões. */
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
  base_alt: 60, base_folga: 30,
  corpo_alt: 686, corpo_raio: 36,
  tampo_alt: 24,
  tampa_larg: 560, tampa_prof: 130, tampa_esp: 14, tampa_graus: 78,
  janela_larg: 480, janela_alt: 320, janela_y: 150, janela_raio: 14,
  puxador_raio: 14, puxador_semilarg: 250, puxador_y: 530, puxador_saida: 34,
  botao_raio: 24, botao_alt: 22, botao_dx: 118, painel_y: 650,
  boca_raio: 54, boca_x: 140, boca_z1: -85, boca_z2: 105, boca_centro_raio: 44, boca_centro_z: 10,
};
const NOME = 'jogo-fogao-n3';
const DESC = 'fogão inox claro de 5 bocas com tampa de vidro levantada, janela do forno, puxador longo e cinco botões';
const ORIGEM = 'chão, no centro da pegada de 600 por 600 mm; y para cima';
const OBJETO = 'fogão inox claro de 5 bocas de 600 por 600 mm de pegada e cerca de 900 mm de altura, tampa de vidro levantada atrás';
const ALTURA = 900;
const CRITERIOS = ['pegada diferente de 600 por 600 mm', 'cores fora da paleta v2', 'menos de cinco bocas', 'sem tampa de vidro', 'quina viva à vista'];
const MATS = [['pedra-clara', '#CFCAC1'], ['pedra', '#9A948A'], ['carvao', '#2C2B2D']];
const PARTES = [
  { nome: 'base', forma: 'base recuada de 60 mm em sombra', tecnica: 'cubo com arredondarAresta' },
  { nome: 'corpo', forma: 'volume único de 600 por 686 por 600 mm, raio 36', tecnica: 'cubo com arredondarAresta' },
  { nome: 'tampo', forma: 'tampo mais escuro de 24 mm', tecnica: 'cubo com arredondarAresta' },
  { nome: 'tampa', forma: 'tampa de vidro curta levantada atrás', tecnica: 'cubo com arredondarAresta e rotaciona' },
  { nome: 'janela', forma: 'vidro escuro do forno na frente', tecnica: 'cubo com arredondarAresta' },
  { nome: 'puxador', forma: 'tubo horizontal longo em U sobre a janela', tecnica: 'friso circulo' },
  { nome: 'botao', forma: 'cinco botões redondos', tecnica: 'lathe' },
  { nome: 'boca', forma: 'cinco bocas em disco sobre o tampo', tecnica: 'lathe' },
];

function desenhar(T, h) {
  const zc = T.corpo_z;
  const zf = zc + T.corpo_prof / 2;
  const yCorpoTopo = T.base_alt + T.corpo_alt;
  const yTopo = yCorpoTopo + T.tampo_alt;
  h.bloco('base', 'pedra', T.larg - 2 * T.base_folga, T.base_alt + 6, T.corpo_prof - 2 * T.base_folga, 0, 0, zc, 14, { modo: 'vert' });
  h.bloco('corpo', 'pedra-clara', T.larg, T.corpo_alt, T.corpo_prof, 0, T.base_alt, zc, T.corpo_raio);
  h.bloco('tampo', 'pedra', T.larg - 12, T.tampo_alt, T.corpo_prof - 12, 0, yCorpoTopo - 2, zc, 10, { modo: 'semBase' });
  const zd = zc - T.corpo_prof / 2 + 26;
  h.bloco('tampa', 'carvao', T.tampa_larg, T.tampa_esp, T.tampa_prof, 0, yTopo - 2, zd + T.tampa_prof / 2, 6, { modo: 'topo', rot: [{ eixo: 'x', graus: -T.tampa_graus, pivo: [0, yTopo, zd] }] });
  h.bloco('janela', 'carvao', T.janela_larg, T.janela_alt, 16, 0, T.janela_y, zf + 4, T.janela_raio, { modo: 'semBase' });
  const zp = zf + T.puxador_saida;
  h.tubo('puxador', 'pedra', [[-T.puxador_semilarg, T.puxador_y, zf - 4], [-T.puxador_semilarg, T.puxador_y, zp], [T.puxador_semilarg, T.puxador_y, zp], [T.puxador_semilarg, T.puxador_y, zf - 4]], T.puxador_raio, 1);
  for (const k of [-2, -1, 0, 1, 2]) {
    h.cil('botao', 'pedra', [[0, 0], [T.botao_raio, 0], [T.botao_raio - 4, T.botao_alt], [0, T.botao_alt]], 8, [k * T.botao_dx, T.painel_y, zf - 2], { eixo: 'z' });
  }
  for (const sx of [-1, 1]) for (const z of [T.boca_z1, T.boca_z2]) {
    h.cil('boca', 'carvao', [[0, 0], [T.boca_raio, 0], [T.boca_raio, 8], [0, 14]], 10, [sx * T.boca_x, yTopo - 2, zc + z]);
  }
  h.cil('boca', 'carvao', [[0, 0], [T.boca_centro_raio, 0], [T.boca_centro_raio, 8], [0, 14]], 10, [0, yTopo - 2, zc + T.boca_centro_z]);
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
