/* provas-do-realista.mjs — o que os testes do carro realista cobram de um pedido, em listas de frases, vazias quando está tudo certo: `receitaDesmentida`
   executa a receita feita só com a tabela e a compara com a malha, e `carroDesmentido` junta as conferências da construção pedida. O carro é o mesmo
   nas duas, porque a família guarda o último que fez. Cada perfil e construção tem o arquivo de teste dele, para o CI os repartir. */
import { receitaComTabela } from '../../../modulos/esboco-nucleo/src/variantes.js';
import { contatosDaPeca } from '../../../src/autoria/contatos-da-peca.js';
import { executarReceita } from '../../../src/autoria/executar-receita.js';
import { formasDaPeca } from '../../../src/autoria/forma-da-parte.js';
import receita, { MATERIAIS } from '../../pecas/carro-lowpoly-base/receita.js';
import { conferirCacamba } from './conferencia-da-cacamba.js';
import { conferirInterior } from './conferencia-do-interior.js';
import { conferirPortas } from './conferencia-das-portas.js';
import { conferirVao } from './conferencia-do-vao.js';
import { conferirRealista } from './conferencia-do-realista.js';
import { carroRealistaDe } from './index.js';

/* os triângulos que cada construção pode ter */
const TETO = Object.freeze({ inteiro: 160_000, portas: 200_000, interior: 250_000 });
/* o que tem de haver dentro do carro */
const DE_DENTRO = Object.freeze(['bancoDaFrenteEsq', 'bancoDaFrenteDir', 'bancoDeTras', 'painel', 'volante', 'saidaDeArEsq', 'saidaDeArDir', 'saidaDeArDoMeioEsq', 'saidaDeArDoMeioDir', 'radio', 'cambio', 'freioDeMao', 'embreagem', 'freio', 'acelerador', 'espelhoDeDentro', 'velocimetro', 'contaGiros', 'combustivel', 'tapete']);
const soEm = (a, b) => [...a].filter((x) => !b.has(x));

/** O que a receita diz do carro e a malha desmente. `mudar(receita)` planta o defeito, depois de a receita executar. */
export function receitaDesmentida(pedido, mudar = (r) => r) {
  const { construcao = 'inteiro' } = pedido;
  const daVez = receitaComTabela(receita, { detalhe: 'realista', ...pedido });
  const { neutro } = executarReceita(daVez);
  const dita = mudar(daVez);
  const faces = [...neutro.F.values()];
  const partes = new Set(faces.map((f) => f.parte));
  const doPlano = new Set(dita.PLANO.partes.map(({ nome }) => nome));
  const lisos = new Set(faces.map((f) => f.liso).filter(Boolean));
  const c = contatosDaPeca(neutro, dita);
  const pares = (texto, lista) => lista.map(({ par }) => `${texto}: ${par.join(' e ')}`);
  const vidros = new Set(faces.filter((f) => f.parte === 'vidros').map((f) => f.material));
  return [
    ...neutro.orfaos.map((v) => `vértice solto: ${v}`),
    ...[...new Set(faces.filter((f) => !f.parte || !MATERIAIS[f.material]?.cor).map((f) => `sem parte ou sem cor: ${f.parte}, ${f.material}`))],
    ...soEm(partes, doPlano).map((p) => `fora do plano: ${p}`), ...soEm(doPlano, partes).map((p) => `no plano e sem face: ${p}`),
    /* o `inteiro` tem dois grupos de liso, o da chapa e o das peças */
    ...(construcao !== 'inteiro' || (lisos.has(30) && lisos.has(45) && lisos.size === 2) ? [] : [`grupos de liso: ${[...lisos].join(' e ')}`]),
    ...pares('contato não declarado', c.naoDeclarados), ...pares('contato declarado que não há', c.declaradosSemContato), ...pares('atravessados', c.atravessados),
    ...formasDaPeca(neutro, dita).divergentes.map(({ parte }) => `outra forma: ${parte}`),
    ...(faces.length > TETO[construcao] ? [`${faces.length} triângulos, e o teto é ${TETO[construcao]}`] : []),
    /* com interior, na parte dos vidros só a borracha da junta é opaca */
    ...(construcao === 'interior' && !(MATERIAIS.vidroClaro.mistura === 'transparente' && vidros.size === 2 && vidros.has('vidroClaro') && vidros.has('borracha')) ? [`vidros: ${[...vidros].join(' e ')}`] : []),
  ];
}

/** O que as conferências da construção pedida acusam no carro. */
export function carroDesmentido(pedido) {
  const carro = carroRealistaDe(pedido);
  const nomes = new Set(carro.corpos.map(({ nome }) => nome));
  return [
    ...conferirRealista(carro).defeitos,
    ...conferirCacamba(carro).defeitos,
    ...(carro.eixos ? [...conferirPortas(carro).defeitos, ...conferirVao(carro).defeitos] : []),
    ...(carro.usoDoInterior ? [...conferirInterior(carro).defeitos, ...DE_DENTRO.filter((nome) => !nomes.has(nome) && !(nome === 'bancoDeTras' && carro.usoDoInterior.semBancoDeTras)).map((nome) => `falta na cabine: ${nome}`)] : []),
  ];
}

/** O carro com um corpo mexido: `mudar(corpo)` devolve o corpo novo. */
export const comPecas = (carro, mudar) => ({ ...carro, corpos: carro.corpos.map((c) => mudar[c.nome]?.(c) ?? c) });
/** O corpo com cada vértice levado por `mudar`. */
export const mexer = (mudar) => (c) => ({ ...c, vertices: c.vertices.map(mudar) });
