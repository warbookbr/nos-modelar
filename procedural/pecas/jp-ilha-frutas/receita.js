/* jp-ilha-frutas — ilha de quitanda com caixotes vazios dos dois lados e um degrau no meio.
 *
 * Vista de todos os lados. As frutas são peças à parte (jp-produto-…).
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro do chão; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1800, profundidade: 1000, altura: 950 };

export function derivar(T) {
  const { largura: L, profundidade: D } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const h = L / 2; c('rodape', 'madeira-escura', -h + 60, h - 60, 0, 80, 60, D - 60); c('corpo', 'madeira', -h + 30, h - 30, 80, 610, 30, D - 30); c('tampo', 'madeira-clara', -h, h, 610, 640, 0, D); c('degrau', 'madeira-clara', -h + 30, h - 30, 640, 820, 300, 700);
  [[0, 18], [D - 18, D]].forEach(([a, b], i) => c(`beira${i}`, 'madeira-clara', -h, h, 640, 710, a, b)); [[300, 318], [682, 700]].forEach(([a, b], i) => c(`alta${i}`, 'madeira', -h + 30, h - 30, 820, 880, a, b));
  [[18, 300], [700, D - 18]].forEach(([a, b], i) => [-h, -309, 291, h - 18].forEach((x, k) => c(`divisa${i}${k}`, 'madeira', x, x + 18, 640, 700, a, b)));
  [[-6, 0], [D, D + 6]].forEach(([a, b], i) => { c(`faixa${i}`, 'tecido-verde', -h + 100, h - 100, 622, 690, a, b); [-600, 0, 600].forEach((x, k) => c(`preco${i}${k}`, k % 2 ? 'rotulo-amarelo' : 'branco', x - 60, x + 60, 690, 770, a, b)); });
  return lista;
}

const m = (mm) => mm / 1000;

/** Os PASSOS em metro: a forma, a `parte` e o `material` de cada sólido. */
export function gerarPassos(T) {
  const passos = [];
  derivar(T).forEach((s, i) => {
    const id = i + 1;
    let op = 'cubo';
    if (s.raio) {
      op = 'cilindro';
      passos.push([op, { origemId: id, eixo: s.eixo, raio: m(s.raio), altura: m(s.altura), lados: s.lados, em: s.em.map(m) }]);
    } else {
      const caixa = { origemId: id, larg: m(s.x1 - s.x0), alt: m(s.y1 - s.y0), prof: m(s.z1 - s.z0), em: [m((s.x0 + s.x1) / 2), m(s.y0), m((s.z0 + s.z1) / 2)] };
      if (s.chanfro) { op = 'chamferBox'; caixa.chanfro = m(s.chanfro); }
      passos.push([op, caixa]);
    }
    const sel = s.raio ? { alias: s.nome } : { origem: { op, id } };
    passos.push(['parte', { nome: s.nome, sel }], ['material', { sel, usa: s.material }]);
  });
  return passos;
}

/* O cilindro tem três origens: a lateral e as duas tampas. */
export const ALIASES = derivar(TABELA).map((s, i) => [s, i + 1]).filter(([s]) => s.raio)
  .map(([s, id]) => [s.nome, { unir: [{ origem: { op: 'cilindro', id } }, { origem: { op: 'cilindro', id, tampa: 'fundo' } }, { origem: { op: 'cilindro', id, tampa: 'topo' } }] }]);

/** Forma de cada parte em palavras, com o material e a medida em milímetro. */
const descreve = (s) => s.raio
  ? `cilindro de ${s.material}, raio ${Math.round(s.raio)} e comprimento ${Math.round(s.altura)} mm`
  : `caixa de ${s.material}, ${Math.round(s.x1 - s.x0)} x ${Math.round(s.y1 - s.y0)} x ${Math.round(s.z1 - s.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(rodape)$/, /^(corpo)$/, 'o corpo assenta no rodapé'],
  [/^(corpo)$/, /^(tampo)$/, 'o tampo fecha o corpo'],
  [/^(tampo)$/, /^(degrau|beira\d|divisa\w+|faixa\d)$/, 'assenta no tampo'],
  [/^(beira\d)$/, /^(divisa\w+|faixa\d|preco\w+)$/, 'prende na beira do caixote'],
  [/^(degrau)$/, /^(alta\d|divisa\w+)$/, 'prende no degrau'],
  [/^(faixa\d)$/, /^(preco\w+)$/, 'a etiqueta prende na faixa'],
];
const limites = (s) => {
  if (!s.raio) return [[s.x0, s.x1], [s.y0, s.y1], [s.z0, s.z1]];
  const [x, y, z] = s.em, r = s.raio;
  return s.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + s.altura]] : [[x - r, x + r], [y, y + s.altura], [z - r, z + r]];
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
  meta: { nome: 'jp-ilha-frutas', desc: 'ilha de quitanda com caixotes vazios dos dois lados e um degrau no meio' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'tecido-verde': { tipo: 'liso', cor: '#7C9A6A' },
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'ilha de quitanda com caixotes vazios dos dois lados e um degrau no meio',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1800 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
