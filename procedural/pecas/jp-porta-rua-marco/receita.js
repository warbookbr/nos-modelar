/* jp-porta-rua-marco — marco da porta de entrada de correr, com soleira, molduras, verga, travessa e vidro da bandeira, com o vão das folhas aberto.
 *
 * Tem as medidas e o referencial de jp-porta-correr. O vão das folhas vai de x -835 a 835 e de y 50 a 1950.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1850, altura: 2350, moldura: 90, saliencia: 80, folha_altura: 1900, soleira: 50 };

export function derivar(T) {
  const h = T.largura / 2, b = T.moldura, p = T.saliencia, s = T.soleira, y1 = T.altura, yf = s + T.folha_altura;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  return [
    c('soleira', 'cinza', -h - 60, h + 60, 0, s, 0, 160, 8),
    c('molduraEsq', 'madeira-escura', -h, -h + b, s, y1, 0, p, 8),
    c('molduraDir', 'madeira-escura', h - b, h, s, y1, 0, p, 8),
    c('verga', 'madeira-escura', -h + b, h - b, y1 - b, y1, 0, p, 8),
    c('travessaBandeira', 'madeira-escura', -h + b, h - b, yf, yf + 60, 0, p - 10, 6),
    c('vidroBandeira', 'cortina', -h + b, h - b, yf + 60, y1 - b, 0, 12),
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
  [/^(moldura\w+|verga|travessaBandeira)$/, /^(moldura\w+|verga|travessaBandeira)$/, 'emenda do marco'],
  [/^(moldura\w+)$/, /^(soleira)$/, 'o marco assenta na soleira'],
  [/^(vidroBandeira)$/, /^(moldura\w+|verga|travessaBandeira)$/, 'o vidro preenche a bandeira'],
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
  meta: { nome: 'jp-porta-rua-marco', desc: 'marco da porta de entrada de correr, com soleira, molduras, verga, travessa e vidro da bandeira, com o vão das folhas aberto' },
  PARAMS: TABELA,
  MATERIAIS: {
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'cortina': { tipo: 'liso', cor: '#EFE6D2' },
    'cinza': { tipo: 'liso', cor: '#8E908C' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    objeto: 'marco da porta de entrada de correr, com soleira, molduras, verga, travessa e vidro da bandeira, com o vão das folhas aberto',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: 2350 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
