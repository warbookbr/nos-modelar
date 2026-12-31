/* veredito.mjs — `npm run corpo -- veredito <pasta do júri> <notas.json> --anterior=<corpo>`: junta as notas de cada corpo pelas duas ordens da chave e diz quem ficou
 * acima, igual ou abaixo do anterior. `notas.json` é `{ "ordem1": { "A": 6.5 }, "ordem2": { } }`, com todas as letras nas duas. A âncora (corpo de `corpos-julgados.json`
 * presente no júri) diz quanto cada crítico está mais severo ou brando que o do registro, e o desvio é descontado de toda comparação com nota de outra rodada. A comparação
 * é crítico a crítico: cada um dá a sua distância entre o novo e o anterior. Igual é o que cabe no quanto as duas distâncias divergem, no mínimo meio ponto; se divergem em
 * mais de um ponto e a média não sai dessa margem, não há veredito. Sai com código 1 quando um corpo novo fica abaixo ou sem veredito. Nenhuma nota aprova forma: quem
 * aprova é a pessoa. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { JULGADOS } from './juri.mjs';

const MARGEM = 0.5, DISCORDIA = 1;
const media = (l) => l.reduce((s, x) => s + x, 0) / l.length, diferenca = ([a, b]) => Math.abs(a - b);
/* a nota registrada, na escala do júri que deu as primeiras */
const registrada = (j) => media(j.notas) - (j.desvio ?? 0);
const noCalendario = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d ?? '') && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d);
const n2 = (x) => x.toFixed(2), sinal = (x) => `${x < 0 ? '-' : '+'}${n2(Math.abs(x))}`;

