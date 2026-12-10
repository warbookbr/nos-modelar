/* jogo-fogao-n3 — fogão inox claro de 5 bocas com tampo de vidro escuro, para o jogo (nível 3, rascunho, estilo v2).
 * Mesma pegada, origem e frente dos jogo-fogao-n1 e n2 (600 por 600 mm, altura 900 mm, frente +z). Corpo em pedra-clara por subdivisão de gaiola chanfrada (cantos macios)
 * sobre base recuada que esconde os pés; tampo inteiro de vidro liso (carvao) com cinco bocas rasas e grelhas simples de tubo carvao; painel fino com cinco botões
 * cilíndricos de aço; porta com vidro escuro grande de cantos arredondados e puxador longo de tubo de aço. */
const m = (mm) => mm / 1000;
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
  larg: 600, prof: 600, corpo_prof: 540, corpo_z: -30,
  base_alt: 60, base_folga: 40,
  corpo_alt: 810, corpo_chanfro: 50,
  vidro_larg: 520, vidro_prof: 460, vidro_esp: 10, vidro_raio: 8,
  janela_larg: 460, janela_alt: 330, janela_y: 150, janela_raio: 16,
  puxador_raio: 14, puxador_semilarg: 230, puxador_y: 540, puxador_saida: 34,
  painel_larg: 500, painel_alt: 96, painel_esp: 10, painel_y: 752,
  botao_raio: 24, botao_alt: 26, botao_dx: 100,
  boca_raio: 56, boca_x: 135, boca_z1: -85, boca_z2: 105, boca_centro_raio: 46, boca_centro_z: 10, boca_alt: 6,
  grelha_raio: 7, grelha_alt: 16,
};
const NOME = 'jogo-fogao-n3';
const DESC = 'fogão inox claro de 5 bocas com tampo de vidro escuro liso, grelhas de tubo, painel fino com botões de aço e porta de vidro grande';
const ORIGEM = 'chão, no centro da pegada de 600 por 600 mm; y para cima';
const OBJETO = 'fogão inox claro de 5 bocas de 600 por 600 mm de pegada e 900 mm de altura, tampo de vidro escuro liso, sem tampa levantada';
const ALTURA = 900;
const CRITERIOS = ['pegada diferente de 600 por 600 mm', 'cores fora da paleta v2', 'menos de cinco bocas', 'tampa levantada solta', 'quina viva à vista'];
const MATS = [['pedra-clara', '#CFCAC1'], ['pedra', '#9A948A'], ['carvao', '#2C2B2D']];
const PARTES = [
  { nome: 'base', forma: 'base recuada de 60 mm em sombra que esconde os pés', tecnica: 'cubo com arredondarAresta' },
  { nome: 'corpo', forma: 'volume único de 600 por 810 por 540 mm de cantos macios', tecnica: 'subdivisao de caixa chanfrada' },
  { nome: 'vidro', forma: 'tampo inteiro de vidro escuro liso', tecnica: 'cubo com arredondarAresta' },
  { nome: 'boca', forma: 'cinco bocas em disco raso de aço', tecnica: 'lathe' },
  { nome: 'grelha', forma: 'grelha simples de dois tubos cruzados sobre cada boca', tecnica: 'friso circulo' },
  { nome: 'painel', forma: 'painel frontal fino sob o tampo', tecnica: 'cubo com arredondarAresta' },
  { nome: 'botao', forma: 'cinco botões cilíndricos de aço', tecnica: 'lathe' },
  { nome: 'janela', forma: 'vidro escuro grande do forno, cantos arredondados', tecnica: 'cubo com arredondarAresta' },
  { nome: 'puxador', forma: 'tubo horizontal longo em U', tecnica: 'friso circulo' },
];

function desenhar(T, h) {
  const zc = T.corpo_z;
  const zf = zc + T.corpo_prof / 2;
  const yTopoCorpo = T.base_alt + T.corpo_alt;
  const yVidro = yTopoCorpo + T.vidro_esp - 2;
  h.bloco('base', 'pedra', T.larg - 2 * T.base_folga, T.base_alt + 6, T.corpo_prof - 2 * T.base_folga, 0, 0, zc, 14, { modo: 'vert' });
  h.caixa('corpo', 'pedra-clara', T.larg, T.corpo_alt, T.corpo_prof, 0, T.base_alt, zc, T.corpo_chanfro);
  h.bloco('vidro', 'carvao', T.vidro_larg, T.vidro_esp, T.vidro_prof, 0, yTopoCorpo - 2, zc, T.vidro_raio, { modo: 'topo' });
  const bocas = [[-T.boca_x, T.boca_z1, T.boca_raio], [T.boca_x, T.boca_z1, T.boca_raio], [-T.boca_x, T.boca_z2, T.boca_raio], [T.boca_x, T.boca_z2, T.boca_raio], [0, T.boca_centro_z, T.boca_centro_raio]];
  for (const [x, z, r] of bocas) {
    h.cil('boca', 'pedra-clara', [[0, 0], [r, 0], [r, T.boca_alt], [0, T.boca_alt]], 6, [x, yVidro, zc + z]);
    const y = yVidro + T.boca_alt + T.grelha_alt - T.grelha_raio;
    const e = r * 0.85;
    h.tubo('grelha', 'carvao', [[x - e, y, zc + z], [x + e, y, zc + z]], T.grelha_raio, 1);
    h.tubo('grelha', 'carvao', [[x, y, zc + z - e], [x, y, zc + z + e]], T.grelha_raio, 1);
  }
  h.bloco('painel', 'pedra', T.painel_larg, T.painel_alt, T.painel_esp, 0, T.painel_y, zf - 2, 8, { modo: 'topo' });
  for (const k of [-2, -1, 0, 1, 2]) {
    h.cil('botao', 'pedra-clara', [[0, 0], [T.botao_raio, 0], [T.botao_raio - 3, T.botao_alt], [0, T.botao_alt]], 6, [k * T.botao_dx, T.painel_y + T.painel_alt / 2, zf + T.painel_esp - 4], { eixo: 'z' });
  }
  h.bloco('janela', 'carvao', T.janela_larg, T.janela_alt, 14, 0, T.janela_y, zf + 3, T.janela_raio, { modo: 'semBase' });
  const zp = zf + T.puxador_saida;
  h.tubo('puxador', 'pedra', [[-T.puxador_semilarg, T.puxador_y, zf - 4], [-T.puxador_semilarg, T.puxador_y, zp], [T.puxador_semilarg, T.puxador_y, zp], [T.puxador_semilarg, T.puxador_y, zf - 4]], T.puxador_raio, 1);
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
