/* jp-fliper — máquina de fliperama de naves, com tela acesa e dois manches.
 *
 * Lateral recortada, painel com dois manches, tela inclinada e testeira acesa. O desenho da tela é feito de quadradinhos, sem texto.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 700, profundidade: 800, altura: 1700 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const chapa = (nome, material, pontos, a, b, eixo) => {  // eixo x: pontos [z, y], para o perfil de lado
    const [u, v] = [0, 1].map((k) => pontos.map((p) => p[k])), [x0, x1] = [Math.min(...u), Math.max(...u)], w = [Math.min(...v), Math.max(...v)];
    if (eixo === 'x') return lista.push({ nome, material, pontos, eixo, x0: a, x1: b, y0: w[0], y1: w[1], z0: x0, z1: x1 });
    lista.push({ nome, material, pontos, eixo, x0, x1, y0: eixo === 'y' ? a : w[0], y1: eixo === 'y' ? b : w[1], z0: eixo === 'y' ? w[0] : a, z1: eixo === 'y' ? w[1] : b });
  };
  const torno = (nome, material, perfil, x, z, lados) => {
    const r = Math.max(...perfil.map((p) => p[0])), y = perfil.map((p) => p[1]);
    lista.push({ nome, material, perfil, lados, x, z, x0: x - r, x1: x + r, y0: Math.min(...y), y1: Math.max(...y), z0: z - r, z1: z + r });
  };
  const face = (id, mat, x0, x1, P, Q, a, b, e0, e1) => {
    const [dz, dy] = [Q[0] - P[0], Q[1] - P[1]], l = Math.hypot(dz, dy), em = (t, e) => [P[0] + (dz * t + dy * e) / l, P[1] + (dy * t - dz * e) / l];
    chapa(id, mat, [em(a, e0), em(a, e1), em(b, e1), em(b, e0)], x0, x1, 'x');
  };
  const TINTA = { b: 'tela-branco', a: 'tela-azul', c: 'tela-ceu', r: 'tela-rosa', v: 'tela-verde', m: 'tela-amarelo', e: 'tela-vermelho', l: 'tela-laranja', x: 'tela-roxo', n: 'tela-noite', z: 'tela-cinza' };
  const pix = (id, linhas, x, a, p, P, Q, e) => linhas.forEach((linha, j) => {
    for (let i = 0; i < linha.length;) { let k = i; while (linha[k] === linha[i]) k++; if (linha[i] !== '.') face(`${id}${j}x${i}`, TINTA[linha[i]], x + i * p, x + k * p, P, Q, a + (linhas.length - 1 - j) * p, a + (linhas.length - j) * p, e, e + 4); i = k; }
  });
  const h = L / 2 - 6, P = [500, 880], Q = [380, 1400];
  const perfil = [[0, 0], [640, 0], [640, 700], [D, 795], [D, 905], [545, 905], [430, 1390], [600, 1435], [600, A], [0, A]];
  chapa('ladoE', 'gab-roxo', perfil, -h, -h + 28, 'x'); chapa('ladoD', 'gab-roxo', perfil, h - 28, h, 'x');
  chapa('corpo', 'gab-preto', [[0, 0], [600, 0], [600, 720], [780, 815], [780, 880], P, Q, [560, 1445], [560, A - 20], [0, A - 20]], -h + 28, h - 28, 'x');
  [[-h - 6, -h, 'E'], [h, h + 6, 'D']].forEach(([a, b, k]) => { chapa(`arteA${k}`, 'neon-azul', [[0, 300], [620, 620], [620, 690], [0, 560]], a, b, 'x'); chapa(`arteB${k}`, 'tela-noite', [[0, 560], [620, 690], [420, 900], [0, 700]], a, b, 'x'); chapa(`arteC${k}`, 'neon-azul', [[0, 1450], [580, 1450], [580, A - 20], [0, A - 20]], a, b, 'x'); });
  c('painel', 'gab-azul', -h + 28, h - 28, 880, 886, 515, 775);
  [[-235, 'E', 'gab-vermelho'], [65, 'D', 'gab-azul']].forEach(([x, k, mat]) => { cil(`manche${k}`, 'metal-claro', 'y', 9, x, 886, 660, 70, 5); torno(`bola${k}`, mat, [[0, 956], [22, 966], [28, 984], [20, 1002], [0, 1010]], x, 660, 6); [0, 1, 2, 3].forEach((i) => cil(`botao${k}${i}`, ['tela-amarelo', 'tela-verde', 'tela-vermelho', 'tela-branco'][i], 'y', 19, x + 75 + (i % 2) * 58, 886, 625 + (i > 1 ? 62 : 0), 7, 8)); });
  face('tela', 'tela-noite', -270, 270, P, Q, 30, 505, 0, 6);
  pix('figA', ['.vvv.', 'v.v.v', 'vvvvv', 'v...v'], -230, 330, 26, P, Q, 6); pix('figB', ['.rrr.', 'r.r.r', 'rrrrr', 'r...r'], -65, 330, 26, P, Q, 6); pix('figC', ['.vvv.', 'v.v.v', 'vvvvv', 'v...v'], 100, 330, 26, P, Q, 6);
  pix('figD', ['..b..', '.bcb.', 'bbbbb', 'm...m'], -65, 90, 26, P, Q, 6); pix('figE', ['m', 'm'], -13, 230, 26, P, Q, 6); pix('figF', ['eeee'], -240, 470, 14, P, Q, 6); pix('figG', ['bbb'], 190, 470, 14, P, Q, 6);
  c('testeira', 'tela-noite', -h + 40, h - 40, 1460, A - 35, 560, 570);
  const icone = ['..v.v..', '.vvvvv.', 'vv.v.vv', '.vvvvv.', 'v.....v'], tk = 28; icone.forEach((l, j) => { for (let i = 0; i < l.length;) { let k = i; while (l[k] === l[i]) k++; if (l[i] !== '.') c(`marca${j}x${i}`, TINTA[l[i]], -98 + i * tk, -98 + k * tk, 1490 + (icone.length - 1 - j) * tk, 1490 + (icone.length - j) * tk, 570, 574); i = k; } });
  c('porta', 'metal-escuro', -150, 150, 180, 560, 600, 610); [-70, 30].forEach((x, i) => c(`ficha${i}`, 'tela-laranja', x, x + 40, 440, 500, 610, 616)); c('cofre', 'metal-claro', -100, 100, 230, 380, 610, 616);
  c('neonE', 'neon-azul', -h + 40, -h + 56, 60, 700, 600, 612); c('neonD', 'neon-azul', h - 56, h - 40, 60, 700, 600, 612);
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
  [/^(lado\w)$/, /^(corpo)$/, 'a lateral prende no corpo do gabinete'],
  [/^(lado\w)$/, /^(arte\w+)$/, 'o adesivo cola na lateral'],
  [/^(corpo)$/, /^(painel|tela|testeira|porta|neon\w)$/, 'prende no corpo do gabinete'],
  [/^(painel)$/, /^(manche\w|botao\w+)$/, 'o controle sai do painel'],
  [/^(painel)$/, /^(lado\w)$/, 'o painel vai de uma lateral à outra'],
  [/^(manche\w)$/, /^(bola\w)$/, 'a bola fecha o manche'],
  [/^(tela|testeira)$/, /^(fig\w+|marca\w+)$/, 'o desenho aparece na tela'],
  [/^(porta)$/, /^(ficha\d|cofre)$/, 'encaixa na porta das fichas'],
  [/^(arte\w+)$/, /^(arte\w+)$/, 'as faixas do adesivo se encostam'],
  [/^(fig\w+)$/, /^(fig\w+)$/, 'os quadradinhos do desenho se encostam'],
  [/^(marca\w+)$/, /^(marca\w+)$/, 'os quadradinhos da marca se encostam'],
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
  meta: { nome: 'jp-fliper', desc: 'máquina de fliperama de naves, com tela acesa e dois manches' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'gab-preto': { tipo: 'liso', cor: '#2B2836' },
    'gab-roxo': { tipo: 'liso', cor: '#6A45B8' },
    'gab-vermelho': { tipo: 'liso', cor: '#CF3B44' },
    'gab-azul': { tipo: 'liso', cor: '#2F62C4' },
    'tela-noite': { tipo: 'liso', cor: '#141C44' },
    'tela-azul': { tipo: 'liso', cor: '#2F7DFF' },
    'tela-ceu': { tipo: 'liso', cor: '#6FCBFF' },
    'tela-rosa': { tipo: 'liso', cor: '#FF5FB0' },
    'tela-verde': { tipo: 'liso', cor: '#35D873' },
    'tela-amarelo': { tipo: 'liso', cor: '#FFD23A' },
    'tela-vermelho': { tipo: 'liso', cor: '#FF4238' },
    'tela-branco': { tipo: 'liso', cor: '#F4FAFF' },
    'tela-laranja': { tipo: 'liso', cor: '#FF9430' },
    'tela-roxo': { tipo: 'liso', cor: '#8E52F5' },
    'tela-cinza': { tipo: 'liso', cor: '#5C6480' },
    'neon-azul': { tipo: 'liso', cor: '#38E1FF' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'máquina de fliperama de naves, com tela acesa e dois manches',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 700 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.perfil ? 'lathe' : s.pontos ? 'extrusao' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
