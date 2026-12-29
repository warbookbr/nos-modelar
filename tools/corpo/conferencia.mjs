/* conferencia.mjs — o que `medir`, `guardar` e `conferir` escrevem da conferência completa, e de onde `medir` tira as versões do corpo. A conta é de
   `procedural/familias/corpo/conferencia.js`; o que ficou de fora dela sai aqui com o motivo, lido da biblioteca de movimentos e do esqueleto. */
import { ESQUELETO_DO_CORPO, corpo } from '../../procedural/familias/corpo/corpo.js';
import { conferirVersoes, versoesDaFicha } from '../../procedural/familias/corpo/conferencia.js';
import { VERSOES } from '../../procedural/familias/corpo/ficha.js';
import { prepararEsqueleto } from '../../procedural/familias/corpo/medidas.js';
import { POSES_EXTREMAS } from '../../procedural/familias/corpo/poses-extremas.js';
import { clipesDoCorpo, foraDoCorpo } from './biblioteca.mjs';
import { lerVersao } from './comparacao.mjs';

const clipes = () => clipesDoCorpo().map((r) => r.clipe);
/* um perfil ou uma ficha, nas versões com que o sha256 é gravado */
const versoesDe = (qual, transicao) => (typeof qual === 'string'
  ? Object.entries(VERSOES).map(([nome, o]) => ({ nome, detalhe: o.detalhe ?? 'perto', rigida: o.nivel === 0, malha: corpo({ corpo: qual, nivel: o.nivel ?? 1, detalhe: o.detalhe, transicao, ossosPorVertice: 2 }) }))
  : versoesDaFicha(qual, { transicao }));

/** A conferência de um perfil (`neutro`, `zumbi`) ou de uma ficha. `medidos` poupa medir outra vez os clipes de uma versão. */
export const conferirCorpoInteiro = (qual, { transicao = 1, medidos } = {}) => conferirVersoes(versoesDe(qual, transicao), prepararEsqueleto(ESQUELETO_DO_CORPO), { clipes: clipes(), medidos });
/** A conferência de um corpo em ensaio: a versão é de longe ou em partes pelo nome da malha (`longe`, `rigido`). */
export function conferirCorpoEmEnsaio(qual) {
  const versao = lerVersao(qual); const versoes = Object.entries(versao.malhas).map(([nome, malha]) => ({ nome, detalhe: nome.includes('longe') ? 'longe' : 'perto', rigida: nome.includes('rigido'), malha }));
  return conferirVersoes(versoes, prepararEsqueleto(versao.esqueleto), { clipes: clipes(), pele: true });
}

/* as entradas com o mesmo motivo numa linha só */
function porMotivo(itens) {
  const g = new Map(); for (const [nome, motivo] of itens) { if (!g.has(motivo)) g.set(motivo, new Set()); g.get(motivo).add(nome); }
  return [...g].map(([motivo, nomes]) => `    ${[...nomes].join(', ')}: ${motivo}`);
}
/** Os movimentos candidatos de `ajustes.json` que são do corpo, que a conferência não mede: ela mede o adotado. `opcoes` vai à biblioteca (`ajustes`). */
export function candidatosNaoMedidos(opcoes) {
  const adotados = new Map(clipesDoCorpo(opcoes).map((r) => [r.clipe.id, r.sha256]));
  return clipesDoCorpo({ ...opcoes, candidatos: true }).filter((r) => r.sha256 !== adotados.get(r.clipe.id))
    .map((r) => [`${r.clipe.id} (candidato)`, 'movimento candidato de ajustes.json, que a pessoa não adotou: a conferência mede o que vale hoje']);
}
/** O que a conferência mediu e o que não mediu, com o motivo. */
export function cobertura(c, opcoes) {
  const continuas = c.versoes.filter((v) => v.juntas), rigidas = c.versoes.filter((v) => v.rigida), sem = c.versoes.filter((v) => !v.juntas && !v.rigida);
  const todas = (campo) => continuas.flatMap((v) => v.juntas[campo]); const medidas = [...new Set(todas('medidas'))];
  /* a junta que falta só numa versão diz em qual */
  const faltas = continuas.flatMap((v) => v.juntas.naoMedidas.map(([osso, motivo]) => [continuas.every((x) => x.juntas.naoMedidas.some(([o]) => o === osso)) ? osso : `${osso} (${v.nome})`, motivo]));
  const semAoLongo = continuas.flatMap((v) => v.juntas.semAoLongo.map((osso) => [continuas.every((x) => x.juntas.semAoLongo.includes(osso)) ? osso : `${osso} (${v.nome})`, 'sem a dobra e a largura ao longo do comprimento, que só se medem em osso com outro na ponta e com meio fora das juntas']));
  return [
    `medido em ${continuas.map((v) => v.nome).join(', ') || 'nenhuma versão'}: ${POSES_EXTREMAS.length} poses e ${c.clipes.length} movimentos (${c.clipes.join(', ')})`,
    `  juntas medidas (${medidas.length}): ${medidas.join(', ')}`,
    ...porMotivo(todas('parciais').map(([osso, motivo]) => [osso, `medida em parte, ${motivo}`])),
    '  não medido:',
    ...porMotivo([...faltas, ...semAoLongo, ...candidatosNaoMedidos(opcoes), ...foraDoCorpo(), ...rigidas.map((v) => [v.nome, 'em partes cada peça gira inteira, sem deformar: só triângulos e ossos por ponto']), ...sem.map((v) => [v.nome, 'a malha não saiu'])]),
    '    o que se atravessa nos movimentos: não recusa; a correção seria no movimento, e medir o informa de ficha e de perfil',
  ].join('\n');
}
/** Uma linha por versão, com os triângulos e os ossos por ponto, e as quedas à parte. */
export function resumoDaConferencia(c) {
  const versoes = c.versoes.map((v) => `  ${v.nome}: ${v.triangulos === undefined ? 'sem malha' : `${v.triangulos} triângulos, ${v.ossos} ossos por ponto`}, ${v.recusas.length} recusas${v.juntas ? `, ${v.aParte.length} nas quedas` : ''}`);
  return versoes.join('\n');
}
export const quedasAParte = (aParte) => (aParte.length ? `  quedas, à parte (não mudam o resultado):\n${aParte.map((q) => `    ${q}`).join('\n')}` : '  quedas: sem recusa');
