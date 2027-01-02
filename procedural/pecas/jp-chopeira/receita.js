/* jp-chopeira — chopeira de balcão com duas torneiras, canecas e barril por baixo.
 *
 * Armário de aço com a torre em cima; o barril aparece atrás da porta de vidro. Encosta na parede.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 600, profundidade: 500, altura: 1400 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2; c('fundo', 'mod-aco', -h, h, 60, 860, 0, 30); [-h, h - 30].forEach((x, i) => c(`lado${i}`, 'mod-aco', x, x + 30, 60, 860, 30, D - 30)); c('pe', 'metal-escuro', -h + 30, h - 30, 0, 60, 30, D - 60); c('piso', 'mod-aco', -h + 30, h - 30, 60, 90, 30, D - 30); c('tampo', 'mod-aco', -h, h, 860, 900, 0, D, 8);
  c('porta', 'vidro', -h + 30, h - 30, 90, 860, D - 40, D - 30); cil('barril', 'metal-claro', 'y', 175, 0, 90, 240, 560, 14); cil('aro', 'metal-escuro', 'y', 120, 0, 650, 240, 40, 12); c('puxador', 'metal-escuro', 190, 210, 350, 650, D - 30, D - 8);
  c('ralo', 'metal-escuro', -230, 230, 900, 915, 230, 440); cil('coluna', 'dourado', 'y', 48, 0, 900, 140, 330, 12); c('travessa', 'dourado', -200, 200, 1230, 1314, 98, 182, 16);
  [-110, 110].forEach((x, i) => { c(`bico${i}`, 'metal-claro', x - 14, x + 14, 1249, 1277, 182, 254); c(`queda${i}`, 'metal-claro', x - 11, x + 11, 1180, 1249, 228, 250); c(`alavanca${i}`, i ? 'preto' : 'posto-vermelho', x - 16, x + 16, 1314, A, 126, 154, 6); });
  [[-150, 330], [150, 330]].forEach(([x, z], i) => { cil(`caneca${i}`, 'rotulo-amarelo', 'y', 42, x, 915, z, 105, 8); cil(`espuma${i}`, 'branco', 'y', 44, x, 1020, z, 28, 8); c(`alca${i}`, 'vidro', x + (i ? 42 : -74), x + (i ? 74 : -42), 940, 1000, z - 8, z + 8); });
  return lista;
}

const m = (mm) => mm / 1000;

/** Os PASSOS em metro: a forma, a `parte` e o `material` de cada sólido. */
export function gerarPassos(T) {
  const passos = [];
  derivar(T).forEach((s, i) => {
    const id = i + 1;
    let op = 'cubo';
    if (s.raio) {
      op = 'cilindro';
      passos.push([op, { origemId: id, eixo: s.eixo, raio: m(s.raio), altura: m(s.altura), lados: s.lados, em: s.em.map(m) }]);
    } else {
      const caixa = { origemId: id, larg: m(s.x1 - s.x0), alt: m(s.y1 - s.y0), prof: m(s.z1 - s.z0), em: [m((s.x0 + s.x1) / 2), m(s.y0), m((s.z0 + s.z1) / 2)] };
      if (s.chanfro) { op = 'chamferBox'; caixa.chanfro = m(s.chanfro); }
      passos.push([op, caixa]);
    }
    const sel = s.raio ? { alias: s.nome } : { origem: { op, id } };
    passos.push(['parte', { nome: s.nome, sel }], ['material', { sel, usa: s.material }]);
  });
  return passos;
}

/* O cilindro tem três origens: a lateral e as duas tampas. */
export const ALIASES = derivar(TABELA).map((s, i) => [s, i + 1]).filter(([s]) => s.raio)
  .map(([s, id]) => [s.nome, { unir: [{ origem: { op: 'cilindro', id } }, { origem: { op: 'cilindro', id, tampa: 'fundo' } }, { origem: { op: 'cilindro', id, tampa: 'topo' } }] }]);

/** Forma de cada parte em palavras, com o material e a medida em milímetro. */
const descreve = (s) => s.raio
  ? `cilindro de ${s.material}, raio ${Math.round(s.raio)} e comprimento ${Math.round(s.altura)} mm`
  : `caixa de ${s.material}, ${Math.round(s.x1 - s.x0)} x ${Math.round(s.y1 - s.y0)} x ${Math.round(s.z1 - s.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(pe)$/, /^(piso|fundo|lado\d)$/, 'o armário assenta no pé'],
  [/^(fundo)$/, /^(lado\d|piso|tampo)$/, 'as chapas prendem no fundo'],
  [/^(lado\d)$/, /^(piso|tampo|porta)$/, 'prende nos lados do armário'],
  [/^(tampo)$/, /^(coluna|ralo|porta)$/, 'assenta no tampo'],
  [/^(piso)$/, /^(barril|porta)$/, 'o barril assenta no piso'],
  [/^(barril)$/, /^(aro)$/, 'o aro fecha o barril'],
  [/^(porta)$/, /^(puxador)$/, 'o puxador prende na porta'],
  [/^(coluna)$/, /^(travessa)$/, 'a torre segura a travessa'],
  [/^(travessa)$/, /^(bico\d|alavanca\d)$/, 'a torneira sai da travessa'],
  [/^(bico\d)$/, /^(queda\d)$/, 'a bica desce da torneira'],
  [/^(ralo)$/, /^(caneca\d)$/, 'a caneca assenta no ralo'],
  [/^(caneca\d)$/, /^(espuma\d|alca\d)$/, 'faz parte da caneca cheia'],
];
const limites = (s) => {
  if (!s.raio) return [[s.x0, s.x1], [s.y0, s.y1], [s.z0, s.z1]];
  const [x, y, z] = s.em, r = s.raio;
  return s.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + s.altura]] : [[x - r, x + r], [y, y + s.altura], [z - r, z + r]];
};
/** Encostam sem se atravessar: num eixo a sobra é zero, nos outros não há vão. */
const encostam = (a, b) => {
  const A = limites(a), B = limites(b);
  const sobra = A.map((l, i) => Math.min(l[1], B[i][1]) - Math.max(l[0], B[i][0]));
  return sobra.every((s) => s > -0.01) && sobra.some((s) => s < 0.01);
};
const CONTATOS = derivar(TABELA).flatMap((a, i, todas) => todas.slice(i + 1).flatMap((b) => {
  const regra = APOIOS.find(([p, q]) => (p.test(a.nome) && q.test(b.nome)) || (p.test(b.nome) && q.test(a.nome)));
  return regra && encostam(a, b) ? [{ par: [a.nome, b.nome], motivo: regra[2] }] : [];
}));

const receita = {
  meta: { nome: 'jp-chopeira', desc: 'chopeira de balcão com duas torneiras, canecas e barril por baixo' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'preto': { tipo: 'liso', cor: '#2E2C2B' },
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
    'posto-vermelho': { tipo: 'liso', cor: '#D9473A' },
    'dourado': { tipo: 'liso', cor: '#D9B24A' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'chopeira de balcão com duas torneiras, canecas e barril por baixo',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 600 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
