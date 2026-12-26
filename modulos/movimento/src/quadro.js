/* quadro.js — um instante do corpo: os giros declarados primeiro, e depois cada cadeia com alvo resolvida sobre eles. */
import { alcanceDe, cinematicaDireta, giroDosEixos, posturaDeRepouso, resolverCadeia } from './cinematica.js';
import { compor, girar, inverso, menos, soma, tamanho, vezes } from './vetor.js';

/* `giros` é `{ osso: { eixo: graus } }`, com o da raiz junto. */
export function comecarQuadro(prep, posicaoDoCorpo, giros) {
  const postura = posturaDeRepouso(prep);
  postura.translacoes[prep.raiz] = posicaoDoCorpo;
  for (const [n, g] of Object.entries(giros)) {
    const i = prep.indice.get(n);
    postura.giros[i] = giroDosEixos(prep.esqueleto.ossos[i], g);
  }
  return { prep, postura, corpo: cinematicaDireta(prep, postura), extensao: {} };
}

/* A orientação do osso de onde a cadeia sai, e o lado para onde ela dobra por padrão: o declarado, levado pelo corpo. */
export function dobraNoCorpo(quadro, nomeDaCadeia) {
  const c = quadro.prep.cadeias[nomeDaCadeia], p = quadro.prep.pai[c.indices[0]];
  return girar(p < 0 ? [0, 0, 0, 1] : quadro.corpo.orientacoes[p], c.dobra);
}

/* A partir desta extensão a perna está reta demais: o joelho destrava num estalo, e pouco adiante o alvo sai do alcance. */
export const EXTENSAO_SEGURA = 0.985;
/* No ar o alvo não precisa ser exato: o que passa da extensão segura se encurta aos poucos, sem nunca esticar tudo. */
function encurtar(ate, alcance) {
  const d = tamanho(ate), comeco = EXTENSAO_SEGURA * alcance, sobra = (1 - EXTENSAO_SEGURA) * 0.9 * alcance;
  return d <= comeco ? ate : vezes(ate, (comeco + sobra * (1 - Math.exp(-(d - comeco) / sobra))) / d);
}

/* Leva a ponta da cadeia ao alvo. `orientacao` é um giro no modelo, uma função do giro do último trecho, ou nada, e então a ponta
 * mantém o giro já declarado para ela. `noAr` aceita encurtar o alvo longe demais. Devolve a orientação do último trecho, no modelo. */
export function porCadeia(quadro, nomeDaCadeia, alvo, polo, orientacao, noAr = false) {
  const { prep, postura, corpo, extensao } = quadro, c = prep.cadeias[nomeDaCadeia];
  const p = prep.pai[c.indices[0]];
  const doPai = p < 0 ? [0, 0, 0, 1] : corpo.orientacoes[p];
  const origem = p < 0 ? prep.braco[c.indices[0]] : soma(corpo.posicoes[p], girar(doPai, prep.braco[c.indices[0]]));
  const ate = menos(alvo, origem), r = resolverCadeia(c, noAr ? encurtar(ate, alcanceDe(c)) : ate, polo);
  postura.giros[c.indices[0]] = compor(inverso(doPai), r.primeiro);
  let trecho = r.primeiro;
  r.meio.forEach((q, i) => { postura.giros[c.indices[i + 1]] = q; trecho = compor(trecho, q); });
  if (orientacao) {
    const q = typeof orientacao === 'function' ? orientacao(trecho) : orientacao;
    postura.giros[c.indices.at(-1)] = compor(inverso(trecho), q);
  }
  if (!noAr) extensao[nomeDaCadeia] = r.extensao;
  quadro.corpo = cinematicaDireta(prep, postura);
  return trecho;
}
