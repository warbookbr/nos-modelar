/* jp-balcao-vidro — balcão de vidro com duas prateleiras de caixas pequenas.
 *
 * Base fechada, vidro na frente e nos lados e tampo branco.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1200, profundidade: 600, altura: 1000 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const h = L / 2;
  const cores = ['tecido-vermelho', 'tecido-azul', 'amarelo', 'tecido-verde'];
  c('base', 'madeira-clara', -h, h, 0, 380, 20, D - 20); c('costas', 'branco', -h, h, 380, A - 40, 20, 45); c('tampo', 'branco', -h, h, A - 40, A, 0, D, 8);
  c('vidroFrente', 'vidro', -h, h, 380, A - 40, D - 30, D - 20); c('ladoEsq', 'vidro', -h, -h + 10, 380, A - 40, 45, D - 30); c('ladoDir', 'vidro', h - 10, h, 380, A - 40, 45, D - 30); c('prateleira', 'metal-claro', -h + 10, h - 10, 660, 675, 45, D - 80);
  [380, 675].forEach((y, i) => { for (let j = 0; j < 5; j++) { const x = -h + 70 + j * 220; c(`caixa${i}${j}`, cores[(i + j) % 4], x, x + 170, y, y + [130, 180, 100][(i + j) % 3], 160, 440); } });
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
  [/^(base)$/, /^(costas|vidroFrente|lado\w+)$/, 'assenta na base'],
  [/^(tampo)$/, /^(costas|vidroFrente|lado\w+)$/, 'o tampo fecha o balcão'],
  [/^(costas)$/, /^(lado\w+|prateleira)$/, 'prende nas costas'],
  [/^(prateleira|vidroFrente)$/, /^(lado\w+)$/, 'o vidro fecha o canto'],
  [/^(base|prateleira)$/, /^(caixa\w+)$/, 'a caixa assenta na prateleira'],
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
  meta: { nome: 'jp-balcao-vidro', desc: 'balcão de vidro com duas prateleiras de caixas pequenas' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
    'tecido-verde': { tipo: 'liso', cor: '#7C9A6A' },
    'amarelo': { tipo: 'liso', cor: '#E0B04A' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'balcão de vidro com duas prateleiras de caixas pequenas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1200 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
