#!/usr/bin/env node
/* exportar-receita.mjs — classifica as operações de uma receita contra o vocabulário do contrato do nos e lista as pendências para a IA.
 *
 * Fatia 1 do plano `2026-12-21-exportar-receita-para-o-nos`: só o modo de leitura. A receita é executada pelo núcleo como a bancada e o
 * `descrever` a executam (as composições expandidas, as operações das famílias pelo registro da receita), e cada passo recebe uma das
 * três classes da tabela (`modulos/exportador-receita/src/tabela.js`): cabe direto, tradução automática ou pendência. Imprime o total
 * por classe, em operações e em triângulos que a classe gera, e a lista de pendências. Não grava nada; sem `--leitura` recusa, porque a
 * gravação é a fatia 3.
 *
 *   npm run exportar:receita -- <peça ou receita.js> --leitura [--json]
 *   npm run exportar:receita -- --ajuda */
import { pathToFileURL } from 'node:url';
import { classificarReceita, conferirOperacoes, ErroOperacaoDesconhecida, tecnicasDoPlano } from '../../modulos/exportador-receita/src/index.js';
import { REGISTRO_DA_RECEITA, entradaDaReceita } from '../../src/autoria/executar-receita.js';
import { ErroDeEntrada, lerEntradaDeMedida } from './entrada-de-medida.mjs';

const AJUDA = `exportar-receita: classifica cada operação da receita contra o vocabulário do contrato versão 0 do nos.

  npm run exportar:receita -- <peça ou receita.js> --leitura   imprime o total por classe e a lista de pendências
  npm run exportar:receita -- <peça> --leitura --json          o mesmo em JSON
  npm run exportar:receita -- --ajuda                          esta mensagem

As classes: cabe-direto (a operação já é do vocabulário), traducao-automatica (o exportador a converte sozinho) e pendencia (a IA
reescreve a receita). Operação que a tabela (modulos/exportador-receita/src/tabela.js) não conhece é recusada com o nome dela.
Sem --leitura a ferramenta recusa: a gravação da receita no formato do contrato é a fatia 3 do plano.`;

export function lerArgumentos(args) {
  const opcoes = { alvo: null, leitura: false, json: false, ajuda: false };
  for (const arg of args) {
    if (arg === '--ajuda' || arg === '-h' || arg === '--help') opcoes.ajuda = true;
    else if (arg === '--leitura') opcoes.leitura = true;
    else if (arg === '--json') opcoes.json = true;
    else if (arg.startsWith('--')) throw new Error(`exportar-receita: opção desconhecida ${arg}; aceito --leitura, --json e --ajuda (npm run exportar:receita -- --ajuda)`);
    else if (opcoes.alvo) throw new Error(`exportar-receita: recebi duas peças (${opcoes.alvo} e ${arg}); passe uma só`);
    else opcoes.alvo = arg;
  }
  return opcoes;
}

const categoriaDe = (nome) => REGISTRO_DA_RECEITA.resolver(nome)?.categoria ?? null;

/** Executa a receita e classifica. Grita com ErroOperacaoDesconhecida antes de executar, se a tabela não conhece alguma operação. */
export async function classificarAlvo(alvo) {
  const lida = await lerEntradaDeMedida(alvo, { montagem: false, cache: false });
  if (lida.tipo !== 'receita') throw new ErroDeEntrada(`${alvo} é um esboço; o exportador lê uma receita (rode-o sobre a peça)`);
  conferirOperacoes(entradaDaReceita(lida.receita).PASSOS, categoriaDe);
  const { entrada, neutro } = lida.executar();
  const resultado = classificarReceita({
    passos: entrada.PASSOS,
    faces: neutro.F,
    procedencia: neutro.procedencia,
    categoriaDe,
    tecnicaDaParte: tecnicasDoPlano(lida.receita.PLANO),
  });
  return { nome: lida.receita.meta?.nome ?? lida.nome, alvo, ...resultado };
}

const numero = (n) => n.toLocaleString('pt-BR');

export function relatorio({ nome, alvo = nome, totais, pendencias, triangulos, operacoes }) {
  const linhas = [`exportar-receita: ${nome}, leitura (nada gravado)`, `  ${numero(operacoes.length)} operações, ${numero(triangulos)} triângulos`];
  for (const [classe, { operacoes: n, triangulos: t }] of Object.entries(totais)) linhas.push(`  ${classe.padEnd(20)} ${String(n).padStart(4)} operações  ${numero(t).padStart(7)} triângulos`);
  linhas.push('', pendencias.length ? `pendências (${pendencias.length}):` : 'pendências: nenhuma');
  for (const p of pendencias) {
    linhas.push(`- passo ${p.passo}, ${p.operacao}, parte ${p.parte}, ${numero(p.triangulos)} triângulos`);
    linhas.push(`    motivo: ${p.motivo}`);
    linhas.push(`    reescrita: ${p.reescrita}`);
  }
  if (pendencias.length) linhas.push('', `confira depois de reescrever: npm run exportar:receita -- ${alvo} --leitura`);
  return linhas.join('\n');
}

export async function main(args = process.argv.slice(2)) {
  let opcoes;
  try { opcoes = lerArgumentos(args); } catch (e) { console.error(e.message); return 2; }
  if (opcoes.ajuda) { console.log(AJUDA); return 0; }
  if (!opcoes.alvo) { console.error('exportar-receita: falta a peça; uso: npm run exportar:receita -- <peça> --leitura'); return 2; }
  if (!opcoes.leitura) {
    console.error(`exportar-receita: recebi ${opcoes.alvo} sem --leitura; hoje só o modo de leitura existe, e a gravação da receita no formato do contrato é a fatia 3 do plano 2026-12-21-exportar-receita-para-o-nos. Rode: npm run exportar:receita -- ${opcoes.alvo} --leitura`);
    return 2;
  }
  try {
    const resultado = await classificarAlvo(opcoes.alvo);
    console.log(opcoes.json ? JSON.stringify(resultado, null, 2) : relatorio(resultado));
    return 0;
  } catch (e) {
    if (e instanceof ErroOperacaoDesconhecida || e instanceof ErroDeEntrada) { console.error(e.message); return 1; }
    throw e;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) process.exitCode = await main();
