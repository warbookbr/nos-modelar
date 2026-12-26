/* extensao.js — a operação `cama`, que a família traz: emite a cama inteira, com cada parte numa malha fechada, em metro. A malha sai pronta
   porque o colchão, o travesseiro e a coberta não saem de nenhuma operação do núcleo. Função pura. */
import { FORMATO_EXTENSAO_NATIVA } from '../../nucleo/extensoes.js';
import { criarContratoUsoOperacao } from '../../nucleo/uso-operacoes.js';
import { conferirParametros } from '../../../src/autoria/chamar-familia.js';
import { lerFamilia } from '../../../src/autoria/familia.js';
import { cama } from './cama.js';
import contrato from './familia.json' with { type: 'json' };

export const NOME_DA_OPERACAO = 'cama';
const LIDO = lerFamilia(contrato);

export const MANIFESTO = Object.freeze({
  formato: FORMATO_EXTENSAO_NATIVA, id: 'mecanifica.extensao.cama', versao: '1.0.0',
  operacao: {
    id: 'mecanifica.operacao.cama', nome: NOME_DA_OPERACAO, versao: '1.0.0', categoria: 'extensao',
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1'] }, efeitos: ['cria-geometria'], identidade: 'cria-por-passo',
    uso: criarContratoUsoOperacao(NOME_DA_OPERACAO, {
      intencao: 'Fazer cama de baixa contagem, de casal, de solteiro ou de cela, com cabeceira, estrado, pés, colchão, coberta pousada e travesseiros apoiados.',
      campos: {
        ...Object.fromEntries(Object.entries(LIDO.parametros).map(([nome, p]) => [nome, p.tipo === 'escolha' ? ['texto', `Opção '${nome}': ${p.opcoes.join(', ')}; padrão '${p.padrao}'.`] : [p.tipo === 'inteiro' ? 'inteiro' : 'escalar', `Parâmetro '${nome}' da família cama, em ${p.unidade}, de ${p.minimo} a ${p.maximo}; padrão ${p.padrao}.`]])),
      },
      obrigatorios: [],
      passos: [['cama', { largura: 1450, comprimento: 1997 }]],
      precondicoes: ['Os parâmetros passam pelo contrato da família: faixa e restrições.'],
      limites: ['A coberta é um gomo que veste o colchão, sem dobra de pano; beliche e dossel não existem.', 'Chame pela família (chamar), que nomeia as partes.'],
      diagnosticos: [{ quando: 'o travesseiro, o colchão ou a coberta não cabe nas medidas', acao: 'a recusa diz a restrição e o valor que serve' }],
    }),
  },
});

export function implementar(contexto, brutos = {}) {
  const partes = cama(conferirParametros(LIDO, Object.fromEntries(Object.entries(brutos).map(([n, v]) => [n, LIDO.parametros[n]?.tipo === 'escolha' ? v : contexto.numero(v)]))));
  let v = 0; let f = 0;
  for (const { vertices, faces } of partes) {
    vertices.forEach((p, k) => contexto.emitirVertice(v + k, p.map((c) => c / 1000)));
    for (const face of faces) { contexto.emitirFace(f, face.map((k) => v + k)); f += 1; }
    v += vertices.length;
  }
}

export const EXTENSAO = Object.freeze({ manifesto: MANIFESTO, implementacao: implementar });
