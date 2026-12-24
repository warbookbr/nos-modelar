/* jp-sofa-dois — sofá pequeno de dois lugares com almofada.
 *
 * Assento e encosto em dois gomos, braços finos e pés de madeira.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1600, profundidade: 850, altura: 780 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const h = L / 2;
  [[-h + 40, 60], [h - 100, 60], [-h + 40, D - 120], [h - 100, D - 120]].forEach(([x, z], i) => c(`pe${i}`, 'madeira-escura', x, x + 60, 0, 100, z, z + 60));
  c('base', 'tecido-azul', -h, h, 100, 260, 0, D, 12); c('bracoEsq', 'tecido-azul', -h, -h + 120, 260, 560, 0, D, 20); c('bracoDir', 'tecido-azul', h - 120, h, 260, 560, 0, D, 20); c('costas', 'tecido-azul', -h + 120, h - 120, 260, A, 0, 160, 20);
  [0, 1].forEach((i) => { const x = -h + 120 + i * 680; c(`assento${i}`, 'tecido-azul', x + 4, x + 676, 260, 420, 160, D - 10, 24); }); c('almofada', 'tecido-creme', 250, 600, 420, 720, 160, 270, 24);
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
  [/^(pe\d)$/, /^(base)$/, 'a base assenta nos pés'],
  [/^(base)$/, /^(braco\w+|costas|assento\d)$/, 'assenta na base'],
  [/^(braco\w+)$/, /^(costas)$/, 'prende no encosto'],
  [/^(costas)$/, /^(assento\d|almofada)$/, 'encosta no encosto'],
  [/^(assento\d)$/, /^(almofada)$/, 'a almofada assenta no sofá'],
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
  meta: { nome: 'jp-sofa-dois', desc: 'sofá pequeno de dois lugares com almofada' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
    'tecido-creme': { tipo: 'liso', cor: '#E8DCC0' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'sofá pequeno de dois lugares com almofada',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1600 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
