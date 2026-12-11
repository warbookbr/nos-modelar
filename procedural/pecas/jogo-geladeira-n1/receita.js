/* jogo-geladeira-n1 — geladeira antiga para o jogo (rascunho, estilo v2 sem quina viva, volume contínuo).
 * Mesma pegada, origem e frente da jogo-geladeira-n3 (750 por 700 mm, frente +z). y para cima, chão em y = 0, centro da pegada em x = 0 e z = 0.
 * Corpo e porta são um só volume gordinho de cantos bem arredondados (arredondarAresta de 120 mm nas arestas verticais e de cima), tampo limpo,
 * puxador curto e grosso de pontas arredondadas, pezinhos visíveis e um calço de madeira sob o pé da frente à esquerda como único desgaste. */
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
  largura: 750, prof_total: 700, prof_corpo: 640,
  corpo_y: 100, pe_altura: 118, pe_lado: 80, pe_recuo: 100, pe_raio: 30,
  calco_altura: 30, calco_lado: 120,
  corpo_altura: 1350, corpo_raio: 170,
  puxador_largura: 140, puxador_altura: 60, puxador_prof: 60, puxador_x: 40, puxador_y: 900, puxador_raio: 28,
  paineis: 2,
};

export function derivar(T) {
  const zTras = -T.prof_total / 2;
  const zFrente = zTras + T.prof_corpo;
  return {
    zTras, zFrente, corpoY: T.corpo_y,
    corpoCz: (zTras + zFrente) / 2,
    peX: T.largura / 2 - T.pe_recuo - T.pe_lado / 2,
    peZFrente: zFrente - T.pe_recuo - T.pe_lado / 2,
    peZTras: zTras + T.pe_recuo + T.pe_lado / 2,
    puxadorCz: zFrente + T.puxador_prof / 2,
  };
}

const ARESTAS = {
  3: { nome: 'peTrasDireito', mat: 'carvao', arestas: VERTICAIS(30) },
  4: { nome: 'peTrasEsquerdo', mat: 'carvao', arestas: VERTICAIS(30) },
  5: { nome: 'peFrenteDireito', mat: 'carvao', arestas: VERTICAIS(30) },
  6: { nome: 'peFrenteEsquerdo', mat: 'carvao', arestas: VERTICAIS(30) },
  7: { nome: 'calco', mat: 'madeira', arestas: VERTICAIS(30) },
  8: { nome: 'puxador', mat: 'pedra-clara', arestas: PONTAS(28) },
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
  const g = gaiolaDaCaixa(0, D.corpoY + T.corpo_altura / 2, D.corpoCz, T.largura / 2, T.corpo_altura / 2, T.prof_corpo / 2, T.corpo_raio);
  passos.push(['subdivisao', { origemId: 1, vertices: g.vertices, faces: g.faces, niveis: 0, liso: 50 }]);
  passos.push(['parte', { nome: 'corpo', sel: { origem: { op: 'subdivisao', id: 1 } } }]);
  passos.push(['material', { sel: { origem: { op: 'subdivisao', id: 1 } }, usa: 'eletro-velho' }]);
  bloco(3, T.pe_lado, T.pe_altura, T.pe_lado, D.peX, 0, D.peZTras);
  bloco(4, T.pe_lado, T.pe_altura, T.pe_lado, -D.peX, 0, D.peZTras);
  bloco(5, T.pe_lado, T.pe_altura, T.pe_lado, D.peX, 0, D.peZFrente);
  bloco(6, T.pe_lado, T.pe_altura - T.calco_altura, T.pe_lado, -D.peX, T.calco_altura, D.peZFrente);
  bloco(7, T.calco_lado, T.calco_altura, T.calco_lado, -D.peX, 0, D.peZFrente);
  bloco(8, T.puxador_largura, T.puxador_altura, T.puxador_prof, T.puxador_x, T.puxador_y, D.puxadorCz);
  return passos;
}

export const MATERIAIS = {
  'eletro-velho': { tipo: 'liso', cor: '#DDD2B4' },
    'pedra-clara': { tipo: 'liso', cor: '#CFCAC1' },
  carvao: { tipo: 'liso', cor: '#2C2B2D' },
  madeira: { tipo: 'liso', cor: '#966A4A' },
};

const receita = {
  meta: { nome: 'jogo-geladeira-n1', desc: 'geladeira antiga low poly de volume contínuo e cantos bem arredondados: porta única, puxador curto e grosso, pezinhos e calço de madeira' },
  PARAMS: TABELA,
  MATERIAIS,
  ALIASES,
  TOPO: {
    origem: 'chão, no centro da pegada de 900 por 840 mm; y para cima',
    frenteDaPeca: '+z',
  },
  PLANO: {
    categoria: 'moveis',
    objeto: 'geladeira antiga de 900 por 840 mm de pegada e cerca de 1,45 m de altura, uma porta, puxador curto e grosso, cantos bem arredondados',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura total', milimetros: 1740 },
    partes: [
      { nome: 'corpo', forma: 'volume contínuo de 750 por 1350 por 640 mm (corpo e porta juntos), todas as arestas arredondadas em 220 mm, topo abaulado, tampo limpo', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peTrasDireito', forma: 'perna escura de 80 por 100 mm', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peTrasEsquerdo', forma: 'perna escura de 80 por 100 mm', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peFrenteDireito', forma: 'perna escura de 80 por 100 mm', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peFrenteEsquerdo', forma: 'perna escura mais baixa sobre o calço', tecnica: 'cubo com arredondarAresta' },
      { nome: 'calco', forma: 'bloco de madeira sob o pé frontal esquerdo', tecnica: 'cubo com arredondarAresta' },
      { nome: 'puxador', forma: 'puxador horizontal grosso de pedra-clara de 140 por 60 por 60 mm, pontas arredondadas', tecnica: 'cubo com arredondarAresta' },
    ],
    criteriosDeReprovacao: ['pegada diferente de 900 por 840 mm', 'cores fora da paleta v2', 'sem calço de madeira', 'quina viva à vista', 'grade, barra ou placa colada no tampo'],
  },
  contatos: [
    { par: ['corpo', 'peTrasDireito'], motivo: 'o pé fica colado sob a face de baixo do corpo' },
    { par: ['corpo', 'peTrasEsquerdo'], motivo: 'o pé fica colado sob a face de baixo do corpo' },
    { par: ['corpo', 'peFrenteDireito'], motivo: 'o pé fica colado sob a face de baixo do corpo' },
    { par: ['corpo', 'peFrenteEsquerdo'], motivo: 'o pé fica colado sob a face de baixo do corpo' },
    { par: ['calco', 'peFrenteEsquerdo'], motivo: 'o pé assenta sobre o calço de madeira' },
    { par: ['corpo', 'puxador'], motivo: 'o puxador assenta na face da frente do corpo' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
