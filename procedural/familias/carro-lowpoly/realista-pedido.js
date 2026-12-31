/* realista-pedido.js — o que o carro realista (`detalhe: 'realista'`) aceita do pedido, e o que cada opção dele traz: as partes e os
   materiais. O que ainda não sai é recusado com o motivo.

   As escolhas dele são `farol`, um dos três desenhos de `realista-luzes.js`; `construcao`, como o carro se divide (`inteiro`, uma peça só, e `portas` e
   `interior`, com as portas e os dois para-choques em peças); e a abertura de cada porta, que só vale nas construções `portas` e `interior`. As escolhas do carro simples que só dizem a faceta de uma quina, como `ladosDoArco` e `ladosDoPneu`, não mudam nada aqui, porque as
   voltas são lisas. Função pura e determinística. */
import { ErroChamadaDeFamilia } from '../../../src/autoria/chamar-familia.js';
import { PEDE, conferirDetalhado } from './detalhado.js';
import { esqueletoDaFamilia } from './contornos.js';
import { campoDoCarro } from './realista-campo.js';
import { FAIXAS_DE_USO, foraDaFaixa, medidasDoInterior } from './realista-interior.js';
import { CURSO_DA_PORTA } from './realista-portas.js';

export const ehRealista = ({ detalhe }) => detalhe === 'realista';

/** As partes do carro realista, na ordem da composição, com o material da maior parte de cada uma. */
export const MATERIAL_DO_REALISTA = Object.freeze({
  carroceria: 'lataria', colunas: 'borracha', vidros: 'vidro', farois: 'mascara', lanternas: 'mascara', lentes: 'lenteClara', molduras: 'aro', barras: 'grade', macanetas: 'lataria',
  retrovisores: 'lataria', pesDosRetrovisores: 'paraChoque', espelhos: 'espelho', limpadores: 'grade', placas: 'placa', escapamento: 'aro', rodas: 'pneu',
  portas: 'lataria', dobradicas: 'aro', paraChoques: 'lataria', bancos: 'couro', painel: 'plastico', comandos: 'comando', mostradores: 'mostrador', tapetes: 'carpete',
});
/** O teto de triângulos de cada construção. */
export const TETO_DE_TRIANGULOS = Object.freeze({ inteiro: 160_000, portas: 200_000, interior: 250_000 });
const SO_COM_PORTAS = ['portas', 'dobradicas', 'paraChoques'];
const SO_COM_INTERIOR = ['bancos', 'painel', 'comandos', 'mostradores', 'tapetes'];
const partesSem = (...fora) => Object.keys(MATERIAL_DO_REALISTA).filter((nome) => !fora.includes(nome));
/** As partes de cada construção que sai. */
export const PARTES_DA_CONSTRUCAO = Object.freeze({ inteiro: partesSem(...SO_COM_PORTAS, ...SO_COM_INTERIOR), portas: partesSem(...SO_COM_INTERIOR), interior: partesSem() });
/** O parâmetro que diz a abertura de cada porta, e quantos graus é cada opção dele. */
export const ABERTURA_DA_PORTA = Object.freeze({ dianteiraEsq: 'aberturaDianteiraEsq', dianteiraDir: 'aberturaDianteiraDir', traseiraEsq: 'aberturaTraseiraEsq', traseiraDir: 'aberturaTraseiraDir' });
export const GRAUS_DA_ABERTURA = Object.freeze({ fechada: 0, meia: 35, aberta: CURSO_DA_PORTA });
export const temPortas = (parametros) => ehRealista(parametros) && parametros.construcao !== 'inteiro';
/** `{ dianteiraEsq: graus, ... }` das portas abertas do pedido. */
export const angulosDoPedido = (parametros) => (temPortas(parametros) ? Object.fromEntries(Object.entries(ABERTURA_DA_PORTA).map(([porta, nome]) => [porta, GRAUS_DA_ABERTURA[parametros[nome]]]).filter(([, g]) => g)) : {});
/* os materiais que as faces levam, uma peça podendo ter vários: os de todo carro e os que só um farol usa */
const DE_TODOS = ['lataria', 'bolsao', 'borracha', 'vidro', 'grade', 'aro', 'pneu', 'paraChoque', 'espelho', 'placa', 'mascara', 'refletor', 'luzDia', 'luzVermelha', 'lenteClara'];
const DO_FAROL = Object.freeze({ projetores: ['projetor', 'ambar', 'lenteFume'], regua: ['projetor', 'ambar', 'lenteFume'], refletor: ['lenteAmbar', 'lenteVermelha'] });
const DO_INTERIOR = ['vidroClaro', 'couro', 'plastico', 'comando', 'mostrador', 'forro', 'carpete'];
export const materiaisDoRealista = ({ farol, construcao }) => [...DE_TODOS.filter((nome) => construcao !== 'interior' || nome !== 'vidro'), ...DO_FAROL[farol], ...(construcao === 'interior' ? [...DO_INTERIOR, ...(DO_FAROL[farol].includes('projetor') ? [] : ['projetor'])] : [])];
/** As duas sombras lisas, cada uma o grupo de faces dela e até quantos graus duas vizinhas se leem como uma curva só. A chapa é a mais curta: a boca
    quebrada de uma fresta vira perto de 45 graus, e tem de ficar nítida. */
