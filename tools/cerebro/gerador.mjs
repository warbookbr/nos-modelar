/* gerador.mjs — a peça que sai de um gerador pronto, que é uma família de `procedural/familias/`.
 *
 * `deGerador` diz se a peça segue o caminho curto, em que o aceite da pessoa é um só e vem depois da imagem. O `PLANO` tem de declarar em
 * `familiaProcedural` uma família registrada, a primeira técnica de toda parte tem de ser `familia`, e todo passo com geometria tem de sair da
 * chamada dela: a peça com uma parte feita à mão pede o aceite do alinhamento, como a feita do zero. O objeto de várias peças também o pede, porque o gerador
 * não responde como elas se juntam; e a peça que já tem esse aceite segue as regras de sempre.
 *
 * `linhasDoGerador` escreve na ficha as formas e as faixas do contrato da família. A escolha que só vale com uma opção de outra, que o módulo da
 * família diz em `ESCOLHAS_SO_COM` (`{ detalhe: { realista: ['farol'] } }`), só sai na ficha da peça cujo pedido ou receita fala daquela opção; nas
 * outras sai uma linha com a opção e o comando que as lista. O registro só se carrega quando a peça cita uma família. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/* As medidas que a ficha mostra: de nome de dimensão, em milímetro, as maiores no padrão da família. As outras se pedem por `npm run familia -- ver`. */
const MEDIDAS_NA_FICHA = 3;
const DIMENSAO = /^(altura|comprimento|diametro|distancia|envergadura|largura|profundidade)/;
/* A família de muitas formas sai só com os nomes, para a ficha caber no teto dela. */
const TETO_DAS_DESCRICOES = 1100;

/** O contrato da família de nome `id`, ou a recusa com os que existem. */
export async function contratoDaFamilia(id) {
  const { FAMILIAS } = await import('../../procedural/familias/index.js');
  const achada = FAMILIAS.find((f) => f.contrato.id === id);
  if (!achada) throw new Error(`--familia recebeu '${id}'; esperado um de: ${FAMILIAS.map((f) => f.contrato.id).join(', ')}. Se o objeto é da linha de um deles e falta a forma, não a modele à mão: diga à pessoa o que falta e recomende um plano que a acrescente (npm run lugar -- --trabalho=plano). Sem parentesco com nenhum, peça a ficha sem --familia.`);
  const { ESCOLHAS_SO_COM = {} } = await import(`../../procedural/familias/${id}/index.js`);
  return { ...achada.contrato, soCom: ESCOLHAS_SO_COM };
}

/* Os passos que só dão nome, material ou porta ao que a família fez. */
const SEM_GEOMETRIA = new Set(['parte', 'material', 'liso', 'publicarPorta']);

/* Os passos com geometria que a receita tem e a chamada da família não dá, pelo nome da operação. A chamada é a que `derivar` devolve, só ou num dos
   campos. A receita que não se deixa ler fica para a regra 7, que a segura com o motivo: por isso, aqui, ela não acusa nada. */
async function passosAMao(u, contrato) {
  let passos;
  try { passos = u.passos().filter(([op]) => !SEM_GEOMETRIA.has(op)); } catch { return null; }
  if (!passos.length) return null;
  let daFamilia = [];
  let falhou = '';
  try {
    const { criarRegistroDeFamilias } = await import('../../procedural/familias/index.js');
    const { expandirChamadasDeComposicao } = await import('../../procedural/nucleo/composicoes.js');
    const derivado = u.derivado();
    const chamadas = [derivado, ...Object.values(derivado ?? {})].filter((c) => typeof c?.composicao === 'string' && c.composicao.startsWith(`${contrato.id}.`));
    if (chamadas.length) daFamilia = expandirChamadasDeComposicao(criarRegistroDeFamilias().registroComposicoes, chamadas).passos;
  } catch (erro) { falhou = `; \`derivar\` não se leu: ${String(erro.message).split('\n')[0]}`; }
  const conhecidos = new Set(daFamilia.map((p) => JSON.stringify(p)));
  const aMao = [...new Set(passos.filter((p) => !conhecidos.has(JSON.stringify(p))).map(([op]) => op))];
  return aMao.length ? `${aMao.join(', ')}${falhou}` : null;
}

/** O gerador de que a peça sai: `{ contrato, motivo }`, com `contrato` nulo quando ela não segue o caminho curto e `motivo` quando declara a família e mesmo assim não segue. Enquanto o `PLANO` está
 *  incompleto, vale a família escrita na receita: a regra 2 segura a peça. */
