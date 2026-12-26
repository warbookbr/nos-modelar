/* extensao.js — a operação `porta`, que a família traz: emite a folha ou o marco, com cada parte numa malha fechada, em metro. A malha sai pronta
   para que uma só composição sirva a qualquer quantidade de ripas e de travessas. Função pura. */
import { FORMATO_EXTENSAO_NATIVA } from '../../nucleo/extensoes.js';
import { criarContratoUsoOperacao } from '../../nucleo/uso-operacoes.js';
import { conferirParametros } from '../../../src/autoria/chamar-familia.js';
import { lerFamilia } from '../../../src/autoria/familia.js';
import { porta } from './porta.js';
import contrato from './familia.json' with { type: 'json' };

export const NOME_DA_OPERACAO = 'porta';
const LIDO = lerFamilia(contrato);

export const MANIFESTO = Object.freeze({
  formato: FORMATO_EXTENSAO_NATIVA, id: 'mecanifica.extensao.porta-e-vao', versao: '1.0.0',
  operacao: {
    id: 'mecanifica.operacao.porta', nome: NOME_DA_OPERACAO, versao: '1.0.0', categoria: 'extensao',
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1'] }, efeitos: ['cria-geometria'], identidade: 'cria-por-passo',
    uso: criarContratoUsoOperacao(NOME_DA_OPERACAO, {
      intencao: 'Fazer a folha de porta ou o marco do vão, de baixa contagem, com a origem onde o jogo a anima.',
      campos: {
        ...Object.fromEntries(Object.entries(LIDO.parametros).map(([nome, p]) => [nome, p.tipo === 'escolha' ? ['texto', `Opção '${nome}': ${p.opcoes.join(', ')}; padrão '${p.padrao}'.`] : [p.tipo === 'inteiro' ? 'inteiro' : 'escalar', `Parâmetro '${nome}' da família porta-e-vao, em ${p.unidade}, de ${p.minimo} a ${p.maximo}; padrão ${p.padrao}.`]])),
      },
      obrigatorios: [],
      passos: [['porta', { modelo: 'folha-quadro', largura: 900 }]],
      precondicoes: ['Os parâmetros passam pelo contrato da família: faixa e restrições.'],
      limites: ['A folha e o marco são peças separadas; porta camarão, pivotante e arco não existem.', 'Chame pela família (chamar), que nomeia as partes.'],
      diagnosticos: [{ quando: 'o quadro, a grade, o visor ou o marco não cabe nas medidas', acao: 'a recusa diz a restrição e o valor que serve' }],
    }),
  },
});

export function implementar(contexto, brutos = {}) {
  const partes = porta(conferirParametros(LIDO, Object.fromEntries(Object.entries(brutos).map(([n, v]) => [n, LIDO.parametros[n]?.tipo === 'escolha' ? v : contexto.numero(v)]))));
  let v = 0; let f = 0;
  for (const { vertices, faces } of partes) {
    vertices.forEach((p, k) => contexto.emitirVertice(v + k, p.map((c) => c / 1000)));
    for (const face of faces) { contexto.emitirFace(f, face.map((k) => v + k)); f += 1; }
    v += vertices.length;
  }
}

export const EXTENSAO = Object.freeze({ manifesto: MANIFESTO, implementacao: implementar });
