/* jp-planta-interna — planta de interior alta em vaso claro, com folhagem em três massas chanfradas.
 *
 * As massas sobem deslocadas uma da outra, para a silhueta não ficar simétrica.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 450, profundidade: 450, altura: 1100, vaso: 250, borda: 40 };

export function derivar(T) {
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => ({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, raio, em, altura, lados = 12, eixo = 'y') => ({ nome, material, eixo, raio, altura, lados, em, forma: 'cilindro' });
  const h = T.largura / 2, v = T.vaso, y0 = v + T.borda + 150, y1 = y0 + 300, y2 = y1 + 210;
  const massa = (nome, material, x, z, lado, ya, yb) => c(nome, material, x - lado / 2, x + lado / 2, ya, yb, z - lado / 2, z + lado / 2, Math.min(lado, yb - ya) * 0.29);
  return [
    cil('vaso', 'branco', 125, [0, 0, 0], v), cil('borda', 'branco', 148, [0, v, 0], T.borda),
    cil('terra', 'madeira-escura', 120, [0, v + T.borda, 0], 6, 8), c('caule', 'madeira-escura', -20, 20, v + T.borda + 6, y0, -20, 20),
    massa('folhaBase', 'folha', 0, 0, 2 * h, y0, y1), massa('folhaMeio', 'tecido-verde', 45, -30, 330, y1, y2), massa('folhaTopo', 'folha', -20, 15, 230, y2, T.altura),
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
  [/^(vaso)$/, /^(borda)$/, 'a borda assenta no vaso'],
  [/^(borda)$/, /^(terra)$/, 'a terra enche a borda'],
  [/^(terra)$/, /^(caule)$/, 'o caule nasce na terra'],
  [/^(caule)$/, /^(folhaBase)$/, 'a folhagem começa no fim do caule'],
  [/^(folha\w+)$/, /^(folha\w+)$/, 'a massa de cima assenta na de baixo'],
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
  meta: { nome: 'jp-planta-interna', desc: 'planta de interior alta em vaso claro, com folhagem em três massas chanfradas' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'branco': { tipo: 'liso', cor: '#F1EFE8' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'folha': { tipo: 'liso', cor: '#5F9A3C' },
    'tecido-verde': { tipo: 'liso', cor: '#7C9A6A' },
  },
  TOPO: { origem: 'centro da base no chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'planta de interior alta em vaso claro, com folhagem em três massas chanfradas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 450 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'medida externa diferente da TABELA', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
