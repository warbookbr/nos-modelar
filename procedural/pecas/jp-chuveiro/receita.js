/* jp-chuveiro — box de chuveiro com vidro de um lado, ducha e prateleira.
 *
 * Piso claro com borda, vidro no lado direito, coluna de aço na parede e balde azul.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 900, profundidade: 800, altura: 2000 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2;
  c('piso', 'branco', -h, h, 0, 70, 0, D, 8); c('parede', 'cinza', -h, h - 40, 70, A, 0, 20); c('vidro', 'vidro', h - 30, h - 20, 70, 1900, 30, D - 20); c('quadro', 'metal-claro', h - 40, h - 10, 1900, 1930, 0, D - 20); c('montante', 'metal-claro', h - 40, h - 10, 70, 1900, 0, 30);
  cil('coluna', 'metal-claro', 'y', 14, -80, 900, 40, 1060, 8); c('apoio', 'metal-escuro', -120, -40, 840, 900, 20, 80); c('braco', 'metal-claro', -94, -66, 1960, 1985, 20, 300); cil('ducha', 'metal-escuro', 'y', 90, -80, 1930, 300, 30, 10);
  c('prateleira', 'metal-claro', -h + 60, -h + 260, 1100, 1115, 20, 120); cil('frasco0', 'tecido-azul', 'y', 32, -h + 110, 1115, 70, 170, 8); cil('frasco1', 'tecido-verde', 'y', 32, -h + 200, 1115, 70, 140, 8); cil('balde', 'tecido-azul', 'y', 120, -h + 180, 70, 500, 200, 10);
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
  [/^(piso)$/, /^(vidro|montante|balde|parede)$/, 'assenta no piso'],
  [/^(parede)$/, /^(montante|quadro|apoio|braco|prateleira)$/, 'prende no painel da parede'],
  [/^(vidro)$/, /^(quadro|montante)$/, 'o vidro prende no quadro'],
  [/^(montante)$/, /^(quadro)$/, 'canto do quadro'],
  [/^(coluna)$/, /^(apoio|braco)$/, 'a coluna liga o registro ao braço'],
  [/^(braco)$/, /^(ducha)$/, 'a ducha sai do braço'],
  [/^(prateleira)$/, /^(frasco\d)$/, 'o frasco assenta na prateleira'],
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
  meta: { nome: 'jp-chuveiro', desc: 'box de chuveiro com vidro de um lado, ducha e prateleira' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'cinza': { tipo: 'liso', cor: '#A9A79F' },
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
    'tecido-verde': { tipo: 'liso', cor: '#7C9A6A' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'box de chuveiro com vidro de um lado, ducha e prateleira',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 900 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
