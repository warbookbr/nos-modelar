/* trocar.mjs — a versão candidata de um clipe passa a ser a que vale: sai de `candidatos` para `adotados` em `procedural/movimentos/ajustes.json`, e a aprovação é
 * regravada com o dia em que a pessoa disse sim. Nada é escrito se um nome não tiver candidato ou se a medida recusar o clipe novo. */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { aprovar, ARQUIVO, gravarAprovacao, lerAprovacao } from './aprovacao.mjs';
import { escolher, medir, resolver } from './biblioteca.mjs';

export const ARQUIVO_DOS_AJUSTES = 'procedural/movimentos/ajustes.json';
/* um candidato por linha, para a diferença de um não mexer nos outros */
const bloco = (o) => (Object.keys(o).length ? `{\n${Object.entries(o).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n  }` : '{}');
export const serializarAjustes = ({ formato, adotados, candidatos }) => `{\n  "formato": ${JSON.stringify(formato)},\n  "adotados": ${bloco(adotados)},\n  "candidatos": ${bloco(candidatos)}\n}\n`;

/** `nomes` são clipes ou grupos (`golpe`); vazio quer dizer todos os que têm candidato. Devolve `{ id, sha256 }` do que trocou. */
export function trocar(repo, nomes, pessoa, { ajustes = ARQUIVO_DOS_AJUSTES, aprovacao = ARQUIVO } = {}) {
  const a = JSON.parse(readFileSync(join(repo, ajustes), 'utf8'));
  const tem = Object.keys(a.candidatos);
  const pedidos = nomes.length ? escolher(nomes).map((v) => v.movimento.id) : tem;
  const sem = pedidos.filter((id) => !tem.includes(id) && (!nomes.length || nomes.includes(id)));
  if (sem.length) throw new Error(`sem candidato: ${sem.join(', ')}; têm: ${tem.join(', ') || 'nenhum'}`);
  const ids = pedidos.filter((id) => tem.includes(id));
  if (!ids.length) throw new Error(`não há candidato para trocar em ${ajustes}`);
  const novo = { formato: a.formato, adotados: { ...a.adotados }, candidatos: { ...a.candidatos } };
  for (const id of ids) { novo.adotados[id] = novo.candidatos[id]; delete novo.candidatos[id]; }
  const resolvidas = resolver(escolher(ids), { ajustes: novo });
  const recusadas = resolvidas.map(medir).filter((m) => m.recusas.length);
  if (recusadas.length) throw new Error(`${recusadas.map((m) => `${m.id} (${m.recusas.join(', ')})`).join('; ')}: a medida recusa, e o que ela recusa não se aprova`);
  const nova = aprovar(lerAprovacao(repo, aprovacao), resolvidas, pessoa);
  writeFileSync(join(repo, ajustes), serializarAjustes(novo));
  gravarAprovacao(repo, nova, aprovacao);
  return resolvidas.map((r) => ({ id: r.clipe.id, sha256: r.sha256 }));
}
