/* jp-sacada — sacada de madeira com piso, guarda-corpo de ripas e duas mãos-francesas.
 *
 * O piso fica em y 0 e o guarda-corpo tem 1000 mm. As mãos-francesas descem abaixo do piso e encostam na parede.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 2900, profundidade: 950, piso: 90, altura: 1000, poste: 80, corrimao: 70, ripa: 40, passo: 150 };

export function derivar(T) {
  const h = T.largura / 2, d = T.profundidade, q = T.poste, y1 = T.altura, r = T.ripa, e = 26;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const ya = 90, yb = y1 - T.corrimao;
  const lista = [
    c('piso', 'madeira', -h, h, -T.piso, 0, 0, d, 8),
    c('vigaEsq', 'madeira-escura', -h + 250, -h + 360, -T.piso - 130, -T.piso, 0, d - 80, 8),
    c('vigaDir', 'madeira-escura', h - 360, h - 250, -T.piso - 130, -T.piso, 0, d - 80, 8),
    c('posteEsq', 'madeira-escura', -h, -h + q, 0, yb, d - q, d), c('posteDir', 'madeira-escura', h - q, h, 0, yb, d - q, d),
    c('posteMeio', 'madeira-escura', -q / 2, q / 2, 0, yb, d - q, d),
    c('corrimaoFrente', 'madeira-escura', -h - 20, h + 20, yb, y1, d - q - 10, d + 10, 10),
    c('corrimaoEsq', 'madeira-escura', -h - 5, -h + q + 5, yb, y1, 0, d - q - 10, 10), c('corrimaoDir', 'madeira-escura', h - q - 5, h + 5, yb, y1, 0, d - q - 10, 10),
  ];
  const meioZ = d - q / 2, vaos = [['Esq', -h + q, -q / 2], ['Dir', q / 2, h - q]];
  for (const [lado, a, b] of vaos) {
    lista.push(c(`rodape${lado}`, 'madeira-escura', a, b, 40, ya, meioZ - 20, meioZ + 20));
    const n = Math.floor((b - a) / T.passo);
    for (let i = 1; i <= n; i++) {
      const x = a + ((b - a) * i) / (n + 1);
      lista.push(c(`ripa${lado}${i}`, 'madeira', x - r / 2, x + r / 2, ya, yb, meioZ - e / 2, meioZ + e / 2));
    }
  }
  for (const [lado, x] of [['Esq', -h + q / 2], ['Dir', h - q / 2]]) {
    const n = Math.floor((d - q) / T.passo);
    lista.push(c(`rodapeLado${lado}`, 'madeira-escura', x - 20, x + 20, 40, ya, 0, d - q));
    for (let i = 1; i <= n; i++) {
      const z = ((d - q) * i) / (n + 1);
      lista.push(c(`ripaLado${lado}${i}`, 'madeira', x - e / 2, x + e / 2, ya, yb, z - r / 2, z + r / 2));
    }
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
  [/^(piso)$/, /^(poste\w+|viga\w+)$/, 'o poste assenta no piso e a viga o sustenta por baixo'],
  [/^(corrimao\w+)$/, /^(corrimao\w+)$/, 'canto do corrimão'],
  [/^(corrimao\w+)$/, /^(poste\w+|ripa\w+)$/, 'o corrimão assenta nos postes e nas ripas'],
  [/^(poste\w+)$/, /^(rodape\w+)$/, 'o rodapé prende no poste'],
  [/^(ripa\w+)$/, /^(rodape\w+)$/, 'a ripa nasce no rodapé'],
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
  meta: { nome: 'jp-sacada', desc: 'sacada de madeira com piso, guarda-corpo de ripas e duas mãos-francesas' },
  PARAMS: TABELA,
  MATERIAIS: {
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
  },
  TOPO: { origem: 'piso em y 0, no centro da largura, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    objeto: 'sacada de madeira com piso, guarda-corpo de ripas e duas mãos-francesas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 2900 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de quatro cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
