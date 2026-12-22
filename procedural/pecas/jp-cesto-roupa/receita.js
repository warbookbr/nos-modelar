/* jp-cesto-roupa — cesto de roupa trançado com borda e roupa amontoada em cima.
 *
 * O trançado é uma pilha de faixas que alternam larga e estreita; a roupa passa da borda.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 450, profundidade: 350, altura: 550, faixas: 7, faixa: 58, recuo: 12, borda: 74 };

export function derivar(T) {
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => ({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const h = T.largura / 2, p = T.profundidade / 2, y = T.faixas * T.faixa, y1 = y + T.borda, H = T.altura, e = 28;
  const lista = [];
  for (let i = 0; i < T.faixas; i++) {
    const r = i % 2 ? T.recuo : 4;
    lista.push(c(`faixa${i + 1}`, i % 2 ? 'madeira' : 'madeira-clara', -h + r, h - r, i * T.faixa, (i + 1) * T.faixa, -p + r, p - r));
  }
  lista.push(
    c('bordaFrente', 'madeira', -h, h, y, y1, p - e, p), c('bordaTras', 'madeira', -h, h, y, y1, -p, -p + e),
    c('bordaEsq', 'madeira', -h, -h + e, y, y1, -p + e, p - e), c('bordaDir', 'madeira', h - e, h, y, y1, -p + e, p - e),
    c('roupaAzul', 'tecido-azul', -h + e + 4, 8, y, H, -p + e + 4, p - e - 4, 42), c('roupaCreme', 'tecido-creme', 12, h - e - 4, y, H - 34, -8, p - e - 4, 34), c('roupaVermelha', 'tecido-vermelho', 12, h - e - 4, y, H - 14, -p + e + 4, -12, 36),
  );
  return lista;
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
  [/^(faixa\d)$/, /^(faixa\d)$/, 'as faixas do trançado se apoiam uma na outra'],
  [/^(faixa\d)$/, /^(borda\w+|roupa\w+)$/, 'a borda fecha o trançado, e a roupa assenta dentro dela'],
  [/^(borda\w+)$/, /^(borda\w+)$/, 'as réguas se encontram no canto da borda'],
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
  meta: { nome: 'jp-cesto-roupa', desc: 'cesto de roupa trançado com borda e roupa amontoada em cima' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-clara': { tipo: 'liso', cor: '#C99A66' },
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
    'tecido-creme': { tipo: 'liso', cor: '#E8DCC0' },
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
  },
  TOPO: { origem: 'centro da base no chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'cesto de roupa trançado com borda e roupa amontoada em cima',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 450 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'medida externa diferente da TABELA', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
