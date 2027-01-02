/* jp-quadro-frutas — quadro verde de ofertas com frutas pintadas e riscos no lugar dos preços.
 *
 * Moldura de madeira clara; maçã, laranja, berinjela e cenoura em manchas de cor, sem texto. Encosta na parede.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1200, profundidade: 34, altura: 700 };

export function derivar(T) {
  const { largura: L, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2;
  c('quadro', 'lousa', -h + 40, h - 40, 40, A - 40, 0, 16); c('mCima', 'madeira-clara', -h, h, A - 40, A, 0, 30); c('mBaixo', 'madeira-clara', -h, h, 0, 40, 0, 30); [0, 1].forEach((i) => c(`mLado${i}`, 'madeira-clara', i ? h - 40 : -h, i ? h : -h + 40, 40, A - 40, 0, 30));
  [['tecido-vermelho', 'folha'], ['rotulo-laranja', 'folha'], ['rotulo-roxo', 'folha'], ['amarelo', 'folha']].forEach(([cor], i) => {
    const x = -405 + i * 270; cil(`fruta${i}`, cor, 'z', 84, x, 440, 16, 8, 12); c(`cabo${i}`, 'rotulo-verde', x - 12, x + 50, 530, 562, 16, 22);
    c(`risco${i}`, 'branco', x - 80, x + 80, 236, 256, 16, 20); c(`preco${i}`, i % 2 ? 'rotulo-amarelo' : 'branco', x - 55, x + 55, 130, 185, 16, 20);
  });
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
  [/^(quadro)$/, /^(m\w+|fruta\d|cabo\d|risco\d|preco\d)$/, 'fica pintado ou preso no quadro'],
  [/^(mLado\d)$/, /^(mCima|mBaixo)$/, 'a moldura fecha nos cantos'],
  [/^(fruta\d)$/, /^(cabo\d)$/, 'o cabinho sai de cima da fruta'],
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
  meta: { nome: 'jp-quadro-frutas', desc: 'quadro verde de ofertas com frutas pintadas e riscos no lugar dos preços' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
    'amarelo': { tipo: 'liso', cor: '#E0B04A' },
    'rotulo-laranja': { tipo: 'liso', cor: '#E39C5A' },
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-roxo': { tipo: 'liso', cor: '#A08BBE' },
    'lousa': { tipo: 'liso', cor: '#4B6F5C' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'quadro verde de ofertas com frutas pintadas e riscos no lugar dos preços',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1200 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
