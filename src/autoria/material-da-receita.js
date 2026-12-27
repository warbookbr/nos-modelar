/* material-da-receita.js — o normalizador único do material declarado em `MATERIAIS` da receita.
 *
 * POR QUE ELE EXISTE. O material da receita era lido em cinco lugares, cada um com a sua lista de campos e o seu padrão: o adaptador
 * do Three.js (`adaptar-three.js`: cor, aspereza, metalicidade, emissivo, mistura, opacidade), o adaptador da Oficina
 * (`procedural/nucleo/adaptador.js`: cor, emissivo, aspereza, semLuz, contorno, mistura, opacidade), a descrição das partes
 * (`descrever-partes.js`: as oito propriedades que a revisão persiste), o exportador OBJ (`exportar-obj.mjs`: tipo, cor,
 * metalicidade, aspereza, brilho e os extras da textura) e o módulo de textura (`modulos/textura`: acabamento, desgaste, veio,
 * borda, tabuas, ferrugem, manchas, rasgos). Nenhum recusava campo que não conhecia, então um campo escrito errado (ou ainda não
 * traduzido) era ignorado em silêncio e o modelador só descobria pela imagem.
 *
 * O CONTRATO. `normalizarMaterial(nome, definicao)` confere a declaração de UM material e devolve o material completo, com todo
 * campo presente, no valor declarado ou no padrão da tabela `CAMPOS`. Campo fora da tabela é recusado com o nome do campo e a
 * lista dos aceitos; valor fora da faixa é recusado com a faixa. Os campos que já existiam mantêm o sentido e o padrão que o
 * adaptador do Three.js lhes dava (aspereza 0,68; metalicidade 0,12; emissivo 0; opacidade 1, ou 0,58 quando a mistura é
 * transparente), de modo que a cena das receitas de hoje não muda.
 *
 * Isto é o contrato, não a tradução: o efeito de cada campo na cena do Three.js está declarado em `EFEITO_DOS_CAMPOS`, de
 * `adaptar-three.js`, e `tools/modelar/campos-de-material.mjs` confere que todo campo desta tabela tem declaração lá.
 *
 * Nada aqui lê disco, relógio ou acaso: a mesma declaração dá sempre o mesmo material. */

import { normalizarImagem } from '../../modulos/textura/src/imagem-de-cor.js';
import { OPACIDADE_TRANSPARENTE_PADRAO } from '../../procedural/nucleo/adaptador.js';

const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

const faixa = (min, max, padrao, unidade = '') => ({ tipo: 'numero', min, max, padrao, unidade });
const inteiro = (min, max, padrao) => ({ tipo: 'inteiro', min, max, padrao });
const opcao = (opcoes, padrao) => ({ tipo: 'opcao', opcoes, padrao });

/* A tabela é a fonte única: o validador, os padrões e a lista de campos aceitos saem dela. `padrao: null` quer dizer "sem valor
   declarado", que cada consumidor trata como já tratava (a cor cai na da face ou na cor padrão da cena; o tipo da textura sai
   do nome do material no exportador). */
export const CAMPOS = Object.freeze({
  /* os que já existiam */
  tipo: opcao(['liso', 'metal', 'madeira', 'tecido'], null),
  cor: { tipo: 'cor', padrao: null },
  mistura: opcao(['opaco', 'recorte', 'transparente'], 'opaco'),
  opacidade: faixa(0, 1, null),
  aspereza: faixa(0, 1, 0.68),
  metalicidade: faixa(0, 1, 0.12),
  emissivo: faixa(0, 8, 0),
  semLuz: { tipo: 'booleano', padrao: false },
  contorno: faixa(0, 8, 0),
  acabamento: opcao(['pintado', 'escovado'], null),
  brilho: faixa(0, 1, null),
  desgaste: faixa(0, 1, 0),
  veio: faixa(0, 10, 1),
  borda: faixa(0, 1, 0),
  tabuas: inteiro(0, 32, 0),
  ferrugem: faixa(0, 1, 0),
  manchas: faixa(0, 1, 0),
  rasgos: faixa(0, 1, 0),
  /* os novos do plano de materiais realistas */
  verniz: faixa(0, 1, 0),
  asperezaDoVerniz: faixa(0, 1, 0.05),
  transmissao: faixa(0, 1, 0),
  indiceDeRefracao: faixa(1, 2.5, 1.5),
  tomDoVidro: { tipo: 'cor', padrao: null },
  flocos: faixa(0, 1, 0),
  relevo: { tipo: 'relevo', padrao: null },
  /* a imagem de cor, por gerador (`modulos/textura/src/imagem-de-cor.js`): cai no lugar que cada face traz (`face.uv`) */
  imagem: { tipo: 'imagem', padrao: null },
});

