/* Base comum do caminho de pedra do jogador nos três níveis (rascunho fora dos gates). O traçado é o mesmo nos três: sai da porta (z = -3700 mm) para a frente, segue reto,
 * faz uma curva suave de 2,2 m para +x e chega reto ao portão de pedestre (z = +3700 mm). Origem no centro do traçado em z e no meio do desvio em x; frente +z. Medidas em mm.
 * Os níveis mudam só o acabamento: n1 pedras irregulares com falhas e grama, n2 lajotas arrumadas, n3 as lajotas do n2 com balizas de LED nas bordas. */
export const m = (mm) => mm / 1000;

export const TRACADO = { comprimento: 7400, reto_ini: 1200, reto_fim: 800, desvio: 2200 };

const suave = (u) => { const t = Math.min(1, Math.max(0, u)); return t * t * t * (t * (6 * t - 15) + 10); };

/* centro do caminho em z (mm): x vai de -desvio/2 a +desvio/2 */
export function centroX(T, z) {
  const u = (z + T.comprimento / 2 - T.reto_ini) / (T.comprimento - T.reto_ini - T.reto_fim);
  return -T.desvio / 2 + T.desvio * suave(u);
}

/* pontos ao longo do traçado por comprimento de arco: { s, x, z, ang } com ang o giro da tangente em relação a +z, em radianos (positivo para +x) */
export function amostras(T, passo = 5) {
  const pts = []; let s = 0; let z = -T.comprimento / 2; let x = centroX(T, z);
  pts.push({ s, x, z, ang: 0 });
  while (z < T.comprimento / 2 - 1e-9) {
    const z2 = Math.min(T.comprimento / 2, z + passo / 2); const x2 = centroX(T, z2);
    s += Math.hypot(x2 - x, z2 - z); x = x2; z = z2;
    pts.push({ s, x, z, ang: Math.atan2(centroX(T, z + 1) - centroX(T, z - 1), 2) });
  }
  return pts;
}

export function emS(pts, s) {
  let i = 0; while (i < pts.length - 1 && pts[i + 1].s < s) i += 1;
  const a = pts[i]; const b = pts[Math.min(i + 1, pts.length - 1)]; const k = b.s === a.s ? 0 : (s - a.s) / (b.s - a.s);
  return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, ang: a.ang + (b.ang - a.ang) * k };
}

export function prng(semente) {
  let s = semente >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ponto em coordenadas locais (u ao longo do caminho, v para o lado direito do caminho = +x quando ang = 0) girado por ang e levado ao centro (cx, cz) */
export const pontoGirado = (cx, cz, ang, u, v) => [cx + v * Math.cos(ang) + u * Math.sin(ang), cz - v * Math.sin(ang) + u * Math.cos(ang)];

/* laje retangular de cantos cortados em 45 graus (8 vértices), em sentido anti-horário no plano x-z */
export function lajeRetangular(cx, cz, ang, comp, larg, corte) {
  const a = larg / 2; const b = comp / 2; const c = corte;
  const loc = [[-a + c, -b], [a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c]];
  return loc.map(([v, u]) => pontoGirado(cx, cz, ang, u, v));
}

/* laje irregular: polígono de n vértices em torno do centro, com raios e ângulos perturbados */
export function lajeIrregular(rnd, cx, cz, ang, rx, rz, n) {
  const pts = [];
  for (let k = 0; k < n; k += 1) {
    const t = (2 * Math.PI * (k + 0.5 * (rnd() - 0.5))) / n;
    const f = 0.78 + 0.22 * rnd();
    pts.push(pontoGirado(cx, cz, ang, rz * f * Math.sin(t), rx * f * Math.cos(t)));
  }
  /* anti-horário no plano x-z: ordena por ângulo em torno do centro */
  return pts.sort((p, q) => Math.atan2(p[1] - cz, p[0] - cx) - Math.atan2(q[1] - cz, q[0] - cx));
}

export function criador(passos) {
  let id = 0;
  const fim = (nome, op, campos, material, angulo = 60) => {
    id += 1;
    const sel = { origem: { op, id } };
    passos.push([op, { origemId: id, ...campos }]);
    passos.push(['parte', { nome, sel }], ['material', { sel, usa: material }], ['liso', { sel, angulo }]);
  };
  const prisma = (nome, pontos, altura, material) => fim(nome, 'extrusao', { perfil: pontos.map(([x, z]) => [m(Math.round(x)), m(Math.round(z))]), altura: m(altura), em: [0, 0, 0] }, material);
  const rev = (nome, perfil, lados, em, material) => fim(nome, 'lathe', { lados, eixo: 'y', perfil: perfil.map(([r, y]) => [m(r), m(y)]), em: em.map((v) => m(Math.round(v))) }, material);
  return { prisma, rev };
}

export const MATERIAIS_CAMINHO = {
  'pedra-clara': { tipo: 'liso', cor: '#CFCAC1' }, pedra: { tipo: 'liso', cor: '#9A948A' },
  'grama-clara': { tipo: 'liso', cor: '#9DBB78' }, grama: { tipo: 'liso', cor: '#73985A' },
  carvao: { tipo: 'liso', cor: '#2C2B2D' }, amarelo: { tipo: 'liso', cor: '#DDB04E' },
};

export function receitaDeCaminho({ nome, desc, objeto, TABELA, partes, gerar, materiais }) {
  return {
    meta: { nome, desc },
    PARAMS: TABELA,
    MATERIAIS: materiais,
    TOPO: { origem: 'chão, no centro do traçado em z e a meio do desvio em x; y para cima; a porta fica em -z e o portão de pedestre em +z', frenteDaPeca: '+z',
      'ancora-porta': [m(centroX(TRACADO, -TRACADO.comprimento / 2)), 0, m(-TRACADO.comprimento / 2), 0],
      'ancora-portao': [m(centroX(TRACADO, TRACADO.comprimento / 2)), 0, m(TRACADO.comprimento / 2), 0] },
    PLANO: {
      categoria: 'utensilios', objeto, referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'],
      escala: { medida: 'comprimento do traçado', milimetros: TRACADO.comprimento },
      partes,
      criteriosDeReprovacao: ['traçado diferente dos outros níveis', 'laje sobre outra laje', 'quina viva à vista', 'cor fora da paleta v2', 'abaixo de y = 0'],
    },
    contatos: [],
    get PASSOS() { const p = []; gerar(this.PARAMS, criador(p)); return p; },
  };
}
