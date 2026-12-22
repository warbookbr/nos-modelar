/* jp-pia-dupla — pia de banheiro com duas cubas, duas torneiras e gabinete.
 *
 * O tampo branco é um bloco grosso com duas cubas rebaixadas. As torneiras ficam dentro da altura total, e o espelho não faz parte da peça.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1200, profundidade: 500, altura: 850 };

export function derivar(T) {
  const h = T.largura / 2, P = T.profundidade, A = T.altura;
  const yb = 610, yr = 730, za = 130, zb = 415, a = 110, b = 500;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, altura, lados, em) => ({ nome, material, eixo, raio, altura, lados, em, forma: 'cilindro' });
  const lista = [
    c('rodape', 'metal-escuro', -h + 45, h - 45, 0, 80, 0, 410),
    c('corpo', 'madeira', -h + 20, h - 20, 80, yb, 0, 450),
    c('tampoTras', 'branco', -h, h, yb, yr, 0, za), c('tampoFrente', 'branco', -h, h, yb, yr, zb, P),
    c('tampoEsq', 'branco', -h, -b, yb, yr, za, zb), c('tampoDir', 'branco', b, h, yb, yr, za, zb), c('tampoMeio', 'branco', -a, a, yb, yr, za, zb),
  ];
  for (const [lado, s] of [['Esq', -1], ['Dir', 1]]) {
    const x = (s * (a + b)) / 2, meia = (b - a) / 2;
    lista.push(c(`cuba${lado}`, 'metal-claro', x - meia, x + meia, yb, yb + 8, za, zb), cil(`ralo${lado}`, 'metal-escuro', 'y', 24, 5, 8, [x, yb + 8, (za + zb) / 2]));
    lista.push(cil(`torneiraColuna${lado}`, 'metal-escuro', 'y', 17, 88, 8, [x, yr, 62]), c(`torneiraBico${lado}`, 'metal-escuro', x - 15, x + 15, yr + 88, yr + 110, 45, 215));
    lista.push(c(`torneiraAlavanca${lado}`, 'metal-escuro', x - 28, x + 28, yr + 110, A, 50, 74));
    lista.push(c(`porta${lado}`, 'madeira-clara', Math.min(s * 110, s * (h - 26)), Math.max(s * 110, s * (h - 26)), 92, yb - 10, 450, 472, 7));
    lista.push(c(`puxadorPorta${lado}`, 'metal-escuro', x - 70, x + 70, yb - 65, yb - 48, 472, 490));
  }
  for (const [lado, ya, y1] of [['Baixo', 92, 340], ['Cima', 352, yb - 10]]) {
    lista.push(c(`gaveta${lado}`, 'madeira-clara', -98, 98, ya, y1, 450, 472, 7), c(`puxadorGaveta${lado}`, 'metal-escuro', -50, 50, y1 - 55, y1 - 38, 472, 490));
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
  [/^(corpo)$/, /^(rodape|tampo\w+|cuba\w+|porta\w+|gaveta\w+)$/, 'o gabinete assenta no rodapé e leva o tampo e as frentes'],
  [/^(tampo\w+)$/, /^(tampo\w+|cuba\w+|torneiraColuna\w+)$/, 'o tampo contorna as cubas e leva as torneiras'],
  [/^(cuba\w+)$/, /^(ralo\w+)$/, 'o ralo fica no fundo da cuba'],
  [/^(torneira\w+)$/, /^(torneira\w+)$/, 'as partes da torneira se apoiam em sequência'],
  [/^(puxador\w+)$/, /^(porta\w+|gaveta\w+)$/, 'o puxador prende na frente'],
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
  meta: { nome: 'jp-pia-dupla', desc: 'pia de banheiro com duas cubas, duas torneiras e gabinete' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'branco': { tipo: 'liso', cor: '#F1EFE8' },
    'madeira-clara': { tipo: 'liso', cor: '#C99A66' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'pia de banheiro com duas cubas, duas torneiras e gabinete',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1200 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
