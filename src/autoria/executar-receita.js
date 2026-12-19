/* executar-receita.js — fronteira pura para executar uma receita já carregada.
 *
 * Este módulo não conhece catálogo, caminho, CLI, bancada ou produto. O
 * adaptador que resolve um arquivo carrega um módulo e entrega-o aqui; testes
 * podem entregar uma receita mínima diretamente. Assim, o núcleo recebe dados
 * explícitos e não transforma o catálogo em contrato de execução.
 */
import {
  REGISTRO_OPERACOES,
  criarRegistroComExtensoes,
  expandirChamadasDeComposicao,
  nucleo,
} from '../../procedural/nucleo/entrada.js';
import { confiarNaMemoriaDoRegistro } from '../../procedural/nucleo/memoria-de-execucao.js';
import { MANIFESTO as MANIFESTO_BARRAS } from '../../procedural/extensoes/estrutura-de-barras/manifesto.js';
import { implementar as implementarBarras } from '../../procedural/extensoes/estrutura-de-barras/implementacao.js';
import { MANIFESTO as MANIFESTO_CASCA } from '../../procedural/extensoes/casca/manifesto.js';
import { implementar as implementarCasca } from '../../procedural/extensoes/casca/implementacao.js';
import { extensoesTrazidasPelasFamilias } from '../../procedural/familias/index.js';
import { normalizarIntencaoPeca } from './intencao-peca.js';

/* O registro de operações da receita de peça: as operações do núcleo e a `estruturaDeBarras`, o tubo entre dois pontos. A estrutura de
   barras só carregava no registro com extensões das famílias, e a receita comum montava cada tubo como um loft de duas seções com o polo
   escrito à mão. A operação fecha as pontas do tubo por conta própria. A `casca`, a parede de espessura constante de um sólido com as
   faces abertas escolhidas, estava no mesmo caso até 2026-11-22: só as famílias a tinham, e a bacia e o tubo oco de uma receita comum
   não tinham como sair fechados. As operações que as famílias trazem (`definirFamilia({ extensoes })`, como a `carroLowpoly`) entram
   depois, desde 2026-12-19: só o registro das famílias as tinha, e a peça que chama uma delas falhava na bancada, nas variantes, no
   `descrever` e na `guarda:acervo` com "operação desconhecida". O import das famílias não fecha ciclo na carga: o índice das famílias
   não puxa o executor, e só o cabo na montagem (`procedural/familias/cabo/montagem.js`), fora do índice, o importa. O teste
   `executar-receita.test.mjs` importa o índice antes do executor, e um ciclo novo nele falharia a carga, e roda toda família com
   extensão por este registro. Quem passa `registroOperacoes` escolhe o seu. */
export const REGISTRO_DA_RECEITA = criarRegistroComExtensoes({
  registroBase: REGISTRO_OPERACOES,
  extensoes: [
    Object.freeze({ manifesto: MANIFESTO_BARRAS, implementacao: implementarBarras }),
    Object.freeze({ manifesto: MANIFESTO_CASCA, implementacao: implementarCasca }),
    ...extensoesTrazidasPelasFamilias(),
  ],
});
confiarNaMemoriaDoRegistro(REGISTRO_DA_RECEITA);

/* Lê cada envelope UMA vez. `PASSOS` e `CHAMADAS_COMPOSICOES` costumam ser um `get` que gera os passos a cada leitura (`get PASSOS() {
   return gerarPassos(this.PARAMS); }`), e cada leitura custa a geração inteira: na lataria do carro com 331 passos, de 12 a 22 s. A
   validação lia os dois e a preparação lia os dois de novo; agora a preparação valida sobre os valores que já leu. */
function lerEnvelopes(modulo) {
  if (!modulo || typeof modulo !== 'object' || Array.isArray(modulo)) {
    throw new TypeError('receita: módulo precisa ser um objeto já carregado.');
  }
  const passos = modulo.PASSOS;
  const chamadas = modulo.CHAMADAS_COMPOSICOES;
  if (Array.isArray(passos) === Array.isArray(chamadas)) {
    throw new TypeError(
      'receita: módulo precisa exportar exatamente um envelope: PASSOS ou CHAMADAS_COMPOSICOES.',
    );
  }
  return { passos, chamadas };
}

export function validarReceita(modulo) {
  lerEnvelopes(modulo);
}

function prepararReceita(modulo, {
  paramsExtra = null,
  registroComposicoes = null,
  orcamentoComposicoes = null,
} = {}) {
  /* `CHAMADAS_COMPOSICOES` pode ser um `get` que monta a chamada (e recusa) a cada leitura, e `PASSOS` um `get` que gera os passos:
     cada um é lido uma vez, na validação, e o valor serve ao resto */
  const { chamadas, passos: lidos } = lerEnvelopes(modulo);
  let passos = lidos;
  let expansao = null;
  if (Array.isArray(chamadas)) {
    if (!registroComposicoes) {
      throw new TypeError(
        'receita: CHAMADAS_COMPOSICOES exige registroComposicoes explícito.',
      );
    }
    expansao = expandirChamadasDeComposicao(
      registroComposicoes,
      chamadas,
      orcamentoComposicoes ? { orcamento: orcamentoComposicoes } : {},
    );
    passos = expansao.passos;
  }
  const PARAMS = paramsExtra ? { ...(modulo.PARAMS ?? {}), ...paramsExtra } : (modulo.PARAMS ?? {});
  const entrada = {
    PASSOS: passos,
    PARAMS,
    TOPO: modulo.TOPO ?? {},
    MATERIAIS: modulo.MATERIAIS ?? {},
    ESQUELETO: modulo.ESQUELETO ?? null,
    ALIASES: modulo.ALIASES ?? [],
  };
  const intencao = normalizarIntencaoPeca(modulo.INTENCAO);
  /* Ausência não cria uma chave artificial: isso preserva a assinatura das
     receitas históricas. Quando declarada, a forma já é canônica e entra na
     impressão da entrada usada por exportação/revisão. */
  if (intencao !== null) entrada.INTENCAO = intencao;
  if (expansao) {
    entrada.COMPOSICAO = {
      registro: registroComposicoes.assinatura,
      chamadas,
    };
  }
  return { entrada, expansao };
}

export function entradaDaReceita(modulo, opcoes = {}) {
  return prepararReceita(modulo, opcoes).entrada;
}

export function executarReceita(modulo, opcoes = {}) {
  const { entrada, expansao } = prepararReceita(modulo, opcoes);
  /* `memoria`, de `criarMemoriaDeExecucao`, faz a receita cujo prefixo de passos não mudou recomeçar do estado guardado. */
  const opcoesDoNucleo = {
    registroOperacoes: opcoes.registroOperacoes ?? REGISTRO_DA_RECEITA,
    ...(opcoes.memoria ? { memoria: opcoes.memoria } : {}),
    /* `retrato` ('rapido', 'completo' ou 'conferido') e `aoRastrear` são do núcleo e valem só quando passados: medição e prova, desligadas por padrão. */
    ...(opcoes.retrato ? { retrato: opcoes.retrato } : {}),
    ...(typeof opcoes.aoRastrear === 'function' ? { aoRastrear: opcoes.aoRastrear } : {}),
  };
  const neutro = nucleo(
    entrada.PASSOS,
    entrada.PARAMS,
    entrada.TOPO,
    entrada.MATERIAIS,
    entrada.ESQUELETO,
    entrada.ALIASES,
    opcoesDoNucleo,
  );
  return { entrada, neutro, expansao };
}
