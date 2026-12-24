/* jp-lousa-cardapio — lousa verde de cardápio pendurada no teto, com desenhos de bebidas e doces.
 *
 * Moldura de madeira e dois cabos; desenhos em manchas de cor, sem texto. Origem no topo.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro do chão; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1700, profundidade: 60, altura: 1000 };

export function derivar(T) {
  const { largura: L, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2;
  [0, 1].forEach((i) => c(`cabo${i}`, 'metal-escuro', i ? h - 206 : -h + 200, i ? h - 200 : -h + 206, -350, 0, -3, 3)); c('quadro', 'lousa', -h + 40, h - 40, -A + 40, -390, -14, 14);
  c('cima', 'madeira', -h, h, -390, -350, -25, 25); c('baixo', 'madeira', -h, h, -A, -A + 40, -25, 25); [0, 1].forEach((i) => c(`lado${i}`, 'madeira', i ? h - 40 : -h, i ? h : -h + 40, -A + 40, -390, -25, 25));
  c('titulo', 'branco', -640, -160, -480, -440, 14, 18); [0, 1, 2, 3].forEach((i) => { c(`linha${i}`, 'rotulo-creme', -330, -60 - (i % 2) * 50, -590 - i * 90, -570 - i * 90, 14, 18); c(`preco${i}`, 'amarelo', 0, 90, -590 - i * 90, -570 - i * 90, 14, 18); });
  c('copo', 'rotulo-verde', -640, -480, -860, -620, 14, 20); c('espuma', 'branco', -640, -480, -620, -580, 14, 20); c('canudo', 'rotulo-creme', -560, -545, -580, -520, 14, 18);
  cil('tigela', 'rotulo-verde', 'z', 90, 400, -580, 14, 6, 12); cil('chama', 'branco', 'z', 50, 400, -580, 20, 4, 10); [0, 1, 2].forEach((i) => cil(`bola${i}`, ['rotulo-rosa', 'branco', 'rotulo-verde'][i], 'z', 45, 290 + i * 100, -820, 14, 6, 10)); c('espeto', 'madeira-clara', 545, 660, -826, -814, 14, 18);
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
  : `caixa de ${s.material}, ${Math.round(s.x1 - s.x0)} x ${Math.round(s.y1 - s.y0)} x ${Math.round(s.z1 - s.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(cima)$/, /^(cabo\d|lado\d|quadro)$/, 'a lousa pende dos cabos'],
  [/^(baixo)$/, /^(lado\d|quadro)$/, 'a moldura fecha a lousa'],
  [/^(lado\d)$/, /^(quadro)$/, 'a moldura fecha a lousa'],
  [/^(quadro)$/, /^(titulo|linha\d|preco\d|copo|espuma|canudo|tigela|bola\d|espeto)$/, 'desenhado na lousa'],
  [/^(copo)$/, /^(espuma)$/, 'a espuma cobre o chá'],
  [/^(espuma)$/, /^(canudo)$/, 'o canudo sai do copo'],
  [/^(tigela)$/, /^(chama)$/, 'a espuma fica na tigela'],
  [/^(bola\d)$/, /^(espeto|bola\d)$/, 'as bolinhas ficam no espeto'],
];
const limites = (s) => {
  if (!s.raio) return [[s.x0, s.x1], [s.y0, s.y1], [s.z0, s.z1]];
  const [x, y, z] = s.em, r = s.raio;
  return s.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + s.altura]] : [[x - r, x + r], [y, y + s.altura], [z - r, z + r]];
};
/** Encostam sem se atravessar: num eixo a sobra é zero, nos outros não há vão. */
const encostam = (a, b) => {
  const A = limites(a), B = limites(b);
  const sobra = A.map((l, i) => Math.min(l[1], B[i][1]) - Math.max(l[0], B[i][0]));
  return sobra.every((s) => s > -0.01) && sobra.some((s) => s < 0.01);
};
const CONTATOS = derivar(TABELA).flatMap((a, i, todas) => todas.slice(i + 1).flatMap((b) => {
  const regra = APOIOS.find(([p, q]) => (p.test(a.nome) && q.test(b.nome)) || (p.test(b.nome) && q.test(a.nome)));
  return regra && encostam(a, b) ? [{ par: [a.nome, b.nome], motivo: regra[2] }] : [];
}));

const receita = {
  meta: { nome: 'jp-lousa-cardapio', desc: 'lousa verde de cardápio pendurada no teto, com desenhos de bebidas e doces' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'amarelo': { tipo: 'liso', cor: '#E0B04A' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
    'rotulo-creme': { tipo: 'liso', cor: '#F6EDD8' },
    'lousa': { tipo: 'liso', cor: '#4B6F5C' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'lousa verde de cardápio pendurada no teto, com desenhos de bebidas e doces',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1700 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
