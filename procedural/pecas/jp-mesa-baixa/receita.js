/* jp-mesa-baixa — mesa de centro baixa com quatro pernas e uma prateleira inferior.
 *
 * O tampo é claro e grosso, com a borda chanfrada, e passa das pernas.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1000, profundidade: 550, altura: 400, tampo: 60, perna: 70, recuo: 40 };

export function derivar(T) {
  const c = (nome, material, x0, x1, ya, yb, za, zb, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0: za, z1: zb, chanfro });
  const h = T.largura / 2, d = T.profundidade / 2, y = T.altura - T.tampo, q = T.perna, xe = h - T.recuo, ze = d - T.recuo, xi = xe - 55;
  const lista = [
    c('tampo', 'madeira-clara', -h, h, y, T.altura, -d, d, 16),
    c('prateleira', 'madeira', -xi, xi, 110, 140, -ze + q + 10, ze - q - 10),
  ];
  for (const [lado, s] of [['Esq', -1], ['Dir', 1]]) {
    const faixa = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)];
    lista.push(c(`travessa${lado}`, 'madeira-escura', ...faixa(xi, xe - 15), 95, 155, -ze + q, ze - q));
    lista.push(c(`perna${lado}Tras`, 'madeira-escura', ...faixa(xe - q, xe), 0, y, -ze, -ze + q));
    lista.push(c(`perna${lado}Frente`, 'madeira-escura', ...faixa(xe - q, xe), 0, y, ze - q, ze));
  }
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
  [/^(tampo)$/, /^(perna\w+)$/, 'o tampo assenta nas pernas'],
  [/^(travessa\w+)$/, /^(perna\w+)$/, 'a travessa liga as pernas do mesmo lado'],
  [/^(travessa\w+)$/, /^(prateleira)$/, 'a prateleira prende nas travessas'],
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
  meta: { nome: 'jp-mesa-baixa', desc: 'mesa de centro baixa com quatro pernas e uma prateleira inferior' },
  PARAMS: TABELA,
  MATERIAIS: {
    'madeira-clara': { tipo: 'liso', cor: '#C99A66' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
  },
  TOPO: { origem: 'centro da base no chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'mesa de centro baixa com quatro pernas e uma prateleira inferior',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1000 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
