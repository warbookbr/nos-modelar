/* jp-mesa-executiva — mesa de diretor de nogueira e preto com monitor e luminária.
 *
 * Painel ripado na frente. Encosta pelo comprido.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1400, profundidade: 600, altura: 1180 };

export function derivar(T) {
  const { profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const chapa = (nome, material, pontos, a, b, eixo) => {  // eixo x: pontos [z, y], para o perfil de lado
    const [u, v] = [0, 1].map((k) => pontos.map((p) => p[k])), [x0, x1] = [Math.min(...u), Math.max(...u)], w = [Math.min(...v), Math.max(...v)];
    if (eixo === 'x') return lista.push({ nome, material, pontos, eixo, x0: a, x1: b, y0: w[0], y1: w[1], z0: x0, z1: x1 });
    lista.push({ nome, material, pontos, eixo, x0, x1, y0: eixo === 'y' ? a : w[0], y1: eixo === 'y' ? b : w[1], z0: eixo === 'y' ? w[0] : a, z1: eixo === 'y' ? w[1] : b });
  };
  const torno = (nome, material, perfil, x, z, lados) => {
    const r = Math.max(...perfil.map((p) => p[0])), y = perfil.map((p) => p[1]);
    lista.push({ nome, material, perfil, lados, x, z, x0: x - r, x1: x + r, y0: Math.min(...y), y1: Math.max(...y), z0: z - r, z1: z + r });
  };
  [-690, 640].forEach((x, i) => c(`lado${i}`, 'lux-preto', x, x + 50, 0, 710, 20, 580)); c('painel', 'lux-preto', -640, 640, 180, 710, 80, 100); [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((k) => c(`ripa${k}`, 'lux-nogueira', -620 + k * 126, -520 + k * 126, 180, 710, 60, 80)); c('gaveta', 'lux-nogueira', 300, 640, 300, 710, 120, 540); c('tampo', 'lux-nogueira', -700, 700, 710, 752, 0, D, 8); c('friso', 'lux-dourado', -640, 640, 160, 180, 55, 105); c('couro', 'lux-preto', -330, 170, 752, 757, 240, 540);
  c('pe', 'mod-aco', -110, 50, 752, 762, 100, 200); c('haste', 'mod-aco', -45, -15, 762, 860, 140, 160); c('tela', 'lux-preto', -330, 270, 860, A, 145, 170, 6); c('imagem', 'tela-ceu', -316, 256, 874, A - 14, 170, 174); torno('peLuz', 'lux-dourado', [[0, 752], [70, 752], [70, 764], [10, 770], [10, 960], [0, 960]], 520, 220, 12); torno('luz', 'luz', [[0, 960], [105, 960], [75, 1090], [0, 1090]], 520, 220, 12); c('pasta', 'lux-azul', -620, -400, 752, 790, 180, 480); c('pastaB', 'mod-branco', -610, -410, 790, 806, 190, 470);
  return lista;
}

const m = (mm) => mm / 1000;

/** Os PASSOS em metro: a forma, a `parte` e o `material` de cada sólido. */
export function gerarPassos(T) {
  const passos = [];
  derivar(T).forEach((s, i) => {
    const id = i + 1;
    let op = 'cubo';
    if (s.raio) {
      op = 'cilindro';
      passos.push([op, { origemId: id, eixo: s.eixo, raio: m(s.raio), altura: m(s.altura), lados: s.lados, em: s.em.map(m) }]);
    } else if (s.perfil) {
      op = 'lathe';
      passos.push([op, { origemId: id, lados: s.lados, perfil: s.perfil.map((p) => p.map(m)), em: [m(s.x), 0, m(s.z)] }]);
    } else if (s.pontos) {
      op = 'extrusao';
      const deitada = s.eixo === 'y', deLado = s.eixo === 'x';
      passos.push([op, { origemId: id, eixo: s.eixo, altura: m(deLado ? s.x1 - s.x0 : deitada ? s.y1 - s.y0 : s.z1 - s.z0), perfil: s.pontos.map(([u, v]) => deLado ? [m(-v), m(u)] : [m(u), m(deitada ? v : -v)]), em: deLado ? [m(s.x0), 0, 0] : deitada ? [0, m(s.y0), 0] : [0, 0, m(s.z0)] }]);
    } else {
      const caixa = { origemId: id, larg: m(s.x1 - s.x0), alt: m(s.y1 - s.y0), prof: m(s.z1 - s.z0), em: [m((s.x0 + s.x1) / 2), m(s.y0), m((s.z0 + s.z1) / 2)] };
      if (s.chanfro) { op = 'chamferBox'; caixa.chanfro = m(s.chanfro); }
      passos.push([op, caixa]);
    }
    const sel = s.raio ? { alias: s.nome } : { origem: { op, id } };
    passos.push(['parte', { nome: s.nome, sel }], ['material', { sel, usa: s.material }]);
  });
  return passos;
}

