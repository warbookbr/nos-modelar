/* jogo-geladeira-n3 — geladeira moderna para o jogo (rascunho, estilo v2 sem quina viva, volume contínuo).
 * Mesma pegada, origem e frente da jogo-geladeira-n1 (750 por 700 mm, frente +z). y para cima, chão em y = 0, centro da pegada em x = 0 e z = 0.
 * Corpo e portas são um só volume de linhas retas (arredondarAresta de 35 mm em todas as arestas); a divisão das portas é um sulco raso (subtrair),
 * o painel pequeno é embutido rente à porta (bolsão subtraído e preenchido), os puxadores são pílulas finas e longas de pontas arredondadas. */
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
  pe_altura: 40, pe_lado: 80, pe_recuo: 80, pe_raio: 25,
  corpo_topo: 1900, corpo_raio: 70, paineis: 2,
  sulco_largura: 30, sulco_fundo: 34,
  painel_largura: 170, painel_altura: 110, painel_fundo: 14, painel_x: -165, painel_y: 1600,
  puxador_largura: 36, puxador_prof: 36, puxador_altura: 650, puxador_x: 55, puxador_raio: 16,
  puxador_freezer_y: 880, puxador_geladeira_y: 880, puxador_freezer_altura: 650,
};

export function derivar(T) {
  const zTras = -T.prof_total / 2;
  const zFrente = zTras + T.prof_corpo;
  return {
    zTras, zFrente, corpoY: T.pe_altura,
    corpoAltura: T.corpo_topo - T.pe_altura,
    corpoCz: (zTras + zFrente) / 2,
    peX: T.largura / 2 - T.pe_recuo - T.pe_lado / 2,
    peZFrente: zFrente - T.pe_recuo - T.pe_lado / 2,
    peZTras: zTras + T.pe_recuo + T.pe_lado / 2,
    puxadorCz: zFrente + T.puxador_prof / 2,
  };
}

const ARESTAS = {
  3: { nome: 'peTrasDireito', mat: 'eletro-novo-sombra', arestas: VERTICAIS(25) },
  4: { nome: 'peTrasEsquerdo', mat: 'eletro-novo-sombra', arestas: VERTICAIS(25) },
  5: { nome: 'peFrenteDireito', mat: 'eletro-novo-sombra', arestas: VERTICAIS(25) },
  6: { nome: 'peFrenteEsquerdo', mat: 'eletro-novo-sombra', arestas: VERTICAIS(25) },
  8: { nome: 'puxadorEsquerdo', mat: 'pedra-clara', arestas: PONTAS(16) },
  9: { nome: 'puxadorDireito', mat: 'pedra-clara', arestas: PONTAS(16) },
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
  };
  const marca = (id, sel) => {
    const a = ARESTAS[id];
    passos.push(['parte', { nome: a.nome, sel }]);
    passos.push(['material', { sel, usa: a.mat }]);
    passos.push(['liso', { angulo: 50, sel: { alias: `${a.nome}Paineis` } }]);
  };
  const g = gaiolaDaCaixa(0, D.corpoY + D.corpoAltura / 2, D.corpoCz, T.largura / 2, D.corpoAltura / 2, T.prof_corpo / 2, T.corpo_raio);
  passos.push(['subdivisao', { origemId: 1, vertices: g.vertices, faces: g.faces, niveis: 0, liso: 50 }]);
  /* sulco raso entre as portas e bolsão do painel: cortadores que atravessam o que precisam cortar */
  passos.push(['cubo', { origemId: 30, larg: m(T.sulco_largura), alt: m(D.corpoAltura + 100), prof: m(T.sulco_fundo + 20), em: [0, m(D.corpoY - 50), m(D.zFrente - T.sulco_fundo + (T.sulco_fundo + 20) / 2)] }]);
  passos.push(['cubo', { origemId: 31, larg: m(T.painel_largura), alt: m(T.painel_altura), prof: m(T.painel_fundo + 20), em: [m(T.painel_x), m(T.painel_y), m(D.zFrente - T.painel_fundo + (T.painel_fundo + 20) / 2)] }]);
  passos.push(['subtrair', { origemId: 33, solidos: [{ origem: { op: 'subdivisao', id: 1 } }, { origem: { op: 'cubo', id: 30 } }, { origem: { op: 'cubo', id: 31 } }] }]);
  passos.push(['parte', { nome: 'corpo', sel: { origem: { op: 'subtrair', id: 33 } } }]);
  passos.push(['material', { sel: { origem: { op: 'subtrair', id: 33 } }, usa: 'eletro-novo-sombra' }]);
  bloco(3, T.pe_lado, T.pe_altura, T.pe_lado, D.peX, 0, D.peZTras); marca(3, { alias: 'peTrasDireitoTodo' });
  bloco(4, T.pe_lado, T.pe_altura, T.pe_lado, -D.peX, 0, D.peZTras); marca(4, { alias: 'peTrasEsquerdoTodo' });
  bloco(5, T.pe_lado, T.pe_altura, T.pe_lado, D.peX, 0, D.peZFrente); marca(5, { alias: 'peFrenteDireitoTodo' });
  bloco(6, T.pe_lado, T.pe_altura, T.pe_lado, -D.peX, 0, D.peZFrente); marca(6, { alias: 'peFrenteEsquerdoTodo' });
  bloco(8, T.puxador_largura, T.puxador_freezer_altura, T.puxador_prof, -T.puxador_x, T.puxador_freezer_y, D.puxadorCz); marca(8, { alias: 'puxadorEsquerdoTodo' });
  bloco(9, T.puxador_largura, T.puxador_altura, T.puxador_prof, T.puxador_x, T.puxador_geladeira_y, D.puxadorCz); marca(9, { alias: 'puxadorDireitoTodo' });
  passos.push(['cubo', { origemId: 40, larg: m(T.painel_largura), alt: m(T.painel_altura), prof: m(T.painel_fundo), em: [m(T.painel_x), m(T.painel_y), m(D.zFrente - T.painel_fundo / 2)] }]);
  passos.push(['parte', { nome: 'painel', sel: { origem: { op: 'cubo', id: 40 } } }]);
  passos.push(['material', { sel: { origem: { op: 'cubo', id: 40 } }, usa: 'carvao' }]);
  return passos;
}

