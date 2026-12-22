#!/usr/bin/env node
/* absorver-ajuste.mjs — a régua da rodada de absorção.
 *
 * A bancada deixa a pessoa arrastar os cantos da peça e salvar o que ela
 * desenhou. O que sai de lá é medida, não receita: nomes de parte com os dois
 * cantos da caixa, mais a lista de juntas que ela puxou. Quem transforma isso em
 * receita organizada é a IA, e este comando é o instrumento que diz se ela
 * conseguiu — reexecuta a receita e compara com o alvo, parte por parte, em
 * milímetro.
 *
 * Ele não reescreve a receita e não opina sobre a forma. Responde uma pergunta só:
 * a receita como está hoje chega onde a pessoa deixou a peça?
 *
 *   npm run absorver -- <ajuste.json> [--receita=<nome>] [--guardar | --gravar]
 *
 * Sai com código 1 quando não chega, que é o estado normal no começo da rodada:
 * é justamente o que a IA vai trabalhar para zerar.
 *
 * As duas pontas da rodada também são daqui, porque eram feitas à mão. `--guardar` copia o arquivo que a bancada baixou para
 * `rodadas/ajustes/` da peça, que é onde a ferramenta do lugar o vê; `--gravar`, só quando a receita chega, escreve no ajuste guardado o
 * campo `absorvidoPor`, com a impressão das fontes da receita que o absorveu.
 */
import { avisoDoLugar, exigirLugar } from '../cerebro/fora-do-lugar.mjs';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compararComAlvo } from '../../src/autoria/alvo-do-ajuste.js';
import { executarReceita } from '../../src/autoria/executar-receita.js';
import { conferirAbsorcao, conferirOrigens } from '../../src/autoria/origem-de-parametro.js';
import { lerArgumentos } from './argumentos.mjs';
import { importarReceita, receitaDoModulo } from './importar-receita.mjs';
import { resolverCaminhoReceita } from './resolver-caminho-receita.mjs';
import { impressaoDasFontes, lugarSeguinte } from './rodada-de-modelagem.mjs';

const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const USO = 'uso: npm run absorver -- <ajuste.json> [--receita=<nome>] [--guardar | --gravar]';
const lerReceita = async (caminho) => receitaDoModulo(await importarReceita(caminho));

/** Copia o ajuste baixado para `rodadas/ajustes/` da peça, com o número seguinte: devolve o arquivo novo. O mesmo ajuste já guardado é recusado. */
export function guardarAjuste(alvo, receita) {
  const pasta = join(dirname(receita), 'rodadas/ajustes');
  const { absorvidoPor: _, ...dado } = alvo;
  const texto = `${JSON.stringify(dado, null, 2)}\n`;
  const nomes = existsSync(pasta) ? readdirSync(pasta).filter((n) => n.endsWith('.json')).sort() : [];
  const igual = nomes.find((n) => { const { absorvidoPor: __, ...gravado } = JSON.parse(readFileSync(join(pasta, n), 'utf8')); return `${JSON.stringify(gravado, null, 2)}\n` === texto; });
  if (igual) throw new Error(`este ajuste já está guardado em rodadas/ajustes/${igual}`);
  const numero = Math.max(0, ...nomes.map((n) => Number(/^ajuste-(\d+)\.json$/.exec(n)?.[1] ?? 0))) + 1;
  const arquivo = join(pasta, `ajuste-${String(numero).padStart(2, '0')}.json`);
  mkdirSync(pasta, { recursive: true });
  writeFileSync(arquivo, texto);
  return arquivo;
}

/* A receita de antes da reescrita, para saber que parâmetro é novo: a cópia da última rodada, quando está na pasta; senão, a que o ajuste
   cita. A receita reescrita no próprio arquivo é a que o ajuste cita, e comparada com ela mesma nunca mostrava parâmetro novo. */
function receitaDeAntes(alvo, receita) {
  const pasta = join(dirname(receita), 'rodadas');
  const copia = (existsSync(pasta) ? readdirSync(pasta) : []).filter((n) => /^receita-\d+\.js$/.test(n)).sort().at(-1);
  if (copia) return join(pasta, copia);
  return alvo.receitaDeOrigem ? resolverCaminhoReceita(alvo.receitaDeOrigem) : null;
}

