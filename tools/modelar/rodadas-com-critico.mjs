/* rodadas-com-critico.mjs — as rodadas entre quem produz e o crítico gravadas
 * em disco, com a regra do módulo `contorno-da-imagem`: nota 9 fecha, abaixo
 * volta, até três rodadas, e depois a pessoa decide. Servem a mapear as
 * partes (pasta `<imagem>.regioes.rodadas/`) e à prancha
 * (`<imagem>.prancha.rodadas/`).
 *
 * Com o `estado` de `julgado-da-referencia.mjs`, a rodada e o aceite guardam a
 * impressão do que foi julgado: o fechamento só vale enquanto o desenho é
 * aquele, e o que o comando reprovou não se registra. */
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { NOTA_MINIMA, validarRodada, proximaAcao } from '../../modulos/contorno-da-imagem/src/index.js';
import { codigoDoDesenho, julgadoDoContorno, mesmoDesenho } from './julgado-da-referencia.mjs';

export function lerRodadas(pasta) {
  if (!existsSync(pasta)) return [];
  return readdirSync(pasta).filter((n) => /^rodada-\d+\.json$/.test(n)).sort()
    .map((n) => JSON.parse(readFileSync(join(pasta, n), 'utf8')));
}

export function lerAceite(pasta) {
  const arquivo = join(pasta, 'aceite.json');
  return existsSync(arquivo) ? JSON.parse(readFileSync(arquivo, 'utf8')) : null;
}

/** A próxima ação da série. Com `estado`, o fechamento dado a outro desenho não vale mais, e a ação volta a ser desenhar, com `envelhecido`. */
export function acaoDaPasta(pasta, estado = null) {
  const rodadas = lerRodadas(pasta);
  const aceite = lerAceite(pasta);
  const d = proximaAcao(rodadas, aceite);
  const julgada = (aceite ?? rodadas.at(-1))?.impressao;
  if (d.acao !== 'fechou' || !estado || !julgada || (!estado.pendencia && mesmoDesenho(julgada, estado.impressao))) return d;
  return { acao: 'desenhar', motivo: `o fechamento por ${d.motivo.replace(/\.$/, '')} é de antes da mudança: ${estado.pendencia ?? 'o desenho de hoje não é o que foi julgado'}.`, envelhecido: true };
}

/** Recusa julgar a prancha enquanto o contorno de que ela sai, ou o da vista de que uma cota tira a medida, não fechou. `bases` são os caminhos sem o fim. */
export function exigirContornosFechados(bases) {
  for (const base of bases.filter((b) => existsSync(`${b}.regioes.json`))) {
    const d = acaoDaPasta(`${base}.regioes.rodadas`, julgadoDoContorno(base));
    if (d.acao !== 'fechou') throw new Error(`o contorno de ${basename(base)} não está fechado (${d.motivo.replace(/\.$/, '')}); a prancha só se julga depois dele.`);
  }
}

/** O veredito num arquivo: o JSON puro, ou a resposta inteira do crítico, da qual vale o último bloco `json`. */
export async function lerVeredito(arquivo) {
  const texto = readFileSync(arquivo, 'utf8');
  if (texto.trimStart().startsWith('{')) return JSON.parse(texto);
  const { ultimoBlocoJson } = await import('./rodada-de-modelagem.mjs');
  return ultimoBlocoJson(texto, { arquivo, papel: 'critico-visual' });
}

/* O que o comando reprovou, ou que é de antes da entrada de hoje, não se julga nem se aceita. */
function exigirJulgavel(estado) {
  if (estado?.pendencia) throw new Error(`não há o que julgar: ${estado.pendencia}. Rode o comando de novo até ele passar, e só então chame o crítico.`);
}

/* Aceite humano: só a pessoa fecha uma série com defeito aberto, e o faz por
   escrito. Grava `aceite.json` com quem, quando, a última nota, os defeitos
   abertos do último veredito e as pendências. Vale também sobre série que já
   fechou com nota 9, para registrar o que a pessoa reabriu. Um aceite por
   série; outro exige `--nova-serie`. */
