/* classificar.js — a classificação de uma receita executada contra o vocabulário do contrato versão 0 do consumidor.

   Entra o que a execução já deu, sem o núcleo: os PASSOS expandidos (as operações depois da expansão das composições), as faces da
   malha final (`{ id, vs, parte }`), a procedência do núcleo (`{ passos: [{ passo, saidas: { faces } }] }`), a categoria de cada
   operação no registro (`categoriaDe(nome)`) e a técnica que o PLANO declara para cada parte. Sai, por passo, a classe, a parte e os
   triângulos que ele gerou, o total por classe e a lista de pendências. Função pura e determinística: nada de relógio nem sorteio, e a
   ordem é a dos passos. */
import { CLASSES, OPERACAO_QUE_NOMEIA_PECA, REESCRITA_POR_TECNICA, TABELA_POR_CATEGORIA, TABELA_POR_OPERACAO } from './tabela.js';

export class ErroOperacaoDesconhecida extends Error {
  constructor(desconhecidas) {
    const lista = desconhecidas.map(({ operacao, passos }) => `'${operacao}' (passo ${passos.join(', ')})`).join('; ');
    super(`exportar-receita: a tabela de classificação não conhece ${desconhecidas.length === 1 ? 'a operação' : 'as operações'} ${lista}. `
      + 'Esperado: uma entrada por operação em TABELA_POR_OPERACAO, ou a categoria dela em TABELA_POR_CATEGORIA '
      + '(modulos/exportador-receita/src/tabela.js), com a classe e uma linha de justificativa.');
    this.name = 'ErroOperacaoDesconhecida';
    this.desconhecidas = desconhecidas;
  }
}

/** A entrada da tabela para a operação: a própria, a da categoria dela no registro, ou null. */
export function entradaDaTabela(operacao, categoriaDe = () => null) {
  if (Object.hasOwn(TABELA_POR_OPERACAO, operacao)) return { origem: 'operacao', ...TABELA_POR_OPERACAO[operacao] };
  const categoria = categoriaDe(operacao);
  if (categoria && Object.hasOwn(TABELA_POR_CATEGORIA, categoria)) return { origem: `categoria ${categoria}`, ...TABELA_POR_CATEGORIA[categoria] };
  return null;
}

/** Grita, com o nome e os passos, se algum passo tem operação que a tabela não conhece. Roda antes da execução, que é cara. */
export function conferirOperacoes(passos, categoriaDe = () => null) {
  const faltam = new Map();
  passos.forEach(([operacao], i) => {
    if (entradaDaTabela(operacao, categoriaDe)) return;
    if (!faltam.has(operacao)) faltam.set(operacao, []);
    faltam.get(operacao).push(i);
  });
  if (faltam.size) throw new ErroOperacaoDesconhecida([...faltam].map(([operacao, ps]) => ({ operacao, passos: ps })));
}

const semAcento = (texto) => String(texto).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** As sugestões de reescrita pela técnica declarada da parte, na ordem de REESCRITA_POR_TECNICA. */
export function reescritasDaTecnica(tecnica) {
  if (!tecnica) return [];
  const texto = semAcento(tecnica);
  return REESCRITA_POR_TECNICA.filter(({ termos }) => termos.some((t) => texto.includes(semAcento(t)))).map(({ reescrita }) => reescrita);
}

/* As condições medidas que as exceções da tabela citam. Cada uma recebe as faces finais que o passo tocou e as peças (as faces finais
   que cada passo de OPERACAO_QUE_NOMEIA_PECA tocou). */
const CONDICOES = Object.freeze({
  /* o passo tocou faces de uma peça sem tocar todas */
  'material-em-parte-da-peca': ({ tocadas, pecas }) => pecas.some((peca) => {
    let dentro = 0;
    for (const id of peca) if (tocadas.has(id)) dentro += 1;
    return dentro > 0 && dentro < peca.size;
  }),
});

const triangulosDe = (face) => Math.max(0, (face.vs?.length ?? 0) - 2);

