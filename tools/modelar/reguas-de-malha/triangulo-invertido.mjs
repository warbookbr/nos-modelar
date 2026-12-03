/* triangulo-invertido.mjs — régua de malha: a face que sai da triangulação com um triângulo de giro contrário ao dela (fatia 4 do plano "gaiola rala na origem").

   O leque do canto 0 de uma face côncava pode pôr um triângulo fora do polígono: o triângulo gira ao contrário da normal de Newell da face e a
   superfície desenhada cobre um pedaço que não é dela. A régua triangula cada face de quatro ou mais cantos com `triangularFace`, a função que o
   adaptador, o OBJ e o exportador CAD usam, e conta a face que tem ao menos um triângulo com área assinada abaixo de -1e-9 vezes o quadrado da maior aresta da face
   (sobre a normal de Newell; a escala da aresta, e não a da área, porque a face fina e comprida tem área pequena para o tamanho dela). Devolve, por face, os triângulos invertidos e a área que eles põem fora (m²). `triangular` troca a triangulação, para
   o teste do defeito plantado. A face cuja volta cruza a si mesma não tem triangulação certa: sai em `cruzadas` (aviso, fora de `total`). A face sem normal (área nula) não entra: é caso da régua de face degenerada. Lê só `neutro.V` e `neutro.F`. */
import { triangularFace } from '../../../procedural/nucleo/triangulacao-face.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export const TOLERANCIA_RELATIVA = 1e-9;

/* O polígono que cruza a si mesmo (a gravata) não tem triangulação que gire com ele em toda parte: o triângulo invertido ali não é defeito da
   triangulação, é da face. A projeção no plano de Newell testa se duas arestas que não se tocam se cruzam de fato (cruzamento próprio, nos dois sentidos). */
function seCruza(pts, N) {
  const eixo = [0, 1, 2].reduce((m, k) => (Math.abs(N[k]) > Math.abs(N[m]) ? k : m), 0);
  const [a, b] = [[1, 2], [0, 2], [0, 1]][eixo];
  const q = pts.map((p) => [p[a], p[b]]);
  const lado = (p, r, t) => (r[0] - p[0]) * (t[1] - p[1]) - (r[1] - p[1]) * (t[0] - p[0]);
  const n = q.length;
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue;
    const [p1, p2, p3, p4] = [q[i], q[(i + 1) % n], q[j], q[(j + 1) % n]];
    if (lado(p1, p2, p3) * lado(p1, p2, p4) < 0 && lado(p3, p4, p1) * lado(p3, p4, p2) < 0) return true;
  }
  return false;
}

/** { total, areaForaM2, faces, cruzadas }: `faces` e `total` são as faces com triângulo invertido que uma triangulação certa evitaria ({ id, parte, cantos, invertidos, areaForaM2 }); `cruzadas` são as de volta que se cruza. */
export function medirTrianguloInvertido(neutro, { triangular = triangularFace } = {}) {
  const faces = [], cruzadas = [];
  let areaFora = 0;
  for (const f of neutro.F.values()) {
    if (!Array.isArray(f.vs) || f.vs.length < 4) continue;
    const pts = f.vs.map((v) => neutro.V.get(v));
    if (pts.some((p) => !p)) continue;
    let N = [0, 0, 0];
    for (let i = 0; i < pts.length; i++) { const c = cruz(pts[i], pts[(i + 1) % pts.length]); N = [N[0] + c[0], N[1] + c[1], N[2] + c[2]]; }
    const dobro = Math.hypot(...N);
    if (!(dobro > 0)) continue;
    let maior = 0;
    for (let i = 0; i < pts.length; i++) maior = Math.max(maior, Math.hypot(...sub(pts[(i + 1) % pts.length], pts[i])));
    let invertidos = 0, fora = 0;
    for (const [i, j, k] of triangular(pts)) {
      const area = dot(cruz(sub(pts[j], pts[i]), sub(pts[k], pts[i])), N) / dobro / 2;
      if (area < -TOLERANCIA_RELATIVA * maior * maior) { invertidos++; fora += -area; }
    }
    if (!invertidos) continue;
    const achado = { id: f.id, parte: f.parte ?? null, cantos: pts.length, invertidos, areaForaM2: fora };
    if (seCruza(pts, N)) { cruzadas.push(achado); continue; }
    faces.push(achado); areaFora += fora;
  }
  return { total: faces.length, areaForaM2: areaFora, faces, cruzadas };
}