export const LISOS_DO_REALISTA = Object.freeze({ lisoDaChapa: 30, lisoDasPecas: 45 });
export const grupoDoLiso = ({ liso }) => (liso ? (liso <= LISOS_DO_REALISTA.lisoDaChapa ? 'lisoDaChapa' : 'lisoDasPecas') : null);
/** Os materiais que a receita do carro simples não tem: a borracha, o que fica dentro das luzes e as lentes e o vidro da cabine à vista, transparentes. */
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
  vidroClaro: { tipo: 'liso', cor: '#5d6b70', aspereza: 0.05, mistura: 'transparente', opacidade: 0.16 },
});

/* as carrocerias que já saem, pelo `perfilDaTraseira`, com o nome que se diz a quem pede */
const CARROCERIAS_QUE_SAEM = Object.freeze({ 'tres-volumes': 'sedã', hatch: 'hatch', suv: 'SUV', picape: 'picape' });
const emFrase = (nomes, liga) => `${nomes.slice(0, -1).join(', ')} ${liga} ${nomes.at(-1)}`;

/* o que cada medida de uso guarda, e o parâmetro e o conselho para quem não cabe */
const [MAIS_ALTO, MAIS_LONGO] = [['altura', 'aumente a altura, ou deixe o para-brisa mais em pé (inclinacaoDoParaBrisa)'], ['entreEixos', 'aumente o comprimento, o entreEixos ou o comprimentoDoTeto']];
const QUEM_NAO_CABE = Object.freeze({
  cabecaNaFrente: ['a folga da cabeça ao teto, na frente', 'mm', ...MAIS_ALTO], estaturaAtras: ['a maior pessoa que senta atrás', 'mm de estatura', ...MAIS_ALTO], coxaAoVolante: ['o vão entre o assento e o volante', 'mm', ...MAIS_ALTO],
  encostoAParede: ['a folga do encosto à parede de trás da cabine', 'mm', 'comprimentoDoTeto', 'aumente o comprimentoDoTeto, o comprimento ou o entreEixos'],
  joelhosAtras: ['o espaço do quadril de quem vai atrás ao banco da frente', 'mm', ...MAIS_LONGO], doQuadrilAoPedal: ['o espaço das pernas do motorista', 'mm', ...MAIS_LONGO], doEncostoAoVolante: ['o espaço do encosto ao volante', 'mm', ...MAIS_LONGO],
});
/** A primeira medida de uso em que ninguém cabe na cabine do pedido, com os bancos onde ela melhor os acomoda: `{ nome, valor, de, ate }`, ou `null`. */
export function quemNaoCabe(parametros) {
  const E = esqueletoDaFamilia(parametros);
  const { uso } = medidasDoInterior(E, campoDoCarro(E));
  const [pior] = foraDaFaixa(uso).filter(([nome]) => Object.hasOwn(QUEM_NAO_CABE, nome)).sort((a, b) => b[1] - a[1]);
  return pior ? { nome: pior[0], valor: uso[pior[0]], de: FAIXAS_DE_USO[pior[0]][0], ate: FAIXAS_DE_USO[pior[0]][1] } : null;
}

