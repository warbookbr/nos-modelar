/* jp-recepcao-moderna — balcão de recepção branco com painel de madeira e filete de luz.
 *
 * Encosta pelo lado de quem atende.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1900, profundidade: 600, altura: 1150 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const h = L / 2; c('rodape', 'mod-grafite', -h + 40, h - 40, 0, 90, 40, D - 80); c('corpo', 'mod-branco', -h, h, 90, 1060, D - 260, D - 30, 24); c('mesa', 'mod-branco', -h, h, 700, 740, 0, D - 260); [-h, h - 40].forEach((x, i) => c(`lado${i}`, 'mod-branco', x, x + 40, 90, 700, 0, D - 260)); c('painel', 'mod-madeira', -h + 300, h - 300, 160, 900, D - 30, D - 12); c('fio', 'tela-branco', -h + 300, h - 300, 130, 160, D - 30, D - 18); c('tampo', 'mod-cinza', -h, h, 1060, 1100, D - 300, D);
  c('tela', 'mod-grafite', -500, -80, 800, 1050, 200, 215); c('pe', 'mod-grafite', -330, -250, 740, 800, 180, 235); c('folder', 'mod-verde', 480, 640, 1100, A, D - 200, D - 150); c('campainha', 'mod-aco', -40, 40, 1100, 1130, D - 190, D - 110, 10);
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
  [/^(corpo)$/, /^(rodape|mesa|lado\d|painel|fio|tampo)$/, 'prende no corpo do balcão'],
  [/^(lado\d)$/, /^(rodape)$/, 'o lado assenta no rodapé'],
  [/^(mesa)$/, /^(lado\d|pe)$/, 'assenta na mesa de dentro'],
  [/^(painel)$/, /^(fio)$/, 'a luz corre embaixo do painel'],
  [/^(pe)$/, /^(tela)$/, 'a tela sai do pé'],
  [/^(tampo)$/, /^(folder|campainha)$/, 'fica em cima do tampo'],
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
  meta: { nome: 'jp-recepcao-moderna', desc: 'balcão de recepção branco com painel de madeira e filete de luz' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'tela-branco': { tipo: 'liso', cor: '#F4FAFF' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-cinza': { tipo: 'liso', cor: '#B4BCC2' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-madeira': { tipo: 'liso', cor: '#D9B98C' },
    'mod-verde': { tipo: 'liso', cor: '#5FB3A1' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'balcão de recepção branco com painel de madeira e filete de luz',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1900 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
