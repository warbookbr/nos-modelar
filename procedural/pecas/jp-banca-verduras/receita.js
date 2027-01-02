/* jp-banca-verduras — banca de quitanda em três degraus com caixotes de madeira vazios.
 *
 * Os degraus sobem para a parede. Frutas e verduras são peças à parte (jp-produto-…).
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1600, profundidade: 800, altura: 1000 };

export function derivar(T) {
  const { largura: L, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const h = L / 2;
  [[0, 530, 800], [1, 265, 530], [2, 0, 265]].forEach(([i, a, b]) => { const y = 480 + i * 190; c(`corpo${i}`, 'madeira', -h + 30, h - 30, 0, y - 30, a, b - (i ? 0 : 25)); c(`tampo${i}`, 'madeira-clara', -h, h, y - 30, y, a, b);
    c(`frente${i}`, 'madeira-clara', -h, h, y, y + 70, b - 18, b); [-h, -h / 2 + 3, -9, h / 2 - 9, h - 18].forEach((x, k) => c(`divisa${i}${k}`, 'madeira', x, x + 18, y, y + 60, i === 2 ? 18 : a, b - 18)); });
  c('costas', 'madeira-clara', -h, h, 860, A, 0, 18); c('saia', 'tecido-verde', -h + 30, h - 30, 60, 400, 775, 787);
  [-560, -190, 180, 550].forEach((x, k) => { c(`haste${k}`, 'madeira-escura', x - 6, x + 6, 550, 640, 790, 800); c(`preco${k}`, k % 2 ? 'rotulo-amarelo' : 'branco', x - 65, x + 65, 640, 720, 790, 800); });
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
  [/^(corpo\d)$/, /^(corpo\d|tampo\d|saia)$/, 'os degraus são uma peça só de madeira'],
  [/^(tampo\d)$/, /^(frente\d|divisa\w+|costas|corpo\d)$/, 'o caixote assenta no degrau'],
  [/^(frente\d)$/, /^(divisa\w+|haste\d|frente\d)$/, 'a divisa e a etiqueta prendem na tábua da frente'],
  [/^(haste\d)$/, /^(preco\d)$/, 'a etiqueta fica na haste'],
  [/^(divisa\w+)$/, /^(costas|corpo\d)$/, 'a divisa encosta na tábua do fundo'],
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
  meta: { nome: 'jp-banca-verduras', desc: 'banca de quitanda em três degraus com caixotes de madeira vazios' },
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
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'banca de quitanda em três degraus com caixotes de madeira vazios',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1600 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
