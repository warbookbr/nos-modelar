/* jp-caixa-papelao — caixa de papelão vazia com as quatro abas semiabertas.
 *
 * As abas giram na borda de cima da parede e abrem para fora.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 500, profundidade: 400, altura: 350, corpo_largura: 360, corpo_profundidade: 270, parede: 12, aba: 8, abertura: 52 };

export function derivar(T) {
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => ({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const h = T.corpo_largura / 2, p = T.corpo_profundidade / 2, e = T.parede, t = T.aba, a = T.abertura, rad = (a * Math.PI) / 180;
  /* O comprimento da aba sai da medida externa; a altura do corpo é o que sobra dela. */
  const abaX = (T.largura / 2 - h) / Math.cos(rad), abaZ = (T.profundidade / 2 - p) / Math.cos(rad), y = T.altura - abaX * Math.sin(rad) - t * Math.cos(rad);
  const aba = (nome, x0, x1, z0, z1, eixo, graus, pivo) => ({ ...c(nome, 'madeira-clara', x0, x1, y, y + t, z0, z1), giro: { eixo, graus, pivo } });
  return [
    c('fundo', 'madeira', -h + e, h - e, 0, e, -p + e, p - e),
    c('paredeEsq', 'madeira-clara', -h, -h + e, 0, y, -p + e, p - e), c('paredeDir', 'madeira-clara', h - e, h, 0, y, -p + e, p - e),
    c('paredeFrente', 'madeira-clara', -h, h, 0, y, p - e, p), c('paredeTras', 'madeira-clara', -h, h, 0, y, -p, -p + e),
    aba('abaEsq', -h - abaX, -h, -p + 14, p - 14, 'z', -a, [-h, y, 0]), aba('abaDir', h, h + abaX, -p + 14, p - 14, 'z', a, [h, y, 0]),
    aba('abaFrente', -h + 14, h - 14, p, p + abaZ, 'x', -a, [0, y, p]), aba('abaTras', -h + 14, h - 14, -p - abaZ, -p, 'x', a, [0, y, -p]),
    c('fita', 'tecido-creme', -28, 28, y - 110, y - 6, p, p + 3),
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
  [/^(fundo)$/, /^(parede\w+)$/, 'o fundo fecha as paredes'],
  [/^(parede\w+)$/, /^(parede\w+)$/, 'as paredes se encontram no canto da caixa'],
  [/^(paredeEsq)$/, /^(abaEsq)$/, 'a aba dobra na borda da parede'],
  [/^(paredeDir)$/, /^(abaDir)$/, 'a aba dobra na borda da parede'],
  [/^(paredeFrente)$/, /^(abaFrente|fita)$/, 'a aba dobra na parede e a fita cola nela'],
  [/^(paredeTras)$/, /^(abaTras)$/, 'a aba dobra na borda da parede'],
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
  meta: { nome: 'jp-caixa-papelao', desc: 'caixa de papelão vazia com as quatro abas semiabertas' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'madeira-clara': { tipo: 'liso', cor: '#C99A66' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'tecido-creme': { tipo: 'liso', cor: '#E8DCC0' },
  },
  TOPO: { origem: 'centro da base no chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'caixa de papelão vazia com as quatro abas semiabertas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 500 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'medida externa diferente da TABELA', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
