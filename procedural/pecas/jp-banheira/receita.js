/* jp-banheira — banheira funda e retangular com borda larga, água e tampa de ripas sobre um lado.
 *
 * A água fica 90 mm abaixo da borda. A tampa de ripas cobre o terço direito, como tampa que guarda o calor da água.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1500, profundidade: 750, altura: 600 };

export function derivar(T) {
  const h = T.largura / 2, P = T.profundidade, A = T.altura;
  const yb = 520, yr = 570, a = h - 110, za = 100, zb = 640;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const lista = [
    c('fundo', 'branco', -a, a, 0, 60, za, zb), c('agua', 'agua', -a, a, 60, 480, za, zb),
    c('paredeTras', 'branco', -h + 30, h - 30, 0, yb, 0, za), c('paredeFrente', 'branco', -h + 30, h - 30, 0, yb, zb, P - 40),
    c('paredeEsq', 'branco', -h + 30, -a, 0, yb, za, zb), c('paredeDir', 'branco', a, h - 30, 0, yb, za, zb),
    c('painel', 'metal-claro', -h + 90, h - 90, 60, 460, P - 40, P - 22, 8),
    c('bordaTras', 'branco', -h, h, yb, yr, 0, za, 8), c('bordaFrente', 'branco', -h, h, yb, yr, zb, P, 8),
    c('bordaEsq', 'branco', -h, -a, yb, yr, za, zb, 8), c('bordaDir', 'branco', a, h, yb, yr, za, zb, 8),
  ];
  for (let i = 0; i < 5; i++) lista.push(c(`ripa${i + 1}`, 'madeira-clara', 195 + i * 98, 285 + i * 98, yr, A, 40, 700));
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
  [/^(parede\w+)$/, /^(parede\w+|fundo|agua|painel)$/, 'as paredes contornam o fundo e a água'],
  [/^(agua)$/, /^(fundo)$/, 'a água enche a banheira'],
  [/^(borda\w+)$/, /^(borda\w+)$/, 'canto da borda em volta da abertura'],
  [/^(bordaTras)$/, /^(paredeTras)$/, 'a borda assenta na parede'],
  [/^(bordaFrente)$/, /^(paredeFrente)$/, 'a borda assenta na parede'],
  [/^(bordaEsq)$/, /^(paredeEsq)$/, 'a borda assenta na parede'],
  [/^(bordaDir)$/, /^(paredeDir)$/, 'a borda assenta na parede'],
  [/^(ripa\d)$/, /^(borda\w+)$/, 'a tampa de ripas apoia na borda'],
];
const limites = (c) => {
  if (!c.raio) return [[c.x0, c.x1], [c.y0, c.y1], [c.z0, c.z1]];
  const [x, y, z] = c.em, r = c.raio;
  return c.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + c.altura]] : [[x - r, x + r], [y, y + c.altura], [z - r, z + r]];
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
  meta: { nome: 'jp-banheira', desc: 'banheira funda e retangular com borda larga, água e tampa de ripas sobre um lado' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'branco': { tipo: 'liso', cor: '#F1EFE8' },
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'madeira-clara': { tipo: 'liso', cor: '#C99A66' },
    'agua': { tipo: 'liso', cor: '#7FB9CC' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'banheira funda e retangular com borda larga, água e tampa de ripas sobre um lado',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1500 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
