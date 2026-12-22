/* jp-janela-ripada — janela pequena com grade de ripas verticais de madeira.
 *
 * A grade fica 110 mm à frente da parede, presa por duas travessas.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1000, altura: 1000, moldura: 60, saliencia: 50, ripas: 9, ripa: 34, grade_z: 90, travessa: 40 };

export function derivar(T) {
  const h = T.largura / 2, b = T.moldura, p = T.saliencia, y1 = T.altura, g = T.grade_z, t = T.travessa;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const lista = [
    c('molduraEsq', 'madeira-escura', -h, -h + b, 0, y1, 0, p), c('molduraDir', 'madeira-escura', h - b, h, 0, y1, 0, p),
    c('molduraBase', 'madeira-escura', -h + b, h - b, 0, b, 0, p), c('molduraTopo', 'madeira-escura', -h + b, h - b, y1 - b, y1, 0, p),
    c('vidro', 'vidro', -h + b, h - b, b, y1 - b, 0, 10),
    c('travessaBaixa', 'madeira-escura', -h, h, 120, 120 + t, p, g), c('travessaAlta', 'madeira-escura', -h, h, y1 - 120 - t, y1 - 120, p, g),
  ];
  for (let i = 0; i < T.ripas; i++) {
    const x = -h + T.ripa / 2 + ((T.largura - T.ripa) * i) / (T.ripas - 1);
    lista.push(c(`ripa${i + 1}`, 'madeira-escura', x - T.ripa / 2, x + T.ripa / 2, 30, y1 - 30, g, g + 26));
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
    const caixa = { origemId: id, larg: m(c.x1 - c.x0), alt: m(c.y1 - c.y0), prof: m(c.z1 - c.z0), em: [m((c.x0 + c.x1) / 2), m(c.y0), m((c.z0 + c.z1) / 2)] };
    if (c.chanfro) { op = 'chamferBox'; caixa.chanfro = m(c.chanfro); }
    passos.push([op, caixa]);
    const sel = { origem: { op, id } };
    passos.push(['parte', { nome: c.nome, sel }], ['material', { sel, usa: c.material }]);
  });
  return passos;
}

/** Forma de cada parte em palavras, com o material e a medida em milímetro. */
const descreve = (c) => c.raio
  ? `cilindro de ${c.material}, raio ${Math.round(c.raio)} e comprimento ${Math.round(c.altura)} mm`
  : `caixa de ${c.material}, ${Math.round(c.x1 - c.x0)} x ${Math.round(c.y1 - c.y0)} x ${Math.round(c.z1 - c.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(moldura\w+)$/, /^(moldura\w+)$/, 'canto da moldura'],
  [/^(moldura\w+)$/, /^(vidro)$/, 'o vidro encaixa na moldura'],
  [/^(travessa\w+)$/, /^(moldura\w+)$/, 'a travessa prende na frente da moldura'],
  [/^(ripa\d)$/, /^(travessa\w+)$/, 'a ripa prende na frente da travessa'],
];
const limites = (c) => [[c.x0, c.x1], [c.y0, c.y1], [c.z0, c.z1]];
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
  meta: { nome: 'jp-janela-ripada', desc: 'janela pequena com grade de ripas verticais de madeira' },
  PARAMS: TABELA,
  MATERIAIS: {
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    objeto: 'janela pequena com grade de ripas verticais de madeira',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1000 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de quatro cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
