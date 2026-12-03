/* triangular-certo.mjs — a triangulação que as medidas desta pasta usam para dizer qual é a superfície de uma face.
 * A `triangularFace` do núcleo aceita o leque do canto 0 sem conferir o giro, e parte a face côncava com um triângulo virado (44 faces do furgão de hoje,
 * `triangulacao.mjs`). Medir com ela mistura o defeito do desenho com o desvio da forma. Aqui a face fica com a triangulação do núcleo quando ela serve
 * (todo triângulo com área positiva sobre a normal de Newell da face) e, quando não serve, com o corte de orelhas da chapa plana. */
import { triangularFace } from '../../../../../procedural/nucleo/triangulacao-face.js';
import { triangularSemAlinhados, normalDeNewell } from '../../chapa-plana-2026-11-30/juntar-coplanares.mjs';
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function serve(pts, tri) {
  const N = normalDeNewell(pts); const dobro = Math.hypot(...N); if (!(dobro > 0) || !tri) return false;
  let maior = 0; for (let k = 0; k < pts.length; k++) maior = Math.max(maior, Math.hypot(...sub(pts[(k + 1) % pts.length], pts[k])));
  for (const [a, b, c] of tri) if (!(dot(cruz(sub(pts[b], pts[a]), sub(pts[c], pts[a])), N) / dobro > 1e-12 * maior * maior)) return false;
  return true;
}
export const contas = { doNucleo: 0, porOrelhas: 0, semSaida: 0 };
/** `modo`: 'certo' (padrão) ou 'nucleo' (a `triangularFace` como está, para mostrar o que o adaptador e a exportação desenham). */
export function triangularCerto(pts, modo = 'certo') {
  if (pts.length === 3) return [[0, 1, 2]];
  const doNucleo = triangularFace(pts);
  if (modo === 'nucleo' || serve(pts, doNucleo)) { contas.doNucleo++; return doNucleo; }
  const orelhas = triangularSemAlinhados(pts);
  if (orelhas) { contas.porOrelhas++; return orelhas; }
  contas.semSaida++; return doNucleo;
}
