/* jp-garra-azul — máquina de garra azul com ursinhos de pelúcia atrás do vidro.
 *
 * Base colorida, caixa de vidro nos quatro lados (fica na vitrine, então aparece pelas costas) com quinas acesas, garra de três dedos e monte de ursinhos.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 900, profundidade: 900, altura: 1900 };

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
  const h = L / 2, f = D - 100, k = ['rotulo-amarelo', 'gab-rosa', 'gab-branco', 'rotulo-azul', 'rotulo-laranja', 'rotulo-verde'];
  c('rodape', 'gab-preto', -h + 20, h - 20, 0, 70, 20, f - 20); c('base', 'gab-azul', -h, h, 70, 800, 0, f); c('friso', 'neon-azul', -h + 20, h - 20, 740, 760, f, f + 8); c('mesa', 'gab-branco', -300, 300, 640, 700, f, D);
  cil('manche', 'metal-escuro', 'y', 10, -150, 700, D - 50, 70, 6); torno('bola', 'gab-vermelho', [[0, 770], [22, 780], [28, 798], [20, 816], [0, 824]], -150, D - 50, 8); cil('botao', 'tela-vermelho', 'y', 32, 60, 700, D - 50, 16, 10); cil('botaoB', 'tela-verde', 'y', 32, 160, 700, D - 50, 16, 10);
  c('saida', 'gab-preto', -340, 0, 180, 520, f, f + 12); c('aba', 'vidro', -310, -30, 210, 490, f + 12, f + 18); c('fichas', 'metal-claro', 140, 300, 260, 480, f, f + 10); c('fenda', 'tela-laranja', 200, 240, 390, 440, f + 10, f + 14);
  [[-h, 0], [h - 36, 0], [-h, f - 36], [h - 36, f - 36]].forEach(([x, z], i) => c(`quina${i}`, 'neon-azul', x, x + 36, 800, 1620, z, z + 36));
  c('vidroF', 'vidro', -h + 36, h - 36, 800, 1620, f - 24, f - 16); c('vidroE', 'vidro', -h + 14, -h + 22, 800, 1620, 36, f - 36); c('vidroD', 'vidro', h - 22, h - 14, 800, 1620, 36, f - 36); c('costas', 'vidro', -h + 36, h - 36, 800, 1620, 14, 22);
  c('topo', 'gab-azul', -h, h, 1620, A, 0, f); c('placa', 'tela-ceu', -370, 370, 1680, 1850, f, f + 10); [-240, 0, 240].forEach((x, i) => { torno(`estrelaV${i}`, 'gab-branco', [[0, 0]], x, 0, 3); lista.pop(); cil(`bolinha${i}`, ['tela-amarelo', 'tela-branco', 'tela-amarelo'][i], 'z', 50, x, 1765, f + 10, 6, 10); });
  c('trilho', 'metal-claro', -h + 60, h - 60, 1590, 1620, 380, 420); c('cabo', 'metal-claro', -8, 8, 1420, 1590, 392, 408); cil('garra', 'metal-claro', 'y', 60, 0, 1370, 400, 50, 10);
  [[-1, 0], [1, 0]].forEach(([s], i) => chapa(`dedo${i}`, 'metal-escuro', [[s * 20, 1370], [s * 48, 1370], [s * 110, 1270], [s * 60, 1190], [s * 50, 1205], [s * 82, 1270]], 392, 408, 'z'));
  for (let i = 0; i < 9; i++) { const lin = Math.floor(i / 4), x = -300 + (i % 4) * 200 + (lin === 2 ? 200 : 0), z = lin === 2 ? 640 : 150 + lin * 245, t = k[(i * 5 + 1) % 6], g = lin === 0 ? 1.35 : 1.1, y = (v) => 800 + v * g;
    torno(`urso${i}`, t, [[0, y(0)], [70, y(0)], [84, y(50)], [62, y(112)], [0, y(120)]], x, z, 6); torno(`cabeca${i}`, t, [[0, y(120)], [44, y(126)], [68, y(145)], [68, y(172)], [52, y(212)], [0, y(212)]], x, z, 6);
  [-1, 1].forEach((s, n) => cil(`orelha${i}${n}`, t, 'y', 19, x + s * 26, y(212), z, 24, 5)); c(`focinho${i}`, 'gab-branco', x - 20, x + 20, y(145), y(172), z + 68 * Math.cos(Math.PI / 6), z + 70); }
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
  [/^(rodape)$/, /^(base)$/, 'a base assenta no rodapé'],
  [/^(base)$/, /^(friso|mesa|saida|fichas|quina\d|vidro\w|costas|urso\d+)$/, 'assenta ou prende na base'],
  [/^(mesa)$/, /^(manche|botao\w?)$/, 'fica na mesa de controle'],
  [/^(manche)$/, /^(bola)$/, 'a bola fecha o manche'],
  [/^(saida)$/, /^(aba)$/, 'a aba fecha a saída dos prêmios'],
  [/^(fichas)$/, /^(fenda)$/, 'a fenda fica na chapa das fichas'],
  [/^(topo)$/, /^(quina\d|vidro\w|costas|placa|trilho)$/, 'o topo fecha a caixa de vidro'],
  [/^(placa)$/, /^(bolinha\d)$/, 'a bolinha enfeita a placa'],
  [/^(quina\d)$/, /^(vidro\w|costas)$/, 'o vidro prende na quina'],
  [/^(trilho)$/, /^(cabo)$/, 'o cabo desce do trilho'],
  [/^(garra)$/, /^(cabo|dedo\d)$/, 'a garra pende do cabo'],
  [/^(urso\d+)$/, /^(cabeca\d+|urso\d+)$/, 'a cabeça e o vizinho encostam no urso'],
  [/^(cabeca\d+)$/, /^(focinho\d+)$/, 'o focinho sai da cabeça'],
  [/^(cabeca\d+)$/, /^(orelha\d+)$/, 'a orelha sai do alto da cabeça'],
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
  meta: { nome: 'jp-garra-azul', desc: 'máquina de garra azul com ursinhos de pelúcia atrás do vidro' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'rotulo-laranja': { tipo: 'liso', cor: '#E39C5A' },
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'gab-preto': { tipo: 'liso', cor: '#2B2836' },
    'gab-vermelho': { tipo: 'liso', cor: '#CF3B44' },
    'gab-azul': { tipo: 'liso', cor: '#2F62C4' },
    'gab-rosa': { tipo: 'liso', cor: '#F07FB4' },
    'gab-branco': { tipo: 'liso', cor: '#F3F0FA' },
    'tela-ceu': { tipo: 'liso', cor: '#6FCBFF' },
    'tela-verde': { tipo: 'liso', cor: '#35D873' },
    'tela-amarelo': { tipo: 'liso', cor: '#FFD23A' },
    'tela-vermelho': { tipo: 'liso', cor: '#FF4238' },
    'tela-branco': { tipo: 'liso', cor: '#F4FAFF' },
    'tela-laranja': { tipo: 'liso', cor: '#FF9430' },
    'neon-azul': { tipo: 'liso', cor: '#38E1FF' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'máquina de garra azul com ursinhos de pelúcia atrás do vidro',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 900 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.perfil ? 'lathe' : s.pontos ? 'extrusao' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
