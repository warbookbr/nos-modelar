/* jp-fogao — fogão de duas bocas com porta de grelha na frente.
 *
 * As duas bocas são discos escuros com trempe em cruz. Na frente ficam três botões, a porta com janela e barras de grelha e uma gaveta.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 650, profundidade: 650, altura: 900 };

export function derivar(T) {
  const h = T.largura / 2, P = T.profundidade, A = T.altura;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, altura, lados, em) => ({ nome, material, eixo, raio, altura, lados, em, forma: 'cilindro' });
  const lista = [
    c('rodape', 'metal-escuro', -h + 30, h - 30, 0, 50, 0, 570),
    c('corpo', 'branco', -h, h, 50, 815, 0, 605, 8),
    c('mesa', 'metal-claro', -h, h, 815, 846, 0, P, 8),
    c('painel', 'metal-claro', -h + 15, h - 15, 700, 800, 605, 618),
    c('porta', 'branco', -h + 15, h - 15, 235, 685, 605, 626, 7), c('gaveta', 'branco', -h + 15, h - 15, 70, 220, 605, 626, 7),
    c('janela', 'preto', -230, 230, 290, 570, 626, 630),
    c('puxadorPorta', 'metal-escuro', -230, 230, 615, 640, 626, P), c('puxadorGaveta', 'metal-escuro', -120, 120, 150, 172, 626, P),
  ];
  for (let i = 0; i < 3; i++) lista.push(c(`grelha${i + 1}`, 'metal-claro', -215, 215, 345 + i * 75, 363 + i * 75, 630, 640));
  for (const [lado, x] of [['Esq', -160], ['Dir', 160]]) {
    const z = 330, t = 9, q = 125;
    lista.push(cil(`boca${lado}`, 'preto', 'y', 115, 8, 14, [x, 846, z]), cil(`queimador${lado}`, 'metal-escuro', 'y', 48, 22, 8, [x, 854, z]));
    lista.push(c(`trempe${lado}Longa`, 'preto', x - q, x + q, 876, A, z - t, z + t));
    lista.push(c(`trempe${lado}Tras`, 'preto', x - t, x + t, 876, A, z - q, z - t), c(`trempe${lado}Frente`, 'preto', x - t, x + t, 876, A, z + t, z + q));
  }
  [-200, 0, 200].forEach((x, i) => lista.push(cil(`botao${i + 1}`, 'metal-escuro', 'z', 30, 24, 8, [x, 750, 618])));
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
  [/^(corpo)$/, /^(rodape|mesa|painel|porta|gaveta)$/, 'o corpo assenta no rodapé e leva a mesa e as frentes'],
  [/^(porta|gaveta)$/, /^(janela|puxador\w+)$/, 'a janela e o puxador prendem na frente'],
  [/^(janela)$/, /^(grelha\d)$/, 'a barra da grelha encosta na janela'],
  [/^(painel)$/, /^(botao\d)$/, 'o botão sai do painel'],
  [/^(boca\w+)$/, /^(mesa|queimador\w+)$/, 'a boca assenta na mesa e leva o queimador'],
  [/^(trempe\w+)$/, /^(trempe\w+|queimador\w+)$/, 'a trempe em cruz apoia no queimador'],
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
  meta: { nome: 'jp-fogao', desc: 'fogão de duas bocas com porta de grelha na frente' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'branco': { tipo: 'liso', cor: '#F1EFE8' },
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'preto': { tipo: 'liso', cor: '#2E2C2B' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'fogão de duas bocas com porta de grelha na frente',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 650 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