export const CAMPOS_ACEITOS = Object.freeze(Object.keys(CAMPOS));

/* OS CAMPOS QUE A REVISÃO PERSISTE: os oito que a revisão já gravava, na mesma ordem, e os sete novos. Persistem-se só os
   declarados (campo ausente não entra), então a revisão já gravada, sem campo novo, segue idêntica. Os campos da textura (tipo,
   acabamento, brilho, desgaste e afins) seguem fora da revisão, como sempre estiveram: incluí-los mudaria as revisões gravadas. */
export const CAMPOS_DA_APARENCIA = Object.freeze([
  'cor', 'emissivo', 'aspereza', 'metalicidade', 'semLuz', 'contorno', 'mistura', 'opacidade',
  'verniz', 'asperezaDoVerniz', 'transmissao', 'indiceDeRefracao', 'tomDoVidro', 'flocos', 'relevo', 'imagem',
]);

/* O relevo é um objeto declarado por tipo. A escala é o período do padrão em milímetro (o passo do prisma, o passo do desenho da
   banda, a altura da letra, o grão); o padrão de cada tipo é o de uma peça de tamanho de carro. A intensidade é a profundidade
   relativa, de 0 (liso) a 1 (a mais funda que o mapa suporta). */
export const RELEVOS = Object.freeze({
  prismas: { escala: faixa(0.5, 100, 6, 'mm'), intensidade: faixa(0, 1, 0.5), projecao: 'caixa' },
  bandaDeRodagem: { escala: faixa(2, 200, 15, 'mm'), intensidade: faixa(0, 1, 0.6), projecao: 'cilindrica' },
  letras: { escala: faixa(2, 100, 12, 'mm'), intensidade: faixa(0, 1, 0.5), projecao: 'cilindrica' },
  granulado: { escala: faixa(0.05, 5, 0.4, 'mm'), intensidade: faixa(0, 1, 0.35), projecao: 'caixa' },
  /* a face lateral de peça redonda com marcações: a medida principal (a escala é a altura dela), textos menores, anéis, faixa serrilhada e grão fino */
  flanco: { escala: faixa(3, 30, 6.5, 'mm'), intensidade: faixa(0, 1, 0.7), projecao: 'cilindrica' },
});

/* A PROJEÇÃO diz como a coordenada de textura nasce da malha (`coordenada-de-textura.js`): `plana` projeta no plano normal ao
   `eixo`; `cilindrica` enrola em volta da linha do `eixo` pelo centro da caixa da parte (u = ângulo × raio, v ao longo do eixo);
   `caixa` escolhe por triângulo o eixo dominante da normal. O `eixo` (x, y ou z, padrão y) vale para `plana` e `cilindrica`. */
export const PROJECOES = Object.freeze(['plana', 'cilindrica', 'caixa']);
export const EIXOS_DA_PROJECAO = Object.freeze(['x', 'y', 'z']);

/* O DESENHO só existe na banda de rodagem. `costelas` (o padrão) é o de pneu de furgão: sulcos retos em volta formando costelas
   contínuas, cortes laterais curtos nos ombros e lamelas finas nos blocos. `v` é o direcional: as garras dos dois lados,
   espelhadas, se encontram no centro em forma de seta. A escala da banda é o passo dos blocos em volta. */
export const DESENHOS_DA_BANDA = Object.freeze(['costelas', 'v']);

export const TIPOS_DE_RELEVO = Object.freeze(Object.keys(RELEVOS));

const CAMPOS_DO_RELEVO = Object.freeze(['tipo', 'escala', 'intensidade', 'projecao', 'eixo', 'desenho']);

