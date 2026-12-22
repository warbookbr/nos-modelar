/* jp-mesa-jantar — mesa de jantar de madeira com quatro pés e saia.
 *
 * O tampo é grosso e passa um pouco da saia. Os pés são quadrados e ficam nos cantos.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1400, profundidade: 800, altura: 750 };

export function derivar(T) {
  const h = T.largura / 2, p = T.profundidade / 2, A = T.altura;
  const q = 80, xe = h - 45, ze = p - 45, y1 = A - 50;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const lista = [
    c('tampo', 'madeira-clara', -h, h, A - 50, A, -p, p, 12),
  ];
  for (const [lx, sx] of [['Esq', -1], ['Dir', 1]]) for (const [lz, sz] of [['Tras', -1], ['Frente', 1]]) {
    const x = sx * (xe - q / 2), z = sz * (ze - q / 2);
    lista.push(c(`pe${lx}${lz}`, 'madeira', x - q / 2, x + q / 2, 0, y1, z - q / 2, z + q / 2, 8));
  }
  for (const [lz, sz] of [['Tras', -1], ['Frente', 1]]) lista.push(c(`saia${lz}`, 'madeira', -xe + q, xe - q, y1 - 90, y1, sz * (ze - q / 2) - 15, sz * (ze - q / 2) + 15));
  for (const [lx, sx] of [['Esq', -1], ['Dir', 1]]) lista.push(c(`saia${lx}`, 'madeira', sx * (xe - q / 2) - 15, sx * (xe - q / 2) + 15, y1 - 90, y1, -ze + q, ze - q));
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
  [/^(tampo)$/, /^(pe\w+|saia\w+)$/, 'o tampo assenta nos pés e na saia'],
  [/^(pe\w+)$/, /^(saia\w+)$/, 'a saia liga os pés'],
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
  meta: { nome: 'jp-mesa-jantar', desc: 'mesa de jantar de madeira com quatro pés e saia' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'madeira-clara': { tipo: 'liso', cor: '#C99A66' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
  },
  TOPO: { origem: 'centro da base; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'mesa de jantar de madeira com quatro pés e saia',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1400 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não apoia no chão em y 0', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
