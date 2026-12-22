/* jp-quadro — quadro de parede com paisagem abstrata em blocos de cor.
 *
 * A paisagem tem céu, sol, dois montes e uma colina em relevo sobre o fundo; o monte é um quadrado girado, com a metade de baixo atrás da colina.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 600, profundidade: 30, altura: 450, moldura: 40, fundo: 10 };

export function derivar(T) {
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => ({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, raio, em, altura, lados = 12, eixo = 'y') => ({ nome, material, eixo, raio, altura, lados, em, forma: 'cilindro' });
  const h = T.largura / 2, H = T.altura, d = T.profundidade, q = T.moldura, f = T.fundo, x = h - q, chao = q + 95;
  const monte = (nome, x, y, lado) => ({ ...c(nome, 'tecido-azul', x - lado / 2, x + lado / 2, y - lado / 2, y + lado / 2, f, f + 5), giro: { eixo: 'z', graus: 45, pivo: [x, y, 0] } });
  return [
    c('molduraBaixo', 'madeira-escura', -h, h, 0, q, 0, d), c('molduraTopo', 'madeira-escura', -h, h, H - q, H, 0, d),
    c('molduraEsq', 'madeira-escura', -h, -x, q, H - q, 0, d), c('molduraDir', 'madeira-escura', x, h, q, H - q, 0, d),
    c('ceu', 'vidro-cortina', -x, x, q, H - q, 0, f),
    c('colina', 'tecido-verde', -x, x, q, chao, f + 5, f + 10), monte('monteEsq', -100, 165, 174), monte('monteDir', 120, 130, 124),
    cil('sol', 'amarelo', 46, [150, 325, f], 5, 12, 'z'),
  ];
}

const m = (mm) => mm / 1000;

/** Os PASSOS em metro: a forma, a `parte` e o `material` de cada sólido. */
export function gerarPassos(T) {
  const passos = [];
  derivar(T).forEach((c, i) => {
    const id = i + 1;
    let op = 'cubo';
    if (c.raio) {
      op = 'cilindro';
      passos.push([op, { origemId: id, eixo: c.eixo, raio: m(c.raio), altura: m(c.altura), lados: c.lados, em: c.em.map(m) }]);
    } else {
      const caixa = { origemId: id, larg: m(c.x1 - c.x0), alt: m(c.y1 - c.y0), prof: m(c.z1 - c.z0), em: [m((c.x0 + c.x1) / 2), m(c.y0), m((c.z0 + c.z1) / 2)] };
      if (c.chanfro) { op = 'chamferBox'; caixa.chanfro = m(c.chanfro); }
      passos.push([op, caixa]);
    }
    const sel = c.raio ? { alias: c.nome } : { origem: { op, id } };
    passos.push(['parte', { nome: c.nome, sel }], ['material', { sel, usa: c.material }]);
    if (c.giro) passos.push(['rotaciona', { eixo: c.giro.eixo, graus: c.giro.graus, pivo: c.giro.pivo.map(m), sel }]);
  });
  return passos;
}

/* O cilindro tem três origens: a lateral e as duas tampas. */
export const ALIASES = derivar(TABELA).map((c, i) => [c, i + 1]).filter(([c]) => c.raio)
  .map(([c, id]) => [c.nome, { unir: [{ origem: { op: 'cilindro', id } }, { origem: { op: 'cilindro', id, tampa: 'fundo' } }, { origem: { op: 'cilindro', id, tampa: 'topo' } }] }]);

/** Forma de cada parte em palavras, com o material e a medida em milímetro. */
const descreve = (c) => c.raio
  ? `cilindro de ${c.material}, raio ${Math.round(c.raio)} e comprimento ${Math.round(c.altura)} mm`
  : `caixa de ${c.material}, ${Math.round(c.x1 - c.x0)} x ${Math.round(c.y1 - c.y0)} x ${Math.round(c.z1 - c.z0)} mm${c.giro ? `, girada ${Math.round(c.giro.graus)} graus no eixo ${c.giro.eixo}` : ''}`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(moldura\w+)$/, /^(moldura\w+)$/, 'as réguas se encontram no canto da moldura'],
  [/^(moldura\w+)$/, /^(ceu|colina)$/, 'a tela encaixa na moldura'],
  [/^(ceu)$/, /^(monte\w+|sol)$/, 'o bloco de cor assenta no fundo'],
  [/^(colina)$/, /^(monte\w+)$/, 'a colina passa na frente do monte'],
];
const limites = (c) => {
  if (!c.raio) return [[c.x0, c.x1], [c.y0, c.y1], [c.z0, c.z1]];
  const [x, y, z] = c.em, r = c.raio;
  return c.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + c.altura]] : [[x - r, x + r], [y, y + c.altura], [z - r, z + r]];
};
/** Peça girada vale pela regra de APOIOS, sem conta de caixa. As demais encostam sem se atravessar: num eixo a sobra é zero, nos outros não há vão. */
const encostam = (a, b) => {
  if (a.giro || b.giro) return true;
  const A = limites(a), B = limites(b);
  const sobra = A.map((l, i) => Math.min(l[1], B[i][1]) - Math.max(l[0], B[i][0]));
  return sobra.every((s) => s > -0.01) && sobra.some((s) => s < 0.01);
};
const CONTATOS = derivar(TABELA).flatMap((a, i, todas) => todas.slice(i + 1).flatMap((b) => {
  const regra = APOIOS.find(([p, q]) => (p.test(a.nome) && q.test(b.nome)) || (p.test(b.nome) && q.test(a.nome)));
  return regra && encostam(a, b) ? [{ par: [a.nome, b.nome], motivo: regra[2] }] : [];
}));

const receita = {
  meta: { nome: 'jp-quadro', desc: 'quadro de parede com paisagem abstrata em blocos de cor' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'vidro-cortina': { tipo: 'liso', cor: '#AFCBD1' },
    'tecido-verde': { tipo: 'liso', cor: '#7C9A6A' },
    'amarelo': { tipo: 'liso', cor: '#E0B040' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'quadro de parede com paisagem abstrata em blocos de cor',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 600 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'medida externa diferente da TABELA', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
