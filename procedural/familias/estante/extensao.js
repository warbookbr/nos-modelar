/* extensao.js — a operação `estante`, que a família traz: emite os lados, o topo, o fundo, a base, os níveis e as bordas, com cada
   parte numa malha fechada, em metro. A malha sai pronta porque o conjunto de partes muda com os parâmetros. Função pura. */
import { FORMATO_EXTENSAO_NATIVA } from '../../nucleo/extensoes.js';
import { criarContratoUsoOperacao } from '../../nucleo/uso-operacoes.js';
import { conferirParametros } from '../../../src/autoria/chamar-familia.js';
import { lerFamilia } from '../../../src/autoria/familia.js';
import { estante } from './estante.js';
import contrato from './familia.json' with { type: 'json' };

export const NOME_DA_OPERACAO = 'estante';
const LIDO = lerFamilia(contrato);

export const MANIFESTO = Object.freeze({
  formato: FORMATO_EXTENSAO_NATIVA, id: 'mecanifica.extensao.estante', versao: '1.0.0',
  operacao: {
    id: 'mecanifica.operacao.estante', nome: NOME_DA_OPERACAO, versao: '1.0.0', categoria: 'extensao',
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1'] }, efeitos: ['cria-geometria'], identidade: 'cria-por-passo',
    uso: criarContratoUsoOperacao(NOME_DA_OPERACAO, {
      intencao: 'Fazer estante ou prateleira aberta, de laterais inteiras ou de montantes, com até oito níveis, fundo, topo, base e borda na frente de cada nível.',
      campos: {
        ...Object.fromEntries(Object.entries(LIDO.parametros).map(([nome, p]) => [nome, p.tipo === 'escolha' ? ['texto', `Opção '${nome}': ${p.opcoes.join(', ')}; padrão '${p.padrao}'.`] : [p.tipo === 'inteiro' ? 'inteiro' : 'escalar', `Parâmetro '${nome}' da família estante, em ${p.unidade}, de ${p.minimo} a ${p.maximo}; padrão ${p.padrao}.`]])),
      },
      obrigatorios: [],
      passos: [['estante', { apoio: 'laterais', largura: 1200, niveis: 5 }]],
      precondicoes: ['Os parâmetros passam pelo contrato da família: faixa e restrições.'],
      limites: ['Os níveis são chapas planas e horizontais: não há nível inclinado, prateleira de canto nem porta.', 'Chame pela família (chamar), que nomeia as partes.'],
      diagnosticos: [{ quando: 'o nível, a borda, a base ou o fundo não cabe nas medidas', acao: 'a recusa diz a restrição e o valor que serve' }],
    }),
  },
});

export function implementar(contexto, brutos = {}) {
  const partes = estante(conferirParametros(LIDO, Object.fromEntries(Object.entries(brutos).map(([n, v]) => [n, LIDO.parametros[n]?.tipo === 'escolha' ? v : contexto.numero(v)]))));
  let v = 0; let f = 0;
  for (const { vertices, faces } of partes) {
    vertices.forEach((p, k) => contexto.emitirVertice(v + k, p.map((c) => c / 1000)));
    for (const face of faces) { contexto.emitirFace(f, face.map((k) => v + k)); f += 1; }
    v += vertices.length;
  }
}

export const EXTENSAO = Object.freeze({ manifesto: MANIFESTO, implementacao: implementar });
