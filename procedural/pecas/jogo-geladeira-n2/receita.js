/* jogo-geladeira-n2 — geladeira branca simples e limpa para o jogo (nível 2, rascunho, estilo v2 sem quina viva).
 * Mesma pegada, origem e frente das jogo-geladeira-n1 e n3 (750 por 700 mm, frente +z). y para cima, chão em y = 0, centro da pegada em x = 0 e z = 0.
 * Um só volume de uma porta, arestas arredondadas em 180 mm, base recuada em sombra e um puxador vertical rente; sem painel e sem desgaste. */
/* Escala do mobiliário do jogo: as medidas da TABELA e do texto abaixo são as do projeto, em mm; TABELA.escala (1,2) as leva ao tamanho final na conversão para metro, que fica só aqui. */
let K = 1.2;
const m = (mm) => (mm * K) / 1000;
const CIMA = [0, 1, 0];
const BAIXO = [0, -1, 0];
const FRENTE = [0, 0, 1];
const TRAS = [0, 0, -1];
const VERTICAIS = (r) => [[FRENTE, 'x', 'max'], [FRENTE, 'x', 'min'], [TRAS, 'x', 'max'], [TRAS, 'x', 'min']].map((a) => [...a, r]);
const TOPO_ARESTAS = (r) => [[CIMA, 'x', 'max'], [CIMA, 'x', 'min'], [CIMA, 'z', 'max'], [CIMA, 'z', 'min']].map((a) => [...a, r]);
const BASE_ARESTAS = (r) => [[BAIXO, 'x', 'max'], [BAIXO, 'x', 'min'], [BAIXO, 'z', 'max'], [BAIXO, 'z', 'min']].map((a) => [...a, r]);
const PONTAS = (r) => [[CIMA, 'x', 'max'], [CIMA, 'x', 'min'], [CIMA, 'z', 'max'], [CIMA, 'z', 'min'], [BAIXO, 'x', 'max'], [BAIXO, 'x', 'min'], [BAIXO, 'z', 'max'], [BAIXO, 'z', 'min'],
  [FRENTE, 'x', 'max'], [FRENTE, 'x', 'min'], [TRAS, 'x', 'max'], [TRAS, 'x', 'min']].map((a) => [...a, r]);


/* gaiola de uma caixa de cantos arredondados (raio r, 4 painéis por quina): a malha já é o sólido final (subdivisao de nível 0), as faces ficam planas e só as quinas curvam.
 * Cada vértice é o ponto de uma grade de 6 estações por eixo levado à caixa interna por clamp mais r vezes a direção que sobra. Centro (cx, cy, cz) e meias medidas em mm. */
function gaiolaDaCaixa(cx, cy, cz, a, b, c, r) {
  const estacoes = (H) => { const n = H - r; return [-H, -(n + r * Math.tan(Math.PI / 8)), -n, n, n + r * Math.tan(Math.PI / 8), H]; };
  const E = [estacoes(a), estacoes(b), estacoes(c)];
  const nucleo = [a - r, b - r, c - r];
  const vertices = [];
  const idx = new Map();
  const v = (i, j, k) => {
    const chave = `${i},${j},${k}`;
    if (!idx.has(chave)) {
      const p = [E[0][i], E[1][j], E[2][k]];
      const q = p.map((x, e) => Math.max(-nucleo[e], Math.min(nucleo[e], x)));
      const d = p.map((x, e) => x - q[e]);
      const len = Math.hypot(...d);
      const w = len > 1e-9 ? d.map((x) => (x / len) * r) : d;
      idx.set(chave, vertices.length);
      vertices.push([m(cx + q[0] + w[0]), m(cy + q[1] + w[1]), m(cz + q[2] + w[2])]);
    }
    return idx.get(chave);
  };
  const faces = [];
  const N = 5;
  const idxs = (eixo, s, p, q) => { const t = [0, 0, 0]; t[eixo] = s > 0 ? N : 0; t[(eixo + 1) % 3] = p; t[(eixo + 2) % 3] = q; return v(t[0], t[1], t[2]); };
  for (let eixo = 0; eixo < 3; eixo++) {
    for (const s of [-1, 1]) {
      for (let p = 0; p < N; p++) {
        for (let q = 0; q < N; q++) {
          const quad = [idxs(eixo, s, p, q), idxs(eixo, s, p + 1, q), idxs(eixo, s, p + 1, q + 1), idxs(eixo, s, p, q + 1)];
          /* anti-horário visto de fora: confere a normal com o sentido do eixo */
          const P = quad.map((i) => vertices[i]);
          const u = [0, 1, 2].map((e) => P[1][e] - P[0][e]);
          const w = [0, 1, 2].map((e) => P[3][e] - P[0][e]);
          const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
          faces.push(n[eixo] * s > 0 ? quad : [...quad].reverse());
        }
      }
    }
  }
  return { vertices, faces };
}

export const TABELA = {
  escala: 1.2,
  largura: 750, prof_total: 700, prof_corpo: 664,
  base_altura: 60, base_folga: 115, base_raio: 30,
  corpo_topo: 1700, corpo_raio: 110, paineis: 2,
  puxador_largura: 40, puxador_prof: 36, puxador_altura: 420, puxador_x: 200, puxador_y: 900, puxador_raio: 16,
};

