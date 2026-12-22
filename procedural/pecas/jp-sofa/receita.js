/* jp-sofa — sofá de dois lugares com braços largos, encosto acolchoado e uma almofada solta.
 *
 * Os assentos e as costas são quatro almofadas separadas por uma fresta. Quatro pés curtos de madeira.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 2000, profundidade: 850, altura: 800, pe: 80, braco: 180, altura_braco: 580, assento: 430, base: 250 };

export function derivar(T) {
  const c = (nome, material, x0, x1, ya, yb, za, zb, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0: za, z1: zb, chanfro });
  const h = T.largura / 2, d = T.profundidade, a = h - T.braco, p = T.pe, az = 'tecido-azul', f = 5;
  const lista = [
    c('base', az, -a, a, p, T.base, 200, d - 30),
    c('encosto', az, -a, a, p, T.altura, 0, 200, 40),
    c('bracoEsq', az, -h, -a, p, T.altura_braco, 0, d, 40), c('bracoDir', az, a, h, p, T.altura_braco, 0, d, 40),
    c('almofadaSolta', 'tecido-creme', 400, 760, T.assento, T.assento + 330, 360, 480, 45),
  ];
  for (const [lado, x0, x1] of [['Esq', -a, -f], ['Dir', f, a]]) {
    lista.push(c(`assento${lado}`, az, x0, x1, T.base, T.assento, 200, d - 10, 35));
    lista.push(c(`costas${lado}`, az, x0, x1, T.assento, T.altura - 50, 200, 360, 45));
  }
  for (const [lado, x] of [['Esq', -h + 50], ['Dir', h - 130]]) for (const [onde, z] of [['Tras', 50], ['Frente', d - 130]]) lista.push(c(`pe${lado}${onde}`, 'madeira-escura', x, x + 80, 0, p, z, z + 80));
  return lista;
}

const m = (mm) => mm / 1000;

/** Os PASSOS em metro: a forma, a `parte` e o `material` de cada sólido. */
export function gerarPassos(T) {
  const passos = [];
  derivar(T).forEach((c, i) => {
    const id = i + 1;
    let op = 'cubo';
    const caixa = { origemId: id, larg: m(c.x1 - c.x0), alt: m(c.y1 - c.y0), prof: m(c.z1 - c.z0), em: [m((c.x0 + c.x1) / 2), m(c.y0), m((c.z0 + c.z1) / 2)] };
    if (c.chanfro) { op = 'chamferBox'; caixa.chanfro = m(c.chanfro); }
    passos.push([op, caixa]);
    const sel = { origem: { op, id } };
    passos.push(['parte', { nome: c.nome, sel }], ['material', { sel, usa: c.material }]);
  });
  return passos;
}

/** Forma de cada parte em palavras, com o material e a medida em milímetro. */
const descreve = (c) => `caixa de ${c.material}, ${Math.round(c.x1 - c.x0)} x ${Math.round(c.y1 - c.y0)} x ${Math.round(c.z1 - c.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(base)$/, /^((braco|assento|encosto)\w*)$/, 'os braços, os assentos e o encosto prendem na base'],
  [/^((encosto|assento\w+|costas\w+))$/, /^(braco\w+)$/, 'o estofado preenche o vão entre os braços'],
  [/^(encosto)$/, /^((assento|costas)\w+)$/, 'as almofadas encostam no encosto'],
  [/^(assento\w+)$/, /^(costas\w+)$/, 'a almofada das costas assenta no assento'],
  [/^(almofadaSolta)$/, /^((assento|costas)Dir)$/, 'a almofada solta apoia no assento e nas costas'],
  [/^(pe(Esq|Dir)\w+)$/, /^((base|braco\w+))$/, 'o pé sustenta o braço e a base'],
];
const limites = (c) => [[c.x0, c.x1], [c.y0, c.y1], [c.z0, c.z1]];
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
  meta: { nome: 'jp-sofa', desc: 'sofá de dois lugares com braços largos, encosto acolchoado e uma almofada solta' },
  PARAMS: TABELA,
  MATERIAIS: {
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
    'tecido-creme': { tipo: 'liso', cor: '#E8DCC0' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'sofá de dois lugares com braços largos, encosto acolchoado e uma almofada solta',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 2000 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
