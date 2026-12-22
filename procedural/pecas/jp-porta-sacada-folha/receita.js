/* jp-porta-sacada-folha — folha de vidro de correr da porta da sacada, com quadro de metal escuro e faixa de cortina na borda externa.
 *
 * Aparece no lugar da folha direita. A folha esquerda é esta mesma peça girada 180 graus em y e deslocada 66 mm em z, o que leva a faixa de cortina para a borda de fora; só deslocada, são -760 mm em x e -24 mm em z.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: a mesma do marco: centro da base, parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { x0: -20, x1: 780, altura: 1940, y0: 40, z0: 34, z1: 56, quadro: 60, cortina: 230, chapa: 2, puxador_y: 900, puxador_altura: 240 };

export function derivar(T) {
  const { x0, x1, y0 } = T, y1 = y0 + T.altura, f = T.quadro, za = T.z0 + T.chapa, zb = T.z1 - T.chapa, zm = (za + zb) / 2, xc = x1 - f - T.cortina;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const lista = [
    c('quadroBase', 'metal-escuro', x0, x1, y0, y0 + f, za, zb), c('quadroTopo', 'metal-escuro', x0, x1, y1 - f, y1, za, zb),
    c('quadroA', 'metal-escuro', x0, x0 + f, y0 + f, y1 - f, za, zb), c('quadroB', 'metal-escuro', x1 - f, x1, y0 + f, y1 - f, za, zb),
    c('vidroClaro', 'vidro', x0 + f, xc, y0 + f, y1 - f, zm - 3, zm + 3),
    c('vidroCortina', 'vidro-cortina', xc, x1 - f, y0 + f, y1 - f, zm - 3, zm + 3),
  ];
  /* Puxador em chapa rente, nos dois montantes e nas duas faces, para uma folha passar pela outra sem bater. */
  for (const [lado, x] of [['A', x0 + f / 2], ['B', x1 - f / 2]]) {
    const ya = T.puxador_y, yb = ya + T.puxador_altura;
    lista.push(c(`puxador${lado}Frente`, 'metal-claro', x - 13, x + 13, ya, yb, zb, T.z1), c(`puxador${lado}Tras`, 'metal-claro', x - 13, x + 13, ya, yb, T.z0, za));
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
  [/^(quadro\w+)$/, /^(quadro\w+|vidro\w+|puxador\w+)$/, 'quadro da folha com o vidro e o puxador'],
  [/^(vidro\w+)$/, /^(vidro\w+)$/, 'o vidro continua na faixa de cortina'],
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
  meta: { nome: 'jp-porta-sacada-folha', desc: 'folha de vidro de correr da porta da sacada, com quadro de metal escuro e faixa de cortina na borda externa' },
  PARAMS: TABELA,
  MATERIAIS: {
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'vidro-cortina': { tipo: 'liso', cor: '#AFCBD1' },
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
  },
  TOPO: { origem: 'a mesma do marco: centro da base, parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    objeto: 'folha de vidro de correr da porta da sacada, com quadro de metal escuro e faixa de cortina na borda externa',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: 1940 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça fora do lugar que ocupa no vão', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
