/* jp-bancada-pia — bancada de cozinha com tampo de metal, cuba rebaixada, armários e gavetas embaixo.
 *
 * A cuba fica à esquerda, aberta e funda, com a torneira no fundo do tampo. A torneira passa 240 mm acima da altura do tampo.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 2100, profundidade: 650, altura: 850 };

export function derivar(T) {
  const h = T.largura / 2, P = T.profundidade, A = T.altura;
  const yt = A - 40, a = -780, b = -80, za = 130, zb = 530, e = 15, vao = (T.largura - 40) / 4;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, altura, lados, em) => ({ nome, material, eixo, raio, altura, lados, em, forma: 'cilindro' });
  const lista = [
    c('rodape', 'metal-escuro', -h + 40, h - 40, 0, 80, 0, 560),
    c('corpo', 'madeira', -h + 20, h - 20, 80, 640, 0, 600),
    c('lateralEsq', 'madeira', -h + 20, -h + 40, 640, yt, 0, 600), c('lateralDir', 'madeira', h - 40, h - 20, 640, yt, 0, 600),
    c('testeira', 'madeira', -h + 40, h - 40, 640, yt, 580, 600),
    c('cubaFundo', 'cinza', a - e, b + e, 640, 655, za - e, zb + e),
    c('cubaEsq', 'cinza', a - e, a, 655, yt, za - e, zb + e), c('cubaDir', 'cinza', b, b + e, 655, yt, za - e, zb + e),
    c('cubaTras', 'cinza', a, b, 655, yt, za - e, za), c('cubaFrente', 'cinza', a, b, 655, yt, zb, zb + e),
    cil('ralo', 'metal-escuro', 'y', 40, 5, 8, [(a + b) / 2, 655, (za + zb) / 2]),
    c('tampoEsq', 'metal-claro', -h, a, yt, A, 0, P), c('tampoDir', 'metal-claro', b, h, yt, A, 0, P),
    c('tampoTras', 'metal-claro', a, b, yt, A, 0, za), c('tampoFrente', 'metal-claro', a, b, yt, A, zb, P),
    cil('torneiraBase', 'metal-escuro', 'y', 32, 20, 8, [(a + b) / 2, A, 65]), cil('torneiraColuna', 'metal-escuro', 'y', 17, 190, 8, [(a + b) / 2, A + 20, 65]),
    c('torneiraBico', 'metal-escuro', (a + b) / 2 - 17, (a + b) / 2 + 17, A + 210, A + 240, 48, 300), cil('torneiraPonta', 'metal-escuro', 'y', 14, 40, 8, [(a + b) / 2, A + 170, 280]),
  ];
  const porta = (nome, i, ya, yb, puxador) => {
    const x0 = -h + 20 + vao * i + 6, x1 = x0 + vao - 12;
    lista.push(c(`frente${nome}`, 'madeira-clara', x0, x1, ya, yb, 600, 624, 8));
    lista.push(c(`puxador${nome}`, 'metal-escuro', (x0 + x1) / 2 - 90, (x0 + x1) / 2 + 90, puxador, puxador + 18, 624, 644));
  };
  porta('Porta1', 0, 92, yt - 12, yt - 75); porta('Porta2', 1, 92, yt - 12, yt - 75); porta('Porta3', 3, 92, yt - 12, yt - 75);
  porta('GavetaBaixo', 2, 92, 520, 460); porta('GavetaCima', 2, 532, yt - 12, yt - 75);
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
  [/^(corpo)$/, /^(rodape|lateral\w+|testeira|cubaFundo)$/, 'o corpo do armário sustenta a parte de cima e assenta no rodapé'],
  [/^(lateral\w+)$/, /^(testeira)$/, 'canto da caixa do armário'],
  [/^(tampo\w+)$/, /^(tampo\w+)$/, 'emenda do tampo em volta da abertura da cuba'],
  [/^(tampo\w+)$/, /^(lateral\w+|testeira|cuba\w+)$/, 'o tampo assenta na caixa e na borda da cuba'],
  [/^(cuba\w+)$/, /^(cuba\w+|ralo)$/, 'as paredes da cuba nascem no fundo'],
  [/^(frente\w+)$/, /^(corpo|testeira|lateral\w+|puxador\w+)$/, 'a frente fecha a caixa e leva o puxador'],
  [/^(torneira\w+)$/, /^(torneira\w+|tampo\w+)$/, 'a torneira assenta no tampo, atrás da cuba'],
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
  meta: { nome: 'jp-bancada-pia', desc: 'bancada de cozinha com tampo de metal, cuba rebaixada, armários e gavetas embaixo' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'madeira-clara': { tipo: 'liso', cor: '#C99A66' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'cinza': { tipo: 'liso', cor: '#8E908C' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'bancada de cozinha com tampo de metal, cuba rebaixada, armários e gavetas embaixo',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 2100 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
