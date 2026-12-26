/* esqueleto.js — o que os formatos pedem do `modelar.esqueleto@1`: o sha256 dele e o eixo de cada osso. */
import { sha256Hex } from '../nucleo/sha256.js';
import { cruz, escalar, menos, soma, tamanho, unitario, vezes } from '../../modulos/movimento/src/vetor.js';

/* as chaves em ordem, para o mesmo esqueleto dar o mesmo texto */
const emOrdem = (v) => (Array.isArray(v) ? `[${v.map(emOrdem).join(',')}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${emOrdem(v[k])}`).join(',')}}` : JSON.stringify(v));
export const sha256DoEsqueleto = (esqueleto) => `sha256:${sha256Hex(emOrdem(esqueleto))}`;

const emMm = (p) => p.map((x) => x * 1000);
/* o osso que continua a cadeia: o filho do mesmo lado, sem contar o auxiliar */
const seguinte = (ossos, o) => ossos.find((f) => f.pai === o.nome && !f.auxiliar && Boolean(f.par) === Boolean(o.par));
/**
 * O eixo de um osso em milímetro, `{ de, ate }`: do pivô dele ao pivô do osso que continua a cadeia. Na ponta da cadeia vai até o ponto `ponta` do apoio do
 * osso; sem ele, segue o pai, com o mesmo comprimento. `em` de um lugar é a fração deste trecho.
 */
export function eixoDoOsso(esqueleto, nome) {
  const { ossos } = esqueleto; const o = ossos.find((q) => q.nome === nome); if (!o) return null;
  const de = emMm(o.pivo); const filho = seguinte(ossos, o); if (filho) return { de, ate: emMm(filho.pivo) };
  const ponta = esqueleto.apoios?.[nome]?.pontos?.ponta; if (ponta) return { de, ate: emMm(ponta) };
  const pai = ossos.find((q) => q.nome === o.pai); return { de, ate: soma(de, menos(de, emMm(pai.pivo))) };
}
const perpendicularA = (v, d) => menos(v, vezes(d, escalar(v, d)));
/**
 * As três direções em volta de um osso: `eixo`; `frente`, o +z do modelo tirada a parte ao longo do eixo (no osso que aponta para a frente, o +y); e `lado`,
 * para fora do corpo nos ossos com par e para a esquerda da pessoa nos do meio.
 */
export function direcoesDoOsso(esqueleto, nome) {
  const e = eixoDoOsso(esqueleto, nome); if (!e) return null;
  const eixo = unitario(menos(e.ate, e.de));
  const frente = unitario(perpendicularA(Math.abs(eixo[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1], eixo));
  const fora = [nome.endsWith('.D') ? -1 : 1, 0, 0];
  let lado = perpendicularA(perpendicularA(fora, eixo), frente);
  if (tamanho(lado) < 0.3) lado = cruz(eixo, frente);
  return { ...e, eixo, frente, lado: unitario(lado) };
}
