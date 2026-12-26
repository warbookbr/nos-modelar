/* medir-coluna-fina.js — as medidas do SUV e da van que os testes deles leem (suv.test.mjs e van.test.mjs): as posições contra o desenho, a coluna
   da frente, a sobra da traseira, a linha das portas entre as janelas e contra os arcos, e a aba da estufa. Nada aqui entra no carro. */
import { camadasDaFamilia } from './camadas.js';
import { parametrosDoCarro } from './index.js';
import { carroceriaDasVistas } from './solido.js';

export const naReta = ([z0, y0], [z1, y1], y) => z0 + ((z1 - z0) * (y - y0)) / (y1 - y0);
/* o vão em z de um anel [z, y] na altura y */
const vaoEm = (anel, y) => {
  const zs = anel.flatMap((p, i) => { const q = anel[(i + 1) % anel.length]; return (p[1] - y) * (q[1] - y) < 0 ? [naReta(p, q, y)] : []; });
  return [Math.min(...zs), Math.max(...zs)];
};
const doVidro = (s, nome) => s.vidros[`${nome}Esq`]?.projecoes.lado[0];
const janelaDepois = (s) => ['janelaTraseira', 'janelaFixa'].filter((n) => s.vidros[`${n}Esq`]);
export const alturas = (anel) => { const ys = anel.map(([, y]) => y); const [a, b] = [Math.min(...ys), Math.max(...ys)]; return [0.1, 0.5, 0.9].map((t) => a + t * (b - a)); };

const daFixa = (fixa) => {
  const [baixo, , alto] = alturas(fixa);
  const naBorda = (y, lado) => naReta([vaoEm(fixa, baixo)[lado], baixo], [vaoEm(fixa, alto)[lado], alto], y);
  const ys = fixa.map(([, y]) => y);
  return { comecoDaFixa: naBorda(ys[0], 1), fimDaFixaNoAlto: naBorda(Math.max(...ys), 0), fimDaFixaEmbaixo: naBorda(Math.min(...ys), 0) };
};
/** As posições de lado do carro, em mm atrás da ponta da lataria, e as alturas, do chão. */
export function posicoes(s) {
  const { A, basePB, topoD, topoT, portas, daFrente } = s.esqueleto;
  const zPonta = daFrente.nariz[0];
  const de = {
    rodaDaFrente: A.zD, rodaDeTras: A.zT, peDoParaBrisa: naReta(basePB, topoD, A.yCintura + 5), comecoDoTeto: topoD[0], fimDoTeto: topoT[0], faceDeTras: Math.min(...s.carroceria.vertices.map((v) => v[2])),
    comecoDaPorta: portas.dianteira.at(-4)[0], divisaDasPortas: portas.dianteira.at(-1)[0], ...(portas.traseira ? { fimDaPortaDeTras: portas.traseira[1][0] } : {}),
    ...(doVidro(s, 'janelaFixa') ? daFixa(doVidro(s, 'janelaFixa')) : {}),
  };
  return { ...Object.fromEntries(Object.entries(de).map(([nome, z]) => [nome, zPonta - z])), yCintura: A.yCintura, ySoleira: A.ySoleira, yNariz: daFrente.nariz[1] };
}
export const foraDoDesenho = (s, desenho) => { const p = posicoes(s); return Object.keys(desenho).filter((nome) => !(Math.abs(p[nome] - desenho[nome]) <= 12)); };

/* As conferências gerais, em mm: devolvem o que passa da folga de 1. */
/** 1. A coluna da frente: do para-brisa à linha da porta, 75, e dela ao vidro, 55, na horizontal, em três alturas. */
export function colunaDaFrente(s) {
  const { basePB, topoD, portas: { dianteira } } = s.esqueleto;
  /* a linha inclinada é a mesma nos dois, contada do fim: na van o anel tem antes dela os pontos em volta do arco */
  const [joelho, alto] = dianteira.slice(-4);
  return alturas(doVidro(s, 'janelaDianteira')).flatMap((y) => {
    const [paraBrisa, porta, vidro] = [naReta(basePB, topoD, y), naReta(joelho, alto, y), vaoEm(doVidro(s, 'janelaDianteira'), y)[1]];
    return Math.abs(paraBrisa - porta - 75) > 1 || Math.abs(porta - vidro - 55) > 1 ? [`${(paraBrisa - porta).toFixed(1)} e ${(porta - vidro).toFixed(1)} na altura ${y.toFixed(0)}`] : [];
  });
}
/** 2. A sobra da traseira: o quanto o pé do vidro traseiro, na malha, fica à frente do ponto mais de trás da lataria acima do
    para-choque, que na opção `na-lataria` faz parte dela. */
