/* medir-cabine.js — as medidas da cabine aberta do conversível que os testes leem (conversivel.test.mjs), pela Manifold e pela malha pronta: o
   que cada corpo do interior toca, o que ele atravessa, o volante, a moldura do para-brisa e o lugar dos bancos. Nada aqui entra no carro.

   `corposDe(s)` dá os corpos do sólido pelo nome, e cada conferência recebe esse mapa, para o defeito plantado entrar nele. */
import { manifoldCarregada } from '../../nucleo/manifold.js';
import { CABINE } from './cabine-aberta.js';
import { PARTES_DA_CABINE } from './interior.js';

/** Os corpos de dentro e em volta da cabine: a carroceria, o vidro e os de cada parte da cabine, `{ <nome>: { vertices, triangulos } }`. */
export const corposDe = (s) => ({ carroceria: s.carroceria, paraBrisa: s.vidros.paraBrisa, ...Object.assign({}, ...PARTES_DA_CABINE.map((parte) => s[parte] ?? {})) });
export const mover = (corpo, d) => ({ ...corpo, vertices: corpo.vertices.map((v) => v.map((c, i) => c + d[i])) });

/* o que entra no outro de propósito, e até que fração do volume do menor: a coluna, a alavanca e o freio no painel com o console, o
   que fica rente ao painel, e o pé da barra na borda do vão */
const ENGASTES = Object.freeze({ 'painel+volante': 0.2, 'marcha+painel': 0.25, 'freioDeMao+painel': 0.15, 'faixaDoMeio+painel': 0.65, 'painel+saidaDeArEsq': 0.65, 'painel+saidaDeArDir': 0.65, 'mostradorEsq+painel': 0.7, 'mostradorDir+painel': 0.7, 'barra+carroceria': 0.05 });
/* o volume comum que o contato de duas faces no mesmo plano deixa em float32, em mm³, e a folga que ainda conta como contato, em mm */
const SEM_VOLUME = 200;
const CONTATO = 0.5;

function comManifolds(corpos, usar) {
  const wasm = manifoldCarregada();
  const m = Object.fromEntries(Object.entries(corpos).map(([nome, c]) => {
    const malha = new wasm.Mesh({ numProp: 3, vertProperties: Float32Array.from(c.vertices.flat()), triVerts: Uint32Array.from(c.triangulos.flat()) });
    return [nome, new wasm.Manifold(malha)];
  }));
  try { return usar(m); } finally { for (const x of Object.values(m)) x.delete(); }
}
const pares = (nomes) => nomes.flatMap((a, i) => nomes.slice(i + 1).map((b) => [a, b]));

/** Os pares que se atravessam além do engaste declarado, com o volume comum em mm³. */
export function atravessados(corpos) {
  return comManifolds(corpos, (m) => pares(Object.keys(m).sort()).flatMap(([a, b]) => {
    const comum = m[a].intersect(m[b]);
    const v = comum.volume();
    comum.delete();
    const cabe = (ENGASTES[`${a}+${b}`] ?? 0) * Math.min(m[a].volume(), m[b].volume());
    return v > Math.max(SEM_VOLUME, cabe) ? [{ par: `${a}+${b}`, volume: Math.round(v) }] : [];
  }));
}
/** Os corpos que não se apoiam: os que nenhuma cadeia de contatos liga à carroceria. */
export function soltos(corpos) {
  return comManifolds(corpos, (m) => {
    const toca = (a, b) => m[a].minGap(m[b], 2 * CONTATO) <= CONTATO;
    const presos = ['carroceria'];
    let livres = Object.keys(m).filter((n) => n !== 'carroceria');
    for (let k = 0; k < presos.length; k += 1) {
      const novos = livres.filter((n) => toca(presos[k], n));
      presos.push(...novos);
      livres = livres.filter((n) => !novos.includes(n));
    }
    return livres;
  });
}

/* onde a reta de `de` na direção `dir` cruza a malha, do mais perto ao mais longe */
function cruzamentos({ vertices, triangulos }, de, dir) {
  const menos = (p, q) => p.map((v, i) => v - q[i]);
  const vet = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const esc = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
  return triangulos.flatMap((t) => {
    const [a, b, c] = t.map((k) => vertices[k]);
    const [e1, e2] = [menos(b, a), menos(c, a)];
    const h = vet(dir, e2);
    const det = esc(e1, h);
    if (Math.abs(det) < 1e-9) return [];
    const s = menos(de, a);
    const u = esc(s, h) / det;
    const q = vet(s, e1);
    const v = esc(dir, q) / det;
    const d = esc(e2, q) / det;
    return u >= 0 && v >= 0 && u + v <= 1 && d > 0 ? [d] : [];
  }).sort((p, q) => p - q);
}
const caixa = (vertices, i) => [Math.min(...vertices.map((v) => v[i])), Math.max(...vertices.map((v) => v[i]))];

/** O volante: o lado do carro (`x` do centro), o diâmetro do aro, os vãos que o atravessam (três raios, três vãos), a folga do aro ao
    encosto do motorista, na horizontal e na altura do miolo, e a do aro ao assento, para baixo. */
