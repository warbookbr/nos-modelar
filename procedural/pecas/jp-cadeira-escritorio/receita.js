/* jp-cadeira-escritorio — cadeira de escritório com base em cruz, quatro rodízios, assento e encosto estofados.
 *
 * O encosto fica no lado -z e o assento olha para +z.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 400, profundidade: 400, altura: 900, rodizio: 28, assento_y: 420, assento_altura: 80, encosto_y: 570, encosto_espessura: 62 };

export function derivar(T) {
  const h = T.largura / 2, r = T.rodizio, ya = 2 * r, ys = T.assento_y, zh = -h + 24;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, altura, lados, em) => ({ nome, material, eixo, raio, altura, lados, em, forma: 'cilindro' });
  const lista = [
    c('cubo', 'metal-escuro', -42, 42, ya - 6, ya + 50, -42, 42, 8),
    cil('coluna', 'metal-escuro', 'y', 26, ys - 24 - ya - 50, 10, [0, ya + 50, 0]),
    c('prato', 'metal-escuro', -110, 110, ys - 24, ys, -110, 110),
    c('assento', 'tecido-azul', -h + 5, h - 5, ys, ys + T.assento_altura, zh + 10, h, 26),
    c('suporte', 'metal-escuro', -35, 35, ys - 24, ys, -h, -110),
    c('haste', 'metal-escuro', -35, 35, ys, T.encosto_y + 170, -h, zh),
    c('encosto', 'tecido-azul', -h + 15, h - 15, T.encosto_y, T.altura, zh, zh + T.encosto_espessura, 24),
  ];
  for (const [nome, sx, sz] of [['Esq', -1, 0], ['Dir', 1, 0], ['Tras', 0, -1], ['Frente', 0, 1]]) {
    const faixa = (s) => (s ? [Math.min(s * 42, s * (h - 4)), Math.max(s * 42, s * (h - 4))] : [-20, 20]);
    const [x0, x1] = faixa(sx), [z0, z1] = faixa(sz);
    lista.push(c(`braco${nome}`, 'metal-escuro', x0, x1, ya, ya + 32, z0, z1));
    /* A roda gira no sentido do braço, com o eixo atravessado a ele. */
    lista.push(cil(`rodizio${nome}`, 'preto', sx ? 'z' : 'x', r, 36, 12, sx ? [sx * (h - r), r, -18] : [-18, r, sz * (h - r)]));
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
  [/^(cubo)$/, /^(coluna|braco\w+)$/, 'a coluna e os braços nascem no cubo da base'],
  [/^(braco\w+)$/, /^(rodizio\w+)$/, 'o braço assenta no rodízio'],
  [/^(prato)$/, /^(coluna|assento|suporte)$/, 'o prato une a coluna ao assento'],
  [/^(suporte)$/, /^(haste|assento)$/, 'o suporte segura a haste do encosto'],
  [/^(haste)$/, /^(encosto)$/, 'o encosto prende na haste'],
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
  meta: { nome: 'jp-cadeira-escritorio', desc: 'cadeira de escritório com base em cruz, quatro rodízios, assento e encosto estofados' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'preto': { tipo: 'liso', cor: '#2E2C2B' },
  },
  TOPO: { origem: 'centro da base; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'cadeira de escritório com base em cruz, quatro rodízios, assento e encosto estofados',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: 900 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
