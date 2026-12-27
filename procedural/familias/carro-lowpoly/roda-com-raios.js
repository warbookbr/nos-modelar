/* roda-com-raios.js — a roda do carro detalhado: o pneu da roda com calota (`PERFIL_DA_RODA`, roda.js), a borda do aro, a parede escura dele
   até o fundo, cinco raios que afinam para fora e o cubo. Sai em três sólidos, que a lataria do carro junta num só (`unir`, solido.js), e
   cada face leva o nome do material dela: `pneu`, `aro` ou `fundo`.

   O pneu tem os lados do pedido, e o aro tem 15, três por raio, para a ponta de cada raio cair inteira num lado dele; a troca de um para o
   outro fica no flanco, que é plano, e não aparece. Os raios e o miolo são um contorno só, apoiado no fundo: com cinco barras soltas dele, a
   roda do desenho tinha 398 triângulos. As medidas são razões do raio e da meia largura do pneu. Função pura e determinística. */
import { barraDeSecoes } from './interior.js';
import { PERFIL_DA_RODA, poligonoDaRoda } from './roda.js';

const RAIOS = 5;
const LADOS_DO_ARO = 3 * RAIOS;
/* o fundo e a parede do aro, e os raios: a meia largura no miolo e na ponta, até onde a ponta entra na parede, quanto afinam para fora, e as alturas em x */
const FUNDO = { x: 0.25, r: 0.54 };
const PAREDE = { x: 0.84, r: 0.57 };
const RAIO = { de: 0.08, ate: 0.56, entra: 0.58, meia: [0.085, 0.11], frente: 0.78, afina: 0.75 };
const CUBO = { x: 0.86, atras: 0.17, frente: 0.15, base: 0.2, lados: 2 * RAIOS };
const naMedida = ([a, b], t) => a + (b - a) * t;