export function aceitar(pasta, { por, pendencias = '', quando = new Date().toISOString(), estado = null } = {}) {
  if (!por || !String(por).trim()) throw new Error('aceite humano exige --por="<quem, data: motivo>".');
  const rodadas = lerRodadas(pasta);
  if (!rodadas.length) throw new Error('aceite humano exige ao menos uma rodada registrada.');
  if (lerAceite(pasta)) throw new Error('esta série já tem aceite; outro só depois de --nova-serie.');
  exigirJulgavel(estado);
  const ultima = rodadas.at(-1);
  const aceite = {
    por: String(por).trim(), quando, rodada: ultima.numero, nota: ultima.veredito.nota,
    defeitos: ultima.veredito.defeitos, pendencias: String(pendencias).trim(),
    ...(estado?.impressao ? { impressao: estado.impressao } : {}),
  };
  const arquivo = join(pasta, 'aceite.json');
  writeFileSync(arquivo, `${JSON.stringify(aceite, null, 1)}\n`);
  return { aceite, arquivo, proxima: proximaAcao(rodadas, aceite) };
}

/* O veredito diz quem o deu, em `por`: por `--por`, ou pelo campo `por` do próprio arquivo, que se grava sem editar. Sem isso o fechamento por
   um veredito simulado se lia como o do crítico. A rodada já gravada sem `por` continua valendo. */
export function registrarRodada(pasta, { campo, julgado, por = null, estado = null }, veredito) {
  const rodadas = lerRodadas(pasta);
  const decisao = acaoDaPasta(pasta, estado);
  if (decisao.acao !== 'desenhar') throw new Error(`não cabe rodada nova: ${decisao.acao} — ${decisao.motivo}`);
  exigirJulgavel(estado);
  const codigo = codigoDoDesenho(estado?.impressao);
  if (codigo && veredito?.desenho !== undefined && veredito.desenho !== codigo) throw new Error(`o veredito é do desenho ${JSON.stringify(veredito.desenho)}, e o de hoje é "${codigo}". Grave a ficha do crítico de novo e despache outro crítico.`);
  const ultima = rodadas.at(-1);
  if (codigo && ultima?.veredito.nota < NOTA_MINIMA && mesmoDesenho(ultima.impressao, estado.impressao)) throw new Error(`o desenho é o mesmo da rodada ${ultima.numero}, que teve nota ${ultima.veredito.nota}. Corrija-o antes de outro veredito; se o crítico errou, quem fecha é a pessoa, por --aceite-humano.`);
  const autor = [por, veredito?.por].find((p) => typeof p === 'string' && p.trim())?.trim();
  if (!autor) throw new Error('o veredito não diz quem o deu; esperado --por="<quem julgou, AAAA-MM-DD>" junto de --registrar, como --por="critico-visual, 2026-12-22". O veredito simulado diz que é simulado.');
  const rodada = validarRodada({ numero: rodadas.length + 1, por: autor, [campo]: julgado, veredito, ...(estado?.impressao ? { impressao: estado.impressao } : {}) });
  mkdirSync(pasta, { recursive: true });
  /* o aceite do desenho anterior sai do caminho da nota nova, e fica guardado com o número da rodada que ele aceitou */
  const aceiteVelho = decisao.envelhecido ? lerAceite(pasta) : null;
  if (aceiteVelho) renameSync(join(pasta, 'aceite.json'), join(pasta, `aceite-da-rodada-${String(aceiteVelho.rodada).padStart(2, '0')}.json`));
  const arquivo = join(pasta, `rodada-${String(rodada.numero).padStart(2, '0')}.json`);
  writeFileSync(arquivo, `${JSON.stringify(rodada, null, 1)}\n`);
  return { rodada, arquivo, proxima: proximaAcao([...rodadas, rodada]) };
}

/* Só depois da decisão humana: as rodadas vão para `serie-NN/`, com quem
   autorizou, e a contagem recomeça. */
export function novaSerie(pasta, por) {
  if (!por || !String(por).trim()) throw new Error('nova série exige --por com quem decidiu.');
  const aceite = lerAceite(pasta);
  const decisao = proximaAcao(lerRodadas(pasta));
  if (decisao.acao !== 'humano' && !aceite) throw new Error(`nova série só depois da decisão humana ou de um aceite; a ação agora é ${decisao.acao}.`);
  const numero = readdirSync(pasta).filter((n) => /^serie-\d+$/.test(n)).length + 1;
  const destino = join(pasta, `serie-${String(numero).padStart(2, '0')}`);
  mkdirSync(destino);
  for (const n of readdirSync(pasta).filter((x) => /^(aceite-da-)?rodada-\d+\.json$/.test(x))) renameSync(join(pasta, n), join(destino, n));
  if (aceite) renameSync(join(pasta, 'aceite.json'), join(destino, 'aceite.json'));
  writeFileSync(join(destino, 'decisao.json'), `${JSON.stringify({ por: String(por).trim(), acao: 'nova-serie' }, null, 1)}\n`);
  return destino;
}