export function sobraDaTraseira(s) {
  const c = s.carroceria;
  const parede = c.faces.filter((f) => f.intersecao === 'estufa' && f.nomes.some((n) => /vidroTraseiro/.test(n))).flatMap((f) => f.triangulos.flatMap((t) => c.triangulos[t].map((k) => c.vertices[k])));
  const pe = parede.reduce((m, q) => (q[1] < m[1] ? q : m));
  return pe[2] - Math.min(...c.vertices.filter((v) => v[1] > s.esqueleto.paraChoques.traseiro.yAte + 1).map((v) => v[2]));
}
/** 3. A linha de cada porta no centro da coluna entre as janelas: a chapa dos dois lados é uma moldura. */
export function foraDoCentro(s) {
  const { portas, p } = s.esqueleto;
  const nomes = ['janelaDianteira', ...janelaDepois(s)];
  const linhas = [portas.dianteira.at(-1)[0], ...(portas.traseira ? [portas.traseira[1][0]] : [])].slice(0, nomes.length - 1);
  return linhas.flatMap((z, i) => alturas(doVidro(s, nomes[i])).flatMap((y) => {
    const chapas = [vaoEm(doVidro(s, nomes[i]), y)[0] - z, z - vaoEm(doVidro(s, nomes[i + 1]), y)[1]];
    return chapas.some((c) => Math.abs(c - p.molduraDaJanela) > 1) ? [`${nomes[i]}: ${chapas.map((c) => c.toFixed(1)).join(' e ')}`] : [];
  }));
}
const distanciaAoSegmento = ([z, y], [a, b], [c, d]) => {
  const t = Math.max(0, Math.min(1, ((z - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
  return Math.hypot(a + t * (c - a) - z, b + t * (d - b) - y);
};
/** A menor distância do centro das duas rodas às linhas das duas portas, todos os lados delas, em raios do arco. */
export const daPortaAoArco = ({ A, portas }) => Math.min(...Object.values(portas).flatMap((anel) => anel.flatMap((q, i) => [A.zD, A.zT].map((z) => distanciaAoSegmento([z, A.R], anel.at(i - 1), q))))) / A.raioDoArco;
/** 4. A aba da estufa, em mm: o quanto um vértice das faces dela passa, visto de cima, do contorno da lataria na cintura, de onde ela sobe. Lida na
    malha; com a estufa assentada na lataria, zero. */
export function aba({ carroceria: c, esqueleto: { estufa } }) {
  const de = (camada) => c.faces.filter((f) => f.intersecao === camada).flatMap((f) => f.triangulos.flatMap((t) => c.triangulos[t].map((k) => c.vertices[k])));
  const pts = de('corpoDeBaixo').filter(([, y]) => y >= estufa[0][1] - 0.5).map(([x, , z]) => [x, z]).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const vez = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  const meia = (l) => l.reduce((m, p) => { while (m.length > 1 && vez(m.at(-2), m.at(-1), p) <= 0) m.pop(); m.push(p); return m; }, []).slice(0, -1);
  const contorno = [...meia(pts), ...meia([...pts].reverse())];
  /* contorno convexo, em sentido anti-horário: a distância para fora de cada lado */
  return Math.max(...de('estufa').flatMap(([x, , z]) => contorno.map((p, i) => { const q = contorno[(i + 1) % contorno.length]; return -vez(p, q, [x, z]) / Math.hypot(q[0] - p[0], q[1] - p[1]); })));
}
/** O defeito plantado da aba: o carro do pedido com a estufa inteira `mm` para trás da lataria. */
export function comAba(pedido, mm) {
  const { esqueleto, camadas, internas } = camadasDaFamilia(parametrosDoCarro(pedido));
  const mover = (vista, eixo) => ({ trechos: Object.fromEntries(Object.entries(vista.trechos).map(([nome, pts]) => [nome, pts.map((q) => q.map((v, i) => (i === eixo ? v - mm : v)))])) });
  const { lado, frente, planta } = camadas.estufa;
  /* a planta da família é em [x, z] */
  return { esqueleto, carroceria: carroceriaDasVistas({ ...camadas, estufa: { lado: mover(lado, 0), frente, planta: mover(planta, 1) } }, internas) };
}
