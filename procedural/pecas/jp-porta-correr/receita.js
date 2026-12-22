/* jp-porta-correr — porta de entrada de correr em madeira ripada, com duas folhas, bandeira de vidro e soleira.
 *
 * A folha da direita corre na frente da esquerda. As ripas verticais ficam sobre vidro claro, com travessa a um terço da altura.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1850, altura: 2350, moldura: 90, saliencia: 80, folha_altura: 1900, montante: 60, ripas: 7, ripa: 22, soleira: 50 };

export function derivar(T) {
  const h = T.largura / 2, b = T.moldura, p = T.saliencia, s = T.soleira, y1 = T.altura, yf = s + T.folha_altura, k = T.montante;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const lista = [
    c('soleira', 'cinza', -h - 60, h + 60, 0, s, 0, 160, 8),
    c('molduraEsq', 'madeira-escura', -h, -h + b, s, y1, 0, p, 8),
    c('molduraDir', 'madeira-escura', h - b, h, s, y1, 0, p, 8),
    c('verga', 'madeira-escura', -h + b, h - b, y1 - b, y1, 0, p, 8),
    c('travessaBandeira', 'madeira-escura', -h + b, h - b, yf, yf + 60, 0, p - 10, 6),
    c('vidroBandeira', 'cortina', -h + b, h - b, yf + 60, y1 - b, 0, 12),
    c('vidro', 'cortina', -h + b, h - b, s, yf, 0, 8),
  ];
  const folha = (lado, x0, x1, z) => {
    const y = s, e = 24, ym = s + 620;
    lista.push(
      c(`${lado}A`, 'madeira', x0, x0 + k, y, yf, z, z + e), c(`${lado}B`, 'madeira', x1 - k, x1, y, yf, z, z + e),
      c(`${lado}Topo`, 'madeira', x0 + k, x1 - k, yf - k, yf, z, z + e), c(`${lado}Meio`, 'madeira', x0 + k, x1 - k, ym, ym + k, z, z + e),
      c(`${lado}Painel`, 'madeira', x0 + k, x1 - k, y, ym, z, z + e - 8));
    const vao = x1 - x0 - 2 * k;
    for (let i = 1; i <= T.ripas; i++) {
      const x = x0 + k + (vao * i) / (T.ripas + 1);
      lista.push(c(`${lado}Ripa${i}`, 'madeira', x - T.ripa / 2, x + T.ripa / 2, ym + k, yf - k, z, z + e - 6));
    }
  };
  folha('folhaEsq', -h + b, 30, 10);
  folha('folhaDir', -30, h - b, 36);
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
const descreve = (c) => c.raio
  ? `cilindro de ${c.material}, raio ${Math.round(c.raio)} e comprimento ${Math.round(c.altura)} mm`
  : `caixa de ${c.material}, ${Math.round(c.x1 - c.x0)} x ${Math.round(c.y1 - c.y0)} x ${Math.round(c.z1 - c.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(moldura\w+|verga|travessaBandeira)$/, /^(moldura\w+|verga|travessaBandeira)$/, 'emenda do marco'],
  [/^(moldura\w+)$/, /^(soleira)$/, 'o marco assenta na soleira'],
  [/^(vidro|vidroBandeira)$/, /^(moldura\w+|verga|travessaBandeira|soleira)$/, 'o vidro preenche o vão do marco'],
  [/^(folhaEsq\w+)$/, /^(folhaEsq\w+)$/, 'emenda da folha esquerda'],
  [/^(folhaDir\w+)$/, /^(folhaDir\w+)$/, 'emenda da folha direita'],
  [/^(folha\w+)$/, /^(moldura\w+|soleira|travessaBandeira)$/, 'a folha corre entre a soleira, o marco e a travessa'],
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
  meta: { nome: 'jp-porta-correr', desc: 'porta de entrada de correr em madeira ripada, com duas folhas, bandeira de vidro e soleira' },
  PARAMS: TABELA,
  MATERIAIS: {
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'cortina': { tipo: 'liso', cor: '#EFE6D2' },
    'cinza': { tipo: 'liso', cor: '#8E908C' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    objeto: 'porta de entrada de correr em madeira ripada, com duas folhas, bandeira de vidro e soleira',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: 2350 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de quatro cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
