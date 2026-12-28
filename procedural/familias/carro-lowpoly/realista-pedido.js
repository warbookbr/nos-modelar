/* realista-pedido.js — o que o carro realista (`detalhe: 'realista'`) aceita do pedido, e o que cada opção dele traz: as partes, os materiais e o que
   ainda não sai, com o motivo na recusa.

   São duas escolhas dele: `farol`, um dos três desenhos de `realista-luzes.js`, e `construcao`, como o carro se divide (`inteiro`, `portas` e
   `interior`). As escolhas do carro simples que só dizem a faceta de uma quina, como `ladosDoArco` e `ladosDoPneu`, não mudam nada aqui, porque as
   voltas são lisas. Função pura e determinística. */
import { ErroChamadaDeFamilia } from '../../../src/autoria/chamar-familia.js';
import { PEDE, conferirDetalhado } from './detalhado.js';

export const ehRealista = ({ detalhe }) => detalhe === 'realista';

/** As partes do carro realista de construção `inteiro`, na ordem da composição, com o material da maior parte de cada uma. */
export const MATERIAL_DO_REALISTA = Object.freeze({
  carroceria: 'lataria', colunas: 'borracha', vidros: 'vidro', farois: 'mascara', lanternas: 'mascara', lentes: 'lenteClara', molduras: 'aro', barras: 'grade', macanetas: 'lataria',
  retrovisores: 'lataria', pesDosRetrovisores: 'paraChoque', espelhos: 'espelho', limpadores: 'grade', placas: 'placa', escapamento: 'aro', rodas: 'pneu',
});
export const PARTES_DO_REALISTA = Object.freeze(Object.keys(MATERIAL_DO_REALISTA));
/* os materiais que as faces levam, uma peça podendo ter vários: os de todo carro e os que só um farol usa */
const DE_TODOS = ['lataria', 'bolsao', 'borracha', 'vidro', 'grade', 'aro', 'pneu', 'paraChoque', 'espelho', 'placa', 'mascara', 'refletor', 'luzDia', 'luzVermelha', 'lenteClara'];
const DO_FAROL = Object.freeze({ projetores: ['projetor', 'ambar', 'lenteFume'], regua: ['projetor', 'ambar', 'lenteFume'], refletor: ['lenteAmbar', 'lenteVermelha'] });
export const materiaisDoRealista = ({ farol }) => [...DE_TODOS, ...DO_FAROL[farol]];
/** As duas sombras lisas, cada uma o grupo de faces dela e até quantos graus duas vizinhas se leem como uma curva só. A chapa é a mais curta: a boca
    quebrada de uma fresta vira perto de 45 graus, e tem de ficar nítida. */
export const LISOS_DO_REALISTA = Object.freeze({ lisoDaChapa: 30, lisoDasPecas: 45 });
export const grupoDoLiso = ({ liso }) => (liso ? (liso <= LISOS_DO_REALISTA.lisoDaChapa ? 'lisoDaChapa' : 'lisoDasPecas') : null);
/** Os materiais que a receita do carro simples não tem: a borracha, o que fica dentro das luzes e as lentes, transparentes. */
export const MATERIAIS_NOVOS = Object.freeze({
  borracha: { tipo: 'liso', cor: '#141517', aspereza: 0.6 },
  mascara: { tipo: 'liso', cor: '#25282c', aspereza: 0.42 },
  refletor: { tipo: 'liso', cor: '#d9dde0', aspereza: 0.3 },
  projetor: { tipo: 'liso', cor: '#2f3a42', aspereza: 0.05 },
  luzDia: { tipo: 'liso', cor: '#f3f4ee', aspereza: 0.35 },
  luzVermelha: { tipo: 'liso', cor: '#d3201c', aspereza: 0.3 },
  ambar: { tipo: 'liso', cor: '#e07d12', aspereza: 0.3 },
  lenteClara: { tipo: 'liso', cor: '#eef3f6', aspereza: 0.05, mistura: 'transparente', opacidade: 0.1 },
  lenteFume: { tipo: 'liso', cor: '#7a1015', aspereza: 0.05, mistura: 'transparente', opacidade: 0.36 },
  lenteVermelha: { tipo: 'liso', cor: '#b3141a', aspereza: 0.08, mistura: 'transparente', opacidade: 0.6 },
  lenteAmbar: { tipo: 'liso', cor: '#e08a14', aspereza: 0.08, mistura: 'transparente', opacidade: 0.6 },
});

/* o que falta para cada pedido que ainda não sai */
const CONSTRUCOES_QUE_FALTAM = Object.freeze({
  portas: 'a carroceria oca com as portas em peças que abrem',
  interior: 'o carro com bancos, painel, volante e forros à vista pelos vidros',
});
const PERFIL_QUE_SAI = 'tres-volumes';

/** Confere o pedido em qualquer nível de detalhe e devolve os parâmetros como vieram, ou recusa dizendo o que serve. */
export function conferirPedido(parametros, estilo = 'atual') {
  conferirDetalhado(parametros, estilo);
  const recusar = (nome, restricao, motivo) => { throw new ErroChamadaDeFamilia({ familia: 'carro-lowpoly', campo: `parametros.${nome}`, valor: parametros[nome], aceito: motivo, restricao, motivo }); };
  if (!ehRealista(parametros)) {
    if (parametros.construcao !== 'inteiro') recusar('construcao', 'so-no-realista', `a construcao '${parametros.construcao}' é do carro realista; peça detalhe 'realista', ou tire a construcao do pedido`);
    if (parametros.farol !== 'projetores') recusar('farol', 'so-no-realista', `o farol '${parametros.farol}' é do carro realista; peça detalhe 'realista', ou tire o farol do pedido (nos outros níveis o farol é a escolha farois)`);
    return parametros;
  }
  if (estilo !== 'atual') recusar('detalhe', 'realista-so-no-atual', `o estilo '${estilo}' não tem o carro realista, só o estilo 'atual'; tire o estilo ou o detalhe do pedido`);
  if (parametros.construcao !== 'inteiro') recusar('construcao', 'construcao-ainda-nao', `a construcao '${parametros.construcao}', ${CONSTRUCOES_QUE_FALTAM[parametros.construcao]}, ainda não está pronta; peça construcao 'inteiro', com as portas riscadas na lataria`);
  if (parametros.perfilDaTraseira !== PERFIL_QUE_SAI) recusar('perfilDaTraseira', 'realista-so-no-seda', `o carro realista por ora só sai como sedã (perfilDaTraseira '${PERFIL_QUE_SAI}'); peça um perfil de sedã, ou detalhe 'detalhado' neste`);
  if (parametros.raioDosCantos !== 0) recusar('raioDosCantos', 'realista-pede-as-pecas', 'os cantos do carro realista saem da curva da chapa; tire o raioDosCantos do pedido, ou peça outro detalhe');
  const fora = Object.entries(PEDE).find(([nome, opcao]) => parametros[nome] !== opcao);
  if (fora) recusar(fora[0], 'realista-pede-as-pecas', `o carro realista só tem desenho com ${fora[0]} em '${fora[1]}'; tire o ${fora[0]} do pedido, ou peça detalhe 'simples'`);
  return parametros;
}
