/* jp-ventilador — ventilador de chão com base redonda, haste e cabeça de três pás.
 *
 * A grade aparece como um aro claro em volta do fundo escuro, com as pás e o miolo em relevo.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 400, profundidade: 350, altura: 850, base: 35 };

export function derivar(T) {
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => ({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, raio, em, altura, lados = 12, eixo = 'y') => ({ nome, material, eixo, raio, altura, lados, em, forma: 'cilindro' });
  const R = T.largura / 2, yc = T.altura - R, z = 20;
  const pa = (nome, graus) => ({ ...c(nome, 'tecido-azul', -48, 48, yc + 46, yc + 160, z + 34, z + 44), giro: { eixo: 'z', graus, pivo: [0, yc, 0] } });
  return [
    cil('base', 'branco', T.profundidade / 2, [0, 0, 0], T.base),
    cil('haste', 'cinza', 17, [0, T.base, 0], yc - 65 - T.base, 8),
    c('motor', 'branco', -65, 65, yc - 65, yc + 65, -90, z),
    cil('aro', 'branco', R, [0, yc, z], 28, 12, 'z'), cil('fundo', 'metal-escuro', R - 24, [0, yc, z + 28], 6, 12, 'z'),
    pa('pa1', 0), pa('pa2', 120), pa('pa3', 240),
    cil('miolo', 'branco', 44, [0, yc, z + 34], 26, 8, 'z'),
    c('botao', 'tecido-azul', -30, 30, T.base, T.base + 14, 85, 120),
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
  [/^(base)$/, /^(haste|botao)$/, 'a haste e o botão assentam na base'],
  [/^(haste)$/, /^(motor)$/, 'o motor assenta na haste'],
  [/^(motor)$/, /^(aro)$/, 'a cabeça prende no motor'],
  [/^(aro)$/, /^(fundo)$/, 'o fundo escuro assenta no aro'],
  [/^(fundo)$/, /^(pa\d|miolo)$/, 'a pá e o miolo assentam no fundo'],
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
  meta: { nome: 'jp-ventilador', desc: 'ventilador de chão com base redonda, haste e cabeça de três pás' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
    'branco': { tipo: 'liso', cor: '#F1EFE8' },
    'cinza': { tipo: 'liso', cor: '#8E908C' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
  },
  TOPO: { origem: 'centro da base no chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'ventilador de chão com base redonda, haste e cabeça de três pás',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 400 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'medida externa diferente da TABELA', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
