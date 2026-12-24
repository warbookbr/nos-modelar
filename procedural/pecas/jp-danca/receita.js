/* jp-danca — máquina de dança com tablado de setas acesas para dois, tela e caixas de som.
 *
 * Tablado na frente com oito setas, barra de apoio atrás dos jogadores e tela alta.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1600, profundidade: 1700, altura: 2200 };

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
  const h = L / 2, f = 460;
  c('tablado', 'gab-preto', -h, h, 0, 160, f, D, 10); c('neonF', 'neon-rosa', -h + 30, h - 30, 70, 95, D, D + 0); lista.pop(); c('beira', 'metal-claro', -h + 20, h - 20, 160, 166, D - 60, D - 20);
  [-400, 400].forEach((cx, n) => { [[0, 1, 0], [0, -1, 2], [-1, 0, 1], [1, 0, 3]].forEach(([i, j, g]) => { const x = cx + i * 240, z = 1050 + j * 240, mat = (i ? 'tela-azul' : 'tela-rosa'); c(`ladrilho${n}${g}`, mat, x - 112, x + 112, 160, 172, z - 112, z + 112);
      const seta = [[0, 80], [80, 0], [35, 0], [35, -80], [-35, -80], [-35, 0], [-80, 0]].map(([a, b]) => i ? [x + i * b, z + a] : [x + a, z + j * b]); chapa(`seta${n}${g}`, 'tela-branco', seta, 172, 176, 'y'); });
    [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, j], g) => c(`placa${n}${g}`, g ? 'metal-escuro' : 'gab-branco', cx + i * 240 - 112, cx + i * 240 + 112, 160, 170, 1050 + j * 240 - 112, 1050 + j * 240 + 112));
    [-260, 260].forEach((d, g) => cil(`poste${n}${g}`, 'gab-vermelho', 'y', 26, cx + d, 160, 1470, 840, 6)); c(`barra${n}`, 'gab-vermelho', cx - 290, cx + 290, 1000, 1055, 1442, 1498, 14); });
  c('corpo', 'gab-roxo', -h + 100, h - 100, 0, 900, 0, f, 10); c('coluna', 'gab-preto', -h + 100, h - 100, 900, 1840, 0, 360); c('testeira', 'tela-rosa', -h + 60, h - 60, 1840, A - 30, 0, 430); c('tampa', 'gab-roxo', -h + 60, h - 60, A - 30, A, 0, 430, 8);
  [-1, 1].forEach((s, n) => { cil(`som${n}`, 'metal-escuro', 'z', 150, s * 420, 560, f, 14, 18); lista.pop(); cil(`falante${n}`, 'gab-preto', 'z', 130, s * 540, 1450, 360, 20, 14); cil(`aro${n}`, n ? 'neon-azul' : 'neon-rosa', 'z', 95, s * 540, 1450, 380, 8, 14); cil(`cone${n}`, 'metal-escuro', 'z', 75, s * 540, 1450, 388, 8, 14); cil(`agudo${n}`, 'neon-amarelo', 'z', 48, s * 540, 1200, 360, 12, 10); });
  c('moldura', 'metal-escuro', -400, 400, 1000, 1760, 360, 380, 8); c('tela', 'tela-noite', -370, 370, 1030, 1730, 380, 386);
  [0, 1, 2, 3].forEach((i) => [0, 1, 2].forEach((j) => { if ((i * 2 + j) % 3) c(`nota${i}${j}`, ['tela-rosa', 'tela-ceu', 'tela-amarelo', 'tela-verde'][i], -310 + i * 90, -240 + i * 90, 1090 + j * 200 + i * 25, 1150 + j * 200 + i * 25, 386, 390); })); chapa('bailarino', 'tela-branco', [[120, 1100], [170, 1100], [205, 1260], [250, 1100], [300, 1100], [245, 1400], [330, 1530], [290, 1560], [225, 1470], [140, 1470], [80, 1370], [120, 1345], [165, 1400]], 386, 390, 'z'); cil('cabeca', 'tela-amarelo', 'z', 45, 190, 1540, 386, 4, 12);
  c('estante', 'gab-preto', -500, 500, 900, 940, 360, f - 10); cil('botaoE', 'tela-verde', 'y', 32, -250, 940, 410, 14, 10); cil('botaoD', 'tela-verde', 'y', 32, 250, 940, 410, 14, 10); [-1, 1].forEach((s, n) => c(`neonT${n}`, 'neon-azul', s > 0 ? h - 130 : -h + 110, s > 0 ? h - 110 : -h + 130, 180, 860, f, f + 10));
  [[-560, 'x'], [-200, 'o'], [200, 'x'], [560, 'o']].forEach(([x], i) => cil(`luz${i}`, i % 2 ? 'tela-amarelo' : 'tela-branco', 'z', 75, x, 2005, 430, 8, 14));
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
  [/^(tablado)$/, /^(beira|ladrilho\w+|placa\w+|poste\w+|corpo|neonT\d)$/, 'assenta ou encosta no tablado'],
  [/^(ladrilho\w+)$/, /^(seta\w+)$/, 'a seta fica no ladrilho'],
  [/^(poste\w+)$/, /^(barra\d)$/, 'a barra fecha os postes'],
  [/^(corpo)$/, /^(coluna|estante|neonT\d)$/, 'a coluna sobe do corpo'],
  [/^(coluna)$/, /^(testeira|moldura|falante\d|agudo\d|estante)$/, 'prende na coluna'],
  [/^(testeira)$/, /^(tampa|luz\d)$/, 'prende na testeira'],
  [/^(moldura)$/, /^(tela)$/, 'a tela encaixa na moldura'],
  [/^(tela)$/, /^(nota\d+|bailarino|cabeca)$/, 'o desenho aparece na tela'],
  [/^(falante\d)$/, /^(aro\d)$/, 'o aro prende no alto-falante'],
  [/^(aro\d)$/, /^(cone\d)$/, 'o cone fica dentro do aro'],
  [/^(estante)$/, /^(botao\w)$/, 'o botão fica na estante'],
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
  meta: { nome: 'jp-danca', desc: 'máquina de dança com tablado de setas acesas para dois, tela e caixas de som' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'gab-preto': { tipo: 'liso', cor: '#2B2836' },
    'gab-roxo': { tipo: 'liso', cor: '#6A45B8' },
    'gab-vermelho': { tipo: 'liso', cor: '#CF3B44' },
    'gab-branco': { tipo: 'liso', cor: '#F3F0FA' },
    'tela-noite': { tipo: 'liso', cor: '#141C44' },
    'tela-azul': { tipo: 'liso', cor: '#2F7DFF' },
    'tela-ceu': { tipo: 'liso', cor: '#6FCBFF' },
    'tela-rosa': { tipo: 'liso', cor: '#FF5FB0' },
    'tela-verde': { tipo: 'liso', cor: '#35D873' },
    'tela-amarelo': { tipo: 'liso', cor: '#FFD23A' },
    'tela-branco': { tipo: 'liso', cor: '#F4FAFF' },
    'neon-azul': { tipo: 'liso', cor: '#38E1FF' },
    'neon-rosa': { tipo: 'liso', cor: '#FF4FC8' },
    'neon-amarelo': { tipo: 'liso', cor: '#FFD23A' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'máquina de dança com tablado de setas acesas para dois, tela e caixas de som',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1600 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.perfil ? 'lathe' : s.pontos ? 'extrusao' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
