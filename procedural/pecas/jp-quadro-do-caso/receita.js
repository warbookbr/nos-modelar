/* jp-quadro-do-caso — quadro de cortiça com fotos, mapa e fios vermelhos.
 *
 * Em pés com base. Encosta na parede.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 2400, profundidade: 300, altura: 1900 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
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
  const h = L / 2; [-h + 200, h - 260].forEach((x, i) => { c(`base${i}`, 'metal-escuro', x, x + 60, 0, 50, 0, D); c(`pe${i}`, 'metal-escuro', x, x + 60, 50, 800, 100, 150); });
  c('moldura', 'metal-claro', -h, h, 800, A, 100, 150); c('cortica', 'papelao', -h + 50, h - 50, 850, A - 50, 150, 156); c('mapa', 'rotulo-verde', -330, 330, 1080, 1620, 156, 160); c('rio', 'rotulo-azul', -330, 330, 1280, 1340, 160, 163); c('rua', 'branco', -60, -20, 1340, 1620, 160, 163);
  [[-1050, 1500], [-780, 1160], [-1080, 1000], [-700, 1560], [480, 1540], [800, 1300], [500, 1020], [900, 1000]].forEach(([x, y], i) => { c(`foto${i}`, 'branco', x, x + 210, y, y + 240, 156, 160); c(`retrato${i}`, ['tecido-azul', 'rotulo-marrom', 'metal-escuro', 'rotulo-laranja'][i % 4], x + 20, x + 190, y + 60, y + 220, 160, 163); });
  [[-945, 1500, -290, 1450], [-675, 1160, -200, 1220], [585, 1540, 200, 1500], [905, 1300, 280, 1180]].forEach(([x0, y0, x1, y1], i) => { const l = Math.hypot(x1 - x0, y1 - y0), a = -(y1 - y0) / l * 5, b = (x1 - x0) / l * 5; chapa(`fio${i}`, 'posto-vermelho', [[x0 - a, y0 - b], [x1 - a, y1 - b], [x1 + a, y1 + b], [x0 + a, y0 + b]], 166, 170, 'z'); [[x0, y0], [x1, y1]].forEach(([x, y], k) => c(`pino${i}${k}`, 'posto-vermelho', x - 14, x + 14, y - 14, y + 14, 160, 166)); });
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
  [/^(base\d)$/, /^(pe\d)$/, 'o pé sai da base'],
  [/^(pe\d)$/, /^(moldura)$/, 'o quadro assenta nos pés'],
  [/^(moldura)$/, /^(cortica)$/, 'a cortiça fecha a moldura'],
  [/^(cortica)$/, /^(mapa|foto\d)$/, 'fica preso na cortiça'],
  [/^(mapa|foto\d)$/, /^(pino\w+)$/, 'o alfinete segura o papel'],
  [/^(fio\d)$/, /^(pino\w+)$/, 'o fio vai de um alfinete ao outro'],
  [/^(mapa)$/, /^(rio|rua)$/, 'é impresso no mapa'],
  [/^(rio)$/, /^(rua)$/, 'a rua cruza o rio'],
  [/^(foto\d)$/, /^(retrato\d)$/, 'a imagem fica na foto'],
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
  meta: { nome: 'jp-quadro-do-caso', desc: 'quadro de cortiça com fotos, mapa e fios vermelhos' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
    'papelao': { tipo: 'liso', cor: '#C39A66' },
    'rotulo-laranja': { tipo: 'liso', cor: '#E39C5A' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'rotulo-marrom': { tipo: 'liso', cor: '#A67C5E' },
    'posto-vermelho': { tipo: 'liso', cor: '#D9473A' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'quadro de cortiça com fotos, mapa e fios vermelhos',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 2400 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.perfil ? 'lathe' : s.pontos ? 'extrusao' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
