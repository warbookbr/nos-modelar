/* composicoes.js — as composições da família `carro-lowpoly`: os passos da operação própria da família (`carroLowpoly`, em
   `extensao.js`), a carroceria, as quatro rodas e os seis vidros, e, conforme os detalhes (`detalhes.js`), os para-choques e as frestas,
   com as partes nomeadas pelo pedaço conexo que um raio toca. Há uma composição por combinação dos detalhes à parte, e o `derivar`
   escolhe a da chamada: a parte sem pedaço não existe. A picape tem as suas (`CARROCERIAS`), com os vidros e as linhas dela.

   A carroceria é o pedaço tocado pelo raio que sobe na linha de centro, de 10 m abaixo do chão, no meio do entre-eixos: o fundo
   do corpo de baixo; nenhuma roda fica na linha de centro, e nenhum vidro embaixo (de cima, o raio achava o para-brisa quando ele
   passava do meio do entre-eixos, no carro curto ou no para-brisa deitado).
   Cada roda é o pedaço tocado pelo raio que sobe de baixo do chão, no centro dela na largura e um décimo do raio à frente do centro
   no comprimento, que o `derivar` calcula pelo esqueleto: a carroceria nunca desce ao chão, e o raio só acha a roda. Assim a
   parte não depende da ordem das faces nem do que a receita tem antes da chamada. Cada vidro é o pedaço tocado pelo raio
   que vem de fora para dentro: nas janelas, de 10 m do lado, na altura e no z do meio da janela; no para-brisa e no vidro
   traseiro, de 10 m de altura, na linha de centro e no z do meio da reta do vidro. Os vidros ficam no recorte da carroceria, com
   a face de fora no plano da estufa (ou, na placa, por fora dela), e o raio os acha antes dela. A carroceria que a união deixasse em dois
   pedaços sairia com faces sem parte, e a aprovação reprova. */
import { FORMATO_COMPOSICAO_PROCEDURAL } from '../../nucleo/entrada.js';
import contrato from './familia.json' with { type: 'json' };
import { NOME_DA_OPERACAO, PECA_DETALHADA, PECA_REALISTA } from './extensao.js';
import { PARTES_DO_DETALHADO } from './detalhado.js';
import { ABERTURA_DA_PORTA, LISOS_DO_REALISTA, PARTES_DA_CONSTRUCAO, ehRealista, temPortas } from './realista-pedido.js';
import { TODOS_OS_VIDROS, VIDROS } from './vidros.js';
import { sha256Hex } from '../../nucleo/sha256.js';
import { corposDaCabine } from './interior.js';

export const ID_DO_CARRO = 'carro-lowpoly.carro';
export const RODAS = Object.freeze(['dianteiraEsq', 'dianteiraDir', 'traseiraEsq', 'traseiraDir']);
export const sementeDaRoda = (roda) => `semente${roda[0].toUpperCase()}${roda.slice(1)}`;
export const sementeDoVidro = (vidro) => `sementeVidro${vidro[0].toUpperCase()}${vidro.slice(1)}`;
/** A direção do raio que acha cada vidro: de fora para dentro. */
export const DIRECAO_DO_VIDRO = Object.freeze(Object.fromEntries(TODOS_OS_VIDROS.map((v) => [v, v.endsWith('Esq') ? [-1, 0, 0] : v.endsWith('Dir') ? [1, 0, 0] : [0, -1, 0]])));
const hifens = (nome) => nome.replace(/[A-Z]/g, (l) => `-${l.toLowerCase()}`);
const p = (nome) => ({ parametro: nome });
const tipoNaComposicao = ({ tipo }) => (tipo === 'escolha' ? 'texto' : tipo);
const PARAMETROS_DA_FAMILIA = Object.keys(contrato.parametros);
/* o estilo vai junto, porque a operação confere os parâmetros de novo, e as faixas e as restrições são as dele */
const daFamilia = { ...Object.fromEntries(PARAMETROS_DA_FAMILIA.map((nome) => [nome, p(nome)])), estilo: p('estilo') };
const BAIXO = -10;

