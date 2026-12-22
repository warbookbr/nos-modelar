/* julgado-da-referencia.mjs — o que o crítico julga no contorno e na prancha de uma referência, e se isso ainda vale.
 *
 * O fechamento por nota ou por aceite guardava só as sementes ou as escolhas, e o contorno mudado depois da nota seguia fechado. Aqui
 * cada série diz a impressão do que está gravado hoje (`impressao`) e o que impede de julgá-lo (`pendencia`): arquivo que falta, que é
 * de antes da entrada de hoje, contorno que o comando reprovou ou prancha com colisão. A impressão é a da forma: a semente que se move
 * sem mudar o contorno não reabre nada. A rodada registrada antes de a impressão existir continua valendo.
 *
 * `base` é o caminho sem o fim: `referencias/lateral` para `lateral.regioes.json`, `lateral.contornos.json` e `lateral.prancha.svg`. */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

const sha = (valor) => `sha256:${createHash('sha256').update(typeof valor === 'string' || Buffer.isBuffer(valor) ? valor : JSON.stringify(valor)).digest('hex')}`;
const lerJson = (arquivo) => JSON.parse(readFileSync(arquivo, 'utf8'));
const aneis = (r) => (r?.pedacos?.length ? r.pedacos.map((p) => p.contornoMm) : [r?.contornoMm ?? r?.contorno ?? null]);

/** A impressão do arquivo de regiões, que o contorno grava em `regioesSha256`. */
export const impressaoDasRegioes = (config) => sha(config);

/** A impressão da forma de um arquivo de contornos: a escala, a silhueta e cada região, sem as sementes. */
export const impressaoDaForma = (c) => sha([c?.mmPorPx ?? null, aneis(c?.silhueta), Object.entries(c?.regioes ?? {}).map(([nome, r]) => [nome, Boolean(r.foraDoModelo), aneis(r)])]);

/** O contorno de hoje: `{ impressao: { contornos } | null, pendencia }`. */
export function julgadoDoContorno(base) {
  const [regioes, contornos] = ['regioes', 'contornos'].map((n) => `${base}.${n}.json`);
  const sem = (pendencia, impressao = null) => ({ impressao, pendencia });
  if (!existsSync(regioes)) return sem(`falta ${basename(regioes)}`);
  if (!existsSync(contornos)) return sem(`${basename(contornos)} ainda não foi gerado`);
  const c = lerJson(contornos);
  const impressao = { contornos: impressaoDaForma(c) };
  if (c.regioesSha256 && c.regioesSha256 !== impressaoDasRegioes(lerJson(regioes))) return sem(`${basename(regioes)} mudou depois de ${basename(contornos)}`, impressao);
  const imagem = c.imagem?.caminho ? resolve(dirname(contornos), c.imagem.caminho) : null;
  if (imagem && existsSync(imagem) && createHash('sha256').update(readFileSync(imagem)).digest('hex') !== c.imagem.sha256) return sem(`${basename(imagem)} mudou depois de ${basename(contornos)}`, impressao);
  if (c.reprovado?.length) return sem(`o comando reprovou o contorno: ${c.reprovado.join('; ')}`, impressao);
  return { impressao, pendencia: null };
}

/* A legenda mudou de palavras em 2026-12-22, porque o nome do método não é da prancha. A impressão lê as duas como uma só, e a prancha julgada
   com a antiga e gerada de novo continua fechada. */
const LEGENDA = [/partes pelo contorno da imagem\. Parte/g, 'partes pelo watershed com sementes. Parte'];

const FONTES = /<!-- fontes (sha256:[0-9a-f]{64}), (\d+) colisões -->\s*$/;

/** A impressão do que entra na prancha: os contornos, as escolhas e os contornos das vistas de que uma cota tira a medida. */
export function fontesDaPrancha(base, escolhas = existsSync(`${base}.prancha.json`) ? lerJson(`${base}.prancha.json`) : {}) {
  const outras = [...new Set((escolhas.cotas ?? []).map((c) => c.origem?.imagem).filter(Boolean))].sort();
  const forma = (b) => (existsSync(`${b}.contornos.json`) ? impressaoDaForma(lerJson(`${b}.contornos.json`)) : null);
  return sha([forma(base), escolhas, outras.map((n) => [n, forma(join(dirname(base), n))])]);
}

/** O SVG da prancha com a marca de onde ele saiu e de quantas colisões tem, que o registro e o lugar leem. */
export const comAsFontes = (svg, base, escolhas, colisoes) => `${svg.trimEnd()}\n<!-- fontes ${fontesDaPrancha(base, escolhas)}, ${colisoes} colisões -->\n`;

/** A prancha de hoje: `{ impressao: { prancha, contornos } | null, pendencia }`. */
export function julgadoDaPrancha(base) {
  const [svg, contornos] = [`${base}.prancha.svg`, `${base}.contornos.json`];
  if (!existsSync(svg)) return { impressao: null, pendencia: `${basename(svg)} ainda não foi gerada` };
  const texto = readFileSync(svg, 'utf8');
  const impressao = { prancha: sha(texto.replace(FONTES, '').trimEnd().replace(...LEGENDA)), contornos: existsSync(contornos) ? impressaoDaForma(lerJson(contornos)) : null };
  const [, fontes, colisoes] = FONTES.exec(texto) ?? [];
  if (!fontes) return { impressao, pendencia: `${basename(svg)} é de antes de a prancha dizer de onde saiu e se tem colisão; gere-a de novo` };
  if (fontes !== fontesDaPrancha(base)) return { impressao, pendencia: `os contornos ou as escolhas mudaram depois de ${basename(svg)}` };
  return { impressao, pendencia: Number(colisoes) ? `${basename(svg)} tem ${colisoes} colisão(ões)` : null };
}

/** O código curto do desenho, que a ficha do crítico traz e a resposta dele devolve: o registro recusa o veredito dado a outro desenho. */
export const codigoDoDesenho = (impressao) => (impressao ? sha(impressao).slice(7, 19) : null);

/** Se duas impressões dizem o mesmo desenho; a que falta não diz nada. */
export const mesmoDesenho = (a, b) => Boolean(a && b) && JSON.stringify(a) === JSON.stringify(b);
