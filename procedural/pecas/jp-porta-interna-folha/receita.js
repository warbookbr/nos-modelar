/* jp-porta-interna-folha — folha de correr leve de madeira clara, com painel de papel em cima, painel de madeira embaixo e puxador redondo dos dois lados.
 *
 * A folha aparece fechada, na frente da guarnição do marco, e abre correndo 860 mm em x. O puxador fica na borda esquerda, à vista pelos dois lados quando fechada.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: a mesma do marco: centro da largura do vão, piso em y 0 e meio da espessura da parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 900, altura: 2000, z0: 66, z1: 96, puxador_saliencia: 5, montante: 110, travessa: 90, painel_y: 760, puxador_raio: 32, puxador_y: 980, ripa: 22 };

export function derivar(T) {
  const h = T.largura / 2, y1 = T.altura, k = T.montante, t = T.travessa, za = T.z0 + T.puxador_saliencia, zb = T.z1 - T.puxador_saliencia, zm = (za + zb) / 2;
  const xa = -h + k, xb = h - k, ym = T.painel_y, yp = ym + t, yq = y1 - t, r = T.ripa / 2;
  const c = (nome, material, x0, x1, ya, yb, z0, z1, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, altura, lados, em) => ({ nome, material, eixo, raio, altura, lados, em, forma: 'cilindro' });
  const lista = [
    c('montanteEsq', 'madeira-clara', -h, xa, 0, y1, za, zb), c('montanteDir', 'madeira-clara', xb, h, 0, y1, za, zb),
    c('travessaBase', 'madeira-clara', xa, xb, 0, t, za, zb), c('travessaMeio', 'madeira-clara', xa, xb, ym, yp, za, zb), c('travessaTopo', 'madeira-clara', xa, xb, yq, y1, za, zb),
    c('painel', 'madeira', xa, xb, t, ym, zm - 5, zm + 5),
    c('papel', 'papel', xa, xb, yp, yq, zm - 2, zm + 2),
    cil('puxadorFrente', 'metal-escuro', 'z', T.puxador_raio, T.puxador_saliencia, 14, [-h + k / 2 + 15, T.puxador_y, zb]),
    cil('puxadorTras', 'metal-escuro', 'z', T.puxador_raio, T.puxador_saliencia, 14, [-h + k / 2 + 15, T.puxador_y, T.z0]),
  ];
  /* Grade fina sobre o papel, igual nas duas faces: duas ripas deitadas e uma em pé, cortada nos cruzamentos. */
  const y = [1, 2].map((i) => yp + ((yq - yp) * i) / 3);
  for (const [lado, z0, z1] of [['Frente', zm + 2, zb - 2], ['Tras', za + 2, zm - 2]]) {
    y.forEach((v, i) => lista.push(c(`ripa${lado}Deitada${i + 1}`, 'madeira-clara', xa, xb, v - r, v + r, z0, z1)));
    [[yp, y[0] - r], [y[0] + r, y[1] - r], [y[1] + r, yq]].forEach(([a, b], i) => lista.push(c(`ripa${lado}EmPe${i + 1}`, 'madeira-clara', -r, r, a, b, z0, z1)));
  }
  return lista;
}

const m = (mm) => mm / 1000;

/** Os PASSOS em metro: a forma, a `parte` e o `material` de cada sólido. */
export function gerarPassos(T) {
  const passos = [];
  derivar(T).forEach((c, i) => {
    const id = i + 1;
    let op = 'cubo';
    if (c.raio) {
      op = 'cilindro';
      passos.push([op, { origemId: id, eixo: c.eixo, raio: m(c.raio), altura: m(c.altura), lados: c.lados, em: c.em.map(m) }]);
    } else {
      const caixa = { origemId: id, larg: m(c.x1 - c.x0), alt: m(c.y1 - c.y0), prof: m(c.z1 - c.z0), em: [m((c.x0 + c.x1) / 2), m(c.y0), m((c.z0 + c.z1) / 2)] };
      if (c.chanfro) { op = 'chamferBox'; caixa.chanfro = m(c.chanfro); }
      passos.push([op, caixa]);
    }
    const sel = c.raio ? { alias: c.nome } : { origem: { op, id } };
    passos.push(['parte', { nome: c.nome, sel }], ['material', { sel, usa: c.material }]);
  });
  return passos;
}

/* O cilindro tem três origens: a lateral e as duas tampas. */
export const ALIASES = derivar(TABELA).map((c, i) => [c, i + 1]).filter(([c]) => c.raio)
  .map(([c, id]) => [c.nome, { unir: [{ origem: { op: 'cilindro', id } }, { origem: { op: 'cilindro', id, tampa: 'fundo' } }, { origem: { op: 'cilindro', id, tampa: 'topo' } }] }]);

/** Forma de cada parte em palavras, com o material e a medida em milímetro. */
const descreve = (c) => c.raio
  ? `cilindro de ${c.material}, raio ${Math.round(c.raio)} e comprimento ${Math.round(c.altura)} mm`
  : `caixa de ${c.material}, ${Math.round(c.x1 - c.x0)} x ${Math.round(c.y1 - c.y0)} x ${Math.round(c.z1 - c.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(montante\w+|travessa\w+)$/, /^(travessa\w+|painel|papel|ripa\w+)$/, 'quadro da folha com os painéis e a grade'],
  [/^(ripa\w+)$/, /^(ripa\w+|papel)$/, 'a grade assenta no papel'],
  [/^(montanteEsq)$/, /^(puxador\w+)$/, 'o puxador prende no montante'],
];
const limites = (c) => {
  if (!c.raio) return [[c.x0, c.x1], [c.y0, c.y1], [c.z0, c.z1]];
  const [x, y, z] = c.em, r = c.raio;
  const L = c.altura;
  return { x: [[x, x + L], [y - r, y + r], [z - r, z + r]], y: [[x - r, x + r], [y, y + L], [z - r, z + r]], z: [[x - r, x + r], [y - r, y + r], [z, z + L]] }[c.eixo];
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
  meta: { nome: 'jp-porta-interna-folha', desc: 'folha de correr leve de madeira clara, com painel de papel em cima, painel de madeira embaixo e puxador redondo dos dois lados' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'madeira-clara': { tipo: 'liso', cor: '#C99A66' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'papel': { tipo: 'liso', cor: '#F4EFE0' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
  },
  TOPO: { origem: 'a mesma do marco: centro da largura do vão, piso em y 0 e meio da espessura da parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    objeto: 'folha de correr leve de madeira clara, com painel de papel em cima, painel de madeira embaixo e puxador redondo dos dois lados',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura', milimetros: 2000 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça fora do lugar que ocupa no vão', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
