/* jp-bicicleta-de-treino — bicicleta de exercício com painel.
 *
 * Parada no chão, para fisioterapia. Frente em +x. Origem no centro do chão.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro do chão; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1080, profundidade: 520, altura: 1280 };

export function derivar(T) {
  const { altura: A } = T, lista = [];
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
  c('peFrente', 'mod-grafite', 380, 440, 0, 60, -240, 240, 12); c('peTras', 'mod-grafite', -440, -380, 0, 60, -240, 240, 12); c('trave', 'mod-aco', -380, 380, 20, 60, -30, 30); chapa('corpo', 'mod-branco', [[-60, 60], [330, 60], [400, 260], [330, 520], [120, 560], [-60, 380]], -70, 70, 'z'); chapa('faixa', 'mod-azul', [[20, 120], [290, 120], [340, 260], [290, 450], [130, 480], [20, 350]], 70, 78, 'z');
  c('tuboBanco', 'mod-aco', -300, -260, 60, 760, -20, 20); c('banco', 'mod-grafite', -400, -170, 760, 830, -110, 110, 26); c('liga', 'mod-aco', -260, -60, 200, 250, -20, 20); c('haste', 'mod-aco', 400, 440, 60, 1080, -20, 20); c('guidao', 'mod-grafite', 330, 440, 1080, 1115, -230, 230, 10); c('painel', 'mod-grafite', 370, 420, 1115, A, -120, 120, 14); c('tela', 'tela-ceu', 366, 370, 1150, 1250, -90, 90);
  [[78, 1], [-70, -1]].forEach(([z, s], i) => { const a = s > 0 ? z : z - 40, b = s > 0 ? z + 40 : z; c(`manivela${i}`, 'mod-aco', 130, 160, i ? 200 : 300, i ? 330 : 430, a, b); c(`pedal${i}`, 'mod-grafite', 90, 200, i ? 170 : 430, i ? 200 : 460, s > 0 ? 78 : -190, s > 0 ? 190 : -70); });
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
  [/^(pe\w+)$/, /^(trave|haste)$/, 'a armação prende nos pés'],
  [/^(trave)$/, /^(corpo|tuboBanco)$/, 'assenta na trave de baixo'],
  [/^(corpo)$/, /^(faixa|liga|haste|manivela\d|pedal\d)$/, 'prende no corpo da bicicleta'],
  [/^(tuboBanco)$/, /^(banco|liga)$/, 'prende no tubo do banco'],
  [/^(haste)$/, /^(guidao)$/, 'o guidão prende na haste'],
  [/^(guidao)$/, /^(painel)$/, 'o painel assenta no guidão'],
  [/^(painel)$/, /^(tela)$/, 'a tela acende no painel'],
  [/^(manivela\d)$/, /^(pedal\d|faixa)$/, 'o pedal prende na manivela'],
  [/^(faixa)$/, /^(pedal\d)$/, 'o pedal gira rente à faixa'],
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
  meta: { nome: 'jp-bicicleta-de-treino', desc: 'bicicleta de exercício com painel' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'tela-ceu': { tipo: 'liso', cor: '#6FCBFF' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-azul': { tipo: 'liso', cor: '#3F7FB5' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'bicicleta de exercício com painel',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1080 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.perfil ? 'lathe' : s.pontos ? 'extrusao' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