export function derivar(T) {
  const zTras = -T.prof_total / 2;
  const zFrente = zTras + T.prof_corpo;
  return {
    zTras, zFrente, corpoY: T.base_altura,
    corpoAltura: T.corpo_topo - T.base_altura,
    corpoCz: (zTras + zFrente) / 2,
    baseLarg: T.largura - 2 * T.base_folga, baseProf: T.prof_corpo - 2 * T.base_folga,
    puxadorCz: zFrente + T.puxador_prof / 2,
  };
}

const ARESTAS = {
  2: { nome: 'base', mat: 'eletro-novo-sombra', arestas: VERTICAIS(30) },
  8: { nome: 'puxador', mat: 'eletro-novo-sombra', arestas: PONTAS(16) },
};

export const ALIASES = Object.entries(ARESTAS).flatMap(([id, a]) => {
  const arr = a.arestas.map((_, k) => ({ origem: { op: 'arredondarAresta', id: 100 * Number(id) + k } }));
  return [[`${a.nome}Paineis`, { unir: arr }], [`${a.nome}Todo`, { unir: [{ origem: { op: 'cubo', id: Number(id) } }, ...arr] }]];
});

export function gerarPassos(T) {
  K = T.escala ?? 1;
  const D = derivar(T);
  const passos = [];
  const bloco = (id, larg, alt, prof, x, y, z) => {
    const a = ARESTAS[id];
    passos.push(['cubo', { origemId: id, larg: m(larg), alt: m(alt), prof: m(prof), em: [m(x), m(y), m(z)] }]);
    a.arestas.forEach(([dir, eixo, lado, raio], k) => {
      passos.push(['arredondarAresta', {
        origemId: 100 * id + k, raio: m(raio), paineis: T.paineis,
        sel: { origem: { op: 'cubo', id }, onde: { alvo: 'aresta', normal: { dir, ate: 5 }, extremo: { eixo, lado } } },
      }]);
    });
    passos.push(['parte', { nome: a.nome, sel: { alias: `${a.nome}Todo` } }]);
    passos.push(['material', { sel: { alias: `${a.nome}Todo` }, usa: a.mat }]);
    passos.push(['liso', { angulo: 50, sel: { alias: `${a.nome}Paineis` } }]);
  };
  const g = gaiolaDaCaixa(0, D.corpoY + D.corpoAltura / 2, D.corpoCz, T.largura / 2, D.corpoAltura / 2, T.prof_corpo / 2, T.corpo_raio);
  passos.push(['subdivisao', { origemId: 1, vertices: g.vertices, faces: g.faces, niveis: 0, liso: 50 }]);
  passos.push(['parte', { nome: 'corpo', sel: { origem: { op: 'subdivisao', id: 1 } } }]);
  passos.push(['material', { sel: { origem: { op: 'subdivisao', id: 1 } }, usa: 'eletro-novo' }]);
  bloco(2, D.baseLarg, T.base_altura, D.baseProf, 0, 0, D.corpoCz);
  bloco(8, T.puxador_largura, T.puxador_altura, T.puxador_prof, T.puxador_x, T.puxador_y, D.puxadorCz);
  return passos;
}

export const MATERIAIS = {
  'eletro-novo': { tipo: 'liso', cor: '#EEF1F3' },
  'eletro-novo-sombra': { tipo: 'liso', cor: '#BEC7CF' },
};

const receita = {
  meta: { nome: 'jogo-geladeira-n2', desc: 'geladeira branca simples e limpa low poly: uma porta, puxador vertical rente, base recuada em sombra, raio de 180 mm' },
  PARAMS: TABELA,
  MATERIAIS,
  ALIASES,
  TOPO: {
    origem: 'chão, no centro da pegada de 900 por 840 mm; y para cima',
    frenteDaPeca: '+z',
  },
  PLANO: {
    categoria: 'moveis',
    objeto: 'geladeira branca simples de 900 por 840 mm de pegada e cerca de 1,7 m, uma porta com freezer interno, um puxador vertical rente',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura total', milimetros: 2040 },
    partes: [
      { nome: 'corpo', forma: 'volume contínuo de 750 por 1640 por 664 mm, todas as arestas arredondadas em 180 mm, tampo limpo', tecnica: 'subdivisao de caixa chanfrada' },
      { nome: 'base', forma: 'base recuada de 60 mm de altura em sombra sob o corpo', tecnica: 'cubo com arredondarAresta' },
      { nome: 'puxador', forma: 'puxador vertical rente de 40 por 420 mm de pontas arredondadas na frente', tecnica: 'cubo com arredondarAresta' },
    ],
    criteriosDeReprovacao: ['pegada diferente de 900 por 840 mm', 'cores fora da paleta v2', 'painel azul ou desgaste', 'quina viva à vista'],
  },
  contatos: [
    { par: ['base', 'corpo'], motivo: 'o corpo assenta sobre a base recuada' },
    { par: ['corpo', 'puxador'], motivo: 'o puxador assenta na face da frente do corpo' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
