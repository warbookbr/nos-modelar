/* extensao.js — a operação `carroLowpoly`, a extensão nativa que a família traz (`definirFamilia({ extensoes })`), porque o sólido do
   carro sai de uniões pela Manifold e a malha muda de topologia com os parâmetros: nenhuma composição de valores fixos a descreve.

   O passo recebe os parâmetros da família, nas unidades do contrato (milímetro, razão, graus, contagem e o nome da opção), e `peca`,
   que diz o que ele emite: 'carroceria' (a união das camadas), 'rodas' (as quatro rodas, já nos centros do esqueleto), 'vidros'
   (as quatro janelas, o para-brisa e o vidro traseiro, `vidros.js`), 'paraChoques' (os dois para-choques, com o `paraChoque` no `peca`)
   ou 'frestas' (as tiras rentes das frestas das portas, com a `fresta` na `linha`), 'farois' e 'grade' (com os `farois`), 'lanternas' (com as
   `lanternas`), os da camada de detalhes (`detalhes.js`), e, no conversível, as partes da cabine aberta (`interior.js`). As peças saem do mesmo `solidoDoCarro` (`solido.js`), em metro, com um triângulo por face. O que não vier sai do carro de base, e o que
   o contrato recusa é recusado aqui também, com a mensagem de `conferirParametros`. Função pura: o último sólido fica guardado pela
   chave dos parâmetros, porque a composição chama a operação duas vezes seguidas com os mesmos. Não grava malha. */
import { FORMATO_EXTENSAO_NATIVA } from '../../nucleo/extensoes.js';
import { criarContratoUsoOperacao } from '../../nucleo/uso-operacoes.js';
import { conferirParametros } from '../../../src/autoria/chamar-familia.js';
import { lerFamilia } from '../../../src/autoria/familia.js';
import contrato from './familia.json' with { type: 'json' };
import { solidoDoCarro } from './solido.js';
import { PARTES_DA_CABINE } from './interior.js';

export const NOME_DA_OPERACAO = 'carroLowpoly';
export const PECAS = Object.freeze(['carroceria', 'rodas', 'vidros', 'paraChoques', 'frestas', 'farois', 'grade', 'lanternas', ...PARTES_DA_CABINE]);
const MM = 1000;
const LIDO = lerFamilia(contrato);

const tipoDoCampo = (p) => (p.tipo === 'escolha' ? 'texto' : p.tipo === 'inteiro' ? 'inteiro' : 'escalar');
const descricaoDoCampo = (nome, p) => (p.tipo === 'escolha'
  ? `Opção da escolha '${nome}': ${p.opcoes.join(', ')}; padrão '${p.padrao}'.`
  : `Parâmetro '${nome}' da família carro-lowpoly, em ${p.unidade}, de ${p.minimo} a ${p.maximo}; padrão ${p.padrao}.`);

export const MANIFESTO = Object.freeze({
  formato: FORMATO_EXTENSAO_NATIVA, id: 'mecanifica.extensao.carro-lowpoly', versao: '1.0.0',
  operacao: {
    id: 'mecanifica.operacao.carroLowpoly', nome: NOME_DA_OPERACAO, versao: '1.0.0',
    categoria: 'extensao', artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1'] },
    efeitos: ['cria-geometria'], identidade: 'cria-por-passo',
    uso: criarContratoUsoOperacao(NOME_DA_OPERACAO, {
      intencao: 'Emitir a carroceria, as quatro rodas, os seis vidros, os para-choques, as frestas, os faróis, a grade, as lanternas ou uma parte da cabine aberta do carro low poly da família carro-lowpoly, pelos parâmetros do contrato da família.',
      campos: {
        peca: ['texto', `O que o passo emite: ${PECAS.join(' ou ')}.`],
        ...Object.fromEntries(Object.entries(LIDO.parametros).map(([nome, p]) => [nome, [tipoDoCampo(p), descricaoDoCampo(nome, p)]])),
        estilo: ['texto', `Estilo da família, com as faixas e as restrições dele: ${['atual', ...Object.keys(LIDO.estilos ?? {})].join(', ')}; padrão 'atual'. Os valores já vêm com o estilo aplicado.`],
      },
      obrigatorios: ['peca'],
      passos: [['carroLowpoly', { peca: 'carroceria' }], ['carroLowpoly', { peca: 'rodas' }], ['carroLowpoly', { peca: 'vidros' }]],
      precondicoes: ['Os parâmetros passam pelo contrato da família: faixa, opção e restrições.'],
      limites: [
        'A malha sai em triângulos, em metro, com o eixo y para cima, z para a frente e x para o lado; a carroceria é um sólido fechado só, e cada roda, cada vidro, cada para-choque e as frestas de cada lado outro.',
        'Os bancos, o painel, os comandos, os mostradores e o forro só existem no conversível, a barra no dois e no quatro-com-barra e a capota no quatro e no quatro-com-barra: fora disso a peça sai vazia.',
        'Os para-choques só existem com o paraChoque no peca, as frestas só com a fresta na linha, os faróis e a grade só com os farois e as lanternas só com as lanternas: fora disso a peça sai vazia.',
        'Chame pela família (chamar ou instanciaDeFamilia), que nomeia as partes carroceria, rodas, vidros, paraChoques, frestas, farois, grade, lanternas e as da cabine aberta. O aro de cada roda são faces dela, que arosDasRodas seleciona.',
      ],
      diagnosticos: [{ quando: 'parâmetro fora da faixa, opção sem forma ou restrição violada', acao: 'a mensagem diz o parâmetro, a faixa ou o valor que serve' }],
    }),
  },
});

let guardado = { chave: null, solido: null };
function solidoDe(parametros) {
  const chave = JSON.stringify(parametros);
  if (guardado.chave !== chave) guardado = { chave, solido: solidoDoCarro(parametros) };
  return guardado.solido;
}

export function implementar(contexto, argumentos = {}) {
  const { peca, ...brutos } = argumentos;
  if (!PECAS.includes(peca)) throw new Error(`carroLowpoly: peca recebeu ${JSON.stringify(peca)}; aceito: ${PECAS.join(' ou ')}`);
  const lidos = Object.fromEntries(Object.entries(brutos).map(([nome, valor]) => [nome, nome === 'estilo' || LIDO.parametros[nome]?.tipo === 'escolha' ? valor : contexto.numero(valor)]));
  const solido = solidoDe(conferirParametros(LIDO, lidos));
  const corpos = peca === 'carroceria' ? [solido.carroceria] : Object.values(solido[peca] ?? {});
  let base = 0;
  let face = 0;
  for (const corpo of corpos) {
    corpo.vertices.forEach((ponto, k) => contexto.emitirVertice(base + k, ponto.map((c) => c / MM)));
    for (const triangulo of corpo.triangulos) contexto.emitirFace(face++, triangulo.map((k) => base + k));
    base += corpo.vertices.length;
  }
}

export const EXTENSAO = Object.freeze({ manifesto: MANIFESTO, implementacao: implementar });
