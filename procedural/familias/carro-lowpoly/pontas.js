/* pontas.js — onde os detalhes do carro de cantos arredondados acabam fora das linhas dele, lido na malha pronta de `solidoDoCarro`.

   `conferirPontas(s)` devolve [{ tipo, parte, medida }], a medida em mm, ou em graus na `quebra`:
   - `ponta`: o farol, a lanterna ou o para-choque que entra na curva do canto em pé e não acaba na aresta do meio dela; positiva quando para antes
     da linha;
   - `parede`: a ponta de um deles que acaba na linha, mas para fora da lataria, com uma parede de través; a medida é a largura dela;
   - `quebra`: o capô que muda de inclinação mais que `QUEBRA_DO_CAPO`, e a faixa da cintura dobra com ele;
   - `filete`: a lataria entre um vidro e a curva mais perto na mesma face, abaixo de `TIRA_DOS_VIDROS`; a medida é a largura dela;
   - `saia`: a saia de uma ponta acima do fundo do carro, com a parede da caixa de roda aparecendo por baixo.
   As linhas vêm das faces da própria lataria, e não do esqueleto que a gerou. O carro sem canto arredondado é recusado.

   O QUE ELA NÃO VÊ: a altura e o comprimento dos detalhes, a luz que não chega ao canto, as duas pontas desencontradas de uma linha entre
   peças que não estão no canto, o vidro perto de uma quina viva e a ponta que sai da linha por menos de `NA_LINHA`. A folga até o arco da roda
   é do teste dos extremos.

   Função pura e determinística. */
import { QUEBRA_DO_CAPO, TIRA_DOS_VIDROS } from './arredondado.js';

/* a folga em que uma medida está na linha, em mm */
const NA_LINHA = 0.5;
const menos = (p, q) => p.map((v, e) => v - q[e]);
const escalar = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
const normalDe = ([a, b, c]) => {
  const [u, w] = [menos(b, a), menos(c, a)];
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  return n.map((v) => v / Math.hypot(...n));
};
const ateOSegmento = (p, [a, b]) => {
  const [d, v] = [menos(b, a), menos(p, a)];
  const k = Math.max(0, Math.min(1, escalar(v, d) / (escalar(d, d) || 1)));
  return Math.hypot(...v.map((x, e) => x - k * d[e]));
};
const daCurva = /:(quina|encontro)\./;

export function conferirPontas(s) {
  const { vertices, triangulos, faceDoTriangulo, faces } = s.carroceria;
  const nomes = (t) => faces[faceDoTriangulo[t]].nomes;
  const cantos = (t) => triangulos[t].map((v) => vertices[v]);
  const indices = triangulos.map((_, t) => t);
  const pontosDe = (padrao) => indices.filter((t) => nomes(t).some((n) => padrao.test(n))).flatMap(cantos);
  const achados = [];
  const acusar = (tipo, parte, medida) => achados.push({ tipo, parte, medida: Math.round(medida * 10) / 10 });

  /* as linhas do canto em pé de cada ponta: onde a curva começa, em x, e a aresta do meio dela, entre as duas faces, em x e em z */
  const linhas = [['Dianteiro', 1], ['Traseiro', -1]].map(([nome, s1]) => {
    const pts = pontosDe(new RegExp(`:quina\\.canto${nome}Esq\\.`));
    if (!pts.length) throw new Error(`conferirPontas: a lataria não tem a curva do canto ${nome.toLowerCase()}; só o carro com raioDosCantos é conferido`);
    const segunda = new Set(pontosDe(new RegExp(`:quina\\.canto${nome}Esq\\.2$`)));
    const [[xMeio, , zMeio]] = pontosDe(new RegExp(`:quina\\.canto${nome}Esq\\.1$`)).filter((p) => segunda.has(p));
    return { s: s1, x: Math.min(...pts.map((p) => p[0])), xMeio, z: zMeio };
  });
  for (const [parte, peca] of ['farois', 'lanternas', 'paraChoques'].flatMap((k) => Object.entries(s[k]))) {
    const linha = linhas.find((l) => l.s === Math.sign(peca.vertices[0][2]));
    if (Math.max(...peca.vertices.map((p) => Math.abs(p[0]))) <= linha.x + NA_LINHA) continue;
    const fim = Math.min(...peca.vertices.map((p) => linha.s * p[2]));
    const falta = fim - linha.s * linha.z;
    if (Math.abs(falta) > NA_LINHA) { acusar('ponta', parte, falta); continue; }
    const parede = Math.max(...peca.vertices.filter((p) => linha.s * p[2] < fim + NA_LINHA).map((p) => Math.abs(p[0]))) - linha.xMeio;
    if (parede > NA_LINHA) acusar('parede', parte, parede);
  }

  const inclinacoes = indices.filter((t) => nomes(t).some((n) => n.endsWith(':lado.capo'))).map((t) => { const [, y, z] = normalDe(cantos(t)); return (Math.atan2(z, y) * 180) / Math.PI; });
  const quebra = Math.max(...inclinacoes) - Math.min(...inclinacoes);
  if (quebra > QUEBRA_DO_CAPO) acusar('quebra', 'capo', quebra);

  /* as arestas entre uma face plana e uma curva, com o plano da face */
  const deQuem = new Map();
  for (const t of indices) triangulos[t].forEach((a, k) => deQuem.set(`${a},${triangulos[t][(k + 1) % 3]}`, t));
  const bordas = [...deQuem].flatMap(([chave, t]) => {
    const [a, b] = chave.split(',');
    const u = deQuem.get(`${b},${a}`);
    if (u === undefined || nomes(t).some((n) => daCurva.test(n)) || !nomes(u).some((n) => daCurva.test(n))) return [];
    const n = normalDe(cantos(t));
    return [{ n, d: escalar(n, vertices[a]), reta: [vertices[a], vertices[b]] }];
  });
  const tira = TIRA_DOS_VIDROS * s.esqueleto.p.raioDosCantos;
  for (const [parte, vidro] of Object.entries(s.vidros)) {
    const larguras = vidro.triangulos.flatMap((tri) => {
      const pts = tri.map((v) => vidro.vertices[v]);
      const n = normalDe(pts);
      const perto = bordas.filter((b) => escalar(b.n, n) > 1 - 1e-6 && Math.abs(escalar(n, pts[0]) - b.d) < NA_LINHA);
      /* entre dois segmentos do mesmo plano que não se cruzam, a menor distância é de uma ponta de um ao outro */
      return perto.flatMap(({ reta }) => pts.flatMap((p, k) => [ateOSegmento(p, reta), ...reta.map((q) => ateOSegmento(q, [p, pts[(k + 1) % 3]]))]));
    });
    const menor = Math.min(...larguras);
    if (menor < tira - NA_LINHA) acusar('filete', parte, menor);
  }

  const fundo = Math.min(...vertices.map((p) => p[1]));
  for (const parte of ['saiaDianteira', 'saiaTraseira']) {
    const acima = Math.min(...pontosDe(new RegExp(`:lado\\.${parte}$`)).map((p) => p[1])) - fundo;
    if (acima > NA_LINHA) acusar('saia', parte, acima);
  }
  return achados;
}
