/* jp-carrinho-malas — carrinho de hotel com malas, arco dourado e cabideiro.
 *
 * Plataforma vermelha com quatro malas de cores diferentes. Origem no centro do chão.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro do chão; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 600, profundidade: 1000, altura: 1500 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2, d = D / 2;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b], i) => { cil(`roda${i}`, 'metal-escuro', 'y', 45, a * 220, 0, b * 400, 80, 8); });
  c('base', 'tecido-vermelho', -h, h, 80, 130, -d, d, 10); [-1, 1].forEach((s, i) => c(`poste${i}`, 'amarelo', -20, 20, 130, A - 40, s * (d - 40) - 20, s * (d - 40) + 20)); c('arco', 'amarelo', -20, 20, A - 40, A, -d + 20, d - 20);
  c('mala0', 'rotulo-azul', -260, 260, 130, 480, -420, -130, 24); c('mala1', 'madeira', -240, 240, 130, 560, -110, 130, 24); c('mala2', 'rotulo-verde', -220, 220, 130, 460, 150, 420, 24); c('mala3', 'rotulo-laranja', -180, 180, 480, 700, -410, -140, 20);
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
  [/^(base)$/, /^(roda\d|poste\d|mala[012])$/, 'assenta na plataforma'],
  [/^(arco)$/, /^(poste\d)$/, 'o arco fecha os postes'],
  [/^(mala0)$/, /^(mala3)$/, 'uma mala em cima da outra'],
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
  meta: { nome: 'jp-carrinho-malas', desc: 'carrinho de hotel com malas, arco dourado e cabideiro' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
    'amarelo': { tipo: 'liso', cor: '#E0B04A' },
    'rotulo-laranja': { tipo: 'liso', cor: '#E39C5A' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'carrinho de hotel com malas, arco dourado e cabideiro',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 600 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