/** Confere o pedido em qualquer nível de detalhe e devolve os parâmetros como vieram, ou recusa dizendo o que serve. */
export function conferirPedido(parametros, estilo = 'atual') {
  conferirDetalhado(parametros, estilo);
  const recusar = (nome, restricao, motivo) => { throw new ErroChamadaDeFamilia({ familia: 'carro-lowpoly', campo: `parametros.${nome}`, valor: parametros[nome], aceito: motivo, restricao, motivo }); };
  const [, aberta] = Object.entries(ABERTURA_DA_PORTA).find(([, nome]) => parametros[nome] !== 'fechada') ?? [];
  if (aberta && !temPortas(parametros)) recusar(aberta, 'so-com-portas', `a ${aberta} '${parametros[aberta]}' pede as portas em peças; peça detalhe 'realista' com construcao 'portas' ou 'interior', ou tire a ${aberta} do pedido`);
  if (!ehRealista(parametros)) {
    if (parametros.construcao !== 'inteiro') recusar('construcao', 'so-no-realista', `a construcao '${parametros.construcao}' é do carro realista; peça detalhe 'realista', ou tire a construcao do pedido`);
    if (parametros.farol !== 'projetores') recusar('farol', 'so-no-realista', `o farol '${parametros.farol}' é do carro realista; peça detalhe 'realista', ou tire o farol do pedido (nos outros níveis o farol é a escolha farois)`);
    return parametros;
  }
  if (estilo !== 'atual') recusar('detalhe', 'realista-so-no-atual', `o estilo '${estilo}' não tem o carro realista, só o estilo 'atual'; tire o estilo ou o detalhe do pedido`);
  if (!Object.hasOwn(CARROCERIAS_QUE_SAEM, parametros.perfilDaTraseira)) { const nomes = Object.values(CARROCERIAS_QUE_SAEM); recusar('perfilDaTraseira', 'realista-so-nestas-carrocerias', `o carro realista por ora só sai como ${emFrase(nomes, 'e')} (perfilDaTraseira ${emFrase(Object.keys(CARROCERIAS_QUE_SAEM).map((n) => `'${n}'`), 'ou')}); peça um perfil de ${emFrase(nomes, 'ou')}, ou detalhe 'detalhado' neste`); }
  if (parametros.raioDosCantos !== 0) recusar('raioDosCantos', 'realista-pede-as-pecas', 'os cantos do carro realista saem da curva da chapa; tire o raioDosCantos do pedido, ou peça outro detalhe');
  const fora = Object.entries(PEDE).find(([nome, opcao]) => parametros[nome] !== opcao);
  if (fora) recusar(fora[0], 'realista-pede-as-pecas', `o carro realista só tem desenho com ${fora[0]} em '${fora[1]}'; tire o ${fora[0]} do pedido, ou peça detalhe 'simples'`);
  const deTras = [ABERTURA_DA_PORTA.traseiraEsq, ABERTURA_DA_PORTA.traseiraDir].find((nome) => parametros[nome] !== 'fechada');
  if (deTras && !esqueletoDaFamilia(parametros).portas.traseira) recusar(deTras, 'so-com-porta-de-tras', `a ${deTras} '${parametros[deTras]}' pede uma porta de trás, e este carro só tem as duas da frente; tire a ${deTras} do pedido, ou peça um perfil de quatro portas`);
  if (parametros.construcao === 'interior') {
    const naoCabe = quemNaoCabe(parametros);
    if (naoCabe) {
      const [medida, unidade, campo, conselho] = QUEM_NAO_CABE[naoCabe.nome];
      const falta = naoCabe.valor < naoCabe.de;
      recusar(campo, 'interior-pede-lugar-para-gente', `a cabine deste tamanho não comporta gente: ${medida} é de ${falta ? Math.floor(naoCabe.valor) : Math.ceil(naoCabe.valor)} ${unidade}, e o ${falta ? 'mínimo' : 'máximo'} é ${falta ? naoCabe.de : naoCabe.ate}; ${falta ? conselho : 'diminua a altura'}, ou peça a construcao 'portas'`);
    }
  }
  return parametros;
}
