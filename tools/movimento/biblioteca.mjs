/* biblioteca.mjs — resolve e mede os movimentos de `procedural/movimentos/`, para a linha de comando, a tira e a página. */
import { readFileSync } from 'node:fs';
import { ajustarClipe, ajustarMovimento, conferirAnatomia, medirClipe, resolverMovimento, varrerMistura } from '../../modulos/movimento/src/index.js';
import { hashDoClipe } from '../../modulos/movimento/src/hash.js';
import { ANATOMIA_HUMANOIDE } from '../../procedural/movimentos/anatomia.js';
import { ESQUELETOS, EXCECOES, GRUPOS, MOVIMENTOS, VIZINHAS, VOLUMES } from '../../procedural/movimentos/index.js';

/* `nomes` aceita o grupo (`golpe`) ou a variante (`golpe-b`); vazio quer dizer todos. */
export function escolher(nomes = []) {
  const todas = GRUPOS.flatMap((g) => g.variantes.map((v) => ({ grupo: g, ...v })));
  const conhecidos = [...new Set([...GRUPOS.map((g) => g.id), ...MOVIMENTOS.map((m) => m.id)])];
  for (const n of nomes) if (!conhecidos.includes(n)) throw new Error(`movimento "${n}" não existe; existem: ${conhecidos.join(', ')}`);
  return nomes.length ? todas.filter((v) => nomes.includes(v.grupo.id) || nomes.includes(v.movimento.id)) : todas;
}

/* `ajustes.json`: o que a pessoa já adotou vale em tudo; o candidato, só quando pedido. */
export const lerAjustes = () => JSON.parse(readFileSync(new URL('../../procedural/movimentos/ajustes.json', import.meta.url), 'utf8'));

/* Com `candidatos`, o clipe que tem candidato sai com ele. */
export function resolver(escolhidas, { candidatos = false, ajustes = lerAjustes() } = {}) {
  return escolhidas.map((v) => {
    const esqueleto = ESQUELETOS.find((e) => e.id === v.grupo.esqueleto);
    const { id } = v.movimento, { poses, ...doClipe } = (candidatos ? ajustes.candidatos[id] : undefined) ?? ajustes.adotados[id] ?? {};
    const r = resolverMovimento(esqueleto, ajustarMovimento(v.movimento, poses, esqueleto), { movimentos: MOVIMENTOS });
    const clipe = ajustarClipe(r.clipe, Object.keys(doClipe).length ? doClipe : undefined, esqueleto);
    return { ...v, esqueleto, clipe, alcance: r.alcance, sha256: hashDoClipe(clipe) };
  });
}

export const medir = (r) => medirClipe(r.esqueleto, r.clipe, {
  velocidadeAlvo: r.grupo.velocidadeAlvo ?? undefined, volumes: VOLUMES[r.esqueleto.id], excecoes: EXCECOES[r.clipe.id],
});

/* A anatomia do clipe, só para o esqueleto que tem tabela. O grupo sem `carater: 'zumbi'` é de pessoa viva. */
const ANATOMIAS = [ANATOMIA_HUMANOIDE];
export const conferirCorpo = (r) => {
  const tabela = ANATOMIAS.find((t) => t.esqueleto === r.esqueleto.id);
  return tabela ? { id: r.clipe.id, viva: r.grupo.carater !== 'zumbi', ...conferirAnatomia(r.esqueleto, tabela, r.clipe, { viva: r.grupo.carater !== 'zumbi' }) } : null;
};

/* O que impede a aprovação: a medida de movimento e a anatomia, que só recusa em pessoa viva. `aprovar` e `trocar` passam por aqui. */
export function exigirSemRecusa(resolvidas) {
  const recusadas = [...resolvidas.map(medir), ...resolvidas.map(conferirCorpo).filter(Boolean)].filter((m) => m.recusas.length);
  if (recusadas.length) throw new Error(`${recusadas.map((m) => `${m.id} (${m.recusas.join(', ')})`).join('; ')}: a medida recusa, e o que ela recusa não se aprova`);
}

/* Toda variante de uma velocidade contra toda variante da vizinha, porque a pessoa aprovou todas e o jogo sorteia, em cada peso por que a troca passa. */
export function medirVizinhas(resolvidas) {
  return VIZINHAS.flatMap(([a, b]) => {
    const de = (g) => resolvidas.filter((r) => r.grupo.id === g);
    return de(a).flatMap((x) => de(b).map((y) => varrerMistura(x.esqueleto, x.clipe, y.clipe)));
  });
}
