/* jp-banquinho — banquinho de banho de madeira com uma bacia cheia em cima.
 *
 * A bacia é um cilindro com aro mais largo e a água perto do aro.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 300, profundidade: 300, altura: 350 };

export function derivar(T) {
  const h = T.largura / 2, p = T.profundidade / 2, A = T.altura;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, altura, lados, em) => ({ nome, material, eixo, raio, altura, lados, em, forma: 'cilindro' });
  const lista = [
    c('assento', 'madeira-clara', -h, h, 190, 225, -p, p, 9),
    c('peEsq', 'madeira', -h + 20, -h + 55, 0, 190, -p + 20, p - 20, 7), c('peDir', 'madeira', h - 55, h - 20, 0, 190, -p + 20, p - 20, 7),
    c('travessa', 'madeira', -h + 55, h - 55, 80, 120, -15, 15),
    cil('bacia', 'amarelo', 'y', 115, 85, 14, [0, 225, 0]), cil('aro', 'amarelo', 'y', 134, 36, 14, [0, 310, 0]), cil('agua', 'agua', 'y', 112, 4, 14, [0, 346, 0]),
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
  [/^(assento)$/, /^(pe\w+|bacia)$/, 'o assento apoia nos pés e leva a bacia'],
  [/^(pe\w+)$/, /^(travessa)$/, 'a travessa liga os pés'],
  [/^(aro)$/, /^(bacia|agua)$/, 'o aro fica no alto da bacia, com a água dentro'],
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
  meta: { nome: 'jp-banquinho', desc: 'banquinho de banho de madeira com uma bacia cheia em cima' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'madeira-clara': { tipo: 'liso', cor: '#C99A66' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'amarelo': { tipo: 'liso', cor: '#E0B040' },
    'agua': { tipo: 'liso', cor: '#7FB9CC' },
  },
  TOPO: { origem: 'centro da base; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'banquinho de banho de madeira com uma bacia cheia em cima',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 300 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não apoia no chão em y 0', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
