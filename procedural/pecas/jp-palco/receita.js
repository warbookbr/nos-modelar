/* jp-palco — palco baixo com cortina rosa, coração grande, luzes e microfone.
 *
 * Encosta na parede; o degrau fica do lado de quem assiste.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 2600, profundidade: 1500, altura: 2400 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const chapa = (nome, material, pontos, a, b, eixo) => {
    const [u, v] = [0, 1].map((k) => pontos.map((p) => p[k])), [x0, x1] = [Math.min(...u), Math.max(...u)], w = [Math.min(...v), Math.max(...v)];
    lista.push({ nome, material, pontos, eixo, x0, x1, y0: eixo === 'y' ? a : w[0], y1: eixo === 'y' ? b : w[1], z0: eixo === 'y' ? w[0] : a, z1: eixo === 'y' ? w[1] : b });
  };
  const torno = (nome, material, perfil, x, z, lados) => {
    const r = Math.max(...perfil.map((p) => p[0])), y = perfil.map((p) => p[1]);
    lista.push({ nome, material, perfil, lados, x, z, x0: x - r, x1: x + r, y0: Math.min(...y), y1: Math.max(...y), z0: z - r, z1: z + r });
  };
  const contornoCoracao = (k, x, y) => [[0, -200], [76, -134], [150, -50], [184, 40], [172, 118], [122, 160], [58, 154], [0, 96], [-58, 154], [-122, 160], [-172, 118], [-184, 40], [-150, -50], [-76, -134]].map(([u, v]) => [x + u * k, y + v * k]);
  const coracao = (id, mat, x, y, z0, z1, s) => chapa(id, mat, contornoCoracao(s * 3 / 184, x, y + s * 600 / 184), z0, z1, 'z');
  const h = L / 2;
  c('base', 'branco', -h, h, 0, 170, 0, D); c('piso', 'rotulo-rosa', -h, h, 170, 200, 0, D); c('fundo', 'rosa-claro', -h, h, 200, A - 160, 0, 40);
  for (let i = 0; i < 4; i++) [0, 1].forEach((s) => c(`prega${s}n${i}`, i % 2 ? 'rotulo-rosa' : 'rotulo-vermelho', s ? h - 130 - i * 130 : -h + i * 130, s ? h - i * 130 : -h + 130 + i * 130, 200, A - 160, 40, i % 2 ? 90 : 120, i % 2 ? 0 : 14));
  c('testeira', 'branco', -h, h, A - 160, A, 0, 180, 10); for (let i = 0; i < 7; i++) cil(`lampada${i}`, 'luz', 'z', 42, -1200 + i * 400, A - 80, 180, 30, 8);
  coracao('cor', 'rotulo-vermelho', 0, 850, 40, 70, 150); c('ribalta', 'luz', -h + 80, h - 80, 70, 105, D, D + 12);
  cil('pesinho', 'metal-escuro', 'y', 130, 0, 200, 900, 25, 12); cil('haste', 'metal-claro', 'y', 14, 0, 225, 900, 1100, 8); cil('microfone', 'metal-escuro', 'y', 34, 0, 1325, 900, 110, 10);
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
      const deitada = s.eixo === 'y';
      passos.push([op, { origemId: id, eixo: s.eixo, altura: m(deitada ? s.y1 - s.y0 : s.z1 - s.z0), perfil: s.pontos.map(([u, v]) => [m(u), m(deitada ? v : -v)]), em: deitada ? [0, m(s.y0), 0] : [0, 0, m(s.z0)] }]);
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
  [/^(base)$/, /^(piso|ribalta)$/, 'prende na base do palco'],
  [/^(piso)$/, /^(fundo|prega\dn\d|pesinho)$/, 'fica em cima do palco'],
  [/^(fundo)$/, /^(prega\dn\d|testeira|cor)$/, 'prende na chapa do fundo'],
  [/^(prega\dn\d)$/, /^(prega\dn\d|testeira)$/, 'a cortina pende em pregas'],
  [/^(testeira)$/, /^(lampada\d)$/, 'a lâmpada prende na testeira'],
  [/^(pesinho)$/, /^(haste)$/, 'a haste prende no pé'],
  [/^(haste)$/, /^(microfone)$/, 'o microfone encaixa na haste'],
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
  meta: { nome: 'jp-palco', desc: 'palco baixo com cortina rosa, coração grande, luzes e microfone' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'rotulo-vermelho': { tipo: 'liso', cor: '#D2685A' },
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
    'luz': { tipo: 'liso', cor: '#FFE9B0' },
    'rosa-claro': { tipo: 'liso', cor: '#F8DDE1' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'palco baixo com cortina rosa, coração grande, luzes e microfone',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 2600 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.perfil ? 'lathe' : s.pontos ? 'extrusao' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
