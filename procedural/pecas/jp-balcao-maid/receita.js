/* jp-balcao-maid — módulo de um metro de balcão branco e rosa, com coração na frente.
 *
 * Tampo branco contínuo de um módulo para o outro.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro do chão; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1000, profundidade: 600, altura: 1000 };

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
  c('rodape', 'rotulo-rosa', -h, h, 0, 90, 60, D - 120); c('corpo', 'branco', -h, h, 90, A - 50, 40, D - 100); c('painel', 'rosa-claro', -h + 60, h - 60, 160, A - 120, D - 100, D - 82); coracao('cor', 'rotulo-vermelho', 0, 380, D - 82, D - 70, 56);
  c('friso', 'rotulo-rosa', -h, h, A - 90, A - 50, D - 100, D - 60); c('tampo', 'branco', -h, h, A - 50, A, 0, D);
  cil('taca', 'vidro', 'y', 50, -220, A, 400, 130, 8); cil('sorvete', 'rotulo-rosa', 'y', 54, -220, A + 130, 400, 45, 8); c('cereja', 'rotulo-vermelho', -238, -202, A + 175, A + 211, 382, 418); cil('panqueca', 'rotulo-laranja', 'y', 64, 200, A, 380, 50, 8);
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
  [/^(rodape)$/, /^(corpo)$/, 'o corpo assenta no rodapé'],
  [/^(corpo)$/, /^(painel|friso|tampo)$/, 'prende no corpo do balcão'],
  [/^(friso)$/, /^(tampo)$/, 'o friso fica sob o tampo'],
  [/^(painel)$/, /^(cor)$/, 'o coração prende no painel'],
  [/^(tampo)$/, /^(taca|panqueca)$/, 'assenta no tampo'],
  [/^(taca)$/, /^(sorvete)$/, 'o sorvete enche a taça'],
  [/^(sorvete)$/, /^(cereja)$/, 'a cereja fica no sorvete'],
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
  meta: { nome: 'jp-balcao-maid', desc: 'módulo de um metro de balcão branco e rosa, com coração na frente' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'rotulo-vermelho': { tipo: 'liso', cor: '#D2685A' },
    'rotulo-laranja': { tipo: 'liso', cor: '#E39C5A' },
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
    'rosa-claro': { tipo: 'liso', cor: '#F8DDE1' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'módulo de um metro de balcão branco e rosa, com coração na frente',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1000 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.perfil ? 'lathe' : s.pontos ? 'extrusao' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