export const MATERIAIS = {
  carvao: { tipo: 'liso', cor: '#2C2B2D' },
  'eletro-novo-sombra': { tipo: 'liso', cor: '#BEC7CF' },
  'pedra-clara': { tipo: 'liso', cor: '#CFCAC1' },
};

const receita = {
  meta: { nome: 'jogo-geladeira-n3', desc: 'geladeira moderna low poly de volume contínuo: duas portas lado a lado em cinza inox por um sulco vertical raso, visor escuro embutido, puxadores longos de aço de pontas arredondadas' },
  PARAMS: TABELA,
  MATERIAIS,
  ALIASES,
  TOPO: {
    origem: 'chão, no centro da pegada de 900 por 840 mm; y para cima',
    frenteDaPeca: '+z',
  },
  PLANO: {
    categoria: 'moveis',
    objeto: 'geladeira moderna cinza inox de 900 por 840 mm de pegada e cerca de 1,9 m, portas duplas lado a lado, dois puxadores verticais longos de aço e um visor escuro pequeno embutido',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'altura total', milimetros: 2280 },
    partes: [
      { nome: 'corpo', forma: 'volume contínuo cinza inox de 750 por 1860 por 664 mm de cantos arredondados, com sulco vertical raso de 24 mm entre as duas portas e bolsão de 130 por 80 mm na porta da esquerda', tecnica: 'subdivisao de caixa chanfrada e subtrair' },
      { nome: 'painel', forma: 'visor escuro simples de 130 por 80 mm, embutido rente à porta da esquerda a 1,6 m, sem dispenser', tecnica: 'cubo' },
      { nome: 'peTrasDireito', forma: 'pé curto em sombra', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peTrasEsquerdo', forma: 'pé curto em sombra', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peFrenteDireito', forma: 'pé curto em sombra', tecnica: 'cubo com arredondarAresta' },
      { nome: 'peFrenteEsquerdo', forma: 'pé curto em sombra', tecnica: 'cubo com arredondarAresta' },
      { nome: 'puxadorEsquerdo', forma: 'puxador vertical longo de aço (pedra-clara) de 36 por 650 mm, pontas arredondadas, ao lado do sulco, na porta da esquerda', tecnica: 'cubo com arredondarAresta' },
      { nome: 'puxadorDireito', forma: 'puxador vertical longo de aço (pedra-clara) de 36 por 650 mm, pontas arredondadas, ao lado do sulco, na porta da direita', tecnica: 'cubo com arredondarAresta' },
    ],
    criteriosDeReprovacao: ['pegada diferente de 900 por 840 mm', 'cores fora da paleta v2', 'visor ausente ou saliente', 'azul ou dispenser', 'quina viva à vista', 'grade, barra ou placa colada no tampo'],
  },
  contatos: [
    { par: ['corpo', 'painel'], motivo: 'o painel preenche o bolsão da porta, rente à face da frente' },
    { par: ['corpo', 'peTrasDireito'], motivo: 'o pé fica colado sob a face de baixo do corpo' },
    { par: ['corpo', 'peTrasEsquerdo'], motivo: 'o pé fica colado sob a face de baixo do corpo' },
    { par: ['corpo', 'peFrenteDireito'], motivo: 'o pé fica colado sob a face de baixo do corpo' },
    { par: ['corpo', 'peFrenteEsquerdo'], motivo: 'o pé fica colado sob a face de baixo do corpo' },
    { par: ['corpo', 'puxadorEsquerdo'], motivo: 'o puxador assenta na face da frente do corpo' },
    { par: ['corpo', 'puxadorDireito'], motivo: 'o puxador assenta na face da frente do corpo' },
  ],
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
