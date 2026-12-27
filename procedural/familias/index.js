/* index.js — o registro explícito das famílias e a porta de entrada `chamar`.

   Uma família mora em `procedural/familias/<id>/` (contrato `familia.json`, composições procedurais e `derivar.js`) e
   entra no registro por import explícito, nunca por varredura de pasta: `FAMILIAS` lista as famílias do produto e
   `criarRegistroDeFamilias({ familias })` monta, a partir de qualquer lista, o registro de operações (as operações do
   núcleo mais as quatro extensões nativas: casca, chapa dobrada, estrutura de barras e articulação, e as operações que cada
   família traz) e o registro de composições com as composições de cada família. A receita que chama uma família importa `chamar` daqui, põe o
   resultado em `CHAMADAS_COMPOSICOES` e a executa com os dois registros. Sem estado global: cada chamada de
   `criarRegistroDeFamilias` devolve registros novos. */
import {
  REGISTRO_OPERACOES, criarRegistroComExtensoes, criarRegistroComposicoes,
} from '../nucleo/entrada.js';
import { MANIFESTO as MANIFESTO_ARTICULACAO } from '../extensoes/articulacao/manifesto.js';
import { implementar as implementarArticulacao } from '../extensoes/articulacao/implementacao.js';
import { MANIFESTO as MANIFESTO_CASCA } from '../extensoes/casca/manifesto.js';
import { implementar as implementarCasca } from '../extensoes/casca/implementacao.js';
import { EXTENSAO as EXTENSAO_CHAPA_DOBRADA } from '../extensoes/chapa-dobrada/index.js';
import { MANIFESTO as MANIFESTO_BARRAS } from '../extensoes/estrutura-de-barras/manifesto.js';
import { implementar as implementarBarras } from '../extensoes/estrutura-de-barras/implementacao.js';
import { ErroFamilia } from '../../src/autoria/familia.js';
import { RODA_PNEU } from './roda-pneu/index.js';
import { DOBRADICA } from './dobradica/index.js';
import { CILINDRO_HIDRAULICO } from './cilindro-hidraulico/index.js';
import { MOVEL_DE_CAIXA } from './movel-de-caixa/index.js';
import { SUPERFICIE_AERODINAMICA } from './superficie-aerodinamica/index.js';
import { APARELHO_DE_CAIXA } from './aparelho-de-caixa/index.js';
import { CADEIRA } from './cadeira/index.js';
import { COMPONENTE_ELETRONICO } from './componente-eletronico/index.js';
import { MOLA } from './mola/index.js';
import { FIXADOR } from './fixador/index.js';
import { POLIA_E_CORREIA } from './polia-e-correia/index.js';
import { ENGRENAGEM } from './engrenagem/index.js';
import { CREMALHEIRA } from './cremalheira/index.js';
import { TUBULACAO } from './tubulacao/index.js';
import { PERFIL_ESTRUTURAL } from './perfil-estrutural/index.js';
import { GUIA_LINEAR } from './guia-linear/index.js';
import { ROLAMENTO } from './rolamento/index.js';
import { FUSO } from './fuso/index.js';
import { RODA_DENTADA } from './roda-dentada/index.js';
import { CORRENTE } from './corrente/index.js';
import { ESTEIRA } from './esteira/index.js';
import { GABINETE } from './gabinete/index.js';
import { ATUADOR_DE_JUNTA } from './atuador-de-junta/index.js';
import { ELO_ENTRE_JUNTAS } from './elo-entre-juntas/index.js';
import { CABO } from './cabo/index.js';
import { CARRO_LOWPOLY } from './carro-lowpoly/index.js';
import { TECIDO } from './tecido/index.js';
import { ESTOFADO } from './estofado/index.js';
import { MESA } from './mesa/index.js';
import { BALCAO } from './balcao/index.js';
import { PORTA_E_VAO } from './porta-e-vao/index.js';
import { CAMA } from './cama/index.js';
import { ARMARIO } from './armario/index.js';
import { ESTANTE } from './estante/index.js';
import { CADEIRA_GIRATORIA } from './cadeira-giratoria/index.js';
import { CORPO } from './corpo/index.js';

export { ErroChamadaDeFamilia, chamar, definirFamilia } from '../../src/autoria/chamar-familia.js';

/* As quatro extensões nativas, na ordem em que entram no registro de operações. */
export const EXTENSOES_NATIVAS = Object.freeze([
  Object.freeze({ manifesto: MANIFESTO_CASCA, implementacao: implementarCasca }),
  EXTENSAO_CHAPA_DOBRADA,
  Object.freeze({ manifesto: MANIFESTO_BARRAS, implementacao: implementarBarras }),
  Object.freeze({ manifesto: MANIFESTO_ARTICULACAO, implementacao: implementarArticulacao }),
]);

/* As famílias do produto. Cada família real (tarefas 6 a 10 da fatia 9) entra aqui por import explícito. */
export const FAMILIAS = Object.freeze([RODA_PNEU, DOBRADICA, CILINDRO_HIDRAULICO, MOVEL_DE_CAIXA, SUPERFICIE_AERODINAMICA, APARELHO_DE_CAIXA, CADEIRA, COMPONENTE_ELETRONICO, MOLA, FIXADOR, POLIA_E_CORREIA, ENGRENAGEM, CREMALHEIRA, TUBULACAO, PERFIL_ESTRUTURAL, GUIA_LINEAR, ROLAMENTO, FUSO, RODA_DENTADA, CORRENTE, ESTEIRA, GABINETE, ATUADOR_DE_JUNTA, ELO_ENTRE_JUNTAS, CABO, CARRO_LOWPOLY, TECIDO, ESTOFADO, MESA, BALCAO, PORTA_E_VAO, CAMA, ARMARIO, ESTANTE, CADEIRA_GIRATORIA, CORPO]);

