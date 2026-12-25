/* extensao.js — a operação `panoQueCai`, que a família traz: solta o pano sobre o móvel (`vestir.js`), ou
   o pendura, dobra ou enrola pela conta (`formas.js`), e emite a malha fechada, em metro.
   A malha sai pronta porque nenhuma composição de valores fixos descreve a queda. Função pura. */
import { FORMATO_EXTENSAO_NATIVA } from '../../nucleo/extensoes.js';
import { criarContratoUsoOperacao } from '../../nucleo/uso-operacoes.js';
import { conferirParametros } from '../../../src/autoria/chamar-familia.js';
import { lerFamilia } from '../../../src/autoria/familia.js';
import contrato from './familia.json' with { type: 'json' };
import { tecido } from './pedido.js';

export const NOME_DA_OPERACAO = 'panoQueCai';
const LIDO = lerFamilia(contrato);

export const MANIFESTO = Object.freeze({
  formato: FORMATO_EXTENSAO_NATIVA, id: 'mecanifica.extensao.tecido', versao: '1.0.0',
  operacao: {
    id: 'mecanifica.operacao.panoQueCai', nome: NOME_DA_OPERACAO, versao: '1.0.0', categoria: 'extensao',
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1'] }, efeitos: ['cria-geometria'], identidade: 'cria-por-passo',
    uso: criarContratoUsoOperacao(NOME_DA_OPERACAO, {
      intencao: 'Soltar um pano sobre um móvel reto ou de encosto erguido, ou pendurá-lo em argolas, dobrá-lo ou enrolá-lo, e emitir a malha pronta, fechada e com espessura.',
      campos: {
        ...Object.fromEntries(Object.entries(LIDO.parametros).map(([nome, p]) => [nome, p.tipo === 'escolha' ? ['texto', `Opção '${nome}': ${p.opcoes.join(', ')}; padrão '${p.padrao}'.`] : [p.tipo === 'inteiro' ? 'inteiro' : 'escalar', `Parâmetro '${nome}' da família tecido, em ${p.unidade}, de ${p.minimo} a ${p.maximo}; padrão ${p.padrao}.`]])),
      },
      obrigatorios: [],
      passos: [['panoQueCai', { largura: 1000, comprimento: 800, altura: 750 }]],
      precondicoes: ['Os parâmetros passam pelo contrato da família: faixa e restrições.'],
      limites: ['O móvel é um tampo reto ou com um encosto erguido; pano sobre malha qualquer não existe.', 'Chame pela família (chamar), que nomeia a parte pano.'],
      diagnosticos: [{ quando: 'o pano estica, não para, entra no móvel ou cruza com ele mesmo', acao: 'a mensagem diz a medida, o limite e o que mudar' }],
    }),
  },
});

export function implementar(contexto, brutos = {}) {
  const { vertices, faces } = tecido(conferirParametros(LIDO, Object.fromEntries(Object.entries(brutos).map(([n, v]) => [n, LIDO.parametros[n]?.tipo === 'escolha' ? v : contexto.numero(v)]))));
  vertices.forEach((p, k) => contexto.emitirVertice(k, p.map((c) => c / 1000)));
  faces.forEach((f, i) => contexto.emitirFace(i, [...f]));
}

export const EXTENSAO = Object.freeze({ manifesto: MANIFESTO, implementacao: implementar });
