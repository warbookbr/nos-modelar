/* jp-armario-cozinha — armário de cozinha com porta de vidro de correr em cima e portas cheias embaixo.
 *
 * As folhas de vidro estão corridas para a direita, e a metade esquerda fica aberta com pratos, tigelas e copos à vista. O vidro da paleta é opaco, por isso a louça aparece pelo lado aberto.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 800, profundidade: 350, altura: 1900 };

export function derivar(T) {
  const h = T.largura / 2, P = T.profundidade, A = T.altura;
  const yb = 890, yt = A - 40, f = 40, xa = -15, xb = h - 30;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, altura, lados, em) => ({ nome, material, eixo, raio, altura, lados, em, forma: 'cilindro' });
  const lista = [
    c('rodape', 'madeira-escura', -h + 25, h - 25, 0, 60, 0, 270),
    c('corpo', 'madeira', -h, h, 60, 860, 0, 300),
    c('balcao', 'madeira-escura', -h, h, 860, yb, 0, P, 6),
    c('costas', 'madeira-escura', -h + 30, h - 30, yb, yt, 0, 15),
    c('lateralEsq', 'madeira', -h, -h + 30, yb, yt, 0, 312), c('lateralDir', 'madeira', h - 30, h, yb, yt, 0, 312),
    c('topo', 'madeira', -h, h, yt, A, 0, P),
    c('prateleira', 'madeira', -h + 30, h - 30, 1370, 1395, 15, 250),
    c('folhaTras', 'madeira', xa - 45, xa - 5, yb, yt, 262, 282),
    c('folhaEsq', 'madeira', xa, xa + f, yb, yt, 286, 306), c('folhaDir', 'madeira', xb - f, xb, yb, yt, 286, 306),
    c('folhaBaixo', 'madeira', xa + f, xb - f, yb, yb + f, 286, 306), c('folhaCima', 'madeira', xa + f, xb - f, yt - f, yt, 286, 306),
    c('vidro', 'vidro', xa + f, xb - f, yb + f, yt - f, 293, 299),
    cil('pratoBaixo', 'branco', 'y', 105, 45, 10, [-235, yb, 145]), cil('tigelaCima', 'tecido-azul', 'y', 72, 65, 10, [-235, yb + 45, 145]),
    cil('copoEsq', 'tecido-azul', 'y', 42, 110, 8, [-300, 1395, 150]), cil('copoDir', 'branco', 'y', 42, 110, 8, [-185, 1395, 150]),
  ];
  for (const [lado, x0, x1, xp] of [['Esq', -h + 8, -4, -60], ['Dir', 4, h - 8, 40]]) {
    lista.push(c(`porta${lado}`, 'madeira', x0, x1, 72, 685, 300, 324, 7), c(`gaveta${lado}`, 'madeira', x0, x1, 697, 850, 300, 324, 7));
    lista.push(c(`puxadorPorta${lado}`, 'madeira-escura', xp, xp + 20, 480, 620, 324, 344));
    lista.push(c(`puxadorGaveta${lado}`, 'madeira-escura', (x0 + x1) / 2 - 60, (x0 + x1) / 2 + 60, 765, 785, 324, 344));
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
  [/^(corpo)$/, /^(rodape|balcao|porta\w+|gaveta\w+)$/, 'o corpo assenta no rodapé e leva o balcão e as frentes'],
  [/^(puxador\w+)$/, /^(porta\w+|gaveta\w+)$/, 'o puxador prende na frente'],
  [/^(balcao)$/, /^(costas|lateral\w+|folha\w+|prato\w+)$/, 'a parte de cima e a louça assentam no balcão'],
  [/^(topo)$/, /^(costas|lateral\w+|folha\w+)$/, 'o topo fecha a parte de cima'],
  [/^(lateral\w+)$/, /^(costas|prateleira|folha\w+)$/, 'as laterais prendem as costas, a prateleira e a folha'],
  [/^(prateleira)$/, /^(costas|copo\w+)$/, 'a prateleira encosta nas costas e leva os copos'],
  [/^(folha\w+)$/, /^(folha\w+|vidro)$/, 'o quadro da folha prende o vidro'],
  [/^(pratoBaixo)$/, /^(tigelaCima)$/, 'a tigela fica sobre a pilha de pratos'],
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
  meta: { nome: 'jp-armario-cozinha', desc: 'armário de cozinha com porta de vidro de correr em cima e portas cheias embaixo' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'branco': { tipo: 'liso', cor: '#F1EFE8' },
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'armário de cozinha com porta de vidro de correr em cima e portas cheias embaixo',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 800 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
