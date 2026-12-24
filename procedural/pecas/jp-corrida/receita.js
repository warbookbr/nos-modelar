/* jp-corrida — máquina de corrida com banco, volante, pedais e tela grande.
 *
 * O jogador senta virado para a parede; pista desenhada na tela, sem texto.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 850, profundidade: 1500, altura: 1700 };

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
  const h = L / 2 - 8, t = 440;
  c('base', 'gab-preto', -h, h, 0, 90, 0, D, 8); c('neonE', 'neon-azul', -h - 8, -h, 40, 60, 40, D - 40); c('neonD', 'neon-azul', h, h + 8, 40, 60, 40, D - 40);
  const perfil = [[0, 90], [560, 90], [560, 640], [640, 720], [640, 850], [470, 890], [470, 1360], [560, 1420], [560, A], [0, A]];
  chapa('ladoE', 'gab-vermelho', perfil, -h, -h + 30, 'x'); chapa('ladoD', 'gab-vermelho', perfil, h - 30, h, 'x');
  chapa('corpo', 'gab-preto', [[0, 90], [500, 90], [500, 660], [600, 740], [600, 840], [t, 880], [t, 1370], [530, 1430], [530, A - 20], [0, A - 20]], -h + 30, h - 30, 'x');
  c('tela', 'tela-ceu', -345, 345, 910, 1350, t, t + 6); const z = (n) => [t + 6 + n * 3, t + 9 + n * 3];
  c('figGrama', 'tela-verde', -345, 345, 910, 1130, ...z(0)); chapa('figSerra', 'tela-azul', [[-345, 1130], [345, 1130], [250, 1210], [120, 1160], [-60, 1240], [-220, 1165]], ...z(0), 'z'); cil('figSol', 'tela-amarelo', 'z', 42, 270, 1285, t + 6, 3, 14);
  chapa('figPista', 'tela-cinza', [[-300, 910], [300, 910], [35, 1130], [-35, 1130]], ...z(1), 'z'); chapa('figFaixa1', 'tela-branco', [[-14, 1010], [14, 1010], [9, 1050], [-9, 1050]], ...z(2), 'z'); chapa('figFaixa2', 'tela-branco', [[-8, 1070], [8, 1070], [4, 1105], [-4, 1105]], ...z(2), 'z');
  chapa('figCarro', 'tela-vermelho', [[-85, 930], [85, 930], [85, 965], [50, 972], [38, 998], [-38, 998], [-50, 972], [-85, 965]], ...z(2), 'z'); c('figVidro', 'tela-noite', -28, 28, 972, 990, ...z(3));
  c('testeira', 'tela-amarelo', -h + 45, h - 45, 1460, A - 40, 530, 540); for (let i = 0; i < 12; i++) c(`xadrez${i}`, i % 2 ? 'tela-noite' : 'tela-branco', -330 + i * 55, -275 + i * 55, 1480 + (i % 2) * 55, 1535 + (i % 2) * 55, 540, 544); c('faixaT', 'tela-vermelho', -330, 330, 1600, 1630, 540, 544);
  cil('coluna', 'metal-escuro', 'z', 34, 0, 790, 600, 70, 10); cil('volante', 'gab-preto', 'z', 165, 0, 790, 670, 26, 18); cil('miolo', 'gab-vermelho', 'z', 118, 0, 790, 696, 8, 14); cil('centro', 'metal-claro', 'z', 42, 0, 790, 704, 8, 12); c('botaoE', 'tela-verde', -250, -200, 770, 810, 600, 610); c('botaoD', 'tela-amarelo', 200, 250, 770, 810, 600, 610);
  c('pedalE', 'metal-claro', -120, -40, 110, 230, 500, 520); c('pedalD', 'metal-claro', 50, 110, 110, 260, 500, 520);
  c('trilho', 'metal-escuro', -170, 170, 90, 260, 960, 1320); chapa('assento', 'gab-vermelho', [[900, 260], [1340, 260], [1485, 985], [1400, 985], [1250, 440], [920, 420]], -220, 220, 'x');
  [[-265, -220, 'E'], [220, 265, 'D']].forEach(([a, b, k]) => chapa(`aba${k}`, 'gab-preto', [[960, 280], [1350, 280], [1480, 880], [1350, 860], [1190, 540], [980, 500]], a, b, 'x')); c('apoio', 'gab-preto', -130, 130, 985, 1100, 1410, 1480, 20);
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
  [/^(base)$/, /^(neon\w|lado\w|corpo|trilho)$/, 'assenta ou prende na base'],
  [/^(corpo)$/, /^(lado\w|tela|testeira|coluna|botao\w|pedal\w)$/, 'prende no corpo do gabinete'],
  [/^(tela)$/, /^(fig\w+)$/, 'o desenho aparece na tela'],
  [/^(fig\w+)$/, /^(fig\w+)$/, 'as camadas do desenho se encostam'],
  [/^(testeira)$/, /^(xadrez\d+|faixaT)$/, 'a faixa fica na testeira'],
  [/^(xadrez\d+)$/, /^(xadrez\d+)$/, 'os quadros da faixa se encostam'],
  [/^(coluna)$/, /^(volante)$/, 'o volante prende na coluna'],
  [/^(volante)$/, /^(miolo)$/, 'o miolo prende no volante'],
  [/^(miolo)$/, /^(centro)$/, 'o centro fecha o miolo'],
  [/^(trilho)$/, /^(assento)$/, 'o banco assenta no trilho'],
  [/^(assento)$/, /^(aba\w|apoio)$/, 'prende no banco'],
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
  meta: { nome: 'jp-corrida', desc: 'máquina de corrida com banco, volante, pedais e tela grande' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'gab-preto': { tipo: 'liso', cor: '#2B2836' },
    'gab-vermelho': { tipo: 'liso', cor: '#CF3B44' },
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
    objeto: 'máquina de corrida com banco, volante, pedais e tela grande',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 850 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.perfil ? 'lathe' : s.pontos ? 'extrusao' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
