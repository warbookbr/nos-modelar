/* extensao.js — a operação `corpoDeTubos`, que a família traz: emite o corpo em metro, com os pesos de cada vértice, e publica as zonas de aparência como origem.
   A malha sai pronta porque a costura do ramo na parede de outro tubo não sai de nenhuma operação do núcleo. Função pura. */
import { FORMATO_EXTENSAO_NATIVA } from '../../nucleo/extensoes.js';
import { criarContratoUsoOperacao } from '../../nucleo/uso-operacoes.js';
import { conferirParametros } from '../../../src/autoria/chamar-familia.js';
import { lerFamilia } from '../../../src/autoria/familia.js';
import { ESQUELETO_DO_CORPO, corpo } from './corpo.js';
import contrato from './familia.json' with { type: 'json' };

export const NOME_DA_OPERACAO = 'corpoDeTubos';
const LIDO = lerFamilia(contrato);

export const MANIFESTO = Object.freeze({
  formato: FORMATO_EXTENSAO_NATIVA, id: 'mecanifica.extensao.corpo-de-tubos', versao: '1.1.0',
  operacao: {
    id: 'mecanifica.operacao.corpo-de-tubos', nome: NOME_DA_OPERACAO, versao: '1.1.0', categoria: 'extensao',
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1'] }, efeitos: ['cria-geometria'], identidade: 'cria-por-passo',
    uso: criarContratoUsoOperacao(NOME_DA_OPERACAO, {
      intencao: 'Fazer um corpo com ossos: tubos por cadeia costurados numa malha só, com a cabeça de malha própria, com os pesos de cada vértice, ou partes rígidas, uma por osso.',
      campos: {
        origemId: ['inteiro', `Identidade da malha, para citar em sel:{origem:{op:'gruposDaExtensao',id,grupo}} as zonas de aparência ('zona.pele'), as faces de cada ângulo de sombreado ('vinco.62') e as peças de cada osso ('osso.coxa.E').`],
        ...Object.fromEntries(Object.entries(LIDO.parametros).map(([nome, p]) => [nome, p.tipo === 'escolha' ? ['texto', `Opção '${nome}': ${p.opcoes.join(', ')}; padrão '${p.padrao}'.`] : [p.tipo === 'inteiro' ? 'inteiro' : 'escalar', `Parâmetro '${nome}' da família corpo, em ${p.unidade}, de ${p.minimo} a ${p.maximo}; padrão ${p.padrao}.`]])),
      },
      obrigatorios: [],
      passos: [['corpoDeTubos', { corpo: 'neutro', nivel: 1 }]],
      precondicoes: ['Os pesos só ficam na peça que declara em ESQUELETO o esqueleto da família (ESQUELETO_DO_CORPO); outro, ou um com pivô diferente, é recusado.'],
      limites: ['Os dedos existem só no corpo contínuo de perto e não se movem sozinhos: seguem o osso da mão. Sem rosto animado nem roupa solta.', 'Chame pela família (chamar), que nomeia a parte e as zonas.'],
      diagnosticos: [{ quando: 'o ramo tem um número de lados diferente do contorno de que ele sai', acao: 'a recusa diz o número de lados que serve' }],
    }),
  },
});

export function implementar(contexto, { origemId, ...brutos } = {}) {
  const { vertices, faces, pesos, zonas, ossosDasFaces, vincos, cantos } = corpo(conferirParametros(LIDO, Object.fromEntries(Object.entries(brutos).map(([n, v]) => [n, LIDO.parametros[n]?.tipo === 'escolha' ? v : contexto.numero(v)]))));
  contexto.conferirEsqueleto(ESQUELETO_DO_CORPO.ossos);
  vertices.forEach((p, k) => contexto.emitirVertice(k, p.map((c) => c / 1000), { pesos: pesos[k] }));
  faces.forEach((f, k) => contexto.emitirFace(k, f, cantos ? { uv: cantos[k] } : {}));
  if (origemId === undefined) return; const grupos = { faces: faces.map((_, k) => k) };
  faces.forEach((_, k) => { (grupos[`zona.${zonas[k]}`] ??= []).push(k); (grupos[`vinco.${vincos[k]}`] ??= []).push(k); if (ossosDasFaces[k]) (grupos[`osso.${ossosDasFaces[k]}`] ??= []).push(k); });
  contexto.declararGrupos(origemId, grupos);
}

export const EXTENSAO = Object.freeze({ manifesto: MANIFESTO, implementacao: implementar });
