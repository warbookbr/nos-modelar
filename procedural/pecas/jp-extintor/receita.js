/* jp-extintor — extintor vermelho em pé, com base escura, gatilho e mangueira na lateral.
 *
 * A mangueira sai da válvula e desce pela direita até o bico.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 180, profundidade: 180, altura: 500, base: 26, raio: 68, corpo: 345 };

export function derivar(T) {
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => ({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, raio, em, altura, lados = 12, eixo = 'y') => ({ nome, material, eixo, raio, altura, lados, em, forma: 'cilindro' });
  const h = T.largura / 2, r = T.raio, y = T.corpo, v = y + 62;
  return [
    cil('base', 'preto', h, [0, 0, 0], T.base, 8),
    cil('corpoBaixo', 'tecido-vermelho', r, [0, T.base, 0], 154), cil('faixa', 'papel', r + 1, [0, T.base + 154, 0], 66), cil('corpoCima', 'tecido-vermelho', r, [0, T.base + 220, 0], y - T.base - 220),
    cil('ombro', 'tecido-vermelho', 48, [0, y, 0], 32, 8), c('gargalo', 'metal-claro', -18, 18, y + 32, v, -18, 18),
    c('valvula', 'preto', -26, 26, v, v + 26, -24, 40), c('gatilho', 'preto', -16, 16, v + 50, T.altura, -30, 84), c('pino', 'preto', -13, 13, v + 26, v + 50, -26, 14),
    c('mangueiraTopo', 'preto', 26, h, v + 2, v + 24, -11, 11), c('mangueira', 'preto', h - 19, h, 150, v + 2, -11, 11), c('bico', 'preto', h - 19, h, 90, 150, -20, 20),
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
  [/^(base)$/, /^(corpoBaixo)$/, 'o corpo assenta na base'],
  [/^(faixa)$/, /^(corpo\w+)$/, 'a faixa clara envolve o corpo'],
  [/^(corpoCima)$/, /^(ombro)$/, 'o ombro fecha o corpo'],
  [/^(ombro)$/, /^(gargalo)$/, 'o gargalo nasce no ombro'],
  [/^(valvula)$/, /^(gargalo|pino|mangueiraTopo)$/, 'o pino e a mangueira saem da válvula, que assenta no gargalo'],
  [/^(pino)$/, /^(gatilho)$/, 'o pino segura o gatilho'],
  [/^(mangueira)$/, /^(mangueiraTopo|bico)$/, 'a mangueira liga a válvula ao bico'],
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
  meta: { nome: 'jp-extintor', desc: 'extintor vermelho em pé, com base escura, gatilho e mangueira na lateral' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'preto': { tipo: 'liso', cor: '#2E2C2B' },
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
    'papel': { tipo: 'liso', cor: '#F4EFE0' },
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
  },
  TOPO: { origem: 'centro da base no chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'extintor vermelho em pé, com base escura, gatilho e mangueira na lateral',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 180 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'medida externa diferente da TABELA', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