/* O RELEVO COMPOSTO é uma lista de relevos, cada um com a `regiao` da parte que ele cobre, para um só material levar dois desenhos
   (a banda e as letras do pneu). A região é medida no `eixo` do próprio item, por face: `lado` 'tampa' pega a face cuja normal fica
   quase paralela ao eixo (|n·eixo| > 0,8, o mesmo limite da projeção cilíndrica) e 'lateral' a demais; `faixa` [de, até] pega a face
   cujo centro cai nessa fração da extensão da parte ao longo do eixo (0 é o mínimo, 1 o máximo; de incluso, até excluso, e o 1
   incluso). Com os dois, valem juntos. Cada face fica com o PRIMEIRO item da lista que a pega; só o último item pode vir sem
   região, e então pega o resto. A face que nenhum item pega fica sem relevo. */
export const LADOS_DA_REGIAO = Object.freeze(['tampa', 'lateral']);
const CAMPOS_DA_REGIAO = Object.freeze(['lado', 'faixa']);
export const MAXIMO_DE_RELEVOS = 8;

function regiaoNormalizada(nome, campo, valor) {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) {
    throw recusa(nome, campo, `precisa ser objeto { lado?, faixa? } (recebido ${dizer(valor)}).`);
  }
  for (const chave of Object.keys(valor)) {
    if (!CAMPOS_DA_REGIAO.includes(chave)) throw recusa(nome, `${campo}.${chave}`, `desconhecido. Aceitos em regiao: ${CAMPOS_DA_REGIAO.join(', ')}.`);
  }
  if (valor.lado === undefined && valor.faixa === undefined) throw recusa(nome, campo, 'precisa declarar lado, faixa ou os dois.');
  const saida = {};
  if (valor.lado !== undefined) {
    if (!LADOS_DA_REGIAO.includes(valor.lado)) throw recusa(nome, `${campo}.lado`, `precisa ser um de ${LADOS_DA_REGIAO.join(', ')} (recebido ${dizer(valor.lado)}).`);
    saida.lado = valor.lado;
  }
  if (valor.faixa !== undefined) {
    const f = valor.faixa;
    const ok = Array.isArray(f) && f.length === 2 && f.every((x) => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= 1) && f[0] < f[1];
    if (!ok) throw recusa(nome, `${campo}.faixa`, `precisa ser [de, até] com 0 <= de < até <= 1 (recebido ${JSON.stringify(f)}).`);
    saida.faixa = Object.freeze([Object.is(f[0], -0) ? 0 : f[0], f[1]]);
  }
  return Object.freeze(saida);
}

function relevoComposto(nome, lista) {
  if (lista.length === 0 || lista.length > MAXIMO_DE_RELEVOS) {
    throw recusa(nome, 'relevo', `composto precisa ter de 1 a ${MAXIMO_DE_RELEVOS} itens (recebido ${lista.length}).`);
  }
  return Object.freeze(lista.map((item, i) => {
    const campo = `relevo[${i}]`;
    if (!item || typeof item !== 'object' || Array.isArray(item)) throw recusa(nome, campo, `precisa ser objeto (recebido ${dizer(item)}).`);
    const { regiao, ...resto } = item;
    if (regiao === undefined && i < lista.length - 1) {
      throw recusa(nome, `${campo}.regiao`, 'falta: só o último item do relevo composto pode vir sem região (ele pega o resto da parte).');
    }
    const simples = relevoNormalizado(nome, resto, campo);
    return Object.freeze(regiao === undefined ? { ...simples } : { ...simples, regiao: regiaoNormalizada(nome, `${campo}.regiao`, regiao) });
  }));
}

const dizer = (v) => (typeof v === 'string' ? JSON.stringify(v) : String(v));

function recusa(nome, campo, motivo) {
  return new Error(`material '${nome}': campo '${campo}' ${motivo}`);
}

function numeroNaFaixa(nome, campo, valor, spec) {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) {
    throw recusa(nome, campo, `precisa ser número entre ${spec.min} e ${spec.max} (recebido ${dizer(valor)}).`);
  }
  if (valor < spec.min || valor > spec.max) {
    throw recusa(nome, campo, `fora da faixa ${spec.min} a ${spec.max}${spec.unidade ? ` ${spec.unidade}` : ''} (recebido ${valor}).`);
  }
  return Object.is(valor, -0) ? 0 : valor;
}