async function medir(alvo, nomeDaReceita, caminho, dizer) {
  /* sem parte não há o que comparar, e a conta vazia sairia como se a receita tivesse chegado */
  if (!alvo.partes?.length) throw new Error('o ajuste não declara parte nenhuma, e não há com que comparar a receita; peça à pessoa que salve o ajuste de novo na bancada.');
  const receita = await lerReceita(caminho);
  const { neutro } = executarReceita(receita);
  const veredito = compararComAlvo(neutro, alvo);
  let ok = veredito.dentro;

  dizer(`peça: ${nomeDaReceita}`);
  dizer(`tolerância: ${veredito.toleranciaMm} mm`);
  if (Array.isArray(alvo.gestos) && alvo.gestos.length) {
    dizer('\ngestos que a pessoa fez:');
    for (const gesto of alvo.gestos) {
      const mm = gesto.deslocamento.map((c) => (c * 1000).toFixed(1)).join(', ');
      dizer(`  ${gesto.junta} → [${mm}] mm`);
    }
  }

  dizer('\nparte                       pior  desvio   centro (mm)            dimensão (mm)');
  for (const parte of veredito.partes) {
    const centro = parte.centroMm.map((n) => n.toFixed(2).padStart(7)).join(' ');
    const dimensao = parte.dimensaoMm.map((n) => n.toFixed(2).padStart(7)).join(' ');
    const desvio = (parte.desvioMm ?? 0).toFixed(2).padStart(7);
    const marca = parte.dentro ? '  ' : '->';
    dizer(`${marca} ${parte.parte.padEnd(24)} ${parte.piorMm.toFixed(2).padStart(6)} ${desvio}  ${centro}  ${dimensao}`);
  }
  /* FORMA IGUAL, TOPOLOGIA DIFERENTE. A nuvem de pontos é cega para o que não
     move ninguém: duplicar face cria vértice em cima de vértice que já existia, e
     criar face não cria vértice nenhum. Sem este aviso, essas duas operações
     saíam do alvo com desvio de 0,000916 mm e a rodada daria a receita por certa.
     Ele não reprova: tesselação diferente com a mesma forma é receita válida. */
  for (const parte of veredito.topologiaDiferente ?? []) {
    const d = veredito.partes.find((p) => p.parte === parte);
    dizer(`   ${parte}: a forma bate, mas o alvo tem ${d.facesAlvo} face(s) e a receita produz ${d.facesObtidas}`);
  }
  for (const nome of veredito.ausentes) dizer(`-> ${nome}: o alvo declara esta parte e a receita não a produz`);
  for (const nome of veredito.sobrando) dizer(`-> ${nome}: a receita produz esta parte e o alvo não a declara`);

  /* A segunda pergunta, e a que protege a receita a longo prazo: a reescrita
     inventou número? Só dá para responder quando existe com o que comparar. */
  const antes = receitaDeAntes(alvo, caminho);
  if (antes) {
    const absorcao = conferirAbsorcao(await lerReceita(antes), receita);
    dizer(`\nparâmetros novos: ${absorcao.novos.length ? absorcao.novos.join(', ') : 'nenhum'}`);
    for (const id of absorcao.semOrigem) dizer(`-> '${id}' é novo e não diz de onde veio`);
    ok &&= absorcao.ok;
  }

  const origens = conferirOrigens(receita);
  if (origens.declara && !origens.ok) {
    for (const id of origens.semOrigem) dizer(`-> '${id}' não diz de onde veio`);
    for (const chave of origens.sobrando) dizer(`-> ORIGENS explica '${chave}', que não existe mais`);
    ok = false;
  }

  const diferencaDeTopologia = veredito.topologiaDiferente ?? [];
  dizer(`\n${veredito.dentro ? 'CHEGOU' : 'NÃO CHEGOU'} — pior diferença ${veredito.piorMm.toFixed(3)} mm de ${veredito.toleranciaMm} mm.`);
  /* O veredito é de FORMA, e a forma pode bater com a topologia diferente. Dizer
     só "CHEGOU" nesse caso esconderia o que a rodada ainda tem para decidir, e a
     linha fica embaixo do veredito porque é onde a leitura termina. */
  if (veredito.dentro && diferencaDeTopologia.length) {
    dizer(`A forma chegou com contagem de faces diferente em ${diferencaDeTopologia.join(', ')}. `
      + 'Decida se a receita deve reproduzir essa topologia ou se a diferença é tesselação.');
  }
  return ok;
}

