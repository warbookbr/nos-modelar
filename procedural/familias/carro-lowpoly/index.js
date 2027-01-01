/* index.js — a família carro-lowpoly carregada: o contrato `familia.json`, a composição, o `derivar` e a operação própria
   `carroLowpoly` (`extensao.js`), que gera o sólido pelas camadas (`solido.js`). O registro do produto
   (`procedural/familias/index.js`) importa `CARRO_LOWPOLY` daqui.

   `parametrosDoCarro` completa os parâmetros com os padrões e recusa o desconhecido, o que sai da faixa, a opção que o contrato não
   lista (só as que têm forma construída) e a restrição violada, com as mensagens de `conferirParametros`
   (src/autoria/chamar-familia.js), as mesmas do `chamar`. `carroLowpoly` devolve o sólido, fora de uma receita, e
   `bolsoesDaCarroceria`, `arosDasRodas`, `pisoDaCacamba` e `interiorDoVao`, as seleções das faces a que a receita dá outro material.
   `montagemDoCarro` devolve as partes, os contatos, a ilha e as formas que a receita declara. */
import { conferirParametros, coresDoEstilo, definirFamilia } from '../../../src/autoria/chamar-familia.js';
import { CONTRATO } from './contrato.js';
import { COMPOSICOES } from './composicoes.js';
import { derivar } from './derivar.js';
import { EXTENSAO } from './extensao.js';
import { solidoDoCarro } from './solido.js';
import { bolsoesDasRodas } from './camadas.js';
import { ESCOLHAS_DO_REALISTA, esqueletoDaFamilia } from './contornos.js';
import { RAIO_DO_ARO } from './roda.js';
import { MATERIAL_DO_DETALHADO, ehDetalhado } from './detalhado.js';
import { MATERIAIS_NOVOS, MATERIAL_DO_REALISTA, conferirPedido, ehRealista, materiaisDoRealista } from './realista-pedido.js';
import { origemDoCarro } from './composicoes.js';
import { GRUPOS_DE_MATERIAL, carroDe, comPortasEm, grupoDoMaterial } from './extensao.js';
import { montagemDosParametros } from './montagem.js';

export { CONTRATO, MATERIAIS_NOVOS, MATERIAL_DO_DETALHADO, MATERIAL_DO_REALISTA };
export const CARRO_LOWPOLY = definirFamilia({ contrato: CONTRATO, composicoes: COMPOSICOES, derivar, extensoes: [EXTENSAO] });
export const CONTRATO_LIDO = CARRO_LOWPOLY.contrato;

/** As escolhas que só valem com uma opção de outra, para a ficha do gerador (`tools/cerebro/gerador.mjs`) as mostrar a quem pede aquela opção. */
export const ESCOLHAS_SO_COM = Object.freeze({ detalhe: { realista: ESCOLHAS_DO_REALISTA }, perfilDaTraseira: { picape: ['cabine'], conversivel: ['lugares'] } });

/** Os parâmetros completos e conferidos de uma chamada; recusa com `ErroChamadaDeFamilia`. */
export function parametrosDoCarro(parametros = {}) {
  return conferirPedido(conferirParametros(CONTRATO_LIDO, parametros), parametros.estilo);
}

/** O carro low poly pelos parâmetros (o que não vier sai do padrão do contrato, o carro de base). O realista não é este sólido: é o de `carroRealistaDe`. */
export function carroLowpoly(parametros = {}) {
  return solidoDoCarro(parametrosDoCarro(parametros));
}
/** O carro realista pelos parâmetros, em mm, com o esqueleto, o campo da chapa, os contornos e os corpos (`realista.js`). Nas construções `portas` e `interior`,
    `angulos` põe cada porta em qualquer ângulo do curso, `{ dianteiraEsq: 30 }`, no lugar das posições do pedido. */
export function carroRealistaDe(parametros = {}, angulos = null) {
  const completos = parametrosDoCarro({ ...parametros, detalhe: 'realista' });
  if (angulos && completos.construcao === 'inteiro') throw new Error("carro realista: só as construcoes 'portas' e 'interior' têm porta que abre");
  const carro = carroDe(completos);
  if (!angulos) return carro;
  return comPortasEm({ ...carro, corpos: carro.fechados ?? carro.corpos }, angulos);
}