const conexo = (de, dir) => ({ onde: { conexo: { de, dir } } });

/** As sementes dos detalhes: a de cada para-choque, pelo raio que vem da ponta, e a das frestas de cada lado, pelo raio que vem do lado. */
export const PARA_CHOQUES_DA_COMPOSICAO = Object.freeze(['dianteiro', 'traseiro']);
export const LADOS_DAS_FRESTAS = Object.freeze(['Esq', 'Dir']);
export const sementeDoParaChoque = (nome) => `sementeParaChoque${nome[0].toUpperCase()}${nome.slice(1)}`;
export const sementeDaFresta = (lado) => `sementeFresta${lado}`;
export const DIRECAO_DO_PARA_CHOQUE = Object.freeze({ dianteiro: [0, 0, -1], traseiro: [0, 0, 1] });
export const DIRECAO_DA_FRESTA = Object.freeze({ Esq: [-1, 0, 0], Dir: [1, 0, 0] });

/** As luzes: cada peça pelo raio que vem de fora até ela, o farol e a grade da frente para trás e a lanterna de trás para a frente. `pedacos` dá o nome de cada pedaço da parte e a direção do raio dele. */
export const LUZES_DA_COMPOSICAO = Object.freeze({
  farois: Object.freeze({ farolEsq: [0, 0, -1], farolDir: [0, 0, -1] }),
  grade: Object.freeze({ grade: [0, 0, -1] }),
  lanternas: Object.freeze({ lanternaEsq: [0, 0, 1], lanternaDir: [0, 0, 1] }),
});
export const sementeDaLuz = (pedaco) => `semente${pedaco[0].toUpperCase()}${pedaco.slice(1)}`;

/** Os detalhes à parte, na ordem do id da composição: cada um com o pedaço do id e as partes que traz. */
export const DETALHES_A_PARTE = Object.freeze([
  { chave: 'paraChoques', id: 'para-choques', partes: ['paraChoques'] },
  { chave: 'frestas', id: 'frestas', partes: ['frestas'] },
  { chave: 'farois', id: 'farois', partes: ['farois', 'grade'] },
  { chave: 'lanternas', id: 'lanternas', partes: ['lanternas'] },
]);

/** As carrocerias que mudam os pedaços da composição, cada uma com o sufixo do id, os vidros e os pedaços das frestas, com a direção do raio
    de cada um: a de seis vidros, com as frestas das portas; a picape de cabine simples, sem as janelas de trás e com as linhas da caçamba;
    e a picape com janela atrás da porta, a estendida e a dupla. Na picape, o raio do vidro traseiro vem de trás, por cima da caçamba
    (`vidroPorTras`): a parede da cabine é em pé ou quase, e de cima ele não o acha. O SUV tem a janela fixa atrás da última porta, e o
    raio do vidro traseiro vem de trás pelo mesmo motivo. A van é como o SUV, e o furgão só tem a janela da porta da frente.
    O conversível só tem o para-brisa, a linha da tampa do porta-malas e as partes da cabine (`cabine`), uma carroceria por opção de `lugares`. */
