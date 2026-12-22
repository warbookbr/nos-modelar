/* jp-mochila — mochila de emergência vermelha com bolso na frente, faixa clara e alças.
 *
 * O bolso da frente tem uma faixa amarela; as duas alças ficam nas costas.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 350, profundidade: 250, altura: 500, corpo: 340, tampa: 125 };

export function derivar(T) {
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => ({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const h = T.largura / 2, d = T.profundidade / 2, y = T.corpo, topo = y + T.tampa, x = h - 28, zf = d - 52, zt = -d + 26;
  return [
    c('corpo', 'tecido-vermelho', -x, x, 0, y, zt, zf, 24), c('tampa', 'tecido-vermelho', -x - 8, x + 8, y, topo, zt, zf + 14, 34),
    c('bolso', 'tecido-vermelho', -105, 105, 35, 230, zf, d - 5, 18), c('faixa', 'amarelo', -80, 80, 115, 150, d - 5, d),
    c('bolsoEsq', 'metal-escuro', -h, -x, 40, 200, -60, 40), c('bolsoDir', 'metal-escuro', x, h, 40, 200, -60, 40),
    c('fivela', 'amarelo', -22, 22, 262, y - 6, zf, zf + 12),
    c('alcaEsq', 'metal-escuro', -100, -50, 40, y - 30, -d, zt), c('alcaDir', 'metal-escuro', 50, 100, 40, y - 30, -d, zt),
    c('pegaEsq', 'metal-escuro', -55, -37, topo, T.altura - 14, -30, 0), c('pegaDir', 'metal-escuro', 37, 55, topo, T.altura - 14, -30, 0), c('pegaBarra', 'metal-escuro', -55, 55, T.altura - 14, T.altura, -30, 0),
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
  });
  return passos;
}

/* O cilindro tem três origens: a lateral e as duas tampas. */
export const ALIASES = derivar(TABELA).map((c, i) => [c, i + 1]).filter(([c]) => c.raio)
  .map(([c, id]) => [c.nome, { unir: [{ origem: { op: 'cilindro', id } }, { origem: { op: 'cilindro', id, tampa: 'fundo' } }, { origem: { op: 'cilindro', id, tampa: 'topo' } }] }]);

/** Forma de cada parte em palavras, com o material e a medida em milímetro. */
const descreve = (c) => c.raio
  ? `cilindro de ${c.material}, raio ${Math.round(c.raio)} e comprimento ${Math.round(c.altura)} mm`
  : `caixa de ${c.material}, ${Math.round(c.x1 - c.x0)} x ${Math.round(c.y1 - c.y0)} x ${Math.round(c.z1 - c.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(corpo)$/, /^(tampa)$/, 'a tampa fecha o corpo'],
  [/^(corpo)$/, /^(bolso\w*|alca\w+|fivela)$/, 'o bolso, a alça e a fivela são costurados no corpo'],
  [/^(bolso)$/, /^(faixa)$/, 'a faixa é costurada no bolso'],
  [/^(tampa)$/, /^(pega\w+)$/, 'a pega é costurada na tampa'],
  [/^(pegaBarra)$/, /^(pega\w+)$/, 'a barra une as pontas da pega'],
];
const limites = (c) => {
  if (!c.raio) return [[c.x0, c.x1], [c.y0, c.y1], [c.z0, c.z1]];
  const [x, y, z] = c.em, r = c.raio;
  return c.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + c.altura]] : [[x - r, x + r], [y, y + c.altura], [z - r, z + r]];
};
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
  meta: { nome: 'jp-mochila', desc: 'mochila de emergência vermelha com bolso na frente, faixa clara e alças' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
    'amarelo': { tipo: 'liso', cor: '#E0B040' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
  },
  TOPO: { origem: 'centro da base no chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'mochila de emergência vermelha com bolso na frente, faixa clara e alças',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 350 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'medida externa diferente da TABELA', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
