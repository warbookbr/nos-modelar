/* jp-aquario — aquário de restaurante sobre móvel, com peixes e plantas.
 *
 * Água atrás de um vidro, areia clara, três peixes laranja.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1300, profundidade: 500, altura: 1400 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const h = L / 2;
  c('movel', 'madeira-escura', -h, h, 0, 640, 0, D, 8); c('portaE', 'madeira', -h + 30, -10, 60, 590, D, D + 14); c('portaD', 'madeira', 10, h - 30, 60, 590, D, D + 14); c('areia', 'rotulo-creme', -h + 40, h - 40, 640, 720, 40, D - 50); c('fundo', 'rotulo-azul', -h + 40, h - 40, 720, 1300, 40, 60);
  c('vidro', 'vidro', -h + 40, h - 40, 640, 1300, D - 50, D - 40); c('vidroE', 'vidro', -h + 30, -h + 40, 640, 1300, 40, D - 40); c('vidroD', 'vidro', h - 40, h - 30, 640, 1300, 40, D - 40); c('tampa', 'metal-escuro', -h + 20, h - 20, 1300, A, 30, D - 30, 8);
  [[-300, 1000], [80, 1120], [340, 930]].forEach(([x, y], i) => { c(`peixe${i}`, 'rotulo-laranja', x, x + 130, y, y + 70, 180, 225, 18); c(`cauda${i}`, 'rotulo-vermelho', x + 130, x + 175, y + 8, y + 62, 194, 212); });
  [[-480, 330], [-250, 330], [130, 430], [390, 260], [510, 200]].forEach(([x, a], i) => c(`alga${i}`, 'tecido-verde', x, x + 34, 720, 720 + a, 150, 180, 10)); c('pedra', 'cinza', -130, 120, 720, 850, 160, 340, 40);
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
  [/^(movel)$/, /^(porta\w|areia|vidro\w*)$/, 'assenta ou prende no móvel'],
  [/^(areia)$/, /^(fundo|vidro\w*|alga\d|pedra)$/, 'fica na areia do aquário'],
  [/^(tampa)$/, /^(fundo|vidro\w*)$/, 'a tampa fecha o aquário'],
  [/^(vidro\w*)$/, /^(vidro\w*|fundo)$/, 'os vidros se encontram no canto'],
  [/^(peixe\d)$/, /^(cauda\d|alga\d)$/, 'o peixe nada junto da planta'],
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
  meta: { nome: 'jp-aquario', desc: 'aquário de restaurante sobre móvel, com peixes e plantas' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'cinza': { tipo: 'liso', cor: '#A9A79F' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'tecido-verde': { tipo: 'liso', cor: '#7C9A6A' },
    'rotulo-vermelho': { tipo: 'liso', cor: '#D2685A' },
    'rotulo-laranja': { tipo: 'liso', cor: '#E39C5A' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'rotulo-creme': { tipo: 'liso', cor: '#F6EDD8' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'aquário de restaurante sobre móvel, com peixes e plantas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1300 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
