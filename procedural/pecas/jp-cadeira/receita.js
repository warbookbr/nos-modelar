/* jp-cadeira — cadeira de madeira com encosto e almofada.
 *
 * O encosto fica no lado -z, com duas travessas entre os montantes. Quem senta olha para +z.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 400, profundidade: 400, altura: 900 };

export function derivar(T) {
  const h = T.largura / 2, p = T.profundidade / 2, A = T.altura;
  const q = 42;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const lista = [
    c('assento', 'madeira-clara', -h, h, 410, 440, -p + 38, p, 7),
    c('almofada', 'tecido-azul', -h + 25, h - 25, 440, 475, -p + 55, p - 20, 12),
    c('montanteEsq', 'madeira', -h, -h + q, 0, A, -p, -p + 38, 6), c('montanteDir', 'madeira', h - q, h, 0, A, -p, -p + 38, 6),
    c('peEsq', 'madeira', -h + 5, -h + 5 + q, 0, 410, p - 5 - q, p - 5, 6), c('peDir', 'madeira', h - 5 - q, h - 5, 0, 410, p - 5 - q, p - 5, 6),
    c('encostoCima', 'madeira-clara', -h + q, h - q, 760, 885, -p + 6, -p + 30, 6), c('encostoBaixo', 'madeira-clara', -h + q, h - q, 600, 680, -p + 6, -p + 30, 6),
    c('saiaFrente', 'madeira', -h + 5 + q, h - 5 - q, 360, 410, p - 33, p - 13),
    c('travessaEsq', 'madeira', -h + 14, -h + 34, 170, 205, -p + 38, p - 5 - q), c('travessaDir', 'madeira', h - 34, h - 14, 170, 205, -p + 38, p - 5 - q),
  ];
  return lista;
}

const m = (mm) => mm / 1000;

/** Os PASSOS em metro: a forma, a `parte` e o `material` de cada sólido. */
export function gerarPassos(T) {
  const passos = [];
  derivar(T).forEach((c, i) => {
    const id = i + 1;
    let op = 'cubo';
    if (c.raio) {
      op = 'cilindro';
      passos.push([op, { origemId: id, eixo: c.eixo, raio: m(c.raio), altura: m(c.altura), lados: c.lados, em: c.em.map(m) }]);
    } else {
      const caixa = { origemId: id, larg: m(c.x1 - c.x0), alt: m(c.y1 - c.y0), prof: m(c.z1 - c.z0), em: [m((c.x0 + c.x1) / 2), m(c.y0), m((c.z0 + c.z1) / 2)] };
      if (c.chanfro) { op = 'chamferBox'; caixa.chanfro = m(c.chanfro); }
      passos.push([op, caixa]);
    }
    const sel = c.raio ? { alias: c.nome } : { origem: { op, id } };
    passos.push(['parte', { nome: c.nome, sel }], ['material', { sel, usa: c.material }]);
  });
  return passos;
}

/* O cilindro tem três origens: a lateral e as duas tampas. */
export const ALIASES = derivar(TABELA).map((c, i) => [c, i + 1]).filter(([c]) => c.raio)
  .map(([c, id]) => [c.nome, { unir: [{ origem: { op: 'cilindro', id } }, { origem: { op: 'cilindro', id, tampa: 'fundo' } }, { origem: { op: 'cilindro', id, tampa: 'topo' } }] }]);

/** Forma de cada parte em palavras, com o material e a medida em milímetro. */
const descreve = (c) => c.raio
  ? `cilindro de ${c.material}, raio ${Math.round(c.raio)} e comprimento ${Math.round(c.altura)} mm`
  : `caixa de ${c.material}, ${Math.round(c.x1 - c.x0)} x ${Math.round(c.y1 - c.y0)} x ${Math.round(c.z1 - c.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(assento)$/, /^(almofada|montante\w+|pe\w+|saiaFrente)$/, 'o assento apoia nos pés, prende nos montantes e leva a almofada'],
  [/^(encosto\w+)$/, /^(montante\w+)$/, 'a travessa do encosto liga os montantes'],
  [/^(pe\w+)$/, /^(saiaFrente|travessa\w+)$/, 'a saia e a travessa ligam os pés'],
  [/^(montante\w+)$/, /^(travessa\w+)$/, 'a travessa liga o montante ao pé da frente'],
];
const limites = (c) => {
  if (!c.raio) return [[c.x0, c.x1], [c.y0, c.y1], [c.z0, c.z1]];
  const [x, y, z] = c.em, r = c.raio;
  return c.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + c.altura]] : [[x - r, x + r], [y, y + c.altura], [z - r, z + r]];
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
  meta: { nome: 'jp-cadeira', desc: 'cadeira de madeira com encosto e almofada' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-clara': { tipo: 'liso', cor: '#C99A66' },
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
  },
  TOPO: { origem: 'centro da base; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'cadeira de madeira com encosto e almofada',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 400 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não apoia no chão em y 0', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