const DA_PICAPE = Object.freeze({ vidroPorTras: true, frestas: Object.freeze({ ...DIRECAO_DA_FRESTA, DaCabineEsq: [-1, 0, 0], DaCabineDir: [1, 0, 0], DaTampaEsq: [0, 0, 1], DaTampaDir: [0, 0, 1] }) });
const DO_CONVERSIVEL = Object.freeze({ vidros: Object.freeze(['paraBrisa']), frestas: Object.freeze({ ...DIRECAO_DA_FRESTA, DaTampa: [0, -1, 0] }) });
/** A direção do raio de cada corpo da cabine aberta (`raiosDoInterior`): de cima, menos os que ficam numa face em pé. */
const DIRECAO_NA_CABINE = Object.freeze({ volante: [0, 0, 1], faixaDoMeio: [0, 0, 1], saidaDeArEsq: [0, 0, 1], saidaDeArDir: [0, 0, 1], mostradorEsq: [0, 0, 1], mostradorDir: [0, 0, 1], forroEsq: [1, 0, 0], forroDir: [-1, 0, 0] });
export const sementeDaCabine = (corpo) => `semente${corpo[0].toUpperCase()}${corpo.slice(1)}`;
export const CARROCERIAS = Object.freeze([
  Object.freeze({ id: '', vidros: VIDROS, frestas: DIRECAO_DA_FRESTA }),
  Object.freeze({ ...DA_PICAPE, id: '-picape-simples', vidros: Object.freeze(VIDROS.filter((v) => !v.startsWith('janelaTraseira'))) }),
  Object.freeze({ ...DA_PICAPE, id: '-picape-longa', vidros: VIDROS }),
  Object.freeze({ id: '-suv', vidroPorTras: true, vidros: TODOS_OS_VIDROS, frestas: DIRECAO_DA_FRESTA }),
  Object.freeze({ id: '-suv-duas', vidroPorTras: true, vidros: Object.freeze(TODOS_OS_VIDROS.filter((v) => !v.startsWith('janelaTraseira'))), frestas: DIRECAO_DA_FRESTA }),
  Object.freeze({ id: '-furgao', vidroPorTras: true, vidros: Object.freeze(VIDROS.filter((v) => !v.startsWith('janelaTraseira'))), frestas: DIRECAO_DA_FRESTA }),
  Object.freeze({ ...DO_CONVERSIVEL, id: '-aberto', cabine: corposDaCabine({ atras: true, capota: true }) }),
  Object.freeze({ ...DO_CONVERSIVEL, id: '-aberto-de-dois', cabine: corposDaCabine({ barra: true }) }),
  Object.freeze({ ...DO_CONVERSIVEL, id: '-aberto-com-barra', cabine: corposDaCabine({ atras: true, barra: true, capota: true }) }),
]);
/** A carroceria do esqueleto. */
export const carroceriaDoEsqueleto = (E) => CARROCERIAS[E.cabineAberta ? (E.cabineAberta.barra ? (E.cabineAberta.atras ? 8 : 7) : 6) : E.janelas.fixa ? (E.janelas.traseira ? 3 : 4) : E.soJanelaDaFrente ? 5 : !E.cacamba ? 0 : E.janelas.traseira ? 2 : 1];
export const DIRECAO_DO_VIDRO_EM_PE = Object.freeze([0, 0, 1]);

/** O id da composição de cada combinação dos detalhes à parte: os para-choques (o `paraChoque` no `peca`), as frestas (a `fresta` na
    `linha`), os faróis com a grade (os `farois`), e as lanternas. Sem nenhum, a composição de antes da
    camada de detalhes; com algum, `-com-` e os pedaços, ligados por `-e-`. */
export function idDaComposicao(detalhes = {}, carroceria = CARROCERIAS[0]) {
  const com = DETALHES_A_PARTE.filter(({ chave }) => detalhes[chave]).map(({ id }) => id);
  const id = `${ID_DO_CARRO}${carroceria.id}`;
  return com.length ? `${id}-com-${com.join('-e-')}` : id;
}

/* os nós de uma parte de luz: a operação que a emite, a parte de cada pedaço pelo raio dele e o sólido */
const nosDaLuz = (parte) => nosDosPedacos(parte, LUZES_DA_COMPOSICAO[parte]);
/* os de uma parte da cabine aberta */
const nosDaParte = (parte, corpos) => nosDosPedacos(parte, Object.fromEntries(corpos.map((c) => [c, DIRECAO_NA_CABINE[c] ?? [0, -1, 0]])));
function nosDosPedacos(parte, pedacos) {
  return {
    operacao: [{ id: hifens(parte), operacao: NOME_DA_OPERACAO, argumentos: { peca: parte, ...daFamilia } }],
    partes: Object.entries(pedacos).map(([pedaco, dir]) => ({ id: `parte-${hifens(pedaco)}`, operacao: 'parte', argumentos: { nome: parte, sel: conexo(p(sementeDaLuz(pedaco)), dir) } })),
    solido: [{ id: `solido-${hifens(parte)}`, operacao: 'solido', argumentos: { sel: { grupo: parte } } }],
    sementes: Object.keys(pedacos).map((pedaco) => [sementeDaLuz(pedaco), { tipo: 'vetor3' }]),
  };
}