/** A linha de comando: devolve `{ codigo, texto }` sem sair do processo. */
export async function rodar(argv) {
  const linhas = [];
  try { const codigo = await executar(argv, (linha) => linhas.push(linha)); return { codigo, texto: linhas.join('\n') }; } catch (erro) { return { codigo: 2, texto: `absorver: ${erro.message}` }; }
}

async function executar(argv, dizer) {
  const lido = lerArgumentos(argv, { opcoes: ['receita'], bandeiras: ['guardar', 'gravar'], posicional: { nome: 'o ajuste', obrigatorio: false } });
  if (!lido.posicional) throw new Error(`diga o arquivo do ajuste.\n${USO}`);
  if (lido.bandeira('guardar') && lido.bandeira('gravar')) throw new Error(`--guardar é do começo da rodada e --gravar é do fim; passe um só.\n${USO}`);
  const arquivo = resolve(lido.posicional);
  const alvo = JSON.parse(readFileSync(arquivo, 'utf8'));
  const nome = lido.opcao('receita') ?? alvo.peca;
  if (!nome) throw new Error('o ajuste não diz de que peça veio; passe --receita=<nome>.');
  const caminho = resolverCaminhoReceita(nome);

  if (lido.bandeira('guardar')) {
    /* o ajuste de outra peça, guardado aqui, prenderia a peça numa etapa que nunca fecha */
    let dono = null;
    try { dono = alvo.peca ? resolverCaminhoReceita(alvo.peca) : null; } catch { /* nome que não é de peça do acervo */ }
    if (dono && dono !== caminho) throw new Error(`o ajuste é da peça '${alvo.peca}', e --receita recebeu '${nome}'; guarde-o com --receita=${alvo.peca}. Nada foi gravado.`);
    const aviso = await avisoDoLugar(nome, { comando: 'guardar o ajuste', lugares: ['criticar', 'modelar-parte', 'absorver-ajuste', 'decidir', 'montar', 'exportar', 'fechada', 'pronta'] });
    if (aviso) dizer(aviso.trimEnd());
    dizer(`ajuste guardado em ${relative(REPO, guardarAjuste(alvo, caminho))}${await lugarSeguinte(nome)}`);
    return 0;
  }
  const guardado = dirname(arquivo) === join(dirname(caminho), 'rodadas/ajustes');
  if (lido.bandeira('gravar') && !guardado) throw new Error(`--gravar escreve no ajuste guardado em rodadas/ajustes/ da peça, e recebeu ${lido.posicional}; guarde-o antes com \`npm run absorver -- ${lido.posicional} --receita=${nome} --guardar\`.`);
  if (lido.bandeira('gravar')) { const aviso = await exigirLugar(nome, { comando: 'dar o ajuste por absorvido', lugares: ['absorver-ajuste'] }); if (aviso) dizer(aviso.trimEnd()); }
  const ok = await medir(alvo, nome, caminho, dizer);
  if (lido.bandeira('gravar') && ok) {
    const { sha256 } = impressaoDasFontes(caminho);
    writeFileSync(arquivo, `${JSON.stringify({ ...alvo, absorvidoPor: sha256 }, null, 2)}\n`);
    dizer(`absorvidoPor ${sha256} gravado em ${relative(REPO, arquivo)}${await lugarSeguinte(nome)}`);
  } else if (lido.bandeira('gravar')) dizer('nada foi gravado: o ajuste só se dá por absorvido quando a forma chega e todo parâmetro diz de onde veio.');
  return ok ? 0 : 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { codigo, texto } = await rodar(process.argv.slice(2));
  (codigo === 2 ? console.error : console.log)(texto);
  process.exitCode = codigo;
}
