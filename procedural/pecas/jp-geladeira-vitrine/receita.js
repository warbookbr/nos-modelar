/* jp-geladeira-vitrine — geladeira de loja vazia com três portas de vidro e cinco andares.
 *
 * Corpo branco com faixa azul no alto e quadro escuro. As bebidas são peças à parte (jp-produto-…).
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1800, profundidade: 700, altura: 2000 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const h = L / 2;
  c('base', 'metal-escuro', -h, h, 0, 180, 0, D); c('costas', 'branco', -h, h, 180, A - 220, 0, 40); c('topo', 'branco', -h, h, A - 220, A, 0, D); c('faixa', 'rotulo-azul', -h + 40, h - 40, A - 170, A - 50, D, D + 8);
  c('ladoEsq', 'branco', -h, -h + 40, 180, A - 220, 40, D - 40); c('ladoDir', 'branco', h - 40, h, 180, A - 220, 40, D - 40);
  for (let i = 1; i < 5; i++) c(`prateleira${i}`, 'metal-claro', -h + 40, h - 40, 160 + i * 320, 180 + i * 320, 40, D - 120);
  for (let k = 0; k < 4; k++) { const x = -h + k * (L - 50) / 3; c(`montante${k}`, 'metal-escuro', x, x + 50, 180, A - 220, D - 40, D); }
  for (let k = 0; k < 3; k++) { const x = -h + 50 + k * (L - 50) / 3; c(`vidro${k}`, 'vidro', x, x + (L - 50) / 3 - 50, 180, A - 220, D - 24, D - 16); c(`puxador${k}`, 'metal-claro', x + 20, x + 45, 800, 1200, D - 16, D + 14); }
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
  [/^(base)$/, /^(costas|lado\w+|montante\d|vidro\d)$/, 'o corpo assenta na base'],
  [/^(topo)$/, /^(costas|lado\w+|montante\d|vidro\d|faixa)$/, 'o topo fecha o corpo'],
  [/^(costas)$/, /^(lado\w+|prateleira\d)$/, 'as chapas prendem nas costas'],
  [/^(lado\w+)$/, /^(prateleira\d|montante\d)$/, 'as chapas prendem nas laterais'],
  [/^(montante\d)$/, /^(vidro\d)$/, 'o vidro prende no quadro'],
  [/^(vidro\d)$/, /^(puxador\d)$/, 'o puxador prende no vidro'],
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
  meta: { nome: 'jp-geladeira-vitrine', desc: 'geladeira de loja vazia com três portas de vidro e cinco andares' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'geladeira de loja vazia com três portas de vidro e cinco andares',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1800 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