/**
 * As extensões que um registro de famílias põe no registro de operações: as quatro nativas e, depois, as que cada família traz
 * (`definirFamilia({ extensoes })`), na ordem da lista. A operação de uma família que repete o nome de outra é recusada, dizendo as
 * duas, e também o `manifesto.id` repetido ou igual ao de um módulo nativo: no registro de operações o id do módulo é a chave, e o
 * segundo trocaria o primeiro em silêncio.
 */
export function extensoesDasFamilias(familias) {
  const extensoes = [...EXTENSOES_NATIVAS];
  const dono = new Map(EXTENSOES_NATIVAS.map(({ manifesto }) => [manifesto.operacao.nome, 'as extensões nativas']));
  const donoDoId = new Map(EXTENSOES_NATIVAS.map(({ manifesto }) => [manifesto.id, 'as extensões nativas']));
  for (const familia of familias) {
    for (const extensao of familia.extensoes ?? []) {
      const nome = extensao.manifesto.operacao.nome;
      const id = extensao.manifesto.id;
      if (dono.has(nome)) throw new ErroFamilia({ familia: familia.contrato.id, campo: 'extensoes', valor: nome, aceito: `operação de nome livre; '${nome}' já vem de ${dono.get(nome)}` });
      if (donoDoId.has(id)) throw new ErroFamilia({ familia: familia.contrato.id, campo: 'extensoes.manifesto.id', valor: id, aceito: `id de módulo livre; '${id}' já é o módulo de ${donoDoId.get(id)}` });
      dono.set(nome, `a família '${familia.contrato.id}'`);
      donoDoId.set(id, `a família '${familia.contrato.id}'`);
      extensoes.push(extensao);
    }
  }
  return extensoes;
}

/**
 * Só as extensões que as famílias trazem, sem as nativas, conferidas como em `extensoesDasFamilias`. O registro da receita de peça
 * (`REGISTRO_DA_RECEITA`, src/autoria/executar-receita.js) as soma às dele, para que a peça que chama uma família com operação própria
 * rode na bancada, nas variantes, no `descrever` e na `guarda:acervo`, que usam esse registro.
 */
export function extensoesTrazidasPelasFamilias(familias = FAMILIAS) {
  return extensoesDasFamilias(familias).slice(EXTENSOES_NATIVAS.length);
}

/**
 * Monta os registros de uma lista de famílias carregadas por `definirFamilia`. Devolve `{ familias, obter,
 * registroOperacoes, registroComposicoes }`; `obter(id)` devolve a família ou lança `ErroFamilia` dizendo as que
 * existem. Recusa lista vazia e id de família repetido; composição repetida é recusada por `criarRegistroComposicoes`.
 *
 * O registro é um valor imutável (as composições ficam congeladas e os registros são `Object.freeze`), e o das famílias do produto
 * (`FAMILIAS`, o padrão) é montado uma vez por processo: cada receita do acervo que chama as famílias o pedia de novo, e montá-lo
 * (validar e copiar as composições das sete famílias) custava 0,25 s por receita, um quarto da varredura do acervo.
 */
let registroDasFamiliasDoProduto = null;
export function criarRegistroDeFamilias({ familias = FAMILIAS } = {}) {
  if (familias === FAMILIAS && registroDasFamiliasDoProduto) return registroDasFamiliasDoProduto;
  const registro = montarRegistroDeFamilias(familias);
  if (familias === FAMILIAS) registroDasFamiliasDoProduto = registro;
  return registro;
}

function montarRegistroDeFamilias(familias) {
  if (!Array.isArray(familias) || !familias.length) {
    throw new ErroFamilia({ campo: 'familias', valor: familias, aceito: 'lista com ao menos uma família carregada por definirFamilia' });
  }
  const porId = new Map();
  for (const familia of familias) {
    const id = familia?.contrato?.id;
    if (typeof id !== 'string') throw new ErroFamilia({ campo: 'familias', valor: familia, aceito: 'família carregada por definirFamilia' });
    if (porId.has(id)) throw new ErroFamilia({ familia: id, campo: 'familias', valor: id, aceito: 'família registrada uma vez só' });
    porId.set(id, familia);
  }
  const registroOperacoes = criarRegistroComExtensoes({ registroBase: REGISTRO_OPERACOES, extensoes: extensoesDasFamilias(familias) });
  const registroComposicoes = criarRegistroComposicoes({
    composicoes: familias.flatMap((familia) => familia.composicoes),
    resolverOperacao: registroOperacoes.resolver,
  });
  return Object.freeze({
    familias: Object.freeze([...porId.keys()].sort()),
    obter(id) {
      const familia = porId.get(id);
      if (!familia) throw new ErroFamilia({ campo: 'familia', valor: id, aceito: `uma família registrada: ${[...porId.keys()].sort().join(', ')}` });
      return familia;
    },
    registroOperacoes,
    registroComposicoes,
  });
}