/** `{ texto, codigo, desvio, corpos }` do julgamento gravado em `pasta`. `julgados` troca o registro, para o teste. */
export function veredito(pasta, notas, { anterior, registrar = false, data, julgados = JULGADOS } = {}) {
  const nao = (m) => { throw new Error(`corpo: ${m}`); };
  const arquivo = `${pasta.replace(/[\\/]+$/, '')}.chave.json`; if (!existsSync(arquivo)) nao(`não há chave do júri em ${arquivo}; dê a pasta juri-<conteúdo> que 'juri' gravou, com a chave ao lado`);
  const chave = JSON.parse(readFileSync(arquivo, 'utf8')), ordens = ['ordem1', 'ordem2'], quais = Object.keys(chave.sha256);
  for (const o of ordens) {
    const pede = Object.keys(chave[o]), veio = Object.keys(notas?.[o] ?? {});
    if (pede.length !== veio.length || !pede.every((l) => veio.includes(l))) nao(`as notas de ${o} têm as letras '${veio.join(' ')}', e o júri pede '${pede.join(' ')}'`);
    for (const l of pede) if (typeof notas[o][l] !== 'number' || !(notas[o][l] >= 0 && notas[o][l] <= 10)) nao(`a nota ${o}.${l} é ${JSON.stringify(notas[o][l])}, e vai de 0 a 10`);
  }
  if (registrar && !noCalendario(data)) nao(`registrar pede a data declarada, AAAA-MM-DD, e veio '${data}'`);
  if (registrar && !chave.ancoras.length) nao('sem âncora no júri as notas não estão na escala do registro, e não se registram; refaça o júri com um corpo já julgado');
  const dadas = new Map(quais.map((q) => [q, ordens.map((o) => notas[o][Object.keys(chave[o]).find((l) => chave[o][l] === q)])]));
  const antes = JSON.parse(readFileSync(julgados, 'utf8')), { ancoras } = chave, desvios = ordens.map((_, i) => (ancoras.length ? media(ancoras.map((a) => dadas.get(a.qual)[i] - registrada(a))) : 0)), desvio = media(desvios);
  /* o anterior que está no júri se compara nota com nota, e o desvio se cancela; o de fora, pela nota registrada */
  const chamados = antes.filter((x) => x.corpo === anterior); if (!quais.includes(anterior) && chamados.length > 1) nao(`'${anterior}' é nome de ${chamados.length} julgados (${chamados.map((x) => `${x.data} ${x.sha256.slice(0, 8)}`).join(', ')})`);
  const dentro = quais.includes(anterior) ? anterior : ancoras.find((a) => a.corpo === anterior)?.qual;
  let ref;
  if (dentro) ref = dadas.get(dentro); else {
    const j = chamados[0] ?? nao(`o anterior '${anterior}' não está no júri (${quais.join(', ')}) nem entre os julgados (${antes.map((x) => x.corpo).join(', ')})`);
    if (!ancoras.length) nao(`o anterior '${anterior}' não está no júri, e sem âncora a nota desta rodada não se compara com a registrada`);
    ref = desvios.map((d) => registrada(j) + d);
  }
  const corpos = quais.map((qual) => {
    const n = dadas.get(qual), novo = qual !== dentro && !ancoras.some((a) => a.qual === qual), porCritico = n.map((x, i) => x - ref[i]), delta = media(porCritico), margem = Math.max(MARGEM, diferenca(porCritico));
    const situacao = qual === dentro ? 'anterior' : delta > margem + 1e-9 ? 'acima' : delta < -margem - 1e-9 ? 'abaixo' : margem > DISCORDIA + 1e-9 ? 'sem veredito' : 'igual';
    return { qual, notas: n, media: media(n), diferenca: diferenca(n), novo, delta, margem, situacao };
  });
  if (!corpos.some((c) => c.novo)) nao('não há corpo novo nesta rodada: todos são o anterior ou já tinham sido julgados');
  const texto = [`anterior: ${anterior}${dentro ? ' (neste júri)' : ' (nota registrada, com o desvio descontado)'}`];
  for (const c of corpos) texto.push(`  ${c.qual}: ${c.notas.join(' e ')}, média ${n2(c.media)}, diferença entre críticos ${n2(c.diferenca)}${c.novo ? ', novo' : ''}${c.situacao === 'anterior' ? '' : `: ${{ igual: 'igual ao', 'sem veredito': 'sem veredito, os críticos discordam sobre a distância ao' }[c.situacao] ?? `${c.situacao} do`} anterior (${sinal(c.delta)}, margem ${n2(c.margem)})`}`);
  for (const a of ancoras) texto.push(`âncora ${a.corpo}: registrada ${n2(registrada(a))}, agora ${n2(media(dadas.get(a.qual)))}`);
  if (!ancoras.length) texto.push('aviso: sem âncora, não se sabe se este júri está mais severo ou brando, e as notas só valem dentro da rodada');
  else if (Math.abs(desvio) > 1e-9) texto.push(`aviso: o júri está ${desvio < 0 ? 'mais severo' : 'mais brando'} em ${n2(Math.abs(desvio))} ponto que o do registro${dentro ? '; a comparação é dentro do júri, e o desvio se cancela' : ', e o desvio foi descontado'}`);
  if (registrar) {
    const semRegistro = corpos.filter((c) => !antes.some((j) => j.sha256 === chave.sha256[c.qual])), repetido = semRegistro.find((c) => antes.some((j) => j.corpo === c.qual));
    if (repetido) nao(`'${repetido.qual}' já é o nome de outro corpo no registro; grave a versão nova em arquivo de nome próprio e refaça o júri com ele`);
    const novas = semRegistro.map((c) => ({ corpo: c.qual, data, notas: c.notas, sha256: chave.sha256[c.qual], ...(Math.abs(desvio) > 1e-9 ? { desvio: Math.round(desvio * 100) / 100 } : {}) }));
    if (novas.length) writeFileSync(julgados, `[\n${[...antes, ...novas].map((j) => `  ${JSON.stringify(j)}`).join(',\n')}\n]\n`);
    texto.push(`registrados: ${novas.length}; já estavam: ${corpos.length - novas.length}`);
  }
  texto.push('nenhuma nota aprova forma: quem aprova é a pessoa');
  return { texto: texto.join('\n'), codigo: corpos.some((c) => c.novo && ['abaixo', 'sem veredito'].includes(c.situacao)) ? 1 : 0, desvio, corpos };
}
