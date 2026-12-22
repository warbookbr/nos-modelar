/* jp-relogio — relógio de parede redondo com dois ponteiros e quatro marcas.
 *
 * O mostrador não tem números: só quatro marcas iguais e os ponteiros abertos em V.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 300, profundidade: 40, altura: 300, caixa: 26, mostrador_raio: 124 };

export function derivar(T) {
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => ({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, raio, em, altura, lados = 12, eixo = 'y') => ({ nome, material, eixo, raio, altura, lados, em, forma: 'cilindro' });
  const R = T.largura / 2, yc = T.altura / 2, z = T.caixa + 5, r = T.mostrador_raio;
  const ponteiro = (nome, material, meia, comprimento, graus) => ({ ...c(nome, material, -meia, meia, yc + 16, yc + comprimento, z, z + 4), giro: { eixo: 'z', graus, pivo: [0, yc, 0] } });
  return [
    cil('caixa', 'madeira', R, [0, yc, 0], T.caixa, 12, 'z'),
    cil('mostrador', 'branco', r, [0, yc, T.caixa], 5, 12, 'z'),
    c('marcaTopo', 'cinza', -7, 7, yc + 84, yc + 110, z, z + 3), c('marcaBaixo', 'cinza', -7, 7, yc - 110, yc - 84, z, z + 3),
    c('marcaEsq', 'cinza', -110, -84, yc - 7, yc + 7, z, z + 3), c('marcaDir', 'cinza', 84, 110, yc - 7, yc + 7, z, z + 3),
    ponteiro('ponteiroHora', 'preto', 8, 66, 58), ponteiro('ponteiroMinuto', 'preto', 6, 98, -56),
    cil('pino', 'tecido-vermelho', 14, [0, yc, z], T.profundidade - z, 8, 'z'),
  ];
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
    if (c.giro) passos.push(['rotaciona', { eixo: c.giro.eixo, graus: c.giro.graus, pivo: c.giro.pivo.map(m), sel }]);
  });
  return passos;
}

/* O cilindro tem três origens: a lateral e as duas tampas. */
export const ALIASES = derivar(TABELA).map((c, i) => [c, i + 1]).filter(([c]) => c.raio)
  .map(([c, id]) => [c.nome, { unir: [{ origem: { op: 'cilindro', id } }, { origem: { op: 'cilindro', id, tampa: 'fundo' } }, { origem: { op: 'cilindro', id, tampa: 'topo' } }] }]);

/** Forma de cada parte em palavras, com o material e a medida em milímetro. */
const descreve = (c) => c.raio
  ? `cilindro de ${c.material}, raio ${Math.round(c.raio)} e comprimento ${Math.round(c.altura)} mm`
  : `caixa de ${c.material}, ${Math.round(c.x1 - c.x0)} x ${Math.round(c.y1 - c.y0)} x ${Math.round(c.z1 - c.z0)} mm${c.giro ? `, girada ${Math.round(c.giro.graus)} graus no eixo ${c.giro.eixo}` : ''}`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(caixa)$/, /^(mostrador)$/, 'o mostrador assenta na caixa'],
  [/^(mostrador)$/, /^(marca\w+|ponteiro\w+|pino)$/, 'a marca, o ponteiro e o pino assentam no mostrador'],
];
const limites = (c) => {
  if (!c.raio) return [[c.x0, c.x1], [c.y0, c.y1], [c.z0, c.z1]];
  const [x, y, z] = c.em, r = c.raio;
  return c.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + c.altura]] : [[x - r, x + r], [y, y + c.altura], [z - r, z + r]];
};
/** Peça girada vale pela regra de APOIOS, sem conta de caixa. As demais encostam sem se atravessar: num eixo a sobra é zero, nos outros não há vão. */
const encostam = (a, b) => {
  if (a.giro || b.giro) return true;
  const A = limites(a), B = limites(b);
  const sobra = A.map((l, i) => Math.min(l[1], B[i][1]) - Math.max(l[0], B[i][0]));
  return sobra.every((s) => s > -0.01) && sobra.some((s) => s < 0.01);
};
const CONTATOS = derivar(TABELA).flatMap((a, i, todas) => todas.slice(i + 1).flatMap((b) => {
  const regra = APOIOS.find(([p, q]) => (p.test(a.nome) && q.test(b.nome)) || (p.test(b.nome) && q.test(a.nome)));
  return regra && encostam(a, b) ? [{ par: [a.nome, b.nome], motivo: regra[2] }] : [];
}));

const receita = {
  meta: { nome: 'jp-relogio', desc: 'relógio de parede redondo com dois ponteiros e quatro marcas' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'branco': { tipo: 'liso', cor: '#F1EFE8' },
    'cinza': { tipo: 'liso', cor: '#8E908C' },
    'preto': { tipo: 'liso', cor: '#2E2C2B' },
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'relógio de parede redondo com dois ponteiros e quatro marcas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 300 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'medida externa diferente da TABELA', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
