/* jp-vitrine-doces — balcão com vitrine de doces japoneses e gato da sorte em cima.
 *
 * Base de ripas de madeira, vidro na frente, três bandejas de bolinhos verdes, sanduíches e espetinhos coloridos.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro do chão; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1400, profundidade: 700, altura: 1050 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const h = L / 2;
  c('rodape', 'metal-escuro', -h, h, 0, 80, 40, D - 60); c('corpo', 'madeira', -h, h, 80, 420, 0, D - 20); for (let i = 0; i < 14; i++) c(`ripa${i}`, 'madeira-clara', -h + 10 + i * 100, -h + 90 + i * 100, 95, 405, D - 20, D);
  c('costas', 'madeira', -h, h, 420, A - 45, 0, 30); [0, 1].forEach((i) => c(`lado${i}`, 'madeira', i ? h - 30 : -h, i ? h : -h + 30, 420, A - 45, 30, D - 20)); c('tampo', 'madeira-clara', -h, h, A - 45, A, 0, D); c('vidro', 'vidro', -h + 30, h - 30, 420, A - 45, D - 34, D - 26);
  [420, 625, 820].forEach((y, k) => { if (k) c(`tabua${k}`, 'metal-claro', -h + 30, h - 30, y - 12, y, 30, 560 - k * 60);
    for (let j = 0; j < 4; j++) { const x = -480 + j * 320, q = (j + k) % 4, z = 400 - k * 60; c(`bandeja${k}n${j}`, 'madeira-escura', x - 135, x + 135, y, y + 12, z - 110, z + 110);
      [-1, 0, 1].forEach((s) => { const u = x + s * 82, cor = ['rotulo-verde', 'branco', ['rotulo-rosa', 'branco', 'rotulo-verde'][s + 1], 'rotulo-amarelo'][q]; c(`doce${k}n${j}p${s + 1}`, cor, u - 32, u + 32, y + 12, y + 70, z - 80, z + 80); }); } });
  c('gato', 'branco', 430, 560, A, A + 130, 250, 360, 30); c('cabeca', 'branco', 420, 570, A + 130, A + 250, 245, 365, 34); [0, 1].forEach((i) => c(`orelha${i}`, 'rotulo-rosa', 440 + i * 75, 475 + i * 75, A + 250, A + 285, 290, 320)); c('pata', 'branco', 570, 606, A + 60, A + 230, 285, 325); c('coleira', 'rotulo-vermelho', 450, 540, A + 95, A + 120, 360, 370); c('moeda', 'amarelo', 475, 515, A + 40, A + 95, 360, 372); [0, 1].forEach((i) => c(`olho${i}`, 'metal-escuro', 460 + i * 55, 475 + i * 55, A + 185, A + 200, 365, 369)); c('focinho', 'rotulo-rosa', 487, 503, A + 165, A + 177, 365, 370);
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
  [/^(rodape)$/, /^(corpo)$/, 'o corpo assenta no rodapé'],
  [/^(corpo)$/, /^(ripa\d+|costas|lado\d|vidro|bandeja0n\d)$/, 'apoia na base do balcão'],
  [/^(tampo)$/, /^(costas|lado\d|vidro|gato|ripa\d+)$/, 'o tampo fecha a vitrine'],
  [/^(costas|lado\d)$/, /^(lado\d|tabua\d|vidro)$/, 'prende na lateral da vitrine'],
  [/^(tabua\d)$/, /^(bandeja\dn\d)$/, 'a bandeja fica na prateleira'],
  [/^(bandeja\dn\d)$/, /^(doce\dn\dp\d)$/, 'o doce fica na bandeja'],
  [/^(gato)$/, /^(cabeca|pata|coleira|moeda)$/, 'a parte prende no corpo do gato'],
  [/^(cabeca)$/, /^(orelha\d|olho\d|focinho|pata)$/, 'prende na cabeça do gato'],
  [/^(coleira)$/, /^(moeda)$/, 'a moeda pende da coleira'],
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
  meta: { nome: 'jp-vitrine-doces', desc: 'balcão com vitrine de doces japoneses e gato da sorte em cima' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'amarelo': { tipo: 'liso', cor: '#E0B04A' },
    'rotulo-vermelho': { tipo: 'liso', cor: '#D2685A' },
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'balcão com vitrine de doces japoneses e gato da sorte em cima',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1400 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
