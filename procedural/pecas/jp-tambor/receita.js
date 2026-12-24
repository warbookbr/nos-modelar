/* jp-tambor — máquina de jogo de ritmo com dois tambores, tela e lanternas acesas.
 *
 * Dois tambores de couro claro na frente, baquetas nos suportes e fila de lanternas no alto.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1300, profundidade: 1000, altura: 2000 };

export function derivar(T) {
  const { largura: L, altura: A } = T, lista = [];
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
  const h = L / 2, f = 480;
  c('rodape', 'gab-preto', -h + 20, h - 20, 0, 80, 0, f - 20); c('corpo', 'gab-vermelho', -h, h, 80, 1060, 0, f, 12); c('coluna', 'gab-preto', -h + 40, h - 40, 1060, 1690, 0, 340); c('topo', 'gab-vermelho', -h, h, 1690, A, 0, 400, 12); c('friso', 'neon-amarelo', -h + 30, h - 30, 1010, 1030, f, f + 10);
  c('tela', 'tela-laranja', -h + 80, h - 80, 1100, 1650, 340, 348); c('faixa', 'tela-noite', -h + 80, h - 80, 1420, 1560, 348, 352); [0, 1, 2, 3, 4, 5].forEach((i) => cil(`nota${i}`, i % 3 === 1 ? 'tela-ceu' : 'tela-vermelho', 'z', i === 3 ? 56 : 42, -430 + i * 170, 1490, 352, 4, 14)); cil('alvo', 'tela-branco', 'z', 40, -520, 1490, 352, 4, 14);
  [-250, 250].forEach((x, n) => { cil(`rosto${n}`, n ? 'tela-ceu' : 'tela-vermelho', 'z', 125, x, 1260, 348, 4, 14); cil(`pele${n}`, 'tela-branco', 'z', 95, x, 1260, 352, 4, 14); [-34, 34].forEach((d, i) => cil(`olho${n}${i}`, 'tela-noite', 'z', 14, x + d, 1280, 356, 4, 8)); chapa(`boca${n}`, 'tela-vermelho', [[x - 30, 1245], [x, 1212], [x + 30, 1245]], 356, 360, 'z'); });
  [-320, 320].forEach((x, n) => { cil(`tambor${n}`, n ? 'gab-azul' : 'gab-vermelho', 'z', 235, x, 760, f, 330, 16); cil(`borda${n}`, 'gab-preto', 'z', 250, x, 760, f + 330, 40, 16); cil(`couro${n}`, 'tecido-creme', 'z', 205, x, 760, f + 370, 10, 16); cil(`marca${n}`, n ? 'rotulo-azul' : 'rotulo-vermelho', 'z', 70, x, 760, f + 380, 4, 16); c(`pe${n}`, 'gab-preto', x - 110, x + 110, 0, 500, f + 90, f + 290); c(`berco${n}`, 'gab-preto', x - 60, x + 60, 500, 525, f + 120, f + 260); });
  c('suporte', 'gab-preto', -70, 70, 640, 700, f, f + 90); [-35, 35].forEach((x, i) => { cil(`baqueta${i}`, 'madeira-clara', 'y', 13, x, 700, f + 50, 260, 8); });
  c('placa', 'tela-amarelo', -h + 60, h - 60, 1740, A - 50, 400, 410); [-430, -215, 0, 215, 430].forEach((x, i) => { cil(`lanterna${i}`, i % 2 ? 'tela-branco' : 'tela-vermelho', 'z', 78, x, 1845, 410, 8, 12); c(`trave${i}`, i % 2 ? 'tela-vermelho' : 'tela-branco', x - 40, x + 40, 1835, 1855, 418, 422); });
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
  [/^(rodape)$/, /^(corpo)$/, 'o corpo assenta no rodapé'],
  [/^(corpo)$/, /^(coluna|friso|tambor\d|suporte)$/, 'prende no corpo da máquina'],
  [/^(coluna)$/, /^(topo|tela)$/, 'prende na coluna'],
  [/^(topo)$/, /^(placa)$/, 'a placa prende no topo'],
  [/^(tela)$/, /^(faixa|rosto\d)$/, 'o desenho aparece na tela'],
  [/^(faixa)$/, /^(nota\d|alvo)$/, 'a nota corre na faixa'],
  [/^(nota\d)$/, /^(nota\d)$/, 'as notas podem se encostar'],
  [/^(rosto\d)$/, /^(pele\d)$/, 'a pele fica no rosto'],
  [/^(pele\d)$/, /^(olho\d+|boca\d)$/, 'o rosto é desenhado na pele'],
  [/^(tambor\d)$/, /^(borda\d|berco\d)$/, 'a borda e o berço prendem no tambor'],
  [/^(borda\d)$/, /^(couro\d)$/, 'o couro fecha o tambor'],
  [/^(couro\d)$/, /^(marca\d)$/, 'a marca fica no couro'],
  [/^(pe\d)$/, /^(berco\d)$/, 'o berço assenta no pé'],
  [/^(suporte)$/, /^(baqueta\d)$/, 'a baqueta fica no suporte'],
  [/^(placa)$/, /^(lanterna\d)$/, 'a lanterna enfeita a placa'],
  [/^(lanterna\d)$/, /^(trave\d)$/, 'o traço cruza a lanterna'],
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
  meta: { nome: 'jp-tambor', desc: 'máquina de jogo de ritmo com dois tambores, tela e lanternas acesas' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'tecido-creme': { tipo: 'liso', cor: '#E8DCC0' },
    'rotulo-vermelho': { tipo: 'liso', cor: '#D2685A' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'gab-preto': { tipo: 'liso', cor: '#2B2836' },
    'gab-vermelho': { tipo: 'liso', cor: '#CF3B44' },
    'gab-azul': { tipo: 'liso', cor: '#2F62C4' },
    'tela-noite': { tipo: 'liso', cor: '#141C44' },
    'tela-ceu': { tipo: 'liso', cor: '#6FCBFF' },
    'tela-amarelo': { tipo: 'liso', cor: '#FFD23A' },
    'tela-vermelho': { tipo: 'liso', cor: '#FF4238' },
    'tela-branco': { tipo: 'liso', cor: '#F4FAFF' },
    'tela-laranja': { tipo: 'liso', cor: '#FF9430' },
    'neon-amarelo': { tipo: 'liso', cor: '#FFD23A' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'máquina de jogo de ritmo com dois tambores, tela e lanternas acesas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1300 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.perfil ? 'lathe' : s.pontos ? 'extrusao' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
