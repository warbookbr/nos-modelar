/* extensao.js — a operação `cadeiraGiratoria`, que a família traz: emite a cadeira inteira, com cada parte numa malha fechada, em metro. A
   malha sai pronta porque o gomo, a concha e os pés achatados não saem de nenhuma operação do núcleo. Função pura. */
import { FORMATO_EXTENSAO_NATIVA } from '../../nucleo/extensoes.js';
import { criarContratoUsoOperacao } from '../../nucleo/uso-operacoes.js';
import { conferirParametros } from '../../../src/autoria/chamar-familia.js';
import { lerFamilia } from '../../../src/autoria/familia.js';
import { cadeiraGiratoria } from './cadeira-giratoria.js';
import contrato from './familia.json' with { type: 'json' };

export const NOME_DA_OPERACAO = 'cadeiraGiratoria';
const LIDO = lerFamilia(contrato);

export const MANIFESTO = Object.freeze({
  formato: FORMATO_EXTENSAO_NATIVA, id: 'mecanifica.extensao.cadeira-giratoria', versao: '1.0.0',
  operacao: {
    id: 'mecanifica.operacao.cadeira-giratoria', nome: NOME_DA_OPERACAO, versao: '1.0.0', categoria: 'extensao',
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1'] }, efeitos: ['cria-geometria'], identidade: 'cria-por-passo',
    uso: criarContratoUsoOperacao(NOME_DA_OPERACAO, {
      intencao: 'Fazer cadeira ou banqueta de coluna de baixa contagem, com estrela de rodízios ou disco, assento macio, encosto, braços e aro para os pés.',
      campos: {
        ...Object.fromEntries(Object.entries(LIDO.parametros).map(([nome, p]) => [nome, p.tipo === 'escolha' ? ['texto', `Opção '${nome}': ${p.opcoes.join(', ')}; padrão '${p.padrao}'.`] : [p.tipo === 'inteiro' ? 'inteiro' : 'escalar', `Parâmetro '${nome}' da família cadeira-giratoria, em ${p.unidade}, de ${p.minimo} a ${p.maximo}; padrão ${p.padrao}.`]])),
      },
      obrigatorios: [],
      passos: [['cadeiraGiratoria', { alturaDoAssento: 488, altura: 946 }]],
      precondicoes: ['Os parâmetros passam pelo contrato da família: faixa e restrições.'],
      limites: ['O rodízio é a roda simples, sem garfo; nada gira nem regula dentro da peça.', 'Chame pela família (chamar), que nomeia as partes.'],
      diagnosticos: [{ quando: 'o assento, o encosto, os braços ou o aro não cabem nas medidas', acao: 'a recusa diz a restrição e o valor que serve' }],
    }),
  },
});

export function implementar(contexto, brutos = {}) {
  const partes = cadeiraGiratoria(conferirParametros(LIDO, Object.fromEntries(Object.entries(brutos).map(([n, v]) => [n, LIDO.parametros[n]?.tipo === 'escolha' ? v : contexto.numero(v)]))));
  let v = 0; let f = 0;
  for (const { vertices, faces } of partes) {
    vertices.forEach((p, k) => contexto.emitirVertice(v + k, p.map((c) => c / 1000)));
    for (const face of faces) { contexto.emitirFace(f, face.map((k) => v + k)); f += 1; }
    v += vertices.length;
  }
}

export const EXTENSAO = Object.freeze({ manifesto: MANIFESTO, implementacao: implementar });