/* A composição de uma combinação dos detalhes: a carroceria, as rodas e os vidros, sempre, e as partes `paraChoques`, `frestas`,
   `farois`, `grade` e `lanternas` quando a combinação as tem, cada uma pelo raio que vem de fora até ela (a ponta do para-choque,
   que só ele tem na altura dele; o meio do fundo da porta dianteira, onde a tira enche o sulco e a carroceria fica no fundo dele; o meio
   de cada luz, da ponta dela). */
function composicao(detalhes = {}, carroceria = CARROCERIAS[0]) {
  const cabine = Object.entries(carroceria.cabine ?? {}).map(([parte, corpos]) => nosDaParte(parte, corpos));
  const { paraChoques = false, frestas = false } = detalhes;
  const ladosDasFrestas = Object.keys(carroceria.frestas);
  const luzes = DETALHES_A_PARTE.filter(({ chave }) => detalhes[chave] && !['paraChoques', 'frestas'].includes(chave)).flatMap(({ partes }) => partes).map(nosDaLuz);
  return Object.freeze({
    formato: FORMATO_COMPOSICAO_PROCEDURAL,
    id: idDaComposicao(detalhes, carroceria),
    versao: '1.0.0',
    parametros: {
      ...Object.fromEntries(PARAMETROS_DA_FAMILIA.map((nome) => [nome, { tipo: tipoNaComposicao(contrato.parametros[nome]) }])),
      estilo: { tipo: 'texto', padrao: 'atual' },
      ...Object.fromEntries(RODAS.map((roda) => [sementeDaRoda(roda), { tipo: 'vetor3' }])),
      ...Object.fromEntries(carroceria.vidros.map((vidro) => [sementeDoVidro(vidro), { tipo: 'vetor3' }])),
      ...(paraChoques ? Object.fromEntries(PARA_CHOQUES_DA_COMPOSICAO.map((nome) => [sementeDoParaChoque(nome), { tipo: 'vetor3' }])) : {}),
      ...(frestas ? Object.fromEntries(ladosDasFrestas.map((lado) => [sementeDaFresta(lado), { tipo: 'vetor3' }])) : {}),
      ...Object.fromEntries([...luzes, ...cabine].flatMap((l) => l.sementes)),
    },
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1', 'mecanifica.parte@1'] },
    nos: [
      { id: 'carroceria', operacao: NOME_DA_OPERACAO, argumentos: { peca: 'carroceria', ...daFamilia } },
      { id: 'rodas', operacao: NOME_DA_OPERACAO, argumentos: { peca: 'rodas', ...daFamilia } },
      { id: 'vidros', operacao: NOME_DA_OPERACAO, argumentos: { peca: 'vidros', ...daFamilia } },
      ...(paraChoques ? [{ id: 'para-choques', operacao: NOME_DA_OPERACAO, argumentos: { peca: 'paraChoques', ...daFamilia } }] : []),
      ...(frestas ? [{ id: 'frestas', operacao: NOME_DA_OPERACAO, argumentos: { peca: 'frestas', ...daFamilia } }] : []),
      ...[...luzes, ...cabine].flatMap((l) => l.operacao),
      { id: 'parte-carroceria', operacao: 'parte', argumentos: { nome: 'carroceria', sel: conexo([0, BAIXO, 0], [0, 1, 0]) } },
      ...RODAS.map((roda) => ({ id: `parte-${hifens(roda)}`, operacao: 'parte', argumentos: { nome: 'rodas', sel: conexo(p(sementeDaRoda(roda)), [0, 1, 0]) } })),
      ...carroceria.vidros.map((vidro) => ({ id: `parte-vidro-${hifens(vidro)}`, operacao: 'parte', argumentos: { nome: 'vidros', sel: conexo(p(sementeDoVidro(vidro)), vidro === 'vidroTraseiro' && carroceria.vidroPorTras ? DIRECAO_DO_VIDRO_EM_PE : DIRECAO_DO_VIDRO[vidro]) } })),
      ...(paraChoques ? PARA_CHOQUES_DA_COMPOSICAO.map((nome) => ({ id: `parte-para-choque-${nome}`, operacao: 'parte', argumentos: { nome: 'paraChoques', sel: conexo(p(sementeDoParaChoque(nome)), DIRECAO_DO_PARA_CHOQUE[nome]) } })) : []),
      ...(frestas ? ladosDasFrestas.map((lado) => ({ id: `parte-fresta-${hifens(lado).replace(/^-/, '')}`, operacao: 'parte', argumentos: { nome: 'frestas', sel: conexo(p(sementeDaFresta(lado)), carroceria.frestas[lado]) } })) : []),
      ...[...luzes, ...cabine].flatMap((l) => l.partes),
      { id: 'solido-carroceria', operacao: 'solido', argumentos: { sel: { grupo: 'carroceria' } } },
      { id: 'solido-rodas', operacao: 'solido', argumentos: { sel: { grupo: 'rodas' } } },
      { id: 'solido-vidros', operacao: 'solido', argumentos: { sel: { grupo: 'vidros' } } },
      ...(paraChoques ? [{ id: 'solido-para-choques', operacao: 'solido', argumentos: { sel: { grupo: 'paraChoques' } } }] : []),
      ...(frestas ? [{ id: 'solido-frestas', operacao: 'solido', argumentos: { sel: { grupo: 'frestas' } } }] : []),
      ...[...luzes, ...cabine].flatMap((l) => l.solido),
    ],
  });
}

