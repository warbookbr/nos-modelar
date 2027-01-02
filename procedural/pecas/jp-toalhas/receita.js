/* jp-toalhas — estante aberta com toalhas dobradas, toalhas em rolo e cesto.
 *
 * Encosta na parede.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1200, profundidade: 500, altura: 1900 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2; [-h, h - 30].forEach((x, i) => c(`lado${i}`, 'madeira-clara', x, x + 30, 0, A, 0, D)); c('fundo', 'branco', -h + 30, h - 30, 60, A, 0, 15); [60, 560, 960, 1360, A - 30].forEach((y, i) => c(`tabua${i}`, 'madeira-clara', -h + 30, h - 30, y, y + 30, 15, D));
  c('cesto', 'papelao', -500, -40, 90, 400, 60, 460, 12); c('roupa', 'tecido-creme', -470, -70, 400, 460, 90, 430, 20); c('balde', 'rotulo-azul', 60, 420, 90, 360, 90, 430, 16);
  [590, 990].forEach((y, j) => [-540, -180, 180].forEach((x, k) => [0, 1, 2].slice(0, 3 - ((j + k) % 2)).forEach((n) => c(`dobrada${j}${k}${n}`, ['tecido-creme', 'rotulo-azul', 'branco', 'tecido-verde'][(j + k + n) % 4], x + 10, x + 340, y + n * 78, y + n * 78 + 78, 70, 440, 20))));
  for (let k = 0; k < 8; k++) cil(`rolo${k}`, k % 3 ? 'branco' : 'rotulo-rosa', 'z', 60, -470 + k * 134, 1450, 90, 340, 8);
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
  [/^(lado\d)$/, /^(fundo|tabua\d)$/, 'as tábuas prendem nos lados'],
  [/^(fundo)$/, /^(tabua\d)$/, 'a tábua encosta no fundo'],
  [/^(tabua\d)$/, /^(cesto|balde|dobrada\w+|rolo\d)$/, 'assenta na prateleira'],
  [/^(cesto)$/, /^(roupa)$/, 'as toalhas usadas enchem o cesto'],
  [/^(dobrada\w+)$/, /^(dobrada\w+)$/, 'as toalhas ficam empilhadas'],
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
  meta: { nome: 'jp-toalhas', desc: 'estante aberta com toalhas dobradas, toalhas em rolo e cesto' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'tecido-verde': { tipo: 'liso', cor: '#7C9A6A' },
    'tecido-creme': { tipo: 'liso', cor: '#E8DCC0' },
    'papelao': { tipo: 'liso', cor: '#C39A66' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'estante aberta com toalhas dobradas, toalhas em rolo e cesto',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1200 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