export async function geradorDaPeca(f) {
  const [u] = f.unidades;
  const nenhum = (motivo = null) => ({ contrato: null, motivo });
  if (!u?.receita || f.unidades.length !== 1 || f.montagem || f.pecasEmPartes || f.alinhamento.aceite) return nenhum();
  const id = u.plano ? u.plano.familiaProcedural : /^\s*familiaProcedural:\s*['"]([a-z0-9-]+)['"]/m.exec(readFileSync(u.receita, 'utf8'))?.[1];
  if (!id) return nenhum();
  const contrato = await contratoDaFamilia(id).catch(() => null);
  if (!contrato) return nenhum(`o gerador \`${id}\`, de \`familiaProcedural\`, não existe`);
  if (!u.plano) return { contrato, motivo: null };
  const outras = u.plano.partes.filter((p) => p.tecnicas && p.tecnicas[0] !== 'familia').map((p) => p.nome);
  if (outras.length) return nenhum(`não é só do gerador \`${id}\`: a primeira técnica de ${outras.join(', ')} não é \`familia\``);
  const aMao = await passosAMao(u, contrato);
  return aMao ? nenhum(`não é só do gerador \`${id}\`: a receita tem passos que a chamada dele em \`derivar\` não dá (${aMao})`) : { contrato, motivo: null };
}

/** A rodada que o crítico julgou com a medida aprovada, a última depois do último pedido de mudança da pessoa, ou null. Na peça de gerador, uma basta para ela ir à pessoa. */
export function rodadaJulgada(u) {
  const mudou = Math.max(0, ...(u.decisoes ?? []).filter((d) => d.efeito === 'muda').map((d) => d.rodada));
  return u.rodadas.filter((r) => r.numero > mudou && r.medidas.passou && r.veredito).at(-1) ?? null;
}

/** O que falta escrever na peça de gerador além do `PLANO`: o pedido da pessoa. */
export function faltaDoPedido(f) {
  const alvo = join(f.pasta, 'referencias/alvo.md');
  return existsSync(alvo) && readFileSync(alvo, 'utf8').trim() ? [] : ['o pedido da pessoa, com as palavras dela, em referencias/alvo.md'];
}

/** O que a peça já pede: as palavras da pessoa e a receita, num texto só. */
export function textoDoPedido(f) {
  return [join(f.pasta, 'referencias/alvo.md'), f.unidades?.[0]?.receita].filter((arquivo) => arquivo && existsSync(arquivo)).map((arquivo) => readFileSync(arquivo, 'utf8')).join('\n');
}

/** O gerador na ficha: as formas prontas, as escolhas e as faixas das medidas principais, lidas do contrato. A escolha de uma opção só não é escolha,
 *  e a que só vale com uma opção de outra sai quando `pedido`, o texto da peça, tem o nome dessa opção. */
export function linhasDoGerador(c, pedido = '') {
  const semAcento = pedido.normalize('NFD').replace(/\p{M}/gu, '');
  const condicoes = Object.entries(c.soCom ?? {}).flatMap(([escolha, opcoes]) => Object.entries(opcoes).map(([opcao, nomes]) => ({ escolha, opcao, nomes, pedida: new RegExp(`(?<![a-z\\d-])${opcao}(?![a-z\\d-])`, 'i').test(semAcento) })));
  const caladas = condicoes.filter(({ pedida }) => !pedida);
  const parametros = Object.entries(c.parametros);
  const perfis = Object.entries(c.perfis ?? {});
  const descritas = perfis.map(([nome, { descricao }]) => `${nome} (${descricao})`).join('; ');
  const formas = Buffer.byteLength(descritas) > TETO_DAS_DESCRICOES ? perfis.map(([nome]) => nome).join(', ') : descritas;
  const medidas = parametros.filter(([nome, p]) => p.unidade === 'mm' && DIMENSAO.test(nome)).sort(([, a], [, b]) => b.padrao - a.padrao).slice(0, MEDIDAS_NA_FICHA);
  /* a medida que o estilo leva a outra faixa vai com ele, para a ficha não mandar parar num tamanho que ele aceita */
  const doEstilo = ({ faixas = {} }) => medidas.filter(([nome]) => faixas[nome]).map(([nome]) => `${nome} de ${faixas[nome].minimo} a ${faixas[nome].maximo}`).join(', ');
  const estilos = Object.entries(c.estilos ?? {}).map(([nome, e]) => `${nome}${doEstilo(e) ? ` (${doEstilo(e)})` : ''}`);
  const escolhas = parametros.filter(([, p]) => p.tipo === 'escolha' && p.opcoes.length > 1).filter(([nome]) => !caladas.some(({ nomes }) => nomes.includes(nome)));
  /* as escolhas de opções iguais saem juntas */
  const juntas = new Map();
  for (const [nome, p] of escolhas) { const opcoes = [p.padrao, ...p.opcoes.filter((o) => o !== p.padrao)].join(', '); juntas.set(opcoes, [...(juntas.get(opcoes) ?? []), nome]); }
  return [
    `gerador: \`${c.id}\``,
    `formas prontas, em \`perfil\`: ${formas || 'nenhuma; os parâmetros dizem tudo'}`,
    ...(escolhas.length ? [`escolhas, com a padrão primeiro: ${[...juntas].map(([opcoes, nomes]) => `${nomes.join(', ')} (${opcoes})`).join('; ')}`] : []),
    ...(caladas.length ? [`há mais com ${Object.keys(c.soCom).map((escolha) => [escolha, caladas.filter((q) => q.escolha === escolha).map(({ opcao }) => `\`${opcao}\``)]).filter(([, q]) => q.length).map(([escolha, q]) => `${escolha} ${q.join(' ou ')}`).join(', ')}: \`npm run familia -- ver ${c.id}\``] : []),
    medidas.length ? `medidas principais, em mm: ${medidas.map(([nome, p]) => `${nome} de ${p.minimo} a ${p.maximo}`).join('; ')}` : 'medidas principais, em mm: nenhuma; a forma vem inteira do perfil escolhido',
    ...(estilos.length ? [`em \`estilo\`: ${estilos.join('; ')}`] : []),
  ];
}
