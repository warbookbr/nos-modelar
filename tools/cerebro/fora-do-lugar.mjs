/* fora-do-lugar.mjs — o que uma ferramenta que grava faz quando a peça não está no lugar do mapa a que a gravação pertence.
 *
 * `exigirLugar` recusa, dizendo o lugar da peça e o fato que falta; `avisoDoLugar` devolve o aviso, e a ferramenta segue. A tabela de quem recusa e
 * de quem avisa, com o motivo, é `docs/modelar/cerebro/o-que-grava.md`. Três casos nunca recusam: a peça fora do acervo, que não tem lugar; a de
 * antes do mapa, que já tem rodada e não tem o aceite do alinhamento; e a peça de `partes/` que a montagem não cita, que o mapa deixa de fora.
 * O registro da rodada (`daRodada`) também não recusa a receita declarada sem rodada, nem a que ainda espera o julgamento quando um ajuste da
 * pessoa chega antes do veredito. */
import { existsSync, readdirSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const PECAS = join(REPO, 'procedural/pecas');

/** O objeto do acervo a que um arquivo pertence, ou null: `procedural/pecas/<peça>/referencias/lateral.regioes.json` é de `<peça>`. */
export function pecaDoArquivo(arquivo) {
  const [peca, ...resto] = relative(PECAS, resolve(arquivo)).split(sep);
  return resto.length && peca !== '..' ? peca : null;
}

const temRodada = (ref) => {
  const [peca, parte] = ref.split('/');
  const pasta = join(PECAS, peca, ...(parte ? ['partes', parte] : []), 'rodadas');
  return existsSync(pasta) && readdirSync(pasta).some((n) => /^rodada-\d+\.json$/.test(n));
};

/** O lugar de uma peça ou de uma peça de montagem (`objeto/peca`): `{ lugar, linha, livre }`, com `livre` quando o mapa não a pode segurar. Null fora do acervo. */
export async function lugarPara(ref, { jaTem = temRodada(ref) } = {}) {
  const peca = ref.split('/')[0];
  if (!/^[a-z0-9][a-z0-9-]*$/.test(peca) || !existsSync(join(PECAS, peca))) return null;
  /* na hora, porque a ferramenta do lugar importa as que chamam esta */
  const { lerComOLugar, linhaDoLugar, lugarDaUnidade, semJulgamento } = await import('./lugar.mjs');
  const { fatos, daRegra } = await lerComOLugar(peca, REPO);
  const u = fatos.unidades.find((x) => x.ref === ref);
  const dela = u ? lugarDaUnidade(fatos, u) : null;
  /* a de gerador segue o mapa sem esse aceite, e por isso não é de antes dele */
  const antesDoMapa = jaTem && !fatos.alinhamento?.aceite && !fatos.gerador;
  /* a peça que já passou pelas regras dela não está no lugar da vizinha que o objeto ainda espera */
  const passou = u && !dela && daRegra.regra <= 10;
  return {
    lugar: dela?.lugar ?? (passou ? 'pronta' : daRegra.lugar),
    linha: passou ? `a peça ${ref} já tem a decisão da pessoa; do objeto, ${linhaDoLugar(daRegra)}` : linhaDoLugar(dela ?? daRegra),
    livre: antesDoMapa || Boolean(fatos.montagem && ref !== peca && !u),
    aceitaRodada: (Boolean(u?.declaracao?.valida) && !u.igualADaRodada) || (dela?.lugar === 'absorver-ajuste' && Boolean(semJulgamento(u, fatos))),
  };
}

const ficha = (ref) => `A ficha do lugar: npm run lugar -- ${ref.split('/')[0]}`;
const texto = (l, { comando, lugares, ref }) => `${comando} é de ${lugares.filter((x) => x !== 'pronta').map((x) => `\`${x}\``).join(' ou ')}. ${l.linha}\n${ficha(ref)}`;
const lerSemQuebrar = async (ref, opcoes) => {
  try { return await lugarPara(ref, opcoes); } catch (erro) { return { ilegivel: `o lugar de ${ref} não se leu (${erro.message.split('\n')[0]}); confira com npm run lugar -- ${ref.split('/')[0]}` }; }
};

/** O aviso de que a peça está noutro lugar, com quebra no fim, ou o texto vazio. Nunca recusa. */
export async function avisoDoLugar(ref, { comando, lugares, ...opcoes }) {
  const l = await lerSemQuebrar(ref, opcoes);
  if (!l || lugares.includes(l.lugar)) return '';
  return `AVISO DO LUGAR: ${l.ilegivel ?? texto(l, { comando, lugares, ref })}\n`;
}

/** Recusa a gravação fora de `lugares`, com o lugar e o fato que falta. Devolve o aviso quando a peça é das que o mapa não segura, ou, com `daRodada`, quando a receita de hoje ainda aceita uma rodada. */
export async function exigirLugar(ref, { comando, lugares, daRodada = false, ...opcoes }) {
  const l = await lerSemQuebrar(ref, opcoes);
  if (!l || lugares.includes(l.lugar)) return '';
  if (l.ilegivel) return `AVISO DO LUGAR: ${l.ilegivel}\n`;
  if (l.livre || (daRodada && l.aceitaRodada)) return `AVISO DO LUGAR: ${texto(l, { comando, lugares, ref })}\n`;
  throw new Error(`${texto(l, { comando, lugares, ref })}\nNada foi gravado.`);
}

/** O aviso do arquivo avulso de uma peça que ainda não fechou: exportar sem registrar é trabalho legítimo, e o arquivo pode não ser a forma final. */
export const avisoDeExportacao = (alvo) => avisoDoLugar(pecaDoArquivo(alvo) ?? String(alvo), { comando: 'o arquivo avulso sai e não fecha etapa; o do destino', lugares: ['exportar', 'fechada'] });
