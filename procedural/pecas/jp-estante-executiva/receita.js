/* jp-estante-executiva — estante de nogueira com nichos acesos, livros e troféus.
 *
 * Portas embaixo e luz sob cada prateleira. Encosta na parede.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1400, profundidade: 400, altura: 2100 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const chapa = (nome, material, pontos, a, b, eixo) => {  // eixo x: pontos [z, y], para o perfil de lado
    const [u, v] = [0, 1].map((k) => pontos.map((p) => p[k])), [x0, x1] = [Math.min(...u), Math.max(...u)], w = [Math.min(...v), Math.max(...v)];
    if (eixo === 'x') return lista.push({ nome, material, pontos, eixo, x0: a, x1: b, y0: w[0], y1: w[1], z0: x0, z1: x1 });
    lista.push({ nome, material, pontos, eixo, x0, x1, y0: eixo === 'y' ? a : w[0], y1: eixo === 'y' ? b : w[1], z0: eixo === 'y' ? w[0] : a, z1: eixo === 'y' ? w[1] : b });
  };
  const torno = (nome, material, perfil, x, z, lados) => {
    const r = Math.max(...perfil.map((p) => p[0])), y = perfil.map((p) => p[1]);
    lista.push({ nome, material, perfil, lados, x, z, x0: x - r, x1: x + r, y0: Math.min(...y), y1: Math.max(...y), z0: z - r, z1: z + r });
  };
  const h = L / 2; c('fundo', 'lux-preto', -h, h, 0, A, 0, 30); [-h, h - 40].forEach((x, i) => c(`lado${i}`, 'lux-nogueira', x, x + 40, 0, A, 30, D)); c('topo', 'lux-nogueira', -h + 40, h - 40, A - 40, A, 30, D); c('baixo', 'lux-nogueira', -h + 40, h - 40, 0, 700, 30, D - 20); [0, 1].forEach((k) => c(`porta${k}`, 'lux-preto', -h + 45 + k * 658, -h + 697 + k * 658, 40, 690, D - 20, D - 4)); [1140, 1580].forEach((y, i) => c(`tabua${i}`, 'lux-nogueira', -h + 40, h - 40, y, y + 35, 30, D - 10)); [1126, 1566, 2046].forEach((y, i) => c(`luz${i}`, 'luz', -h + 80, h - 80, y, y + 14, 40, 70));
  [[700, -600, 7], [1175, 60, 8], [1615, -560, 6]].forEach(([y, x, n], j) => { for (let k = 0; k < n; k++) c(`livro${j}${k}`, ['lux-azul', 'lux-terracota', 'mod-branco', 'lux-folha', 'lux-linho'][(k * 2 + j) % 5], x + k * 58, x + k * 58 + 50, y, y + 220 + 40 * ((k * 2 + j) % 4), 80, 290); });
  [[360, 700, 1], [-420, 1175, 1.15], [-200, 1175, 0.85]].forEach(([x, y, e], i) => torno(`trofeu${i}`, 'lux-dourado', [[0, y], [55 * e, y], [50 * e, y + 45 * e], [14 * e, y + 60 * e], [14 * e, y + 120 * e], [70 * e, y + 180 * e], [78 * e, y + 260 * e], [0, y + 250 * e]], x, 200, 12)); torno('vaso', 'lux-marmore', [[0, 1615], [50, 1615], [90, 1720], [60, 1820], [35, 1850], [0, 1850]], 300, 200, 12);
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
    } else if (s.perfil) {
      op = 'lathe';
      passos.push([op, { origemId: id, lados: s.lados, perfil: s.perfil.map((p) => p.map(m)), em: [m(s.x), 0, m(s.z)] }]);
    } else if (s.pontos) {
      op = 'extrusao';
      const deitada = s.eixo === 'y', deLado = s.eixo === 'x';
      passos.push([op, { origemId: id, eixo: s.eixo, altura: m(deLado ? s.x1 - s.x0 : deitada ? s.y1 - s.y0 : s.z1 - s.z0), perfil: s.pontos.map(([u, v]) => deLado ? [m(-v), m(u)] : [m(u), m(deitada ? v : -v)]), em: deLado ? [m(s.x0), 0, 0] : deitada ? [0, m(s.y0), 0] : [0, 0, m(s.z0)] }]);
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
  : `${s.perfil ? 'torneado' : s.pontos ? 'contorno recortado' : 'caixa'} de ${s.material}, ${Math.round(s.x1 - s.x0)} x ${Math.round(s.y1 - s.y0)} x ${Math.round(s.z1 - s.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(fundo)$/, /^(lado\d|topo|baixo|tabua\d)$/, 'prende no fundo da estante'],
  [/^(lado\d)$/, /^(topo|baixo|tabua\d)$/, 'prende nos lados da estante'],
  [/^(baixo)$/, /^(porta\d|livro0\d|trofeu0)$/, 'fica no armário de baixo'],
  [/^(tabua\d)$/, /^(livro\d\d|trofeu\d|vaso|luz\d)$/, 'fica na prateleira'],
  [/^(topo)$/, /^(luz2)$/, 'a luz prende embaixo do topo'],
];
const limites = (s) => {
  if (!s.raio) return [[s.x0, s.x1], [s.y0, s.y1], [s.z0, s.z1]];
  const [x, y, z] = s.em, r = s.raio;
  return s.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + s.altura]] : [[x - r, x + r], [y, y + s.altura], [z - r, z + r]];
};
/** Encostam sem se atravessar: num eixo a sobra é zero, nos outros não há vão. */
const encostam = (a, b, curva) => {
  const A = limites(a), B = limites(b);
  const sobra = A.map((l, i) => Math.min(l[1], B[i][1]) - Math.max(l[0], B[i][0]));
  return sobra.every((s) => s > -0.01) && (curva || sobra.some((s) => s < 0.01));
};
const CONTATOS = derivar(TABELA).flatMap((a, i, todas) => todas.slice(i + 1).flatMap((b) => {
  const regra = APOIOS.find(([p, q]) => (p.test(a.nome) && q.test(b.nome)) || (p.test(b.nome) && q.test(a.nome)));
  return regra && encostam(a, b, a.pontos || b.pontos || a.perfil || b.perfil) ? [{ par: [a.nome, b.nome], motivo: regra[2] }] : [];
}));

const receita = {
  meta: { nome: 'jp-estante-executiva', desc: 'estante de nogueira com nichos acesos, livros e troféus' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'luz': { tipo: 'liso', cor: '#FFE9B0' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'lux-preto': { tipo: 'liso', cor: '#262A2F' },
    'lux-dourado': { tipo: 'liso', cor: '#C9A35B' },
    'lux-nogueira': { tipo: 'liso', cor: '#7A5238' },
    'lux-marmore': { tipo: 'liso', cor: '#ECEAE6' },
    'lux-linho': { tipo: 'liso', cor: '#D8CFC2' },
    'lux-azul': { tipo: 'liso', cor: '#2F4858' },
    'lux-terracota': { tipo: 'liso', cor: '#C8785A' },
    'lux-folha': { tipo: 'liso', cor: '#4F7F57' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'estante de nogueira com nichos acesos, livros e troféus',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1400 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.perfil ? 'lathe' : s.pontos ? 'extrusao' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
