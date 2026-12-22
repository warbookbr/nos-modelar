/* jp-janela-correr — janela de correr de duas folhas com moldura saliente, peitoril e cortina atrás do vidro.
 *
 * A moldura fica 60 mm à frente da parede; as folhas correm em dois planos, a da direita na frente.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1700, altura: 1150, moldura: 70, saliencia: 60, folha: 45, peitoril_altura: 50, peitoril_saliencia: 120, vidro_z: 14, cortina: 200 };

export function derivar(T) {
  const h = T.largura / 2, b = T.moldura, p = T.saliencia, f = T.folha, y0 = T.peitoril_altura, y1 = T.altura;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const lista = [
    c('peitoril', 'metal-claro', -h - 40, h + 40, 0, y0, 0, T.peitoril_saliencia, 10),
    c('molduraEsq', 'metal-escuro', -h, -h + b, y0, y1, 0, p, 6),
    c('molduraDir', 'metal-escuro', h - b, h, y0, y1, 0, p, 6),
    c('molduraTopo', 'metal-escuro', -h + b, h - b, y1 - b, y1, 0, p, 6),
  ];
  const folha = (lado, x0, x1, z) => lista.push(
    c(`folha${lado}Base`, 'metal-escuro', x0, x1, y0, y0 + f, z, z + 16),
    c(`folha${lado}Topo`, 'metal-escuro', x0, x1, y1 - b - f, y1 - b, z, z + 16),
    c(`folha${lado}A`, 'metal-escuro', x0, x0 + f, y0 + f, y1 - b - f, z, z + 16),
    c(`folha${lado}B`, 'metal-escuro', x1 - f, x1, y0 + f, y1 - b - f, z, z + 16),
  );
  /* O vidro enche o quadro da folha; a faixa de fora é o mesmo vidro com a cortina clareando por trás. */
  const vidro = (lado, x0, x1, xc, z) => {
    const [ya, yb] = [y0 + f, y1 - b - f];
    const meio = (nome, material, a, d) => lista.push(c(`vidro${lado}${nome}`, material, a, d, ya, yb, z + 4, z + 10));
    if (xc < (x0 + x1) / 2) { meio('Cortina', 'vidro-cortina', x0 + f, xc); meio('Claro', 'vidro', xc, x1 - f); }
    else { meio('Claro', 'vidro', x0 + f, xc); meio('Cortina', 'vidro-cortina', xc, x1 - f); }
  };
  folha('Esq', -h + b, 20, T.vidro_z);
  folha('Dir', -20, h - b, T.vidro_z + 18);
  vidro('Esq', -h + b, 20, -h + b + f + T.cortina, T.vidro_z);
  vidro('Dir', -20, h - b, h - b - f - T.cortina, T.vidro_z + 18);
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
  [/^(moldura\w+)$/, /^(peitoril)$/, 'a moldura assenta no peitoril'],
  [/^vidro\w+$/, /^(vidro|folha)\w+$/, 'o vidro enche o quadro da folha'],
  [/^(folhaEsq\w+)$/, /^(folhaEsq\w+)$/, 'canto do quadro da folha esquerda'],
  [/^(folhaDir\w+)$/, /^(folhaDir\w+)$/, 'canto do quadro da folha direita'],
  [/^(folha\w+)$/, /^(moldura\w+|peitoril)$/, 'a folha corre encostada na moldura e no peitoril'],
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
  meta: { nome: 'jp-janela-correr', desc: 'janela de correr de duas folhas com moldura saliente, peitoril e cortina atrás do vidro' },
  PARAMS: TABELA,
  MATERIAIS: {
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'vidro-cortina': { tipo: 'liso', cor: '#AFCBD1' },
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    objeto: 'janela de correr de duas folhas com moldura saliente, peitoril e cortina atrás do vidro',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1700 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de quatro cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
