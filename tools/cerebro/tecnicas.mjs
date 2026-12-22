/* tecnicas.mjs — a folha de cada técnica e o que a ficha de `modelar-parte` junta no fim.
 *
 * A folha é `docs/modelar/cerebro/tecnicas/<nome>.md`, com o nome da lista de `src/autoria/tecnicas-de-parte.js`. Toda técnica da lista tem a
 * sua, o que `tecnicas.test.mjs` cobra, e ela entra na ficha e na porta (`npm run abrir -- <nome>`). */
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TECNICAS_DE_PARTE } from '../../src/autoria/tecnicas-de-parte.js';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
export const PASTA_DAS_FOLHAS = 'docs/modelar/cerebro/tecnicas';

/** A folha de cada técnica, na ordem da lista. */
export const FOLHAS = Object.freeze(Object.fromEntries(TECNICAS_DE_PARTE.map((nome) => [nome, `${PASTA_DAS_FOLHAS}/${nome}.md`])));

/** O fim da ficha do modelador: a folha de cada técnica da parte, na ordem do PLANO, ou a lista de técnicas quando a parte não traz `tecnicas`. */
export function folhasDaParte(parte) {
  if (!parte.tecnicas) return semTecnicas(parte);
  return parte.tecnicas.map((t) => readFileSync(join(REPO, FOLHAS[t]), 'utf8').trimEnd()).join('\n\n');
}

function semTecnicas(parte) {
  /* a frase de cada técnica é a da tabela do mapa, onde a pessoa a aprovou */
  const mapa = readFileSync(join(REPO, 'docs/modelar/cerebro/README.md'), 'utf8');
  const linhas = TECNICAS_DE_PARTE.map((nome) => {
    const [, paraQue] = new RegExp(`^\\| \`${nome}\` \\| (.+?) \\(\\[folha\\].*\\|$`, 'm').exec(mapa);
    return `- \`${nome}\`: ${paraQue}. Folha: \`npm run abrir -- ${nome}\`.`;
  });
  return `# A parte sem o campo \`tecnicas\`

A parte \`${parte.nome}\` foi aceita antes de o campo existir. Escolha na lista os nomes que dizem o que a \`tecnica\` dela já descreve, a principal primeiro, e abra a folha de cada um antes de mexer na forma. Grave o campo na entrada da parte no \`PLANO\`, ao lado de \`tecnica\`, junto com a mudança da geometria e nunca antes: a receita gravada já conta como mudada, e a peça segue para \`criticar\`.

\`\`\`js
{ nome: '${parte.nome}', forma: '...', tecnica: '...', tecnicas: ['revolucao', 'acabamento'] }
\`\`\`

Se nenhum nome serve, devolva a falta a quem conduz.

${linhas.join('\n')}`;
}
