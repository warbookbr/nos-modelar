/* jp-tablado-tatami — tablado baixo de tatami com divisória dos dois lados, mesa e quatro almofadas.
 *
 * Base de madeira escura e duas esteiras; no meio a mesa baixa com chaleira e copos.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 2200, profundidade: 1900, altura: 900 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2;
  c('rodape', 'metal-escuro', -h + 40, h - 40, 0, 60, 0, D - 40); c('base', 'madeira-escura', -h, h, 60, 215, 0, D, 8);
  c('forro', 'madeira', -h + 5, h - 5, 215, 250, 0, 50); c('beira', 'madeira', -h + 5, h - 5, 215, 250, D - 50, D); [0, 1].forEach((i) => c(`calco${i}`, 'madeira', i ? h - 50 : -h + 5, i ? h - 5 : -h + 50, 215, 250, 50, D - 50));
  c('esteira0', 'tatami', -h + 50, -6, 215, 250, 50, D - 50); c('esteira1', 'tatami', 6, h - 50, 215, 250, 50, D - 50);
  [[-420, 660], [360, 660], [-420, 1180], [360, 1180]].forEach(([x, z], i) => c(`pe${i}`, 'madeira-escura', x, x + 60, 250, 530, z, z + 60)); c('mesa', 'madeira', -480, 480, 530, 575, 600, 1300, 10);
  [[-960, 740], [540, 740], [-210, 110], [-210, 1370]].forEach(([x, z], i) => c(`almofada${i}`, i % 2 ? 'tecido-vermelho' : 'tecido-azul', x, x + 420, 250, 310, z, z + 420));
  [0, 1].forEach((i) => { c(`divisa${i}`, 'madeira', i ? h - 45 : -h + 5, i ? h - 5 : -h + 45, 250, A - 40, 10, D - 10); c(`remate${i}`, 'madeira-escura', i ? h - 55 : -h - 0, i ? h : -h + 55, A - 40, A, 0, D); });
  cil('chaleira', 'metal-escuro', 'y', 85, 40, 575, 900, 110, 12); cil('tampa', 'metal-escuro', 'y', 45, 40, 685, 900, 25, 10); cil('pomo', 'madeira-clara', 'y', 14, 40, 710, 900, 25, 6);
  [[-280, 760], [-280, 1120], [300, 760], [300, 1120]].forEach(([x, z], i) => cil(`copo${i}`, i % 2 ? 'tecido-verde' : 'rotulo-creme', 'y', 34, x, 575, z, 75, 6));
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
  [/^(base|esteira\d|calco\d|forro|beira)$/, /^(esteira\d|calco\d|forro|beira|divisa\d)$/, 'o quadro de madeira segura a esteira'],
  [/^(divisa\d)$/, /^(remate\d)$/, 'o remate cobre a divisória'],
  [/^(rodape)$/, /^(base)$/, 'a base assenta no rodapé'],
  [/^(base)$/, /^(esteira\d)$/, 'a esteira fica sobre a base'],
  [/^(esteira\d)$/, /^(pe\d|almofada\d)$/, 'fica em cima da esteira'],
  [/^(mesa)$/, /^(pe\d|chaleira|copo\d)$/, 'apoia no tampo da mesa'],
  [/^(chaleira)$/, /^(tampa)$/, 'a tampa fecha a chaleira'],
  [/^(tampa)$/, /^(pomo)$/, 'o pomo prende na tampa'],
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
  meta: { nome: 'jp-tablado-tatami', desc: 'tablado baixo de tatami com divisória dos dois lados, mesa e quatro almofadas' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
    'tecido-verde': { tipo: 'liso', cor: '#7C9A6A' },
    'rotulo-creme': { tipo: 'liso', cor: '#F6EDD8' },
    'tatami': { tipo: 'liso', cor: '#D8DBA0' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'tablado baixo de tatami com divisória dos dois lados, mesa e quatro almofadas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 2200 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
