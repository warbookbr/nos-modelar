/* jp-aparador-cafe — aparador de café com cafeteiras de vidro, moedor, potes e prateleiras de xícaras.
 *
 * Armário embaixo, bancada com três cafeteiras de globo e duas prateleiras no alto.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1800, profundidade: 400, altura: 2000 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2;
  c('corpo', 'madeira-escura', -h, h, 0, 860, 0, D - 20); [0, 1, 2, 3].forEach((i) => { c(`porta${i}`, 'madeira', -h + 20 + i * 443, -h + 450 + i * 443, 70, 830, D - 20, D - 4); c(`puxador${i}`, 'amarelo', -h + 220 + i * 443, -h + 250 + i * 443, 700, 730, D - 4, D); });
  c('tampo', 'madeira-clara', -h, h, 860, 900, 0, D); c('costas', 'madeira', -h + 40, h - 40, 900, A - 40, 0, 20); [0, 1].forEach((i) => c(`lado${i}`, 'madeira-escura', i ? h - 40 : -h, i ? h : -h + 40, 900, A - 40, 0, 280)); c('topo', 'madeira-escura', -h, h, A - 40, A, 0, 300, 6);
  [1380, 1660].forEach((y, k) => { c(`tabua${k}`, 'madeira-escura', -h + 40, h - 40, y, y + 30, 20, 270); for (let i = 0; i < 7; i++) cil(`louca${k}n${i}`, ['rotulo-creme', 'tecido-azul', 'tecido-verde', 'rotulo-creme', 'tecido-vermelho'][(i * 2 + k) % 5], 'y', k ? 46 : 58, -720 + i * 240, y + 30, 150, k ? 75 : [110, 160, 110][i % 3], 6); });
  [-620, -330, -40].forEach((x, i) => { cil(`fogareiro${i}`, 'metal-escuro', 'y', 70, x, 900, 220, 70, 7); cil(`globo${i}`, 'madeira-escura', 'y', 62, x, 970, 220, 90, 8); cil(`vidro${i}`, 'vidro', 'y', 50, x, 1060, 220, 150, 8); });
  c('moedor', 'tecido-vermelho', 220, 400, 900, 1090, 130, 310, 7); cil('graos', 'vidro', 'y', 70, 310, 1090, 220, 130, 7); c('maquina', 'metal-claro', 500, 820, 900, 1230, 60, 340, 14); c('painel', 'metal-escuro', 530, 790, 1110, 1190, 340, 352);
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
  [/^(corpo)$/, /^(porta\d|tampo)$/, 'prende no corpo do móvel'],
  [/^(porta\d)$/, /^(puxador\d)$/, 'o puxador prende na porta'],
  [/^(tampo)$/, /^(costas|lado\d|fogareiro\d|moedor|maquina)$/, 'assenta na bancada'],
  [/^(topo)$/, /^(costas|lado\d)$/, 'o topo fecha o móvel'],
  [/^(costas|lado\d)$/, /^(tabua\d|lado\d)$/, 'a prateleira prende no móvel'],
  [/^(tabua\d)$/, /^(louca\dn\d)$/, 'a louça fica na prateleira'],
  [/^(fogareiro\d)$/, /^(globo\d)$/, 'o globo fica no fogareiro'],
  [/^(globo\d)$/, /^(vidro\d)$/, 'o funil encaixa no globo'],
  [/^(moedor)$/, /^(graos)$/, 'o pote encaixa no moedor'],
  [/^(maquina)$/, /^(painel)$/, 'o painel prende na máquina'],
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
  meta: { nome: 'jp-aparador-cafe', desc: 'aparador de café com cafeteiras de vidro, moedor, potes e prateleiras de xícaras' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
    'tecido-verde': { tipo: 'liso', cor: '#7C9A6A' },
    'amarelo': { tipo: 'liso', cor: '#E0B04A' },
    'rotulo-creme': { tipo: 'liso', cor: '#F6EDD8' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'aparador de café com cafeteiras de vidro, moedor, potes e prateleiras de xícaras',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1800 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