function relevoNormalizado(nome, valor, campo = 'relevo') {
  if (campo === 'relevo' && Array.isArray(valor)) return relevoComposto(nome, valor);
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) {
    throw recusa(nome, campo, `precisa ser objeto { tipo, escala?, intensidade?, projecao?, eixo?, desenho? } ou lista deles com regiao (recebido ${dizer(valor)}).`);
  }
  for (const chave of Object.keys(valor)) {
    if (!CAMPOS_DO_RELEVO.includes(chave)) {
      throw recusa(nome, `${campo}.${chave}`, `desconhecido. Aceitos em relevo: ${CAMPOS_DO_RELEVO.join(', ')}.`);
    }
  }
  if (!TIPOS_DE_RELEVO.includes(valor.tipo)) {
    throw recusa(nome, `${campo}.tipo`, `precisa ser um de ${TIPOS_DE_RELEVO.join(', ')} (recebido ${dizer(valor.tipo)}).`);
  }
  const spec = RELEVOS[valor.tipo];
  const escala = valor.escala === undefined ? spec.escala.padrao : numeroNaFaixa(nome, `${campo}.escala`, valor.escala, spec.escala);
  const intensidade = valor.intensidade === undefined
    ? spec.intensidade.padrao
    : numeroNaFaixa(nome, `${campo}.intensidade`, valor.intensidade, spec.intensidade);
  const projecao = valor.projecao === undefined ? spec.projecao : valor.projecao;
  if (!PROJECOES.includes(projecao)) throw recusa(nome, `${campo}.projecao`, `precisa ser um de ${PROJECOES.join(', ')} (recebido ${dizer(valor.projecao)}).`);
  const eixo = valor.eixo === undefined ? 'y' : valor.eixo;
  if (!EIXOS_DA_PROJECAO.includes(eixo)) throw recusa(nome, `${campo}.eixo`, `precisa ser um de ${EIXOS_DA_PROJECAO.join(', ')} (recebido ${dizer(valor.eixo)}).`);
  const saida = { tipo: valor.tipo, escala, intensidade, projecao, eixo };
  if (valor.tipo === 'bandaDeRodagem') {
    saida.desenho = valor.desenho === undefined ? 'costelas' : valor.desenho;
    if (!DESENHOS_DA_BANDA.includes(saida.desenho)) throw recusa(nome, `${campo}.desenho`, `precisa ser um de ${DESENHOS_DA_BANDA.join(', ')} (recebido ${dizer(valor.desenho)}).`);
  } else if (valor.desenho !== undefined) {
    throw recusa(nome, `${campo}.desenho`, `só existe no relevo bandaDeRodagem (o relevo é ${valor.tipo}).`);
  }
  return Object.freeze(saida);
}

function campoNormalizado(nome, campo, valor) {
  const spec = CAMPOS[campo];
  switch (spec.tipo) {
    case 'numero': return numeroNaFaixa(nome, campo, valor, spec);
    case 'inteiro':
      if (!Number.isInteger(valor)) throw recusa(nome, campo, `precisa ser inteiro entre ${spec.min} e ${spec.max} (recebido ${dizer(valor)}).`);
      return numeroNaFaixa(nome, campo, valor, spec);
    case 'cor':
      if (typeof valor !== 'string' || !HEX.test(valor)) throw recusa(nome, campo, `precisa ser cor hexadecimal #rgb ou #rrggbb (recebido ${dizer(valor)}).`);
      return valor;
    case 'booleano':
      if (typeof valor !== 'boolean') throw recusa(nome, campo, `precisa ser verdadeiro ou falso (recebido ${dizer(valor)}).`);
      return valor;
    case 'opcao':
      if (!spec.opcoes.includes(valor)) throw recusa(nome, campo, `precisa ser um de ${spec.opcoes.join(', ')} (recebido ${dizer(valor)}).`);
      return valor;
    case 'relevo': return relevoNormalizado(nome, valor);
    case 'imagem': try { return normalizarImagem(valor); } catch (erro) { throw recusa(nome, campo, erro.message); }
    default: throw new Error(`material-da-receita: tipo de campo '${spec.tipo}' sem validador.`);
  }
}

