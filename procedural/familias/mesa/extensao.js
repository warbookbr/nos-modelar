/* extensao.js — a operação `mesa`, que a família traz: emite o tampo, o apoio e o gaveteiro, com cada parte numa malha fechada, em
   metro. A malha sai pronta porque o conjunto de partes muda com os parâmetros. Função pura. */
import { FORMATO_EXTENSAO_NATIVA } from '../../nucleo/extensoes.js';
import { criarContratoUsoOperacao } from '../../nucleo/uso-operacoes.js';
import { conferirParametros } from '../../../src/autoria/chamar-familia.js';
import { lerFamilia } from '../../../src/autoria/familia.js';
import { mesa } from './mesa.js';
import contrato from './familia.json' with { type: 'json' };

export const NOME_DA_OPERACAO = 'mesa';
const LIDO = lerFamilia(contrato);

export const MANIFESTO = Object.freeze({
  formato: FORMATO_EXTENSAO_NATIVA, id: 'mecanifica.extensao.mesa', versao: '1.0.0',
  operacao: {
    id: 'mecanifica.operacao.mesa', nome: NOME_DA_OPERACAO, versao: '1.0.0', categoria: 'extensao',
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1'] }, efeitos: ['cria-geometria'], identidade: 'cria-por-passo',
    uso: criarContratoUsoOperacao(NOME_DA_OPERACAO, {
      intencao: 'Fazer mesa ou escrivaninha de baixa contagem, de tampo retangular ou redondo, sobre pés, coluna, cavalete ou painel, com saia, travessas, prateleira e gaveteiro parado.',
      campos: {
        ...Object.fromEntries(Object.entries(LIDO.parametros).map(([nome, p]) => [nome, p.tipo === 'escolha' ? ['texto', `Opção '${nome}': ${p.opcoes.join(', ')}; padrão '${p.padrao}'.`] : [p.tipo === 'inteiro' ? 'inteiro' : 'escalar', `Parâmetro '${nome}' da família mesa, em ${p.unidade}, de ${p.minimo} a ${p.maximo}; padrão ${p.padrao}.`]])),
      },
      obrigatorios: [],
      passos: [['mesa', { apoio: 'pes', largura: 1400, profundidade: 800 }]],
      precondicoes: ['Os parâmetros passam pelo contrato da família: faixa e restrições.'],
      limites: ['As gavetas não abrem, e não há tampo oval, de canto ou dobrável.', 'Chame pela família (chamar), que nomeia as partes.'],
      diagnosticos: [{ quando: 'o apoio, a saia, a prateleira ou o gaveteiro não cabe nas medidas', acao: 'a recusa diz a restrição e o valor que serve' }],
    }),
  },
});

export function implementar(contexto, brutos = {}) {
  const partes = mesa(conferirParametros(LIDO, Object.fromEntries(Object.entries(brutos).map(([n, v]) => [n, LIDO.parametros[n]?.tipo === 'escolha' ? v : contexto.numero(v)]))));
  let v = 0; let f = 0;
  for (const { vertices, faces } of partes) {
    vertices.forEach((p, k) => contexto.emitirVertice(v + k, p.map((c) => c / 1000)));
    for (const face of faces) { contexto.emitirFace(f, face.map((k) => v + k)); f += 1; }
    v += vertices.length;
  }
}

export const EXTENSAO = Object.freeze({ manifesto: MANIFESTO, implementacao: implementar });