/* O cilindro tem três origens: a lateral e as duas tampas. */
export const ALIASES = derivar(TABELA).map((s, i) => [s, i + 1]).filter(([s]) => s.raio)
  .map(([s, id]) => [s.nome, { unir: [{ origem: { op: 'cilindro', id } }, { origem: { op: 'cilindro', id, tampa: 'fundo' } }, { origem: { op: 'cilindro', id, tampa: 'topo' } }] }]);

/** Forma de cada parte em palavras, com o material e a medida em milímetro. */
const descreve = (s) => s.raio
  ? `cilindro de ${s.material}, raio ${Math.round(s.raio)} e comprimento ${Math.round(s.altura)} mm`
  : `${s.perfil ? 'torneado' : s.pontos ? 'contorno recortado' : 'caixa'} de ${s.material}, ${Math.round(s.x1 - s.x0)} x ${Math.round(s.y1 - s.y0)} x ${Math.round(s.z1 - s.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(tampo)$/, /^(lado\d|painel|ripa\d|gaveta|couro|pe|peLuz|pasta)$/, 'prende ou assenta no tampo'],
  [/^(painel)$/, /^(lado\d|ripa\d|friso)$/, 'a ripa é pregada no painel'],
  [/^(lado1)$/, /^(gaveta)$/, 'a gaveta prende no lado'],
  [/^(lado\d)$/, /^(friso)$/, 'o friso vai de lado a lado'],
  [/^(friso)$/, /^(ripa\d)$/, 'a ripa assenta no friso'],
  [/^(pe)$/, /^(haste)$/, 'a haste sai do pé'],
  [/^(haste)$/, /^(tela)$/, 'a haste segura a tela'],
  [/^(tela)$/, /^(imagem)$/, 'a imagem acende na tela'],
  [/^(peLuz)$/, /^(luz)$/, 'a cúpula assenta no pé'],
  [/^(pasta)$/, /^(pastaB)$/, 'uma pasta sobre a outra'],
];
const limites = (s) => {
  if (!s.raio) return [[s.x0, s.x1], [s.y0, s.y1], [s.z0, s.z1]];
  const [x, y, z] = s.em, r = s.raio;
  return s.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + s.altura]] : [[x - r, x + r], [y, y + s.altura], [z - r, z + r]];
};
/** Encostam sem se atravessar: num eixo a sobra é zero, nos outros não há vão. */
const encostam = (a, b, curva) => {
  const A = limites(a), B = limites(b);
  const sobra = A.map((l, i) => Math.min(l[1], B[i][1]) - Math.max(l[0], B[i][0]));
  return sobra.every((s) => s > -0.01) && (curva || sobra.some((s) => s < 0.01));
};
const CONTATOS = derivar(TABELA).flatMap((a, i, todas) => todas.slice(i + 1).flatMap((b) => {
  const regra = APOIOS.find(([p, q]) => (p.test(a.nome) && q.test(b.nome)) || (p.test(b.nome) && q.test(a.nome)));
  return regra && encostam(a, b, a.pontos || b.pontos || a.perfil || b.perfil) ? [{ par: [a.nome, b.nome], motivo: regra[2] }] : [];
}));

const receita = {
  meta: { nome: 'jp-mesa-executiva', desc: 'mesa de diretor de nogueira e preto com monitor e luminária' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'luz': { tipo: 'liso', cor: '#FFE9B0' },
    'tela-ceu': { tipo: 'liso', cor: '#6FCBFF' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
    'lux-preto': { tipo: 'liso', cor: '#262A2F' },
    'lux-dourado': { tipo: 'liso', cor: '#C9A35B' },
    'lux-nogueira': { tipo: 'liso', cor: '#7A5238' },
    'lux-azul': { tipo: 'liso', cor: '#2F4858' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'mesa de diretor de nogueira e preto com monitor e luminária',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1400 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.perfil ? 'lathe' : s.pontos ? 'extrusao' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
