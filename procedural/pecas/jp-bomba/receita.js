/* jp-bomba — bomba de combustível com mostrador aceso e três bicos de cada lado.
 *
 * Fica na ilha e atende os dois lados; faixa vermelha no alto e cores de bico por combustível. Origem no centro do chão.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro do chão; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1000, profundidade: 560, altura: 1750 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const h = L / 2, d = 210;
  c('base', 'metal-escuro', -h + 40, h - 40, 0, 90, -d - 20, d + 20); c('corpo', 'gab-branco', -h + 60, h - 60, 90, 1450, -d, d, 14); c('cabeca', 'posto-vermelho', -h, h, 1450, A, -D / 2, D / 2, 20);
  [1, -1].forEach((s, k) => { const z = (a, b) => s > 0 ? [d + a, d + b] : [-d - b, -d - a];
    c(`moldura${k}`, 'metal-escuro', -340, 340, 1060, 1400, ...z(0, 14)); c(`mostrador${k}`, 'tela-noite', -310, 310, 1090, 1370, ...z(14, 20));
    [[-270, 210, 1270], [-270, 210, 1200], [-270, 120, 1130]].forEach(([a, b, y], i) => c(`linha${k}${i}`, ['tela-verde', 'tela-verde', 'tela-amarelo'][i], a, b, y, y + 38, ...z(20, 24)));
    c(`faixa${k}`, 'posto-faixa', -h + 74, h - 74, 200, 290, ...z(0, 6));
    [-240, 0, 240].forEach((x, i) => { const cor = ['rotulo-verde', 'posto-vermelho', 'posto-faixa'][i];
      c(`berco${k}${i}`, 'metal-escuro', x - 70, x + 70, 620, 960, ...z(0, 12)); c(`punho${k}${i}`, cor, x - 28, x + 28, 700, 920, ...z(12, 62), 8); c(`bico${k}${i}`, 'metal-claro', x - 14, x + 14, 640, 700, ...z(24, 50));
      c(`mangueira${k}${i}`, 'mangueira', x + 28, x + 50, 380, 860, ...z(16, 38)); c(`volta${k}${i}`, 'mangueira', x + 50, x + 100, 380, 402, ...z(16, 38)); c(`sobe${k}${i}`, 'mangueira', x + 100, x + 122, 380, 1010, ...z(16, 38)); c(`saida${k}${i}`, 'metal-escuro', x + 90, x + 132, 1010, 1050, ...z(0, 42)); }); });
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
  [/^(base)$/, /^(corpo)$/, 'o corpo assenta na base'],
  [/^(corpo)$/, /^(cabeca|moldura\d|faixa\d|berco\w+)$/, 'prende no corpo da bomba'],
  [/^(moldura\d)$/, /^(mostrador\d)$/, 'o mostrador encaixa na moldura'],
  [/^(mostrador\d)$/, /^(linha\w+)$/, 'os números acendem no mostrador'],
  [/^(berco\w+)$/, /^(punho\w+)$/, 'o punho descansa no berço'],
  [/^(punho\w+)$/, /^(bico\w+|mangueira\w+)$/, 'o bico e a mangueira saem do punho'],
  [/^(mangueira\w+|sobe\w+)$/, /^(volta\w+)$/, 'a mangueira faz a volta embaixo'],
  [/^(corpo)$/, /^(saida\w+)$/, 'a saída prende no corpo da bomba'],
  [/^(saida\w+)$/, /^(sobe\w+)$/, 'a mangueira sobe até a saída'],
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
  meta: { nome: 'jp-bomba', desc: 'bomba de combustível com mostrador aceso e três bicos de cada lado' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'gab-branco': { tipo: 'liso', cor: '#F3F0FA' },
    'tela-noite': { tipo: 'liso', cor: '#141C44' },
    'tela-verde': { tipo: 'liso', cor: '#35D873' },
    'tela-amarelo': { tipo: 'liso', cor: '#FFD23A' },
    'posto-vermelho': { tipo: 'liso', cor: '#D9473A' },
    'posto-faixa': { tipo: 'liso', cor: '#F3B73B' },
    'mangueira': { tipo: 'liso', cor: '#26262B' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'bomba de combustível com mostrador aceso e três bicos de cada lado',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1000 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
