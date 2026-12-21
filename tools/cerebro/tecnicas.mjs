/* tecnicas.mjs — a folha de cada técnica, o guia de hoje da que ainda não tem folha, e o que a ficha de `modelar-parte` junta no fim.
 *
 * A folha é `docs/modelar/cerebro/tecnicas/<nome>.md`, com o nome da lista de `src/autoria/tecnicas-de-parte.js`; o arquivo existir basta
 * para ela entrar na ficha e na porta (`npm run abrir -- <nome>`). O guia de hoje da técnica sai daqui quando a folha dela é escrita. */
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TECNICAS_DE_PARTE } from '../../src/autoria/tecnicas-de-parte.js';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
export const PASTA_DAS_FOLHAS = 'docs/modelar/cerebro/tecnicas';
const caminho = (nome) => `${PASTA_DAS_FOLHAS}/${nome}.md`;

/** As técnicas com folha escrita, na ordem da lista, cada nome com o arquivo dela. */
export const FOLHAS = Object.freeze(Object.fromEntries(TECNICAS_DE_PARTE.filter((nome) => existsSync(join(REPO, caminho(nome)))).map((nome) => [nome, caminho(nome)])));

/** O guia de hoje de cada técnica sem folha, em comandos. */
export const GUIA_DE_HOJE = Object.freeze({
  primitivas: ['npm run capacidade -- chamferBox', 'npm run capacidade -- cilindro'],
  extrusao: ['npm run capacidade -- extrusao', 'npm run abrir -- sentido-das-operacoes'],
  'perfil-varrido': ['npm run capacidade -- loft', 'npm run abrir -- armadilhas-do-loft'],
  'chapa-de-lataria': ['npm run capacidade -- gaiolaPorRede', 'npm run capacidade -- gaiolaPorEstacoes', 'npm run abrir -- chapa-continua'],
  familia: ['npm run capacidade -- instanciaDeFamilia', 'npm run abrir -- peca-de-familia'],
  'embutido-rente': ['npm run abrir -- intersecao-pelas-vistas', 'npm run abrir -- vidro-rente'],
  arranjo: ['npm run capacidade -- arranja'],
  subdivisao: ['npm run capacidade -- subdivisao', 'npm run capacidade -- gaiolaPorLacos'],
});

const comandos = (lista) => lista.map((c) => `\`${c}\``).join(' e ');

/** O fim da ficha do modelador: a folha de cada técnica da parte, na ordem do PLANO, ou a lista de técnicas quando a parte não traz `tecnicas`. */
export function folhasDaParte(parte) {
  if (!parte.tecnicas) return semTecnicas(parte);
  const comFolha = parte.tecnicas.filter((t) => FOLHAS[t]);
  const semFolha = parte.tecnicas.filter((t) => !FOLHAS[t]);
  return [
    ...(semFolha.length ? [`# Técnicas sem folha\n\n${semFolha.map((t) => `- \`${t}\`: a folha ainda não existe; o guia de hoje que serve sai de ${comandos(GUIA_DE_HOJE[t])}.`).join('\n')}`] : []),
    ...comFolha.map((t) => readFileSync(join(REPO, FOLHAS[t]), 'utf8').trimEnd()),
  ].join('\n\n');
}

function semTecnicas(parte) {
  /* a frase de cada técnica é a da tabela do mapa, onde a pessoa a aprovou */
  const mapa = readFileSync(join(REPO, 'docs/modelar/cerebro/README.md'), 'utf8');
  const linhas = TECNICAS_DE_PARTE.map((nome) => {
    const [, paraQue] = new RegExp(`^\\| \`${nome}\` \\| (.+) \\|$`, 'm').exec(mapa);
    return `- \`${nome}\`: ${paraQue}. ${FOLHAS[nome] ? `Folha: \`npm run abrir -- ${nome}\`.` : `Guia: ${comandos(GUIA_DE_HOJE[nome])}.`}`;
  });
  return `# A parte sem o campo \`tecnicas\`

A parte \`${parte.nome}\` foi aceita antes de o campo existir. Escolha na lista os nomes que dizem o que a \`tecnica\` dela já descreve, a principal primeiro, e abra a folha de cada um antes de mexer na forma. Grave o campo na entrada da parte no \`PLANO\`, ao lado de \`tecnica\`, junto com a mudança da geometria e nunca antes: a receita gravada já conta como mudada, e a peça segue para \`criticar\`.

\`\`\`js
{ nome: '${parte.nome}', forma: '...', tecnica: '...', tecnicas: ['revolucao', 'acabamento'] }
\`\`\`

Se nenhum nome serve, devolva a falta a quem conduz.

${linhas.join('\n')}`;
}