/* os parâmetros da família numa chamada, sem as sementes */
const daFamilia = (parametros) => Object.fromEntries(Object.entries(parametros).filter(([nome]) => nome === 'perfil' || nome === 'estilo' || Object.hasOwn(CONTRATO_LIDO.parametros, nome)));
/**
 * Os materiais do estilo para a receita, `{ lataria: { tipo: 'liso', cor }, ... }`, para pôr por cima dos `MATERIAIS` do carro de base:
 * `{ ...MATERIAIS, ...materiaisDoEstilo('brinquedo', { lataria: '#2f9e63' }) }`. `trocas` são as cores que quem pede escolhe, a da lataria
 * primeiro. O estilo `atual` devolve só elas.
 */
export function materiaisDoEstilo(estilo, trocas = {}) {
  return Object.fromEntries(Object.entries(coresDoEstilo(CONTRATO_LIDO, estilo, trocas)).map(([material, cor]) => [material, { tipo: 'liso', cor }]));
}

/** O que a receita declara do carro, `{ partes, contatos, ilhas, formas, partesDoPlano, criterios }`: as partes que saem do pedido, os pares que
    se tocam por desenho, a ilha das rodas, a forma de cada parte e o que o PLANO diz delas (`montagem.js`). Recebe a TABELA da receita ou os argumentos da chamada. */
export const montagemDoCarro = (parametros = {}) => montagemDosParametros(parametrosDoCarro(daFamilia(parametros)));

/* o ângulo, em graus, até onde uma face do aro se afasta do eixo da roda: a borda inclinada chega a 65 no pneu mais largo da faixa */
const ATE_DO_ARO = 80;
/* de onde vem o raio que toca o centro da roda, em metro */
const DE_FORA = 10;
/* de onde desce o raio que toca o piso da caçamba, em metro */
const ACIMA = 10;
/** A seleção das faces do aro de cada roda (`roda.js`), em metro, para a receita dar a elas um material: `[{ nome, sel }]`, vazia no aro
    `liso`. São as faces que olham para fora a menos do raio do aro (o meio de uma face do flanco fica além dele, em qualquer número de
    lados), ligadas à que o raio de fora toca no centro: sem ele, o lado de dentro da roda oposta, no mesmo eixo, entrava na seleção. Recebe os parâmetros da chamada, como `bolsoesDaCarroceria`. */
export function arosDasRodas(parametros = {}) {
  const completos = parametrosDoCarro(daFamilia(parametros));
  const { A, aro } = esqueletoDaFamilia(completos);
  if (aro !== 'calota' || ehRealista(completos)) return [];
  if (ehDetalhado(completos)) return [doDetalhado(GRUPOS_DE_MATERIAL.aros, parametros, completos)];
  const m = (mm) => mm / 1000;
  return [['dianteira', A.zD], ['traseira', A.zT]].flatMap(([eixo, z]) => [['Esq', 1], ['Dir', -1]].map(([lado, sx]) => ({
    nome: `aro${eixo[0].toUpperCase()}${eixo.slice(1)}${lado}`,
    sel: { grupo: 'rodas', onde: { normal: { dir: [sx, 0, 0], ate: ATE_DO_ARO }, radial: { eixo: 'x', por: [0, m(A.R), m(z)], max: m(RAIO_DO_ARO * A.R) }, conexo: { de: [sx * DE_FORA, m(A.R), m(z)], dir: [-sx, 0, 0] } } },
  })));
}
/* a origem é a da chamada, quando os parâmetros são os argumentos dela, ou a que `derivar` daria a eles */
const doDetalhado = (grupo, { origemId }, completos) => ({ nome: grupo, sel: { origem: { op: 'gruposDaExtensao', id: origemId ?? origemDoCarro(completos), grupo } } });
/** A seleção do fundo escuro das rodas com raios e da boca do escapamento, para a receita dar a eles o material do bolsão: vazia no carro simples. */
export function fundosEscuros(parametros = {}) {
  const completos = parametrosDoCarro(daFamilia(parametros));
  return ehDetalhado(completos) ? [doDetalhado(GRUPOS_DE_MATERIAL.fundosEscuros, parametros, completos)] : [];
}
/** O material de cada face do carro realista, `[{ usa, sel }]`, para a receita aplicar depois das partes: uma peça dele tem mais de um. Vazia nos
    outros níveis. */
