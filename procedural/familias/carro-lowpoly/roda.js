/* roda.js — a roda da família `carro-lowpoly` com o aro (a escolha `aro` na `calota`), a terceira das opções desenhadas na pasta da
   picape (docs/modelar/banco-de-provas/picape-lowpoly-2026-12-24/roda-opcoes.png), escolhida pela pessoa em 2026-12-24.

   É um sólido só por roda, de revolução em torno do eixo dela, com `ladosDoPneu` lados e um vértice no chão: o pneu com a quina de fora
   chanfrada, a borda inclinada do aro, a calota afundada e o miolo no centro. O lado de dentro é plano. As faces do aro (a borda, a
   calota e o miolo) levam o material delas por seleção (`arosDasRodas`, em index.js), como os bolsões na lataria: com o aro em peça à
   parte, as faces do encaixe dobravam os triângulos da roda, de 164 a 232.

   `PERFIL_DA_RODA` é o do desenho, com o pneu de raio 305 e largura 200, em razão: x da meia largura do pneu, para fora, e o raio do
   raio do pneu. Cada anel dá o nome da face que vai dele ao seguinte. */
export const PERFIL_DA_RODA = Object.freeze([
  { x: -1, r: 1, face: 'banda' },
  { x: 0.76, r: 1, face: 'chanfro' },
  { x: 1, r: 278 / 305, face: 'flanco' },
  { x: 1, r: 188 / 305, face: 'bordaDoAro' },
  { x: 0.66, r: 164 / 305, face: 'calota' },
  { x: 0.66, r: 62 / 305, face: 'ladoDoMiolo' },
  { x: 0.88, r: 46 / 305, face: 'tampaDoMiolo' },
].map(Object.freeze));
/** O raio do aro, onde o flanco do pneu acaba, em razão do raio do pneu, e as faces dele. */
export const RAIO_DO_ARO = PERFIL_DA_RODA.find(({ face }) => face === 'bordaDoAro').r;
export const FACES_DO_ARO = Object.freeze(['bordaDoAro', 'calota', 'ladoDoMiolo', 'tampaDoMiolo']);

/** Um polígono de `n` lados e raio `r` em [z, y], com um vértice embaixo, do centro [zc, yc]. */
export const poligonoDaRoda = ([zc, yc], r, n) => Array.from({ length: n }, (_, i) => {
  const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
  return [zc + r * Math.cos(a), yc + r * Math.sin(a)];
});

/** O sólido da roda com o aro, em mm, como os do ajudante das vistas (`{ vertices, triangulos, faces, faceDoTriangulo }`): `centro` é o do
    pneu, `sx` o lado do carro, `raio` e `meiaLargura` os do pneu e `lados` os do polígono. */
export function rodaComAro({ centro: [xc, yc, zc], sx, raio, meiaLargura, lados: n }) {
  const vertices = PERFIL_DA_RODA.flatMap(({ x, r }) => poligonoDaRoda([zc, yc], r * raio, n).map(([z, y]) => [xc + sx * x * meiaLargura, y, z]));
  const triangulos = [];
  const faces = [];
  const faceDoTriangulo = [];
  const face = (nome, tris) => {
    /* o lado direito é o espelho do esquerdo, com a volta dos triângulos trocada */
    for (const [a, b, c] of tris) { triangulos.push(sx > 0 ? [a, b, c] : [a, c, b]); faceDoTriangulo.push(faces.length); }
    faces.push({ nomes: [nome] });
  };
  const leque = (base) => Array.from({ length: n - 2 }, (_, i) => [base, base + i + 1, base + i + 2]);
  face('dentro', leque(0));
  PERFIL_DA_RODA.slice(0, -1).forEach(({ x, face: nome }, k) => {
    const [a, b] = [k * n, (k + 1) * n];
    const lado = (i) => { const j = (i + 1) % n; return [[a + i, b + i, b + j], [a + i, b + j, a + j]]; };
    /* o anel num plano só (o flanco e a calota) é uma face; o inclinado, uma por lado */
    if (x === PERFIL_DA_RODA[k + 1].x) face(nome, Array.from({ length: n }, (_, i) => lado(i)).flat());
    else for (let i = 0; i < n; i += 1) face(nome, lado(i));
  });
  face(PERFIL_DA_RODA.at(-1).face, leque((PERFIL_DA_RODA.length - 1) * n).map(([a, b, c]) => [a, c, b]));
  return { vertices, triangulos, faces, faceDoTriangulo };
}
