/* detalhado.js — o carro detalhado (`detalhe: 'detalhado'`), uma camada sobre o perfil: as mesmas medidas, com o arco e o pneu de mais lados e
   as peças que o carro simples não tem. A pessoa escolheu a forma por desenho em 2026-12-27
   (docs/modelar/banco-de-provas/niveis-de-detalhe-do-carro-2026-12-27/tres-niveis.png, nível 2).

   Cada grupo de peças tem o módulo dele: as linhas do capô e da tampa (`detalhado-linhas.js`), as luzes, a grade e a entrada de ar
   (`detalhado-luzes.js`), as peças pequenas (`detalhado-pecas.js`) e a roda (`roda-com-raios.js`). Este junta os recortes da lataria e os
   corpos, dá a lista das partes e recusa o que a camada ainda não tem. O que um perfil não tem fica fora por regra: a picape não ganha outra
   linha de tampa, e o carro de duas portas tem uma maçaneta por lado, porque elas saem das linhas do esqueleto. Quem confere os contatos, a
   simetria e o alinhamento é `conferencia-do-detalhado.js`. Função pura e determinística. */
import { ErroChamadaDeFamilia } from '../../../src/autoria/chamar-familia.js';
import { linhasDosPaineis } from './detalhado-linhas.js';
import { luzesComFundo } from './detalhado-luzes.js';
import { pecasPequenas } from './detalhado-pecas.js';

/** As partes que só o carro detalhado tem, na ordem da composição. */
export const PARTES_DO_DETALHADO = Object.freeze(['molduras', 'barras', 'fundos', 'macanetas', 'pesDosRetrovisores', 'retrovisores', 'espelhos', 'limpadores', 'placas', 'escapamento']);
/** O material de cada uma no desenho aprovado: os da receita do carro de base e mais dois, `espelho` e `placa`. */
export const MATERIAL_DO_DETALHADO = Object.freeze({ molduras: 'grade', barras: 'aro', fundos: 'bolsao', macanetas: 'paraChoque', pesDosRetrovisores: 'paraChoque', retrovisores: 'lataria', espelhos: 'espelho', limpadores: 'grade', placas: 'placa', escapamento: 'aro' });
export const ehDetalhado = ({ detalhe }) => detalhe === 'detalhado';

/* as peças novas se apoiam nas do carro aceito, e a opção que tira o apoio, ou que muda a face dele, não tem desenho */
export const PEDE = Object.freeze({ ombro: 'simples', portaMalas: 'tampa-no-pe', fresta: 'vinco', paraChoque: 'peca', farois: 'dois-retangulares', lanternas: 'nos-cantos', aro: 'calota', cantos: 'reto', ombroNaFrente: 'afinando' });
/* os estilos que têm o carro detalhado: o de hoje e o que só liga o detalhe */
const DO_DETALHADO = 'detalhado';
const ESTILOS_COM_O_DETALHADO = Object.freeze(['atual', DO_DETALHADO]);
/** Recusa o carro detalhado num estilo ou com uma opção que ele não tem, e o estilo `detalhado` com o detalhe no simples. Devolve os
    parâmetros como vieram. */
export function conferirDetalhado(parametros, estilo = 'atual') {
  const recusar = (motivo) => { throw new ErroChamadaDeFamilia({ familia: 'carro-lowpoly', campo: 'parametros.detalhe', valor: parametros.detalhe, aceito: motivo, restricao: 'detalhado-so-no-atual', motivo }); };
  if (!ehDetalhado(parametros)) {
    if (estilo === DO_DETALHADO) recusar("o estilo 'detalhado' é o detalhe em 'detalhado'; tire o estilo ou o detalhe do pedido");
    return parametros;
  }
  if (!ESTILOS_COM_O_DETALHADO.includes(estilo)) recusar(`o estilo '${estilo}' ainda não tem o carro detalhado, só o estilo 'atual'; tire o estilo ou o detalhe do pedido`);
  const fora = Object.entries(PEDE).find(([nome, opcao]) => parametros[nome] !== opcao);
  if (!fora) return parametros;
  const [nome, opcao] = fora;
  const motivo = `o carro detalhado só tem desenho com ${nome} em '${opcao}'; tire o ${nome} do pedido, ou peça detalhe 'simples'`;
  throw new ErroChamadaDeFamilia({ familia: 'carro-lowpoly', campo: `parametros.${nome}`, valor: parametros[nome], aceito: motivo, restricao: 'detalhado-pede-as-pecas', motivo });
}

/** A camada pelo esqueleto: `recortes`, em pares [nome, sólido], os da lataria; `doParaChoque`, os de cada para-choque; `pecas`, os corpos,
    cada um com a parte, os sólidos que soma e tira e onde encosta; e `linhas`, onde ficaram as do capô e da tampa. */
export function camadaDetalhada(E) {
  const [paineis, luzes, pequenas] = [linhasDosPaineis(E), luzesComFundo(E), pecasPequenas(E)];
  return { recortes: [...paineis.recortes, ...luzes.recortes, ...pequenas.recortes], doParaChoque: pequenas.doParaChoque, pecas: [...luzes.pecas, ...pequenas.pecas], linhas: { capo: paineis.capo, tampa: paineis.tampa } };
}
