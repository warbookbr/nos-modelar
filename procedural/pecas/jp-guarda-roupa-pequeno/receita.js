/* jp-guarda-roupa-pequeno — guarda-roupa pequeno de madeira com duas folhas de correr.
 *
 * As folhas correm em dois planos, alternadas, e cada uma tem dois painéis em relevo e um puxador comprido.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1400, profundidade: 550, altura: 2000, chapa: 45, rodape: 70, folhas: 2, sobreposicao: 50 };

export function derivar(T) {
  const h = T.largura / 2, d = T.profundidade, k = T.chapa, r = T.rodape, y1 = T.altura, s = T.sobreposicao, zt = d - 72;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const lista = [
    c('rodape', 'madeira-escura', -h + 30, h - 30, 0, r, 0, d - 50),
    c('ladoEsq', 'madeira-escura', -h, -h + k, r, y1 - k, 0, d, 8), c('ladoDir', 'madeira-escura', h - k, h, r, y1 - k, 0, d, 8),
    c('topo', 'madeira-escura', -h, h, y1 - k, y1, 0, d, 8),
    c('base', 'madeira-escura', -h + k, h - k, r, r + k, 0, d, 8),
    c('miolo', 'madeira-escura', -h + k, h - k, r + k, y1 - k, 0, zt),
  ];
  const vao = T.largura - 2 * k, larg = (vao + s * (T.folhas - 1)) / T.folhas, ya = r + k, yb = y1 - k, ym = ya + (yb - ya) * 0.36;
  for (let i = 0; i < T.folhas; i++) {
    const n = i + 1, x0 = -h + k + i * (larg - s), x1 = x0 + larg, z = i % 2 ? zt + 36 : zt, b = 75;
    /* O puxador fica do lado que não some atrás da folha vizinha. */
    const xp = i === 0 ? x0 + 24 : x1 - 50;
    lista.push(
      c(`folha${n}`, 'madeira', x0, x1, ya, yb, z, z + 22),
      c(`painelBaixo${n}`, 'madeira-clara', x0 + b, x1 - b, ya + b, ym - b / 2, z + 22, z + 32, 4),
      c(`painelAlto${n}`, 'madeira-clara', x0 + b, x1 - b, ym + b / 2, yb - b, z + 22, z + 32, 4),
      c(`puxador${n}`, 'metal-escuro', xp, xp + 26, ym - 20, ym + 200, z + 22, z + 32));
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
  [/^(rodape)$/, /^(base|lado\w+|miolo)$/, 'o corpo assenta no rodapé'],
  [/^(lado\w+|topo|base|miolo)$/, /^(lado\w+|topo|base|miolo)$/, 'emenda do corpo'],
  [/^(folha\d)$/, /^(lado\w+|topo|base|miolo)$/, 'a folha corre dentro do quadro'],
  [/^(folha\d)$/, /^(painel\w+|puxador\d)$/, 'painel e puxador presos na folha'],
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
  meta: { nome: 'jp-guarda-roupa-pequeno', desc: 'guarda-roupa pequeno de madeira com duas folhas de correr' },
  PARAMS: TABELA,
  MATERIAIS: {
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-clara': { tipo: 'liso', cor: '#C99A66' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'guarda-roupa pequeno de madeira com duas folhas de correr',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: 2000 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
