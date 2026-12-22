/* jp-condensadora — unidade externa de ar-condicionado sobre dois calços, com grade redonda.
 *
 * A grade fica à esquerda, em relevo, com o miolo do ventilador aparente.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 800, altura: 580, profundidade: 300, calco: 70, folga: 80, grade_raio: 215 };

export function derivar(T) {
  const h = T.largura / 2, k = T.calco, z0 = T.folga, z1 = T.folga + T.profundidade, yc = k + T.altura / 2, x = -110, R = T.grade_raio;
  const c = (nome, material, x0, x1, ya, yb, za, zb, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0: za, z1: zb, chanfro });
  const cil = (nome, material, raio, z, altura) => ({ nome, material, eixo: 'z', raio, altura, lados: 20, em: [x, yc, z], forma: 'cilindro' });
  const lista = [
    c('calcoEsq', 'cinza', -h + 60, -h + 160, 0, k, z0 - 20, z1 + 20), c('calcoDir', 'cinza', h - 160, h - 60, 0, k, z0 - 20, z1 + 20),
    c('corpo', 'metal-claro', -h, h, k, k + T.altura, z0, z1, 22),
    cil('boca', 'metal-escuro', R, z1, 8), cil('miolo', 'metal-claro', 44, z1 + 8, 16),
  ];
  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    const y = yc + i * 55, meia = Math.sqrt(R * R - (i * 55) ** 2) - 6;
    lista.push(c(`aleta${i + 4}`, 'metal-claro', x - meia, x + meia, y - 6, y + 6, z1 + 8, z1 + 18));
  }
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
  [/^(aleta\d)$/, /^(boca)$/, 'a aleta da grade assenta na boca do ventilador'],
  [/^(boca)$/, /^(miolo)$/, 'o miolo assenta no centro da boca'],
  [/^(boca)$/, /^(corpo)$/, 'a boca encosta na face da frente do corpo'],
  [/^(calco(Esq|Dir))$/, /^(corpo)$/, 'o corpo assenta nos calços'],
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
  meta: { nome: 'jp-condensadora', desc: 'unidade externa de ar-condicionado sobre dois calços, com grade redonda' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'cinza': { tipo: 'liso', cor: '#8E908C' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'unidade externa de ar-condicionado sobre dois calços, com grade redonda',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 800 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de quatro cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
