/* jp-cama-casal — cama de casal de madeira com cabeceira, dois travesseiros e coberta azul.
 *
 * A cabeceira encosta na parede e os pés da cama apontam para a frente. A coberta tem a dobra clara virada junto dos travesseiros.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1450, profundidade: 2000, altura: 850, pe: 90, estrado: 290, colchao: 460, dobra: 620 };

export function derivar(T) {
  const h = T.largura / 2, d = T.profundidade, ye = T.estrado, yc = T.colchao, zc = 70, zd = T.dobra;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  return [
    c('cabeceira', 'madeira', -h, h, 0, T.altura, 0, zc, 18),
    c('estrado', 'madeira', -h + 20, h - 20, T.pe, ye, zc, d - 20, 10),
    c('peEsq', 'madeira-escura', -h + 50, -h + 140, 0, T.pe, d - 150, d - 60), c('peDir', 'madeira-escura', h - 140, h - 50, 0, T.pe, d - 150, d - 60),
    c('colchao', 'tecido-creme', -h + 35, h - 35, ye, yc, zc, zd, 20),
    c('dobra', 'branco', -h, h, ye, yc + 58, zd, zd + 150, 25),
    c('coberta', 'tecido-azul', -h + 6, h - 6, ye, yc + 42, zd + 150, d, 32),
    c('travesseiroEsq', 'branco', -h + 75, -35, yc, yc + 125, 110, 520, 42), c('travesseiroDir', 'branco', 35, h - 75, yc, yc + 125, 110, 520, 42),
  ];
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
  [/^(cabeceira)$/, /^(estrado|colchao)$/, 'o estrado e o colchão encostam na cabeceira'],
  [/^(estrado)$/, /^(pe\w+|colchao|dobra|coberta)$/, 'o estrado assenta nos pés e sustenta a roupa de cama'],
  [/^(dobra)$/, /^(colchao|coberta)$/, 'a dobra emenda no colchão descoberto e na coberta'],
  [/^(travesseiro\w*)$/, /^(colchao|dobra|cabeceira)$/, 'o travesseiro assenta no colchão'],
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
  meta: { nome: 'jp-cama-casal', desc: 'cama de casal de madeira com cabeceira, dois travesseiros e coberta azul' },
  PARAMS: TABELA,
  MATERIAIS: {
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'tecido-creme': { tipo: 'liso', cor: '#E8DCC0' },
    'branco': { tipo: 'liso', cor: '#F1EFE8' },
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'cama de casal de madeira com cabeceira, dois travesseiros e coberta azul',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'profundidade', milimetros: 2000 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
