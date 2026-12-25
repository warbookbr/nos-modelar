/* jp-mesa-radio — mesa de rádio com console, telas e microfone.
 *
 * Console inclinado com luzes, duas telas e microfone. Encosta na parede.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1300, profundidade: 700, altura: 1250 };

export function derivar(T) {
  const { largura: L, profundidade: D } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const h = L / 2; [-h, h - 40].forEach((x, i) => c(`lado${i}`, 'cinza', x, x + 40, 0, 780, 40, D - 40)); c('tampo', 'metal-claro', -h, h, 780, 820, 0, D); c('fundo', 'cinza', -h + 40, h - 40, 300, 780, 40, 70);
  c('console', 'gab-preto', -600, 600, 820, 960, 40, 260); [-580, 20].forEach((x, i) => { c(`tela${i}`, 'gab-preto', x, x + 560, 960, 1230, 80, 130); c(`vidro${i}`, i ? 'tela-azul' : 'tela-noite', x + 25, x + 535, 985, 1205, 130, 134); [0, 1, 2].forEach((k) => c(`linha${i}${k}`, ['tela-verde', 'tela-amarelo', 'tela-ceu'][k], x + 60, x + 200 + 90 * ((k + i) % 3), 1030 + k * 55, 1050 + k * 55, 134, 138)); });
  for (let k = 0; k < 9; k++) c(`luz${k}`, ['tela-vermelho', 'tela-verde', 'tela-amarelo'][k % 3], -560 + k * 125, -520 + k * 125, 890, 925, 260, 266); c('teclado', 'metal-escuro', -250, 250, 820, 840, 340, 500); c('micBase', 'metal-escuro', 360, 470, 820, 845, 350, 460); c('micHaste', 'metal-claro', 407, 423, 845, 1010, 397, 413); c('mic', 'borracha', 385, 445, 1010, 1080, 375, 435, 10); c('papel', 'branco', -540, -330, 820, 826, 330, 600);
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
  [/^(lado\d)$/, /^(tampo|fundo)$/, 'o tampo e o fundo prendem nos lados'],
  [/^(tampo)$/, /^(console|teclado|micBase|papel|fundo)$/, 'assenta no tampo'],
  [/^(console)$/, /^(tela\d|luz\d)$/, 'prende no console'],
  [/^(tela\d)$/, /^(vidro\d)$/, 'o vidro fecha a tela'],
  [/^(vidro\d)$/, /^(linha\w+)$/, 'as linhas acendem na tela'],
  [/^(micBase)$/, /^(micHaste)$/, 'a haste sai da base'],
  [/^(micHaste)$/, /^(mic)$/, 'o microfone fica na haste'],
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
  meta: { nome: 'jp-mesa-radio', desc: 'mesa de rádio com console, telas e microfone' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'cinza': { tipo: 'liso', cor: '#A9A79F' },
    'gab-preto': { tipo: 'liso', cor: '#2B2836' },
    'tela-noite': { tipo: 'liso', cor: '#141C44' },
    'tela-azul': { tipo: 'liso', cor: '#2F7DFF' },
    'tela-ceu': { tipo: 'liso', cor: '#6FCBFF' },
    'tela-verde': { tipo: 'liso', cor: '#35D873' },
    'tela-amarelo': { tipo: 'liso', cor: '#FFD23A' },
    'tela-vermelho': { tipo: 'liso', cor: '#FF4238' },
    'borracha': { tipo: 'liso', cor: '#2E2D33' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'mesa de rádio com console, telas e microfone',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1300 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
