/* jp-painel-ferramentas — painel de parede com chaves, martelo, serrote e alicates.
 *
 * Chapa azul com contorno e doze ferramentas penduradas. Origem embaixo, na parede.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1700, profundidade: 70, altura: 900 };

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
  const h = L / 2; c('chapa', 'gab-azul', -h, h, 0, A, 0, 25); c('beira', 'metal-claro', -h, h, 0, 30, 25, D);
  const t = (id, mat, x0, x1, y0, y1, e = 45) => c(id, mat, x0, x1, y0, y1, 25, e);
  [0, 1, 2, 3, 4, 5].forEach((i) => { const x = -780 + i * 85, a = 520 - i * 45; t(`chaveCabo${i}`, 'metal-claro', x, x + 24, 800 - a, 800); t(`chaveBoca${i}`, 'metal-claro', x - 14, x + 38, 800, 845); });
  t('marteloCabo', 'madeira-clara', -210, -178, 380, 720); t('marteloCabeca', 'metal-escuro', -270, -120, 720, 780, 62); t('serroteCabo', 'madeira', -30, 70, 700, 820); chapa('serroteLamina', 'metal-claro', [[70, 700], [70, 820], [520, 730], [520, 700]], 25, 32, 'z');
  [['posto-vermelho', 0], ['posto-faixa', 110], ['rotulo-verde', 220], ['posto-vermelho', 330]].forEach(([m, d], i) => { t(`cabo${i}`, m, -30 + d, 14 + d, 480, 620); t(`haste${i}`, 'metal-claro', -16 + d, 0 + d, 300, 480); });
  [0, 1].forEach((i) => { const x = 460 + i * 150; t(`alicateA${i}`, 'posto-vermelho', x, x + 26, 360, 520); t(`alicateB${i}`, 'posto-vermelho', x + 44, x + 70, 360, 520); t(`alicateBoca${i}`, 'metal-escuro', x, x + 70, 520, 620); });
  [0, 1, 2, 3].forEach((i) => cil(`fita${i}`, ['tela-cinza', 'posto-faixa', 'borracha', 'rotulo-verde'][i], 'z', 60, -80 + i * 160, 160, 25, 35, 10)); cil('disco', 'metal-claro', 'z', 105, 690, 760, 25, 10, 14);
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
  [/^(chapa)$/, /^(beira|chave\w+|martelo\w+|serrote\w+|cabo\d|haste\d|alicate\w+|fita\d|disco)$/, 'pendura no painel da parede'],
  [/^(chaveCabo\d)$/, /^(chaveBoca\d)$/, 'a boca fica na ponta da chave'],
  [/^(marteloCabo)$/, /^(marteloCabeca)$/, 'o cabo entra na cabeça do martelo'],
  [/^(serroteCabo)$/, /^(serroteLamina)$/, 'a lâmina prende no cabo'],
  [/^(cabo\d)$/, /^(haste\d)$/, 'a haste sai do cabo'],
  [/^(alicateBoca\d)$/, /^(alicate[AB]\d)$/, 'os cabos do alicate se juntam na boca'],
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
  meta: { nome: 'jp-painel-ferramentas', desc: 'painel de parede com chaves, martelo, serrote e alicates' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'gab-azul': { tipo: 'liso', cor: '#2F62C4' },
    'tela-cinza': { tipo: 'liso', cor: '#5C6480' },
    'borracha': { tipo: 'liso', cor: '#2E2D33' },
    'posto-vermelho': { tipo: 'liso', cor: '#D9473A' },
    'posto-faixa': { tipo: 'liso', cor: '#F3B73B' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'painel de parede com chaves, martelo, serrote e alicates',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1700 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.perfil ? 'lathe' : s.pontos ? 'extrusao' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
