/* reparticao.js — o clipe do esqueleto de controle repartido em um giro por motor, e a conferência: o giro que os eixos dos motores não explicam e a diferença de lugar entre os dois
   esqueletos, lidos entre as chaves também. A fila de motores de um osso de controle é o caminho, no esqueleto de motores, do osso de mesmo nome até o pai dele no de controle, e a
   ordem dos eixos é a dessa fila. Nada aqui nomeia junta nem robô. */
import { angulosDoOsso, cinematicaDireta, lerClipe, pontoDoApoio, prepararEsqueleto } from '../../../modulos/movimento/src/cinematica.js';
import { GRAU, arredondar, distancia, escalar4, giroNoEixo } from '../../../modulos/movimento/src/vetor.js';

export const LIMITE_DO_EIXO = 0.1, LIMITE_DO_LUGAR = 0.5, AVISO_DE_VELOCIDADE = 500, AMOSTRAS = 480;

/** Por osso de controle, os motores dele do pai para o filho, como `{ nome, eixo, vetor, limite }`. */
export function filasDeMotores(controle, motores) {
  const de = new Map(motores.ossos.map((o) => [o.nome, o]));
  return new Map(controle.ossos.map((o) => {
    const fila = [];
    for (let m = de.get(o.nome); m && m.nome !== o.pai; m = de.get(m.pai)) fila.unshift(m);
    return [o.nome, fila.flatMap((m) => Object.entries(m.eixos ?? {}).map(([eixo, vetor]) => ({ nome: m.nome, eixo, vetor, limite: m.limites?.[eixo] })))];
  }));
}
const comoUmOsso = (fila) => ({ eixos: Object.fromEntries(fila.map((m) => [m.eixo, m.vetor])) });

/** O mesmo clipe no esqueleto de motores. O osso de um motor só (e a raiz) passa como está. */
export function repartir(controle, motores, clipe) {
  const filas = filasDeMotores(controle, motores), canais = [];
  for (const k of clipe.canais) {
    const fila = filas.get(k.osso);
    if (k.caminho !== 'rotacao' || new Set(fila.map((m) => m.nome)).size < 2) { canais.push(k); continue; }
    const junto = comoUmOsso(fila), angulos = k.valores.map((q) => angulosDoOsso(junto, q).angulos);
    for (const m of fila) {
      let antes = [0, 0, 0, 1];
      canais.push({ ...k, osso: m.nome, valores: angulos.map((a) => { let q = giroNoEixo(m.vetor, a[m.eixo] * GRAU); if (escalar4(q, antes) < 0) q = q.map((x) => -x); antes = q; return q.map((x) => arredondar(x)); }) });
    }
  }
  return { ...clipe, esqueleto: motores.id, canais };
}

/* `angulosDoOsso` que lembra o último giro: a junta parada, que é a maioria em cada instante, não se mede de novo */
function leitorDeAngulos(osso) {
  let antes = null, achado = null;
  return (q) => {
    if (!antes || q[0] !== antes[0] || q[1] !== antes[1] || q[2] !== antes[2] || q[3] !== antes[3]) { antes = [...q]; achado = angulosDoOsso(osso, q); }
    return achado;
  };
}

const pior = (m, valor, osso, instante) => { if (m.valor === null || valor > m.valor) Object.assign(m, { valor, osso, instante }); };

/** `{ foraDoEixo, lugar, motores, recusas, avisos }`; `motores` dá por junta o menor e o maior ângulo e a maior velocidade, em graus por segundo. */
export function conferirReparticao(controle, motores, clipe, repartido = repartir(controle, motores, clipe)) {
  const filas = [...filasDeMotores(controle, motores)].filter(([, fila]) => fila.length).map(([osso, fila]) => [osso, leitorDeAngulos(comoUmOsso(fila))]), leitores = motores.ossos.map(leitorDeAngulos), pa = prepararEsqueleto(controle), pb = prepararEsqueleto(motores), la = lerClipe(pa, clipe), lb = lerClipe(pb, repartido);
  const foraDoEixo = { valor: null, osso: null, instante: null }, lugar = { valor: null, osso: null, instante: null }, porJunta = {};
  const n = Math.ceil(clipe.duracao * AMOSTRAS), passo = clipe.duracao / n;
  let antes = null;
  for (let i = 0; i <= n; i += 1) {
    const t = passo * i, postura = la.postura(t), dosMotores = lb.postura(t), A = cinematicaDireta(pa, postura), B = cinematicaDireta(pb, dosMotores), agora = {};
    for (const [osso, angulos] of filas) pior(foraDoEixo, angulos(postura.giros[pa.indice.get(osso)]).fora, osso, t);
    controle.ossos.forEach((o, j) => pior(lugar, distancia(A.posicoes[j], B.posicoes[pb.indice.get(o.nome)]) * 1000, o.nome, t));
    for (const [a, apoio] of Object.entries(pa.apoios)) for (const p of Object.keys(apoio.pontos)) pior(lugar, distancia(pontoDoApoio(pa, A, a, p), pontoDoApoio(pb, B, a, p)) * 1000, `${a}/${p}`, t);
    motores.ossos.forEach((o, j) => {
      if (o.pai === null) return;
      for (const [eixo, v] of Object.entries(leitores[j](dosMotores.giros[j]).angulos)) {
        const z = `${o.nome}/${eixo}`, m = (porJunta[z] ??= { min: v, max: v, velocidade: 0 });
        m.min = Math.min(m.min, v); m.max = Math.max(m.max, v); agora[z] = v;
        if (antes) m.velocidade = Math.max(m.velocidade, Math.abs(v - antes[z]) / passo);
      }
    });
    antes = agora;
  }
  const recusas = [...(foraDoEixo.valor > LIMITE_DO_EIXO ? ['foraDoEixo'] : []), ...(lugar.valor > LIMITE_DO_LUGAR ? ['lugar'] : [])];
  const avisos = Object.entries(porJunta).filter(([, m]) => m.velocidade > AVISO_DE_VELOCIDADE).map(([junta, m]) => ({ junta, velocidade: m.velocidade }));
  return { foraDoEixo, lugar, motores: porJunta, recusas, avisos };
}
