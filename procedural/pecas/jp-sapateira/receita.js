/* jp-sapateira — sapateira de entrada com duas portas claras e nicho aberto com um par de sapatos.
 *
 * O nicho fica acima das portas, para o par de sapatos aparecer de longe. O tampo passa da frente.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 950, profundidade: 350, altura: 1000, chapa: 35, rodape: 60, nicho: 700 };

export function derivar(T) {
  const c = (nome, material, x0, x1, ya, yb, za, zb, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0: za, z1: zb, chanfro });
  const h = T.largura / 2, k = T.chapa, y1 = T.altura - k, hi = h - k, r = T.rodape, n = T.nicho, w = 'madeira', z = 320;
  const lista = [
    c('rodape', 'madeira-escura', -h + 30, h - 30, 0, r, 15, 290),
    c('fundoMovel', w, -h, h, r, r + k, 0, z), c('tampo', w, -h, h, y1, T.altura, 0, T.profundidade, 10),
    c('lateralEsq', w, -h, -hi, r + k, y1, 0, z), c('lateralDir', w, hi, h, r + k, y1, 0, z),
    c('costas', 'madeira-escura', -hi, hi, r + k, y1, 0, 15), c('prateleira', w, -hi, hi, n - k, n, 15, z),
    c('portaEsq', 'madeira-clara', -hi + 4, -4, r + k, n - k, 300, 328, 6), c('portaDir', 'madeira-clara', 4, hi - 4, r + k, n - k, 300, 328, 6),
    c('puxadorEsq', 'madeira-escura', -65, -40, 370, 530, 328, 344), c('puxadorDir', 'madeira-escura', 40, 65, 370, 530, 328, 344),
  ];
  for (const [lado, x] of [['Esq', -270], ['Dir', -130]]) {
    lista.push(c(`sola${lado}`, 'branco', x, x + 110, n, n + 25, 40, 310));
    lista.push(c(`cano${lado}`, 'tecido-vermelho', x + 6, x + 104, n + 25, n + 125, 46, 170, 14));
    lista.push(c(`bico${lado}`, 'tecido-vermelho', x + 6, x + 104, n + 25, n + 80, 170, 304, 20));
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
  [/^(rodape)$/, /^(fundoMovel)$/, 'o móvel assenta no rodapé'],
  [/^(fundoMovel|tampo)$/, /^(lateral\w+|costas)$/, 'as chapas verticais ficam entre o fundo e o tampo'],
  [/^(lateral\w+)$/, /^(costas|prateleira)$/, 'as chapas prendem nas laterais'],
  [/^(costas)$/, /^(prateleira)$/, 'a prateleira encosta nas costas'],
  [/^(fundoMovel|prateleira)$/, /^(porta\w+)$/, 'a porta fecha entre o fundo e a prateleira'],
  [/^(porta\w+)$/, /^(puxador\w+)$/, 'o puxador prende na porta'],
  [/^(prateleira)$/, /^(sola\w+)$/, 'o sapato assenta na prateleira do nicho'],
  [/^(sola\w+)$/, /^(cano\w+|bico\w+)$/, 'o sapato fica sobre a sola'],
  [/^(cano\w+)$/, /^(bico\w+)$/, 'o bico continua o cano do sapato'],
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
  meta: { nome: 'jp-sapateira', desc: 'sapateira de entrada com duas portas claras e nicho aberto com um par de sapatos' },
  PARAMS: TABELA,
  MATERIAIS: {
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-clara': { tipo: 'liso', cor: '#C99A66' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
    'branco': { tipo: 'liso', cor: '#F1EFE8' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'sapateira de entrada com duas portas claras e nicho aberto com um par de sapatos',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 950 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
