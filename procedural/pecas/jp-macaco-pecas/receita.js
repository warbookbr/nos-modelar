/* jp-macaco-pecas — carrinho de ferramentas com gavetas e peças em cima.
 *
 * Carrinho vermelho de oficina com quatro rodinhas; em cima, chave, lata e peça de motor. Origem no centro do chão.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro do chão; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 700, profundidade: 900, altura: 800 };

export function derivar(T) {
  const { largura: L, profundidade: D } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2, d = D / 2;
  [[-h + 40, -d + 40], [h - 100, -d + 40], [-h + 40, d - 100], [h - 100, d - 100]].forEach(([x, z], i) => c(`rodinha${i}`, 'borracha', x, x + 60, 0, 80, z, z + 60)); c('corpo', 'posto-vermelho', -h + 20, h - 20, 80, 640, -d, d - 20, 12); c('bandeja', 'metal-escuro', -h, h, 640, 670, -d, d);
  [120, 250, 380, 510].forEach((y, i) => { c(`gaveta${i}`, 'gab-vermelho', -h + 50, h - 50, y, y + 110, d - 20, d - 8); c(`puxador${i}`, 'metal-claro', -180, 180, y + 70, y + 88, d - 8, d); });
  c('motor', 'cinza', -220, 60, 670, 780, -330, -60, 14); cil('polia', 'metal-escuro', 'y', 60, -80, 780, -200, 20, 10); cil('lata', 'posto-faixa', 'y', 55, 190, 670, -250, 130, 10); c('chave', 'metal-claro', -200, 150, 670, 684, 120, 160); c('chaveB', 'metal-claro', -120, 220, 670, 684, 230, 262);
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
  [/^(rodinha\d)$/, /^(corpo)$/, 'o corpo assenta nas rodinhas'],
  [/^(corpo)$/, /^(bandeja|gaveta\d)$/, 'prende no corpo do carrinho'],
  [/^(gaveta\d)$/, /^(puxador\d)$/, 'o puxador prende na gaveta'],
  [/^(bandeja)$/, /^(motor|lata|chave\w?)$/, 'a peça descansa na bandeja'],
  [/^(motor)$/, /^(polia)$/, 'a polia gira em cima do motor'],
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
  meta: { nome: 'jp-macaco-pecas', desc: 'carrinho de ferramentas com gavetas e peças em cima' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'cinza': { tipo: 'liso', cor: '#A9A79F' },
    'gab-vermelho': { tipo: 'liso', cor: '#CF3B44' },
    'borracha': { tipo: 'liso', cor: '#2E2D33' },
    'posto-vermelho': { tipo: 'liso', cor: '#D9473A' },
    'posto-faixa': { tipo: 'liso', cor: '#F3B73B' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'carrinho de ferramentas com gavetas e peças em cima',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 700 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