/**
 * classificarReceita({ passos, faces, procedencia, categoriaDe, tecnicaDaParte }) ->
 *   { operacoes: [{ passo, operacao, classe, origem, parte, triangulos, justificativa }], totais: { <classe>: { operacoes, triangulos } },
 *     pendencias: [{ passo, operacao, parte, triangulos, motivo, reescrita }], triangulos }
 * `parte` é a das faces finais que o passo criou ou tocou (as partes em ordem, separadas por vírgula, e '(sem parte)' se alguma
 * face não tem), ou o `nome` do passo, ou '(nenhuma)'. Os triângulos de cada face final contam para o primeiro passo que a criou.
 */
export function classificarReceita({ passos, faces, procedencia, categoriaDe = () => null, tecnicaDaParte = {} }) {
  conferirOperacoes(passos, categoriaDe);
  const finais = new Map([...(faces instanceof Map ? faces.values() : faces)].map((f) => [f.id, f]));
  const saidasDoPasso = new Map((procedencia?.passos ?? []).map((p) => [p.passo, p.saidas?.faces ?? []]));
  const criador = new Map();
  for (const i of [...saidasDoPasso.keys()].sort((a, b) => a - b)) {
    for (const id of saidasDoPasso.get(i)) if (finais.has(id) && !criador.has(id)) criador.set(id, i);
  }
  const tocadasNoPasso = (i) => new Set((saidasDoPasso.get(i) ?? []).filter((id) => finais.has(id)));
  const pecas = passos.flatMap(([operacao], i) => (operacao === OPERACAO_QUE_NOMEIA_PECA ? [tocadasNoPasso(i)] : [])).filter((p) => p.size);
  const triangulosDoPasso = new Map();
  for (const [id, i] of criador) triangulosDoPasso.set(i, (triangulosDoPasso.get(i) ?? 0) + triangulosDe(finais.get(id)));

  const operacoes = [];
  const pendencias = [];
  const totais = Object.fromEntries(CLASSES.map((c) => [c, { operacoes: 0, triangulos: 0 }]));
  passos.forEach(([operacao, argumentos = {}], i) => {
    const entrada = entradaDaTabela(operacao, categoriaDe);
    const tocadas = tocadasNoPasso(i);
    const partes = [...new Set([...tocadas].map((id) => finais.get(id).parte).filter((p) => typeof p === 'string'))].sort();
    const semParte = [...tocadas].some((id) => typeof finais.get(id).parte !== 'string');
    const nomes = [...partes, ...(semParte ? ['(sem parte)'] : [])];
    const parte = nomes.length ? nomes.join(', ') : (typeof argumentos.nome === 'string' ? argumentos.nome : '(nenhuma)');
    const excecao = (entrada.excecoes ?? []).find(({ condicao }) => CONDICOES[condicao]?.({ tocadas, pecas }));
    const classe = excecao?.classe ?? entrada.classe;
    const triangulos = triangulosDoPasso.get(i) ?? 0;
    operacoes.push({ passo: i, operacao, classe, origem: entrada.origem, parte, triangulos, justificativa: entrada.justificativa });
    totais[classe].operacoes += 1;
    totais[classe].triangulos += triangulos;
    if (classe !== 'pendencia') return;
    const motivo = excecao?.motivo ?? entrada.motivo;
    const pelaTecnica = excecao || !entrada.comTecnica ? [] : partes.flatMap((p) => reescritasDaTecnica(tecnicaDaParte[p]).map((r) => `${p}: ${r}`));
    const reescrita = [excecao?.reescrita ?? entrada.reescrita, ...pelaTecnica].join('; ');
    pendencias.push({ passo: i, operacao, parte, triangulos, motivo, reescrita });
  });
  const triangulos = [...finais.values()].reduce((s, f) => s + triangulosDe(f), 0);
  return { operacoes, totais, pendencias, triangulos };
}

/** A técnica de cada parte pelo PLANO da receita (`PLANO.partes[].tecnica`), por nome. */
export function tecnicasDoPlano(plano) {
  return Object.fromEntries((plano?.partes ?? []).filter((p) => p && typeof p.nome === 'string' && typeof p.tecnica === 'string').map((p) => [p.nome, p.tecnica]));
}