/**
 * Confere a declaração de um material e a devolve completa. `definicao` ausente ou `undefined` é o material sem declaração
 * (a face cita um nome que a receita não declara), que vale como todos os padrões, como o adaptador sempre tratou.
 */
export function normalizarMaterial(nome, definicao = {}) {
  if (definicao === null || typeof definicao !== 'object' || Array.isArray(definicao)) {
    throw new Error(`material '${nome}': a declaração precisa ser objeto de campos (recebido ${dizer(definicao)}). Aceitos: ${CAMPOS_ACEITOS.join(', ')}.`);
  }
  for (const campo of Object.keys(definicao)) {
    if (!Object.hasOwn(CAMPOS, campo)) {
      throw new Error(`material '${nome}': campo '${campo}' desconhecido. Aceitos: ${CAMPOS_ACEITOS.join(', ')}.`);
    }
  }
  const saida = {};
  for (const campo of CAMPOS_ACEITOS) {
    const valor = definicao[campo];
    saida[campo] = valor === undefined ? CAMPOS[campo].padrao : campoNormalizado(nome, campo, valor);
  }
  /* A imagem usa a coordenada que a face traz, e o relevo e os flocos, a que sai da projeção: a malha leva uma só. A cor é a da imagem, e uma cor declarada se perderia. */
  if (saida.imagem) for (const [campo, tem, por] of [['relevo', saida.relevo, 'o relevo usa outra coordenada de textura'], ['flocos', saida.flocos > 0, 'os flocos usam outra coordenada de textura'], ['cor', saida.cor, 'a cor sai da imagem']]) {
    if (tem) throw recusa(nome, 'imagem', `não vale junto com '${campo}': ${por}. Tire um dos dois.`);
  }
  /* A opacidade padrão depende da mistura, como no adaptador do Three.js: 0,58 quando é transparente, 1 nos demais. */
  if (saida.opacidade === null) saida.opacidade = saida.mistura === 'transparente' ? OPACIDADE_TRANSPARENTE_PADRAO : 1;
  return Object.freeze(saida);
}

/* AS ORIGENS DE UM CAMPO NO MATERIAL EFETIVO: `padrao` quando nem a receita nem a base o declaram, `base` quando vem da base
   nomeada que a receita estende, `receita` quando a receita o declara (por cima da base, se houver). */
export const ORIGENS_DO_CAMPO = Object.freeze(['padrao', 'base', 'receita']);

/**
 * O material efetivo com a origem de cada campo. `base` é a declaração de que a receita parte (a base nomeada da biblioteca,
 * quando ela existir); a declaração da receita vale campo a campo por cima dela, e o que nenhuma das duas declara fica no
 * padrão. Os valores são os de `normalizarMaterial` sobre a junção, então o material efetivo é o mesmo que a cena usa. A
 * opacidade que nenhuma declara sai da mistura e conta como `padrao`.
 */
export function materialEfetivo(nome, definicao = {}, { base = null } = {}) {
  const daBase = base === null ? {} : base;
  /* as duas declarações passam pelo validador sozinhas, para a recusa dizer de qual veio o campo errado */
  normalizarMaterial(`${nome} (base)`, daBase);
  normalizarMaterial(nome, definicao);
  const valores = normalizarMaterial(nome, { ...daBase, ...definicao });
  const origem = {};
  for (const campo of CAMPOS_ACEITOS) {
    if (definicao[campo] !== undefined) origem[campo] = 'receita';
    else if (daBase[campo] !== undefined) origem[campo] = 'base';
    else origem[campo] = 'padrao';
  }
  return Object.freeze({ valores, origem: Object.freeze(origem) });
}

/** Normaliza o dicionário `MATERIAIS` inteiro, nome a nome, na ordem declarada. */
export function normalizarMateriais(materiais = {}) {
  if (materiais === null || typeof materiais !== 'object' || Array.isArray(materiais)) {
    throw new Error(`MATERIAIS precisa ser um dicionário nome -> declaração (recebido ${dizer(materiais)}).`);
  }
  const saida = {};
  for (const [nome, definicao] of Object.entries(materiais)) saida[nome] = normalizarMaterial(nome, definicao);
  return saida;
}