/* as origens dos carros detalhados e realistas começam aqui, longe das que uma receita numera à mão */
const PRIMEIRA_ORIGEM = 1_000_000;
/* as escolhas que só o realista usa ficam fora da identidade dos outros, que é a de antes delas, e as aberturas, fora da de quem não tem porta em peça */
const SO_DO_REALISTA = ['construcao', 'farol'];
const DA_ABERTURA = Object.values(ABERTURA_DA_PORTA);
const naIdentidade = (completos) => (nome) => (DA_ABERTURA.includes(nome) ? temPortas(completos) : ehRealista(completos) || !SO_DO_REALISTA.includes(nome));
/** A identidade da malha do carro detalhado e do realista, com que a composição e as seleções da receita citam as partes: sai dos parâmetros completos, para
    dois carros diferentes caberem na mesma receita. Dois iguais pedem que a receita troque `argumentos.origemId` da segunda chamada. */
export const origemDoCarro = (completos) => PRIMEIRA_ORIGEM + parseInt(sha256Hex(JSON.stringify(PARAMETROS_DA_FAMILIA.filter(naIdentidade(completos)).map((nome) => completos[nome]))).slice(0, 7), 16);
const idDoDetalhado = (carroceria) => `${ID_DO_CARRO}${carroceria.id}-detalhado`;
/** O id da composição do carro detalhado: a do carro fechado, ou a da cabine aberta de cada opção de `lugares`. */
export const idDaComposicaoDetalhada = (E) => idDoDetalhado(E.cabineAberta ? carroceriaDoEsqueleto(E) : CARROCERIAS[0]);
/* A composição do carro detalhado: um passo da operação, que emite todas as partes, e cada parte pelo grupo de faces que a operação lhe
   deu, sem raio: são mais de quarenta corpos, e muitos ficam dentro de outros. As partes são as mesmas em todo carro fechado. */
