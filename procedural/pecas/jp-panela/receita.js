/* jp-panela — panela com tampa, borda clara, pegador e duas alças.
 *
 * As alças ficam na diagonal, porque a borda redonda já ocupa a largura e a profundidade inteiras.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 300, profundidade: 300, altura: 220, corpo: 135, raio: 134, borda: 12 };

export function derivar(T) {
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => ({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, raio, em, altura, lados = 12, eixo = 'y') => ({ nome, material, eixo, raio, altura, lados, em, forma: 'cilindro' });
  const R = T.largura / 2, y0 = T.corpo, y1 = y0 + T.borda, face = T.raio * Math.cos(Math.PI / 12);
  const alca = (nome, graus) => ({ ...c(nome, 'preto', face, 174, 84, 106, -35, 35), giro: { eixo: 'y', graus, pivo: [0, 0, 0] } });
  return [
    cil('corpo', 'tecido-azul', T.raio, [0, 0, 0], y0), cil('borda', 'metal-claro', R, [0, y0, 0], T.borda),
    cil('tampa', 'tecido-azul', 138, [0, y1, 0], 22), cil('tampaTopo', 'tecido-azul', 92, [0, y1 + 22, 0], 16), cil('pegador', 'preto', 27, [0, y1 + 38, 0], T.altura - y1 - 38, 8),
    alca('alcaDir', 45), alca('alcaEsq', 225),
  ];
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
    if (c.giro) passos.push(['rotaciona', { eixo: c.giro.eixo, graus: c.giro.graus, pivo: c.giro.pivo.map(m), sel }]);
  });
  return passos;
}

/* O cilindro tem três origens: a lateral e as duas tampas. */
export const ALIASES = derivar(TABELA).map((c, i) => [c, i + 1]).filter(([c]) => c.raio)
  .map(([c, id]) => [c.nome, { unir: [{ origem: { op: 'cilindro', id } }, { origem: { op: 'cilindro', id, tampa: 'fundo' } }, { origem: { op: 'cilindro', id, tampa: 'topo' } }] }]);

/** Forma de cada parte em palavras, com o material e a medida em milímetro. */
const descreve = (c) => c.raio
  ? `cilindro de ${c.material}, raio ${Math.round(c.raio)} e comprimento ${Math.round(c.altura)} mm`
  : `caixa de ${c.material}, ${Math.round(c.x1 - c.x0)} x ${Math.round(c.y1 - c.y0)} x ${Math.round(c.z1 - c.z0)} mm${c.giro ? `, girada ${Math.round(c.giro.graus)} graus no eixo ${c.giro.eixo}` : ''}`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(corpo)$/, /^(borda)$/, 'a borda fecha o corpo'],
  [/^(borda)$/, /^(tampa)$/, 'a tampa assenta na borda'],
  [/^(tampa)$/, /^(tampaTopo)$/, 'degrau da tampa'],
  [/^(tampaTopo)$/, /^(pegador)$/, 'o pegador prende na tampa'],
  [/^(corpo)$/, /^(alca\w+)$/, 'a alça prende na lateral do corpo'],
];
const limites = (c) => {
  if (!c.raio) return [[c.x0, c.x1], [c.y0, c.y1], [c.z0, c.z1]];
  const [x, y, z] = c.em, r = c.raio;
  return c.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + c.altura]] : [[x - r, x + r], [y, y + c.altura], [z - r, z + r]];
};
/** Peça girada vale pela regra de APOIOS, sem conta de caixa. As demais encostam sem se atravessar: num eixo a sobra é zero, nos outros não há vão. */
const encostam = (a, b) => {
  if (a.giro || b.giro) return true;
  const A = limites(a), B = limites(b);
  const sobra = A.map((l, i) => Math.min(l[1], B[i][1]) - Math.max(l[0], B[i][0]));
  return sobra.every((s) => s > -0.01) && sobra.some((s) => s < 0.01);
};
const CONTATOS = derivar(TABELA).flatMap((a, i, todas) => todas.slice(i + 1).flatMap((b) => {
  const regra = APOIOS.find(([p, q]) => (p.test(a.nome) && q.test(b.nome)) || (p.test(b.nome) && q.test(a.nome)));
  return regra && encostam(a, b) ? [{ par: [a.nome, b.nome], motivo: regra[2] }] : [];
}));

const receita = {
  meta: { nome: 'jp-panela', desc: 'panela com tampa, borda clara, pegador e duas alças' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'preto': { tipo: 'liso', cor: '#2E2C2B' },
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
  },
  TOPO: { origem: 'centro da base no chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'panela com tampa, borda clara, pegador e duas alças',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 300 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'medida externa diferente da TABELA', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
