/* jp-escrivaninha — escrivaninha de madeira com gaveteiro à direita e vão livre para as pernas à esquerda.
 *
 * O gaveteiro tem três gavetas, a de baixo mais alta.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1200, profundidade: 600, altura: 750, tampo: 45, gaveteiro: 380, recuo: 30, base: 45, lateral: 50 };

export function derivar(T) {
  const h = T.largura / 2, d = T.profundidade, a = T.recuo, yt = T.altura - T.tampo, xg = h - a - T.gaveteiro, zf = d - 50;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const lista = [
    c('tampo', 'madeira-clara', -h, h, yt, T.altura, 0, d, 12),
    c('lateral', 'madeira', -h + a, -h + a + T.lateral, 0, yt, 0, zf, 6),
    c('fundo', 'madeira', -h + a + T.lateral, xg, yt - 320, yt, 0, 25),
    c('rodape', 'madeira-escura', xg + 15, h - a - 15, 0, T.base, 0, zf - 25),
    c('gaveteiro', 'madeira', xg, h - a, T.base, yt, 0, zf),
  ];
  let y = T.base + 12;
  [280, 165, 165].forEach((alt, i) => {
    const n = i + 1, x0 = xg + 14, x1 = h - a - 14, xm = (x0 + x1) / 2, yp = y + alt - 60;
    lista.push(c(`gaveta${n}`, 'madeira-clara', x0, x1, y, y + alt, zf, zf + 20, 6), c(`puxador${n}`, 'metal-escuro', xm - 65, xm + 65, yp, yp + 22, zf + 20, zf + 36));
    y += alt + 12;
  });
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
  [/^(tampo)$/, /^(lateral|fundo|gaveteiro)$/, 'o tampo assenta nos apoios'],
  [/^(fundo)$/, /^(lateral|gaveteiro)$/, 'o painel do fundo trava os dois lados'],
  [/^(rodape)$/, /^(gaveteiro)$/, 'o gaveteiro assenta no rodapé'],
  [/^(gaveta\d)$/, /^(gaveteiro|puxador\d)$/, 'frente de gaveta e puxador'],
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
  meta: { nome: 'jp-escrivaninha', desc: 'escrivaninha de madeira com gaveteiro à direita e vão livre para as pernas à esquerda' },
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
    objeto: 'escrivaninha de madeira com gaveteiro à direita e vão livre para as pernas à esquerda',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1200 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
