/* jp-espelho-barbeiro — posto de barbeiro com espelho iluminado, bancada, gavetas e frascos.
 *
 * Encosta na parede, um para cada cadeira.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1300, profundidade: 400, altura: 1900 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2; c('armario', 'madeira-escura', -h + 40, h - 40, 480, 780, 0, 330); c('tampo', 'branco', -h, h, 780, 820, 0, D, 8); [-1, 0, 1].forEach((k, i) => { c(`gaveta${i}`, 'madeira', k * 395 - 185, k * 395 + 185, 505, 755, 330, 345); c(`puxador${i}`, 'dourado', k * 395 - 60, k * 395 + 60, 625, 642, 345, 360); });
  c('fundo', 'madeira-escura', -h + 60, h - 60, 820, A, 0, 26); c('espelho', 'lux-espelho', -h + 120, h - 120, 900, 1800, 26, 30); [-h + 70, h - 105].forEach((x, i) => c(`luz${i}`, 'luz', x, x + 35, 930, 1770, 26, 58));
  c('nicho', 'madeira', -200, 200, 930, 948, 30, 150);
  [['rotulo-azul', -520, 150], ['branco', -440, 190], ['rotulo-verde', -360, 130]].forEach(([m, x, a], i) => { cil(`frasco${i}`, m, 'y', 32, x, 820, 180, a, 8); cil(`bico${i}`, 'metal-escuro', 'y', 11, x, 820 + a, 180, 34, 6); });
  cil('pote', 'vidro', 'y', 48, 330, 820, 190, 130, 8); [-20, 0, 20].forEach((d, i) => c(`pente${i}`, ['preto', 'rotulo-vermelho', 'preto'][i], 324 + d, 336 + d, 950, 1010, 184, 196)); c('toalha', 'tecido-creme', 420, 610, 820, 880, 120, 330, 14); c('secador', 'posto-vermelho', 90, 250, 820, 880, 240, 310, 14);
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
  [/^(armario)$/, /^(tampo|gaveta\d)$/, 'prende no armário'],
  [/^(gaveta\d)$/, /^(puxador\d)$/, 'o puxador prende na gaveta'],
  [/^(tampo)$/, /^(fundo|frasco\d|pote|toalha|secador)$/, 'assenta na bancada'],
  [/^(fundo)$/, /^(espelho|luz\d|armario)$/, 'prende no painel do fundo'],
  [/^(espelho)$/, /^(nicho)$/, 'a prateleira prende no espelho'],
  [/^(frasco\d)$/, /^(bico\d)$/, 'o bico fecha o frasco'],
  [/^(pote)$/, /^(pente\d)$/, 'o pente fica em pé no pote'],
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
  meta: { nome: 'jp-espelho-barbeiro', desc: 'posto de barbeiro com espelho iluminado, bancada, gavetas e frascos' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'preto': { tipo: 'liso', cor: '#2E2C2B' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'tecido-creme': { tipo: 'liso', cor: '#E8DCC0' },
    'rotulo-vermelho': { tipo: 'liso', cor: '#D2685A' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'luz': { tipo: 'liso', cor: '#FFE9B0' },
    'posto-vermelho': { tipo: 'liso', cor: '#D9473A' },
    'dourado': { tipo: 'liso', cor: '#D9B24A' },
    'lux-espelho': { tipo: 'liso', cor: '#C9DDE4' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'posto de barbeiro com espelho iluminado, bancada, gavetas e frascos',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1300 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
