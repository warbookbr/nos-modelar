/* esqueleto.js — o que os formatos pedem do `modelar.esqueleto@1`: o sha256 dele, as direções em volta de um trecho declarado e que ossos são de cada membro.
 *
 * O trecho de cada osso, `{ de, ate, frente }` em milímetro, vem declarado na superfície e não é deduzido dos filhos: mandíbula, polegar ou vértebra a mais no
 * esqueleto não mudam o eixo dos outros. A regra das três direções é uma só, sem limiar:
 *   eixo   de `de` para `ate`
 *   frente o declarado, perpendicular ao eixo
 *   lado   frente × eixo no osso `.E`; eixo × frente no osso `.D` e no do meio
 * Ela é contínua em qualquer ângulo, porque acompanha a `frente` declarada, e o `.D` é o espelho do `.E`. No membro pendurado o lado é o de fora (no braço
 * levantado até a horizontal, o de cima) e no osso do meio que sobe é a esquerda da pessoa. */
import { sha256Hex } from '../nucleo/sha256.js';
import { cruz, menos, unitario } from '../../modulos/movimento/src/vetor.js';

/* as chaves em ordem, para o mesmo esqueleto dar o mesmo texto */
const emOrdem = (v) => (Array.isArray(v) ? `[${v.map(emOrdem).join(',')}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${emOrdem(v[k])}`).join(',')}}` : JSON.stringify(v));
const guardados = new WeakMap();
export function sha256DoEsqueleto(esqueleto) {
  if (!guardados.has(esqueleto)) guardados.set(esqueleto, `sha256:${sha256Hex(emOrdem(esqueleto))}`);
  return guardados.get(esqueleto);
}

export const ladoDoOsso = (nome) => (/\.([ED])$/.exec(nome)?.[1] ?? null);

/** `{ de, ate, eixo, frente, lado }` do trecho declarado do osso `nome`. */
export function direcoesDoTrecho(nome, { de, ate, frente }) {
  const eixo = unitario(menos(ate, de)); const f = unitario(frente);
  return { de, ate, eixo, frente: f, lado: unitario(ladoDoOsso(nome) === 'E' ? cruz(f, eixo) : cruz(eixo, f)) };
}

/**
 * Os ossos do membro de um osso. No osso com par, a cadeia do mesmo lado que o contém, com os auxiliares (o braço inteiro, a perna inteira); no osso do meio,
 * todos os do meio (bacia, coluna, pescoço e cabeça).
 */
export function membroDoOsso(esqueleto, nome) {
  const { ossos } = esqueleto; const lado = ladoDoOsso(nome);
  if (!lado) return new Set(ossos.filter((o) => !ladoDoOsso(o.nome)).map((o) => o.nome));
  const por = new Map(ossos.map((o) => [o.nome, o]));
  let raiz = por.get(nome); while (raiz.pai && ladoDoOsso(raiz.pai) === lado) raiz = por.get(raiz.pai);
  const membro = new Set([raiz.nome]);
  for (let antes = 0; antes !== membro.size;) { antes = membro.size; for (const o of ossos) if (membro.has(o.pai) && ladoDoOsso(o.nome) === lado) membro.add(o.nome); }
  return membro;
}
