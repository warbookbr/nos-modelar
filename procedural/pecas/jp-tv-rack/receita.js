/* jp-tv-rack — móvel baixo de televisão com nicho central e uma televisão de tela preta em cima.
 *
 * Duas portas claras ladeiam o nicho aberto, que guarda um aparelho sobre a prateleira. A televisão fica apagada.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1150, profundidade: 400, altura: 1100, movel: 420, rodape: 50, chapa: 30, nicho: 175 };

export function derivar(T) {
  const c = (nome, material, x0, x1, ya, yb, za, zb, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0: za, z1: zb, chanfro });
  const h = T.largura / 2, k = T.chapa, r = T.rodape, y = T.movel, n = T.nicho, z = 380, hi = h - k, w = 'madeira', me = 'metal-escuro';
  const lista = [
    c('rodape', 'madeira-escura', -h + 40, h - 40, 0, r, 20, 340),
    c('fundoMovel', w, -h, h, r, r + k, 0, z), c('tampo', w, -h, h, y - k, y, 0, T.profundidade, 8),
    c('lateralEsq', w, -h, -hi, r + k, y - k, 0, z), c('lateralDir', w, hi, h, r + k, y - k, 0, z),
    c('costas', 'madeira-escura', -hi, hi, r + k, y - k, 0, 15),
    c('divisoriaEsq', w, -n - 25, -n, r + k, y - k, 15, z), c('divisoriaDir', w, n, n + 25, r + k, y - k, 15, z),
    c('prateleira', w, -n, n, 220, 240, 15, z - 15), c('aparelho', me, -130, 130, 240, 300, 60, 330),
    c('portaEsq', 'madeira-clara', -hi, -n - 25, r + k, y - k, 362, 386), c('portaDir', 'madeira-clara', n + 25, hi, r + k, y - k, 362, 386),
    c('puxadorEsq', me, -n - 75, -n - 55, 180, 290, 386, 398), c('puxadorDir', me, n + 55, n + 75, 180, 290, 386, 398),
    c('peTv', me, -210, 210, y, y + 20, 100, 300), c('hasteTv', me, -60, 60, y + 20, y + 70, 180, 220),
    c('televisao', me, -h + 35, h - 35, y + 70, T.altura, 170, 230, 12),
    c('tela', 'preto', -h + 65, h - 65, y + 105, T.altura - 30, 230, 234),
  ];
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
const descreve = (c) => `caixa de ${c.material}, ${Math.round(c.x1 - c.x0)} x ${Math.round(c.y1 - c.y0)} x ${Math.round(c.z1 - c.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(rodape)$/, /^(fundoMovel)$/, 'o móvel assenta no rodapé'],
  [/^((fundoMovel|tampo))$/, /^((lateral|divisoria|porta)\w+|costas)$/, 'as chapas verticais ficam entre o fundo e o tampo'],
  [/^(costas)$/, /^((lateral|divisoria)\w+|prateleira)$/, 'as costas fecham o móvel por trás'],
  [/^(divisoria\w+)$/, /^(prateleira|porta\w+)$/, 'a prateleira e a porta encostam na divisória'],
  [/^(lateral\w+)$/, /^(porta\w+)$/, 'a porta fecha contra a lateral'],
  [/^(prateleira)$/, /^(aparelho)$/, 'o aparelho assenta na prateleira'],
  [/^(porta\w+)$/, /^(puxador\w+)$/, 'o puxador prende na porta'],
  [/^(tampo)$/, /^(peTv)$/, 'a televisão assenta no tampo'],
  [/^(hasteTv)$/, /^(peTv|televisao)$/, 'a haste liga o pé à televisão'],
  [/^(televisao)$/, /^(tela)$/, 'a tela fica na face da frente'],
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
  meta: { nome: 'jp-tv-rack', desc: 'móvel baixo de televisão com nicho central e uma televisão de tela preta em cima' },
  PARAMS: TABELA,
  MATERIAIS: {
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-clara': { tipo: 'liso', cor: '#C99A66' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'preto': { tipo: 'liso', cor: '#2E2C2B' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'móvel baixo de televisão com nicho central e uma televisão de tela preta em cima',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1150 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
