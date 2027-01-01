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
import { esqueletoDaFamilia } from './contornos.js';
import { PARTES_DO_DETALHADO, ehDetalhado } from './detalhado.js';
import { esqueletoDoRealista } from './realista-cacamba.js';
import { carroRealista } from './realista.js';
import { abrirPortas } from './realista-portas.js';
import { ABERTURA_DA_PORTA, LISOS_DO_REALISTA, angulosDoPedido, conferirPedido, ehRealista, grupoDoLiso } from './realista-pedido.js';

export const NOME_DA_OPERACAO = 'carroLowpoly';
const PARTES = Object.freeze(['carroceria', 'rodas', 'vidros', 'paraChoques', 'frestas', 'farois', 'grade', 'lanternas', ...PARTES_DA_CABINE]);
/** O passo do carro detalhado emite tudo de uma vez, com as partes em grupos de `gruposDaExtensao`. */
export const PECA_DETALHADA = 'detalhado';
/** O passo do carro realista, do mesmo modo: além das partes, um grupo por material e os das faces de sombra lisa. */
export const PECA_REALISTA = 'realista';
export const grupoDoMaterial = (material) => `material.${material}`;
export const PECAS = Object.freeze([...PARTES, PECA_DETALHADA, PECA_REALISTA]);
/** Os grupos de faces que não levam o material da parte: o aro das rodas com raios, e o que é escuro por dentro, o fundo da roda e a boca do
    escapamento. */
export const GRUPOS_DE_MATERIAL = Object.freeze({ aros: 'aros', fundosEscuros: 'fundosEscuros' });
function grupoDeMaterial(parte, [nome]) {
  if (parte === 'escapamento') return nome.startsWith('recorte:') ? GRUPOS_DE_MATERIAL.fundosEscuros : null;
  return parte === 'rodas' ? ({ aro: GRUPOS_DE_MATERIAL.aros, fundo: GRUPOS_DE_MATERIAL.fundosEscuros }[nome.split(':')[1]] ?? null) : null;
}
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
        origemId: ['inteiro', `Só com peca '${PECA_DETALHADA}' ou '${PECA_REALISTA}': a identidade da malha, para citar cada parte em sel:{origem:{op:'gruposDaExtensao',id,grupo}}, com o nome da parte no grupo, e ${Object.values(GRUPOS_DE_MATERIAL).join(' e ')}, as faces que não levam o material da parte; no '${PECA_REALISTA}', ${Object.keys(LISOS_DO_REALISTA).map((g) => `'${g}'`).join(', ')} e um 'material.<nome>' por material.`],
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
        `A peca '${PECA_DETALHADA}' só existe com o detalhe no detalhado, e junta todas as partes, com ${PARTES_DO_DETALHADO.join(', ')} a mais; a '${PECA_REALISTA}' só existe com o detalhe no realista, de lataria curva.`,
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

let realista = { chave: null, carro: null };
/** O carro realista dos parâmetros completos, em mm, com o último guardado, de portas fechadas: a receita o executa e a conferência o mede sem fazê-lo duas vezes. */
export function carroDe(completos) {
  const nomes = Object.values(ABERTURA_DA_PORTA);
  const chave = JSON.stringify(Object.entries(completos).filter(([nome]) => !nomes.includes(nome)));
  if (realista.chave !== chave) { const E = esqueletoDoRealista(esqueletoDaFamilia(completos)); realista = { chave, carro: { esqueleto: E, ...carroRealista(E, completos) } }; }
  return comPortasEm(realista.carro, angulosDoPedido(completos));
}
/** O carro com as portas nos ângulos dados, em graus: `corpos` são os abertos e `fechados`, os de portas fechadas, que a conferência mede. */
export const comPortasEm = (carro, angulos) => (Object.keys(angulos).length ? { ...carro, corpos: abrirPortas(carro.fechados ?? carro.corpos, carro.eixos, angulos), fechados: carro.fechados ?? carro.corpos } : carro);
function emitirRealista(contexto, { corpos }, origemId) {
  const grupos = { faces: [] };
  let base = 0;
  let face = 0;
  for (const { parte, vertices, triangulos, etiquetas } of corpos) {
    vertices.forEach((ponto, k) => contexto.emitirVertice(base + k, ponto.map((c) => c / MM)));
    triangulos.forEach((triangulo, k) => {
      contexto.emitirFace(face, triangulo.map((v) => base + v));
      for (const grupo of ['faces', parte, grupoDoMaterial(etiquetas[k].material), ...(etiquetas[k].liso ? [grupoDoLiso(etiquetas[k])] : [])]) (grupos[grupo] ??= []).push(face);
      face += 1;
    });
    base += vertices.length;
  }
  if (origemId !== undefined) contexto.declararGrupos(origemId, grupos);
}

export function implementar(contexto, argumentos = {}) {
  const { peca, origemId, ...brutos } = argumentos;
  if (!PECAS.includes(peca)) throw new Error(`carroLowpoly: peca recebeu ${JSON.stringify(peca)}; aceito: ${PECAS.join(' ou ')}`);
  const lidos = Object.fromEntries(Object.entries(brutos).map(([nome, valor]) => [nome, nome === 'estilo' || LIDO.parametros[nome]?.tipo === 'escolha' ? valor : contexto.numero(valor)]));
  const completos = conferirPedido(conferirParametros(LIDO, lidos), lidos.estilo);
  if ((peca === PECA_REALISTA) !== ehRealista(completos)) throw new Error(`carroLowpoly: a peca '${PECA_REALISTA}' e o detalhe 'realista' só andam juntos, e vieram a peca '${peca}' e o detalhe '${completos.detalhe}'`);
  if (peca === PECA_REALISTA) { emitirRealista(contexto, carroDe(completos), origemId); return; }
  if (peca === PECA_DETALHADA && !ehDetalhado(completos)) throw new Error(`carroLowpoly: a peca '${PECA_DETALHADA}' pede o detalhe no detalhado, e ele veio '${completos.detalhe}'`);
  const solido = solidoDe(completos);
  const corposDe = (parte) => (parte === 'carroceria' ? [solido.carroceria] : Object.values(solido[parte] ?? {}));
  const grupos = { faces: [] };
  let base = 0;
  let face = 0;
  for (const parte of peca === PECA_DETALHADA ? [...PARTES, ...PARTES_DO_DETALHADO] : [peca]) for (const corpo of corposDe(parte)) {
    if (peca === PECA_DETALHADA) corpo.triangulos.forEach((_, k) => {
      const outro = grupoDeMaterial(parte, corpo.faces[corpo.faceDoTriangulo[k]].nomes);
      for (const grupo of ['faces', parte, ...(outro ? [outro] : [])]) (grupos[grupo] ??= []).push(face + k);
    });
    corpo.vertices.forEach((ponto, k) => contexto.emitirVertice(base + k, ponto.map((c) => c / MM)));
    for (const triangulo of corpo.triangulos) contexto.emitirFace(face++, triangulo.map((k) => base + k));
    base += corpo.vertices.length;
  }
  if (peca === PECA_DETALHADA && origemId !== undefined) contexto.declararGrupos(origemId, grupos);
}

export const EXTENSAO = Object.freeze({ manifesto: MANIFESTO, implementacao: implementar });
