/* jp-maquina-bebidas — máquina de bebidas de calçada com vitrine e botões.
 *
 * Corpo vermelho, vitrine com latas em três fileiras, botões claros e a gaveta embaixo.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1000, profundidade: 700, altura: 1830 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const h = L / 2;
  const cores = ['tecido-vermelho', 'tecido-azul', 'amarelo', 'tecido-verde'];
  c('base', 'metal-escuro', -h + 20, h - 20, 0, 70, 20, D - 60); c('corpo', 'tecido-vermelho', -h, h, 70, 760, 0, D, 10); c('costas', 'tecido-vermelho', -h, h, 760, A - 100, 0, D - 160); c('topo', 'tecido-vermelho', -h, h, A - 100, A, 0, D, 10);
  c('ladoEsq', 'tecido-vermelho', -h, -h + 50, 760, A - 100, D - 160, D); c('ladoDir', 'tecido-vermelho', h - 50, h, 760, A - 100, D - 160, D); c('vidro', 'vidro', -h + 50, h - 50, 760, A - 100, D - 30, D - 20);
  [760, 1080, 1400].forEach((y, i) => { if (i) c(`prateleira${i}`, 'branco', -h + 50, h - 50, y - 60, y, D - 160, D - 50); for (let j = 0; j < 7; j++) { const x = -h + 75 + j * 124; c(`lata${i}${j}`, ['branco', 'tecido-azul', 'amarelo', 'tecido-verde'][(i + (j >> 1)) % 4], x, x + 85, y, y + 190, D - 145, D - 65); } });
  c('gaveta', 'metal-escuro', -300, 200, 180, 380, D, D + 12); c('moedas', 'metal-claro', 290, 420, 420, 660, D, D + 12);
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
  [/^(corpo)$/, /^(costas|lado\w+|vidro|lata\w+|gaveta|moedas)$/, 'assenta no corpo'],
  [/^(topo)$/, /^(costas|lado\w+|vidro)$/, 'o topo fecha a vitrine'],
  [/^(costas)$/, /^(lado\w+|prateleira\d)$/, 'prende nas costas'],
  [/^(lado\w+)$/, /^(vidro|prateleira\d)$/, 'prende na lateral'],
  [/^(prateleira\d)$/, /^(lata\w+)$/, 'a lata assenta na prateleira'],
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
  meta: { nome: 'jp-maquina-bebidas', desc: 'máquina de bebidas de calçada com vitrine e botões' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
    'tecido-verde': { tipo: 'liso', cor: '#7C9A6A' },
    'amarelo': { tipo: 'liso', cor: '#E0B04A' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'máquina de bebidas de calçada com vitrine e botões',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1000 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
