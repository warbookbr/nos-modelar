/* jp-porta-rua-folha — folha ripada da porta de entrada de correr, com vidro próprio e ripas nas duas faces.
 *
 * Aparece no lugar da folha direita de jp-porta-correr. A folha esquerda é esta mesma peça deslocada -805 mm em x e -26 mm em z.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: a mesma de jp-porta-correr: centro da base do marco, parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 865, altura: 1900, x0: -30, y0: 50, z0: 36, espessura: 24, montante: 60, meio_y: 620, ripas: 7, ripa: 22 };

export function derivar(T) {
  const x0 = T.x0, x1 = x0 + T.largura, y = T.y0, yf = y + T.altura, z = T.z0, e = T.espessura, k = T.montante, ym = y + T.meio_y;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const lista = [
    c('montanteA', 'madeira', x0, x0 + k, y, yf, z, z + e), c('montanteB', 'madeira', x1 - k, x1, y, yf, z, z + e),
    c('travessaTopo', 'madeira', x0 + k, x1 - k, yf - k, yf, z, z + e), c('travessaMeio', 'madeira', x0 + k, x1 - k, ym, ym + k, z, z + e),
    c('painel', 'madeira', x0 + k, x1 - k, y, ym, z + 8, z + e - 8),
    c('vidro', 'cortina', x0 + k, x1 - k, ym + k, yf - k, z + 6, z + 10),
  ];
  const vao = T.largura - 2 * k;
  for (let i = 1; i <= T.ripas; i++) {
    const x = x0 + k + (vao * i) / (T.ripas + 1);
    lista.push(c(`ripaFrente${i}`, 'madeira', x - T.ripa / 2, x + T.ripa / 2, ym + k, yf - k, z + 10, z + e - 6));
    lista.push(c(`ripaTras${i}`, 'madeira', x - T.ripa / 2, x + T.ripa / 2, ym + k, yf - k, z + 2, z + 6));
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
  [/^(montante\w+|travessa\w+)$/, /^(travessa\w+|painel|vidro)$/, 'quadro da folha com o painel e o vidro'],
  [/^(ripa\w+)$/, /^(travessa\w+|vidro)$/, 'a ripa prende nas travessas e no vidro'],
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
  meta: { nome: 'jp-porta-rua-folha', desc: 'folha ripada da porta de entrada de correr, com vidro próprio e ripas nas duas faces' },
  PARAMS: TABELA,
  MATERIAIS: {
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'cortina': { tipo: 'liso', cor: '#EFE6D2' },
  },
  TOPO: { origem: 'a mesma de jp-porta-correr: centro da base do marco, parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    objeto: 'folha ripada da porta de entrada de correr, com vidro próprio e ripas nas duas faces',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: 1900 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça fora do lugar que ocupa no vão', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
