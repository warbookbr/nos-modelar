/* jp-vaso-planta — vaso de barro com arbusto de folhagem em massas angulosas.
 *
 * O arbusto é um conjunto de blocos chanfrados, para ler como massa de folhas de longe.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { raio: 190, altura_vaso: 300, borda: 40, altura: 900 };

export function derivar(T) {
  const v = T.altura_vaso;
  const cil = (nome, material, raio, y, altura) => ({ nome, material, eixo: 'y', raio, altura, lados: 10, em: [0, y, 0], forma: 'cilindro' });
  const c = (nome, x, y, z, l, a) => ({ nome, material: 'folha', x0: x - l / 2, x1: x + l / 2, y0: y, y1: y + a, z0: z - l / 2, z1: z + l / 2, chanfro: Math.min(l, a) * 0.29 });
  return [
    cil('vaso', 'barro', T.raio * 0.86, 0, v - T.borda), cil('borda', 'barro', T.raio, v - T.borda, T.borda), cil('caule', 'madeira-escura', 28, v, 90),
    c('folhaBase', 0, v + 90, 0, 460, 270), c('folhaTopo', 30, v + 360, -10, 320, 240),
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
  [/^(borda)$/, /^(caule)$/, 'o caule nasce no topo da borda, onde fica a terra'],
  [/^(borda)$/, /^(vaso)$/, 'a borda assenta no corpo do vaso'],
  [/^(caule)$/, /^(folhaBase)$/, 'a folhagem começa no fim do caule'],
  [/^(folhaBase)$/, /^(folhaTopo)$/, 'a massa de cima assenta na de baixo'],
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
  meta: { nome: 'jp-vaso-planta', desc: 'vaso de barro com arbusto de folhagem em massas angulosas' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'barro': { tipo: 'liso', cor: '#B5653F' },
    'folha': { tipo: 'liso', cor: '#5F9A3C' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
  },
  TOPO: { origem: 'centro da base no chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'vaso de barro com arbusto de folhagem em massas angulosas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: 900 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face', 'mais de quatro cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
