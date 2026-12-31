/* proporcao.mjs — a parte de `npm run corpo -- medir` que compara o corpo parado com os alvos de proporção: quais malhas entram, com a compleição de cada uma, e o que se
   escreve. A conta é de `procedural/familias/corpo/proporcao.js` e os números, de `alvos-de-proporcao.json`. */
import { COMPLEICOES_COM_ALVO, medirProporcao } from '../../procedural/familias/corpo/proporcao.js';
import { ehBase2 } from './base-2.mjs';
import { ehEnsaio, lerVersao } from './comparacao.mjs';

/**
 * A proporção das malhas de perto de `qual` (ficha, perfil ou corpo em ensaio). No ensaio com várias compleições, a malha `<compleição>-<...>` vai contra o alvo dela;
 * sem compleição no nome nem no recorte `#<compleição>`, contra o do médio. A de longe e a em partes não entram.
 */
export function proporcaoDe(qual, { compleicao, transicao = 1 } = {}) {
  const versao = lerVersao(qual, { transicao }), recorte = ehEnsaio(qual) ? qual.split('#')[1] : undefined;
  return Object.entries(versao.malhas).filter(([nome]) => !/longe|rigido/.test(nome)).map(([nome, malha]) => {
    const doNome = [nome.split('-')[0], recorte, ehBase2(qual) ? qual.split(':')[1] : undefined].find((c) => COMPLEICOES_COM_ALVO.includes(c));
    return { malha: nome, ...medirProporcao(malha, versao.esqueleto, { compleicao: compleicao ?? doNome ?? 'medio' }) };
  });
}

/** As recusas saem na lista de `medir`; aqui, quantos números foram comparados, os que avisam e os que ficaram sem medida. */
export function resumoDaProporcao(l) {
  return l.map((p) => [
    `proporção de ${p.malha}, parado, contra o alvo ${p.compleicao}: ${p.medidas.length + p.marcos.length + p.perfil.length} números, ${p.avisos.length} fora da faixa (só avisam), ${p.recusas.length} recusas`,
    ...p.avisos.map((a) => `    ${a}`),
    ...(p.semMedida.length ? [`  sem medida neste corpo: ${p.semMedida.join('; ')}`] : []),
  ].join('\n')).join('\n');
}
