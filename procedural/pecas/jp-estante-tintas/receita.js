/* jp-estante-tintas — estante de metal com latas de tinta de várias cores.
 *
 * Quatro andares de latas com faixa colorida e um mostruário de cores no alto. Encosta na parede.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1300, profundidade: 400, altura: 1900 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2, cores = ['rotulo-vermelho', 'rotulo-azul', 'rotulo-amarelo', 'rotulo-verde', 'rotulo-laranja', 'rotulo-roxo', 'branco'];
  c('ladoEsq', 'metal-escuro', -h, -h + 30, 0, A, 0, D); c('ladoDir', 'metal-escuro', h - 30, h, 0, A, 0, D);
  [80, 480, 880, 1280].forEach((y, j) => {
    c(`chapa${j}`, 'metal-claro', -h + 30, h - 30, y, y + 28, 0, D);
    for (let i = 0; i < 6; i++) { const x = -525 + i * 210, cor = cores[(i + j * 2) % 7]; cil(`lata${j}x${i}`, cor, 'y', 90, x, y + 28, 230, 165, 8); cil(`tampa${j}x${i}`, 'metal-claro', 'y', 88, x, y + 193, 230, 32, 8); }
  });
  c('mostruario', 'branco', -h + 30, h - 30, 1620, A, 0, 40); for (let i = 0; i < 14; i++) c(`amostra${i}`, cores[(i * 3 + (i > 6 ? 1 : 0)) % 6], -h + 70 + (i % 7) * 168, -h + 222 + (i % 7) * 168, i > 6 ? 1765 : 1645, i > 6 ? 1870 : 1750, 40, 48);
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
  [/^(lado\w+)$/, /^(chapa\d|mostruario)$/, 'as chapas prendem nos lados'],
  [/^(chapa\d)$/, /^(lata\w+)$/, 'a lata fica apoiada na chapa'],
  [/^(lata\w+)$/, /^(tampa\w+)$/, 'a tampa fecha a lata'],
  [/^(mostruario)$/, /^(amostra\d+)$/, 'a amostra fica colada no painel'],
];
const limites = (s) => {
  if (!s.raio) return [[s.x0, s.x1], [s.y0, s.y1], [s.z0, s.z1]];
  const [x, y, z] = s.em, r = s.raio;
  return s.eixo === 'x' ? [[x, x + s.altura], [y - r, y + r], [z - r, z + r]] : s.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + s.altura]] : [[x - r, x + r], [y, y + s.altura], [z - r, z + r]];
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
  meta: { nome: 'jp-estante-tintas', desc: 'estante de metal com latas de tinta de várias cores' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'rotulo-vermelho': { tipo: 'liso', cor: '#D2685A' },
    'rotulo-laranja': { tipo: 'liso', cor: '#E39C5A' },
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'rotulo-roxo': { tipo: 'liso', cor: '#A08BBE' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'estante de metal com latas de tinta de várias cores',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1300 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