export function medirVolante({ volante, bancoEsq }) {
  const [x0, x1] = caixa(volante.vertices, 0);
  const x = (x0 + x1) / 2;
  const doAro = volante.vertices.filter((v) => Math.abs(v[0] - x0) < 0.6 * (x1 - x0));
  const alto = caixa(volante.vertices, 1)[1];
  const noAlto = volante.vertices.filter((v) => alto - v[1] < 1);
  const baixo = Math.min(...doAro.map((v) => v[1]));
  const noPe = volante.vertices.filter((v) => v[1] - baixo < 40 && v[1] < alto - 200);
  const zDeTras = Math.min(...noPe.map((v) => v[2]));
  const vaos = comManifolds({ volante }, (m) => m.volante.genus());
  const meio = [x + 1, (alto + baixo) / 2, Math.min(...noAlto.map((v) => v[2]))];
  return {
    x, vaos, diametro: x1 - x0,
    folgaAoEncosto: (cruzamentos(bancoEsq, meio, [0, 0, -1])[0] ?? Infinity) - (meio[2] - zDeTras),
    folgaAoAssento: cruzamentos(bancoEsq, [x + 1, baixo, zDeTras], [0, -1, 0])[0] ?? Infinity,
  };
}
/** A largura da coluna do para-brisa no lado, na horizontal, a um quarto e a três quartos da altura dela, pela malha da carroceria: iguais a
    menos do afinamento do desenho (85 no pé e 75 no alto), as bordas são paralelas. */
export function colunaDoParaBrisa({ carroceria }, M) {
  return [0.25, 0.75].map((t) => {
    const y = M.borda + t * (M.alto - M.borda);
    /* o plano de lado, 12 mm para dentro da face de fora da coluna na altura */
    const naAltura = carroceria.triangulos.flatMap((tri) => {
      const pts = tri.map((k) => carroceria.vertices[k]);
      return pts.flatMap((p, i) => { const q = pts[(i + 1) % 3]; return (p[1] - y) * (q[1] - y) < 0 ? [p.map((v, e) => v + ((q[e] - v) * (y - p[1])) / (q[1] - p[1]))] : []; });
    });
    const fora = Math.max(...naAltura.map((p) => p[0]));
    const zs = cruzamentos(carroceria, [fora - 12, y, M.zPB + 1000], [0, 0, -1]);
    return zs[1] - zs[0];
  });
}
/** Os corpos dos bancos que saem do vão: para o lado, abaixo do piso ou além das paredes da frente e de trás. */
export function foraDoVao(bancos, M) {
  return Object.entries(bancos).filter(([, { vertices }]) => vertices.some(([x, y, z]) => Math.abs(x) > M.x + 0.01 || y < M.piso - 0.01 || z > M.zFrente || M.zPB - z > M.paredeDeTras(y) + 0.1)).map(([nome]) => nome);
}
/** A altura do assento, no meio de cada banco da frente, acima do piso. */
export const alturaDoAssento = (banco, M) => {
  const [x0, x1] = caixa(banco.vertices, 0);
  return M.borda - (cruzamentos(banco, [(x0 + x1) / 2 + 1, M.borda, M.zPB - 700], [0, -1, 0])[0] ?? Infinity) - M.piso;
};
/** As posições do carro, em mm atrás da ponta da lataria (as alturas, `y`, do chão), com os nomes da tabela do desenho. */
export function posicoesDaCabine(s) {
  const { A, basePB, portas: { dianteira }, daFrente, cabineAberta: M } = s.esqueleto;
  const z0 = daFrente.nariz[0];
  const alto = s.carroceria.vertices.filter((v) => v[1] > M.alto - 1);
  const de = {
    rodaDaFrente: A.zD, rodaDeTras: A.zT, peDoParaBrisa: basePB[0], altoDoParaBrisa: caixa(alto, 2)[1], fimDaPorta: dianteira.at(-1)[0], encosto: M.zPB - CABINE.encosto,
    ...(M.atras ? { encostoDeTras: M.zPB - M.paredeDeTras(M.assento) + CABINE.grossura } : {}), fimDoVao: M.zFim,
    ...(s.capota ? { comecoDaCapota: caixa(s.capota.capota.vertices, 2)[1], fimDaCapota: caixa(s.capota.capota.vertices, 2)[0] } : {}),
    ...(s.barra ? { barra: caixa(s.barra.barra.vertices, 2)[1] } : {}),
  };
  return { ...Object.fromEntries(Object.entries(de).map(([nome, z]) => [nome, z0 - z])), yCintura: A.yCintura, ySoleira: A.ySoleira, yNariz: daFrente.nariz[1], yAlto: caixa(alto, 1)[1] };
}
/** Os triângulos do carro por fora (`carro`) e os da cabine aberta (`cabine`: o interior, a barra e a capota), que somam o total. */
export function triangulosDaCabine(s) {
  const cabine = PARTES_DA_CABINE.flatMap((parte) => Object.values(s[parte] ?? {})).reduce((n, c) => n + c.numeroDeTriangulos, 0);
  return { carro: s.numeroDeTriangulos - cabine, cabine };
}
/** Os laços da sombra de frente da carroceria: um no carro fechado, e dois na cabine aberta, em que a abertura do para-brisa atravessa a moldura. */
export const lacosDaFrente = (s) => (s.esqueleto.cabineAberta ? 2 : 1);