/** Os sólidos da roda, em mm: `centro` é o do pneu, `sx`, o lado do carro, `raio` e `meiaLargura`, os do pneu, e `lados`, os do polígono dele. */
export function rodaComRaios({ centro: [xc, yc, zc], sx, raio: R, meiaLargura, lados: n }) {
  const noX = (x) => xc + sx * x * meiaLargura;
  const doPerfil = (nome) => PERFIL_DA_RODA.find(({ face }) => face === nome);
  const [banda, chanfro, flanco, borda] = ['banda', 'chanfro', 'flanco', 'bordaDoAro'].map(doPerfil);
  /* um lado do aro fica de frente para cada raio, e o primeiro raio aponta para cima */
  const anelDoAro = (r) => Array.from({ length: LADOS_DO_ARO }, (_, i) => { const a = Math.PI / 2 + (2 * Math.PI * (i + 0.5)) / LADOS_DO_ARO; return [zc + r * R * Math.cos(a), yc + r * R * Math.sin(a)]; });
  const aneis = [
    ...[banda, chanfro, flanco].map(({ x, r }) => ({ x, pts: poligonoDaRoda([zc, yc], r * R, n) })),
    ...[borda, PAREDE, FUNDO].map(({ x, r }) => ({ x, pts: anelDoAro(r) })),
  ];
  const vertices = [];
  const inicio = aneis.map(({ x, pts }) => { const k = vertices.length; vertices.push(...pts.map(([z, y]) => [noX(x), y, z])); return k; });
  const triangulos = [];
  const faces = [];
  const faceDoTriangulo = [];
  const face = (nome, tris) => { for (const t of tris) { triangulos.push(t); faceDoTriangulo.push(faces.length); } faces.push({ nomes: [nome] }); };
  const leque = (k, lados) => Array.from({ length: lados - 2 }, (_, i) => [k, k + i + 1, k + i + 2]);
  const anel = (k, lados, nome) => { for (let i = 0; i < lados; i += 1) { const j = (i + 1) % lados; const [a, b] = [inicio[k], inicio[k + 1]]; face(nome, [[a + i, b + i, b + j], [a + i, b + j, a + j]]); } };
  face('pneu', leque(inicio[0], n));
  anel(0, n, 'pneu');
  anel(1, n, 'pneu');
  /* o flanco, plano, entre o pneu e o aro: em cada passo avança o anel cujo próximo vértice vem antes na volta */
  {
    const angulo = ([z, y]) => (Math.atan2(y - yc, z - zc) + 2 * Math.PI) % (2 * Math.PI);
    const volta = (k) => aneis[k].pts.map((q, i) => ({ i: inicio[k] + i, a: angulo(q) })).sort((p, q) => p.a - q.a);
    const [fora, dentro] = [volta(2), volta(3)];
    const tris = [];
    for (let i = 0, j = 0; i < fora.length || j < dentro.length;) {
      const [f, d] = [fora[i % fora.length], dentro[j % dentro.length]];
      const proximo = (lista, k) => lista[(k + 1) % lista.length].a + (k + 1 >= lista.length ? 2 * Math.PI : 0);
      if (j >= dentro.length || (i < fora.length && proximo(fora, i) <= proximo(dentro, j))) { tris.push([f.i, d.i, fora[(i + 1) % fora.length].i]); i += 1; } else { tris.push([f.i, d.i, dentro[(j + 1) % dentro.length].i]); j += 1; }
    }
    face('pneu', tris);
  }
  anel(3, LADOS_DO_ARO, 'aro');
  anel(4, LADOS_DO_ARO, 'fundo');
  face('fundo', leque(inicio[5], LADOS_DO_ARO).map(([a, b, c]) => [a, c, b]));
  const casca = { vertices, triangulos: sx > 0 ? triangulos : triangulos.map(([a, b, c]) => [a, c, b]), faces, faceDoTriangulo };

  const noGiro = (g, r, l, x) => [noX(x), yc + R * (r * Math.sin(g) + l * Math.cos(g)), zc + R * (r * Math.cos(g) - l * Math.sin(g))];
  /* o contorno dos cinco raios com o miolo, numa altura: a cada raio, o canto com o miolo, a ponta e o canto do outro lado */
  const estrela = (x) => {
    const t = (x - CUBO.base) / (RAIO.frente - CUBO.base);
    const meia = (r) => naMedida(RAIO.meia, (r - RAIO.de) / (RAIO.ate - RAIO.de)) * naMedida([1, RAIO.afina], t);
    /* o lado do cubo de frente para o vão, e onde a borda do raio o cruza */
    const cubo = naMedida([CUBO.atras, CUBO.frente], (x - CUBO.base) / (CUBO.x - CUBO.base)) * Math.cos(Math.PI / CUBO.lados);
    const [c, s] = [Math.cos(Math.PI / RAIOS), Math.sin(Math.PI / RAIOS)];
    const inclina = (meia(RAIO.ate) - meia(RAIO.de)) / (RAIO.ate - RAIO.de);
    const rCanto = (cubo - (meia(RAIO.de) - inclina * RAIO.de) * s) / (c + inclina * s);
    return Array.from({ length: RAIOS }, (_, k) => {
      const g = Math.PI / 2 + (2 * Math.PI * k) / RAIOS;
      return [[rCanto, -1], [RAIO.entra, -1], [RAIO.entra, 1], [rCanto, 1]].map(([r, lado]) => noGiro(g, r, lado * meia(r), x));
    }).flat();
  };
  const poligono = (r, x) => Array.from({ length: CUBO.lados }, (_, i) => noGiro(Math.PI / 2 + (Math.PI * (i + 0.5)) / RAIOS, r, 0, x));
  const doAro = (s) => ({ ...s, faces: s.faces.map(() => ({ nomes: ['aro'] })) });
  return [casca, doAro(barraDeSecoes('raios', [estrela(FUNDO.x), estrela(RAIO.frente)])), doAro(barraDeSecoes('cubo', [poligono(naMedida([CUBO.atras, CUBO.frente], (RAIO.frente - CUBO.base) / (CUBO.x - CUBO.base)), RAIO.frente), poligono(CUBO.frente, CUBO.x)]))];
}
