/* extensao.js — a operação `almofadaDeAssento`, que a família `cadeira` traz: emite a almofada solta do assento, uma malha fechada, em metro.
   A malha sai pronta porque o gomo não sai de nenhuma operação do núcleo. Função pura. */
import { FORMATO_EXTENSAO_NATIVA } from '../../nucleo/extensoes.js';
import { criarContratoUsoOperacao } from '../../nucleo/uso-operacoes.js';
import { gomoDaAlmofada } from './almofada.js';

export const NOME_DA_OPERACAO = 'almofadaDeAssento';

export const MANIFESTO = Object.freeze({
  formato: FORMATO_EXTENSAO_NATIVA, id: 'mecanifica.extensao.almofada-de-assento', versao: '1.0.0',
  operacao: {
    id: 'mecanifica.operacao.almofada-de-assento', nome: NOME_DA_OPERACAO, versao: '1.0.0', categoria: 'extensao',
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1'] }, efeitos: ['cria-geometria'], identidade: 'cria-por-passo',
    uso: criarContratoUsoOperacao(NOME_DA_OPERACAO, {
      intencao: 'Fazer a almofada solta e baixa de um assento de cadeira, de borda redonda e alto abaulado, numa malha fechada.',
      campos: {
        larg: ['escalar', 'Largura da almofada, em metro.'],
        alt: ['escalar', 'Altura total, da base ao meio do alto, em metro; mais de 0,018, que é o quanto o alto abaula.'],
        prof: ['escalar', 'Profundidade da almofada, em metro.'],
        centroDaBase: ['vetor3', 'O centro da face de baixo, em metro.'],
      },
      obrigatorios: ['larg', 'alt', 'prof', 'centroDaBase'],
      passos: [['almofadaDeAssento', { larg: 0.364, alt: 0.062, prof: 0.34, centroDaBase: [0, 0.434, 0.018] }]],
      precondicoes: ['As três medidas são positivas.'],
      limites: ['Sem viés nem botão; para almofada costurada, use a família `estofado`.', 'Chame pela família `cadeira` (chamar), que a põe sobre o assento e nomeia a parte.'],
      diagnosticos: [{ quando: 'a almofada é mais baixa que o abaulado', acao: 'use altura maior que 0,018' }],
    }),
  },
});

export function implementar(contexto, brutos = {}) {
  const medidas = { larg: contexto.numero(brutos.larg), alt: contexto.numero(brutos.alt), prof: contexto.numero(brutos.prof), centroDaBase: brutos.centroDaBase.map((v) => contexto.numero(v)) };
  const { vertices, faces } = gomoDaAlmofada(medidas);
  vertices.forEach((p, k) => contexto.emitirVertice(k, p.map((c) => c / 1000)));
  faces.forEach((face, k) => contexto.emitirFace(k, face));
}

export const EXTENSAO = Object.freeze({ manifesto: MANIFESTO, implementacao: implementar });