function composicaoDetalhada(carroceria) {
  const partes = ['carroceria', 'rodas', 'vidros', 'paraChoques', 'farois', 'grade', 'lanternas', ...Object.keys(carroceria.cabine ?? {}), ...PARTES_DO_DETALHADO];
  return Object.freeze({
    formato: FORMATO_COMPOSICAO_PROCEDURAL,
    id: idDoDetalhado(carroceria),
    versao: '1.1.0',
    parametros: { ...Object.fromEntries(PARAMETROS_DA_FAMILIA.map((nome) => [nome, { tipo: tipoNaComposicao(contrato.parametros[nome]) }])), estilo: { tipo: 'texto', padrao: 'atual' }, origemId: { tipo: 'inteiro' } },
    artefatos: { entra: [], sai: ['mecanifica.malha-poligonal@1', 'mecanifica.parte@1'] },
    nos: [
      { id: 'carro', operacao: NOME_DA_OPERACAO, argumentos: { peca: PECA_DETALHADA, origemId: p('origemId'), ...daFamilia } },
      ...partes.map((parte) => ({ id: `parte-${hifens(parte)}`, operacao: 'parte', argumentos: { nome: parte, sel: { origem: { op: 'gruposDaExtensao', id: p('origemId'), grupo: parte } } } })),
      ...partes.map((parte) => ({ id: `solido-${hifens(parte)}`, operacao: 'solido', argumentos: { sel: { grupo: parte } } })),
    ],
  });
}
const COMPOSICOES_DO_DETALHADO = CARROCERIAS.filter((c, k) => k === 0 || c.cabine).map(composicaoDetalhada);

/** O id da composição do carro realista, por construção. */
export const idDoRealista = ({ construcao }) => `${ID_DO_CARRO}-realista${construcao === 'inteiro' ? '' : `-${construcao}`}`;
/* a composição do carro realista é a do detalhado com as partes dele, e mais dois passos, que deixam lisa a sombra da chapa e das voltas; só o refletor
   de facetas fica de fora */
const COMPOSICOES_DO_REALISTA = Object.entries(PARTES_DA_CONSTRUCAO).map(([construcao, partes]) => {
  const base = composicaoDetalhada(CARROCERIAS[0]);
  const daOrigem = (grupo) => ({ origem: { op: 'gruposDaExtensao', id: p('origemId'), grupo } });
  return Object.freeze({
    ...base, id: idDoRealista({ construcao }), versao: '1.0.0',
    nos: [
      { ...base.nos[0], argumentos: { ...base.nos[0].argumentos, peca: PECA_REALISTA } },
      ...partes.map((parte) => ({ id: `parte-${hifens(parte)}`, operacao: 'parte', argumentos: { nome: parte, sel: daOrigem(parte) } })),
      ...Object.entries(LISOS_DO_REALISTA).map(([grupo, angulo]) => ({ id: hifens(grupo), operacao: 'liso', argumentos: { angulo, sel: daOrigem(grupo) } })),
      ...partes.map((parte) => ({ id: `solido-${hifens(parte)}`, operacao: 'solido', argumentos: { sel: { grupo: parte } } })),
    ],
  });
});

export const COMPOSICAO_DO_CARRO = composicao();
/* por carroceria, uma composição por combinação dos detalhes à parte, na ordem binária deles: a primeira é a de antes da camada */
export const COMPOSICOES = Object.freeze(CARROCERIAS.flatMap((carroceria, c) => Array.from({ length: 2 ** DETALHES_A_PARTE.length }, (_, k) => (c === 0 && k === 0
  ? COMPOSICAO_DO_CARRO
  : composicao(Object.fromEntries(DETALHES_A_PARTE.map(({ chave }, i) => [chave, Boolean(k & (1 << i))])), carroceria)))).concat(COMPOSICOES_DO_DETALHADO, COMPOSICOES_DO_REALISTA));