export function materiaisDasFaces(parametros = {}) {
  const completos = parametrosDoCarro(daFamilia(parametros));
  return ehRealista(completos) ? materiaisDoRealista(completos).map((usa) => ({ usa, sel: doDetalhado(grupoDoMaterial(usa), parametros, completos).sel })) : [];
}
/** A seleção do piso da caçamba da picape, só o fundo, sem a borda nem as laterais: `null` nos outros perfis. */
export function pisoDaCacamba(parametros = {}) {
  const completos = parametrosDoCarro(daFamilia(parametros));
  const { cacamba } = esqueletoDaFamilia(completos);
  /* no carro realista o material do piso já vem por face */
  if (!cacamba || ehRealista(completos)) return null;
  /* o pedaço de faces deitadas que o raio de cima toca na linha de centro: o alto dos volumes e a borda se separam dele por paredes */
  const meio = (cacamba.zTras + cacamba.zFrente) / 2000;
  return { grupo: 'carroceria', onde: { normal: { dir: [0, 1, 0], ate: 1 }, conexo: { de: [0, ACIMA, meio], dir: [0, -1, 0] } } };
}

/** As seleções das faces de dentro do vão do conversível, em metro: `[{ nome, sel }]`, o `piso`, a `prateleira`, atrás do último banco, e as
    paredes (`paredeEsq`, `paredeDir`, `paredeDaFrente`, `paredeDeTras`, `paredeDoFim`). Sem outro material elas saem na cor da lataria. Vazia
    nos outros perfis. */
export function interiorDoVao(parametros = {}) {
  const { cabineAberta: M } = esqueletoDaFamilia(parametrosDoCarro(daFamilia(parametros)));
  if (!M) return [];
  const m = (mm) => mm / 1000;
  const noMeio = (M.zFrente + M.zPB - M.paredeDeTras(M.piso)) / 2;
  const L = Math.hypot(1, M.k);
  const faces = {
    piso: [[0, M.borda, noMeio], [0, -1, 0]],
    prateleira: [[0, M.borda, (M.zFim + M.zPB - M.paredeDeTras(M.prateleira)) / 2], [0, -1, 0]],
    paredeEsq: [[0, M.piso + 50, noMeio], [1, 0, 0]],
    paredeDir: [[0, M.piso + 50, noMeio], [-1, 0, 0]],
    paredeDaFrente: [[0, M.piso + 50, noMeio], [0, 0, 1]],
    paredeDeTras: [[0, M.piso + 50, noMeio], [0, 0, -1], [0, M.k / L, 1 / L]],
    paredeDoFim: [[0, (M.prateleira + M.borda) / 2, M.zFim + 20], [0, 0, -1]],
  };
  return Object.entries(faces).map(([nome, [de, dir, normal]]) => ({ nome, sel: { grupo: 'carroceria', onde: { normal: { dir: normal ?? dir.map((v) => -v), ate: 1 }, conexo: { de: de.map(m), dir } } } }));
}

/* de onde sobe o raio que toca o fundo da caixa de roda, em metro */
const ABAIXO = -10;
/** A seleção das faces de cada bolsão de roda na carroceria (`bolsoesDasRodas`, em camadas.js), em metro, para a receita dar a elas
    um material: `[{ nome, sel }]`. Recebe os parâmetros da chamada (os argumentos de `derivar`, com as sementes, que ficam de fora). */
export function bolsoesDaCarroceria(parametros = {}) {
  const completos = parametrosDoCarro(daFamilia(parametros));
  if (ehRealista(completos)) return [];
  const { A, cacamba } = esqueletoDaFamilia(completos);
  const m = (mm) => mm / 1000;
  /* na picape, a caçamba tem faces à mesma distância do eixo; o pedaço ligado ao fundo da caixa, que o raio de baixo toca, é o do bolsão */
  return bolsoesDasRodas(A, cacamba).map(({ nome, por, raio, menos }) => ({
    nome,
    sel: { grupo: 'carroceria', onde: { radial: { eixo: 'x', por: por.map(m), max: m(raio) }, ...(menos ? { conexo: { de: [0, ABAIXO, m(por[2])], dir: [0, 1, 0] } } : {}) } },
  }));
}
