/* jp-porta-interna-marco — marco de porta interna para vão de 900 por 2000 mm em parede de 100 mm, com guarnição nas duas faces.
 *
 * A guarnição cobre a emenda entre o marco e a parede: 15 mm sobre o marco e 45 mm sobre a parede. A passagem livre é de 820 por 1960 mm. A soleira tem 8 mm.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da largura do vão, piso em y 0 e meio da espessura da parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { vao_largura: 900, altura: 2000, parede: 100, marco: 40, guarnicao: 60, guarnicao_espessura: 12, guarnicao_sobre_marco: 15, soleira: 8 };

export function derivar(T) {
  const h = T.vao_largura / 2, y1 = T.altura, k = T.marco, w = T.parede / 2, e = T.guarnicao_espessura, s = T.soleira;
  const gi = h - T.guarnicao_sobre_marco, ge = gi + T.guarnicao, ya = y1 - T.guarnicao_sobre_marco, yb = ya + T.guarnicao;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const lista = [
    c('soleira', 'madeira-clara', -h + k, h - k, 0, s, -w, w),
    c('marcoEsq', 'madeira', -h, -h + k, 0, y1 - k, -w, w), c('marcoDir', 'madeira', h - k, h, 0, y1 - k, -w, w),
    c('marcoTopo', 'madeira', -h, h, y1 - k, y1, -w, w),
  ];
  for (const [lado, z0, z1] of [['Frente', w, w + e], ['Tras', -w - e, -w]]) {
    lista.push(
      c(`guarnicao${lado}Esq`, 'madeira-clara', -ge, -gi, 0, ya, z0, z1, 4), c(`guarnicao${lado}Dir`, 'madeira-clara', gi, ge, 0, ya, z0, z1, 4),
      c(`guarnicao${lado}Topo`, 'madeira-clara', -ge, ge, ya, yb, z0, z1, 4));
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
  [/^(marco\w+)$/, /^(marco\w+|soleira)$/, 'emenda do marco'],
  [/^(guarnicao\w+)$/, /^(guarnicao\w+|marco\w+)$/, 'a guarnição encosta no marco e emenda no canto'],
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
  meta: { nome: 'jp-porta-interna-marco', desc: 'marco de porta interna para vão de 900 por 2000 mm em parede de 100 mm, com guarnição nas duas faces' },
  PARAMS: TABELA,
  MATERIAIS: {
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-clara': { tipo: 'liso', cor: '#C99A66' },
  },
  TOPO: { origem: 'centro da largura do vão, piso em y 0 e meio da espessura da parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    objeto: 'marco de porta interna para vão de 900 por 2000 mm em parede de 100 mm, com guarnição nas duas faces',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: 2000 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça fora do lugar que ocupa no vão', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
