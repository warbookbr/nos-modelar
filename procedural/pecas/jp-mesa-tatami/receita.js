/* jp-mesa-tatami — mesa quadrada baixa para sentar no chão, com tampo de centro claro e pernas grossas.
 *
 * O centro claro do tampo fica 4 mm acima da borda. As quatro pernas são curtas e ligadas por uma saia.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 900, profundidade: 900, altura: 350, tampo: 55, relevo: 4, perna: 90, recuo: 50, saia: 55 };

export function derivar(T) {
  const c = (nome, material, x0, x1, ya, yb, za, zb, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0: za, z1: zb, chanfro });
  const h = T.largura / 2, y1 = T.altura - T.relevo, y = y1 - T.tampo, e = h - T.recuo, q = T.perna, i = e - q, a = e - 15, b = a - 30, w = 'madeira-escura';
  const lista = [
    c('tampo', 'madeira', -h, h, y, y1, -h, h, 16), c('centro', 'madeira-clara', -h + 90, h - 90, y1, T.altura, -h + 90, h - 90),
    c('saiaTras', w, -i, i, y - T.saia, y, -a, -b), c('saiaFrente', w, -i, i, y - T.saia, y, b, a),
    c('saiaEsq', w, -a, -b, y - T.saia, y, -i, i), c('saiaDir', w, b, a, y - T.saia, y, -i, i),
  ];
  for (const [lado, x] of [['Esq', -e], ['Dir', i]]) for (const [onde, z] of [['Tras', -e], ['Frente', i]]) lista.push(c(`perna${lado}${onde}`, w, x, x + q, 0, y, z, z + q, 10));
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
  [/^(tampo)$/, /^(centro)$/, 'o centro claro assenta no tampo'],
  [/^(tampo)$/, /^(perna\w+|saia\w+)$/, 'o tampo assenta nas pernas e na saia'],
  [/^(perna\w+)$/, /^(saia\w+)$/, 'a saia liga as pernas'],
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
  meta: { nome: 'jp-mesa-tatami', desc: 'mesa quadrada baixa para sentar no chão, com tampo de centro claro e pernas grossas' },
  PARAMS: TABELA,
  MATERIAIS: {
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-clara': { tipo: 'liso', cor: '#C99A66' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
  },
  TOPO: { origem: 'centro da base no chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'mesa quadrada baixa para sentar no chão, com tampo de centro claro e pernas grossas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 900 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
