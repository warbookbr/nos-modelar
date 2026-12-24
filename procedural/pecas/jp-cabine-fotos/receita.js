/* jp-cabine-fotos — cabine de fotos com cortina, painel aceso e fotos de exemplo.
 *
 * Metade fechada com painel aceso, metade com cortina de listras; letreiro de corações no alto.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1700, profundidade: 1100, altura: 2000 };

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
  const contornoCoracao = (k, x, y) => [[0, -200], [76, -134], [150, -50], [184, 40], [172, 118], [122, 160], [58, 154], [0, 96], [-58, 154], [-122, 160], [-172, 118], [-184, 40], [-150, -50], [-76, -134]].map(([u, v]) => [x + u * k, y + v * k]);
  const coracao = (id, mat, x, y, z0, z1, s) => chapa(id, mat, contornoCoracao(s * 3 / 184, x, y + s * 600 / 184), z0, z1, 'z');
  const h = L / 2, f = D - 40;
  const amor = (id, mat, x, y, z0, z1, r) => chapa(id, mat, contornoCoracao(r / 184, x, y), z0, z1, 'z');
  c('piso', 'gab-branco', -h, h, 0, 60, 0, f); c('costas', 'gab-branco', -h, h, 60, 1680, 0, 40); c('ladoE', 'gab-rosa', -h, -h + 40, 60, 1680, 40, f); c('ladoD', 'gab-rosa', h - 40, h, 60, 1680, 40, f); c('frente', 'gab-branco', -h + 40, 40, 60, 1680, f - 40, f); c('topo', 'gab-rosa', -h, h, 1680, A, 0, f, 14);
  c('verga', 'gab-rosa', 40, h - 40, 1600, 1680, f - 40, f); c('trilho', 'metal-claro', 60, h - 60, 1570, 1600, f - 40, f - 10); for (let i = 0; i < 10; i++) c(`cortina${i}`, i % 2 ? 'gab-rosa' : 'gab-branco', 80 + i * 66, 146 + i * 66, 520, 1570, f - (i % 2 ? 40 : 30), f - (i % 2 ? 20 : 10));
  c('fundoClaro', 'tela-branco', 60, h - 60, 100, 1500, 40, 50); c('banco', 'gab-rosa', 250, 650, 60, 480, 250, 550, 14);
  c('painel', 'tela-rosa', -h + 90, -40, 700, 1600, f, f + 8); c('foto', 'tela-branco', -h + 130, -350, 1020, 1540, f + 8, f + 12); [0, 1, 2, 3].forEach((i) => { const x = -h + 150 + (i % 2) * 170, y = 1045 + Math.floor(i / 2) * 245; c(`retrato${i}`, ['tela-ceu', 'tela-amarelo', 'tela-verde', 'tela-roxo'][i], x, x + 145, y, y + 225, f + 12, f + 16); cil(`rosto${i}`, 'gab-branco', 'z', 42, x + 72, y + 125, f + 16, 3, 14); chapa(`ombro${i}`, ['tela-rosa', 'tela-azul', 'tela-vermelho', 'tela-laranja'][i], [[x + 15, y], [x + 130, y], [x + 105, y + 78], [x + 40, y + 78]], f + 16, f + 19, 'z'); });
  amor('amor1', 'tela-vermelho', -190, 1400, f + 8, f + 14, 62); amor('amor2', 'tela-branco', -190, 1170, f + 8, f + 14, 42); c('monitor', 'gab-preto', -h + 130, -80, 740, 980, f + 8, f + 20, 4); c('telinha', 'tela-ceu', -h + 160, -330, 765, 955, f + 20, f + 24); c('fenda', 'metal-claro', -270, -130, 800, 830, f + 20, f + 26); c('luzinha', 'neon-verde', -270, -130, 890, 910, f + 20, f + 26); c('saida', 'gab-preto', -560, -300, 380, 560, f, f + 12, 4);
  c('letreiro', 'tela-branco', -h + 70, h - 70, 1730, A - 50, f, f + 10); [-600, -300, 0, 300, 600].forEach((x, i) => amor(`cor${i}`, i % 2 ? 'tela-roxo' : 'tela-rosa', x, 1840, f + 10, f + 16, 74)); c('neonA', 'neon-rosa', -h + 40, h - 40, 1695, 1712, f, f + 12); c('neonB', 'neon-azul', -h + 20, -h + 36, 80, 1660, f, f + 10); c('neonC', 'neon-azul', h - 36, h - 20, 80, 1660, f, f + 10);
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
  [/^(piso)$/, /^(costas|lado\w|frente|banco|neon\w)$/, 'assenta no piso da cabine'],
  [/^(costas)$/, /^(lado\w|topo|fundoClaro)$/, 'prende nas costas'],
  [/^(topo)$/, /^(lado\w|frente|verga|letreiro|neon\w)$/, 'o topo fecha a cabine'],
  [/^(lado\w)$/, /^(frente|verga|neon\w|cortina\d)$/, 'prende na lateral'],
  [/^(frente)$/, /^(verga|painel|saida|cortina\d|neon\w)$/, 'prende na frente da cabine'],
  [/^(verga)$/, /^(trilho)$/, 'o trilho prende na verga'],
  [/^(trilho)$/, /^(cortina\d)$/, 'a cortina corre no trilho'],
  [/^(cortina\d)$/, /^(cortina\d)$/, 'as dobras da cortina se encostam'],
  [/^(painel)$/, /^(foto|amor\d|monitor)$/, 'prende no painel'],
  [/^(foto)$/, /^(retrato\d)$/, 'o retrato fica na folha'],
  [/^(retrato\d)$/, /^(rosto\d|ombro\d)$/, 'a pessoa aparece no retrato'],
  [/^(rosto\d)$/, /^(ombro\d)$/, 'a cabeça fica sobre o ombro'],
  [/^(monitor)$/, /^(telinha|fenda|luzinha)$/, 'encaixa no monitor'],
  [/^(letreiro)$/, /^(cor\d)$/, 'o coração enfeita o letreiro'],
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
  meta: { nome: 'jp-cabine-fotos', desc: 'cabine de fotos com cortina, painel aceso e fotos de exemplo' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'gab-preto': { tipo: 'liso', cor: '#2B2836' },
    'gab-rosa': { tipo: 'liso', cor: '#F07FB4' },
    'gab-branco': { tipo: 'liso', cor: '#F3F0FA' },
    'tela-azul': { tipo: 'liso', cor: '#2F7DFF' },
    'tela-ceu': { tipo: 'liso', cor: '#6FCBFF' },
    'tela-rosa': { tipo: 'liso', cor: '#FF5FB0' },
    'tela-verde': { tipo: 'liso', cor: '#35D873' },
    'tela-amarelo': { tipo: 'liso', cor: '#FFD23A' },
    'tela-vermelho': { tipo: 'liso', cor: '#FF4238' },
    'tela-branco': { tipo: 'liso', cor: '#F4FAFF' },
    'tela-laranja': { tipo: 'liso', cor: '#FF9430' },
    'tela-roxo': { tipo: 'liso', cor: '#8E52F5' },
    'neon-azul': { tipo: 'liso', cor: '#38E1FF' },
    'neon-rosa': { tipo: 'liso', cor: '#FF4FC8' },
    'neon-verde': { tipo: 'liso', cor: '#4CFFB0' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'cabine de fotos com cortina, painel aceso e fotos de exemplo',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1700 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.perfil ? 'lathe' : s.pontos ? 'extrusao' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
