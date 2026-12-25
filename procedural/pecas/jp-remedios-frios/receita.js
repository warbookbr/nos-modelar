/* jp-remedios-frios — geladeira de remédios com porta de vidro.
 *
 * Quatro prateleiras com caixas e frascos. Encosta na parede.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1000, profundidade: 700, altura: 1900 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const h = L / 2; c('fundo', 'mod-branco', -h, h, 0, A, 0, 40); [-h, h - 40].forEach((x, i) => c(`lado${i}`, 'mod-branco', x, x + 40, 0, A, 40, D - 30)); c('baixo', 'mod-branco', -h + 40, h - 40, 0, 260, 40, D - 30); c('alto', 'mod-branco', -h + 40, h - 40, 1720, A, 40, D - 30); c('visor', 'tela-ceu', -120, 120, 1780, 1840, D - 30, D - 26); [620, 980, 1340].forEach((y, i) => c(`tabua${i}`, 'mod-aco', -h + 40, h - 40, y, y + 20, 40, D - 60));
  [260, 640, 1000, 1360].forEach((y, j) => { for (let k = 0; k < 6; k++) c(`caixa${j}${k}`, ['mod-azul', 'mod-verde', 'mod-branco', 'rotulo-rosa', 'mod-cinza'][(k * 2 + j) % 5], -430 + k * 145, -310 + k * 145, y, y + 150 + 45 * ((k + j) % 3), 200, 560); }); c('vidro', 'vidro', -h + 40, h - 40, 260, 1720, D - 45, D - 35); c('puxador', 'mod-grafite', h - 90, h - 65, 800, 1200, D - 35, D);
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
  [/^(fundo)$/, /^(lado\d|baixo|alto|tabua\d)$/, 'prende no fundo da geladeira'],
  [/^(lado\d)$/, /^(baixo|alto|tabua\d|vidro)$/, 'prende nos lados'],
  [/^(alto)$/, /^(visor|vidro)$/, 'prende no alto com firmeza'],
  [/^(baixo)$/, /^(caixa0\d|vidro)$/, 'assenta na parte de baixo'],
  [/^(tabua\d)$/, /^(caixa\w+)$/, 'a caixa fica na prateleira'],
  [/^(vidro)$/, /^(puxador)$/, 'o puxador prende no vidro'],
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
  meta: { nome: 'jp-remedios-frios', desc: 'geladeira de remédios com porta de vidro' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
    'tela-ceu': { tipo: 'liso', cor: '#6FCBFF' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-cinza': { tipo: 'liso', cor: '#B4BCC2' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-azul': { tipo: 'liso', cor: '#3F7FB5' },
    'mod-verde': { tipo: 'liso', cor: '#5FB3A1' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'geladeira de remédios com porta de vidro',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1000 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
