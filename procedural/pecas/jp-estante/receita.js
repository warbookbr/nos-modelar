/* jp-estante — estante de parede com cinco prateleiras abertas, livros em blocos coloridos e duas caixas.
 *
 * Os livros têm alturas e larguras variadas, com vãos livres entre os grupos. As caixas têm um puxador na frente.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1200, profundidade: 350, altura: 1900, chapa: 35, rodape: 70, passo: 360 };

/* Por prateleira, de baixo para cima: início em x e os livros em sequência [cor, largura, altura]. */
const LIVROS = [
  [[150, [['tecido-vermelho', 90, 280], ['tecido-azul', 70, 250], ['tecido-verde', 110, 290], ['tecido-creme', 60, 240]]]],
  [[-540, [['tecido-azul', 100, 280], ['tecido-creme', 60, 240], ['tecido-vermelho', 80, 265]]], [120, [['tecido-verde', 80, 250], ['tecido-azul', 60, 285], ['tecido-vermelho', 110, 270]]]],
  [[-540, [['tecido-verde', 90, 260], ['tecido-vermelho', 60, 290]]]],
  [[-300, [['tecido-creme', 70, 270], ['tecido-azul', 110, 290], ['tecido-verde', 60, 245], ['tecido-vermelho', 90, 275]]]],
  [[-540, [['tecido-vermelho', 70, 250], ['tecido-verde', 100, 280], ['tecido-azul', 80, 260]]]],
];

export function derivar(T) {
  const c = (nome, material, x0, x1, ya, yb, za, zb, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0: za, z1: zb, chanfro });
  const h = T.largura / 2, k = T.chapa, y1 = T.altura - k, hi = h - k, w = 'madeira', d = T.profundidade;
  const lista = [
    c('tampo', w, -h, h, y1, T.altura, 0, d), c('lateralEsq', w, -h, -hi, 0, y1, 0, d - 8), c('lateralDir', w, hi, h, 0, y1, 0, d - 8),
    c('costas', w, -hi, hi, 0, y1, 0, 12), c('rodape', w, -hi, hi, 0, T.rodape, 290, 315),
  ];
  const topo = (i) => T.rodape + i * T.passo + k;
  LIVROS.forEach((grupos, i) => {
    lista.push(c(`prateleira${i + 1}`, w, -hi, hi, topo(i) - k, topo(i), 12, d - 20));
    grupos.forEach(([inicio, livros], g) => {
      let x = inicio;
      livros.forEach(([cor, larg, alt], j) => {
        lista.push(c(`livro${i + 1}${'ab'[g]}${j + 1}`, cor, x, x + larg, topo(i), topo(i) + alt, 70, 270 + ((i + j) % 3) * 15));
        x += larg + 5;
      });
    });
  });
  for (const [nome, i, x] of [['caixa1', 0, -520], ['caixa2', 2, 60]]) {
    lista.push(c(nome, 'tecido-creme', x, x + 440, topo(i), topo(i) + 240, 40, 305, 12));
    lista.push(c(`${nome}Puxador`, w, x + 160, x + 280, topo(i) + 140, topo(i) + 175, 305, 317));
  }
  lista.push(c('livroDeitado1', 'tecido-azul', 190, 480, topo(4), topo(4) + 55, 70, 290), c('livroDeitado2', 'tecido-creme', 210, 470, topo(4) + 55, topo(4) + 100, 80, 280));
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
  [/^(tampo)$/, /^(lateral\w+|costas)$/, 'o tampo assenta nas laterais e nas costas'],
  [/^(lateral\w+)$/, /^(costas|rodape|prateleira\d)$/, 'as chapas prendem nas laterais'],
  [/^(costas)$/, /^(prateleira\d)$/, 'a prateleira encosta nas costas'],
  [/^(rodape)$/, /^(prateleira1)$/, 'a primeira prateleira assenta no rodapé'],
  [/^(prateleira\d)$/, /^(livro\w+|caixa\d)$/, 'o objeto assenta na prateleira'],
  [/^(livroDeitado1)$/, /^(livroDeitado2)$/, 'os livros deitados ficam empilhados'],
  [/^(caixa\d)$/, /^(caixa\dPuxador)$/, 'o puxador prende na caixa'],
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
  meta: { nome: 'jp-estante', desc: 'estante de parede com cinco prateleiras abertas, livros em blocos coloridos e duas caixas' },
  PARAMS: TABELA,
  MATERIAIS: {
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
    'tecido-verde': { tipo: 'liso', cor: '#7C9A6A' },
    'tecido-creme': { tipo: 'liso', cor: '#E8DCC0' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'estante de parede com cinco prateleiras abertas, livros em blocos coloridos e duas caixas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1200 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
