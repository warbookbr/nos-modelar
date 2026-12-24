/* jp-vitrine-bolos — vitrine de bolos com base branca, vidro e duas prateleiras de doces.
 *
 * Cinco bolos por andar, em cores claras.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1200, profundidade: 600, altura: 1300 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2;
  c('rodape', 'rotulo-rosa', -h + 20, h - 20, 0, 80, 20, D - 40); c('corpo', 'branco', -h, h, 80, 560, 0, D, 8); c('faixa', 'rosa-claro', -h + 40, h - 40, 180, 460, D, D + 0.001 + 11);
  [[-h, 0], [h - 30, 0], [-h, D - 30], [h - 30, D - 30]].forEach(([x, z], i) => c(`quina${i}`, 'metal-claro', x, x + 30, 560, A - 40, z, z + 30)); c('topo', 'branco', -h, h, A - 40, A, 0, D, 8);
  c('vidroF', 'vidro', -h + 30, h - 30, 560, A - 40, D - 20, D - 12); [0, 1].forEach((i) => c(`vidroL${i}`, 'vidro', i ? h - 20 : -h + 12, i ? h - 12 : -h + 20, 560, A - 40, 30, D - 30)); c('tabua', 'metal-claro', -h + 20, h - 20, 900, 915, 60, D - 60);
  [560, 915].forEach((y, k) => { for (let i = 0; i < 5; i++) { const x = -440 + i * 220, q = (i + k * 2) % 4; cil(`bolo${k}n${i}`, ['rotulo-creme', 'rotulo-marrom', 'rotulo-rosa', 'rotulo-verde'][q], 'y', 60, x, y, 330, 102, 6); cil(`calda${k}n${i}`, ['rotulo-rosa', 'rotulo-creme', 'branco', 'rotulo-amarelo'][q], 'y', 63, x, y + 102, 330, 16, 6); c(`fruta${k}n${i}`, 'rotulo-vermelho', x - 16, x + 16, y + 118, y + 150, 314, 346); } });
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
  [/^(corpo)$/, /^(faixa|quina\d|vidro\w+|bolo0n\d)$/, 'apoia na base da vitrine'],
  [/^(topo)$/, /^(quina\d|vidro\w+)$/, 'o topo fecha a vitrine'],
  [/^(quina\d)$/, /^(vidro\w+)$/, 'o vidro encaixa na quina'],
  [/^(tabua)$/, /^(vidroL\d|bolo1n\d|quina\d)$/, 'a prateleira prende no vidro'],
  [/^(bolo\dn\d)$/, /^(calda\dn\d)$/, 'a calda cobre o bolo'],
  [/^(calda\dn\d)$/, /^(fruta\dn\d)$/, 'a fruta enfeita o bolo'],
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
  meta: { nome: 'jp-vitrine-bolos', desc: 'vitrine de bolos com base branca, vidro e duas prateleiras de doces' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'rotulo-vermelho': { tipo: 'liso', cor: '#D2685A' },
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-rosa': { tipo: 'liso', cor: '#E8A9AE' },
    'rotulo-creme': { tipo: 'liso', cor: '#F6EDD8' },
    'rotulo-marrom': { tipo: 'liso', cor: '#A67C5E' },
    'rosa-claro': { tipo: 'liso', cor: '#F8DDE1' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'vitrine de bolos com base branca, vidro e duas prateleiras de doces',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1200 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
