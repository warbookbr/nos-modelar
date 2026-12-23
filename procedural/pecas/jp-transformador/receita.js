/* jp-transformador — par de transformadores de poste sobre duas travessas.
 *
 * Dois tambores com tampa e aletas, um de cada lado do fuste, que passa no meio das travessas.
 * Referencial: y para cima, +x aponta para a rua, os fios correm em z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1500, tambor_raio: 250, tambor_altura: 760, poste_raio: 130 };

export function derivar(T) {
  const h = T.largura / 2, r = T.poste_raio, R = T.tambor_raio, cx = h - R - 20, A = T.tambor_altura;
  const c = (nome, material, x0, x1, ya, yb, za, zb) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0: za, z1: zb });
  const cil = (nome, material, raio, x, y, altura, lados) => ({ nome, material, eixo: 'y', raio, altura, lados, em: [x, y, 0], forma: 'cilindro' });
  const lista = [c('travessaFrente', 'metal-escuro', -h, h, 0, 90, r, r + 80), c('travessaFundo', 'metal-escuro', -h, h, 0, 90, -r - 80, -r)];
  [-1, 1].forEach((s, i) => lista.push(
    cil(`tambor${i + 1}`, 'cinza', R, s * cx, 90, A, 14), cil(`tampa${i + 1}`, 'metal-claro', R + 18, s * cx, 90 + A, 50, 14), cil(`bucha${i + 1}`, 'metal-claro', 45, s * cx, 140 + A, 190, 8)));
  return lista;
}

const m = (mm) => mm / 1000;

/** Os PASSOS em metro: a forma, a `parte` e o `material` de cada sólido. */
export function gerarPassos(T) {
  const passos = [];
  derivar(T).forEach((c, i) => {
    const id = i + 1;
    let op = 'cubo';
    if (c.raio) {
      op = 'cilindro';
      passos.push([op, { origemId: id, eixo: c.eixo, raio: m(c.raio), altura: m(c.altura), lados: c.lados, em: c.em.map(m) }]);
    } else {
      const caixa = { origemId: id, larg: m(c.x1 - c.x0), alt: m(c.y1 - c.y0), prof: m(c.z1 - c.z0), em: [m((c.x0 + c.x1) / 2), m(c.y0), m((c.z0 + c.z1) / 2)] };
      if (c.chanfro) { op = 'chamferBox'; caixa.chanfro = m(c.chanfro); }
      passos.push([op, caixa]);
    }
    const sel = c.raio ? { alias: c.nome } : { origem: { op, id } };
    passos.push(['parte', { nome: c.nome, sel }], ['material', { sel, usa: c.material }]);
  });
  return passos;
}

/* O cilindro tem três origens: a lateral e as duas tampas. */
export const ALIASES = derivar(TABELA).map((c, i) => [c, i + 1]).filter(([c]) => c.raio)
  .map(([c, id]) => [c.nome, { unir: [{ origem: { op: 'cilindro', id } }, { origem: { op: 'cilindro', id, tampa: 'fundo' } }, { origem: { op: 'cilindro', id, tampa: 'topo' } }] }]);

/** Forma de cada parte em palavras, com o material e a medida em milímetro. */
const descreve = (c) => c.raio
  ? `cilindro de ${c.material}, raio ${Math.round(c.raio)} e comprimento ${Math.round(c.altura)} mm`
  : `caixa de ${c.material}, ${Math.round(c.x1 - c.x0)} x ${Math.round(c.y1 - c.y0)} x ${Math.round(c.z1 - c.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(travessa.*)$/, /^(tambor\d)$/, 'o tambor assenta nas travessas'],
  [/^(tambor\d)$/, /^(tampa\d)$/, 'a tampa fecha o tambor'],
  [/^(tampa\d)$/, /^(bucha\d)$/, 'a bucha assenta na tampa'],
];
const limites = (c) => {
  if (!c.raio) return [[c.x0, c.x1], [c.y0, c.y1], [c.z0, c.z1]];
  const [x, y, z] = c.em, r = c.raio;
  return c.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + c.altura]] : [[x - r, x + r], [y, y + c.altura], [z - r, z + r]];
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
  meta: { nome: 'jp-transformador', desc: 'par de transformadores de poste sobre duas travessas' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'cinza': { tipo: 'liso', cor: '#A9A79F' },
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
  },
  TOPO: { origem: 'eixo do poste, embaixo das travessas; y para cima, +x para a rua', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'par de transformadores de poste sobre duas travessas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1500 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'tambor no lugar do poste', 'texto, número ou marca em qualquer face', 'mais de quatro cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
