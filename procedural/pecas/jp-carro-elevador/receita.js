/* jp-carro-elevador — carro pequeno de quatro portas erguido num elevador de duas colunas.
 *
 * Perua antiga azul-esverdeada, rodas soltas no ar e braços do elevador por baixo. Desenho próprio, sem marca. Origem no centro do chão.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro do chão; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1800, profundidade: 4200, altura: 2350 };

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
  const face = (id, mat, x0, x1, P, Q, a, b, e0, e1) => {
    const [dz, dy] = [Q[0] - P[0], Q[1] - P[1]], l = Math.hypot(dz, dy), em = (t, e) => [P[0] + (dz * t + dy * e) / l, P[1] + (dy * t - dz * e) / l];
    chapa(id, mat, [em(a, e0), em(a, e1), em(b, e1), em(b, e0)], x0, x1, 'x');
  };
  const roda = (r, y, z, n = 12) => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) * 2 * Math.PI / n; return [z + r * Math.cos(a), y + r * Math.sin(a)]; });

  const h = L / 2, w = 700, pt = 1960;
  c('chapaElev', 'metal-escuro', -h, h, 0, 40, -170, 170); [[-h, -h + 110, 'E'], [h - 110, h, 'D']].forEach(([a, b, k]) => { c(`coluna${k}`, 'posto-faixa', a, b, 40, A, -110, 110); const s = a < 0 ? -1 : 1, i = 790; [['F', 1], ['T', -1]].forEach(([w2, d]) => { c(`luva${k}${w2}`, 'metal-escuro', Math.min(s * i, s * (i - 70)), Math.max(s * i, s * (i - 70)), 840, 930, Math.min(d * 20, d * 110), Math.max(d * 20, d * 110)); chapa(`braco${k}${w2}`, 'metal-escuro', [[s * (i - 70), d * 30], [s * (i - 70), d * 110], [s * 490, d * 790], [s * 400, d * 750]], 850, 910, 'y'); cil(`sapata${k}${w2}`, 'borracha', 'y', 60, s * 460, 910, d * 740, 50, 10); }); });
  const chao = lista.length;
  const arco = (z) => [200, 160, 125, 97, 83, 55, 20, -20].map((g) => [z + 350 * Math.cos(g * Math.PI / 180), Math.max(560, 660 + 340 * Math.sin(g * Math.PI / 180))]);
  const corpo = [[-1890, 1220], [-1890, 600], [-1840, 560], ...arco(-1230), ...arco(1230), [1840, 560], [1890, 600], [1890, 1040], [1800, 1150], [900, 1220]];
  chapa('corpo', 'lataria', corpo, -w, w, 'x'); const P = [900, 1220], Q = [420, 1880], R = [-1700, 1880], S = [-1840, 1220]; chapa('cabine', 'lataria', [P, Q, R, S], -w + 50, w - 50, 'x');
  face('parabrisa', 'janela-carro', -w + 110, w - 110, P, Q, 70, 740, 0, 8); face('vidroTras', 'janela-carro', -w + 110, w - 110, R, S, 80, 560, 0, 8);
  [[-w + 42, -w + 50, 'E'], [w - 50, w - 42, 'D']].forEach(([a, b, k]) => { chapa(`janelaF${k}`, 'janela-carro', [[760, 1290], [400, 1800], [-220, 1800], [-220, 1290]], a, b, 'x'); chapa(`janelaT${k}`, 'janela-carro', [[-300, 1290], [-300, 1800], [-930, 1800], [-930, 1290]], a, b, 'x'); chapa(`janelaM${k}`, 'janela-carro', [[-1010, 1290], [-1010, 1800], [-1620, 1800], [-1720, 1290]], a, b, 'x'); });
  [[-w - 8, -w, 'E'], [w, w + 8, 'D']].forEach(([a, b, k]) => { c(`friso${k}`, 'metal-claro', a, b, 1040, 1070, -1500, 1500); [160, -640].forEach((z, i) => c(`macaneta${k}${i}`, 'metal-claro', a, b, 1130, 1160, z - 420, z - 280)); });
  [1230, -1230].forEach((z, i) => { [[-w + 10, -w + 200, 'E', -w + 2, -w + 10], [w - 200, w - 10, 'D', w - 10, w - 2]].forEach(([a, b, k, m0, m1]) => { chapa(`pneu${k}${i}`, 'borracha', roda(300, 660, z), a, b, 'x'); chapa(`calota${k}${i}`, 'metal-claro', roda(170, 660, z, 10), m0, m1, 'x'); }); c(`eixo${i}`, 'metal-escuro', -w + 200, w - 200, 620, 700, z - 40, z + 40); c(`mola${i}`, 'metal-escuro', -70, 70, 700, 660 + 340 * Math.sin(97 * Math.PI / 180), z - 30, z + 30); });
  c('parachoqueF', 'metal-claro', -w + 20, w - 20, 620, 740, 1890, pt, 12); c('parachoqueT', 'metal-claro', -w + 20, w - 20, 620, 740, -pt, -1890, 12); c('grade', 'metal-escuro', -330, 330, 820, 960, 1890, 1900);
  [-520, 520].forEach((x, i) => { c(`farol${i}`, 'branco', x - 130, x + 130, 810, 970, 1890, 1904); c(`lanterna${i}`, 'posto-vermelho', x - 110, x + 110, 860, 1010, -1904, -1890); }); c('placaF', 'branco', -160, 160, 640, 720, pt, pt + 6);
  lista.slice(chao).forEach((q) => { q.y0 += 400; q.y1 += 400; if (q.pontos) q.pontos = q.pontos.map(([z, y]) => [z, y + 400]); });  // o carro erguido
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
  [/^(chapaElev)$/, /^(coluna\w)$/, 'a coluna assenta na chapa do piso'],
  [/^(coluna\w)$/, /^(luva\w+)$/, 'a luva corre na coluna'],
  [/^(luva\w+)$/, /^(braco\w+)$/, 'o braço sai da luva'],
  [/^(braco\w+)$/, /^(sapata\w+)$/, 'a sapata fica na ponta do braço'],
  [/^(corpo)$/, /^(sapata\w+)$/, 'o carro descansa nas quatro sapatas'],
  [/^(corpo)$/, /^(cabine|friso\w|macaneta\w+|parachoque\w|grade|farol\d|lanterna\d|mola\d)$/, 'prende na lataria do carro'],
  [/^(cabine)$/, /^(parabrisa|vidroTras|janela\w+)$/, 'o vidro encaixa na cabine'],
  [/^(pneu\w+)$/, /^(calota\w+|eixo\d)$/, 'a calota e o eixo prendem na roda'],
  [/^(eixo\d)$/, /^(mola\d)$/, 'a mola assenta no eixo'],
  [/^(parachoqueF)$/, /^(placaF)$/, 'a placa prende no para-choque'],
  [/^(corpo)$/, /^(parabrisa|vidroTras)$/, 'o vidro termina na lataria'],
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
  meta: { nome: 'jp-carro-elevador', desc: 'carro pequeno de quatro portas erguido num elevador de duas colunas' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'janela-carro': { tipo: 'liso', cor: '#3A4A5A' },
    'borracha': { tipo: 'liso', cor: '#2E2D33' },
    'lataria': { tipo: 'liso', cor: '#8FB9B0' },
    'posto-vermelho': { tipo: 'liso', cor: '#D9473A' },
    'posto-faixa': { tipo: 'liso', cor: '#F3B73B' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'carro pequeno de quatro portas erguido num elevador de duas colunas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1800 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.perfil ? 'lathe' : s.pontos ? 'extrusao' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
