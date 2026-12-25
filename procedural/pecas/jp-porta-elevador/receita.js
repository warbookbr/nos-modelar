/* jp-porta-elevador — porta de elevador de aço, fechada, com botão e visor de andar.
 *
 * Para vão de 1100 por 2000 mm, parada. Origem no centro da base.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro do chão; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1340, profundidade: 130, altura: 2100 };

export function derivar(T) {
  const { altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  [[-545, -3], [3, 545]].forEach(([a, b], i) => c(`folha${i}`, 'mod-aco', a, b, 0, 1995, -20, 20)); [[-600, -550], [550, 600]].forEach(([a, b], i) => { c(`lado${i}`, 'mod-grafite', a, b, 0, 2000, 50, 65); c(`dentro${i}`, 'mod-grafite', i ? 545 : -555, i ? 555 : -545, 0, 1995, -45, 50); }); c('topo', 'mod-grafite', -600, 600, 2000, A, 50, 65); c('dentroT', 'mod-grafite', -555, 555, 1995, 2005, -45, 50); c('visor', 'tela-noite', -110, 110, 2020, 2085, 65, 68); c('numero', 'tela-amarelo', -20, 20, 2030, 2075, 68, 70);
  c('placa', 'mod-aco', 600, 670, 1000, 1200, 50, 60); [1040, 1120].forEach((y, i) => c(`botao${i}`, i ? 'tela-amarelo' : 'mod-grafite', 620, 650, y, y + 30, 60, 66));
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
  [/^(dentro\w)$/, /^(folha\d|lado\d|topo|dentro\w)$/, 'a moldura segura as folhas'],
  [/^(topo)$/, /^(lado\d|visor)$/, 'prende no alto da moldura'],
  [/^(visor)$/, /^(numero)$/, 'o número acende no visor'],
  [/^(placa)$/, /^(botao\d|lado1)$/, 'a placa prende na moldura'],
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
  meta: { nome: 'jp-porta-elevador', desc: 'porta de elevador de aço, fechada, com botão e visor de andar' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'tela-noite': { tipo: 'liso', cor: '#141C44' },
    'tela-amarelo': { tipo: 'liso', cor: '#FFD23A' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'porta de elevador de aço, fechada, com botão e visor de andar',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1340 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
