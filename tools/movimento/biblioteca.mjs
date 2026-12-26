/* biblioteca.mjs — resolve e mede os movimentos de `procedural/movimentos/`, para a linha de comando, a tira e a página. */
import { medirClipe, resolverMovimento, varrerMistura } from '../../modulos/movimento/src/index.js';
import { hashDoClipe } from '../../modulos/movimento/src/hash.js';
import { ESQUELETOS, EXCECOES, GRUPOS, MOVIMENTOS, VIZINHAS, VOLUMES } from '../../procedural/movimentos/index.js';

/* `nomes` aceita o grupo (`golpe`) ou a variante (`golpe-b`); vazio quer dizer todos. */
export function escolher(nomes = []) {
  const todas = GRUPOS.flatMap((g) => g.variantes.map((v) => ({ grupo: g, ...v })));
  const conhecidos = [...new Set([...GRUPOS.map((g) => g.id), ...MOVIMENTOS.map((m) => m.id)])];
  for (const n of nomes) if (!conhecidos.includes(n)) throw new Error(`movimento "${n}" não existe; existem: ${conhecidos.join(', ')}`);
  return nomes.length ? todas.filter((v) => nomes.includes(v.grupo.id) || nomes.includes(v.movimento.id)) : todas;
}

export function resolver(escolhidas) {
  return escolhidas.map((v) => {
    const esqueleto = ESQUELETOS.find((e) => e.id === v.grupo.esqueleto);
    const { clipe, alcance } = resolverMovimento(esqueleto, v.movimento, { movimentos: MOVIMENTOS });
    return { ...v, esqueleto, clipe, alcance, sha256: hashDoClipe(clipe) };
  });
}

export const medir = (r) => medirClipe(r.esqueleto, r.clipe, {
  velocidadeAlvo: r.grupo.velocidadeAlvo ?? undefined, volumes: VOLUMES[r.esqueleto.id], excecoes: EXCECOES[r.clipe.id],
});

/* Toda variante de uma velocidade contra toda variante da vizinha, porque a pessoa aprovou todas e o jogo sorteia, em cada peso por que a troca passa. */
export function medirVizinhas(resolvidas) {
  return VIZINHAS.flatMap(([a, b]) => {
    const de = (g) => resolvidas.filter((r) => r.grupo.id === g);
    return de(a).flatMap((x) => de(b).map((y) => varrerMistura(x.esqueleto, x.clipe, y.clipe)));
  });
}
