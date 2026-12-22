/* jp-criado — criado-mudo de madeira com uma gaveta em cima e um nicho aberto embaixo.
 *
 * O puxador é redondo e não passa da frente do tampo.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 400, profundidade: 400, altura: 500, pe: 60, chapa: 30, tampo: 35, gaveta: 175 };

export function derivar(T) {
  const h = T.largura / 2, d = T.profundidade, k = T.chapa, p = T.pe, yt = T.altura - T.tampo, yg = yt - T.gaveta, zf = d - 20;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, altura, lados, em) => ({ nome, material, eixo, raio, altura, lados, em, forma: 'cilindro' });
  const lista = [
    c('tampo', 'madeira-clara', -h, h, yt, T.altura, 0, d, 10),
    c('ladoEsq', 'madeira', -h + 10, -h + 10 + k, p, yt, 0, zf), c('ladoDir', 'madeira', h - 10 - k, h - 10, p, yt, 0, zf),
    c('base', 'madeira', -h + 10 + k, h - 10 - k, p, p + k, 0, zf),
    c('fundo', 'madeira-escura', -h + 10 + k, h - 10 - k, p + k, yt, 0, 20),
    c('gaveta', 'madeira-clara', -h + 14 + k, h - 14 - k, yg, yt - 4, 20, d - 12, 6),
    cil('puxador', 'metal-escuro', 'z', 20, 12, 12, [0, yg + T.gaveta / 2, d - 12]),
  ];
  for (const [lado, x] of [['Esq', -h + 20], ['Dir', h - 65]]) {
    lista.push(c(`peFrente${lado}`, 'madeira-escura', x, x + 45, 0, p, zf - 60, zf - 15), c(`peFundo${lado}`, 'madeira-escura', x, x + 45, 0, p, 10, 55));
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
  [/^(tampo)$/, /^(lado\w+)$/, 'o tampo assenta nas laterais'],
  [/^(lado\w+|base)$/, /^(pe\w+)$/, 'o corpo assenta nos pés'],
  [/^(base|fundo)$/, /^(lado\w+|base|fundo|gaveta|tampo)$/, 'emenda do corpo'],
  [/^(gaveta)$/, /^(puxador)$/, 'o puxador prende na frente da gaveta'],
];
const limites = (c) => {
  if (!c.raio) return [[c.x0, c.x1], [c.y0, c.y1], [c.z0, c.z1]];
  const [x, y, z] = c.em, r = c.raio;
  const L = c.altura;
  return { x: [[x, x + L], [y - r, y + r], [z - r, z + r]], y: [[x - r, x + r], [y, y + L], [z - r, z + r]], z: [[x - r, x + r], [y - r, y + r], [z, z + L]] }[c.eixo];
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
  meta: { nome: 'jp-criado', desc: 'criado-mudo de madeira com uma gaveta em cima e um nicho aberto embaixo' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-clara': { tipo: 'liso', cor: '#C99A66' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'criado-mudo de madeira com uma gaveta em cima e um nicho aberto embaixo',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: 500 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
